// 修复带语法错误的 WebSite JSON-LD 块(2026-12-15)。
//
// 背景:#103 品牌归一改 scripts/inject-website-node.js 时把 NODE 里的 "]," 写成了 "…+ ',',",
// 导致 2026-12-12 之后新注入 WebSite 节点的 18 个页面 JSON-LD 语法错误(数组不闭合)。
// 生成器/注入脚本已在 #109 修好,但已写出的坏块不会被 hasWebsiteNode 识别(parse 失败跳过),
// 也不会被 postprocess-brand 重写。本脚本把这些坏块重建为 brand.js 的 canonical WebSite 节点。
//
// 用法: node scripts/fix-website-node-json.js [--dry-run]
'use strict';
const fs = require('fs');
const path = require('path');
const BRAND = require('./brand');

const ROOT = path.resolve(__dirname, '..');
const DRY = process.argv.includes('--dry-run');
const SKIP_DIRS = new Set(['.git', 'node_modules', '.vercel', 'seo', 'scripts', 'assets']);

const WEBSITE = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': 'https://hq10000.com/#website',
  url: 'https://hq10000.com/',
  name: BRAND.name,
  alternateName: BRAND.siteAlternateName.slice(),
  description: '华企环球团队自 2018 年起从事企业出海服务；现运营主体成立于 2023 年 11 月,总部深圳,业务覆盖全球60多个国家及地区。提供海外公司注册、银行开户、年审审计、税务规划等一站式出海服务。',
  inLanguage: 'zh-CN',
  publisher: { '@id': 'https://hq10000.com/#organization' }
};

function canonicalBlock() {
  const lines = ['{'];
  const entries = Object.entries(WEBSITE);
  entries.forEach(([k, v], i) => {
    const comma = i === entries.length - 1 ? '' : ',';
    if (Array.isArray(v)) {
      lines.push('  "' + k + '": [');
      v.forEach((item, j) => lines.push('    "' + item + '"' + (j === v.length - 1 ? '' : ',')));
      lines.push('  ]' + comma);
    } else if (v && typeof v === 'object') {
      lines.push('  "' + k + '": { "@id": "' + v['@id'] + '" }' + comma);
    } else {
      lines.push('  "' + k + '": ' + JSON.stringify(v) + comma);
    }
  });
  lines.push('}');
  return lines.join('\n');
}

function walk(dir, acc) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith('.html')) acc.push(p);
  }
  return acc;
}

const BLOCK_RE = /<script([^>]*application\/ld\+json[^>]*)>([\s\S]*?)<\/script>/g;
const fixed = [];
const left = [];

for (const file of walk(ROOT, []).sort()) {
  let html = fs.readFileSync(file, 'utf8');
  let changed = 0;
  html = html.replace(BLOCK_RE, (m, attrs, body) => {
    try { JSON.parse(body); return m; } catch (e) { /* 坏块 */ }
    if (!/"@type"\s*:\s*"WebSite"/.test(body)) {
      left.push(path.relative(ROOT, file));
      return m;
    }
    changed++;
    const lead = (body.match(/^\s*/) || [''])[0];
    const trail = (body.match(/\s*$/) || [''])[0];
    return '<script' + attrs + '>' + lead + canonicalBlock() + trail + '</script>';
  });
  // 去重:同一 @id 的 WebSite 块只留第一个(注入脚本在坏块上重复注入会留下多份)
  let deduped = 0;
  const seenWebsite = new Set();
  html = html.replace(BLOCK_RE, (m, attrs, body) => {
    try {
      const data = JSON.parse(body);
      if (data && data['@type'] === 'WebSite') {
        const id = data['@id'] || 'website';
        if (seenWebsite.has(id)) { deduped++; return ''; }
        seenWebsite.add(id);
      }
    } catch (e) { /* 已处理过,不会到这里 */ }
    return m;
  });

  if (changed || deduped) {
    if (!DRY) fs.writeFileSync(file, html, 'utf8');
    fixed.push(path.relative(ROOT, file) + ' ×' + changed + (deduped ? '(+去重 ' + deduped + ')' : ''));
  }
}

console.log('修复页面 ' + fixed.length + ' 个' + (DRY ? ' [dry-run]' : ''));
fixed.forEach(f => console.log('  - ' + f));
if (left.length) {
  console.log('仍有语法错误且不是 WebSite 块的页面 ' + left.length + ' 个:');
  left.forEach(f => console.log('  ! ' + f));
}
