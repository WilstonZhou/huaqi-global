#!/usr/bin/env node
'use strict';
/*
 * 站内搜索（site-search）模板注入 —— 幂等后处理脚本。
 *
 * 做四件事（全部按标记判重，可反复执行；已挂入 scripts/postprocess-all.js 链尾）：
 *   1) 每个页面注入顶部导航搜索图标 + 全站搜索弹层 + 搜索样式/脚本
 *   2) 对需要被索引的页面打 Pagefind 标记：
 *        <main data-pagefind-body data-pagefind-filter="category:xxx">
 *        首个 <h1 data-pagefind-meta="title">
 *        <head> 内 category / summary meta 与 category filter
 *        header / footer / 面包屑 / CTA / 相关推荐区块 data-pagefind-ignore
 *   3) 首页「知识中心」板块标题旁追加弱化文案「找不到想要的内容？全站搜索 →」
 *   4) 工具类页面（AI 智能匹配、交付追踪、成本速查）补充功能描述文本
 *
 * 不索引的页面：404.html、search.html（只注入入口与弹层，不打 pagefind 标记）。
 *
 * 用法: node scripts/inject-search.js [--only=services,country] [--dry-run]
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const DRY = process.argv.includes('--dry-run');
const ONLY_ARG = process.argv.find((a) => a.startsWith('--only='));
const ONLY = ONLY_ARG ? ONLY_ARG.slice('--only='.length).split(',').filter(Boolean) : null;

const SKIP_DIRS = new Set(['seo', 'docs', 'scripts', 'api', 'assets', 'node_modules', 'pagefind', '.git', '.vercel', '.github']);

const HEAD_START = '<!-- site-search:head:start -->';
const HEAD_END = '<!-- site-search:head:end -->';
const WIDGET_START = '<!-- site-search:widget:start -->';
const WIDGET_END = '<!-- site-search:widget:end -->';
const HINT_START = '<!-- site-search:hint:start -->';
const HINT_END = '<!-- site-search:hint:end -->';
const TOOL_START = '<!-- site-search:tool-desc:start -->';
const TOOL_END = '<!-- site-search:tool-desc:end -->';

const ICON_SEARCH = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/></svg>';
const ICON_CLOSE = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';

const SEARCH_BTN = '<button class="nav-search-btn" id="navSearchBtn" type="button" aria-label="打开全站搜索" aria-haspopup="dialog" aria-controls="siteSearchModal">' + ICON_SEARCH + '</button>';
const SEARCH_BTN_INLINE = '<button class="nav-search-btn nav-search-btn-inline" id="navSearchBtn" type="button" aria-label="打开全站搜索" aria-haspopup="dialog" aria-controls="siteSearchModal">搜索 ' + ICON_SEARCH + '</button>';

const MODAL = [
  WIDGET_START,
  '<div class="site-search-modal" id="siteSearchModal" hidden>',
  '  <div class="site-search-backdrop" data-search-close></div>',
  '  <div class="site-search-dialog" role="dialog" aria-modal="true" aria-labelledby="siteSearchLabel">',
  '    <div class="site-search-head">',
  '      <span class="site-search-head-icon" aria-hidden="true">' + ICON_SEARCH + '</span>',
  '      <label class="sr-only" id="siteSearchLabel" for="siteSearchInput">全站搜索</label>',
  '      <input class="site-search-input" id="siteSearchInput" type="search" placeholder="搜索服务、国家、政策、办理指南……" autocomplete="off" autocapitalize="none" enterkeyhint="search">',
  '      <button class="site-search-close" type="button" data-search-close aria-label="关闭搜索">' + ICON_CLOSE + '</button>',
  '    </div>',
  '    <div class="site-search-body">',
  '      <div class="site-search-hot" data-search-hot></div>',
  '      <div class="site-search-results" id="siteSearchResults" hidden></div>',
  '      <div class="site-search-foot" id="siteSearchFoot" hidden><a class="site-search-all-link" id="siteSearchAll" href="/search">查看全部结果 →</a></div>',
  '      <div id="siteSearchEmpty" hidden></div>',
  '    </div>',
  '  </div>',
  '</div>',
  WIDGET_END,
].join('\n');

/* ---------- 页面分类 → Pagefind filter 取值 ---------- */
function classify(rel) {
  if (rel === '404.html' || rel === 'search.html') return null;
  // 权重写在 main 内的 <section> 上（Pagefind 对 data-pagefind-body 根节点自身的 weight 不生效，实测 1.6.0）
  if (rel.startsWith('services/')) return { cat: '服务', weight: '2.2' };
  if (rel.startsWith('country/')) {
    // 国家总览页（country/us.html 等）权重更高：搜「美国」时「美国公司注册」不被国家子页淹没
    if (/^country\/[^/]+\.html$/.test(rel)) return { cat: '国家', weight: '3.0' };
    return { cat: '国家' };
  }
  if (rel.startsWith('knowledge/') || rel.startsWith('news/')) return { cat: '知识' };
  if (rel.startsWith('solutions/') || rel.startsWith('cases/') || rel === 'cases.html' || rel.startsWith('city/')) {
    return { cat: '专题' };
  }
  if (rel.startsWith('tools/') || rel === 'ai-match.html' || rel === 'delivery-tracking.html' || rel.startsWith('linyi/')) {
    return { cat: '工具' };
  }
  return { cat: '专题' };
}

/* ---------- 工具类页面功能描述 ---------- */
const TOOL_DESC = {
  'ai-match.html': 'AI 智能企服匹配引擎使用说明：在对话框中用自然语言描述出海需求（目标国家/地区、业务类型、是否需要银行开户、年审报税或商标），系统基于本地规则引擎识别服务组合，生成包含服务清单、办理周期与材料明细的方案参考；识别不到时会引导补充信息或转人工顾问。',
  'delivery-tracking.html': '实时交付追踪系统使用说明：下单后获得专属订单追踪页，按时间线查看核名、文件签署、政府提交、领取证书、银行预约与账户激活等办理节点，关键步骤主动推送提醒，办理文件可随时归档下载，无需反复催问进度。',
  'tools/cost-calculator.html': '出海成本与周期速查工具使用说明：选择注册地即可查看监管机构、公司类型、参考办理周期与政府规费参考区间，并对照多个热门注册地；政府规费按官方公开口径整理，服务费统一采用定制报价，具体以顾问确认为准。',
};

function escapeReg(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
function attrEscape(s) { return String(s || '').replace(/&(?!(?:amp|lt|gt|quot|#\d+);)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function upsertBlock(html, start, end, block, fallbackInsert) {
  const re = new RegExp(escapeReg(start) + '[\\s\\S]*?' + escapeReg(end));
  if (re.test(html)) return html.replace(re, block);
  return fallbackInsert(html, block);
}

function extractDesc(html) {
  const m = html.match(/<meta\s+name=["']description["']\s+content=["']([^"']*)["']/i) ||
    html.match(/<meta\s+content=["']([^"']*)["']\s+name=["']description["']/i);
  return m ? m[1] : '';
}

function headBlock(cls, desc) {
  const lines = [HEAD_START, '<link rel="stylesheet" href="/assets/css/search.css">'];
  if (cls) {
    lines.push('<meta data-pagefind-filter="category[content]" content="' + attrEscape(cls.cat) + '">');
    lines.push('<meta data-pagefind-meta="category[content]" content="' + attrEscape(cls.cat) + '">');
    if (desc) lines.push('<meta data-pagefind-meta="summary[content]" content="' + attrEscape(desc) + '">');
  }
  lines.push('<script src="/assets/js/search.js" defer></script>');
  lines.push(HEAD_END);
  return lines.join('\n');
}

function injectHead(html, cls) {
  const desc = extractDesc(html);
  const block = headBlock(cls, desc);
  return upsertBlock(html, HEAD_START, HEAD_END, block, (h, b) => {
    const i = h.indexOf('</head>');
    return i < 0 ? h : h.slice(0, i) + b + '\n' + h.slice(i);
  });
}

function injectSearchButton(html, rel) {
  if (html.includes('id="navSearchBtn"')) return html;
  const toggleIdx = html.indexOf('<button class="nav-toggle"');
  if (toggleIdx >= 0) {
    return html.slice(0, toggleIdx) + SEARCH_BTN + '\n  ' + html.slice(toggleIdx);
  }
  // linyi：独立章节导航，插在 nav-cta 前面
  const ctaIdx = html.indexOf('<a class="nav-cta" href="#submit"');
  if (ctaIdx >= 0) {
    return html.slice(0, ctaIdx) + SEARCH_BTN_INLINE + '\n    ' + html.slice(ctaIdx);
  }
  return html;
}

function injectWidget(html) {
  return upsertBlock(html, WIDGET_START, WIDGET_END, MODAL, (h, b) => {
    const i = h.lastIndexOf('</body>');
    return i < 0 ? h + '\n' + b : h.slice(0, i) + b + '\n' + h.slice(i);
  });
}

function applySectionWeights(html, weight) {
  if (!weight) return html;
  const mainStart = html.indexOf('<main');
  const mainEnd = html.indexOf('</main>');
  if (mainStart < 0 || mainEnd < 0) return html;
  const head = html.slice(0, mainStart);
  let body = html.slice(mainStart, mainEnd);
  const tail = html.slice(mainEnd);
  // 清理早期写在 <section> 上的权重（对嵌套内容不生效，不能残留）
  body = body.replace(/<section\b([^>]*)>/g, (all, attrs) => '<section' + attrs.replace(/\s+data-pagefind-weight="[^"]*"/, '') + '>');
  // Pagefind 的 data-pagefind-weight 只作用于该元素直接包含的文本，不会向子元素继承，
  // 因此给正文文本节点所在的块级元素（p/li/td/blockquote）逐个加权
  body = body.replace(/<(p|li|td|th|blockquote)\b([^>]*)>/g, (all, tag, attrs) => {
    const a = attrs.replace(/\s+data-pagefind-weight="[^"]*"/, '');
    if (a.includes('data-pagefind-ignore')) return '<' + tag + a + '>';
    return '<' + tag + a + ' data-pagefind-weight="' + weight + '">';
  });
  return head + body + tail;
}

function markIgnoreRegions(html) {
  // header / footer
  html = html.replace(/<header class="site-header"(?![^>]*data-pagefind-ignore)/g, '<header class="site-header" data-pagefind-ignore');
  html = html.replace(/<footer class="site-footer"(?![^>]*data-pagefind-ignore)/g, '<footer class="site-footer" data-pagefind-ignore');
  // 面包屑 / hero CTA / CTA banner
  html = html.replace(/<div class="breadcrumb"(?![^>]*data-pagefind-ignore)/g, '<div class="breadcrumb" data-pagefind-ignore');
  html = html.replace(/<div class="page-actions"(?![^>]*data-pagefind-ignore)/g, '<div class="page-actions" data-pagefind-ignore');
  html = html.replace(/<div class="cta-banner[^"]*"(?![^>]*data-pagefind-ignore)/g, (m) => m + ' data-pagefind-ignore');
  // 相关推荐 / 延伸阅读区块
  html = html.replace(/<section\b([^>]*)>([\s\S]*?)<\/section>/g, (all, attrs, inner) => {
    if (attrs.includes('data-pagefind-ignore')) return all;
    if (/id="related(?:Services|Articles)Grid"|RELATED SERVICES|RELATED ARTICLES|延伸服务 · 构建完整出海链路|延伸阅读 · 更多出海知识/.test(inner)) {
      return '<section' + attrs + ' data-pagefind-ignore>' + inner + '</section>';
    }
    return all;
  });
  return html;
}

function markMain(html, cls, rel) {
  let m = html.match(/<main\s+id="main-content"([^>]*)>/);
  if (m) {
    let attrs = m[1] || '';
    if (!/data-pagefind-body/.test(attrs)) attrs += ' data-pagefind-body';
    if (!/data-pagefind-filter=/.test(attrs)) attrs += ' data-pagefind-filter="category:' + cls.cat + '"';
    attrs = attrs.replace(/\s+data-pagefind-weight="[^"]*"/, '');
    html = html.slice(0, m.index) + '<main id="main-content"' + attrs + '>' + html.slice(m.index + m[0].length);
  } else if (rel.startsWith('linyi/')) {
    const lm = html.match(/<main\s+class="wrap"([^>]*)>/);
    if (lm) {
      let attrs = lm[1] || '';
      if (!/data-pagefind-body/.test(attrs)) attrs += ' data-pagefind-body';
      if (!/data-pagefind-filter=/.test(attrs)) attrs += ' data-pagefind-filter="category:' + cls.cat + '"';
      html = html.slice(0, lm.index) + '<main class="wrap"' + attrs + '>' + html.slice(lm.index + lm[0].length);
    }
  }

  // 首个 h1 标记为搜索标题
  const mainIdx = html.indexOf('<main');
  if (mainIdx >= 0) {
    const h1Idx = html.indexOf('<h1', mainIdx);
    if (h1Idx >= 0) {
      const gt = html.indexOf('>', h1Idx);
      const openTag = html.slice(h1Idx, gt + 1);
      if (gt > 0 && !openTag.includes('data-pagefind-meta')) {
        html = html.slice(0, gt) + ' data-pagefind-meta="title"' + html.slice(gt);
      }
    }
  }
  return markIgnoreRegions(html);
}

function injectHomeHint(html) {
  if (html.includes('data-site-search-open')) return html;
  const anchor = '<h2 class="section-title">专业知识中心</h2>';
  const i = html.indexOf(anchor);
  if (i < 0) return html;
  const block = '\n' + HINT_START +
    '<p class="site-search-hint">找不到想要的内容？<button type="button" class="site-search-link" data-site-search-open>全站搜索 →</button></p>' +
    HINT_END;
  return html.slice(0, i + anchor.length) + block + html.slice(i + anchor.length);
}

function injectToolDesc(html, rel) {
  const desc = TOOL_DESC[rel];
  if (!desc) return html;
  if (html.includes(TOOL_START)) {
    return upsertBlock(html, TOOL_START, TOOL_END,
      TOOL_START + '\n<section class="section" style="padding-top:0;"><div class="container container-sm"><p class="site-search-desc">' + desc + '</p></div></section>\n' + TOOL_END,
      (h, b) => h);
  }
  const mainIdx = html.indexOf('<main');
  if (mainIdx < 0) return html;
  const secEnd = html.indexOf('</section>', mainIdx);
  if (secEnd < 0) return html;
  const at = secEnd + '</section>'.length;
  const block = '\n' + TOOL_START + '\n<section class="section" style="padding-top:0;"><div class="container container-sm"><p class="site-search-desc">' + desc + '</p></div></section>\n' + TOOL_END;
  return html.slice(0, at) + block + html.slice(at);
}

function walk(dir, rel, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const r = rel ? rel + '/' + entry.name : entry.name;
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
      walk(path.join(dir, entry.name), r, out);
    } else if (entry.name.endsWith('.html')) {
      out.push(r);
    }
  }
  return out;
}

function matchesOnly(rel) {
  if (!ONLY) return true;
  return ONLY.some((tok) => {
    if (tok === 'root') return !rel.includes('/');
    return rel.startsWith(tok + '/') || rel === tok + '.html';
  });
}

function main() {
  const files = walk(ROOT, '', []).filter(matchesOnly).sort();
  const stat = { pages: files.length, indexed: 0, skipped: 0, changed: 0, cats: {} };

  for (const rel of files) {
    const abs = path.join(ROOT, rel);
    const before = fs.readFileSync(abs, 'utf8');
    let html = before;

    const cls = classify(rel);
    if (cls) {
      stat.indexed++;
      stat.cats[cls.cat] = (stat.cats[cls.cat] || 0) + 1;
    } else {
      stat.skipped++;
    }

    html = injectHead(html, cls);
    html = injectSearchButton(html, rel);
    html = injectWidget(html);
    if (cls) {
      html = markMain(html, cls, rel);
      html = applySectionWeights(html, cls.weight);
    }
    if (rel === 'index.html') html = injectHomeHint(html);
    if (TOOL_DESC[rel]) html = injectToolDesc(html, rel);

    if (html !== before) {
      stat.changed++;
      if (!DRY) fs.writeFileSync(abs, html, 'utf8');
      console.log((DRY ? '  ~ ' : '  ✓ ') + rel);
    }
  }

  console.log(
    `\n${DRY ? '[DRY RUN] ' : ''}站内搜索注入完成：扫描 ${stat.pages} 页，索引页 ${stat.indexed}（${Object.entries(stat.cats).map(([k, v]) => k + ' ' + v).join(' / ')}），不索引 ${stat.skipped}，本次改动 ${stat.changed}`
  );
}

main();
