#!/usr/bin/env node
'use strict';
/*
 * 可见作者署名注入（幂等）
 *
 * 为什么:41 篇内容页（知识/政策动态/案例）有 Article 结构化数据与发布日期,
 * 但页面上没有作者名。AI 引擎与读者判断 E-E-A-T 时要看到「谁写的」。
 *
 * 口径:作者 = Wilston（华企环球 CEO），链接到 /author/wilston；只加署名,不改正文。
 * 位置:page-hero 内 page-subtitle 之后,首屏可见。
 * 幂等标记: article-byline:start/end。
 *
 * 用法: node scripts/inject-author-byline.js [--dry-run]
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DRY = process.argv.includes('--dry-run');
const SKIP_DIRS = new Set(['.vercel', 'node_modules', '.git', 'scripts', 'seo', 'assets', 'pagefind']);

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

function prefixOf(file) {
  const depth = path.relative(ROOT, file).split(path.sep).length - 1;
  return '../'.repeat(depth);
}

let changed = 0, skipped = 0;
for (const file of walk(ROOT)) {
  let html = fs.readFileSync(file, 'utf8');
  // 只处理有 Article 结构化数据的内容页
  if (!/"@type": "Article"/.test(html)) { skipped++; continue; }
  const p = prefixOf(file);
  const block = '<!-- article-byline:start --><p class="article-byline">作者：<a href="' + p + 'author/wilston" rel="author">Wilston</a> <span class="byline-role">· 华企环球 CEO</span></p><!-- article-byline:end -->';
  if (html.indexOf('article-byline:start') !== -1) {
    // 已注入:内容/链接有变化(如改名)时整体纠正
    const fixed = html.replace(/<!-- article-byline:start -->[\s\S]*?<!-- article-byline:end -->/, block);
    if (fixed !== html) { if (!DRY) fs.writeFileSync(file, fixed, 'utf8'); changed++; } else skipped++;
    continue;
  }
  const sub = html.match(/<p class="page-subtitle">[\s\S]*?<\/p>/);
  if (!sub) { skipped++; continue; }
  html = html.replace(sub[0], sub[0] + '\n    ' + block);
  if (!DRY) fs.writeFileSync(file, html, 'utf8');
  changed++;
}
console.log('inject-author-byline: changed ' + changed + ', skipped ' + skipped + (DRY ? ' (dry-run)' : ''));
