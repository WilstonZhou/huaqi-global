// 全站 JSON-LD 语法校验:任何 ld+json 块解析失败就退出码 1。
// 挂在 postprocess-all.js 链尾,防止「注入脚本把 JSON 写坏」这类 bug 静默上线(2026-12 #103 教训)。
// 用法: node scripts/check-json-ld.js [--quiet]
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const QUIET = process.argv.includes('--quiet');
const SKIP_DIRS = new Set(['.git', 'node_modules', '.vercel', 'seo', 'scripts', 'assets']);
const RE = /<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g;

function walk(dir, acc) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, acc);
    else if (e.name.endsWith('.html')) acc.push(p);
  }
  return acc;
}

let blocks = 0;
const bad = [];
for (const file of walk(ROOT, []).sort()) {
  const html = fs.readFileSync(file, 'utf8');
  let m;
  RE.lastIndex = 0;
  while ((m = RE.exec(html))) {
    blocks++;
    try { JSON.parse(m[1]); } catch (e) {
      bad.push(path.relative(ROOT, file) + ': ' + e.message);
    }
  }
}

if (bad.length) {
  console.error('JSON-LD 语法错误 ' + bad.length + ' 处(共 ' + blocks + ' 块):');
  bad.slice(0, 30).forEach(b => console.error('  ✗ ' + b));
  if (bad.length > 30) console.error('  … 其余 ' + (bad.length - 30) + ' 处省略');
  process.exit(1);
}
if (!QUIET) console.log('JSON-LD 校验通过:' + blocks + ' 块全部可解析');
