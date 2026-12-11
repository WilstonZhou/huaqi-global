#!/usr/bin/env node
'use strict';
/*
 * 品牌口径统一(幂等后处理)
 *
 * 规范: website-ops/projects/hq10000/BRAND.md
 * 做四件事,全部可重复执行:
 *   1. <title> 归一:去掉尾部品牌段 → 统一追加 " | HQ10000华企环球"(首页/404 走固定形态)
 *   2. og:site_name / JSON-LD 的 Organization、WebSite 的 name、legalName、alternateName 统一
 *   3. H1 去 emoji/国旗/™ 等图标字符(图标改由 CSS 承载)
 *   4. 正文/页头/页脚的废弃写法替换(华企环球国际咨询、HUAQI GLOBAL、华企环球(HQ10000.com))
 *
 * 不触碰:URL、canonical、hreflang、日期、内链、sitemap 路径。
 */
const fs = require('fs');
const path = require('path');
const BRAND = require('./brand');

const ROOT = path.resolve(__dirname, '..');
const SKIP_DIRS = new Set(['.git', '.vercel', 'node_modules', 'seo', '.github', 'reports']);
const ORG_TYPES = ['Organization', 'ProfessionalService', 'Corporation', 'LocalBusiness'];
const EMOJI_RE = /[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{20E3}\u{2122}]/gu;

function collect(dir, acc) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) {
      if (!SKIP_DIRS.has(e.name)) collect(path.join(dir, e.name), acc);
    } else if (e.name.endsWith('.html')) {
      acc.push(path.join(dir, e.name));
    }
  }
  return acc;
}

function userPath(file) {
  return path.relative(ROOT, file).split(path.sep).join('/');
}

/* ---------- 1. title ---------- */
function isBrandOnly(seg) {
  const bare = seg
    .replace(/hq10000\.com/gi, '')
    .replace(/华企环球国际咨询|华企环球|HQ10000|HUAQI|Huaqi/gi, '')
    .replace(/[\s·、,，|｜:：()（）\-—.。]/g, '');
  return bare.length === 0;
}

function stripBrand(rawTitle) {
  let t = ' ' + rawTitle.trim() + ' ';
  // 内联品牌尾巴(与关键词同段):"汇丰/星展·华企环球" → "汇丰/星展"
  t = t.replace(/\s*[·、,，\-—]\s*华企环球国际咨询\s*/g, ' ');
  t = t.replace(/\s*[·、,，\-—]\s*华企环球\s*/g, ' ');
  t = t.replace(/华企环球国际咨询/g, ' ');
  t = t.replace(/\s*华企环球\s*[(（]HQ10000\.com[)）]/g, ' ');
  // 分段品牌尾巴:"A | B | 华企环球" → "A | B"
  let segs = t.split(/\s*[|｜]\s*/).map(s => s.replace(/[\s·、,，\-—]+$/, '').replace(/^[\s·、,，\-—]+/, '').trim());
  while (segs.length > 1 && (segs[segs.length - 1] === '' || isBrandOnly(segs[segs.length - 1]))) segs.pop();
  segs = segs.filter(s => s !== '');
  return segs.join(' | ').replace(/\s+/g, ' ').trim();
}

function normalizeTitle(rel, rawTitle) {
  if (rel === 'index.html') return BRAND.homeTitle;
  if (rel === '404.html') return BRAND.notFoundTitle;
  const base = BRAND.titleOverrides[rel] || stripBrand(rawTitle);
  return base.replace(/\s*[|｜]\s*$/, '') + BRAND.titleSuffix;
}

/* ---------- 2. JSON-LD ---------- */
function walk(node) {
  if (Array.isArray(node)) {
    node.forEach(walk);
  } else if (node && typeof node === 'object') {
    const types = Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
    if (types.some(t => ORG_TYPES.includes(t))) {
      node.name = BRAND.name;
      node.legalName = BRAND.legal;
      node.alternateName = BRAND.orgAlternateName.slice();
    } else if (types.includes('WebSite')) {
      node.name = BRAND.name;
      node.alternateName = BRAND.siteAlternateName.slice();
    }
    Object.keys(node).forEach(k => walk(node[k]));
  }
}

function isPrim(v) {
  return v === null || ['string', 'number', 'boolean'].includes(typeof v);
}

/* 按仓库既有风格输出:小对象保持 { "@id": "..." } 内联,长对象换行缩进 */
function stringify(node, ind) {
  ind = ind || 0;
  const pad = ' '.repeat(ind);
  const inner = ' '.repeat(ind + 2);
  if (Array.isArray(node)) {
    if (!node.length) return '[]';
    return '[\n' + node.map(v => inner + stringify(v, ind + 2)).join(',\n') + '\n' + pad + ']';
  }
  if (node && typeof node === 'object') {
    const keys = Object.keys(node);
    if (!keys.length) return '{}';
    const primOnly = keys.every(k => isPrim(node[k]));
    if (primOnly && keys.length === 1) {
      const inline = '{ ' + keys.map(k => JSON.stringify(k) + ': ' + JSON.stringify(node[k])).join(', ') + ' }';
      if (inline.length <= 72) return inline;
    }
    return '{\n' + keys.map(k => inner + JSON.stringify(k) + ': ' + stringify(node[k], ind + 2)).join(',\n') + '\n' + pad + '}';
  }
  return JSON.stringify(node);
}

function fixJsonLd(html) {
  return html.replace(/<script([^>]*application\/ld\+json[^>]*)>([\s\S]*?)<\/script>/g, (m, attrs, body) => {
    let data;
    try {
      data = JSON.parse(body);
    } catch (e) {
      return m;
    }
    const before = JSON.stringify(data);
    walk(data);
    if (JSON.stringify(data) === before) return m;
    const out = stringify(data, 0);
    if (out.includes('</')) return m; // 防御:内容里出现 </ 会截断 script
    // 保留原有的首尾空白,避免整块位移造成无意义 diff
    const lead = (body.match(/^\s*/) || [''])[0];
    const trail = (body.match(/\s*$/) || [''])[0];
    return '<script' + attrs + '>' + lead + out + trail + '</script>';
  });
}

/* ---------- 3. H1 去图标 ---------- */
function fixH1(html) {
  return html.replace(/(<h1[^>]*>)([\s\S]*?)(<\/h1>)/g, (m, open, inner, close) => {
    // 品牌顺序归一:华企环球 HQ10000 / HQ10000 华企环球 → HQ10000华企环球
    const ordered = inner.replace(/华企环球\s*[·、]?\s*HQ10000/g, BRAND.name)
      .replace(/HQ10000\s*[·、]?\s*华企环球/g, BRAND.name);
    if (!EMOJI_RE.test(ordered)) {
      EMOJI_RE.lastIndex = 0;
      return ordered === inner ? m : open + ordered + close;
    }
    EMOJI_RE.lastIndex = 0;
    inner = ordered;
    const cleaned = inner
      .replace(EMOJI_RE, '')
      .replace(/^(\s|<span[^>]*>)*[\s·、,，|]+/, m => (m.match(/<span[^>]*>/g) || []).join(''))
      .replace(/[ \t]{2,}/g, ' ');
    return open + cleaned + close;
  });
}

/* ---------- 4. 废弃写法 ---------- */
function fixBanned(html) {
  return html
    .replace(/华企环球\s*[(（]\s*HQ10000\.com\s*[)）]/g, BRAND.name)
    .replace(/(<small[^>]*>)\s*HUAQI GLOBAL\s*(<\/small>)/gi, '$1' + BRAND.logoSub + '$2')
    .replace(/华企环球国际咨询/g, BRAND.zh);
}

function processFile(file) {
  const rel = userPath(file);
  const src = fs.readFileSync(file, 'utf8');
  let out = src;

  const titleMatch = out.match(/<title>([\s\S]*?)<\/title>/);
  if (titleMatch) {
    const want = normalizeTitle(rel, titleMatch[1]);
    if (want.trim() !== titleMatch[1].trim()) {
      out = out.replace(/<title>[\s\S]*?<\/title>/, '<title>' + want + '</title>');
    }
    const w = BRAND.displayWidth(want);
    if (w > BRAND.titleMaxWidth) {
      console.log('  ⚠ title 超宽 ' + w.toFixed(1) + ' 汉字: ' + rel + ' → ' + want);
    }
  }

  out = out.replace(/(<meta\s+property=["']og:site_name["']\s+content=["'])([^"']*)(["'])/g,
    (m, a, v, c) => (v === BRAND.name ? m : a + BRAND.name + c));

  // og:title / twitter:title 与 <title> 保持一致(社交卡片不能还挂着旧品牌)
  if (titleMatch) {
    const want = normalizeTitle(rel, titleMatch[1]);
    out = out.replace(/(<meta\s+property=["']og:title["']\s+content=["'])[^"']*(["'])/g,
      (m, a, c) => a + want.replace(/"/g, '&quot;') + c);
    out = out.replace(/(<meta\s+name=["']twitter:title["']\s+content=["'])[^"']*(["'])/g,
      (m, a, c) => a + want.replace(/"/g, '&quot;') + c);
  }

  out = fixJsonLd(out);
  out = fixH1(out);
  out = fixBanned(out);

  if (out !== src) {
    fs.writeFileSync(file, out);
    return true;
  }
  return false;
}

const files = collect(ROOT, []);
let changed = 0;
for (const f of files) {
  if (processFile(f)) changed++;
}
console.log('brand: 扫描 ' + files.length + ' 页,改写 ' + changed + ' 页');
