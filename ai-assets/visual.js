/* TVCN 通用视觉素材库前端：轻量懒加载搜索、分面筛选、情绪/色彩集合页、署名复制。无第三方依赖。 */
(function () {
  'use strict';
  var MOODS = { MO01: ['宁静', 'Serene'], MO02: ['治愈', 'Healing'], MO03: ['温暖', 'Warm'], MO04: ['浪漫', 'Romantic'], MO05: ['清新', 'Fresh'], MO06: ['活力', 'Energetic'], MO07: ['壮阔', 'Epic'], MO08: ['神秘', 'Mysterious'], MO09: ['冷峻', 'Stark'], MO10: ['怀旧', 'Nostalgic'], MO11: ['庄重', 'Solemn'], MO12: ['未来感', 'Futuristic'] };
  var PALETTES = { PA01: ['暖金', 'Warm Gold'], PA02: ['橙粉', 'Peach'], PA03: ['冷蓝', 'Cool Blue'], PA04: ['青绿', 'Teal Green'], PA05: ['莫兰迪低饱和', 'Muted Morandi'], PA06: ['黑白灰', 'Monochrome'], PA07: ['霓虹高对比', 'Neon Contrast'], PA08: ['大地棕', 'Earth Tones'], PA09: ['马卡龙', 'Pastel'], PA10: ['紫霞', 'Violet Dusk'], PA11: ['极简白', 'Minimal White'], PA12: ['自然真实色', 'Natural Color'] };
  var FNS = { UF01: ['建立镜头', 'Establishing'], UF02: ['B-roll 空镜', 'B-Roll'], UF03: ['背景底', 'Background Plate'], UF04: ['调性叠加层', 'Mood Overlay'], UF05: ['转场/纹理', 'Transition / Texture'], UF06: ['静物/特写', 'Insert'] };
  var SYN = [
    ['落日', '日落'], ['夕阳', '日落'], ['晚霞', '日落'], ['朝霞', '日出'], ['朝阳', '日出'], ['早晨', '清晨'],
    ['蝶', '蝴蝶'], ['象', '大象'], ['下雪', '雪'], ['飘雪', '雪'], ['打雷', '闪电'], ['雷雨', '闪电'], ['雷暴', '闪电'], ['星空', '银河'], ['星球', '行星'],
    ['古建筑', '传统建筑 遗址'], ['古镇', '古镇'], ['转场', '转场'], ['光斑', '光斑 漏光 抽象'], ['蓝色', '冷蓝 蓝'], ['蓝', '冷蓝 蓝'], ['治愈系', '治愈'],
    ['sunset', '日落'], ['dusk', '日落'], ['golden hour', '日落 黄金'], ['sunrise', '日出'], ['dawn', '日出'], ['butterfly', '蝴蝶'], ['dragonfly', '蜻蜓'],
    ['elephant', '大象'], ['hippo', '河马'], ['hippopotamus', '河马'], ['thunderstorm', '闪电'], ['lightning', '闪电'], ['planet', '行星'], ['saturn', '土星'],
    ['milky way', '银河'], ['b-roll', 'b-roll 空镜'], ['light leak', '漏光'], ['bokeh', '光斑 漏光'], ['seamless loop', '无缝循环 抽象'], ['vertical', '9:16']
  ];
  var loaded = null, loading = null;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]; }); }
  function baseOf(el) { return el.getAttribute('data-base') || ''; }
  function isZh(el) { return el.getAttribute('data-lang') !== 'en'; }

  function loadAll(base) {
    if (loaded) return Promise.resolve(loaded);
    if (loading) return loading;
    loading = fetch(base + 'ai-assets/data/visual-library-index.json').then(function (r) { return r.json(); }).then(function (idx) {
      return Promise.all((idx.domains || []).map(function (d) { return fetch(base + 'ai-assets/data/' + d.shard).then(function (r) { return r.json(); }); })).then(function (shards) {
        var map = {};
        shards.forEach(function (s) { (s.clips || []).forEach(function (c) { map[c.id] = c; }); });
        loaded = Object.keys(map).map(function (k) { return map[k]; });
        loaded.forEach(function (c) {
          c._moods = (c.tags && c.tags.moods || []).map(function (id) { return MOODS[id] ? MOODS[id][0] + ' ' + MOODS[id][1] + ' ' + id : id; }).join(' ');
          c._pals = (c.tags && c.tags.palettes || []).map(function (id) { return PALETTES[id] ? PALETTES[id][0] + ' ' + PALETTES[id][1] + ' ' + id : id; }).join(' ');
          c._fns = (c.tags && c.tags.functions || []).map(function (id) { return FNS[id] ? FNS[id][0] + ' ' + FNS[id][1] + ' ' + id : id; }).join(' ');
          c._text = [c.id, c.slug, c.packSlug, c.packId, c.titleZh, c.titleEn, c.altZh, c.altEn, c.domainId, c.domainTitleZh, c.domainTitleEn, c.subTitleZh, c.subTitleEn, c.packTitleZh, c.packTitleEn, c.searchExtra || '', c._moods, c._pals, c._fns, (c.tags && c.tags.useCases || []).join(' '), (c.safeAspects || []).join(' '), c.loop || '', '源关键帧 keyframe source still keyframe png'].join(' ').toLowerCase();
        });
        return loaded;
      });
    });
    return loading;
  }

  function cardHtml(c, zh, base) {
    var href = (zh ? base + 'ai-assets/clip/' : base + 'en/ai-assets/clip/') + c.id + '/';
    var packHref = (zh ? base + 'ai-assets/' : base + 'en/ai-assets/') + c.packSlug + '/';
    var title = zh ? c.titleZh : c.titleEn;
    var alt = zh ? c.altZh : c.altEn;
    var moods = (c.tags && c.tags.moods || []).slice(0, 2).map(function (id) { return '<span class="v5-tag v5-tag-yellow">' + esc(MOODS[id] ? (zh ? MOODS[id][0] : MOODS[id][1]) : id) + '</span>'; }).join('');
    var dots = (c.paletteHex || []).map(function (h) { return '<i class="vl-dot" style="background:' + esc(h) + '"></i>'; }).join('');
    var vert = (c.safeAspects || []).indexOf('9:16') >= 0 ? '<span class="v5-tag v5-tag-mint">9:16</span>' : '';
    return '<article class="v5-card vl-card" data-clip-id="' + esc(c.id) + '">' +
      '<a class="vl-thumb" href="' + href + '"><img src="' + esc(c.thumbUrl) + '" alt="' + esc(alt) + '" width="480" height="270" loading="lazy"></a>' +
      '<div class="vl-card-body"><div class="v5-res-meta"><span class="v5-tag">' + esc(c.id) + '</span>' + moods + vert + '<span class="v5-tag">' + esc(c.durationSec) + 's · 1080p</span></div>' +
      '<h3><a href="' + href + '">' + esc(title) + '</a></h3>' +
      '<div class="vl-palrow">' + dots + '<span class="v5-small v5-muted">' + esc(c.domainTitleZh && zh ? c.domainTitleZh : (c.domainTitleEn || '')) + '</span></div>' +
      '<div class="vl-card-actions"><a class="v5-btn v5-btn-sm" href="' + href + '">' + (zh ? '母镜页 →' : 'Clip page →') + '</a><a class="v5-btn v5-btn-sm v5-btn-ghost" href="' + esc(c.masterUrl) + '" download>' + (zh ? '下载 MP4' : 'MP4') + '</a>' + (c.keyframeUrl ? '<a class="v5-btn v5-btn-sm v5-btn-ghost" href="' + esc(c.keyframeUrl) + '" download title="' + (zh ? '下载原始源关键帧 PNG（I2V 首帧）' : 'Download original source keyframe PNG (I2V first frame)') + '">' + (zh ? '源关键帧 PNG' : 'Still PNG') + '</a>' : '') + '<a class="v5-small vl-packlink" href="' + packHref + '">' + (zh ? '主题包' : 'Pack') + '</a></div>' +
      '</div></article>';
  }

  function normalizeQ(q) {
    q = String(q || '').trim().toLowerCase();
    if (!q) return [];
    SYN.forEach(function (p) {
      if (q === p[0]) q = p[1];
      else if (p[0].length > 1) q = q.split(p[0]).join(' ' + p[1] + ' ');
    });
    var out = [];
    q.split(/\s+/).filter(Boolean).forEach(function (t) {
      if (t === '无缝循环' || t === 'seamless' || t === 'loop' || t === '循环' || t === '背景' || t === '9:16' || t === 'vertical' || t === '竖版' || t === 'background') { out.push(t); return; }
      // 长中文词没有空格时：拆成首尾两字词做 AND（如“城市夜景” → 城市 + 夜景，“图书馆” → 图书 + 书馆）
      if (/^[\u4e00-\u9fff]{3,}$/.test(t)) {
        out.push(t.slice(0, 2), t.slice(-2));
        if (t.length >= 5) out.push(t.slice(2, 4));
      } else out.push(t);
    });
    return out;
  }

  function searchClips(clips, rawQ) {
    var toks = normalizeQ(rawQ);
    if (!toks.length) return [];
    var out = [];
    for (var i = 0; i < clips.length; i++) {
      var c = clips[i], score = 0, ok = true;
      for (var j = 0; j < toks.length; j++) {
        var t = toks[j];
        if (t === '背景' || t === 'background' || t === 'bg') {
          if (c._text.indexOf('uf03') >= 0 || c._text.indexOf('背景') >= 0 || c._text.indexOf('background') >= 0) score += 3; else { ok = false; break; }
          continue;
        }
        if (t === '无缝循环' || t === 'seamless' || t === 'loop' || t === '循环') {
          if (c.loop === 'seamless') score += 8; else { ok = false; break; }
          continue;
        }
        if (t === '9:16' || t === 'vertical' || t === '竖版') {
          if ((c.safeAspects || []).indexOf('9:16') >= 0) score += 5; else { ok = false; break; }
          continue;
        }
        var idx = c._text.indexOf(t);
        if (idx < 0) { ok = false; break; }
        score += 1;
        var ti = (c.titleZh + ' ' + c.titleEn).toLowerCase().indexOf(t);
        if (ti >= 0) score += 20;
        if (c.altZh && c.altZh.toLowerCase().indexOf(t) >= 0) score += 2;
      }
      if (ok) { out.push({ c: c, s: score }); }
    }
    out.sort(function (a, b) { return b.s - a.s || a.c.id.localeCompare(b.c.id); });
    return out.map(function (x) { return x.c; });
  }

  function initSearch(root) {
    var input = root.querySelector('[data-vl-search-input]');
    if (!input) return;
    var base = baseOf(root), zh = isZh(root);
    var results = root.querySelector('[data-vl-search-results]');
    var status = root.querySelector('[data-vl-search-status]');
    var more = root.querySelector('[data-vl-search-more]');
    var hits = [], shown = 0, tmr = null, started = false;
    function renderMore() {
      if (!results) return;
      if (!hits.length) { results.innerHTML = ''; if (more) more.hidden = true; return; }
      var next = hits.slice(shown, shown + 24);
      shown += next.length;
      results.insertAdjacentHTML('beforeend', next.map(function (c) { return cardHtml(c, zh, base); }).join(''));
      if (more) { more.hidden = shown >= hits.length; more.textContent = (zh ? '载入更多（还有 ' : 'Load more (') + (hits.length - shown) + (zh ? ' 条）' : ' left)'); }
      if (status) status.textContent = (zh ? '匹配 ' + hits.length + ' 条，已显示 ' + shown + ' 条' : hits.length + ' clips matched, showing ' + shown);
    }
    function run() {
      var q = input.value.trim();
      if (!q) { hits = []; shown = 0; results.innerHTML = ''; if (more) more.hidden = true; if (status) status.textContent = zh ? '输入关键词开始搜索 528 条母镜' : 'Type a keyword to search 528 clips'; return; }
      if (!started) { started = true; if (status) status.textContent = zh ? '正在载入素材库数据…' : 'Loading library data…'; }
      loadAll(base).then(function (clips) {
        hits = searchClips(clips, q); shown = 0; if (results) results.innerHTML = '';
        renderMore();
        if (!hits.length && status) status.textContent = (zh ? '没有找到「' : 'No clips matched “') + q + (zh ? '」，试试：日出、蝴蝶、暖金 背景、9:16 自然。' : '”. Try sunrise, butterfly, warm gold background, 9:16 nature.');
      }).catch(function () { if (status) status.textContent = zh ? '数据载入失败，请稍后重试。' : 'Could not load library data.'; });
    }
    input.addEventListener('focus', function () { if (!started) { loadAll(base); started = true; } }, { once: true });
    input.addEventListener('input', function () { clearTimeout(tmr); tmr = setTimeout(run, 180); });
    root.querySelectorAll('[data-vl-search-chip]').forEach(function (b) { b.addEventListener('click', function () { input.value = b.getAttribute('data-vl-search-chip'); run(); input.focus(); }); });
    if (more) more.addEventListener('click', renderMore);
    var params = new URLSearchParams(location.search); if (params.get('q')) { input.value = params.get('q'); run(); }
  }

  function initCollection(root) {
    var base = baseOf(root), zh = isZh(root), mode = root.getAttribute('data-vl-collection'), tag = root.getAttribute('data-tag');
    var grid = root.querySelector('[data-vl-col-results]'), status = root.querySelector('[data-vl-col-status]'), more = root.querySelector('[data-vl-col-more]');
    if (!grid) return;
    var all = [], filtered = [], shown = 0, facetKey = 'all', facetVal = 'all';
    function apply() {
      filtered = all.filter(function (c) {
        if (facetVal === 'all') return true;
        return c.tags && c.tags[facetKey] && c.tags[facetKey].indexOf(facetVal) >= 0;
      });
      shown = 0; grid.innerHTML = ''; renderMore();
    }
    function renderMore() {
      var next = filtered.slice(shown, shown + 24); shown += next.length;
      grid.insertAdjacentHTML('beforeend', next.map(function (c) { return cardHtml(c, zh, base); }).join(''));
      if (more) { more.hidden = shown >= filtered.length; more.textContent = (zh ? '载入更多（还有 ' : 'Load more (') + (filtered.length - shown) + (zh ? ' 条）' : ' left)'); }
      if (status) status.textContent = (zh ? '共 ' + filtered.length + ' 条，已显示 ' + shown + ' 条' : filtered.length + ' clips, showing ' + shown);
    }
    if (status) status.textContent = zh ? '正在载入集合…' : 'Loading collection…';
    loadAll(base).then(function (clips) {
      all = clips.filter(function (c) {
        if (mode === 'mood') return c.tags && c.tags.moods && c.tags.moods.indexOf(tag) >= 0;
        if (mode === 'palette') return c.tags && c.tags.palettes && c.tags.palettes.indexOf(tag) >= 0;
        return false;
      });
      apply();
    });
    root.querySelectorAll('[data-col-facet]').forEach(function (b) {
      b.addEventListener('click', function () {
        root.querySelectorAll('[data-col-facet]').forEach(function (x) { var on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        facetKey = b.getAttribute('data-facet-key') || 'all'; facetVal = b.getAttribute('data-col-facet') || 'all'; apply();
      });
    });
    if (more) more.addEventListener('click', renderMore);
  }

  function initFilter(root) {
    var buttons = [].slice.call(root.querySelectorAll('[data-vl-filter-key]'));
    var cards = [].slice.call(root.querySelectorAll('[data-vl-filter-card]'));
    var status = root.querySelector('[data-vl-filter-status]');
    var zh = isZh(root);
    var active = {};
    function apply() {
      var shown = 0;
      cards.forEach(function (card) {
        var ok = true;
        Object.keys(active).forEach(function (k) {
          var v = active[k]; if (!v || v === 'all') return;
          if (k === 'sub') { if (card.getAttribute('data-sub') !== v) ok = false; }
          else if (k === 'mood') { if ((' ' + (card.getAttribute('data-moods') || '') + ' ').indexOf(' ' + v + ' ') < 0) ok = false; }
          else if (k === 'palette') { if ((' ' + (card.getAttribute('data-palettes') || '') + ' ').indexOf(' ' + v + ' ') < 0) ok = false; }
        });
        card.hidden = !ok; if (ok) shown++;
      });
      if (status) status.textContent = (zh ? '显示 ' + shown + ' / ' + cards.length + ' 条母镜' : 'Showing ' + shown + ' / ' + cards.length + ' clips');
    }
    buttons.forEach(function (b) {
      b.addEventListener('click', function () {
        var key = b.getAttribute('data-vl-filter-key'); var val = b.getAttribute('data-vl-filter-val') || 'all';
        active[key] = val;
        buttons.forEach(function (x) { if (x.getAttribute('data-vl-filter-key') === key) { var on = x === b; x.classList.toggle('is-active', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); } });
        apply();
      });
    });
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-copy-credit]') : null;
    if (!b) return;
    var txt = b.getAttribute('data-credit') || '';
    if (!txt && b.getAttribute('data-credit-target')) { var t = document.querySelector(b.getAttribute('data-credit-target')); if (t) txt = t.textContent; }
    var done = function () { var old = b.textContent; b.textContent = b.getAttribute('data-lang') === 'en' || document.documentElement.lang === 'en' ? 'Copied' : '已复制'; setTimeout(function () { b.textContent = old; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done); else done();
  });
  document.addEventListener('DOMContentLoaded', function () {
    document.querySelectorAll('[data-vl-search-root]').forEach(initSearch);
    document.querySelectorAll('[data-vl-collection]').forEach(initCollection);
    document.querySelectorAll('[data-vl-filter-root]').forEach(initFilter);
  });
  window.VL = { loadAll: loadAll, searchClips: searchClips, normalizeQ: normalizeQ };
})();