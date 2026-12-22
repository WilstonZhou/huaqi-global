#!/usr/bin/env node
'use strict';
/*
 * 共享:取文件在 git 中的最后一次提交日期(YYYY-MM-DD),供生成器写 dateModified。
 *
 * 为什么不用 new Date():生成器若把 dateModified 写成「今天」,即使内容未变,
 * 每次重跑都会把页面日期顶到当天,确定性 canary(git diff 必须为空)隔天必脏。
 * 口径与 inject-datemodified.js / update-sitemap-lastmod.js 一致:
 * 取该文件最后一次内容提交的作者日期;无提交历史时返回空串,由调用方回退。
 */
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = path.resolve(__dirname, '..');

function lastCommitDate(rel) {
  try {
    const d = execFileSync('git', ['log', '-1', '--format=%ad', '--date=short', '--', rel], {
      cwd: ROOT, encoding: 'utf8'
    }).trim();
    return /^\d{4}-\d{2}-\d{2}$/.test(d) ? d : '';
  } catch (e) {
    return '';
  }
}

module.exports = { lastCommitDate: lastCommitDate };
