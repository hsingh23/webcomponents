const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');

test('generator keeps docs as written, strips "!" and marks featured demos', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hub-'));
  t.after(() => fs.rmSync(dir, { recursive: true }));
  fs.copyFileSync(path.join(root, 'generate-index.js'), path.join(dir, 'generate-index.js'));
  fs.mkdirSync(path.join(dir, 'demos'));
  fs.writeFileSync(path.join(dir, 'demos', 'My Card!.html'), '<!--docs\nUse <my-card title="A & B">\n-->');
  execFileSync(process.execPath, ['generate-index.js'], { cwd: dir });
  assert.deepStrictEqual(JSON.parse(fs.readFileSync(path.join(dir, 'public/data/demos.json'), 'utf8')), [
    { file: 'demos/My Card!.html', title: 'My Card', docs: 'Use <my-card title="A & B">', featured: true }
  ]);
});

test('demos.json matches the demos folder', () => {
  const listed = JSON.parse(fs.readFileSync(path.join(root, 'public/data/demos.json'), 'utf8')).map(d => d.file).sort();
  const files = fs.readdirSync(path.join(root, 'demos')).filter(f => f.endsWith('.html')).map(f => `demos/${f}`).sort();
  assert.deepStrictEqual(listed, files);
});

test('the source tab never shows the code of another demo', async () => {
  const listeners = {};
  const elements = {};
  const element = id => (elements[id] ||= {
    style: {},
    classList: { add() {}, remove() {}, contains: () => false },
    addEventListener(type, fn) { this[type] = fn; }
  });
  const replies = {};
  const context = vm.createContext({
    console,
    Prism: { highlightElement() {} },
    fetch: url => (url === 'public/data/demos.json'
      ? Promise.resolve({ ok: true, json: async () => [] })
      : new Promise(resolve => { replies[url] = () => resolve({ ok: true, text: async () => `code of ${url}` }); })),
    document: {
      body: { style: {} },
      getElementById: element,
      querySelector: element,
      querySelectorAll: () => [],
      addEventListener: (type, fn) => { listeners[type] = fn; }
    }
  });
  vm.runInContext(fs.readFileSync(path.join(root, 'script.js'), 'utf8'), context);
  listeners.DOMContentLoaded();
  const open = file => element('.grid-container').click({ target: { closest: () => ({ dataset: { file, title: file } }) } });
  const first = open('a.html');
  const second = open('b.html');
  replies['b.html']();
  await second;
  replies['a.html']();
  await first;
  assert.strictEqual(element('modal-title').textContent, 'b.html');
  assert.strictEqual(element('modal-code').textContent, 'code of b.html');
});
