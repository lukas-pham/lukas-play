/* Afterhue: kệ quần áo theo giờ. Món vừa lên kệ còn đủ cỡ thì "nóng" (sáng rực), rồi nguội dần khi cỡ thưa đi.
   Kéo đường giờ để xem lúc mình ghé kệ còn gì. */
(() => {
  const { html, render, useState, useEffect, useLayoutEffect, useRef, useMemo } = window.htmPreact;
  const ch = taoCuaHang({
    key: 'nang-chieu-1', open: 540, close: 1200, closed: [1], cutoff: 1080, race: [600, 780], items: window.HANG,
    chu: {
      thieuGio: 'Chọn giờ ghé thử đồ.',
      notice: (it) => it.ten + ' phải hẹn trước 2 ngày.',
      day: (it, d) => it.ten + ' chỉ lên kệ ' + d + '.',
      early: (it, g) => it.ten + ' ' + g + ' mới lên kệ.',
    },
  });
  const { act, mon, KHUNG, tien, gio, noi, hoa, thuong, ngay, bam } = ch;
  const GIAM = matchMedia('(prefers-reduced-motion: reduce)');
  const kep = (v, a, b) => Math.min(b, Math.max(a, v));

  /* ---- độ mới: 1 lúc vừa lên kệ, tụt dần theo it.cool ---- */
  const dot = (it, t) => { let o = null; for (const x of it.out) if (x <= t + 0.01) o = x; return o; };
  const nong = (it, t) => { const o = dot(it, t); return o == null ? null : it.notice ? 0 : Math.exp(-(t - o) / it.cool); };
  const vua = (it, t) => { const n = nong(it, t); return n == null ? null : it.notice || n <= 0.22 ? 'thua' : t - dot(it, t) < 30 ? 'moi' : 'con'; };

  /* ---- dải màu nắng chiều: chàm -> tím -> hồng -> cam đào -> kem ---- */
  const MOC = [[0, 0x2c3560], [0.12, 0x45397f], [0.28, 0x7b3f9b], [0.44, 0xbb4590], [0.58, 0xe9577c], [0.72, 0xff7f6d], [0.86, 0xffb585], [1, 0xfff4e2]];
  const DAI = Array.from({ length: 256 }, (_, i) => {
    const v = i / 255, j = Math.max(1, MOC.findIndex(([m]) => m >= v)), [a, ca] = MOC[j - 1], [b, cb] = MOC[j], f = (v - a) / (b - a);
    return [16, 8, 0].map((s) => Math.round(((ca >> s) & 255) * (1 - f) + ((cb >> s) & 255) * f));
  });
  const mau = (v) => 'rgb(' + DAI[Math.round(kep(v, 0, 1) * 255)].join(' ') + ')';

  /* ---- ảnh có lớp sáng ---- */
  const khoAnh = {}, khoRas = new Map();
  const taiAnh = (id) => (khoAnh[id] ||= new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = 'img/' + id + '.webp'; }));
  function ras(id, w) {
    const k = id + w;
    if (!khoRas.has(k)) khoRas.set(k, taiAnh(id).then((anh) => {
      const it = mon[id], h = Math.max(1, Math.round((w * it.anh[1]) / it.anh[0])), le = Math.ceil(w * 0.1) + 3, W = w + le * 2, H = h + le * 2;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.imageSmoothingQuality = 'high';
      const ve = () => { if (anh) g.drawImage(anh, le, le, w, h); else { g.fillStyle = '#8891b5'; g.fillRect(le, le, w, h); } };
      ve();
      const a = g.getImageData(0, 0, W, H).data;
      g.clearRect(0, 0, W, H); g.filter = `blur(${le / 3}px)`; ve();
      const b = g.getImageData(0, 0, W, H).data, n = W * H, sang = new Uint8Array(n), kin = new Uint8Array(n), nhoe = new Uint8Array(n), dem = new Uint32Array(256);
      let tong = 0;
      for (let i = 0; i < n; i++) { kin[i] = a[i * 4 + 3]; nhoe[i] = b[i * 4 + 3]; sang[i] = 0.3 * a[i * 4] + 0.59 * a[i * 4 + 1] + 0.11 * a[i * 4 + 2]; if (kin[i] > 128) { dem[sang[i]]++; tong++; } }
      /* kéo dãn sáng tối để áo trắng và quần rêu đều thấy nếp vải khi rực lên */
      let lo = 0, hi = 255, t = 0; while (lo < 255 && (t += dem[lo]) < tong * 0.04) lo++; t = 0; while (hi > lo + 1 && (t += dem[hi]) < tong * 0.04) hi--;
      for (let i = 0; i < n; i++) sang[i] = 95 + 150 * kep((sang[i] - lo) / (hi - lo), 0, 1);
      return { W, H, w, h, le, anh, sang, kin, nhoe };
    }));
    return khoRas.get(k);
  }
  function veSang(c, r, n) {
    if (c.width !== r.W || c.height !== r.H) { c.width = r.W; c.height = r.H; }
    const g = c.getContext('2d'), d = g.createImageData(r.W, r.H), p = d.data, doc = 420 / r.le;
    for (let i = 0, j = 0; i < r.kin.length; i++, j += 4) {
      let v, al;
      if (n == null) { v = 70; al = 220 * Math.max(0, 1 - Math.abs(r.nhoe[i] - 128) / doc); }
      else if (r.kin[i] > 8) { v = n * (r.sang[i] + 20); const x = kep((v / 255 - 0.05) / 0.75, 0, 1); al = (x * x * (3 - 2 * x) * r.kin[i]); }
      else { v = n * r.nhoe[i] * 0.62; al = v * 1.7; }
      if (al < 1) continue;
      const m = DAI[v > 255 ? 255 : v | 0];
      p[j] = m[0]; p[j + 1] = m[1]; p[j + 2] = m[2]; p[j + 3] = al;
    }
    g.putImageData(d, 0, 0);
  }
  function Do({ id, w, xoay = 0, n }) {
    const nen = useRef(), sang = useRef(), [r, setR] = useState(null), dpr = Math.min(2, devicePixelRatio || 1), W = Math.max(10, Math.round(w * dpr));
    useEffect(() => { let con = true; ras(id, W).then((x) => con && setR(x)); return () => { con = false; }; }, [id, W]);
    useLayoutEffect(() => { if (!r) return; const c = nen.current; c.width = r.W; c.height = r.H; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; if (r.anh) g.drawImage(r.anh, r.le, r.le, r.w, r.h); }, [r]);
    useLayoutEffect(() => { if (r) veSang(sang.current, r, n); }, [r, n == null ? -1 : Math.round(n * 120)]);
    return html`<span class="do" data-chua=${n == null ? '' : undefined} aria-hidden="true" style=${r && { width: r.W / dpr + 'px', height: r.H / dpr + 'px', transform: `translate(-50%,-50%) rotate(${xoay}deg)` }}><canvas ref=${nen}></canvas><canvas ref=${sang}></canvas></span>`;
  }

  /* ---- tiện ích ---- */
  function useCo(ref) {
    const [c, set] = useState([0, 0]);
    useLayoutEffect(() => { const f = () => ref.current && set([ref.current.clientWidth, ref.current.clientHeight]); f(); const o = new ResizeObserver(f); o.observe(ref.current); return () => o.disconnect(); }, []);
    return c;
  }
  /* số chạy mượt tới đích; gap=true thì tới ngay (đang kéo) */
  function useMuot(den, gap, nhip = 90, sai = 0.3) {
    const a = useRef(den), [, ve] = useState(0);
    if (gap || GIAM.matches) a.current = den;
    useEffect(() => {
      if (a.current === den) return;
      let id, truoc = performance.now();
      const f = (t) => { const d = den - a.current; a.current = Math.abs(d) < sai ? den : a.current + d * (1 - Math.exp(-(t - truoc) / nhip)); truoc = t; ve((x) => x + 1); if (a.current !== den) id = requestAnimationFrame(f); };
      id = requestAnimationFrame(f);
      return () => cancelAnimationFrame(id);
    }, [den, gap]);
    return a.current;
  }
  const TU = 510, DEN = 1200, tile = (m) => (m - TU) / (DEN - TU);
  function hangNgay(k) {
    return window.HANG.map((it) => {
      const v = ch.vuong(it.id, 1, k, null), l = v && ch.lanToi(it.id);
      return { ...it, con: ch.con(it.id, k), nghi: v && { text: v.code === 'gone' ? 'Đã hết' : v.code === 'notice' ? 'Hẹn trước 2 ngày' : 'Chỉ ' + noi(it.days.map((d) => ch.NGAN[d])), toi: l && l.day, het: l ? l.het : [] } };
    }).sort((a, b) => !!a.nghi - !!b.nghi || !!a.notice - !!b.notice || a.out[0] - b.out[0] || a.cool - b.cool);
  }
  /* giờ gợi ý: lúc kệ "nóng" nhất mà chưa kín */
  function gioDep(k, R) {
    const d = (m) => R.reduce((t, r) => t + (r.nghi || m < r.out[0] ? 0 : 0.5 + Math.sqrt(nong(r, m))), 0), K = KHUNG.filter((m) => !ch.day(k, m));
    return K.reduce((a, b) => (d(b) > d(a) ? b : a), K[0]);
  }
  function gioGan(k, m, huong = 0) {
    const K = KHUNG.filter((x) => !ch.day(k, x) && (huong > 0 ? x >= m : huong < 0 ? x <= m : true));
    return K.length ? K.reduce((a, b) => (Math.abs(b - m) < Math.abs(a - m) ? b : a)) : gioGan(k, m);
  }
  function loiKe(R, t) {
    const song = R.filter((r) => !r.nghi && !r.notice), g = (a) => hoa(noi(a.slice(0, 3).map((r) => r.goi.toLowerCase())));
    const moi = song.filter((r) => vua(r, t) === 'moi'), con = song.filter((r) => vua(r, t) === 'con').sort((a, b) => nong(b, t) - nong(a, t)), c = [];
    if (moi.length) c.push(g(moi) + ' vừa lên kệ, đủ cỡ.');
    if (con.length) c.push(g(con) + ' còn nhiều cỡ.');
    return c.join(' ') || 'Giờ này kệ chỉ còn cỡ lẻ, nhưng đồ bạn giữ thì vẫn để riêng.';
  }
  const tinhTrang = (it, t) => ({ moi: 'Vừa lên kệ, đủ cỡ', con: 'Còn nhiều cỡ', thua: it.notice ? it.size : 'Lên kệ từ ' + gio(dot(it, t) ?? it.out[0]) })[vua(it, t)];

  /* ---- xếp đống đồ lên kệ ---- */
  const caoDo = (it) => (it.rong * it.anh[1]) / it.anh[0];
  function xepKe(R, w, h, nhan) {
    const D = R.map((it) => { const n = Math.min(3, it.con), dx = it.rong * (it.rong > 44 ? 0.4 : 0.5); return { id: it.id, n, dx, w: it.rong + (n - 1) * dx, h: caoDo(it) + (n > 1 ? 5 : 0), nhan: nhan[0](it) }; });
    let tot = { k: 0 };
    for (let r = 1; r <= Math.min(5, D.length); r++) {
      /* chia D thành r hàng liên tiếp, hàng rộng nhất càng hẹp càng tốt */
      const chia = (i, r) => { if (r === 1) { const a = D.slice(i); return { m: a.reduce((t, x) => t + x.w, 0), H: [a] }; } let b = null, t = 0; for (let j = i + 1; j <= D.length - r + 1; j++) { t += D[j - 1].w; const s = chia(j, r - 1), m = Math.max(t, s.m); if (!b || m < b.m) b = { m, H: [D.slice(i, j), ...s.H] }; if (t > b.m) break; } return b; };
      const H = chia(0, r).H, C = H.map((a) => Math.max(...a.map((x) => x.h)));
      let k = Math.min(4, (h - r * (nhan[1] + 10)) / C.reduce((a, b) => a + b, 0));
      while (k > 0.1 && H.some((a) => a.reduce((t, x) => t + Math.max(x.w * k, x.nhan) + 12, 0) > w)) k *= 0.98;
      if (k > tot.k) tot = { k, H, C };
    }
    if (!tot.H) return [];
    const { k, H, C } = tot, du = (h - C.reduce((t, c) => t + c * k + nhan[1], 0)) / H.length;
    let y = du / 2;
    return H.flatMap((a, r) => {
      const W = a.map((x) => Math.max(x.w * k, x.nhan)), g = (w - W.reduce((t, x) => t + x, 0)) / a.length; let x = g / 2;
      const day = y + C[r] * k; y = day + nhan[1] + du;
      return a.map((d, i) => { const o = { id: d.id, x, y: day - d.h * k, w: W[i], h: d.h * k, cm: k, do: Array.from({ length: d.n }, (_, j) => ({ j, x: W[i] / 2 + (j - (d.n - 1) / 2) * d.dx * k, y: (d.h * k) / 2 + (j % 2 ? 2 : -2) * k * (d.n > 1), xoay: Math.round((bam(d.id + j) - 0.5) * 12) })) }; x += W[i] + g; return o; });
    });
  }
  function Ke({ R, dem, t, sang, cham, chi, hep, onCham, onLay }) {
    const ref = useRef(), [w, h] = useCo(ref), cn = hep ? 16 : 18;
    const D = useMemo(() => (w && h ? xepKe(R.filter((r) => !r.nghi && !r.notice), w, h, [(r) => r.goi.length * 6.6 + 34, cn]) : []), [R, dem, w, h]);
    return html`<div class="ke" ref=${ref} data-quet=${chi ? '' : undefined}>${D.map((d) => {
      const it = mon[d.id], n = nong(it, t), v = vua(it, t);
      return html`<button key=${d.id} type="button" tabindex="-1" aria-hidden="true" class="dong" data-vua=${v || 'chua'} data-an=${chi && !chi[d.id] ? '' : undefined} style=${{ left: d.x + 'px', top: d.y + 'px', width: d.w + 'px', height: d.h + cn + 'px' }}
        onPointerEnter=${(e) => e.pointerType === 'mouse' && onCham(d.id)} onPointerLeave=${(e) => e.pointerType === 'mouse' && onCham(null)} onClick=${() => onLay(d.id)}>
        ${d.do.map((x) => html`<span class="cho" key=${x.j} data-an=${chi && x.j >= (chi[d.id] || 0) ? '' : undefined} style=${{ left: x.x + 'px', top: x.y + 'px' }}><${Do} id=${d.id} w=${it.rong * d.cm} xoay=${x.xoay} n=${n && n * sang} /></span>`)}
        ${cham === d.id && sang > 0.5 && html`<span class="ngam"></span>`}<span class="ten-ke">${it.goi}${v == null ? ' ' + gio(it.out[0]) : ''}</span></button>`;
    })}</div>`;
  }

  /* ---- dải nhiệt nhỏ trong nút ngày và vệt của từng món ---- */
  function useVe(ve, dk) {
    const ref = useRef(), [w, h] = useCo(ref);
    useLayoutEffect(() => { if (!w) return; const d = Math.min(2, devicePixelRatio || 1), c = ref.current; c.width = Math.round(w * d); c.height = Math.round(h * d); ve(c.getContext('2d'), c.width, c.height); }, [w, h, ...dk]);
    return ref;
  }
  function DaiNgay({ k }) {
    const ref = useVe((g, w, h) => {
      const A = hangNgay(k).filter((r) => !r.nghi), c = h / 15;
      A.forEach((r, i) => { for (let x = 0; x < w; x += 2) { const n = nong(r, TU + ((x + 1) / w) * (DEN - TU)); if (n != null) { g.fillStyle = mau(0.08 + 0.92 * n ** 0.8); g.fillRect(x, i * c, 2, Math.max(1, c * 0.66)); } } });
    }, [k]);
    return html`<canvas ref=${ref} aria-hidden="true"></canvas>`;
  }
  function Vet({ it }) {
    const ref = useVe((g, w, h) => {
      for (let x = 0; x < w; x++) {
        const n = nong(it, TU + ((x + 0.5) / w) * (DEN - TU)); if (n == null) continue;
        const r = (h / 2.3) * (0.2 + 0.8 * Math.sqrt(n)), l = g.createLinearGradient(0, h / 2 - r, 0, h / 2 + r), a = mau(0.05 + 0.62 * n), b = mau(0.05 + 0.95 * n);
        l.addColorStop(0, 'transparent'); l.addColorStop(0.16, a); l.addColorStop(0.5, b); l.addColorStop(0.84, a); l.addColorStop(1, 'transparent');
        g.fillStyle = l; g.fillRect(x, h / 2 - r, 1, r * 2);
      }
    }, [it.id]);
    return html`<canvas class="vet" ref=${ref} aria-hidden="true"></canvas>`;
  }
  const Ngay = ({ k }) => html`<fieldset class="ngay"><legend class="an">Ngày ghé thử</legend>${ch.cacNgay().map((d) => html`<label key=${d.key}><input type="radio" name="ngay" checked=${d.key === k} onChange=${() => act.day(d.key)} aria-label=${d.ten + ' ' + d.so + '/' + d.thang} />
    <span class="ten-ngay"><span class="dai">${d.ahead === 1 ? 'Ngày mai' : d.ten}</span><span class="ngan">${d.ngan}</span> ${d.so}</span><${DaiNgay} k=${d.key} /></label>`)}</fieldset>`;

  /* ---- bảng giờ ---- */
  function keoGio({ truc, k, onGiu, onChon }) {
    const a = useRef(null), o = (e) => { const r = truc.current.getBoundingClientRect(); return kep(TU + ((e.clientX - r.left) / r.width) * (DEN - TU), KHUNG[0], KHUNG[KHUNG.length - 1]); };
    return {
      onPointerDown(e) {
        if (e.button || e.target.closest('.ghim, .go, .buoc')) return;
        const song = !!e.target.closest('.truc');
        if (!song && e.clientX < truc.current.getBoundingClientRect().left - 10) return;
        a.current = { x: e.clientX, y: e.clientY, song, goc: e.currentTarget };
        if (song) { e.currentTarget.setPointerCapture(e.pointerId); onGiu(o(e)); }
      },
      onPointerMove(e) {
        const d = a.current; if (!d) return;
        const dx = Math.abs(e.clientX - d.x);
        if (!d.song && dx > 6 && dx > Math.abs(e.clientY - d.y)) { d.song = true; d.goc.setPointerCapture(e.pointerId); }
        if (d.song) onGiu(o(e));
      },
      onPointerUp(e) { const d = a.current; a.current = null; if (!d || !d.song) return; onGiu(null); onChon(gioGan(k, o(e))); d.goc.dataset.keo = ''; setTimeout(() => delete d.goc.dataset.keo); },
      onPointerCancel() { if (a.current && a.current.song) onGiu(null); a.current = null; },
      onClickCapture(e) { if ('keo' in e.currentTarget.dataset) { e.stopPropagation(); e.preventDefault(); } },
    };
  }
  function Truc({ truc, k, slot, doan, t, loi, onChon }) {
    const m = Math.round(t / 30) * 30, kin = ch.day(k, m);
    return html`<div class="truc" ref=${truc}><input type="range" aria-label="Giờ ghé thử" min=${KHUNG[0]} max=${KHUNG[KHUNG.length - 1]} step="30" value=${slot} aria-valuetext=${gio(slot) + (doan ? ', chưa chọn. ' : '. ') + loi}
        onInput=${(e) => { const v = +e.currentTarget.value, x = gioGan(k, v, Math.sign(v - slot)); onChon(x); e.currentTarget.value = x; }} />
      ${KHUNG.map((x) => html`<span class="vach" key=${x} data-kin=${ch.day(k, x) ? '' : undefined} style=${{ left: tile(x) * 100 + '%' }}>${x % 60 === 0 && x / 60}</span>`)}
      <span class="tay" data-kin=${kin ? '' : undefined} data-doan=${doan ? '' : undefined} style=${{ left: tile(t) * 100 + '%' }}><b>${kin ? gio(m) + ' đã kín' : gio(Math.round(t)) + (doan ? '?' : '')}</b></span></div>`;
  }
  const Buoc = ({ it, n, tat }) => html`<span class="buoc">${n > 0 && html`<button type="button" aria-label=${'Bớt một ' + thuong(it.ten)} onClick=${() => act.add(it.id, -1)}>−</button><b aria-live="polite">${n}</b>`}
    <button type="button" disabled=${tat || n >= 12} aria-label=${(n ? 'Thêm một ' : 'Giữ một ') + thuong(it.ten)} onClick=${() => act.add(it.id)}>+</button></span>`;
  const Ta = ({ r, du }) => html`<p class="ta">${r.about} ${r.size}. ${r.keeps}.${du && html`<br />Chất liệu: ${r.chat}.`}<br />${r.days.length === 6 ? 'Có mỗi ngày trừ thứ Hai' : 'Chỉ có ' + noi(r.days.map((d) => thuong(ch.THU[d])))}, ${r.notice ? 'thử từ ' : 'lên kệ lúc '}${noi(r.out.map(gio))}.${!r.nghi && !r.notice ? ` Còn ${r.con} cái.` : ''}</p>`;

  function Dong({ r, n, som, t, sang, stock, hep, coHang, onCham, onDi }) {
    const v = r.nghi, mo = hep && sang;
    return html`<li class="dong-gio" data-nghi=${v ? '' : undefined} data-sang=${sang ? '' : undefined} data-co=${n ? '' : undefined} onPointerEnter=${(e) => !hep && e.pointerType === 'mouse' && onCham(r.id)} onPointerLeave=${(e) => !hep && e.pointerType === 'mouse' && onCham(null)}>
      <button type="button" class="lay" aria-expanded=${hep ? !!mo : undefined} aria-label=${hep ? r.ten + ', ' + tien(r.gia) : v ? r.ten + ': ' + v.text : 'Giữ một ' + thuong(r.ten) + ', ' + tien(r.gia)} onFocus=${() => !hep && onCham(r.id)} onBlur=${() => !hep && onCham(null)} onClick=${() => (hep ? onCham(sang ? null : r.id) : !v && act.add(r.id))}>
        <span class="ten">${r.ten}${stock === 'ready' && !v && !r.notice && r.con <= 3 && html`<small>còn ${r.con}</small>`}</span><span class="gia">${tien(r.gia)}</span></button>
      <div class="duong">${v ? html`<span class="vi">${v.text}${v.toi && html`<button type="button" class="go" onClick=${() => onDi(r)}>${coHang ? 'Dời hết sang ' : 'Xem '}${thuong(v.toi.ten)}</button>`}${v.toi && v.het.length > 0 && html`<span class="qua">đã hết ${noi(v.het.map(thuong))}</span>`}</span>`
        : r.notice ? html`<span class="san" style=${{ left: tile(r.out[0]) * 100 + '%' }}>thử được từ ${gio(r.out[0])}</span>` : stock !== 'loading' && html`<${Vet} it=${r} />`}
        ${n > 0 && !v && som && html`<span class="ho" style=${{ left: tile(t) * 100 + '%', width: Math.max(0, tile(r.out[0]) - tile(t)) * 100 + '%' }}></span>`}
        ${hep ? n > 0 && html`<i class="cham" data-loi=${v || som ? '' : undefined}></i>` : (n > 0 || !v) && html`<span class="ghim" data-loi=${n && (v || som) ? '' : undefined} data-khong=${n ? undefined : ''}>${n > 0 && html`<button type="button" aria-label=${'Bớt một ' + thuong(r.ten)} onClick=${() => act.add(r.id, -1)}>−</button><b>${n}</b>`}<button type="button" tabindex=${n ? 0 : -1} aria-label=${'Thêm một ' + thuong(r.ten)} onClick=${() => act.add(r.id)}>+</button></span>`}</div>
      <span class="chat">${r.chat}</span>${hep && html`<${Buoc} it=${r} n=${n} tat=${v && !n} />`}${mo && html`<${Ta} r=${r} />`}</li>`;
  }

  /* ---- phiếu giữ đồ ---- */
  const DangSua = ({ no }) => html`<p class="dang-sua"><b>Đang sửa phiếu ${no}</b> <button type="button" class="go" onClick=${act.keep}>Giữ như cũ</button></p>`;
  function Phieu({ s, slot, t, nutChon, chan }) {
    const ref = useRef(), d = ngay(s.day), T = ch.tong(s.basket), V = ch.cacVuong(s.basket, s.day, s.slot), ban = s.status === 'sending', co = s.slot != null, chung = V.length > 1 && ch.choNao(s.basket, s.day, slot);
    const gui = async (e) => {
      e.preventDefault();
      if (await act.place()) return;
      requestAnimationFrame(() => {
        if (!ref.current) return;
        if (V.length) ref.current.querySelectorAll('.vuong').forEach((x) => x.animate([{ background: '#ff8f7d55' }, { background: '#ff8f7d00' }], 700));
        const m = ref.current.querySelector('.het-ca button, .vuong .cach button') || (act.check().slot ? document.querySelector('.tam[data-mo] .chon, .bang .chon') : ref.current.querySelector('[aria-invalid=true]'));
        m && m.focus();
      });
    };
    const o = (k, nhan, p) => html`<p class="o"><label for=${k}>${nhan}</label><input id=${k} name=${k} value=${s[k]} disabled=${ban} aria-invalid=${!!s.errors[k]} aria-describedby=${s.errors[k] ? k + '-l' : undefined} onInput=${(e) => act.field(k, e.currentTarget.value)} ...${p} />${s.errors[k] && html`<span class="loi" id=${k + '-l'}>${s.errors[k]}</span>`}</p>`;
    return html`<form class="phieu" ref=${ref} noValidate onSubmit=${gui}>
      ${s.editing ? html`<${DangSua} no=${s.editing} />` : html`<div class="dau"><h2>Đồ bạn giữ</h2>${T.n > 0 && !ban && html`<button type="button" class="go" onClick=${act.clear}>Bỏ hết</button>`}</div>`}
      <p class="khi">${d.ahead === 1 ? 'Ngày mai, ' : ''}${d.ahead === 1 ? thuong(d.ten) : d.ten} ${d.so}/${d.thang}${co ? ', ' + gio(s.slot) : ''}</p>
      ${nutChon && html`<p class="hoi">${nutChon}<span>hoặc quay lại kéo tới giờ bạn ghé</span></p>`}
      ${!T.n && html`<p class="chua" data-loi=${s.errors.basket ? '' : undefined} role=${s.errors.basket ? 'alert' : undefined}>Chưa có món nào. Bấm món bạn muốn thử, tiệm treo sẵn đúng cỡ.</p>`}
      <ul class="cac">${ch.dong(s.basket).map((it) => {
        const v = V.find((x) => x.id === it.id);
        return html`<li key=${it.id} class=${v ? 'vuong' : ''}><span class="hinh"><${Do} id=${it.id} w=${Math.min(40, (44 * it.anh[0]) / it.anh[1])} n=${v && v.code !== 'few' ? null : nong(it, t) ?? 0} /></span>
          <span class="gi">${it.ten}${!v && co && html`<small>${tinhTrang(it, s.slot)}</small>`}</span><${Buoc} it=${it} n=${it.n} /><span class="cong">${tien(it.sum)}</span>
          <span class="cac-co">${(s.sizes[it.id] || []).map((c, i) => html`<label key=${i}><span class="an">Cỡ của ${thuong(it.ten)} thứ ${i + 1}</span><select value=${c} disabled=${ban} onChange=${(e) => act.size(it.id, i, e.currentTarget.value)}>${it.co.map((x) => html`<option key=${x} value=${x} selected=${x === c}>Cỡ ${x}</option>`)}</select></label>`)}</span>
          ${v && html`<p class="ly-do">${v.text}</p><span class="cach">${ch.cachGo(v, s).map((g) => html`<button type="button" key=${g.label} onClick=${g.run}>${g.label}</button>`)}</span>`}</li>`;
      })}</ul>
      ${chung && html`<p class="het-ca"><button type="button" class="vien" onClick=${() => act.when(chung.day, chung.slot)}>Dời hết sang ${chung.day !== s.day ? thuong(ngay(chung.day).ten) + ', ' : ''}${gio(chung.slot)}</button></p>`}
      <div class="tra"><p class="tong" aria-live="polite"><span>Nếu lấy hết, trả tại quầy</span><b>${tien(T.tien)}</b></p>${o('name', 'Tên', { autocomplete: 'name' })}${o('phone', 'Điện thoại', { type: 'tel', autocomplete: 'tel' })}
        ${(s.errors.slot || s.errors.send) && html`<p class="loi" role="alert">${s.errors.slot || s.errors.send}</p>`}
        <button class="dat" disabled=${ban} data-gui=${ban ? '' : undefined} data-loi=${V.length && !ban ? '' : undefined}>${ban ? 'Đang gửi' : V.length ? 'Còn ' + V.length + ' món cần gỡ' : s.editing ? 'Lưu thay đổi' : 'Giữ đồ' + (co ? ' lúc ' + gio(s.slot) : '')}</button>
        <p class="nho">Sửa hoặc huỷ được tới ${ch.hanSua(s.day)}. Trang mẫu, không có phiếu nào được gửi đi.</p>${chan}</div></form>`;
  }

  /* ---- giữ xong ---- */
  function xepTui(D, w, h) {
    const GAP = 26, CHU = 50;
    for (let k = 4.2; k >= 0.5; k -= 0.06) {
      const H = [[]]; let x = 0, qua = false;
      for (const it of D) {
        const cw = it.rong * k * 1.04, cot = it.n <= 3 && it.n * cw < w ? it.n : Math.ceil(it.n / 2), hang = Math.ceil(it.n / cot), c = { it, k, cot, cw, chh: caoDo(it) * k * 1.04, w: Math.max(150, cot * cw), h: hang * caoDo(it) * k * 1.04 + CHU };
        if (c.w > w) { qua = true; break; }
        if (x && x + c.w > w) { H.push([]); x = 0; }
        H[H.length - 1].push(c); x += c.w + GAP;
      }
      if (qua) continue;
      const C = H.map((a) => Math.max(...a.map((c) => c.h))), T = C.reduce((a, b) => a + b, 0) + GAP * (H.length - 1);
      if (T > h && k > 0.56) continue;
      let y = Math.max(0, (h - T) / 2);
      return { cao: T, ds: H.flatMap((a, r) => { let x = (w - a.reduce((t, c) => t + c.w, 0) - GAP * (a.length - 1)) / 2; const o = a.map((c) => { const v = { ...c, x, y: y + (C[r] - c.h) / 2 }; x += c.w + GAP; return v; }); y += C[r] + GAP; return o; }) };
    }
    return { cao: 0, ds: [] };
  }
  function con(o) {
    const d = new Date(o.day + 'T00:00:00'); d.setMinutes(o.slot);
    const p = (d - ch.now()) / 6e4, g = Math.round(p / 60);
    return p < 0 ? '' : p < 90 ? 'Còn ' + Math.max(1, Math.round(p)) + ' phút nữa. ' : g < 30 ? 'Còn ' + g + ' tiếng nữa. ' : 'Còn ' + Math.round(g / 24) + ' ngày nữa. ';
  }
  function Xong({ o }) {
    const tui = useRef(), h1 = useRef(), [w, h] = useCo(tui), d = ngay(o.day), D = ch.dong(o.basket), hep = innerWidth < 900, X = useMemo(() => (w ? xepTui(D, w, hep ? Math.max(300, h) : h) : { cao: 0, ds: [] }), [w, h, o]), m = useMuot(o.cancelled ? 0 : 1, false, 320, 0.004), [, ve] = useState(0);
    useEffect(() => { scrollTo(0, 0); h1.current.focus({ preventScroll: true }); const i = setInterval(() => ve((x) => x + 1), 3e4); return () => clearInterval(i); }, []);
    return html`<main class="xong" data-huy=${o.cancelled ? '' : undefined}>
      <header><h1 ref=${h1} tabindex="-1"><span>Phiếu giữ đồ</span> <b>${o.no}</b></h1>${o.cancelled ? html`<p>Đã huỷ. Đồ được treo lại lên kệ.</p>` : html`<p class="luc">${d.ten} ${d.so}/${d.thang}, ${gio(o.slot)}</p><p>${con(o)}Tới quầy đọc số này, hoặc tên ${o.name}. Đồ treo sẵn trong phòng thử.</p>`}</header>
      <div class="tui" ref=${tui} style=${{ minHeight: Math.round(hep ? X.cao : 0) + 'px' }}>${X.ds.map((c) => { const n = o.cancelled && m < 0.02 ? null : (nong(c.it, o.slot) ?? 0) * m; const co = (o.sizes || {})[c.it.id] || [];
        return html`<figure key=${c.it.id} style=${{ left: c.x + 'px', top: c.y + 'px', width: c.w + 'px', height: c.h + 'px' }}>${Array.from({ length: c.it.n }, (_, i) => html`<span class="cho" key=${i} style=${{ left: (c.w - c.cot * c.cw) / 2 + ((i % c.cot) + 0.5) * c.cw + 'px', top: (Math.floor(i / c.cot) + 0.5) * c.chh + 'px' }}><${Do} id=${c.it.id} w=${c.it.rong * c.k} xoay=${[-3, 4, -5, 3][i % 4]} n=${n} /></span>`)}
          <figcaption><b>${c.it.n > 1 ? c.it.n + ' ' : ''}${c.it.ten}${co.length ? ', cỡ ' + co.join(', ') : ''}</b>${!o.cancelled && html`<span>${tinhTrang(c.it, o.slot)}</span>`}</figcaption></figure>`; })}</div>
      <footer>${o.cancelled ? html`<button type="button" class="dat" onClick=${act.uncancel}>Giữ lại như cũ</button>` : html`<p class="tong"><span>Nếu lấy hết, trả tại quầy</span><b>${tien(ch.tong(o.basket).tien)}</b></p><p class="nho">Sửa hoặc huỷ ở đây tới ${ch.hanSua(o.day)}.</p><button type="button" class="vien" onClick=${act.change}>Sửa phiếu</button><button type="button" class="vien" onClick=${act.cancel}>Huỷ phiếu</button>`}<button type="button" class="vien" onClick=${act.again}>Phiếu mới</button></footer></main>`;
  }

  /* ---- khung trang ---- */
  function Bien() { const m = ch.moCua(); return html`<div class="bien"><h1>Afterhue</h1><p class="cua" data-mo=${m.mo ? '' : undefined}>${m.mo ? 'Đang mở, tới ' + m.luc : 'Đang nghỉ, mở lại ' + m.luc}</p><p>Thứ Ba đến Chủ nhật, 9:00 đến 20:00</p></div>`; }
  const Chan = () => html`<p class="mau">Tiệm hư cấu, trang mẫu của <a href="/">Hailuu Studio</a>. Ảnh: <a href="https://github.com/alexeygrigorev/clothing-dataset" rel="noopener">clothing-dataset</a> (CC0).</p>`;
  function Tam({ mo, dong, children }) {
    const ref = useRef();
    useEffect(() => { if (!mo) return; const cu = document.activeElement; ref.current.focus(); document.documentElement.style.overflow = 'hidden'; return () => { document.documentElement.style.overflow = ''; cu && cu.focus && cu.focus({ preventScroll: true }); }; }, [mo]);
    return html`<div class="tam" ref=${ref} role="dialog" aria-modal="true" aria-label="Đồ bạn giữ" tabindex="-1" inert=${!mo} data-mo=${mo ? '' : undefined} onKeyDown=${(e) => e.key === 'Escape' && dong()}><button type="button" class="vien dong-tam" onClick=${dong}>Về lại kệ</button>${children}</div>`;
  }
  function Chinh({ s, hep }) {
    const R = useMemo(() => hangNgay(s.day), [s.day, s.stock]), doan = s.slot == null, slot = s.slot ?? gioDep(s.day, R), [giu, setGiu] = useState(null), [cham, setCham] = useState(null), truc = useRef();
    const t = useMuot(giu ?? slot, giu != null), sang = useMuot(s.stock === 'loading' ? 0 : 1, false, 260, 0.004), loi = loiKe(R, giu != null ? Math.round(t / 10) * 10 : slot), ban = s.status === 'sending';
    const c = cham && R.find((r) => r.id === cham), nongNhat = R.filter((r) => !r.nghi && !r.notice && nong(r, t) != null).reduce((a, b) => (a && nong(a, t) >= nong(b, t) ? a : b), null);
    const T = ch.tong(s.basket), V = ch.cacVuong(s.basket, s.day, s.slot).length, chon = (m) => act.when(s.day, m), keo = keoGio({ truc, k: s.day, onGiu: setGiu, onChon: chon });
    const gioTo = html`<p class="gio-to" data-doan=${doan && giu == null ? '' : undefined} aria-hidden="true">${gio(Math.round(t))}</p>`;
    const nut = doan && html`<button type="button" class="chon" onClick=${() => chon(slot)}>Đúng, ${gio(slot)}</button>`;
    const mu = s.stock === 'failed' && html`<p class="mu" role="alert">Chưa xem được trên kệ còn bao nhiêu. <button type="button" class="go" onClick=${act.loadStock}>Xem lại</button></p>`;
    const ke = html`<${Ke} R=${R} dem=${s.stock} t=${t} sang=${sang} cham=${c && !c.nghi ? cham : nongNhat && nongNhat.id} hep=${hep} chi=${ban ? s.basket : null} onCham=${setCham} onLay=${act.add} />`;
    const bang = html`<ul class="cac-gio" style=${{ '--t': tile(t) }}>${R.map((r) => html`<${Dong} key=${r.id} r=${r} n=${s.basket[r.id] || 0} som=${s.slot != null && s.slot < r.out[0]} t=${t} sang=${cham === r.id} stock=${s.stock} hep=${hep} coHang=${T.n > 0} onCham=${setCham} onDi=${(r) => act.day(r.nghi.toi.key)} />`)}</ul>`;
    const tr = html`<${Truc} truc=${truc} k=${s.day} slot=${slot} doan=${doan} t=${t} loi=${loi} onChon=${chon} />`;
    if (hep) return html`<div class="hep"><div class="duoi" ...${keo} inert=${s.step === 'details'}><${Bien} /><${Ngay} k=${s.day} /><main><div class="xem">${ke}<p class="noi">${loi}</p>${mu}</div>${bang}<div class="tiem"><p>Giữ đồ cho ngày nào thì chốt lúc 18:00 hôm trước. Đồ may đo cần 2 ngày. Thử xong mới trả tiền, tại quầy.</p><${Chan} /></div></main>
      <div class="be">${s.editing && html`<${DangSua} no=${s.editing} />`}${gioTo}<span class="be-nut">${nut}${(!nut || T.n > 0) && html`<button type="button" class="dat" data-loi=${V ? '' : undefined} onClick=${() => act.step('details')}>${V ? 'Còn ' + V + ' món cần gỡ' : T.n ? 'Đồ giữ, ' + T.n + ' món' : 'Đồ bạn giữ'}</button>`}</span>${tr}</div></div>
      <${Tam} mo=${s.step === 'details'} dong=${() => act.step('pick')}><${Phieu} s=${s} slot=${slot} t=${t} nutChon=${nut} /><//></div>`;
    return html`<div class="rong"><header class="tren"><${Bien} /><${Ngay} k=${s.day} /></header>
      <main><section class="xem" aria-label=${'Kệ đồ lúc ' + gio(slot)}><div class="bang">${gioTo}<div class="tren-bang">${c ? html`<h3>${c.ten}</h3><${Ta} r=${c} du />` : html`<p class="noi">${loi}</p>${mu}`}</div>${nut && giu == null && html`<p class="hoi">${nut}<span>hoặc kéo đường giờ tới lúc bạn ghé</span></p>`}</div>${ke}
        <div class="thang" aria-hidden="true"><i style=${{ background: `linear-gradient(to top, ${Array.from({ length: 12 }, (_, i) => mau(i / 11)).join(',')})` }}></i><span>Vừa lên kệ</span><span>Nhiều cỡ</span><span>Cỡ lẻ</span></div></section>
        <section class="bieu" ...${keo} aria-label="Món nào lên kệ lúc nào">${bang}${tr}<p class="kin" aria-hidden="true"><i></i>giờ đã kín</p><p class="nhac">Thử xong mới trả tiền.</p><i class="vach-gio" data-doan=${doan && giu == null ? '' : undefined} style=${{ '--t': tile(t) }}></i></section></main>
      <aside><${Phieu} s=${s} slot=${slot} t=${t} chan=${html`<${Chan} />`} /></aside></div>`;
  }
  function App() {
    const s = ch.useCuaHang(), [hep, set] = useState(() => !matchMedia('(min-width: 900px)').matches);
    useEffect(() => { const q = matchMedia('(min-width: 900px)'), f = () => set(!q.matches); q.addEventListener('change', f); return () => q.removeEventListener('change', f); }, []);
    return s.step === 'done' && s.order ? html`<${Xong} o=${s.order} />` : html`<${Chinh} key=${hep ? 'h' : 'r'} s=${s} hep=${hep} />`;
  }
  render(html`<${App} />`, document.getElementById('app'));
})();
