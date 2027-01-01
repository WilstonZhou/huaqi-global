#!/usr/bin/env node
'use strict';
/*
 * query fan-out 补充 FAQ 注入（幂等）
 *
 * 背景：AI Overviews / AI Mode 会把一个主问题拆成多个相关子问题（query fan-out）分别检索。
 * 给 AI 曝光最高的页面（首页 / 关于 / 联系）补「品牌信任 + 决策前」子问题，答案只用站内已有事实。
 *
 * 数据源：scripts/data-fanout-faq.json
 * 动作：改可见 FAQ 区块（追加或整体替换），并按可见问答重建该页 FAQPage JSON-LD。
 * 幂等：已注入的页面用 <!-- fanout-faq:start --> 标记跳过。
 *
 * 用法: node scripts/inject-fanout-faq.js [--dry-run]
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DRY = process.argv.includes('--dry-run');
const DATA = require('./data-fanout-faq.json');

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function itemHtml(it) {
  return '<div class="faq-item"><div class="faq-q" role="button" tabindex="0" aria-expanded="false">' + esc(it.q) +
    '</div><div class="faq-a"><p>' + esc(it.a) + '</p></div></div>';
}

/* 定位容器并找到匹配的 </div>（按 div 深度） */
function containerRange(html) {
  let m = html.match(/<div class="faq-list">/) || html.match(/<div id="faqList">/);
  if (!m) return null;
  const start = m.index + m[0].length;
  const re = /<div\b|<\/div>/g;
  re.lastIndex = start;
  let depth = 1, t;
  while ((t = re.exec(html))) {
    depth += t[0] === '</div>' ? -1 : 1;
    if (depth === 0) return { openEnd: start, closeStart: t.index };
  }
  return null;
}

function parseFaqItems(block) {
  const out = [];
  const re = /<div class="faq-item">\s*<div class="faq-[^"]*"[^>]*>([\s\S]*?)<\/div>\s*<div class="faq-a">([\s\S]*?)<\/div>\s*<\/div>/g;
  let m;
  while ((m = re.exec(block))) {
    const q = m[1].replace(/<[^>]+>/g, '').trim();
    const a = m[2].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
    if (q && a) out.push({ q: q, a: a });
  }
  return out;
}

function rebuildSchema(html, items) {
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html))) {
    let obj;
    try { obj = JSON.parse(m[1]); } catch (e) { continue; }
    const nodes = Array.isArray(obj) ? obj : [obj];
    const fp = nodes.find(function (n) { return n && n['@type'] === 'FAQPage'; });
    if (!fp) continue;
    fp.mainEntity = items.map(function (it) {
      return { '@type': 'Question', name: it.q, acceptedAnswer: { '@type': 'Answer', text: it.a } };
    });
    const block = '<script type="application/ld+json">\n' + JSON.stringify(obj, null, 2) + '\n</script>';
    return { html: html.slice(0, m.index) + block + html.slice(m.index + m[0].length), found: true };
  }
  return { html: html, found: false };
}

let changed = 0;
for (const rel of Object.keys(DATA.pages)) {
  const conf = DATA.pages[rel];
  const p = path.join(ROOT, rel);
  let html = fs.readFileSync(p, 'utf8');
  if (html.indexOf('fanout-faq:start') !== -1) { console.log('skip (already): ' + rel); continue; }
  const r = containerRange(html);
  if (!r) { console.log('skip (no faq container): ' + rel); continue; }
  const itemsHtml = conf.items.map(itemHtml).join('');
  let next;
  if (conf.mode === 'replace') {
    next = html.slice(0, r.openEnd) + '\n<!-- fanout-faq:start -->' + itemsHtml + '<!-- fanout-faq:end -->\n' + html.slice(r.closeStart);
  } else {
    next = html.slice(0, r.closeStart) + '\n<!-- fanout-faq:start -->' + itemsHtml + '<!-- fanout-faq:end -->\n' + html.slice(r.closeStart);
  }
  const blockStart = next.indexOf(conf.mode === 'replace' ? '<!-- fanout-faq:start -->' : '<!-- fanout-faq:start -->');
  const blockEnd = next.indexOf('<!-- fanout-faq:end -->') + '<!-- fanout-faq:end -->'.length;
  const visible = next.slice(blockStart, blockEnd);
  const parsed = conf.mode === 'replace' ? parseFaqItems(visible) : parseFaqItems(next.slice(r.openEnd, next.indexOf('<!-- fanout-faq:start -->')) + visible);
  const sch = rebuildSchema(next, parsed);
  if (!sch.found) console.log('warn: no FAQPage schema on ' + rel);
  if (!DRY) fs.writeFileSync(p, sch.html, 'utf8');
  changed++;
  console.log('injected ' + rel + ': items=' + parsed.length + ' schema=' + sch.found);
}
console.log('inject-fanout-faq: changed ' + changed + (DRY ? ' (dry-run)' : ''));
