/* 首页 hero 全站搜索：建议下拉(Pagefind) + 聚焦按钮
 * 布局参考 whivi.com：全宽白色输入框 + 内嵌搜索按钮 + 大家常搜
 */
(function () {
  'use strict';
  var input = document.getElementById('heroSearchInput');
  if (!input) return;
  var form = input.closest('.hero-search-form');
  var box = document.getElementById('heroSearchSug');
  var focusBtn = document.getElementById('heroSearchFocus');

  var pf = null;
  function load() {
    if (!pf) {
      pf = import('/pagefind/pagefind.js').then(function (m) { return m && m.search ? m : (m && m.default) || m; });
    }
    return pf;
  }
  function cleanUrl(u) {
    u = String(u || '/');
    u = u.replace(/\/index\.html(?=($|[?#]))/, '/');
    u = u.replace(/\.html(?=($|[?#]))/, '');
    return u || '/';
  }
  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hide() { box.hidden = true; box.innerHTML = ''; }
  var timer = null, seq = 0, items = [], active = -1;

  function paint() {
    if (!items.length) { hide(); return; }
    box.innerHTML = items.map(function (it, i) {
      return '<a href="' + esc(cleanUrl(it.url)) + '"' + (i === active ? ' class="active"' : '') + '>' +
        '<div class="hs-t">' + esc(it.title) + '</div>' +
        (it.snippet ? '<div class="hs-c">' + esc(it.snippet) + '</div>' : '') +
        '</a>';
    }).join('');
    box.hidden = false;
    var els = box.querySelectorAll('a');
    if (els[active]) els[active].scrollIntoView({ block: 'nearest' });
  }

  function query(q) {
    var my = ++seq;
    load().then(function (p) {
      return p.search(q).then(function (res) {
        return Promise.all(res.results.slice(0, 6).map(function (r) { return r.data(); }));
      });
    }).then(function (ds) {
      if (my !== seq) return;
      items = ds.map(function (d) {
        var t = (d.meta && d.meta.title) || '';
        var text = String(d.content || '').replace(/\s+/g, ' ').trim();
        if (t && text.indexOf(t) === 0) text = text.slice(t.length).replace(/^[\s.:：·\-|]+/, '');
        return { url: d.url, title: t, snippet: text.slice(0, 72) };
      });
      active = -1;
      paint();
    }).catch(function () { hide(); });
  }

  input.addEventListener('input', function () {
    clearTimeout(timer);
    var q = input.value.trim();
    if (q.length < 2) { hide(); return; }
    timer = setTimeout(function () { query(q); }, 140);
  });

  input.addEventListener('keydown', function (e) {
    if (box.hidden || !items.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % items.length; paint(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + items.length) % items.length; paint(); }
    else if (e.key === 'Escape') { hide(); }
    else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      window.location.href = cleanUrl(items[active].url);
    }
  });

  document.addEventListener('click', function (e) {
    if (!form.contains(e.target)) hide();
  });

  if (focusBtn) {
    focusBtn.addEventListener('click', function () {
      input.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setTimeout(function () { input.focus(); }, 260);
    });
  }
})();
