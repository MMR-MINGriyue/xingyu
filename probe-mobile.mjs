// 手机适配审查探针：在 N 档宽度下加载 app，逐页注入 CSS 探针脚本，
// 量化横向溢出 / 触摸目标 <44px / 字号 <12px / 元素超宽，输出 JSON 报告。
// 用法：node probe-mobile.mjs [--port 8861]
import { createRequire } from 'node:module';
const require2 = createRequire('C:/Users/Mr.Ma/AppData/Local/npm-cache/_npx/9833c18b2d85bc59/node_modules/');
const { chromium } = require2('playwright');
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const port = 8861;
const widths = [320, 360, 390];
const tabs = ['今日', '占卜', '牌库', '记录', '设置'];
const routes = { '今日': '#today', '占卜': '#divine', '牌库': '#deck', '记录': '#records', '设置': '#settings' };

// 1) 起静态服务（serve.mjs 需 PORT 环境变量）
const server = spawn(process.execPath, ['serve.mjs'], {
  env: { ...process.env, PORT: String(port) },
  stdio: ['ignore', 'pipe', 'pipe'],
});
let serverOut = '';
server.stdout.on('data', (d) => { serverOut += d; });
server.stderr.on('data', (d) => { serverOut += d; });
await sleep(1200);
if (!serverOut.includes('8861')) {
  console.log('SERVER-OUT', serverOut.slice(0, 300));
}

// 探针脚本：在页面内执行，返回问题清单
const probeFn = () => {
  const issues = [];
  const add = (t, x) => issues.push(`${t}: ${x}`);
  const de = document.documentElement;
  if (de.scrollWidth > de.clientWidth + 1) add('overflowX', `scrollW=${de.scrollWidth} clientW=${de.clientWidth}`);
  // 触摸目标
  const sels = 'button, a, .pwa-chip, .pwa-rec, .pwa-tab, input[type=checkbox], .pwa-switch, .pwa-btn';
  document.querySelectorAll(sels).forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width > 0 && r.height > 0 && r.height < 44) {
      /* checkbox 本体可以小于 44——只要最近的 label/可点父行 ≥44 就符合规范 */
      const p = el.closest('label, .pwa-switch, .pwa-rec, button, .pwa-tab');
      const pr = p ? p.getBoundingClientRect() : null;
      if (el.type === 'checkbox' && pr && pr.height >= 44) return;
      add('smallTouch', `h=${Math.round(r.height)} ${(el.className || el.tagName).toString().slice(0, 40)}`);
    }
  });
  // 字号过小（叶子文本 <12px）
  document.querySelectorAll('*').forEach((el) => {
    if (el.children.length > 0) return;
    const t = (el.textContent || '').trim();
    if (t.length < 3) return;
    const fs = parseFloat(getComputedStyle(el).fontSize);
    if (fs < 12 && fs > 0) add('smallFont', `${fs}px "${t.slice(0, 14)}"`);
  });
  // 元素超宽（右边超出视口）
  document.querySelectorAll('.pwa-card, .pwa-main > *, .pwa-table').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.right > de.clientWidth + 1) add('tooWide', `right=${Math.round(r.right)} vw=${de.clientWidth} ${(el.className || '').toString().slice(0, 40)}`);
  });
  return issues;
};

const browser = await chromium.launch({
  headless: true,
  channel: undefined,
  executablePath: 'C:/Users/Mr.Ma/AppData/Local/ms-playwright/chromium_headless_shell-1228/chrome-headless-shell-win64/chrome-headless-shell.exe',
});
const report = {};
for (const w of widths) {
  const page = await browser.newPage({ viewport: { width: w, height: 780 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' });
  await sleep(400);
  for (const tab of tabs) {
    await page.evaluate((r) => { location.hash = r; }, routes[tab]);
    await sleep(500);
    const issues = await page.evaluate(probeFn);
    report[`${w}/${tab}`] = issues;
  }
  await page.close();
}
await browser.close();
server.kill();

// 汇总输出
let total = 0;
for (const [k, v] of Object.entries(report)) {
  if (v.length) { total += v.length; console.log(`\n=== ${k} (${v.length}) ===`); v.forEach((x) => console.log('  ' + x)); }
}
console.log(`\nTOTAL-ISSUES ${total}`);
