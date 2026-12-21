#!/usr/bin/env node
'use strict';
/*
 * 生成站内搜索索引（Pagefind extended，内置 ICU4X 中文分词）。
 *
 * 本仓库没有前端构建步骤，Vercel 直接托管静态文件，因此搜索索引以「生成物」形式
 * 落盘到 /pagefind 并随仓库发布；内容或模板变更后重跑本脚本（已挂进
 * scripts/postprocess-all.js 链尾，生成器跑完后自动刷新索引）。
 *
 * 做法：只把「已发布页面」复制到临时目录再交给 pagefind，避免把 seo/node_modules、
 * docs 等内部 HTML 误当页面索引；同时只有带 data-pagefind-body 的页面会被索引
 * （见 scripts/inject-search.js）。
 *
 * 用法: node scripts/build-search-index.js [--verbose]
 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'pagefind');
const VERBOSE = process.argv.includes('--verbose');

// 与 .vercelignore 一致：这些目录/文件不对外托管，不参与搜索索引
const SKIP_DIRS = new Set(['seo', 'docs', 'scripts', 'api', 'assets', 'node_modules', 'pagefind', '.git', '.vercel', '.github']);
const SKIP_FILES = new Set(['package.json', 'package-lock.json']);

function walk(dir, rel, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const r = rel ? rel + '/' + entry.name : entry.name;
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
      walk(path.join(dir, entry.name), r, out);
    } else if (entry.name.endsWith('.html') && !SKIP_FILES.has(entry.name)) {
      out.push(r);
    }
  }
  return out;
}

function resolvePagefindBin() {
  // pagefind 的 package.json 受 exports 限制不能 require.resolve，直接按 node_modules 定位
  const candidates = [
    path.join(ROOT, 'node_modules', 'pagefind', 'package.json'),
    (() => {
      try { return path.resolve(path.dirname(require.resolve('pagefind')), '..', 'package.json'); }
      catch (e) { return null; }
    })(),
  ].filter(Boolean);
  const pkgJson = candidates.find((p) => fs.existsSync(p));
  if (!pkgJson) throw new Error('未找到 pagefind 依赖，请先执行 npm install');
  const pkg = JSON.parse(fs.readFileSync(pkgJson, 'utf8'));
  const bin = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin && pkg.bin.pagefind;
  if (!bin) throw new Error('无法在 pagefind 包中定位可执行入口');
  return path.join(path.dirname(pkgJson), bin);
}

function main() {
  const pages = walk(ROOT, '', []).sort();
  if (!pages.length) throw new Error('未发现任何发布页面');

  const staging = fs.mkdtempSync(path.join(os.tmpdir(), 'hq-pagefind-'));
  try {
    for (const rel of pages) {
      const dest = path.join(staging, rel);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(path.join(ROOT, rel), dest);
    }

    fs.rmSync(OUT, { recursive: true, force: true });
    const bin = resolvePagefindBin();
    const args = ['--site', staging, '--output-path', OUT];
    if (VERBOSE) args.push('--verbose');

    console.log(`[search:index] 发布页面 ${pages.length} 个 → 生成 ${path.relative(ROOT, OUT) || 'pagefind'}/`);
    const res = spawnSync(process.execPath, [bin, ...args], { cwd: ROOT, encoding: 'utf8' });
    if (res.stdout) process.stdout.write(res.stdout);
    if (res.stderr) process.stderr.write(res.stderr);
    if (res.status !== 0) process.exit(res.status || 1);

    // 空索引（0 页）视为构建失败，避免发布一个搜不到东西的搜索
    const metaFiles = fs.readdirSync(OUT).filter((f) => f.endsWith('.pf_meta'));
    if (!metaFiles.length || /Indexed 0 pages/.test(res.stdout || '')) {
      console.error('[search:index] 索引为空：检查模板是否带 data-pagefind-body');
      process.exit(1);
    }
  } finally {
    fs.rmSync(staging, { recursive: true, force: true });
  }
}

main();
