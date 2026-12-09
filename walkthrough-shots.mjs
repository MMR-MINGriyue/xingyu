/* 走查截图：320/360/390 三档 × 五页，存档到 divination-design */
import { createRequire } from 'node:module';
const require2 = createRequire('C:/Users/Mr.Ma/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/');
const { chromium } = require2('playwright');
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';

const port = 8862;
const server = spawn('node', ['serve.mjs'], {
  cwd: process.cwd(),
  env: { ...process.env, PORT: String(port) },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let serverOut = '';
server.stdout.on('data', (d) => { serverOut += String(d); });
server.stderr.on('data', (d) => { serverOut += String(d); });
for (let i = 0; i < 40; i++) {
  await sleep(250);
  if (serverOut.includes(String(port))) break;
}
console.log('SERVER-UP');

const browser = await chromium.launch({
  headless: true,
  executablePath: 'C:/Users/Mr.Ma/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe',
});
const outDir = 'D:/workspace/divination-design';
mkdirSync(outDir, { recursive: true });
const tabs = ['today', 'divine', 'deck', 'records', 'settings'];
for (const w of [320, 360, 390]) {
  const page = await browser.newPage({ viewport: { width: w, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  for (const tab of tabs) {
    await page.goto(`http://127.0.0.1:${port}/#${tab}`, { waitUntil: 'networkidle' });
    await sleep(400);
    const f = join(outDir, `mobile-walk-${w}-${tab}.png`);
    await page.screenshot({ path: f, fullPage: false });
    console.log('SHOT', w, tab);
  }
  await page.close();
}
await browser.close();
server.kill();
console.log('DONE');
process.exit(0);
