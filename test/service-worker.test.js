const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const site = 'https://user.example/webcomponents/';

// Runs service-worker.js as if hosted at `site`, serving this repo's files.
function startWorker() {
  const listeners = {};
  const stores = {};
  const messages = [];
  const overrides = {};
  let online = true;
  const urlOf = request => new URL(request.url || request, site).href;
  const fetchUrl = async request => {
    if (!online) throw new TypeError('Failed to fetch');
    const url = urlOf(request);
    if (url in overrides) return new Response(overrides[url]);
    if (!url.startsWith('https://user.example/')) return new Response('cdn');
    const file = decodeURIComponent(url.slice(site.length)) || 'index.html';
    const found = url.startsWith(site) && fs.existsSync(path.join(root, file));
    return found ? new Response(fs.readFileSync(path.join(root, file))) : new Response('Not found', { status: 404 });
  };
  const openCache = name => {
    const store = (stores[name] ||= new Map());
    const cache = {
      match: async request => store.get(urlOf(request))?.clone(),
      put: async (request, response) => { store.set(urlOf(request), response); },
      add: async request => {
        const response = await fetchUrl(request);
        if (!response.ok) throw new TypeError(`Request failed: ${urlOf(request)}`);
        await cache.put(request, response);
      },
      addAll: requests => Promise.all(requests.map(cache.add))
    };
    return cache;
  };
  const self = {
    location: new URL('service-worker.js', site),
    addEventListener: (type, fn) => { listeners[type] = fn; },
    skipWaiting: async () => {},
    clients: { claim: async () => {}, matchAll: async () => [{ postMessage: message => messages.push(message.type) }] }
  };
  const caches = {
    open: async name => openCache(name),
    keys: async () => Object.keys(stores),
    delete: async name => delete stores[name],
    match: async request => {
      for (const name in stores) {
        const response = await openCache(name).match(request);
        if (response) return response;
      }
    }
  };
  vm.runInNewContext(fs.readFileSync(path.join(root, 'service-worker.js'), 'utf8'), {
    self, caches, URL, Response, fetch: fetchUrl, console: { log() {}, error() {} }
  });

  async function dispatch(type, request) {
    const pending = [];
    let response;
    listeners[type]({ request, waitUntil: p => pending.push(p), respondWith: p => { response = p; } });
    const answer = await response;
    const body = answer && await answer.text();
    await Promise.all(pending);
    await new Promise(resolve => setImmediate(resolve));
    return body;
  }

  return {
    messages,
    overrides,
    install: () => dispatch('install'),
    get: file => dispatch('fetch', { url: new URL(file, site).href, method: 'GET' }),
    goOffline: () => { online = false; }
  };
}

test('installs under a path and then works offline', async () => {
  const worker = startWorker();
  await worker.install();
  worker.goOffline();
  assert.match(await worker.get(''), /Webcomponent Hub/);
  assert.match(await worker.get('script.js'), /loadDemos/);
  assert.ok(JSON.parse(await worker.get('public/data/demos.json')).length > 0);
});

test('a visited demo is available offline', async () => {
  const worker = startWorker();
  await worker.install();
  await worker.get('demos/Text Shimmer.html');
  worker.goOffline();
  assert.match(await worker.get('demos/Text Shimmer.html'), /text-shimmer/);
});

test('a new version of a page is served at once', async () => {
  const worker = startWorker();
  await worker.install();
  worker.overrides[site + 'script.js'] = 'new version';
  assert.strictEqual(await worker.get('script.js'), 'new version');
});

test('a changed demos.json is announced once and served next time', async () => {
  const worker = startWorker();
  await worker.install();
  worker.overrides[site + 'public/data/demos.json'] = '[]';
  assert.notStrictEqual(await worker.get('public/data/demos.json'), '[]');
  assert.deepStrictEqual(worker.messages, ['NEW_CONTENT_AVAILABLE']);
  assert.strictEqual(await worker.get('public/data/demos.json'), '[]');
  assert.deepStrictEqual(worker.messages, ['NEW_CONTENT_AVAILABLE']);
});
