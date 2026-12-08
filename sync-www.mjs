// 把 PWA 的运行产物同步到 Capacitor 的 webDir（www/）。
// 只复制 APP 真正需要的静态文件：HTML/JS/SW/manifest + icons/ + cards 根目录 79 张 WebP。
// 排除：node_modules、src、cards/original*（原始大图快照）、.archify、工具脚本。
// Capacitor 内所有 web 资源都是本地文件，天然离线；SW 在 WebView 的 file:// 下不会注册，但不影响功能。
import { cpSync, mkdirSync, rmSync, readdirSync, statSync, copyFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const www = join(root, 'www');

// 1) 先重建 app.js + sw.js（保证同步的是最新内核）
const { build } = await import('esbuild');
const result = await build({
  entryPoints: [join(root, 'src', 'app.jsx')],
  bundle: true, format: 'esm', platform: 'browser', target: 'es2020',
  minify: true, write: false, legalComments: 'none', logLevel: 'warning',
});
const { writeFileSync } = await import('node:fs');
writeFileSync(join(root, 'app.js'), result.outputFiles[0].contents);
console.log('BUILT app.js', result.outputFiles[0].contents.length, 'bytes');

// 注意：sw.js 的版本哈希由 build.mjs 维护（含牌面字节）。这里直接复用根目录现有的 sw.js，
// 若牌面更新过，需先跑 `node build.mjs` 刷新 sw.js 版本，再跑本脚本。
if (!existsSync(join(root, 'sw.js'))) {
  console.error('MISSING sw.js —— 请先运行 node build.mjs');
  process.exit(1);
}

// 2) 清空 www/ 重建
rmSync(www, { recursive: true, force: true });
mkdirSync(www, { recursive: true });

// 3) 顶层文件
for (const f of ['index.html', 'app.js', 'sw.js', 'manifest.webmanifest']) {
  copyFileSync(join(root, f), join(www, f));
}
console.log('COPIED top-level files');

// 4) icons/ 整个目录
cpSync(join(root, 'icons'), join(www, 'icons'), { recursive: true });
console.log('COPIED icons/');

// 5) cards/ 根目录的 *.webp + manifest.json（跳过 original* 子目录）
const cardsSrc = join(root, 'cards');
const cardsDst = join(www, 'cards');
mkdirSync(cardsDst, { recursive: true });
let nWebp = 0;
for (const entry of readdirSync(cardsSrc)) {
  const full = join(cardsSrc, entry);
  if (!statSync(full).isFile()) continue; // 跳过 original/ original-v2/
  if (entry.endsWith('.webp') || entry === 'manifest.json') {
    copyFileSync(full, join(cardsDst, entry));
    if (entry.endsWith('.webp')) nWebp++;
  }
}
console.log('COPIED cards/', nWebp, 'webp + manifest.json');

// 6) 汇总
let total = 0;
(function walk(d) {
  for (const e of readdirSync(d)) {
    const f = join(d, e);
    if (statSync(f).isDirectory()) walk(f);
    else total += statSync(f).size;
  }
})(www);
console.log('WWW-READY', (total / 1024 / 1024).toFixed(1), 'MB');
