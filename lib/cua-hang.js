/* Lõi chung của hai trang bán hàng mẫu (clothing/, vegetables/): ngày nhận, tồn kho giả lập, khung giờ,
   kiểm tra đơn, đặt / sửa / huỷ. Không gửi gì ra ngoài: đơn chỉ nằm trong localStorage của máy khách.
   Dùng: const ch = taoCuaHang(cauHinh). Xem cauHinh trong clothing/app.js và vegetables/app.js.

   Tham số URL để thử: ?fresh (bỏ đơn đã lưu) · ?now=2026-12-31T15:00 (giả giờ) ·
   ?fail=stock (lỗi đếm kho lần đầu) · ?fail=send (lỗi gửi đơn) */
window.taoCuaHang = function (cf) {
  const q = new URLSearchParams(location.search);
  const lech = q.get('now') ? new Date(q.get('now')) - Date.now() : 0;
  const now = () => new Date(Date.now() + lech);
  const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const NGAN = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];
  const mon = Object.fromEntries(cf.items.map((i) => [i.id, i]));

  /* ---- chữ ---- */
  const tien = (n) => n.toLocaleString('vi-VN') + 'đ';
  const gio = (m) => Math.floor(m / 60) + ':' + String(Math.round(m) % 60).padStart(2, '0');
  const noi = (a, tu = 'và') => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' ' + tu + ' ' + a[a.length - 1]);
  const hoa = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const thuong = (s) => s.charAt(0).toLowerCase() + s.slice(1);

  /* ---- ngày ---- */
  const cong = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  const khoa = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const doc = (k) => new Date(k + 'T00:00:00');
  const cach = (d) => Math.round((d - cong(now(), 0)) / 864e5);
  const phut = (d) => d.getHours() * 60 + d.getMinutes();
  function ngay(k) {
    const d = doc(k);
    return { key: k, ahead: cach(d), dow: d.getDay(), so: d.getDate(), thang: d.getMonth() + 1, ten: THU[d.getDay()], ngan: NGAN[d.getDay()] };
  }
  /* 6 ngày bán sắp tới; quá giờ chốt thì bỏ ngày mai */
  function cacNgay() {
    const t = now(), o = [];
    for (let n = phut(t) < cf.cutoff ? 1 : 2; o.length < 6; n++) {
      const d = cong(t, n);
      if (!cf.closed.includes(d.getDay())) o.push(ngay(khoa(d)));
    }
    return o;
  }
  const hanSua = (k) => {
    const d = cong(doc(k), -1), c = cach(d);
    return gio(cf.cutoff) + ' ' + (c === 0 ? 'hôm nay' : thuong(THU[d.getDay()]));
  };
  function moCua() {
    const t = now(), nghi = (n) => cf.closed.includes(cong(t, n).getDay());
    if (!nghi(0) && phut(t) >= cf.open && phut(t) < cf.close) return { mo: true, luc: gio(cf.close) };
    let n = !nghi(0) && phut(t) < cf.open ? 0 : 1;
    while (nghi(n)) n++;
    return { mo: false, luc: gio(cf.open) + ' ' + (['hôm nay', 'ngày mai'][n] || thuong(THU[cong(t, n).getDay()])) };
  }

  /* ---- số giả ngẫu nhiên nhưng cố định theo chuỗi, để tồn kho không nhảy mỗi lần mở trang ---- */
  function bam(s) {
    let h = 2166136261;
    for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  /* ---- tồn kho và khung giờ ---- */
  const KHUNG = [];
  for (let m = cf.open; m < cf.close; m += 30) KHUNG.push(m);
  let demDuoc = true;
  const vuaDay = new Set();
  function con(id, k) {
    const it = mon[id], d = ngay(k);
    if (!it.days.includes(d.dow)) return 0;
    if (!demDuoc) return it.tray;
    const r = bam(id + k), gan = Math.max(0, 1 - d.ahead / 5);
    if (it.notice) return it.tray - (r < 0.3 ? 1 : 0);
    if (r < 0.04 + gan * 0.08 && k !== cacNgay()[0].key) return 0;
    return Math.max(1, Math.round(it.tray * (1 - gan * 0.62 * r - 0.1 * r)));
  }
  const day = (k, m) => vuaDay.has(k + m) || bam('gio' + k + m) < (ngay(k).dow % 6 === 0 ? 0.22 : 0.1);
  /* mỗi ngày có một khung giờ "vừa có người giữ mất" đúng lúc bấm đặt */
  function khungTranh(k) {
    if (KHUNG.some((m) => vuaDay.has(k + m))) return null;
    const a = KHUNG.filter((m) => !day(k, m) && m >= cf.race[0] && m <= cf.race[1]);
    return a[Math.floor(bam('tranh' + k) * 3)];
  }

  /* ---- đơn có gì chưa ổn ---- */
  function vuong(id, n, k, slot) {
    const it = mon[id], d = ngay(k), c = con(id, k);
    if (it.notice && d.ahead < it.notice) return { id, code: 'notice', text: cf.chu.notice(it) };
    if (!it.days.includes(d.dow)) return { id, code: 'day', text: cf.chu.day(it, noi(it.days.map((x) => thuong(THU[x])))) };
    if (c === 0) return { id, code: 'gone', text: it.ten + ' đã hết cho ' + thuong(d.ten) + '.' };
    if (n > c) return { id, code: 'few', left: c, text: d.ten + ' chỉ còn ' + c + ' ' + it.dv + ' ' + thuong(it.ten) + '.' };
    if (slot != null && slot < it.out[0]) return { id, code: 'early', text: cf.chu.early(it, gio(it.out[0])) };
    return null;
  }
  const cacVuong = (gioHang, k, slot) => Object.entries(gioHang).map(([id, n]) => vuong(id, n, k, slot)).filter(Boolean);

  /* ngày + giờ gần nhất mà cả giỏ đều ổn */
  function choNao(gioHang, tuNgay, slot) {
    const D = cacNgay(), i = Math.max(0, D.findIndex((d) => d.key === tuNgay));
    const som = Math.max(cf.open, ...Object.keys(gioHang).map((id) => mon[id].out[0]));
    for (const d of tuNgay ? [...D.slice(i), ...D.slice(0, i)] : D) {
      if (cacVuong(gioHang, d.key, null).length) continue;
      const K = KHUNG.filter((m) => m >= som && !day(d.key, m));
      if (K.length) return { day: d.key, slot: K.find((m) => m >= (slot ?? 0)) ?? K[0] };
    }
    return null;
  }
  /* ngày gần nhất có món này, kèm các ngày đã hết trước đó */
  function lanToi(id) {
    const it = mon[id], het = [];
    for (const d of cacNgay()) {
      if (!it.days.includes(d.dow) || d.ahead < (it.notice || 0)) continue;
      if (con(id, d.key)) return { day: d, het };
      het.push(d.ten);
    }
    return null;
  }
  /* các nút gỡ cho một món bị vướng */
  function cachGo(v, s) {
    const it = mon[v.id], o = [];
    if (v.code === 'few') o.push({ label: 'Lấy ' + v.left + ' ' + it.dv, run: () => act.set(v.id, v.left) });
    else {
      const c = choNao({ [v.id]: s.basket[v.id] || 1 }, v.code === 'early' ? s.day : null, s.slot);
      if (c) {
        const giuGio = v.code !== 'early' && !(s.slot != null && s.slot < it.out[0]);
        o.push({ label: 'Dời sang ' + (v.code === 'early' ? gio(c.slot) : thuong(ngay(c.day).ten)), run: () => act.when(c.day, giuGio ? s.slot : c.slot) });
      }
    }
    o.push({ label: 'Bỏ món này', run: () => act.set(v.id, 0) });
    return o;
  }

  const tong = (b) => Object.entries(b).reduce((t, [id, n]) => ({ n: t.n + n, tien: t.tien + n * mon[id].gia }), { n: 0, tien: 0 });
  const dong = (b) => cf.items.filter((i) => b[i.id]).map((i) => ({ ...i, n: b[i.id], sum: i.gia * b[i.id] }));

  /* ---- trạng thái ---- */
  const TOI_DA = 12;
  const trong = () => ({ basket: {}, sizes: {}, day: cacNgay()[0].key, slot: null, name: 'Khách Mẫu', phone: '0900 000 000', step: 'pick', status: 'idle', errors: {}, order: null, editing: null, was: null, stock: 'loading' });
  let luu = null;
  if (!q.has('fresh')) try { luu = JSON.parse(localStorage.getItem(cf.key)); } catch {}
  let s = { ...trong(), ...luu, status: 'idle', stock: 'loading', errors: {} };
  s.basket = Object.fromEntries(Object.entries(s.basket).filter(([id]) => mon[id]));
  if (s.order && (Object.keys(s.order.basket).some((id) => !mon[id]) || ngay(s.order.day).ahead < 0)) s = { ...s, order: null, step: 'pick' };
  if (!cacNgay().some((d) => d.key === s.day)) s = { ...s, day: cacNgay()[0].key, slot: null };
  const nghe = new Set();
  function dat(x) {
    s = { ...s, ...x };
    try { localStorage.setItem(cf.key, JSON.stringify(s)); } catch {}
    nghe.forEach((f) => f(s));
  }
  const boLoi = (...k) => Object.fromEntries(Object.entries(s.errors).filter(([x]) => !k.includes(x) && x !== 'send'));
  const phanDon = ({ basket, sizes, day, slot, name, phone }) => ({ basket, sizes, day, slot, name, phone });
  let lanHong = 0;

  const act = {
    set(id, n) {
      n = Math.max(0, Math.min(TOI_DA, n | 0));
      const basket = { ...s.basket }, sizes = { ...s.sizes };
      if (n) basket[id] = n; else delete basket[id];
      const cu = sizes[id] || [], coCo = mon[id].co;
      if (n && coCo) sizes[id] = Array.from({ length: n }, (_, i) => cu[i] || cu[cu.length - 1] || coCo[1] || coCo[0]);
      else delete sizes[id];
      dat({ basket, sizes, errors: boLoi('basket') });
    },
    add: (id, n = 1) => act.set(id, (s.basket[id] || 0) + n),
    size(id, i, c) { const a = [...(s.sizes[id] || [])]; a[i] = c; dat({ sizes: { ...s.sizes, [id]: a } }); },
    when(k, m) { if (m != null && day(k, m)) m = null; dat({ day: k, slot: m, errors: boLoi('slot') }); },
    day: (k) => act.when(k, s.slot),
    slot: (m) => act.when(s.day, m),
    step: (step) => dat({ step }),
    field: (k, v) => dat({ [k]: v, errors: boLoi(k) }),
    check() {
      const e = {};
      if (!tong(s.basket).n) e.basket = 'Chưa chọn món nào.';
      if (s.slot == null) e.slot = cf.chu.thieuGio;
      if (!s.name.trim()) e.name = 'Cho tiệm xin tên để gọi.';
      const p = s.phone.replace(/\D/g, '');
      if (!p) e.phone = 'Cho tiệm xin số để báo khi có trục trặc.';
      else if (p.length < 9) e.phone = 'Số này có vẻ bị thiếu.';
      return e;
    },
    async place() {
      if (s.status === 'sending') return false;
      const e = act.check();
      if (Object.keys(e).length || cacVuong(s.basket, s.day, s.slot).length) { dat({ errors: e }); return false; }
      dat({ status: 'sending', errors: {} });
      await new Promise((r) => setTimeout(r, 1100));
      if (navigator.onLine === false || q.get('fail') === 'send') {
        dat({ status: 'idle', errors: { send: 'Đơn chưa tới được tiệm. Đơn vẫn còn đây, bạn thử lại nhé.' } });
        return false;
      }
      if (!s.editing && s.slot === khungTranh(s.day)) {
        const cu = s.slot;
        vuaDay.add(s.day + cu);
        const moi = KHUNG.find((m) => m > cu && !day(s.day, m));
        dat({ status: 'idle', slot: moi ?? null, errors: { slot: gio(cu) + ' vừa có người giữ mất. ' + (moi ? 'Mình đã chuyển bạn sang ' + gio(moi) + '.' : 'Bạn chọn giờ khác nhé.') } });
        return false;
      }
      const no = s.editing || 521 + Math.floor(bam(s.name + s.day + Date.now()) * 400);
      dat({ status: 'idle', step: 'done', editing: null, was: null, order: { ...phanDon(s), no, name: s.name.trim() } });
      return true;
    },
    change() { if (s.order) dat({ ...phanDon(s.order), editing: s.order.no, was: s.order, order: null, step: 'pick', errors: {} }); },
    keep() { if (s.was) dat({ ...phanDon(s.was), order: s.was, was: null, editing: null, step: 'done', errors: {} }); },
    cancel() { dat({ order: { ...s.order, cancelled: true } }); },
    uncancel() { dat({ order: { ...s.order, cancelled: false } }); },
    again() { dat({ ...trong(), name: s.name, phone: s.phone, stock: s.stock }); },
    clear() { dat({ basket: {}, sizes: {}, slot: null, errors: {} }); },
    loadStock() {
      dat({ stock: 'loading' });
      const hong = q.get('fail') === 'stock' && !lanHong++;
      setTimeout(() => { demDuoc = !hong; dat({ stock: hong ? 'failed' : 'ready' }); }, 450);
    },
  };
  act.loadStock();

  const { useState, useLayoutEffect } = window.htmPreact;
  function useCuaHang() {
    const [v, set] = useState(s);
    useLayoutEffect(() => { set(s); nghe.add(set); return () => nghe.delete(set); }, []);
    return v;
  }
  return { cf, mon, THU, NGAN, KHUNG, tien, gio, noi, hoa, thuong, ngay, cacNgay, hanSua, moCua, now, bam, con, day, vuong, cacVuong, choNao, lanToi, cachGo, tong, dong, act, useCuaHang };
};
