// 许可证 / 资质页生成器: /services/license(聚合) + /services/{hk,us}-license(子页)
// 数据源 scripts/data-licenses.js;口径见该文件头部(审批权在发牌机构,不写未核验金额与天数)。
// 用法: node scripts/generate-license-pages.js
'use strict';
var fs = require('fs');
var path = require('path');
var lib = require('./site-lib');
var data = require('./data-licenses');

var ROOT = path.join(__dirname, '..');
function write(file, content) {
  var full = path.join(ROOT, file);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  console.log('generated: ' + file);
}

var p = '../';
var CTA = ['contact', 'ai-match'];

/* ---------- 子页 ---------- */
['hk', 'us'].forEach(function (key) {
  var m = data[key];
  var url = 'https://hq10000.com/services/' + m.slug;
  var body = '';

  body += lib.hero({
    prefix: p,
    breadcrumb: '<a href="/">首页</a> / <a href="' + p + 'services">服务</a> / <a href="' + p + 'services/license">许可证与资质</a> / ' + m.name,
    title: m.name + '经营牌照代办',
    subtitle: m.subtitle
  });

  body += '\n\n<section class="section">\n  <div class="container container-sm">\n' +
    '    <p class="section-desc" style="max-width:none;">' + m.intro + '</p>\n  </div>\n</section>';

  body += '\n\n<section class="section section-soft">\n  <div class="container">\n' +
    '    <div class="section-header"><span class="section-eyebrow">牌照类型</span>' +
    '<h2 class="section-title">' + m.name + '常见经营牌照与许可</h2>' +
    '<p class="section-desc">按业务性质对应发牌部门;具体条件、费用与审批时限以主管部门最新要求为准。</p></div>\n' +
    '    <div class="hub-table-wrap mt-24"><table class="pricing-table facts-table">\n' +
    '      <thead><tr><th>牌照 / 许可</th><th>适用范围与审查重点</th></tr></thead>\n      <tbody>\n' +
    m.types.map(function (t) {
      return '        <tr><td data-label="牌照">' + t.k + '</td><td>' + t.v + '</td></tr>\n';
    }).join('') +
    '      </tbody>\n    </table></div>\n  </div>\n</section>';

  body += '\n\n<section class="section">\n  <div class="container container-sm">\n' +
    '    <div class="section-header"><span class="section-eyebrow">办理流程</span>' +
    '<h2 class="section-title">从判断到领牌的六个步骤</h2></div>\n' +
    '    <ol class="mt-24">' + m.steps.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ol>\n' +
    '  </div>\n</section>';

  body += '\n\n<section class="section section-soft">\n  <div class="container container-sm">\n' +
    '    <div class="section-header"><span class="section-eyebrow">合规要点</span>' +
    '<h2 class="section-title">容易踩坑的四个地方</h2></div>\n' +
    '    <ul class="mt-24">' + m.notes.map(function (n) { return '<li>' + n + '</li>'; }).join('') + '</ul>\n' +
    '  </div>\n</section>';

  body += '\n\n<section class="section">\n  <div class="container container-sm">\n' +
    '    <div class="section-header"><span class="section-eyebrow">配套服务</span>' +
    '<h2 class="section-title">办牌照通常还要一起做的几件事</h2></div>\n' +
    '    <ul class="mt-24">' +
    '      <li><a href="' + p + 'services/company-registration">公司注册</a> —— 主体资格是牌照申请的前提</li>' +
    '      <li><a href="' + p + 'services/bank-account">银行开户</a> —— 牌照类业务对资金来源审查更严</li>' +
    '      <li><a href="' + p + 'services/annual-review">年审与审计</a> —— 续牌常需提交审计或财务资料</li>' +
    '      <li><a href="' + p + 'services/tax-planning">税务规划</a> —— 牌照业务的税种与申报口径不同</li>' +
    '    </ul>\n  </div>\n</section>';

  body += '\n\n<section class="section section-soft">\n  <div class="container container-sm">\n' +
    '    <div class="section-header"><span class="section-eyebrow">FAQ</span>' +
    '<h2 class="section-title">' + m.name + '牌照代办常见问题</h2></div>\n' +
    '    <div>' + lib.faqItems(m.faqs) + '</div>\n  </div>\n</section>';

  body += '\n\n' + lib.ctaBanner('不确定你的业务要不要牌照?', '把业务类型、经营模式与目标市场说清楚,我们先判断是否落入受规管范围,再谈方案', p);

  write('services/' + m.slug + '.html', lib.buildPage({
    prefix: p,
    canonical: url,
    title: m.title + ' | HQ10000华企环球',
    desc: m.intro.slice(0, 110),
    keywords: m.name + '经营牌照,' + m.name + '许可证,' + m.name + '公司注册,行业准入,资质代办,华企环球',
    ogType: 'article',
    schemas: [
      lib.breadcrumbSchema([
        { name: '首页', url: 'https://hq10000.com' },
        { name: '服务', url: 'https://hq10000.com/services' },
        { name: '许可证与资质', url: 'https://hq10000.com/services/license' },
        { name: m.name, url: url }
      ]),
      lib.faqSchema(m.faqs),
      {
        '@context': 'https://schema.org',
        '@type': 'Service',
        '@id': url + '#service',
        name: m.title,
        serviceType: m.title,
        provider: { '@id': 'https://hq10000.com/#organization' },
        areaServed: { '@type': 'Country', name: m.name },
        url: url,
        description: m.subtitle
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        '@id': url + '#webpage',
        url: url,
        name: m.title,
        description: m.subtitle,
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

/* ---------- 聚合页 ---------- */
var h = data.hub;
var hubBody = '';
hubBody += lib.hero({
  prefix: p,
  breadcrumb: '<a href="/">首页</a> / <a href="' + p + 'services">服务</a> / 许可证与资质',
  title: h.title,
  subtitle: h.subtitle
});
hubBody += '\n\n<section class="section">\n  <div class="container container-sm">\n' +
  '    <p class="section-desc" style="max-width:none;">' + h.intro + '</p>\n  </div>\n</section>';

hubBody += '\n\n<section class="section section-soft">\n  <div class="container">\n' +
  '    <div class="section-header"><span class="section-eyebrow">判断顺序</span>' +
  '<h2 class="section-title">先想清楚这四件事</h2></div>\n' +
  '    <div class="grid-2">' + h.points.map(function (x) {
    return '<div class="info-card p-24"><h3 style="margin-top:0;">' + x.t + '</h3><p>' + x.d + '</p></div>';
  }).join('') + '</div>\n  </div>\n</section>';

hubBody += '\n\n<section class="section">\n  <div class="container">\n' +
  '    <div class="section-header"><span class="section-eyebrow">按市场</span>' +
  '<h2 class="section-title">按市场查看牌照要求</h2></div>\n' +
  '    <div class="grid-2">' + h.markets.map(function (m) {
    return '<div class="info-card p-24"><h3 style="margin-top:0;"><a href="' + m.slug + '">' + m.name + '</a></h3><p>' + m.note + '</p>' +
      '<p><a href="' + m.slug + '">查看' + m.name + '牌照要求 →</a></p></div>';
  }).join('') + '</div>\n  </div>\n</section>';

hubBody += '\n\n<section class="section section-soft">\n  <div class="container container-sm">\n' +
  '    <div class="section-header"><span class="section-eyebrow">FAQ</span>' +
  '<h2 class="section-title">许可证与资质常见问题</h2></div>\n' +
  '    <div>' + lib.faqItems(h.faqs) + '</div>\n  </div>\n</section>';

hubBody += '\n\n' + lib.ctaBanner('先说业务,再谈牌照', '不同业务的牌照组合差别很大,把经营模式发给我们,先做一次准入判断', p);

write('services/license.html', lib.buildPage({
  prefix: p,
  canonical: 'https://hq10000.com/services/license',
  title: h.title + ' | 香港/美国行业准入判断 | HQ10000华企环球',
  desc: '出海第三道门:经营牌照与行业准入。香港食物业、酒牌、教育、旅行社、放债人、MSO;美国州与市郡经营许可、销售税与行业牌照。',
  keywords: '经营牌照,许可证代办,行业准入,香港牌照,美国营业执照,MSO牌照,资质代办',
  schemas: [
    lib.breadcrumbSchema([
      { name: '首页', url: 'https://hq10000.com' },
      { name: '服务', url: 'https://hq10000.com/services' },
      { name: '许可证与资质', url: 'https://hq10000.com/services/license' }
    ]),
    lib.faqSchema(h.faqs),
    {
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      '@id': 'https://hq10000.com/services/license#webpage',
      url: 'https://hq10000.com/services/license',
      name: h.title,
      inLanguage: 'zh-CN',
      isPartOf: { '@id': 'https://hq10000.com/#website' },
      datePublished: '2026-12-12',
      dateModified: '2026-12-12',
      publisher: { '@id': 'https://hq10000.com/#organization' }
    }
  ],
  body: hubBody
}));

console.log('license pages done');
