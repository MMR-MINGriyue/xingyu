import { build } from 'esbuild';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';

const root = process.cwd();

// 1) 打包应用（React + 内核 + UI 全内联，单文件、离线可用）
const result = await build({
  entryPoints: [join(root, 'src', 'app.jsx')],
  bundle: true,
  format: 'esm',
  platform: 'browser',
  target: 'es2020',
  minify: true,
  write: false,
  legalComments: 'none',
  logLevel: 'warning',
});
const js = result.outputFiles[0].contents;
writeFileSync(join(root, 'app.js'), js);
console.log('WROTE app.js', js.length, 'bytes');

// 2) 读取牌面清单（cards/manifest.json：78 张 AI 牌 + back）
const manifestPath = join(root, 'cards', 'manifest.json');
let manifest = null;
let manifestBytes = null;
if (existsSync(manifestPath)) {
  try {
    manifestBytes = readFileSync(manifestPath);
    manifest = JSON.parse(manifestBytes.toString('utf8'));
    if (!manifest || typeof manifest.cards !== 'object' || !manifest.cards) manifest = null;
  } catch (e) {
    console.log('MANIFEST-INVALID', String(e && e.message ? e.message : e));
    manifest = null;
  }
}

// 3) SW 缓存版本：v2 前缀 + 内容哈希。
//    hash 输入包含 app.js、manifest 内容，以及每张牌面的实际字节——
//    否则「只换牌面图片」不会改缓存版本，已装机的手机会继续吃旧缓存里的旧牌面。
let sw = readFileSync(join(root, 'sw.js'), 'utf8');
const cardBuffers = manifest
  ? Object.values(manifest.cards)
      .map((c) => c && typeof c.file === 'string' && c.file.startsWith('cards/') ? c.file : null)
      .filter(Boolean)
      .map((f) => { try { return readFileSync(join(root, f)); } catch (_) { return null; } })
      .filter(Boolean)
  : [];
const hashInput = Buffer.concat([
  Buffer.from(js),
  manifestBytes || Buffer.alloc(0),
  ...cardBuffers,
]);
const hash = createHash('sha1').update(hashInput).digest('hex').slice(0, 10);
console.log('HASH-INPUT', 'app.js + manifest +', cardBuffers.length, 'card files');
const version = `xingyu-v2-${hash}`;
// 幂等：替换生成过的 v1/v2 版本号，或占位符 __CACHE_HASH__
if (sw.includes('__CACHE_HASH__')) {
  sw = sw.replace('__CACHE_HASH__', hash);
} else {
  sw = sw.replace(/xingyu-v[12]-[0-9a-f]{10}/, version);
}

// 4) 注入 79 张 WebP 路径到 sw.js 的两个标记之间（幂等）。
//    manifest 不存在时保留 sw.js 现状，build 仍成功。
const START = '/*__CARD_ASSETS_START__*/';
const END = '/*__CARD_ASSETS_END__*/';
if (manifest) {
  const files = Object.values(manifest.cards)
    .map((c) => c && typeof c.file === 'string' ? c.file : null)
    .filter((f) => f && f.startsWith('cards/') && f.endsWith('.webp'));
  const lines = files.map((f) => `  './${f}',`).join('\n');
  const block = `${START}\nconst CARD_ASSETS = [\n${lines}\n];\n${END}`;
  const s = sw.indexOf(START);
  const e = sw.indexOf(END, s >= 0 ? s : 0);
  if (s >= 0 && e >= 0) sw = sw.slice(0, s) + block + sw.slice(e + END.length);
  else if (s >= 0) sw = sw.slice(0, s) + block;
  else console.log('SW-CARD-MARKERS-MISSING');
  console.log('SW-CARD-ASSETS', files.length);
} else {
  console.log('SW-CARD-ASSETS SKIP (no manifest)');
}
writeFileSync(join(root, 'sw.js'), sw);
console.log('SW-CACHE', version);

// 5) 校验必要文件齐全
const need = ['index.html', 'manifest.webmanifest', 'app.js', 'sw.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png'];
let ok = true;
for (const f of need) {
  const p = join(root, f);
  if (!existsSync(p)) { console.log('MISSING', f); ok = false; }
}
console.log(ok ? 'BUILD-OK' : 'BUILD-INCOMPLETE');
