/* HQ10000 站内搜索（site-search）：弹层 + /search 结果页
 * 使用 Pagefind JS API（/pagefind/pagefind.js），不加载 Pagefind 默认 UI 样式。
 * 索引内容由 scripts/inject-search.js 打标，索引由 scripts/build-search-index.js 生成。
 */
(function () {
  'use strict';

  var PAGE_SIZE = 10;
  var MODAL_MAX_PER_GROUP = 3;
  var MODAL_MAX_RESULTS = 24;
  var CATEGORY_ORDER = ['服务', '国家', '知识', '工具', '专题'];
  var HOT_TERMS = ['香港公司注册', '美国银行开户', 'VAT 注册', '新加坡公司', 'ODI 备案', 'BVI 离岸公司'];
  var PF_PATH = '/pagefind/pagefind.js';

  var pfPromise = null;

  function loadPagefind() {
    if (!pfPromise) {
      pfPromise = import(PF_PATH).then(function (mod) {
        return mod && mod.search ? mod : (mod && mod.default) || mod;
      });
    }
    return pfPromise;
  }

  function cleanUrl(url) {
    var u = String(url || '/');
    u = u.replace(/\/index\.html(?=($|[?#]))/, '/');
    u = u.replace(/\.html(?=($|[?#]))/, '');
    return u || '/';
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // 仅保留 <mark> 与纯文本，防止索引内容里的 HTML 片段被当作标记执行
  function appendExcerpt(target, html) {
    var tpl = document.createElement('template');
    tpl.innerHTML = String(html || '');
    (function copy(src, dest) {
      for (var i = 0; i < src.childNodes.length; i++) {
        var node = src.childNodes[i];
        if (node.nodeType === 3) {
          dest.appendChild(document.createTextNode(node.nodeValue));
        } else if (node.nodeType === 1) {
          if (node.tagName.toLowerCase() === 'mark') {
            var mark = document.createElement('mark');
            copy(node, mark);
            dest.appendChild(mark);
          } else {
            copy(node, dest);
          }
        }
      }
    })(tpl.content, target);
  }

  function categoryOf(data) {
    var cat = data && data.meta && data.meta.category;
    return cat || '';
  }

  function titleOf(data) {
    return (data && data.meta && data.meta.title) || '未命名页面';
  }

  function summaryOf(data) {
    if (data && data.excerpt) return data.excerpt;
    return (data && data.meta && data.meta.summary) || '';
  }

  function renderHotTags(container, onPick) {
    if (!container) return;
    container.innerHTML = '';
    container.appendChild(el('span', 'site-search-hot-label', '热门搜索'));
    HOT_TERMS.forEach(function (term) {
      var btn = el('button', 'site-search-tag', term);
      btn.type = 'button';
      btn.setAttribute('data-search-term', term);
      btn.addEventListener('click', function () { onPick(term); });
      container.appendChild(btn);
    });
  }

  function buildEmptyState(title, desc) {
    var wrap = el('div', 'site-search-empty');
    wrap.appendChild(el('div', 'site-search-empty-title', title));
    wrap.appendChild(el('div', 'site-search-empty-desc', desc));
    var actions = el('div', 'site-search-empty-actions');
    var ai = el('a', 'is-primary', 'AI 智能匹配方案');
    ai.href = '/ai-match';
    var contact = el('a', '', '联系顾问');
    contact.href = '/contact';
    actions.appendChild(ai);
    actions.appendChild(contact);
    wrap.appendChild(actions);
    return wrap;
  }

  /* ======================================================================
     弹层（全站统一入口）
     ====================================================================== */
  function initModal() {
    var modal = document.getElementById('siteSearchModal');
    if (!modal) return;
    var input = document.getElementById('siteSearchInput');
    var resultsBox = document.getElementById('siteSearchResults');
    var foot = document.getElementById('siteSearchFoot');
    var allLink = document.getElementById('siteSearchAll');
    var emptyBox = document.getElementById('siteSearchEmpty');
    var hotBox = modal.querySelector('[data-search-hot]');
    var dialog = modal.querySelector('.site-search-dialog');
    if (!input || !resultsBox) return;

    var lastFocus = null;
    var token = 0;
    var timer = null;

    function setOpen(open) {
      if (open) {
        lastFocus = document.activeElement;
        modal.hidden = false;
        document.body.classList.add('hq-search-lock');
        loadPagefind().catch(function () { /* 打开后再触发，错误在搜索时提示 */ });
        renderHotTags(hotBox, pickTerm);
        setTimeout(function () { input.focus(); input.select(); }, 20);
        token++;
        if (input.value.trim()) runSearch(input.value.trim(), true);
      } else {
        modal.hidden = true;
        document.body.classList.remove('hq-search-lock');
        if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
      }
    }

    function pickTerm(term) {
      input.value = term;
      runSearch(term, true);
      input.focus();
    }

    function showHot(show) {
      if (!hotBox) return;
      hotBox.hidden = !show;
    }

    function showEmpty(show) {
      if (!emptyBox) return;
      emptyBox.hidden = !show;
    }

    function updateAllLink(q) {
      if (!allLink) return;
      allLink.href = '/search?q=' + encodeURIComponent(q);
    }

    function renderGroups(items, q, total) {
      resultsBox.innerHTML = '';
      resultsBox.hidden = false;
      showEmpty(false);
      if (!items.length) {
        resultsBox.hidden = true;
        if (foot) foot.hidden = true;
        updateAllLink(q);
        if (emptyBox) {
          emptyBox.innerHTML = '';
          emptyBox.appendChild(buildEmptyState(
            '未找到「' + q + '」的相关内容',
            '试试上方热门搜索词或更短的关键词，也可以让 AI 智能匹配帮你梳理需求，或直接联系顾问。'
          ));
        }
        showHot(true);
        showEmpty(true);
        return;
      }

      var groups = {};
      items.forEach(function (data, idx) {
        var cat = categoryOf(data) || '其他';
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push({ data: data, idx: idx });
      });
      // 同类目内「总览页」优先（URL 层级更浅，如 /country/us 先于 /country/us/audit），
      // 其余保持 Pagefind 相关性顺序
      Object.keys(groups).forEach(function (cat) {
        groups[cat].sort(function (a, b) {
          var da = cleanUrl(a.data.url).split('/').filter(Boolean).length;
          var db = cleanUrl(b.data.url).split('/').filter(Boolean).length;
          return da - db || a.idx - b.idx;
        });
      });
      var cats = Object.keys(groups).sort(function (a, b) {
        var ia = CATEGORY_ORDER.indexOf(a), ib = CATEGORY_ORDER.indexOf(b);
        if (ia < 0) ia = 99;
        if (ib < 0) ib = 99;
        return ia - ib;
      });

      var shown = 0;
      cats.forEach(function (cat) {
        var list = groups[cat].slice(0, MODAL_MAX_PER_GROUP).map(function (x) { return x.data; });
        if (!list.length) return;
        var group = el('div', 'site-search-group');
        group.appendChild(el('div', 'site-search-group-title', cat));
        list.forEach(function (data) {
          var a = el('a', 'site-search-item');
          a.href = cleanUrl(data.url);
          var t = el('div', 'site-search-item-title');
          t.appendChild(el('span', '', titleOf(data)));
          var badge = el('span', 'site-search-badge', cat);
          t.appendChild(badge);
          a.appendChild(t);
          var ex = el('div', 'site-search-item-excerpt');
          appendExcerpt(ex, summaryOf(data));
          a.appendChild(ex);
          group.appendChild(a);
          shown++;
        });
        resultsBox.appendChild(group);
      });

      if (foot) foot.hidden = false;
      updateAllLink(q);
      if (allLink) {
        allLink.textContent = total > shown ? '查看全部 ' + total + ' 条结果 →' : '查看全部结果 →';
      }
    }

    function runSearch(q, immediate) {
      if (!q) {
        resultsBox.innerHTML = '';
        resultsBox.hidden = true;
        if (foot) foot.hidden = true;
        showEmpty(false);
        showHot(true);
        return;
      }
      showHot(false);
      var my = ++token;
      resultsBox.hidden = false;
      showEmpty(false);
      if (foot) foot.hidden = true;
      resultsBox.innerHTML = '';
      resultsBox.appendChild(el('div', 'site-search-status', '搜索中…'));

      loadPagefind().then(function (pf) {
        return pf.search(q);
      }).then(function (page) {
        if (my !== token) return null;
        var results = (page && page.results) || [];
        var slice = results.slice(0, MODAL_MAX_RESULTS);
        return Promise.all(slice.map(function (r) { return r.data(); })).then(function (items) {
          if (my !== token) return;
          renderGroups(items, q, results.length);
        });
      }).catch(function () {
        if (my !== token) return;
        resultsBox.innerHTML = '';
        resultsBox.appendChild(buildEmptyState('搜索暂不可用', '索引加载失败，请稍后重试，或直接使用 AI 智能匹配 / 联系顾问。'));
      });
    }

    function schedule() {
      clearTimeout(timer);
      timer = setTimeout(function () { runSearch(input.value.trim(), false); }, 160);
    }

    input.addEventListener('input', schedule);
    input.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        var q = input.value.trim();
        if (!q) return;
        if (e.metaKey || e.ctrlKey) {
          window.location.href = '/search?q=' + encodeURIComponent(q);
        } else {
          clearTimeout(timer);
          runSearch(q, true);
        }
      }
    });

    modal.addEventListener('click', function (e) {
      if (e.target.closest('[data-search-close]')) setOpen(false);
    });

    // 焦点锁在弹层内
    modal.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); setOpen(false); return; }
      if (e.key !== 'Tab') return;
      var focusables = dialog.querySelectorAll('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])');
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });

    // 所有页面统一入口：顶部图标 / 首页弱化文案 / 其他 data 触发器
    document.addEventListener('click', function (e) {
      var trigger = e.target.closest('#navSearchBtn, [data-site-search-open]');
      if (!trigger) return;
      e.preventDefault();
      setOpen(true);
    });

    var navBtn = document.getElementById('navSearchBtn');
    if (navBtn) {
      navBtn.addEventListener('pointerenter', function () { loadPagefind().catch(function () {}); });
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !modal.hidden) { e.preventDefault(); setOpen(false); return; }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        var tag = (document.activeElement && document.activeElement.tagName) || '';
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        e.preventDefault();
        if (modal.hidden) setOpen(true); else setOpen(false);
      }
    });

    renderHotTags(hotBox, pickTerm);
  }

  /* ======================================================================
     /search 结果页
     ====================================================================== */
  function initSearchPage() {
    var root = document.getElementById('siteSearchPage');
    if (!root) return;

    var form = document.getElementById('searchPageForm');
    var input = document.getElementById('searchPageInput');
    var tabs = root.querySelectorAll('.search-page-tab');
    var status = document.getElementById('searchPageStatus');
    var resultsBox = document.getElementById('searchPageResults');
    var moreWrap = document.getElementById('searchPageMoreWrap');
    var moreBtn = document.getElementById('searchPageMore');
    var emptyBox = document.getElementById('searchPageEmpty');
    var hotBox = root.querySelector('[data-search-hot]');

    var state = { q: '', cat: '全部', token: 0, page: null, results: [], shown: 0, timer: null };

    function setUrl() {
      var params = new URLSearchParams();
      if (state.q) params.set('q', state.q);
      if (state.cat && state.cat !== '全部') params.set('cat', state.cat);
      var qs = params.toString();
      try {
        history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash);
      } catch (e) { /* file:// 等环境忽略 */ }
    }

    function setActiveTab() {
      for (var i = 0; i < tabs.length; i++) {
        var on = tabs[i].getAttribute('data-cat') === state.cat;
        tabs[i].classList.toggle('is-active', on);
        tabs[i].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
    }

    function showEmptyState(title, desc) {
      if (emptyBox) {
        emptyBox.innerHTML = '';
        emptyBox.appendChild(buildEmptyState(title, desc));
        emptyBox.hidden = false;
      }
      resultsBox.innerHTML = '';
      if (moreWrap) moreWrap.hidden = true;
    }

    function buildCard(data) {
      var cat = categoryOf(data);
      var a = el('a', 'search-page-result');
      a.href = cleanUrl(data.url);
      var head = el('div', 'search-page-result-head');
      head.appendChild(el('span', 'search-page-result-title', titleOf(data)));
      if (cat) head.appendChild(el('span', 'search-page-result-cat', cat));
      a.appendChild(head);
      var ex = el('div', 'search-page-result-excerpt');
      appendExcerpt(ex, summaryOf(data));
      a.appendChild(ex);
      var url = el('div', 'search-page-result-url', cleanUrl(data.url));
      a.appendChild(url);
      return a;
    }

    function loadMore() {
      if (!state.page) return;
      var next = state.results.slice(state.shown, state.shown + PAGE_SIZE);
      if (!next.length) return;
      var my = state.token;
      var startIndex = state.shown;
      state.shown += next.length;
      Promise.all(next.map(function (r) { return r.data(); })).then(function (items) {
        if (my !== state.token) return;
        items.forEach(function (data) {
          resultsBox.appendChild(buildCard(data));
        });
        if (moreWrap) moreWrap.hidden = state.shown >= state.results.length;
        if (status && state.shown < state.results.length) {
          status.textContent = '已显示 ' + state.shown + ' / ' + state.results.length + ' 条结果';
        }
      });
      // 提前判断是否需要继续显示「加载更多」
      if (startIndex + next.length >= state.results.length && moreWrap) moreWrap.hidden = true;
    }

    function execute() {
      var q = state.q;
      setActiveTab();
      setUrl();
      if (!q) {
        state.token++;
        state.page = null;
        state.results = [];
        state.shown = 0;
        resultsBox.innerHTML = '';
        if (moreWrap) moreWrap.hidden = true;
        if (emptyBox) emptyBox.hidden = true;
        if (status) status.textContent = '输入关键词，搜索全站的服务、国家、知识与工具。';
        if (hotBox) hotBox.hidden = false;
        return;
      }
      if (hotBox) hotBox.hidden = true;
      if (emptyBox) emptyBox.hidden = true;
      var my = ++state.token;
      if (status) status.textContent = '搜索中…';
      resultsBox.innerHTML = '';
      if (moreWrap) moreWrap.hidden = true;

      var opts;
      if (state.cat && state.cat !== '全部') opts = { filters: { category: state.cat } };
      loadPagefind().then(function (pf) {
        return pf.search(q, opts);
      }).then(function (page) {
        if (my !== state.token) return;
        state.page = page;
        state.results = (page && page.results) || [];
        state.shown = 0;
        if (!state.results.length) {
          if (status) status.textContent = '找到 0 条与「' + q + '」相关的结果';
          if (hotBox) hotBox.hidden = false;
          showEmptyState('未找到「' + q + '」的相关内容', '试试上方热门搜索词、更短的关键词或切换分类；也可以让 AI 智能匹配帮你梳理需求，或直接联系顾问。');
          return;
        }
        if (status) {
          status.textContent = '找到 ' + state.results.length + ' 条与「' + q + '」相关的结果' +
            (state.cat !== '全部' ? '（分类：' + state.cat + '）' : '');
        }
        loadMore();
      }).catch(function () {
        if (my !== state.token) return;
        if (status) status.textContent = '搜索暂不可用';
        showEmptyState('搜索暂不可用', '索引加载失败，请稍后重试，或直接使用 AI 智能匹配 / 联系顾问。');
      });
    }

    function applyQuery(q, immediate) {
      state.q = q.trim();
      setUrl();
      clearTimeout(state.timer);
      if (immediate) execute();
      else state.timer = setTimeout(execute, 220);
    }

    if (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        applyQuery(input.value, true);
      });
    }
    if (input) {
      input.addEventListener('input', function () { applyQuery(input.value, false); });
    }
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        state.cat = this.getAttribute('data-cat') || '全部';
        execute();
      });
    }
    if (moreBtn) moreBtn.addEventListener('click', loadMore);

    if (hotBox) {
      renderHotTags(hotBox, function (term) {
        input.value = term;
        applyQuery(term, true);
        input.focus();
      });
    }

    var params = new URLSearchParams(location.search);
    var q = params.get('q') || '';
    var cat = params.get('cat');
    if (cat && CATEGORY_ORDER.indexOf(cat) >= 0) state.cat = cat;
    if (input) input.value = q;
    state.q = q.trim();
    setActiveTab();
    if (state.q) execute();
    else {
      if (status) status.textContent = '输入关键词，搜索全站的服务、国家、知识与工具。';
      if (hotBox) hotBox.hidden = false;
    }
    if (navBtnInPage()) navBtnInPage().addEventListener('click', function () { input.focus(); });
  }

  function navBtnInPage() { return document.getElementById('navSearchBtn'); }

  function boot() {
    initModal();
    initSearchPage();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
