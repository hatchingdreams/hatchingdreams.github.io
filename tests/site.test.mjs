import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = path => readFileSync(join(root, path), 'utf8');

const filesUnder = folder => readdirSync(join(root, folder), { withFileTypes: true })
  .flatMap(entry => {
    const path = join(folder, entry.name);
    if (entry.name === '.git' || entry.name === 'docs' || entry.name === 'tests') return [];
    return entry.isDirectory() ? filesUnder(path) : [path.split(sep).join('/')];
  });

const published = filesUnder('.');
const pages = published.filter(path => path.endsWith('.html'));
const styles = published.filter(path => path.endsWith('.css'));
const scripts = published.filter(path => path.endsWith('.js'));

const toFile = reference => {
  const path = reference.split(/[?#]/)[0].replace(/^\//, '');
  return path === '' || path.endsWith('/') ? `${path}index.html` : path;
};

const htmlReferences = html => [...html.matchAll(/<[a-z][^>]*?\s(?:href|src)="([^"]*)"/g)].map(match => match[1]);
const styleReferences = css => [...css.matchAll(/url\(\s*["']?([^"')]+)/g)].map(match => match[1]);

const localReferences = () => [
  ...pages.flatMap(page => htmlReferences(read(page)).map(reference => ({ page, reference }))),
  ...styles.flatMap(page => styleReferences(read(page)).map(reference => ({ page, reference })))
].filter(({ reference }) => !/^(https?:|mailto:|data:|#)/.test(reference));

const policyText = html => Object.fromEntries(['pt', 'en'].map(language => {
  const section = html.match(new RegExp(`<section id="${language}"[^]*?</section>`))?.[0] ?? '';
  const texts = [...section.matchAll(/<(h1|h2|p)\b[^>]*>([\s\S]*?)<\/\1>/g)]
    .map(([, tag, body]) => `${tag}: ${body.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()}`);
  return [language, texts];
}));

test('policy keeps the approved text', () => {
  // Arrange
  const approved = JSON.parse(read('tests/policy-text.json'));
  // Act
  const current = policyText(read('squirrelrush/privacy/index.html'));
  // Assert
  assert.deepEqual(current, approved);
});

test('policy keeps both language anchors', () => {
  // Arrange
  const html = read('squirrelrush/privacy/index.html');
  // Act
  const anchors = ['pt', 'en'].map(language => ({
    section: html.includes(`<section id="${language}"`),
    link: html.includes(`href="#${language}"`)
  }));
  // Assert
  assert.deepEqual(anchors, [{ section: true, link: true }, { section: true, link: true }]);
});

test('custom domain files are unchanged', () => {
  // Arrange
  const expected = 'hatchingdreamsgames.com';
  // Act
  const domain = read('CNAME').trim();
  // Assert
  assert.equal(domain, expected);
  assert.ok(existsSync(join(root, '.nojekyll')));
});

test('local references resolve from the site root', () => {
  // Arrange
  const references = localReferences();
  // Act
  const broken = references.filter(({ reference }) => !reference.startsWith('/') || !existsSync(join(root, toFile(reference))));
  // Assert
  assert.deepEqual(broken, []);
});

test('no third party resources are loaded', () => {
  // Arrange
  const remote = /^(https?:)?\/\//;
  // Act
  const fromPages = pages.flatMap(page => [...read(page).matchAll(/<(?:script|img|source|iframe|video|audio|embed)\b[^>]*?\ssrc(?:set)?="([^"]*)"|<link\b(?![^>]*rel="(?:canonical|alternate)")[^>]*?\shref="([^"]*)"/g)]
    .map(match => match[1] ?? match[2])
    .filter(reference => remote.test(reference)));
  const fromStyles = styles.flatMap(style => styleReferences(read(style)).filter(reference => remote.test(reference)));
  const fromImports = styles.filter(style => read(style).includes('@import'));
  const fromScripts = scripts.filter(script => /fetch\(|XMLHttpRequest|sendBeacon|WebSocket|import\(|https?:\/\//.test(read(script)));
  // Assert
  assert.deepEqual([...fromPages, ...fromStyles, ...fromImports, ...fromScripts], []);
});

test('nothing is stored in the browser', () => {
  // Arrange
  const storage = /document\.cookie|localStorage|sessionStorage|indexedDB|caches\.|serviceWorker/;
  // Act
  const offenders = [...pages, ...scripts].filter(path => storage.test(read(path)));
  // Assert
  assert.deepEqual(offenders, []);
});

test('every page restricts content to the site itself', () => {
  // Arrange
  const policy = /<meta http-equiv="Content-Security-Policy" content="default-src 'self'[^"]*">/;
  // Act
  const unprotected = pages.filter(page => !policy.test(read(page)));
  // Assert
  assert.deepEqual(unprotected, []);
});

test('animated styles honour reduced motion', () => {
  // Arrange
  const animated = styles.filter(style => /animation|transition|scroll-behavior/.test(read(style)));
  // Act
  const ignoring = animated.filter(style => !read(style).includes('prefers-reduced-motion'));
  // Assert
  assert.ok(animated.length > 0);
  assert.deepEqual(ignoring, []);
});

test('published files have no comments', () => {
  // Arrange
  const sources = [...pages, ...styles, ...scripts, ...published.filter(path => path.endsWith('.svg'))];
  // Act
  const commented = sources.filter(path => /<!--|\/\*|^\s*\/\//m.test(read(path)));
  // Assert
  assert.deepEqual(commented, []);
});

const homes = ['index.html', 'en/index.html'];

const structure = html => [...html.matchAll(/<([a-z][a-z0-9]*)\b[^>]*?>/g)]
  .map(([tag, name]) => [name, tag.match(/\sid="([^"]*)"/)?.[1], tag.match(/\sclass="([^"]*)"/)?.[1]].filter(Boolean).join(' '));

test('both homes exist in their language', () => {
  // Arrange
  const expected = ['pt-BR', 'en'];
  // Act
  const languages = homes.map(home => read(home).match(/<html lang="([^"]+)"/)?.[1]);
  // Assert
  assert.deepEqual(languages, expected);
});

test('both homes share the same structure', () => {
  // Arrange
  const [portuguese, english] = homes.map(read);
  // Act
  const shapes = [structure(portuguese), structure(english)];
  // Assert
  assert.deepEqual(shapes[1], shapes[0]);
  for (const id of ['top', 'games', 'studio', 'contact']) {
    assert.ok(portuguese.includes(`id="${id}"`), id);
  }
});

test('homes link each other, the policy and the contact address', () => {
  // Arrange
  const expected = ['/squirrelrush/privacy/', 'mailto:contato@hatchingdreamsgames.com'];
  // Act
  const [portuguese, english] = homes.map(home => htmlReferences(read(home)));
  // Assert
  assert.ok(portuguese.includes('/en/'));
  assert.ok(english.includes('/'));
  for (const reference of expected) {
    assert.ok(portuguese.some(link => link.startsWith(reference)), reference);
    assert.ok(english.some(link => link.startsWith(reference)), reference);
  }
});

test('images are described and sized', () => {
  // Arrange
  const images = pages.flatMap(page => (read(page).match(/<img\b[^>]*>/g) ?? []));
  // Act
  const incomplete = images.filter(image => !['alt', 'width', 'height'].every(name => new RegExp(` ${name}="`).test(image)));
  // Assert
  assert.ok(images.length > 0);
  assert.deepEqual(incomplete, []);
});

test('home first load fits the budget', () => {
  // Arrange
  const budget = 900 * 1024;
  const sizeOf = path => statSync(join(root, path)).size;
  // Act
  const weights = homes.map(home => {
    const html = read(home).replace(/<img\b[^>]*loading="lazy"[^>]*>/g, '');
    const direct = htmlReferences(html)
      .filter(reference => reference.startsWith('/') && /\.[a-z0-9]+$/i.test(reference))
      .map(toFile);
    const nested = direct.filter(path => path.endsWith('.css'))
      .flatMap(path => styleReferences(read(path)).filter(reference => reference.startsWith('/')).map(toFile));
    return [...new Set([home, ...direct, ...nested])].reduce((total, path) => total + sizeOf(path), 0);
  });
  // Assert
  assert.ok(weights.every(weight => weight < budget), weights.join(', '));
});

test('home content is visible when the script does not run', () => {
  // Arrange
  const rules = read('assets/site.css').match(/[^{}]*\[data-reveal\][^{}]*\{[^}]*\}/g) ?? [];
  // Act
  const hidingWithoutScript = rules.filter(rule => /opacity:\s*0\b|visibility:\s*hidden/.test(rule) && !rule.includes('.js '));
  // Assert
  assert.ok(rules.length > 0);
  assert.deepEqual(hidingWithoutScript, []);
});

test('home content is visible on paper', () => {
  // Arrange
  const styles = read('assets/site.css');
  // Act
  const printRules = styles.match(/@media print \{[^@]*?\[data-reveal\][^}]*opacity:\s*1[^}]*\}/);
  // Assert
  assert.ok(printRules);
});

test('both homes include the burst layers', () => {
  // Arrange
  const expected = [{ flash: 1, shards: 8 }, { flash: 1, shards: 8 }];
  // Act
  const layers = homes.map(home => ({
    flash: (read(home).match(/class="flash"/g) ?? []).length,
    shards: (read(home).match(/class="shard"/g) ?? []).length
  }));
  // Assert
  assert.deepEqual(layers, expected);
});

test('burst layers stay invisible when nothing is animating', () => {
  // Arrange
  const styles = read('assets/site.css');
  // Act
  const resting = ['flash', 'shard'].map(name => styles.match(new RegExp(`\n\.${name} \{[^}]*\}`))?.[0] ?? '');
  // Assert
  for (const rule of resting) {
    assert.match(rule, /opacity: 0;/);
  }
});

test('both homes tell the studio intro with the egg', () => {
  // Arrange
  const words = ['>Ha...<', '>HATCHING!<', '>Hatching<', '>Dreams<'];
  // Act
  const missing = homes.flatMap(home => words.filter(word => !read(home).includes(word)));
  // Assert
  assert.deepEqual(missing, []);
});

test('the egg opening plays once', () => {
  // Arrange
  const styles = read('assets/site.css');
  // Act
  const cycle = styles.match(/--cycle: ([\d.]+)s;/)?.[1];
  const timed = [...styles.matchAll(/animation: [^;]*var\(--cycle\)[^;]*;/g)].map(match => match[0]);
  // Assert
  assert.equal(cycle, '5.7');
  assert.ok(timed.length > 10);
  assert.deepEqual(timed.filter(rule => rule.includes('infinite')), []);
});

test('the egg opening ends on the cracked egg and the studio name', () => {
  // Arrange
  const styles = read('assets/site.css');
  const lastFrame = name => {
    const block = styles.split(`@keyframes ${name} `)[1]?.split('@')[0] ?? '';
    return block.match(/ 100% \{([^}]*)\}/)?.[1] ?? '';
  };
  // Act
  const frames = Object.fromEntries(['shell-show', 'studio-name', 'flash', 'gold', 'rays'].map(name => [name, lastFrame(name)]));
  // Assert
  assert.match(frames['shell-show'], /opacity: 1;/);
  assert.match(frames['studio-name'], /opacity: 1;/);
  for (const name of ['flash', 'gold', 'rays']) {
    assert.match(frames[name], /opacity: 0;/, name);
  }
});

test('tapping the egg replays the opening', () => {
  // Arrange
  const styles = read('assets/site.css');
  // Act
  const script = read('assets/site.js');
  // Assert
  assert.match(styles, /\.rewind \*[^{]*\{[^}]*animation: none !important/);
  assert.match(script, /classList\.add\('rewind'\)/);
  assert.match(script, /classList\.remove\('rewind'\)/);
});
