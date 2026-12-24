// Locations: search, add-on filters, copy buttons and the folds. The rows are in the page itself (tr[data-hay]).
// The menu highlight and Hide menu are the house scripts the kit adds.
(function () {
  // the menu highlight's line (spy.js, which runs next) must be below the sections' 120px scroll margin, or a menu
  // click lights the section before the one it jumped to
  document.querySelector('.toc').setAttribute('data-spy-line', '130');
  var q = document.getElementById('q');
  var boxes = [].slice.call(document.querySelectorAll('.chips input'));
  var rows = [].slice.call(document.querySelectorAll('tr[data-hay]'));
  var cells = rows.map(function (r) { return [].slice.call(r.querySelectorAll('[data-t]')); });
  cells.forEach(function (cs) { cs.forEach(function (c) { c._t = c.textContent; }); });
  var otherFold = document.querySelector('#other details.fold');
  // fold() is the same mapping the builder uses for data-hay: lower case, accents dropped, curly quotes made straight.
  // It works one character at a time, so positions in the folded text match the original (for highlighting).
  function fold1(c) {
    var f = c.normalize ? c.normalize('NFD').replace(/[\u0300-\u036f]/g, '') : c;
    f = f.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"');
    if (f.length === 1) return f;
    var l = c.toLowerCase();
    return l.length === 1 ? l : c;
  }
  function fold(s) { var out = ''; for (var i = 0; i < s.length; i++) out += fold1(s[i]); return out; }
  function hl(el, terms) {
    var text = el._t, i = 0, found = false; el.textContent = '';
    if (!terms.length) { el.textContent = text; return false; }
    var low = fold(text);
    while (i < text.length) {
      var best = -1, len = 0;
      terms.forEach(function (t) { var j = low.indexOf(t, i); if (j >= 0 && (best < 0 || j < best)) { best = j; len = t.length; } });
      if (best < 0) { el.appendChild(document.createTextNode(text.slice(i))); break; }
      if (best > i) el.appendChild(document.createTextNode(text.slice(i, best)));
      var m = document.createElement('mark'); m.textContent = text.slice(best, best + len); el.appendChild(m);
      i = best + len; found = true;
    }
    return found;
  }
  function render() {
    var terms = fold(q.value).split(/\s+/).filter(Boolean), total = 0, others = 0, on = {};
    boxes.forEach(function (b) { on[b.value] = b.checked; });
    rows.forEach(function (r, k) {
      var ok = on[r.dataset.g] !== false && terms.every(function (t) { return r.dataset.hay.indexOf(t) >= 0; });
      r.hidden = !ok;
      if (!ok) return;
      if (r.dataset.other) others++; else if (!r.dataset.dup) total++;
      var moreHit = false;
      cells[k].forEach(function (c) { if (hl(c, terms) && c.closest('details.more')) moreHit = true; });
      // open "more cells here" when the match is inside it, and close it again when the search no longer needs it
      var more = r.querySelector('details.more');
      if (more) {
        if (moreHit && !more.open) { more.open = true; more._auto = true; }
        else if (!moreHit && more._auto) { more.open = false; more._auto = false; }
      }
    });
    // a search whose hits are in Other cells opens that fold, so they aren't hidden; it closes again afterwards
    if (otherFold) {
      if (terms.length && others > 0 && !otherFold.open) { otherFold._auto = true; otherFold.open = true; }
      else if ((!terms.length || others === 0) && otherFold.open && otherFold._autoOpen) { otherFold._auto = true; otherFold.open = false; }
    }
    document.querySelectorAll('section.topic').forEach(function (sec) {
      var all = sec.querySelectorAll('tr[data-hay]').length, n = sec.querySelectorAll('tr[data-hay]:not([hidden])').length;
      sec.hidden = n === 0;
      var unit = sec.dataset.unit || 'places';
      sec.querySelector('h2 small').textContent = n === all ? n + ' ' + unit : n + ' of ' + all + ' ' + unit;
      var link = document.querySelector('.toc a[href="#' + sec.id + '"]');
      if (link) { link.querySelector('span').textContent = n; link.classList.toggle('none', n === 0); }
    });
    document.getElementById('count').textContent = total.toLocaleString('en-US') + (total === 1 ? ' place' : ' places') +
      (terms.length && others ? ' + ' + others + (others === 1 ? ' other cell' : ' other cells') : '');
    document.getElementById('nomatch').hidden = total + others > 0;
  }
  var clr = document.getElementById('qclear');
  if (clr) clr.addEventListener('click', function () { q.value = ''; q.dispatchEvent(new Event('input')); q.focus(); });
  var wait = null;
  q.addEventListener('input', function () { clearTimeout(wait); wait = setTimeout(render, 80); });
  boxes.forEach(function (b) { b.addEventListener('change', render); });
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== q) { e.preventDefault(); q.focus(); }
  });
  // copy buttons: "coc <ID>" to the clipboard; if the browser blocks that, select the text instead
  document.addEventListener('click', function (e) {
    var b = e.target.closest('button.copy'); if (!b) return;
    var code = b.parentNode.querySelector('code'), text = code.textContent;
    function done(msg) {
      b.textContent = msg; b.classList.add('done'); clearTimeout(b._t);
      b._t = setTimeout(function () { b.textContent = 'Copy'; b.classList.remove('done'); }, 1500);
    }
    function select() { var r = document.createRange(); r.selectNodeContents(code); var s = getSelection(); s.removeAllRanges(); s.addRange(r); done('Ctrl+C'); }
    try { navigator.clipboard.writeText(text).then(function () { done('Copied'); }, select); } catch (err) { select(); }
  });
  document.querySelectorAll('details.fold').forEach(function (d) {
    var hint = d.querySelector('.ovhint');
    function setHint() { hint.textContent = d.open ? 'click to hide' : 'click to show ' + d.dataset.what; }
    try { var v = localStorage.getItem(d.dataset.key); if (v === 'closed') d.open = false; if (v === 'open') d.open = true; } catch (e) {}
    setHint();
    d.addEventListener('toggle', function () {
      setHint();
      // a fold the search opened or closed by itself is not saved as the reader's choice
      if (d._auto) { d._auto = false; d._autoOpen = d.open; return; }
      d._autoOpen = false;
      try { localStorage.setItem(d.dataset.key, d.open ? 'open' : 'closed'); } catch (e) {}
    });
    var link = document.querySelector('.toc a[href="#' + (d.closest('section') || {}).id + '"]');
    if (link) link.addEventListener('click', function () { d.open = true; });
  });
  render();
})();
