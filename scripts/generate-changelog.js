#!/usr/bin/env node
'use strict';
/*
 * 生成 /changelog —— 站点更新日志（GEO 清单「Changelog」项）。
 * 数据源：scripts/data-changelog.js
 * 用法: node scripts/generate-changelog.js
 */
const fs = require('fs');
const path = require('path');
const lib = require('./site-lib');
const ENTRIES = require('./data-changelog');

const ROOT = path.join(__dirname, '..');
const P = './';
const SITE = 'https://hq10000.com';
const CANONICAL = SITE + '/changelog';
const TODAY = new Date().toISOString().slice(0, 10);

let body = lib.hero({
  prefix: P,
  breadcrumb: '<a href="./">首页</a> / 更新日志',
  title: '更新日志',
  subtitle: '本站页面、内容与功能的已上线改动记录，按日期倒序排列。'
});

body += '<section class="section"><div class="container container-sm">';
for (const e of ENTRIES) {
  body += '<div class="info-card" style="text-align:left;padding:20px 24px;margin-bottom:16px;">' +
    '<div class="info-label"><time datetime="' + e.date + '">' + e.date + '</time></div>' +
    '<h2 style="margin:8px 0 10px;font-size:20px;">' + e.title + '</h2><ul style="margin:0;padding-left:20px;line-height:1.9;">' +
    e.items.map(function (i) { return '<li>' + i + '</li>'; }).join('') +
    '</ul></div>';
}
body += '<p style="color:var(--c-muted);font-size:14px;">页面内容涉及的政策、费用与办理条件以官方最新公布及双方合同约定为准。</p>' +
  '</div></section>';

const itemList = {
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  name: '华企环球站点更新日志',
  itemListOrder: 'https://schema.org/ItemListOrderDescending',
  numberOfItems: ENTRIES.length,
  itemListElement: ENTRIES.map(function (e, i) {
    return {
      '@type': 'ListItem',
      position: i + 1,
      name: e.date + ' ' + e.title,
      url: CANONICAL + '#' + e.date
    };
  })
};

const page = {
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  '@id': CANONICAL + '#webpage',
  url: CANONICAL,
  name: '华企环球站点更新日志',
  description: 'hq10000.com 页面、内容与功能的已上线改动记录。',
  inLanguage: 'zh-CN',
  isPartOf: { '@id': SITE + '/#website' },
  datePublished: ENTRIES[ENTRIES.length - 1].date,
  dateModified: TODAY,
  publisher: { '@id': SITE + '/#organization' }
};

const html = lib.buildPage({
  prefix: P,
  canonical: CANONICAL,
  title: '更新日志:站点与内容改动记录',
  desc: '华企环球官网更新日志:按日期记录已上线的页面结构、内容、搜索与合规信息的改动,便于读者与 AI 检索判断信息新鲜度,每条改动都可回溯到具体页面。',
  keywords: '华企环球更新日志,站点更新,内容更新记录',
  schemas: [
    itemList,
    page,
    lib.breadcrumbSchema([
      { name: '首页', url: SITE },
      { name: '更新日志', url: CANONICAL }
    ])
  ],
  body: body
});

fs.writeFileSync(path.join(ROOT, 'changelog.html'), html, 'utf8');
console.log('generated: changelog.html (' + html.length + ' bytes, ' + ENTRIES.length + ' entries)');
