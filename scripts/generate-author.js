#!/usr/bin/env node
'use strict';
/*
 * 生成 /author/wilston —— 作者主页（E-E-A-T：真实作者 + 简介 + 署名文章列表）。
 *
 * 署名口径：Wilston，华企环球（深圳）国际咨询有限公司 CEO。
 * 只写已知事实，不编造个人履历/学历/过往公司。
 *
 * 用法: node scripts/generate-author.js
 */
const fs = require('fs');
const path = require('path');
const lib = require('./site-lib');

const ROOT = path.join(__dirname, '..');
const P = '../';
const SITE = 'https://hq10000.com';
const CANONICAL = SITE + '/author/wilston';
const TODAY = new Date().toISOString().slice(0, 10);

const TOPICS = [
  ['海外公司注册', '香港、新加坡、马来西亚、美国、英国及离岸公司设立'],
  ['海外银行开户', '香港/新加坡/美国银行开户流程与资料准备'],
  ['VAT / EPR 合规', '欧盟 27 国与英国的 VAT 注册、申报与 EPR 包装法/WEEE/电池法'],
  ['年审、审计与报税', '香港、新加坡、美国公司的年度合规与审计豁免判断'],
  ['跨境架构与资金', 'ODI 备案、VIE 红筹、37 号文登记与跨境资金路径'],
  ['海外知识产权', '商标注册、专利检索、PCT 与马德里体系'],
  ['行业出海方案', '跨境电商、制造业出海、BUD 专项基金'],
  ['品牌与信任', 'SSM 持牌秘书机构、下证样本与交付追踪']
];

function collectArticles() {
  const dirs = ['knowledge', 'news', 'cases'];
  const out = [];
  for (const d of dirs) {
    const dir = path.join(ROOT, d);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith('.html')) continue;
      const file = path.join(dir, f);
      const html = fs.readFileSync(file, 'utf8');
      const blocks = html.match(/<script[^>]*application\/ld\+json[^>]*>[\s\S]*?<\/script>/g) || [];
      for (const b of blocks) {
        const m = b.match(/>([\s\S]*?)<\/script>/);
        if (!m) continue;
        let data;
        try { data = JSON.parse(m[1]); } catch (e) { continue; }
        const node = Array.isArray(data) ? data[0] : data;
        if (!node || node['@type'] !== 'Article') continue;
        // URL 用文件路径推导（mainEntityOfPage 可能是对象或带 www 的旧写法）
        const url = SITE + '/' + d + '/' + f.replace(/\.html$/, '');
        out.push({
          group: d === 'knowledge' ? '知识中心' : (d === 'news' ? '政策动态' : '客户案例'),
          url: url.replace(SITE, '').replace(/\/$/, ''),
          title: node.headline || f.replace(/-/g, ' ').replace('.html', ''),
          date: (node.dateModified || node.datePublished || '').slice(0, 10)
        });
        break;
      }
    }
  }
  out.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  return out;
}

function articlesHtml(list) {
  const groups = ['知识中心', '政策动态', '客户案例'];
  let h = '';
  for (const g of groups) {
    const items = list.filter(function (a) { return a.group === g; });
    if (!items.length) continue;
    h += '<h2>' + g + '</h2><ul class="author-articles">';
    h += items.map(function (a) {
      return '<li><a href="' + P + a.url.replace(/^\//, '') + '">' + a.title + '</a>' +
        (a.date ? ' <span class="author-date">' + a.date + '</span>' : '') + '</li>';
    }).join('');
    h += '</ul>';
  }
  return h;
}

const articles = collectArticles();

let body = lib.hero({
  prefix: P,
  breadcrumb: '<a href="../">首页</a> / 作者 / Wilston',
  title: 'Wilston · 华企环球 CEO',
  subtitle: '企业出海与跨境合规服务从业者，华企环球（深圳）国际咨询有限公司 CEO。本页为 Wilston 的署名文章与关注领域。'
});

body += '<section class="section"><div class="container container-sm">' +
  '<div class="info-card" style="text-align:left;padding:22px 24px;">' +
  '<div class="info-label">作者简介</div>' +
  '<p style="margin:10px 0 0;line-height:1.9;">Wilston 是华企环球（深圳）国际咨询有限公司 CEO。华企环球团队自 2018 年起从事企业出海服务，现运营主体成立于 2023 年 11 月，总部位于深圳，是马来西亚 SSM 持牌公司秘书机构，业务覆盖 60 多个国家及地区。</p>' +
  '<p style="margin:10px 0 0;line-height:1.9;">Wilston 长期关注中国企业与个人出海的主体设立、银行开户、VAT/EPR 合规、年审审计报税、跨境架构与资金路径等实务问题，主导本站知识中心与政策动态的内容方向。</p>' +
  '<p style="margin:10px 0 0;line-height:1.9;color:var(--c-muted);font-size:14px;">联系方式：官方邮箱 contact@hq10000.com · 官方电话 186-1090-2181 · <a href="../contact">联系我们</a></p>' +
  '</div>' +
  '<h2 style="margin-top:36px;">关注领域</h2>' +
  '<div class="info-grid">' +
  TOPICS.map(function (t) {
    return '<div class="info-card" style="text-align:left;"><div class="info-label">' + t[0] + '</div><p style="margin:6px 0 0;font-size:14px;line-height:1.7;">' + t[1] + '</p></div>';
  }).join('') +
  '</div>' +
  '<h2 style="margin-top:40px;">署名文章（' + articles.length + ' 篇）</h2>' +
  articlesHtml(articles) +
  '</div></section>';

body += lib.ctaBanner('有出海合规问题要问 Wilston 的团队?', '拨打 186-1090-2181,或在线提交需求,由出海顾问对接', P);

const person = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  '@id': CANONICAL + '#person',
  name: 'Wilston',
  jobTitle: 'CEO',
  worksFor: { '@id': SITE + '/#organization' },
  url: CANONICAL,
  description: '华企环球（深圳）国际咨询有限公司 CEO，关注企业出海、海外公司注册、银行开户与跨境合规。',
  knowsAbout: TOPICS.map(function (t) { return t[0]; })
};

const page = {
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  '@id': CANONICAL + '#webpage',
  url: CANONICAL,
  name: 'Wilston · 华企环球 CEO',
  inLanguage: 'zh-CN',
  isPartOf: { '@id': SITE + '/#website' },
  about: { '@id': CANONICAL + '#person' },
  mainEntity: { '@id': CANONICAL + '#person' },
  datePublished: TODAY,
  dateModified: TODAY
};

const html = lib.buildPage({
  prefix: P,
  canonical: CANONICAL,
  title: 'Wilston:华企环球 CEO 作者简介',
  desc: 'Wilston 是华企环球（深圳）国际咨询有限公司 CEO，关注企业出海、海外公司注册、银行开户、VAT/EPR 与跨境合规。本页为 Wilston 的简介、关注领域与署名文章列表。',
  keywords: 'Wilston,华企环球 CEO,华企环球作者,企业出海顾问',
  ogType: 'profile',
  schemas: [
    person,
    page,
    lib.breadcrumbSchema([
      { name: '首页', url: SITE },
      { name: '作者 Wilston', url: CANONICAL }
    ])
  ],
  body: body
});

fs.mkdirSync(path.join(ROOT, 'author'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'author', 'wilston.html'), html, 'utf8');
console.log('generated: author/wilston.html (' + html.length + ' bytes, ' + articles.length + ' articles)');
