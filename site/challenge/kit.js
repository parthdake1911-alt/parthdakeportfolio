
(function () {
  var TICK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
  var ARR = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var phs = Array.prototype.slice.call(document.querySelectorAll('.ph')), N = phs.length;
  var q = new URLSearchParams(location.search), k = Math.min(N, Math.max(1, +(q.get('s') || 1)));
  var $ = function (r, sel) { return Array.prototype.slice.call(r.querySelectorAll(sel)); };
  var esc = function (t) { return String(t).replace(/[<&"]/g, function (c) { return { '<': '&lt;', '&': '&amp;', '"': '&quot;' }[c]; }); };
  function fit() { document.body.style.setProperty('--s', (innerWidth / 390).toFixed(4)); }
  fit(); addEventListener('resize', fit);
  function hot(el, go) { el.classList.add('hot'); el.dataset.go = go; el.setAttribute('role', 'button'); el.tabIndex = 0; }
  function goOf(to) { return to === 'back' ? 'prev' : (/^[0-9]+$/.test(to) ? 'to:' + to : to); }
  function label(t) { return t.split(' · ')[0]; }
  phs.forEach(function (ph, i) {
    $(ph, '.wrap, .sheet, .bars, .chat, .otp, .card, .chips, .opts, .grid2, .map svg').forEach(function (box) {
      var n = 0; Array.prototype.forEach.call(box.children, function (c) { c.style.setProperty('--n', n++); });
    });
    $(ph, '.pin').forEach(function (p, j) { p.style.setProperty('--n', j); });
    var bk = ph.querySelector('.top .bk'); if (bk) { if (i > 0) hot(bk, 'prev'); else bk.style.visibility = 'hidden'; }
    var sc = ph.querySelector('.scrim'); if (sc && i > 0) sc.dataset.go = 'prev';
    $(ph, '[data-to]').forEach(function (el) { hot(el, goOf(el.dataset.to)); });
    if (ph.dataset.tap) JSON.parse(ph.dataset.tap).forEach(function (t) { var el = $(ph, t[0])[t[1]]; if (el) hot(el, goOf(String(t[2]))); });
    var row = ph.querySelector('.sbtns') || ph.querySelector('.btns');
    if (row) {
      var btn = Array.prototype.find.call(row.children, function (b) { return !b.classList.contains('dis') && !b.dataset.to; });
      if (btn && !row.querySelector('[data-to]')) {
        if (/^hold/i.test(btn.textContent.trim())) { hot(btn, 'hold'); btn.insertAdjacentHTML('afterbegin', '<s class="fill"></s>'); }
        else hot(btn, 'next');
      }
      Array.prototype.forEach.call(row.children, function (b) {
        if (b.dataset.go || b.classList.contains('dis')) return;
        var t = b.textContent.trim();
        if (/^start over/i.test(t)) hot(b, 'first');
        else if (/^(undo|not now|not tonight|no thanks|cancel|skip|back|decline|keep it|keep mine|keep trying|i’m not leaving|i’ll skip|leave the queue|wait|stay in)/i.test(t) && i > 0) hot(b, 'prev');
        else hot(b, 'toast');
      });
      if (!ph.dataset.static && !ph.dataset.auto && !row.querySelector('.hot') && row.children.length) ph.dataset.locked = '1';   // a disabled button unlocks once the step is done
    }
    // nothing leads on? add a prototype "next" chip so the flow never dead-ends
    var leads = ph.dataset.auto || ph.dataset.locked || $(ph, '[data-go]').some(function (el) { var g = el.dataset.go; return g === 'next' || g === 'hold' || g === 'end' || (g.indexOf('to:') === 0 && +g.slice(3) > i + 1); });
    if (!leads && i < N - 1) {
      var j = document.createElement('div'); j.className = 'jmp hot'; j.dataset.go = 'to:' + (i + 2); j.setAttribute('role', 'button'); j.tabIndex = 0;
      j.innerHTML = '<span>Next: ' + esc(phs[i + 1].dataset.cap || 'screen ' + (i + 2)) + '</span>' + ARR; ph.appendChild(j);
    }
  });
  phs.forEach(function (ph, i) { $(ph, '.btn.hot').forEach(function (b) { var g = b.dataset.go; if (g === 'next' || g === 'to:' + (i + 2) || g === 'hold') b.classList.add('main'); }); });
  function unlock(ph) {
    if (!ph.dataset.locked) return; delete ph.dataset.locked;
    var row = ph.querySelector('.sbtns') || ph.querySelector('.btns'), b = row.children[0];
    b.classList.remove('dis'); b.classList.add('acc', 'unl'); b.textContent = label(b.textContent); hot(b, 'next');
    $(ph, '.otp span').forEach(function (d) { if (!d.textContent.trim()) d.textContent = '•'; d.classList.remove('on'); });
  }
  var cur = null, hist = [], at, ct;
  function play() { document.body.classList.remove('play'); void document.body.offsetWidth; document.body.classList.add('play'); }
  function place(ph) {
    var j = ph.querySelector('.jmp'); if (!j) return;
    var row = ph.querySelector('.sheet') || ph.querySelector('.btns') || ph.querySelector('.nav');
    j.style.bottom = (row ? ph.offsetHeight - row.offsetTop + 12 : 40) + 'px';
  }
  function context(ph) {
    var c = ph.querySelector('.ctx'); if (!ph.dataset.ctx) return;
    if (!c) { c = document.createElement('div'); c.className = 'ctx'; c.textContent = ph.dataset.ctx; ph.appendChild(c); }
    c.classList.remove('on'); void c.offsetWidth; c.classList.add('on');
    clearTimeout(ct); ct = setTimeout(function () { c.classList.remove('on'); }, 2600);
  }
  function show(n, dir, nohist) {
    if (n < 1) n = 1; if (n > N) { n = 1; dir = 'back'; }
    var ph = phs[n - 1]; if (cur === ph && !dir) return play();
    if (cur && !nohist && dir === 'fwd') hist.push(k);
    if (cur) { cur.classList.remove('show', 'fwd', 'back'); var e0 = cur.querySelector('.endc'); if (e0) e0.classList.remove('on'); }
    ph.classList.add('show'); if (dir) ph.classList.add(dir);
    cur = ph; k = n; play(); place(ph);
    if (dir) context(ph);
    clearTimeout(at);
    if (ph.dataset.auto) at = setTimeout(function () { if (cur === ph) show(n + 1, 'fwd'); }, ph.dataset.auto * 1000);
    else if (ph.dataset.locked && ph.querySelector('.otp') && !ph.querySelector('.otp span.on')) at = setTimeout(function () { if (cur === ph) unlock(ph); }, 2200);
    try { parent.postMessage({ chStep: n, of: N }, '*'); } catch (e) {}
  }
  function back() { show(hist.length ? hist.pop() : k - 1, 'back', true); }
  var tt;
  function toast(ph, msg) {
    var el = ph.querySelector('.toast'); if (!el) { el = document.createElement('div'); el.className = 'toast'; ph.appendChild(el); }
    el.innerHTML = '<span>' + TICK + '</span>' + esc(msg); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    clearTimeout(tt); tt = setTimeout(function () { el.classList.remove('on'); }, 2200);
  }
  function end(ph) {
    var el = ph.querySelector('.endc'); if (el) el.remove();
    el = document.createElement('div'); el.className = 'endc';
    var other = k < N ? '<span class="btn sec" data-go="to:' + (k + 1) + '" role="button" tabindex="0">Also designed: ' + esc(phs[k].dataset.cap || 'the next screen') + '</span>' : '';
    el.innerHTML = '<div><b>End of this flow</b><small>' + (k < N ? 'There’s one more path in this concept.' : 'You’ve seen every screen.') + '</small><span class="btn acc" data-go="first" role="button" tabindex="0">Play it again</span>' + other + '<span class="lnk" data-go="close" role="button" tabindex="0">Stay here</span></div>';
    ph.appendChild(el); el.classList.add('on');
  }
  var ht; function hint() { document.body.classList.remove('hint'); void document.body.offsetWidth; document.body.classList.add('hint'); clearTimeout(ht); ht = setTimeout(function () { document.body.classList.remove('hint'); }, 1000); }
  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.isContentEditable) return;
    var go = t.closest('[data-go]');
    if (go && cur.contains(go)) {
      var g = go.dataset.go;
      if (g === 'prev') back();
      else if (g === 'first') { hist = []; show(1, 'back', true); }
      else if (g === 'close') go.closest('.endc').classList.remove('on');
      else if (g === 'toast') toast(cur, go.textContent.trim());
      else if (g === 'hold') { if (!holding) toast(cur, 'Press and hold the button'); }
      else if (g === 'end') end(cur);
      else if (g.indexOf('to:') === 0) { var n = +g.slice(3); show(n, n < k ? 'back' : 'fwd'); }
      else if (k === N) end(cur);
      else show(k + 1, 'fwd');
      return;
    }
    var nv = t.closest('.nav span'); if (nv) { $(nv.parentNode, 'span').forEach(function (o) { o.classList.toggle('on', o === nv); }); return; }
    var sw = t.closest('.sw'); if (sw) { sw.classList.toggle('on'); unlock(cur); return; }
    var chip = t.closest('.chip'); if (chip) { chip.classList.toggle('on'); unlock(cur); return; }
    var opt = t.closest('.opt'); if (opt) { $(opt.parentNode, '.opt').forEach(function (o) { o.classList.toggle('on', o === opt); }); unlock(cur); return; }
    var seg = t.closest('.seg span'); if (seg) { $(seg.parentNode, 'span').forEach(function (o) { o.classList.toggle('on', o === seg); }); return; }
    var tile = t.closest('.tile'); if (tile) { tile.classList.toggle('on'); unlock(cur); return; }
    if (t.closest('.otp, .field, .li, .card')) { if (cur.dataset.locked) { unlock(cur); return; } }
    var b = t.closest('.btn'); if (b) { b.classList.remove('prs'); void b.offsetWidth; b.classList.add('prs'); }
    hint();
  });
  var holding = false, hd;
  document.addEventListener('pointerdown', function (e) {
    var h = e.target.closest('[data-go="hold"]'); if (!h || !cur.contains(h)) return;
    holding = false; h.classList.add('holding');
    hd = setTimeout(function () { holding = true; h.classList.remove('holding'); show(k + 1, 'fwd'); }, 2000);
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { document.addEventListener(ev, function () {
    clearTimeout(hd); $(document, '.holding').forEach(function (h) { h.classList.remove('holding'); });
    setTimeout(function () { holding = false; }, 0);
  }); });
  phs.forEach(function (ph) { $(ph, '.field b').forEach(function (f) { f.contentEditable = 'plaintext-only'; f.spellcheck = false; f.addEventListener('input', function () { unlock(ph); }); }); });
  document.addEventListener('keydown', function (e) {
    if (e.target.isContentEditable) return;
    if ((e.key === 'Enter' || e.key === ' ') && document.activeElement && document.activeElement.dataset && document.activeElement.dataset.go) { e.preventDefault(); document.activeElement.click(); }
  });
  addEventListener('message', function (e) { var d = e.data || {}; if (d.chGo) { if (d.chGo === 1) hist = []; show(d.chGo, d.chGo > k ? 'fwd' : d.chGo < k ? 'back' : null, true); } if (d.chHint) hint(); });
  window.replay = function () { show(k); };
  setTimeout(hint, 1800);
  show(k);
  var seen = true;
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { var v = e[0].isIntersecting; if (v && !seen) play(); seen = v; }, { threshold: .35 }).observe(document.body);
})();
