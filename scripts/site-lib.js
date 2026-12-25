// 华企环球全站页面生成公共库(模板 + Schema)
// 用法: const lib = require('./site-lib'); lib.buildPage({...})
'use strict';

var BRAND = require('./brand');

var ORG = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://hq10000.com/#organization",
  "name": BRAND.name,
  "legalName": BRAND.legal,
  "alternateName": BRAND.orgAlternateName.slice(),
  "url": "https://hq10000.com/",
  "sameAs": [
    "https://www.qcc.com/firm/95df37261237d7349c1220650e4a6e79.html"
  ],
  "logo": "https://hq10000.com/favicon.svg",
  "image": "https://hq10000.com/assets/images/hero-banner.jpg",
  "foundingDate": "2023-11-24",
  "telephone": "+86-186-1090-2181",
  "email": "contact@hq10000.com",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "深圳市龙华区民治街道上芬社区龙胜路与景龙建设路交汇处融创智汇大厦A座1422",
    "addressLocality": "深圳",
    "addressRegion": "广东",
    "addressCountry": "CN"
  },
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+86-186-1090-2181",
    "contactType": "customer service",
    "availableLanguage": "zh-CN",
    "hoursAvailable": "Mo-Su 09:00-21:00"
  }
};

function schemaScript(obj) {
  return '<script type="application/ld+json">\n' + JSON.stringify(obj, null, 2) + '\n</script>';
}

function breadcrumbSchema(items) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": items.map(function (it, i) {
      return { "@type": "ListItem", "position": i + 1, "name": it.name, "item": it.url };
    })
  };
}

function headerHtml(p) {
  return '<header class="site-header" id="site-header">\n' +
    '<div class="container">\n' +
    '  <a href="/" class="brand"><div class="brand-logo">华</div><div class="brand-text">' + BRAND.logoMain + '<small>' + BRAND.logoSub + '</small></div></a>\n' +
    '  <nav class="nav-menu" id="navMenu">\n' +
    '    <div class="nav-item"><a class="nav-link" href="/">首页</a></div>\n' +
    '    <div class="nav-item"><a class="nav-link" href="' + p + 'services">服务</a><div class="nav-dropdown nav-dropdown-wide">\n' +
    '      <div class="nav-col"><div class="nav-col-title">注册与架构</div>\n' +
    '        <a href="' + p + 'services/company-registration">海外公司注册</a><a href="' + p + 'country">热门国家注册</a><a href="' + p + 'services/company-deregistration">公司注销/转让</a><a href="' + p + 'services/fund-planning">资金规划</a>\n' +
    '      </div>\n' +
    '      <div class="nav-col"><div class="nav-col-title">财税与合规</div>\n' +
    '        <a href="' + p + 'services/bank-account">公司开户</a><a href="' + p + 'services/annual-review">公司年审</a><a href="' + p + 'services/audit">公司审计</a><a href="' + p + 'services/tax-planning">税务规划</a><a href="' + p + 'services/bud-fund">BUD 专项基金</a><a href="' + p + 'services/bud-ecommerce">BUD 电商易</a><a href="' + p + 'services/other-services">其他业务</a>\n' +
    '      </div>\n' +
    '      <a class="nav-all" href="' + p + 'services">查看全部服务 →</a>\n' +
    '    </div></div>\n' +
    '    <div class="nav-item"><a class="nav-link" href="' + p + 'global-network">全球网络</a></div>\n' +
    '    <div class="nav-item"><a class="nav-link" href="' + p + 'ai-match">AI 智能匹配<span class="badge-new">NEW</span></a></div>\n' +
    '    <div class="nav-item"><a class="nav-link" href="' + p + 'delivery-tracking">交付追踪</a></div>\n' +
    '    <div class="nav-item"><a class="nav-link" href="' + p + 'knowledge">知识中心</a><div class="nav-dropdown">\n' +
    '      <a href="' + p + 'knowledge/singapore-registration-guide">新加坡注册指南</a><a href="' + p + 'knowledge/us-company-tax-policy">美国税收政策</a><a href="' + p + 'knowledge/cross-border-compliance">跨境电商合规</a><a href="' + p + 'news">政策动态</a>\n' +
    '    </div></div>\n' +
    '    <div class="nav-item"><a class="nav-link" href="' + p + 'about">关于我们</a></div>\n' +
    '    <div class="nav-item"><a class="nav-link" href="' + p + 'contact">联系我们</a></div>\n' +
    '  </nav>\n' +
    '  <div class="nav-cta">\n' +
    '    <div class="nav-phone">咨询热线<br><strong>186-1090-2181</strong></div>\n' +
    '    <button type="button" class="btn btn-gold btn-sm" data-site-search-open>搜索</button>\n' +
    '  </div>\n' +
    '  <button class="nav-toggle" id="navToggle" aria-label="打开菜单" aria-expanded="false" aria-controls="navMenu"><span></span><span></span><span></span></button>\n' +
    '</div></header>';
}

function footerHtml(p) {
  return '<footer class="site-footer" id="site-footer">\n' +
    '<div class="container">\n' +
    '  <div class="footer-grid">\n' +
    '    <div class="footer-brand">\n' +
    '      <a href="/" class="brand"><div class="brand-logo">华</div><div class="brand-text c-white">' + BRAND.logoMain + '<small class="c-white-50">' + BRAND.logoSub + '</small></div></a>\n' +
    '      <p>华企环球（深圳）国际咨询有限公司<br>华企环球团队自 2018 年起从事企业出海服务；现运营主体成立于 2023 年 11 月。总部深圳,业务涉及深圳、广州、北京、上海、香港、新加坡、马来西亚、美国、英国、越南、泰国等,<strong class="c-gold">300+ 专业人员（含集团及合作网络）</strong>,马来西亚 SSM 持牌公司秘书机构。全球 60 多个国家/地区均可办理,团队累计服务超 10 万+ 企业用户。</p>\n' +
    '      <p>📞 186-1090-2181<br>✉️ contact@hq10000.com<br>📍 深圳市龙华区民治街道上芬社区龙胜路与景龙建设路交汇处融创智汇大厦A座1422</p>\n' +
    '      <div class="footer-divider">\n' +
    '        <div class="footer-label">🌐 全球办公地址</div>\n' +
    '        <div class="footer-addresses">\n' +
    '          🇨🇳 深圳:深圳市龙华区民治街道上芬社区龙胜路与景龙建设路交汇处融创智汇大厦A座1422<br>\n' +
    '          🇲🇾 马来西亚:SOHO Suites KLCC, 20 Jalan Perak, 50450 Kuala Lumpur, Malaysia<br>\n' +
    '          🇸🇬 新加坡:60 Paya Lebar Road #04 Paya Lebar Square, Singapore 409051<br>\n' +
    '          🇹🇭 泰国:泰国曼谷邦卡皮区华马县兰甘亨76巷50号79单元<br>\n' +
    '          🇻🇳 越南:越南胡志明市Go Vap区Cityland12号街7号\n' +
    '        </div>\n' +
    '      </div>\n' +
    '    </div>\n' +
    '    <div class="footer-col"><h3>服务范围</h3>\n' +
    '      <a href="' + p + 'services">服务总览</a><a href="' + p + 'services/company-registration">海外公司注册</a><a href="' + p + 'country">热门国家注册</a><a href="' + p + 'services/bank-account">公司开户</a><a href="' + p + 'services/annual-review">公司年审</a><a href="' + p + 'services/audit">公司审计</a><a href="' + p + 'services/company-deregistration">公司注销/转让</a><a href="' + p + 'services/tax-planning">税务规划</a><a href="' + p + 'services/fund-planning">资金规划</a><a href="' + p + 'services/bud-fund">BUD 专项基金</a><a href="' + p + 'services/bud-ecommerce">BUD 电商易</a><a href="' + p + 'services/other-services">其他业务</a><a href="' + p + 'services/apostille">海牙认证</a><a href="' + p + 'services/trademark">海外商标</a><a href="' + p + 'services/vat">VAT/EPR</a><a href="' + p + 'services/offshore">离岸公司</a><a href="' + p + 'services/us-llc">美国LLC</a><a href="' + p + 'services/us-inc">美国INC</a><a href="' + p + 'services/hk-tax-filing">香港报税</a><a href="' + p + 'services/hk-audit">香港审计</a><a href="' + p + 'services/company-liquidation">公司清算</a><a href="' + p + 'solutions/manufacturing">制造业出海</a><a href="' + p + 'solutions/ecommerce">跨境电商合规</a><a href="' + p + 'solutions/vie-red-chip">VIE 红筹</a><a href="' + p + 'solutions/identity-planning">身份规划</a>\n' +
    '    </div>\n' +
    '    <div class="footer-col"><h3>热门国家</h3>\n' +
    '      <a href="' + p + 'country/sg">新加坡公司注册</a><a href="' + p + 'country/hk">香港公司注册</a><a href="' + p + 'country/us">美国公司注册</a><a href="' + p + 'country/my">马来西亚公司注册</a><a href="' + p + 'country/th">泰国公司注册</a><a href="' + p + 'country/uk">英国公司注册</a><a href="' + p + 'country/jp">日本公司注册</a><a href="' + p + 'country/kr">韩国公司注册</a><a href="' + p + 'country/ae">迪拜公司注册</a><a href="' + p + 'country/vn">越南公司注册</a><a href="' + p + 'country/id">印尼公司注册</a><a href="' + p + 'country">全部国家 →</a>\n' +
    '    </div>\n' +
    '    <div class="footer-col"><h3>开户与知产</h3>\n' +
    '      <a href="' + p + 'services/hk-bank-account">香港银行开户</a><a href="' + p + 'services/sg-bank-account">新加坡银行开户</a><a href="' + p + 'services/us-bank-account">美国银行开户</a><a href="' + p + 'services/eu-trademark">欧盟商标</a><a href="' + p + 'services/trademark-transfer">商标转让</a><a href="' + p + 'services/trademark-renewal">商标续展</a><a href="' + p + 'services/patent">海外专利</a><a href="' + p + 'services/pct-patent">PCT专利</a><a href="' + p + 'services/patent-search">专利检索</a>\n' +
    '    </div>\n' +
    '    <div class="footer-col"><h3>知识中心</h3>\n' +
    '      <a href="' + p + 'knowledge/singapore-registration-guide">2026 新加坡公司注册完全指南</a><a href="' + p + 'knowledge/us-company-tax-policy">美国公司税收政策解读</a><a href="' + p + 'knowledge/cross-border-compliance">跨境电商出海合规全方案</a><a href="' + p + 'knowledge/registration-cost-comparison">各国注册周期与费用对比</a><a href="' + p + 'knowledge/odi-vie-guide">ODI 备案与 VIE 架构指南</a><a href="' + p + 'knowledge/hk-vs-sg-company">香港 vs 新加坡公司对比</a><a href="' + p + 'knowledge/cayman-vs-bvi">开曼 vs BVI 离岸对比</a><a href="' + p + 'knowledge/overseas-bank-account-guide">海外银行开户指南</a><a href="' + p + 'news">政策动态</a>\n' +
    '    </div>\n' +
    '    <div class="footer-col"><h3>关于</h3>\n' +
    '      <a href="' + p + 'about">公司简介</a><a href="' + p + 'global-network">全球网络</a><a href="' + p + 'ai-match">AI 智能匹配</a><a href="' + p + 'delivery-tracking">交付追踪</a><a href="' + p + 'cases">客户案例</a><a href="' + p + 'contact">联系我们</a><a href="' + p + 'tools/cost-calculator">成本速查</a>\n' +
    '    </div>\n' +
    '  </div>\n' +
    '  <div class="footer-bottom">\n' +
    '    <div>Copyright © 2023-2026 华企环球（深圳）国际咨询有限公司 All Rights Reserved</div>\n' +
    '    <div class="footer-disclaimer">免责声明:本网站内容仅供参考,各国政策、办理周期与费用以最新官方信息及双方合同约定为准。如需专业意见,请联系我们的顾问团队。</div>\n' +
    '  </div>\n' +
    '</div></footer>';
}

// 相关推荐模块(SEO内链策略): kind = 'services' | 'knowledge' | 'both'
function relatedSection(kind, p) {
  var html = '';
  if (kind === 'services' || kind === 'both') {
    html += '<!-- 相关推荐 -->\n' +
      '<section class="section section-soft" style="padding:48px 0;background:var(--c-bg-soft);">\n' +
      '  <div class="container">\n' +
      '    <div class="section-header text-center" style="margin-bottom:32px;">\n' +
      '      <span class="section-eyebrow" style="display:inline-block;padding:6px 16px;font-size:12px;letter-spacing:1.5px;color:var(--c-primary);background:rgba(59,130,246,0.08);border-radius:20px;margin-bottom:12px;">RELATED SERVICES · 相关推荐</span>\n' +
      '      <h2 class="section-title" style="font-size:32px;font-weight:700;color:var(--c-text);margin:0;">延伸服务 · 构建完整出海链路</h2>\n' +
      '    </div>\n' +
      '    <div class="info-grid" id="relatedServicesGrid"></div>\n' +
      '  </div>\n' +
      '</section>\n';
  }
  if (kind === 'knowledge' || kind === 'both') {
    html += '<!-- 相关阅读 -->\n' +
      '<section class="section section-soft" style="padding:48px 0;background:var(--c-bg-soft);">\n' +
      '  <div class="container">\n' +
      '    <div class="section-header text-center" style="margin-bottom:32px;">\n' +
      '      <span class="section-eyebrow" style="display:inline-block;padding:6px 16px;font-size:12px;letter-spacing:1.5px;color:var(--c-primary);background:rgba(59,130,246,0.08);border-radius:20px;margin-bottom:12px;">RELATED ARTICLES · 相关阅读</span>\n' +
      '      <h2 class="section-title" style="font-size:32px;font-weight:700;color:var(--c-text);margin:0;">延伸阅读 · 更多出海知识</h2>\n' +
      '    </div>\n' +
      '    <div class="info-grid" id="relatedArticlesGrid"></div>\n' +
      '  </div>\n' +
      '</section>\n';
  }
  return html;
}

function buildPage(opt) {
  var p = opt.prefix || '';
  var schemas = [ORG].concat(opt.schemas || []);
  var ogType = opt.ogType || 'website';
  var ogTitle = opt.ogTitle || opt.title;
  var ogDesc = opt.ogDesc || opt.desc;
  var ogUrl = opt.canonical || 'https://hq10000.com/';
  var ogImage = opt.ogImage || 'https://hq10000.com/assets/images/hero-banner.jpg';
  var og = ['<meta property="og:type" content="' + ogType + '">',
    '<meta property="og:site_name" content="' + BRAND.name + '">',
    '<meta property="og:locale" content="zh_CN">',
    '<meta property="og:title" content="' + ogTitle + '">',
    '<meta property="og:description" content="' + ogDesc + '">',
    '<meta property="og:url" content="' + ogUrl + '">',
    '<meta property="og:image" content="' + ogImage + '">',
    '<meta property="og:image:width" content="1264">',
    '<meta property="og:image:height" content="848">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:title" content="' + ogTitle + '">',
    '<meta name="twitter:description" content="' + ogDesc + '">',
    '<meta name="twitter:image" content="' + ogImage + '">'].join('\n') + '\n';
  var head = '<!DOCTYPE html>\n<html lang="zh-CN">\n<head>\n' +
    '<meta charset="UTF-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">\n' +
    '<title>' + opt.title + '</title>\n' +
    '<meta name="description" content="' + opt.desc + '">\n' +
    '<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">\n' +
    (opt.canonical ? '<link rel="canonical" href="' + opt.canonical + '">\n' : '') +
    (opt.alternates ? opt.alternates.map(function (a) {
      return '<link rel="alternate" hreflang="' + a.hreflang + '" href="' + a.href + '">';
    }).join('\n') + '\n' : '') +
    og +
    (opt.keywords ? '<meta name="keywords" content="' + opt.keywords + '">\n' : '') +
    '<link rel="icon" type="image/svg+xml" href="/favicon.svg">\n' +
    '<link rel="stylesheet" href="' + p + 'assets/css/main.css">\n\n' +
    '<!-- schema:start -->\n' + schemas.filter(Boolean).map(schemaScript).join('\n') + '\n<!-- schema:end -->\n' +
    '</head>\n<body>\n\n' +
    headerHtml(p) + '\n\n' +
    '<main id="main-content">\n' +
    opt.body +
    '\n\n' + (opt.relatedModules ? relatedSection(opt.relatedModules, p) : '') +
    '\n</main>\n\n' +
    footerHtml(p) + '\n\n' +
    '<script src="' + p + 'assets/js/data.js" defer></script>\n' +
    '<script src="' + p + 'assets/js/icons.js" defer></script>\n' +
    '<script src="' + p + 'assets/js/main.js" defer></script>\n' +
    '</body>\n</html>\n';
  return head;
}

function hero(opt) {
  return '<section class="page-hero">\n  <div class="container">\n' +
    '    <div class="breadcrumb">' + opt.breadcrumb + '</div>\n' +
    '    <h1 class="page-title">' + opt.title + '</h1>\n' +
    '    <p class="page-subtitle">' + opt.subtitle + '</p>\n' +
    '    <div class="page-actions">\n' +
    '      <a href="' + opt.prefix + 'ai-match" class="btn btn-gold btn-lg">🤖 AI 智能匹配方案</a>\n' +
    '      <a class="btn btn-outline btn-lg btn-outline-light" href="' + opt.prefix + 'contact">联系出海顾问</a>\n' +
    '    </div>\n' +
    '  </div>\n</section>';
}

function statCards(items) {
  return '<div class="info-grid">' + items.map(function (it) {
    return '<div class="info-card"><div class="info-label">' + it.label + '</div><div class="info-value">' + it.value + '</div></div>';
  }).join('\n') + '</div>';
}

function contentBlock(h, paras, lists, ordered, level) {
  var tag = 'h' + (level || 3);
  var html = '<div class="content-block">\n<' + tag + '>' + h + '</' + tag + '>\n';
  (paras || []).forEach(function (p) { html += '<p>' + p + '</p>\n'; });
  if (lists && lists.length) {
    html += '<' + (ordered ? 'ol' : 'ul') + '>\n' + lists.map(function (li) { return '<li>' + li + '</li>'; }).join('\n') + '\n</' + (ordered ? 'ol' : 'ul') + '>\n';
  }
  return html + '</div>';
}

function faqItems(faqs) {
  return faqs.map(function (f) {
    return '<div class="faq-item"><div class="faq-q">' + f.q + '</div><div class="faq-a"><p>' + f.a + '</p></div></div>';
  }).join('\n');
}

function ctaBanner(title, sub, prefix) {
  return '<section class="section pt-0">\n  <div class="container">\n    <div class="cta-banner">\n' +
    '      <h2>' + title + '</h2>\n      <p>' + sub + '</p>\n' +
    '      <div class="hero-actions">\n' +
    '        <a href="' + prefix + 'ai-match" class="btn btn-gold btn-lg">🤖 立即 AI 匹配</a>\n' +
    '        <a class="btn btn-outline btn-lg btn-outline-light" href="' + prefix + 'contact">转人工顾问</a>\n' +
    '      </div>\n    </div>\n  </div>\n</section>';
}

// 知识文章段尾 CTA:长文读完处优先给人工咨询(企微 → 电话 → 需求提交),而不是只给 AI 匹配。
function consultCta(prefix) {
  var wecom = 'https://work.weixin.qq.com/kfid/kfcccf23b17172fd661';
  return '<section class="section pt-0">\n  <div class="container">\n    <div class="cta-banner cta-consult">\n' +
    '      <div class="cta-consult-eyebrow">不确定从哪开始?</div>\n' +
    '      <h2>带着你的情况,聊 10 分钟</h2>\n' +
    '      <p>文章给的是通用路径。把你的主体、业务和目标市场说清楚,顾问先用 10 分钟帮你判断:现在能不能做、先补什么、大概周期。</p>\n' +
    '      <div class="hero-actions">\n' +
    '        <a class="btn btn-wecom btn-lg" href="' + wecom + '" target="_blank" rel="noopener">企微客服 · 直接咨询</a>\n' +
    '        <a class="btn btn-gold btn-lg" href="tel:+8618610902181">电话 186-1090-2181</a>\n' +
    '        <a class="btn btn-outline btn-lg btn-outline-light" href="' + prefix + 'contact">需求在线提交通道</a>\n' +
    '      </div>\n' +
    '      <p class="cta-consult-note">10 分钟用于初步判断方向,不替代正式法律、税务或银行意见。</p>\n' +
    '    </div>\n  </div>\n</section>';
}

/* ---------- English (EN) section layout ----------
   英文国家页是独立区块:Lang=en、英文导航与页脚,并与中文对应页互挂 hreflang。
   导航/页脚保持与中文站相同的 id 与 class,以复用 assets/js/main.js 的移动端菜单逻辑。 */
function enHeader() {
  return '<header class="site-header" id="site-header">\n' +
    '<div class="container">\n' +
    '  <a href="/en" class="brand"><div class="brand-logo">华</div><div class="brand-text">Huaqi Global<small>HUAQI GLOBAL</small></div></a>\n' +
    '  <nav class="nav-menu" id="navMenu">\n' +
    '    <div class="nav-item"><a class="nav-link" href="/en">Home</a></div>\n' +
    '    <div class="nav-item"><a class="nav-link" href="/en#countries">Countries</a></div>\n' +
    '    <div class="nav-item"><a class="nav-link" href="/en#services">Services</a></div>\n' +
    '    <div class="nav-item"><a class="nav-link" href="/index">中文站</a></div>\n' +
    '  </nav>\n' +
    '  <div class="nav-cta">\n' +
    '    <div class="nav-phone">Talk to us<br><strong>+86 186-1090-2181</strong></div>\n' +
    '    <a href="/contact" class="btn btn-gold btn-sm">Get a quote</a>\n' +
    '  </div>\n' +
    '</div></header>';
}

function enFooter() {
  var cols = [
    ['Countries', [
      ['/en/singapore-company-registration', 'Singapore'],
      ['/en/hong-kong-company-registration', 'Hong Kong'],
      ['/en/us-company-registration', 'United States'],
      ['/en/dubai-company-registration', 'Dubai / UAE']
    ]],
    ['Services', [
      ['/services/company-registration', 'Company Registration'],
      ['/services/bank-account', 'Bank Account'],
      ['/services/annual-review', 'Annual Review'],
      ['/services/vat', 'VAT / EPR']
    ]],
    ['Company', [
      ['/about', 'About Us'],
      ['/contact', 'Contact'],
      ['/index', '中文站 (Chinese)']
    ]]
  ];
  return '<footer class="site-footer" id="site-footer">\n<div class="container">\n  <div class="footer-grid">\n' +
    '    <div class="footer-brand">\n' +
    '      <a href="/en" class="brand"><div class="brand-logo">华</div><div class="brand-text c-white">Huaqi Global<small class="c-white-50">HUAQI GLOBAL</small></div></a>\n' +
    '      <p>Huaqi Global (Shenzhen) International Consulting Co., Ltd. MSME-registered corporate secretarial firm. Headquartered in Shenzhen, serving clients in 60+ countries and regions.</p>\n' +
    '      <p>📞 +86 186-1090-2181<br>✉️ contact@hq10000.com</p>\n' +
    '    </div>\n' +
    cols.map(function (c) {
      return '    <div class="footer-col"><h3>' + c[0] + '</h3>\n      ' +
        c[1].map(function (l) { return '<a href="' + l[0] + '">' + l[1] + '</a>'; }).join('') + '\n    </div>\n';
    }).join('') +
    '  </div>\n  <div class="footer-bottom">\n    <div>Copyright © 2023-2026 Huaqi Global (Shenzhen) International Consulting Co., Ltd.</div>\n' +
    '    <div class="footer-disclaimer">Information on this site is for general reference only. Registration timelines, government fees and requirements vary by jurisdiction and are subject to change — please confirm with our advisors before making decisions.</div>\n' +
    '  </div>\n</div></footer>';
}

function buildPageEn(opt) {
  var ogTitle = opt.title, ogDesc = opt.desc;
  var og = ['<meta property="og:type" content="website">',
    '<meta property="og:site_name" content="Huaqi Global">',
    '<meta property="og:locale" content="en_US">',
    '<meta property="og:title" content="' + ogTitle + '">',
    '<meta property="og:description" content="' + ogDesc + '">',
    '<meta property="og:url" content="' + opt.canonical + '">',
    '<meta property="og:image" content="https://hq10000.com/assets/images/hero-banner.jpg">',
    '<meta property="og:image:width" content="1264">',
    '<meta property="og:image:height" content="848">',
    '<meta name="twitter:card" content="summary_large_image">'].join('\n') + '\n';
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n' +
    '<meta charset="UTF-8">\n' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">\n' +
    '<title>' + opt.title + '</title>\n' +
    '<meta name="description" content="' + opt.desc + '">\n' +
    '<link rel="canonical" href="' + opt.canonical + '">\n' +
    (opt.alternates ? opt.alternates.map(function (a) {
      return '<link rel="alternate" hreflang="' + a.hreflang + '" href="' + a.href + '">';
    }).join('\n') + '\n' : '') +
    og +
    '<link rel="icon" type="image/svg+xml" href="/favicon.svg">\n' +
    '<link rel="stylesheet" href="/assets/css/main.css">\n\n' +
    '<!-- schema:start -->\n' + (opt.schemas || [ORG]).filter(Boolean).map(schemaScript).join('\n') + '\n<!-- schema:end -->\n' +
    '</head>\n<body>\n\n' + enHeader() + '\n\n<main id="main-content">\n' + opt.body + '\n</main>\n\n' +
    enFooter() + '\n\n' +
    '<script src="/assets/js/data.js" defer></script>\n' +
    '<script src="/assets/js/icons.js" defer></script>\n' +
    '<script src="/assets/js/main.js" defer></script>\n' +
    '</body>\n</html>\n';
}

/* ---------- FAQPage 结构化数据 ----------
   让 AI 引擎与搜索摘要能直接解析问答对。
   注意:回答里常含 <strong> 等内联标签,JSON-LD 里必须剥掉。 */
function plainText(s) {
  return String(s == null ? '' : s)
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&rsquo;/g, '\u2019').replace(/&lsquo;/g, '\u2018')
    .replace(/&ldquo;/g, '\u201c').replace(/&rdquo;/g, '\u201d')
    .replace(/&mdash;/g, '\u2014')
    .replace(/\s+/g, ' ')
    .trim();
}
function faqSchema(faqs) {
  if (!faqs || !faqs.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(function (f) {
      return {
        "@type": "Question",
        "name": plainText(f.q),
        "acceptedAnswer": { "@type": "Answer", "text": plainText(f.a) }
      };
    })
  };
}

/* 「速答」区块 —— 放在页面顶部,给 AI 引擎与搜索摘要一段可直接摘录的事实型回答。
   文案由各页的结构化字段自动组装,不引入未经核实的信息。 */
function answerBlock(text) {
  if (!text) return '';
  return '<section class="section" style="padding-top:0;"><div class="container container-sm"><div class="info-card" style="text-align:left;padding:18px 22px;"><div class="info-label">速答</div><p style="margin:8px 0 0;font-size:15px;line-height:1.85;color:var(--c-text);">' + text + '</p></div></div></section>';
}
function howToSchema(name, steps) {
  if (!steps || !steps.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "HowTo",
    "name": plainText(name),
    "step": steps.map(function (s, i) {
      return { "@type": "HowToStep", "position": i + 1, "text": plainText(s) };
    })
  };
}

function hubSections(sections) {
  return (sections || []).map(function (s, i) {
    var html = '\n\n<!-- ' + s.title + ' -->\n<section class="section' + (i % 2 ? ' section-soft' : '') + '">\n  <div class="container">\n' +
      '    <div class="section-header"><span class="section-eyebrow">' + s.eyebrow + '</span><h2 class="section-title">' + s.title + '</h2>' +
      (s.desc ? '<p class="section-desc">' + s.desc + '</p>' : '') + '</div>\n';
    if (s.paras && s.paras.length) {
      html += '<div class="content-block">' + s.paras.map(function (p) { return '<p>' + p + '</p>'; }).join('\n') + '</div>\n';
    }
    if (s.list && s.list.length) {
      var t = s.ordered ? 'ol' : 'ul';
      html += '<div class="content-block"><' + t + '>\n' + s.list.map(function (li) { return '<li>' + li + '</li>'; }).join('\n') + '\n</' + t + '></div>\n';
    }
    if (s.table) {
      html += '<div class="hub-table-wrap"><table class="pricing-table">\n<thead><tr>' +
        s.table.head.map(function (h) { return '<th>' + h + '</th>'; }).join('') + '</tr></thead>\n<tbody>\n' +
        s.table.rows.map(function (r) {
          return '<tr>' + r.map(function (c, ci) {
            return '<td data-label="' + (s.table.head[ci] || '') + '">' + c + '</td>';
          }).join('') + '</tr>';
        }).join('\n') +
        '\n</tbody></table></div>\n' +
        (s.table.note ? '<p class="fs-12 c-text-light mt-16">' + s.table.note + '</p>\n' : '');
    }
    if (s.cards) {
      html += '<div class="features-grid">' + s.cards.map(function (c) {
        var inner = '<div class="feature-icon">↗</div><div class="feature-title">' + c.t + '</div><div class="feature-desc">' + c.d + '</div>';
        return c.href ? '<a class="feature-card" href="' + c.href + '" style="text-decoration:none;">' + inner + '</a>'
                      : '<div class="feature-card">' + inner + '</div>';
      }).join('\n') + '</div>\n';
    }
    return html + '  </div>\n</section>';
  }).join('');
}


function caseLibrary(data) {
  var groups = data.groups || [];
  var nav = '<div class="text-center" style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin-bottom:28px;">' +
    groups.map(function (g, i) {
      return '<a class="btn btn-outline btn-sm" href="#case-' + (i + 1) + '">' + g.key + '(' + g.items.length + ')</a>';
    }).join('\n') + '</div>';

  var total = data.total || groups.reduce(function (a, g) { return a + g.items.length; }, 0);
  var html = '\n\n<!-- 案例库 -->\n<section class="section">\n  <div class="container">\n' +
    '    <div class="section-header"><span class="section-eyebrow">CASE LIBRARY</span><h2 class="section-title">案例库:' + groups.length + ' 类场景、' + total + ' 个脱敏案例</h2>' +
    '<p class="section-desc">' + data.intro + '</p></div>\n' + nav;

  groups.forEach(function (g, i) {
    var shown = g.items.slice(0, 3);
    html += '<div id="case-' + (i + 1) + '" style="margin-top:36px;">' +
      '<h3 style="font-size:20px;color:var(--c-primary);margin-bottom:6px;">' + g.key + ' · ' + g.title + '</h3>' +
      '<p class="fs-14 c-text-light" style="margin-bottom:16px;">' + g.desc + '</p>' +
      '<div class="features-grid grid-2">' +
      shown.map(function (c) {
        return '<div class="case-card">' +
          '<div style="margin-bottom:8px;"><span class="case-tag">' + c.tag + '</span></div>' +
          '<div class="card-title">' + c.title + '</div>' +
          '<div class="card-text mb-8"><strong class="c-primary">情形:</strong>' + c.pain + '</div>' +
          '<div class="card-text mb-8"><strong class="c-primary">处理:</strong>' + c.action + '</div>' +
          '<div class="card-text mb-8"><strong class="c-primary">结果:</strong>' + c.result + '</div>' +
          '<div class="fs-13" style="border-top:1px dashed var(--c-border);padding-top:10px;color:var(--c-text-light);"><strong>提示:</strong>' + c.tip + '</div>' +
          '</div>';
      }).join('\n') + '</div>' +
      (g.items.length > shown.length
        ? '<p style="margin-top:16px;"><a class="btn btn-outline btn-sm" href="/cases/' + g.slug + '">查看' + g.key + '全部 ' + g.items.length + ' 个案例 →</a></p>'
        : '') +
      '</div>';
  });
  html += '\n  </div>\n</section>';

  var res = data.resources;
  if (res) {
    html += '\n\n<!-- 资源表 -->\n<section class="section section-soft">\n  <div class="container">\n' +
      '    <div class="section-header"><span class="section-eyebrow">QUICK REFERENCE</span><h2 class="section-title">' + res.title + '</h2>' +
      '<p class="section-desc">' + res.desc + '</p></div>\n' +
      '<div class="hub-table-wrap"><table class="pricing-table"><thead><tr><th>服务类型</th><th>最容易出问题的一步</th><th>站内页面</th></tr></thead><tbody>' +
      res.rows.map(function (r) {
        return '<tr><td data-label="服务类型">' + r[0] + '</td><td data-label="最容易出问题的一步">' + r[1] +
          '</td><td data-label="站内页面"><a href="' + r[2] + '">' + r[3] + ' →</a></td></tr>';
      }).join('\n') + '</tbody></table></div>\n  </div>\n</section>';
  }
  return html;
}

module.exports = {
  buildPage: buildPage,
  buildPageEn: buildPageEn,
  faqSchema: faqSchema,
  howToSchema: howToSchema,
  answerBlock: answerBlock,
  plainText: plainText,
  hero: hero,
  statCards: statCards,
  contentBlock: contentBlock,
  hubSections: hubSections,
  caseLibrary: caseLibrary,
  faqItems: faqItems,
  ctaBanner: ctaBanner,
  consultCta: consultCta,
  breadcrumbSchema: breadcrumbSchema,
  schemaScript: schemaScript
};