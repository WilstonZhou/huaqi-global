// 城市长尾页生成器: /city/<slug> 与 /city 聚合页
// 数据源 scripts/data-cities.js；口径约束见该文件头部注释（不写未核验的统计数字）。
// 用法: node scripts/generate-city-pages.js
'use strict';
var fs = require('fs');
var path = require('path');
var lib = require('./site-lib');
var cities = require('./data-cities');

var ROOT = path.join(__dirname, '..');
function write(file, content) {
  var full = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  console.log('generated: ' + file);
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

var RELATED = [
  { href: '/services/company-registration', t: '海外公司注册' },
  { href: '/services/bank-account', t: '海外银行开户' },
  { href: '/services/trademark', t: '海外商标注册' },
  { href: '/services/annual-review', t: '年审与审计' },
  { href: '/services/vat', t: 'VAT / EPR 合规' },
  { href: '/services/fund-planning', t: '资金与架构规划' }
];

var p = '../';

/* ---------------- 单城市页 ---------------- */
cities.forEach(function (c) {
  var url = 'https://hq10000.com/city/' + c.slug;
  var body = '';

  body += lib.hero({
    prefix: p,
    breadcrumb: '<a href="/">首页</a> / <a href="' + p + 'city">城市出海</a> / ' + c.name,
    title: c.name + '企业出海',
    subtitle: c.subtitle
  });

  body += '\n\n<section class="section">\n  <div class="container container-sm">\n' +
    '    <p class="section-desc" style="max-width:none;">' + c.intro + '</p>\n' +
    '    <p class="mt-16"><strong>主要产业结构:</strong>' + c.industries.join(' · ') + '</p>\n  </div>\n</section>';

  body += '\n\n<section class="section section-soft">\n  <div class="container">\n' +
    '    <div class="section-header"><span class="section-eyebrow">出海路径</span>' +
    '<h2 class="section-title">' + c.name + '企业常见的三条出海路径</h2></div>\n' +
    '    <div class="grid-2">' + c.paths.map(function (x) {
      return '<div class="info-card p-24"><h3 style="margin-top:0;">' + x.t + '</h3><p>' + x.d + '</p></div>';
    }).join('') + '</div>\n  </div>\n</section>';

  body += '\n\n<section class="section">\n  <div class="container container-sm">\n' +
    '    <div class="section-header"><span class="section-eyebrow">要点</span>' +
    '<h2 class="section-title">' + c.name + '出海的四个关键判断</h2></div>\n' +
    '    <div class="hub-table-wrap mt-24"><table class="pricing-table facts-table">\n' +
    '      <thead><tr><th>项目</th><th>' + c.name + '场景口径</th></tr></thead>\n      <tbody>\n' +
    c.needs.map(function (f) {
      return '        <tr><td data-label="项目">' + f.k + '</td><td>' + f.v + '</td></tr>\n';
    }).join('') +
    '      </tbody>\n    </table></div>\n  </div>\n</section>';

  if (c.official && c.official.length) {
    body += '\n\n<section class="section">\n  <div class="container container-sm">\n' +
      '    <div class="section-header"><span class="section-eyebrow">官方数据</span>' +
      '<h2 class="section-title">' + c.name + '产业与外贸基本盘(官方口径)</h2></div>\n' +
      '    <div class="hub-table-wrap mt-24"><table class="pricing-table facts-table">\n' +
      '      <thead><tr><th>指标</th><th>官方数据</th></tr></thead>\n      <tbody>\n' +
      c.official.map(function (f) {
        return '        <tr><td data-label="指标">' + f.k + '</td><td>' + f.v + '</td></tr>\n';
      }).join('') +
      '      </tbody>\n    </table></div>\n  </div>\n</section>';
  }

  if (c.local && c.local.length) {
    body += '\n\n<section class="section section-soft">\n  <div class="container">\n' +
      '    <div class="section-header"><span class="section-eyebrow">本地工具</span>' +
      '<h2 class="section-title">' + c.name + '本地可用的诊断与咨询入口</h2></div>\n' +
      '    <div class="grid-2">' + c.local.map(function (l) {
        return '<div class="info-card p-24"><h3 style="margin-top:0;"><a href="' + l.href + '">' + l.t + '</a></h3><p>' + l.d + '</p></div>';
      }).join('') + '</div>\n  </div>\n</section>';
  }

  body += '\n\n<section class="section section-soft">\n  <div class="container container-sm">\n' +
    '    <div class="section-header"><span class="section-eyebrow">配套服务</span>' +
    '<h2 class="section-title">' + c.name + '出海需要的服务</h2></div>\n' +
    '    <ul class="mt-24">' + RELATED.map(function (r) {
      return '<li><a href="' + p.replace(/\/$/, '') + r.href + '">' + r.t + '</a></li>';
    }).join('') + '</ul>\n  </div>\n</section>';

  body += '\n\n<section class="section">\n  <div class="container container-sm">\n' +
    '    <div class="section-header"><span class="section-eyebrow">FAQ</span>' +
    '<h2 class="section-title">' + c.name + '出海常见问题</h2></div>\n' +
    '    <div>' + lib.faqItems(c.faqs) + '</div>\n  </div>\n</section>';

  body += '\n\n' + lib.ctaBanner(c.name + '企业出海方案怎么落?', '把行业、目标市场与现有主体情况告诉我们,顾问会给出主体架构与合规路径建议', p);

  write('city/' + c.slug + '.html', lib.buildPage({
    prefix: p,
    canonical: url,
    title: c.metaTitle + ' | HQ10000华企环球',
    desc: c.metaDesc,
    keywords: c.keywords,
    ogType: 'article',
    schemas: [
      lib.breadcrumbSchema([
        { name: '首页', url: 'https://hq10000.com' },
        { name: '城市出海', url: 'https://hq10000.com/city' },
        { name: c.name, url: url }
      ]),
      lib.faqSchema(c.faqs),
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': url + '#webpage',
        url: url,
        name: c.metaTitle,
        description: c.metaDesc,
        inLanguage: 'zh-CN',
        isPartOf: { '@id': 'https://hq10000.com/#website' },
        datePublished: '2026-12-12',
        dateModified: '2026-12-12',
        publisher: { '@id': 'https://hq10000.com/#organization' }
      }
    ],
    body: body
  }));
});

/* ---------------- 聚合页 /city ---------------- */
var hub = '';
hub += lib.hero({
  prefix: p,
  breadcrumb: '<a href="/">首页</a> / 城市出海',
  title: '城市出海指南',
  subtitle: '按产业看路径：不同城市的出海结构不一样，主体、收款与合规的优先级也不同'
});
hub += '\n\n<section class="section">\n  <div class="container">\n' +
  '    <div class="section-header"><span class="section-eyebrow">城市</span>' +
  '<h2 class="section-title">按城市查看出海路径</h2></div>\n' +
  '    <div class="grid-2">' + cities.map(function (c) {
    return '<div class="info-card p-24"><h3 style="margin-top:0;"><a href="' + c.slug + '">' + c.name + '</a></h3><p>' +
      c.subtitle + '</p><p><a href="' + c.slug + '">查看' + c.name + '出海指南 →</a></p></div>';
  }).join('') + '</div>\n  </div>\n</section>';
hub += '\n\n' + lib.ctaBanner('你的城市不在列表里?', '出海路径取决于产业结构而不是城市名，把你的业务情况发给我们，一样可以给方案', p);

write('city/index.html', lib.buildPage({
  prefix: p,
  canonical: 'https://hq10000.com/city',
  title: '城市出海指南 | 义乌/东莞/厦门/宁波/临沂出海路径 | HQ10000华企环球',
  desc: '按城市产业看企业出海路径：义乌小商品与跨境电商、东莞制造业建厂、厦门跨境电商与东南亚、宁波外贸与海外仓、临沂木业板材/食品罐头/五金机电与商城跨境，附主体与合规要点。',
  keywords: '城市出海,义乌出海,东莞出海,厦门出海,宁波出海,临沂出海,企业出海路径',
  schemas: [
    lib.breadcrumbSchema([
      { name: '首页', url: 'https://hq10000.com' },
      { name: '城市出海', url: 'https://hq10000.com/city' }
    ]),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': 'https://hq10000.com/city#webpage',
      url: 'https://hq10000.com/city',
      name: '城市出海指南',
      inLanguage: 'zh-CN',
      isPartOf: { '@id': 'https://hq10000.com/#website' },
      datePublished: '2026-12-12',
      dateModified: '2026-12-12',
      publisher: { '@id': 'https://hq10000.com/#organization' }
    }
  ],
  body: hub
}));

console.log('city pages done');
