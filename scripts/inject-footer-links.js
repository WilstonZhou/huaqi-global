#!/usr/bin/env node
'use strict';
/*
 * 页脚「关于」栏补两个入口：作者 Wilston（/author/wilston）、更新日志（/changelog）。
 *
 * 为什么:新页面需要站内入口才能被爬虫发现并传递权重；改动只加两行链接,
 * 不动导航/首屏,不影响转化路径。
 * 幂等标记: footer-links:start/end（已有则跳过）。
 *
 * 用法: node scripts/inject-footer-links.js [--dry-run]
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DRY = process.argv.includes('--dry-run');
const SKIP_DIRS = new Set(['.vercel', 'node_modules', '.git', 'scripts', 'seo', 'assets', 'pagefind']);
const COL_RE = /(<div class="footer-col"><h3>关于<\/h3>)([\s\S]*?)(<\/div>)/;

function walk(dir, out) {
  out = out || [];
  for (const name of fs.readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (name.endsWith('.html')) out.push(p);
  }
  return out;
}

function depthPrefix(file) {
  const depth = path.relative(ROOT, file).split(path.sep).length - 1;
  return '../'.repeat(depth);
}

let changed = 0, skipped = 0;
for (const file of walk(ROOT)) {
  let html = fs.readFileSync(file, 'utf8');
  const p = depthPrefix(file);
  const add = '<!-- footer-links:start --><a href="' + p + 'author/wilston">作者 Wilston</a><a href="' + p + 'changelog">更新日志</a><!-- footer-links:end -->';
  if (html.indexOf('footer-links:start') !== -1) {
    // 已注入:仅当前缀写错(如子目录页用了 ./)时纠正
    const fixed = html.replace(/<!-- footer-links:start -->[\s\S]*?<!-- footer-links:end -->/, add);
    if (fixed !== html) { if (!DRY) fs.writeFileSync(file, fixed, 'utf8'); changed++; } else skipped++;
    continue;
  }
  const m = html.match(COL_RE);
  if (!m) { skipped++; continue; }
  html = html.replace(COL_RE, function (_, a, b, c) { return a + b + add + c; });
  if (!DRY) fs.writeFileSync(file, html, 'utf8');
  changed++;
}
console.log('inject-footer-links: changed ' + changed + ', skipped ' + skipped + (DRY ? ' (dry-run)' : ''));
