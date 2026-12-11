// 品牌命名唯一数据源(规范见 website-ops/projects/hq10000/BRAND.md)
// 口径:主标 = 英文品牌 + 中文品牌直接相连,不加空格/连接符/不调序
// 用法: const BRAND = require('./brand');
'use strict';

var BRAND = {
  // ① 品牌主标:title 后缀 / H1(首页) / schema name / OG site_name
  name: 'HQ10000华企环球',
  // ② 中文品牌
  zh: '华企环球',
  // ③ 英文品牌
  en: 'HQ10000',
  // ④ 域名(小写,不带 www)
  domain: 'hq10000.com',
  // ⑤ 法定主体:仅合同/发票/页脚法律声明/备案
  legal: '华企环球（深圳）国际咨询有限公司',

  // title 统一后缀(含前导分隔符)
  titleSuffix: ' | HQ10000华企环球',

  // 首页 title(例外形态,品牌前置)
  homeTitle: 'HQ10000华企环球官网 | 出海一站式服务 · 60+国家 · SSM持牌',
  // 404 title
  notFoundTitle: '页面未找到 404 | HQ10000华企环球',

  // Organization.alternateName:让搜索引擎把三个标识认成同一实体
  orgAlternateName: ['华企环球', 'HQ10000', 'hq10000.com', '华企环球（深圳）国际咨询有限公司'],
  // WebSite.alternateName
  siteAlternateName: ['华企环球', 'HQ10000', 'hq10000.com'],

  // 页头/页脚 logo:主文字 + 小字(视觉组合,不得出现 HUAQI GLOBAL)
  logoMain: '华企环球',
  logoSub: 'HQ10000',

  // 页脚版权行(法定主体)
  copyright: 'Copyright © 2023-2026 华企环球（深圳）国际咨询有限公司 All Rights Reserved',

  // 已废弃写法:出现即替换/删除
  banned: [
    '华企环球国际咨询',
    'HUAQI GLOBAL',
    'Huaqi Global',
    '华企环球(HQ10000.com)',
    '华企环球（HQ10000.com）',
    'HQ10000.COM'
  ],

  // title 全宽上限(以汉字宽计,≈Google 桌面不截断)
  titleMaxWidth: 32,

  // 换后缀后超宽的 title:按 URL 路径给完整基础标题(不含品牌后缀)
  titleOverrides: {
    'about.html': '关于华企环球 | SSM持牌 · 300+专家 · 60+国家',
    'cases.html': '客户案例 | 32 个脱敏实例 · 开户/年审/审计',
    'knowledge/hk-zero-declaration-fix.html': '香港公司零申报被查怎么办?补账补税顺序',
    'knowledge/hk-bank-selection.html': '香港公司开户选哪家银行:三类账户对比',
    'knowledge/my-registration-conditions.html': '马来西亚公司注册条件:董事、秘书与资本',
    'knowledge/overseas-bank-account-guide.html': '海外银行开户指南 | 材料、周期与银行怎么选',
    'services/company-registration.html': '海外公司注册 | 新加坡/香港/马来/美国·SSM持牌',
    'services/bank-account.html': '海外银行开户 | 汇丰/星展/华侨·远程开户',
    'knowledge/singapore-registration-guide.html': '2026 新加坡公司注册指南 | Pte Ltd 与独资企业',
    'services/other-services.html': '跨境合规全矩阵 | VAT 13国·EPR 22项·商标认证',
    'solutions/manufacturing.html': '制造业出海建厂 | 泰国/越南/印尼合规'
  }
};

// 汉字宽:中日韩字符按 2 计,其余按 1 计,除以 2 得到"汉字宽"
function displayWidth(s) {
  var w = 0;
  for (var i = 0; i < s.length; i++) {
    w += /[\u1100-\u115F\u2E80-\uA4CF\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE4F\uFF00-\uFF60\uFFE0-\uFFE6]/.test(s[i]) ? 2 : 1;
  }
  return w / 2;
}

module.exports = BRAND;
module.exports.displayWidth = displayWidth;
