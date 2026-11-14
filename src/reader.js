/* Đọc - dán đoạn văn (chữ Hán và/hoặc pinyin), nghe máy đọc, chọn tốc độ. Module con của tab Pinyin.
   Cần Pinyin.api (do pinyin.js cung cấp) và PinyinPassages (passages.js). */
(function (global) {
  'use strict';

  var KEY = 'lv_pyreader_v1';
  var SPEEDS = [
    { k: 'xs', n: 'Rất chậm', r: 0.45 },
    { k: 's', n: 'Chậm', r: 0.6 },
    { k: 'm', n: 'Vừa', r: 0.8 },
    { k: 'n', n: 'Bình thường', r: 1 }
  ];
  var CJK = /[\u3400-\u9fff\uf900-\ufaff]/;
  var MAXF = 20000;

  var A = null, ENV = null, S = null;
  var R = { view: 'list', pid: null, lines: [], warns: [], draft: null, sess: 0, playing: false, err: 0, q: [], i: 0, timer: null, note: '' };

  /* ---------- Tiện ích ---------- */
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  function esc(s) { return A.esc(s); }
  function box() { return ENV && ENV.container(); }
  function blank() { return { id: null, title: '', tri: '', zh: '', py: '', vi: '' }; }
  function draftP(d) { return { tri: d.tri, zh: d.zh, py: d.py, vi: d.vi }; }
  function hasText(d) { return !!(d.tri.trim() || d.zh.trim() || d.py.trim()); }
  function str(x) { return typeof x === 'string' ? x.slice(0, MAXF) : ''; }

  function load() {
    var o = lsGet(KEY, {}), tg = o.tg || {};
    var d = o.draft || {};
    S = {
      speed: SPEEDS.some(function (x) { return x.k === o.speed; }) ? o.speed : 's',
      loop: !!o.loop,
      tg: { zh: tg.zh !== false, py: tg.py !== false, vi: tg.vi !== false },
      draft: { id: null, title: str(d.title), tri: str(d.tri), zh: str(d.zh), py: str(d.py), vi: str(d.vi) },
      mine: (Array.isArray(o.mine) ? o.mine : []).filter(function (p) { return p && typeof p.id === 'string' && typeof p.title === 'string'; })
        .map(function (p) { return { id: p.id, title: str(p.title), zh: str(p.zh), py: str(p.py), vi: str(p.vi), tri: str(p.tri) }; })
    };
  }
  function save() { lsSet(KEY, S); }
  function rate() { for (var i = 0; i < SPEEDS.length; i++) if (SPEEDS[i].k === S.speed) return SPEEDS[i].r; return 0.6; }

  /* ---------- Đọc pinyin người dùng gõ ---------- */
  function canon(seg) {
    var V = A.VALID;
    if (V[seg]) return seg;
    if (/^[jqxy]ü/.test(seg)) { var s2 = seg.replace('ü', 'u'); if (V[s2]) return s2; }
    if (/^[nl]ue$/.test(seg)) return seg.replace('ue', 'üe');
    return null;
  }
  /* Tách một chuỗi chữ cái liền nhau thành các âm tiết hợp lệ (ít âm tiết nhất, ưu tiên âm tiết đầu dài). */
  function segment(base) {
    var n = base.length, best = [], j;
    best[n] = 0;
    for (var i = n - 1; i >= 0; i--) {
      best[i] = Infinity;
      for (j = i + 1; j <= Math.min(n, i + 6); j++) {
        if (canon(base.slice(i, j)) && best[j] + 1 < best[i]) best[i] = best[j] + 1;
      }
    }
    if (best[0] === Infinity) return null;
    var out = [], p = 0;
    while (p < n) {
      for (j = Math.min(n, p + 6); j > p; j--) {
        if (canon(base.slice(p, j)) && best[j] + 1 === best[p]) { out.push([p, j]); p = j; break; }
      }
    }
    return out;
  }
  /* Một "từ" gồm chữ cái, dấu thanh, số thanh. Trả về danh sách {s, ok}. */
  function parseToken(tok) {
    var base = '', tones = [], digits = {}, i, c, k;
    for (i = 0; i < tok.length; i++) {
      c = tok.charAt(i);
      if (A.MARKED[c]) { base += A.UNMARK[c]; tones[base.length - 1] = A.MARKED[c]; }
      else if (/[1-5]/.test(c)) { if (base.length) digits[base.length] = Number(c); }
      else base += c;
    }
    var forced = Object.keys(digits).map(Number).sort(function (a, b) { return a - b; });
    var out = [], from = 0, ends = forced.slice();
    if (!ends.length || ends[ends.length - 1] !== base.length) ends.push(base.length);
    for (k = 0; k < ends.length; k++) {
      var chunk = base.slice(from, ends[k]);
      if (chunk) {
        var segs = segment(chunk);
        if (!segs) { out.push({ s: tok, ok: false }); return out; }
        for (i = 0; i < segs.length; i++) {
          var a = from + segs[i][0], b = from + segs[i][1], t = 0, q;
          for (q = a; q < b; q++) if (tones[q]) t = tones[q];
          if (i === segs.length - 1 && digits[ends[k]]) t = digits[ends[k]];
          var cn = canon(base.slice(a, b));
          out.push({ s: A.addTone(cn, t || 5), ok: true });
        }
      }
      from = ends[k];
    }
    return out;
  }
  function parsePy(text) {
    var toks = text.toLowerCase().replace(/u:/g, 'ü').replace(/v/g, 'ü').split(/[^a-zü1-5\u0101\u00e1\u01ce\u00e0\u0113\u00e9\u011b\u00e8\u012b\u00ed\u01d0\u00ec\u014d\u00f3\u01d2\u00f2\u016b\u00fa\u01d4\u00f9\u01d6\u01d8\u01da\u01dc]+/);
    var out = [];
    toks.forEach(function (t) { if (t) parseToken(t).forEach(function (x) { out.push(x); }); });
    return out;
  }

  /* ---------- Tách câu, ghép chữ Hán với pinyin ---------- */
  var ENDER = /([。！？!?；;]+[”’」』）)"']*|\.+(?=\s|$))/g;
  function splitSent(text) {
    var out = [];
    String(text || '').split(/\r?\n/).forEach(function (ln) {
      ln.replace(ENDER, '$1\n').split('\n').forEach(function (s) { s = s.trim(); if (s) out.push(s); });
    });
    return out;
  }
  function countCJK(s) { var n = 0; for (var i = 0; i < s.length; i++) if (CJK.test(s.charAt(i))) n++; return n; }

  var VIET = /[ảãạăằắẳẵặâầấẩẫậẽẻẹêềếểễệỉĩịỏõọôồốổỗộơờớởỡợủũụưừứửữựỳỷỹỵđ]/i;
  /* Kiểu 3 dòng: chữ Hán / pinyin / nghĩa, lặp lại. Mỗi bộ ba là một câu, ghép riêng từng câu. */
  function buildTri(text, off) {
    off = off || 0;
    var groups = [], g = null, warns = [], lines = [];
    String(text || '').split(/\r?\n/).forEach(function (ln) {
      ln = ln.trim();
      if (!ln) return;
      if (CJK.test(ln)) { g = { zh: ln.replace(/\s+/g, ''), py: null, vi: '' }; groups.push(g); return; }
      if (!g) { g = { zh: '', py: null, vi: '' }; groups.push(g); }
      if (g.py === null && !VIET.test(ln)) {
        var a = parsePy(ln), okc = a.filter(function (x) { return x.ok; }).length;
        var nz = countCJK(g.zh);
        if (a.length && okc / a.length >= 0.7 && (!nz || Math.abs(a.length - nz) <= 2)) { g.py = a; return; }
      }
      g.vi = g.vi ? g.vi + ' ' + ln : ln;
    });
    groups.forEach(function (g, i) {
      var syl = g.py || [], L = { zh: g.zh, syl: syl, vi: g.vi }, bad = syl.filter(function (x) { return !x.ok; });
      if (!g.zh && !syl.length) return;
      if (bad.length) warns.push('Câu ' + (off + i + 1) + ': không hiểu ' + bad.slice(0, 3).map(function (x) { return x.s; }).join(', ') + '.');
      if (g.zh && g.py) {
        var n = countCJK(g.zh);
        if (n !== syl.length) { L.mis = n + ' chữ Hán, ' + syl.length + ' âm tiết'; warns.push('Câu ' + (off + i + 1) + ': ' + L.mis + '.'); }
      }
      lines.push(L);
    });
    return { lines: lines, warns: warns, note: '' };
  }

  function buildMine(p) {
    var a = buildSep(p), b = p.tri && p.tri.trim() ? buildTri(p.tri, a.lines.length) : { lines: [], warns: [], note: '' };
    return { lines: a.lines.concat(b.lines), warns: a.warns.concat(b.warns), note: a.note };
  }
  function buildSep(p) {
    var warns = [], lines = [], H = splitSent(p.zh), Y = splitSent(p.py).map(parsePy).filter(function (a) { return a.length; });
    var vi = String(p.vi || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    var bad = [];
    Y.forEach(function (a) { a.forEach(function (x) { if (!x.ok) bad.push(x.s); }); });
    if (bad.length) warns.push('Không hiểu được: ' + bad.slice(0, 6).join(', ') + (bad.length > 6 ? '…' : '') + ' (hiện màu đỏ, sẽ bị bỏ qua khi đọc).');
    if (H.length && Y.length) {
      if (H.length === Y.length) {
        H.forEach(function (h, i) {
          var n = countCJK(h), L = { zh: h, syl: Y[i] };
          if (n !== Y[i].length) { L.mis = n + ' chữ Hán, ' + Y[i].length + ' âm tiết'; warns.push('Câu ' + (i + 1) + ': ' + L.mis + '.'); }
          lines.push(L);
        });
      } else {
        warns.push('Số câu của hai ô khác nhau (' + H.length + ' và ' + Y.length + ') nên pinyin được ghép nối tiếp, một chỗ thiếu sẽ làm lệch các câu sau. Hãy chia câu giống nhau ở hai ô, hoặc dùng cách dán 3 dòng.');
        var flat = [], ci = 0, nz = 0;
        Y.forEach(function (a) { a.forEach(function (x) { flat.push(x); }); });
        H.forEach(function (h) { nz += countCJK(h); });
        H.forEach(function (h) {
          var n = countCJK(h);
          lines.push({ zh: h, syl: flat.slice(ci, ci + n) });
          ci += n;
        });
        if (nz !== flat.length) warns.push('Số chữ Hán (' + nz + ') khác số âm tiết pinyin (' + flat.length + '). Pinyin được ghép lần lượt từ đầu nên có thể lệch, hãy kiểm tra lại.');
      }
    } else if (H.length) {
      H.forEach(function (h) { lines.push({ zh: h, syl: [] }); });
    } else if (Y.length) {
      Y.forEach(function (a) { lines.push({ zh: '', syl: a }); });
    }
    if (vi.length) {
      if (vi.length === lines.length) lines.forEach(function (L, i) { L.vi = vi[i]; });
      else { warns.push('Số dòng nghĩa (' + vi.length + ') khác số câu (' + lines.length + ') nên nghĩa được hiện chung ở cuối.'); lines.vi = vi.join(' '); }
    }
    return { lines: lines, warns: warns, note: lines.vi || '' };
  }

  function builtLines(p) {
    return p.lines.map(function (L) {
      return { zh: L.zh, syl: L.py.split(' ').map(function (s) { return { s: s, ok: true }; }), vi: L.vi };
    });
  }
  function findPassage(id) {
    var i, all = global.PinyinPassages || [];
    for (i = 0; i < all.length; i++) if (all[i].id === id) return { p: all[i], mine: false };
    for (i = 0; i < S.mine.length; i++) if (S.mine[i].id === id) return { p: S.mine[i], mine: true };
    return null;
  }

  /* ---------- Phát âm ---------- */
  function pickHz(s) {
    var h = A.AUD[s], t;
    if (h) return h;
    if (A.toneOf(s) === 5) {
      var order = [1, 4, 2, 3];
      for (t = 0; t < order.length; t++) { h = A.AUD[A.addTone(s, order[t])]; if (h) return h; }
    }
    return null;
  }
  function tasksFor(L, li, miss) {
    if (L.zh) return [{ li: li, si: -1, text: L.zh }];
    var out = [];
    L.syl.forEach(function (sy, si) {
      if (!sy.ok) return;
      var h = pickHz(sy.s);
      if (h) out.push({ li: li, si: si, text: h }); else miss[sy.s] = 1;
    });
    return out;
  }
  function clearHl() {
    var b = box(); if (!b) return;
    var x = b.querySelectorAll('.rd-cur, .rd-curc');
    for (var i = 0; i < x.length; i++) x[i].classList.remove('rd-cur', 'rd-curc');
  }
  function hl(t) {
    var b = box(); if (!b) return;
    clearHl();
    var line = b.querySelector('.rd-line[data-l="' + t.li + '"]');
    if (line) {
      line.classList.add('rd-cur');
      if (t.si >= 0) { var c = line.querySelector('.rd-c[data-s="' + t.si + '"]'); if (c) c.classList.add('rd-curc'); }
      try { line.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { /* bỏ qua */ }
    }
  }
  function setNote(s) {
    R.note = s;
    var b = box(), n = b && b.querySelector('#rdNote');
    if (n) n.textContent = s;
  }
  function sayOnce(h, cellEl) {
    if (!A.synth || !h) return;
    stopAll();
    var sess = ++R.sess;
    R.err = 0;
    if (cellEl) cellEl.classList.add('rd-curc');
    say(h, sess, function () { if (cellEl) cellEl.classList.remove('rd-curc'); });
    setTimeout(function () { if (cellEl) cellEl.classList.remove('rd-curc'); }, 1500);
  }
  function updPlay() {
    var b = box(), p = b && b.querySelector('[data-rd="playall"]');
    if (p) { p.textContent = R.playing ? '⏹ Dừng' : '▶ Đọc cả đoạn'; p.setAttribute('aria-pressed', R.playing ? 'true' : 'false'); }
  }
  function stopAll() {
    R.sess++;
    R.playing = false;
    clearTimeout(R.timer);
    var sy = A && A.synth;
    if (sy) { try { sy.cancel(); } catch (e) { /* bỏ qua */ } }
    clearHl();
    updPlay();
  }
  function say(text, sess, cb) {
    var done = false, wd, u, v, sy = A.synth, r = rate();
    function fin(isErr) {
      if (done || sess !== R.sess) return;
      done = true; clearTimeout(wd);
      if (isErr) R.err++;
      if (R.err >= 3) { stopAll(); setNote('Máy không đọc được. Hãy kiểm tra giọng đọc tiếng Hoa, âm lượng và công tắc im lặng của máy.'); return; }
      cb();
    }
    try {
      u = new global.SpeechSynthesisUtterance(text);
      u.lang = 'zh-CN'; u.rate = r;
      v = A.zhVoice(); if (v) u.voice = v;
      u.onend = function () { fin(false); };
      u.onerror = function (e) { if (e && (e.error === 'canceled' || e.error === 'interrupted')) return; fin(true); };
      wd = setTimeout(function () { fin(false); }, 3000 + text.length * 800 / r);
      sy.speak(u);
    } catch (e) { fin(true); }
  }
  function runQ(sess) {
    if (sess !== R.sess) return;
    if (R.i >= R.q.length) {
      if (S.loop && R.q.length) { R.i = 0; R.timer = setTimeout(function () { runQ(sess); }, 700); return; }
      R.playing = false; clearHl(); updPlay(); return;
    }
    var t = R.q[R.i], prev = R.q[R.i - 1];
    var delay = R.i === 0 ? 80 : (prev.li !== t.li ? 380 : 0);
    R.timer = setTimeout(function () {
      if (sess !== R.sess) return;
      hl(t);
      say(t.text, sess, function () { R.i++; runQ(sess); });
    }, delay);
  }
  function play(from, only) {
    if (!A.synth) { setNote('Máy không hỗ trợ đọc thành tiếng, hoặc âm thanh đang tắt (bật lại ở màn hình chính của tab Pinyin).'); return; }
    stopAll();
    var miss = {}, q = [], li, end = only == null ? R.lines.length : only + 1;
    for (li = from; li < end; li++) q = q.concat(tasksFor(R.lines[li], li, miss));
    var names = Object.keys(miss);
    setNote(names.length ? 'Chưa có âm mẫu cho: ' + names.join(', ') + ' (bị bỏ qua). Nhập thêm chữ Hán để đọc đủ.' : '');
    if (!q.length) { setNote(R.note || 'Không có gì để đọc.'); return; }
    R.q = q; R.i = 0; R.err = 0; R.playing = true;
    updPlay();
    runQ(++R.sess);
  }

  /* ---------- Giao diện ---------- */
  function cell(z, sy, li, si, live) {
    var hz = (sy && sy.ok && pickHz(sy.s)) || z, p = sy ? (sy.ok ? A.col(sy.s) : esc(sy.s)) : '&nbsp;';
    return '<span class="rd-c" data-s="' + si + '"' + (live && hz ? ' data-rd="cell" data-h="' + esc(hz) + '"' : '') + '><span class="rd-z">' + esc(z) + '</span><span class="rd-p' + (sy && !sy.ok ? ' rd-bad' : '') + '">' + p + '</span></span>';
  }
  function cellsHTML(L, li, live) {
    var h = '', si = 0, i, c;
    if (!L.zh) {
      for (i = 0; i < L.syl.length; i++) h += cell('', L.syl[i], li, i, live);
      return h;
    }
    for (i = 0; i < L.zh.length; i++) {
      c = L.zh.charAt(i);
      if (CJK.test(c)) { h += cell(c, L.syl[si], li, si, live); si++; }
      else if (/\s/.test(c)) h += '<span class="rd-sp"></span>';
      else h += '<span class="rd-c rd-pu"><span class="rd-z">' + esc(c) + '</span><span class="rd-p">&nbsp;</span></span>';
    }
    return h;
  }
  function lineHTML(L, li, live) {
    var cls = 'rd-line' + (L.mis ? ' rd-mis' : '') + (!L.zh ? ' rd-syl' : '') + (L.zh && !L.syl.length ? ' rd-nopyl' : '');
    return '<div class="' + cls + '" data-l="' + li + '"' + (live ? ' data-rd="line" role="button" tabindex="0" aria-label="Nghe câu này"' : '') + '><div class="rd-cells">' + cellsHTML(L, li, live) + '</div>' +
      (L.mis ? '<div class="rd-mist">⚠ ' + esc(L.mis) + '</div>' : '') + (L.vi ? '<div class="rd-vi">' + esc(L.vi) + '</div>' : '') + '</div>';
  }
  function boxClass() { return 'rd-box' + (S.tg.zh ? '' : ' rd-nozh') + (S.tg.py ? '' : ' rd-nopy') + (S.tg.vi ? '' : ' rd-novi'); }

  function listHTML() {
    var h = '<div class="py-bar"><button class="py-btn" data-py="home">&larr; Các cấp</button></div>';
    h += '<h2 class="py-title">Đọc đoạn văn</h2><p class="py-p">Dán đoạn chữ Hán, pinyin hoặc cả hai rồi bấm nghe. Có chữ Hán thì máy đọc chính xác; chỉ có pinyin thì máy đọc từng âm tiết nên có thể hơi sai.</p>';
    h += '<div class="py-h">Đoạn của tôi</div>';
    if (S.mine.length) {
      h += '<div class="py-levels">' + S.mine.map(function (p) {
        return '<button class="py-lv" data-rd="open" data-id="' + esc(p.id) + '"><span class="py-n">📝</span><span class="py-lt"><b>' + esc(p.title) + '</b><small>' + (p.tri && !p.zh && !p.py ? 'Kiểu 3 dòng' : p.zh && p.py ? 'Hán + pinyin' : p.zh ? 'Chỉ chữ Hán' : 'Chỉ pinyin') + '</small></span><span class="py-st">›</span></button>';
      }).join('') + '</div>';
    } else h += '<p class="py-note">Chưa có đoạn nào. Bấm nút bên dưới để thêm.</p>';
    h += '<div class="py-row"><button class="py-btn py-pri" data-rd="add">+ Thêm đoạn mới</button></div>';
    h += '<div class="py-h">Đoạn có sẵn</div><div class="py-levels">' + (global.PinyinPassages || []).map(function (p) {
      return '<button class="py-lv" data-rd="open" data-id="' + p.id + '"><span class="py-n">' + p.topic + '</span><span class="py-lt"><b>' + esc(p.title) + '</b><small>' + p.lines.length + ' câu</small></span><span class="py-st">›</span></button>';
    }).join('') + '</div>';
    return h;
  }

  function readHTML() {
    var f = findPassage(R.pid);
    if (!f) return listHTML();
    var p = f.p, h = '<div class="py-bar"><button class="py-btn" data-rd="list">&larr; Đoạn đọc</button></div><h2 class="py-title">' + esc(p.title) + '</h2>';
    h += '<div class="rd-tool"><div class="py-row"><button class="py-btn py-pri rd-play" data-rd="playall" aria-pressed="false">▶ Đọc cả đoạn</button>' +
      '<button class="py-btn" data-rd="loop" aria-pressed="' + S.loop + '">🔁 Lặp lại</button></div>';
    h += '<div class="py-ch rd-sp1">' + SPEEDS.map(function (x) { return '<button data-rd="speed" data-k="' + x.k + '" aria-pressed="' + (S.speed === x.k) + '">' + x.n + '</button>'; }).join('') + '</div>';
    h += '<div class="py-ch rd-sp2"><button data-rd="tg" data-k="zh" aria-pressed="' + S.tg.zh + '">Chữ Hán</button><button data-rd="tg" data-k="py" aria-pressed="' + S.tg.py + '">Pinyin</button><button data-rd="tg" data-k="vi" aria-pressed="' + S.tg.vi + '">Nghĩa</button></div></div>';
    h += '<div class="' + boxClass() + '">' + R.lines.map(function (L, i) { return lineHTML(L, i, true); }).join('') + '</div>';
    if (f.mine && R.note0) h += '<p class="rd-vitext">' + esc(R.note0) + '</p>';
    R.warns.forEach(function (w) { h += '<p class="rd-warn">' + esc(w) + '</p>'; });
    h += '<p class="py-note" id="rdNote">' + esc(R.note || '') + '</p>';
    h += '<p class="py-note">Bấm vào một chữ để nghe riêng chữ đó, bấm vào chỗ trống của câu để nghe cả câu.</p>';
    if (!f.mine && p.vocab && p.vocab.length) {
      h += '<div class="py-h">Từ vựng</div><div class="rd-voc">' + p.vocab.map(function (v) {
        return '<button class="rd-w" data-rd="word" data-h="' + esc(v[0]) + '"><span class="rd-wz">' + esc(v[0]) + '</span><span class="rd-wp">' + v[1].split(' ').map(A.col).join(' ') + '</span><span class="rd-wv">' + esc(v[2]) + '</span></button>';
      }).join('') + '</div>';
    }
    if (f.mine) h += '<div class="py-row py-end"><button class="py-btn" data-rd="edit" data-id="' + esc(p.id) + '">Sửa</button><button class="py-btn" data-rd="del" data-id="' + esc(p.id) + '">Xoá</button></div>';
    return h;
  }

  function editHTML() {
    var d = R.draft;
    var h = '<div class="py-bar"><button class="py-btn" data-rd="cancel">&larr; Quay lại</button></div><h2 class="py-title">' + (d.id ? 'Sửa đoạn' : 'Thêm đoạn mới') + '</h2>';
    h += '<label class="py-lb" for="rdTitle">Tên đoạn</label><input class="rd-in" id="rdTitle" data-rd-f="title" maxlength="60" value="' + esc(d.title) + '" placeholder="Ví dụ: Bài hát, tin nhắn...">';
    h += '<label class="py-lb" for="rdZh">Chữ Hán (không bắt buộc)</label><textarea class="rd-in" id="rdZh" data-rd-f="zh" rows="4" placeholder="你好，我是小明。">' + esc(d.zh) + '</textarea>';
    h += '<label class="py-lb" for="rdPy">Pinyin (không bắt buộc)</label><textarea class="rd-in" id="rdPy" data-rd-f="py" rows="4" placeholder="nǐ hǎo, wǒ shì xiǎo míng.">' + esc(d.py) + '</textarea>';
    h += '<label class="py-lb" for="rdVi">Nghĩa tiếng Việt (không bắt buộc, mỗi câu một dòng)</label><textarea class="rd-in" id="rdVi" data-rd-f="vi" rows="3" placeholder="Xin chào, tôi là Tiểu Minh.">' + esc(d.vi) + '</textarea>';
    h += '<label class="py-lb" for="rdTri">Hoặc dán nhiều câu cùng lúc: mỗi câu 2-3 dòng (chữ Hán, pinyin, nghĩa)</label><textarea class="rd-in" id="rdTri" data-rd-f="tri" rows="8" placeholder="你 挑 着 担 我 牵 着 马&#10;nǐ tiǎo zhe dān wǒ qiān zhe mǎ&#10;Anh quẩy hành lý, tôi cầm cương ngựa">' + esc(d.tri) + '</textarea>';
    h += '<div id="rdPrev"></div>';
    h += '<div class="py-row py-end"><button class="py-btn py-pri" data-rd="save">Lưu</button><button class="py-btn" data-rd="cancel">Huỷ</button></div>';
    h += '<p class="py-note">Dùng ba ô đầu hoặc ô dán 2-3 dòng đều được; dùng cả hai thì các câu ở ô dán nối vào sau. Pinyin gõ được nhiều kiểu: có dấu (nǐ hǎo), số thanh (ni3 hao3), viết liền (nǐhǎo), v thay ü (nv3). Có cả chữ Hán và pinyin thì số chữ Hán và số âm tiết của mỗi câu phải bằng nhau; câu nào lệch sẽ viền đỏ.</p>';
    return h;
  }
  function updatePreview() {
    var b = box(), t = b && b.querySelector('#rdPrev');
    if (!t) return;
    var d = R.draft;
    if (!hasText(d)) { t.innerHTML = ''; return; }
    var m = buildMine(draftP(d)), h = '<div class="py-h">Xem trước</div>';
    m.warns.forEach(function (w) { h += '<p class="rd-warn">' + esc(w) + '</p>'; });
    h += '<div class="' + boxClass() + '">' + m.lines.slice(0, 30).map(function (L, i) { return lineHTML(L, i, false); }).join('') + '</div>';
    if (m.lines.length > 30) h += '<p class="py-note">…và ' + (m.lines.length - 30) + ' câu nữa.</p>';
    t.innerHTML = h;
  }

  function openPassage(id) {
    var f = findPassage(id);
    if (!f) return;
    stopAll();
    R.pid = id; R.view = 'read'; R.note = ''; R.note0 = '';
    if (f.mine) { var m = buildMine(f.p); R.lines = m.lines; R.warns = m.warns; R.note0 = m.note; }
    else { R.lines = builtLines(f.p); R.warns = []; }
    ENV.rerender();
  }

  function html() {
    if (R.view === 'read') return readHTML();
    if (R.view === 'edit') return editHTML();
    return listHTML();
  }
  function after() { if (R.view === 'edit') updatePreview(); updPlay(); }

  /* ---------- Sự kiện ---------- */
  function click(t) {
    var a = t.getAttribute('data-rd'), b = box(), id = t.getAttribute('data-id'), k = t.getAttribute('data-k'), i, x;
    if (a === 'open') { openPassage(id); return; }
    if (a === 'list') { stopAll(); R.view = 'list'; ENV.rerender(); return; }
    if (a === 'playall') { if (R.playing) stopAll(); else play(0, null); return; }
    if (a === 'line') { play(Number(t.getAttribute('data-l')), Number(t.getAttribute('data-l'))); return; }
    if (a === 'cell') { sayOnce(t.getAttribute('data-h'), t); return; }
    if (a === 'word') {
      if (!A.synth) return;
      stopAll();
      var h = t.getAttribute('data-h'), sess = ++R.sess;
      R.err = 0; say(h, sess, function () { /* xong */ });
      return;
    }
    if (a === 'loop') { S.loop = !S.loop; save(); t.setAttribute('aria-pressed', String(S.loop)); return; }
    if (a === 'speed') {
      S.speed = k; save();
      x = b.querySelectorAll('[data-rd="speed"]');
      for (i = 0; i < x.length; i++) x[i].setAttribute('aria-pressed', String(x[i].getAttribute('data-k') === k));
      return;
    }
    if (a === 'tg') {
      S.tg[k] = !S.tg[k]; save();
      t.setAttribute('aria-pressed', String(S.tg[k]));
      var bx = b.querySelector('.rd-box');
      if (bx) { bx.classList.toggle('rd-no' + k, !S.tg[k]); }
      return;
    }
    if (a === 'add') { R.draft = copyDraft(S.draft); R.view = 'edit'; ENV.rerender(); return; }
    if (a === 'edit') {
      var f = findPassage(id);
      if (!f || !f.mine) return;
      stopAll();
      R.draft = { id: f.p.id, title: f.p.title, tri: f.p.tri || '', zh: f.p.zh, py: f.p.py, vi: f.p.vi };
      R.view = 'edit'; ENV.rerender(); return;
    }
    if (a === 'cancel') { R.view = R.draft && R.draft.id ? 'read' : 'list'; ENV.rerender(); return; }
    if (a === 'save') {
      var d = R.draft;
      if (!hasText(d)) { global.alert('Hãy nhập chữ Hán hoặc pinyin.'); return; }
      var m = buildMine(draftP(d));
      if (!m.lines.length) { global.alert('Không đọc được nội dung nào. Hãy kiểm tra lại.'); return; }
      var first = m.lines[0], title = d.title.trim() || ((first.zh || first.syl.map(function (x) { return x.s; }).join(' ')).slice(0, 14));
      var rec = { id: d.id, title: title, zh: d.zh, py: d.py, vi: d.vi, tri: d.tri };
      if (d.id) {
        for (i = 0; i < S.mine.length; i++) if (S.mine[i].id === d.id) S.mine[i] = rec;
      } else {
        d.id = rec.id = 'm' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
        S.mine.unshift(rec);
        S.draft = blank();
      }
      save();
      openPassage(d.id);
      return;
    }
    if (a === 'del') {
      if (global.confirm && !global.confirm('Xoá đoạn này?')) return;
      S.mine = S.mine.filter(function (p) { return p.id !== id; });
      save(); stopAll(); R.view = 'list'; ENV.rerender();
    }
  }
  function copyDraft(d) { return { id: null, title: d.title, tri: d.tri, zh: d.zh, py: d.py, vi: d.vi }; }
  function input(t) {
    var f = t.getAttribute && t.getAttribute('data-rd-f');
    if (!f || !R.draft || R.view !== 'edit') return;
    R.draft[f] = str(t.value);
    if (!R.draft.id) { S.draft = copyDraft(R.draft); save(); }
    if (f !== 'title') updatePreview();
  }

  /* ---------- Sao lưu ---------- */
  function exportData() { return { speed: S.speed, loop: S.loop, tg: S.tg, mine: S.mine }; }
  function importData(o) {
    if (!o || !Array.isArray(o.mine)) return 0;
    var have = {}, n = 0;
    S.mine.forEach(function (p) { have[p.id] = 1; });
    o.mine.forEach(function (p) {
      if (!p || typeof p.id !== 'string' || have[p.id] || S.mine.length >= 200) return;
      if (typeof p.title !== 'string') return;
      S.mine.push({ id: p.id.slice(0, 40), title: str(p.title).slice(0, 60), zh: str(p.zh), py: str(p.py), vi: str(p.vi), tri: str(p.tri) });
      have[p.id] = 1; n++;
    });
    if (n) save();
    return n;
  }

  function init(opts) {
    A = opts.api; ENV = opts;
    if (!S) load();
  }
  function open() { stopAll(); R.view = 'list'; }

  global.PinyinReader = {
    init: init, html: html, after: after, click: click, input: input, open: open, stop: function () { if (A) stopAll(); },
    exportData: function () { return S ? exportData() : { mine: [] }; }, importData: function (o) { return S ? importData(o) : 0; },
    _t: { buildTri: buildTri, parsePy: parsePy, buildMine: buildMine, splitSent: splitSent, pickHz: pickHz, segment: segment, load: load, builtLines: builtLines,
      state: function () { return { S: S, R: R }; }, lineHTML: lineHTML, play: play, tasksFor: tasksFor }
  };
})(typeof window !== 'undefined' ? window : globalThis);
