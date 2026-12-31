/* Fieldcrate: khay rau củ. Mỗi trái trong khay là một món thật trong kho; bấm vào là nó bay sang thùng. */
(() => {
  const { html, render, useState, useEffect, useLayoutEffect, useRef } = window.htmPreact;
  const NHOM = [['trai', 'Trái'], ['cu', 'Củ & lá'], ['dat', 'Đặt vườn']];
  const ch = taoCuaHang({
    key: 'fieldcrate-1', open: 360, close: 780, closed: [1], cutoff: 960, race: [420, 540], items: window.HANG,
    chu: {
      thieuGio: 'Chọn giờ ghé lấy.',
      notice: (it) => it.ten + ' phải đặt vườn trước 2 ngày.',
      day: (it, d) => it.ten + ' chỉ có ' + d + '.',
      early: (it, g) => it.ten + ' ' + g + ' mới về tới sạp.',
    },
  });
  const { act, mon, tien, gio, noi, thuong, ngay, bam, con } = ch;
  const so = (n) => n.toLocaleString('vi-VN');
  const GIAM = matchMedia('(prefers-reduced-motion: reduce)');
  const ngauNhien = (s) => bam('sap' + s);

  /* ---- hình ---- */
  const anhThu = (it, i) => i % it.anh.length;
  const cao = (it, i) => { const [w, h] = it.anh[anhThu(it, i)], m = Math.max(w, h); return { w: (it.cm * w) / m, h: (it.cm * h) / m }; };
  const url = (it, i) => 'url(img/' + it.id + '-' + (anhThu(it, i) + 1) + '.webp)';
  const oTo = (it) => { const a = it.anh.map((_, i) => cao(it, i)); return { w: Math.max(...a.map((x) => x.w)), h: Math.max(...a.map((x) => x.h)) }; };
  const xoay = (it, i) => ((ngauNhien(it.id + 'x' + i) - 0.5) * (oTo(it).w / oTo(it).h > 2.4 ? 5 : 22)).toFixed(1) + 'deg';
  function khay(it, hep) {
    const o = oTo(it), cot = it.cot, hang = Math.ceil(it.tray / cot);
    return {
      w: cot * (o.w + 1.1) + 2, h: hep ? hang * (o.h + 1) + 1 : 36,
      cho: Array.from({ length: it.tray }, (_, i) => ({
        i, x: ((i % cot) + 0.5 + (ngauNhien(it.id + 'a' + i) - 0.5) * 0.05) / cot,
        y: (Math.floor(i / cot) + 0.5 + (ngauNhien(it.id + 'b' + i) - 0.5) * 0.06) / hang,
      })),
    };
  }
  /* những chỗ trong khay còn hàng của ngày đó */
  function conCho(it, k) {
    return Array.from({ length: it.tray }, (_, i) => i).sort((a, b) => ngauNhien(it.id + k + a) - ngauNhien(it.id + k + b)).slice(0, con(it.id, k)).sort((a, b) => a - b);
  }
  /* xếp giỏ vào thùng w×h: lớn nằm dưới đáy, thử nhỏ dần tới khi vừa */
  function xep(gioHang, w, h, toiDa) {
    const a = Object.entries(gioHang).flatMap(([id, n]) => Array.from({ length: n }, (_, i) => ({ id, i, key: id + '-' + i, ...cao(mon[id], i) }))).sort((x, y) => y.h - x.h || y.w - x.w);
    for (let k = toiDa; k > 0.4; k *= 0.96) {
      const H = [];
      let vua = true;
      for (const v of a) {
        const rong = v.w * k * 1.04;
        if (rong > w) { vua = false; break; }
        let r = H.find((x) => x.w + rong <= w);
        if (!r) H.push((r = { w: 0, h: 0, ds: [] }));
        r.ds.push({ ...v, x: r.w + rong / 2 }); r.w += rong; r.h = Math.max(r.h, v.h * k * 1.04);
      }
      const cong = H.reduce((t, r) => t + r.h, 0);
      if (!vua || cong > h) continue;
      let y = (h - cong) / 2;
      return H.flatMap((r) => { const giua = y + r.h / 2; y += r.h; return r.ds.map((v) => ({ ...v, px: v.w * k, x: v.x + (w - r.w) / 2, y: giua })); });
    }
    return [];
  }
  /* bay một món từ khung `tu` về đúng chỗ của `el` */
  function bay(el, tu, xong) {
    if (!el || !tu || GIAM.matches) return;
    const den = el.getBoundingClientRect(), g = el.cloneNode(true), dx = tu.left + tu.width / 2 - den.left - den.width / 2, dy = tu.top + tu.height / 2 - den.top - den.height / 2;
    const t = Math.min(4, Math.max(0.2, tu.width / den.width)), xa = Math.hypot(dx, dy), goc = el.style.getPropertyValue('--xoay') || '0deg';
    g.removeAttribute('data-khay'); g.removeAttribute('data-thung');
    Object.assign(g.style, { position: 'fixed', left: den.left + den.width / 2 + 'px', top: den.top + den.height / 2 + 'px', width: el.offsetWidth + 'px', height: el.offsetHeight + 'px', zIndex: 50, pointerEvents: 'none', animation: 'none', transition: 'none' });
    document.body.append(g);
    el.style.visibility = 'hidden';
    const o = (p, len, to) => `translate(-50%,-50%) translate(${dx * (1 - p)}px,${dy * (1 - p) - len}px) rotate(${goc}) scale(${(t + (1 - t) * p) * to})`;
    g.animate([{ transform: o(0, 0, 1), easing: 'cubic-bezier(.3,0,.6,1)' }, { transform: o(0.45, Math.min(80, 24 + xa * 0.08), 1.15), offset: 0.45, easing: 'cubic-bezier(.4,0,.85,.6)' }, { transform: o(1, 0, 1) }], Math.min(600, 300 + xa * 0.28))
      .onfinish = () => { g.remove(); el.style.visibility = ''; xong && xong(); };
  }

  const Mon = ({ it, i, lop = 'mon', style, ...p }) => html`<span class=${lop} style=${{ '--anh': url(it, i), '--xoay': xoay(it, i), ...style }} ...${p}></span>`;

  function DaXep({ basket, w, h, toiDa, toi, onPick, bong }) {
    const ref = useRef(), truoc = useRef(null), ds = xep(basket, w, h, toiDa);
    useLayoutEffect(() => {
      const cu = truoc.current;
      truoc.current = new Set(ds.map((v) => v.key));
      if (!toi || !toi.current.length || !ref.current.offsetParent) return;
      for (const v of ds) {
        if (cu && cu.has(v.key)) continue;
        const hop = ref.current.closest('.thung, .liec');
        bay(ref.current.querySelector(`[data-thung="${v.key}"]`), toi.current.shift(), () => hop.animate([{ transform: 'none' }, { transform: 'translateY(3px)' }, { transform: 'none' }], 150));
      }
      toi.current = [];
    });
    return html`<div class="da-xep" ref=${ref} style=${{ width: w + 'px', height: h + 'px' }}>
      ${ds.map((v) => html`<${Mon} key=${v.key} it=${mon[v.id]} i=${v.i} lop=${bong ? 'bong' : 'mon' + (onPick ? '' : ' im')} data-thung=${v.key}
        title=${onPick ? 'Trả ' + thuong(mon[v.id].ten) + ' về khay' : undefined} onClick=${onPick && ((e) => onPick(v.id, e.currentTarget))}
        style=${{ left: v.x + 'px', top: v.y + 'px', width: v.px + 'px', height: (v.px * v.h) / v.w + 'px' }} />`)}
    </div>`;
  }

  function Day({ w, h }) {
    const x = w * 0.2, y = h * (w > h ? 0.17 : 0.13);
    const d = (p, k) => html`<g key=${k}><path d=${p} class="day-bong" /><path d=${p} class="day-soi" /><path d=${p} class="day-van" /></g>`;
    return html`<svg class="day-buoc" viewBox=${`0 0 ${w} ${h}`} width=${w} height=${h} aria-hidden="true">
      <g class="day-doc">${d(`M${x} -3V${h + 3}`)}</g><g class="day-ngang">${d(`M-3 ${y}H${w + 3}`)}</g>
      <g transform=${`translate(${x} ${y})`}><g class="no">${['M0 0C-20 -32 -64 -36 -60 -10C-56 10 -22 7 0 0', 'M0 0C18 -30 60 -40 62 -14C63 8 26 9 0 0', 'M0 0C-8 16 -26 26 -30 46', 'M0 0C10 14 18 30 40 38'].map(d)}<circle r="6" class="nut" /></g></g>
    </svg>`;
  }
  const Thung = ({ dong, buoc, w, h, children }) => html`<div class=${'thung' + (dong ? ' dong' : '')} style=${{ width: w + 'px', height: h + 'px' }}>
    <div class="day-thung">${children}</div><i class="nap nap-t"></i><i class="nap nap-p"></i><i class="nap nap-tr"></i><i class="nap nap-d"></i>${buoc && html`<${Day} w=${w} h=${h} />`}</div>`;

  /* ---- phiếu đặt dưới thùng ---- */
  function Gio({ s }) {
    const sai = s.errors.slot && s.slot == null;
    return html`<fieldset class=${'gio' + (sai ? ' sai' : '')}><legend>${ngay(s.day).ten}, ghé lúc</legend>
      ${ch.KHUNG.map((m) => { const d = ch.day(s.day, m); return html`<label key=${m} class=${d ? 'day' : ''} title=${d ? 'Đã kín' : undefined}><input type="radio" name="gio" checked=${s.slot === m} disabled=${d} onChange=${() => act.slot(m)} aria-label=${gio(m) + (d ? ', đã kín' : '')} /><span>${gio(m)}</span></label>`; })}
      ${s.errors.slot && html`<p class="loi" role="alert">${s.errors.slot}</p>`}</fieldset>`;
  }
  const O = ({ s, k, nhan, ...p }) => html`<label class=${'o' + (s.errors[k] ? ' sai' : '')}><span>${nhan}</span><input name=${k} value=${s[k]} aria-invalid=${!!s.errors[k]} onInput=${(e) => act.field(k, e.currentTarget.value)} ...${p} />
    ${s.errors[k] && html`<small class="loi" role="alert">${s.errors[k]}</small>`}</label>`;

  function Phieu({ s, tra, gui }) {
    const V = ch.cacVuong(s.basket, s.day, s.slot), T = ch.tong(s.basket), ban = s.status === 'sending';
    const chung = V.length > 1 && ch.choNao(s.basket, s.day, s.slot);
    return html`<form class="phieu" noValidate onSubmit=${(e) => { e.preventDefault(); gui(e.currentTarget); }}>
      ${s.editing && html`<p class="dang-sua">Đang sửa đơn ${s.editing}. <button type="button" class="go" onClick=${act.keep}>Giữ như cũ</button></p>`}
      ${chung && html`<p class="chung" role="alert">Dời một lần là ổn cả ${V.length} món. <button type="button" class="go" onClick=${() => act.when(chung.day, chung.slot)}>Dời sang ${chung.day !== s.day ? thuong(ngay(chung.day).ten) + ', ' : ''}${gio(chung.slot)}</button></p>`}
      <ul class="ds">${ch.dong(s.basket).map((it) => {
        const v = V.find((x) => x.id === it.id);
        return html`<li key=${it.id}><b>${it.n}</b><span>${it.ten}</span><span class="tien">${so(it.sum)}</span><button type="button" onClick=${() => tra(it.id)} aria-label=${'Trả lại một ' + it.dv + ' ' + thuong(it.ten)}>−</button>
          ${v && html`<p role="alert">${v.text} ${ch.cachGo(v, s).map((g) => html`<button type="button" class="go" key=${g.label} onClick=${g.run}>${g.label}</button>`)}</p>`}</li>`;
      })}</ul>
      <p class="tong" aria-live="polite"><span>Trả tiền tại sạp</span><b>${tien(T.tien)}</b></p>
      <${Gio} s=${s} />
      <div class="ai"><${O} s=${s} k="name" nhan="Tên" autocomplete="name" disabled=${ban} /><${O} s=${s} k="phone" nhan="Điện thoại" type="tel" autocomplete="tel" disabled=${ban} /></div>
      ${s.errors.send && html`<p class="loi" role="alert">${s.errors.send}</p>`}
      <button class="dat" disabled=${ban || !T.n}>${ban ? 'Đang đóng thùng' : s.editing ? 'Lưu thay đổi' : 'Đặt thùng này'}</button>
      <p class="han">Sửa được tới ${ch.hanSua(s.day)}. Trang mẫu, không có đơn nào được gửi đi.</p>
      <button type="button" class="go bo-het" onClick=${act.clear}>Đổ hết ra, chọn lại</button>
    </form>`;
  }

  /* ---- khay ---- */
  function Khay({ it, s, hep, lay, layMon, traMon }) {
    const d = ngay(s.day), k = khay(it, hep), n = s.basket[it.id] || 0, ban = it.days.includes(d.dow), som = it.notice && d.ahead < it.notice;
    const st = { '--w': k.w.toFixed(1), '--h': k.h.toFixed(1), '--mau': it.mau }, o = (p, lop, them) => { const c = cao(it, p.i); return html`<${Mon} key=${p.i} it=${it} i=${p.i} lop=${lop} ...${them}
      style=${{ left: p.x * 100 + '%', top: p.y * 100 + '%', width: `calc(var(--k) * ${c.w.toFixed(2)})`, height: `calc(var(--k) * ${c.h.toFixed(2)})`, '--tre': p.i * 20 + 'ms' }} />`; };
    const chuThich = html`${it.about} ${it.size}, trồng ở ${it.vung}. ${it.keeps}.`;
    const nhan = (c) => html`<div class="nhan"><h2>${it.ten}</h2><span class="gia">${so(it.gia)}</span>${c}</div>`;
    if (!ban || som) {
      const toi = ch.lanToi(it.id), coHang = Object.keys(s.basket).length > 0;
      return html`<article id=${'khay-' + it.id} class=${'khay ' + (som && ban ? 'sap' : 'nghi')} style=${st}>
        <div class="long"><div class="mat">${som && ban && k.cho.map((p) => o(p, 'mon im'))}</div></div>
        ${nhan(toi && html`<button class="xem" onClick=${() => act.day(toi.day.key)}>${coHang ? 'Dời thùng sang ' : 'Xem '}${thuong(toi.day.ten)}</button>`)}
        <p class="ta"><b>${ban ? 'Phải đặt vườn trước 2 ngày. ' : 'Chỉ có ' + noi(it.days.map((x) => thuong(ch.THU[x]))) + (toi && toi.het.length ? ', đã hết ' + noi(toi.het.map(thuong)) : '') + '. '}</b>${chuThich}</p></article>`;
    }
    const xong = s.stock !== 'loading', cho = xong ? conCho(it, s.day) : [], conLai = cho.length - n;
    return html`<article id=${'khay-' + it.id} class=${'khay' + (xong ? '' : ' cho')} style=${st}>
      <div class="long"><div class="mat">${xong && k.cho.map((p) => (cho.includes(p.i) && !lay.includes(p.i) ? o(p, 'mon', { 'data-khay': it.id + '-' + p.i, onClick: (e) => layMon(it.id, p.i, e.currentTarget) }) : o(p, 'bong')))}</div></div>
      ${nhan(html`<span class=${'dem' + (n ? '' : ' khong')} role="group" aria-label=${it.ten}><button onClick=${() => traMon(it.id)} aria-label=${'Trả lại một ' + it.dv + ' ' + thuong(it.ten)}>−</button><output aria-label=${n + ' trong thùng'}>${n}</output><button onClick=${() => layMon(it.id)} disabled=${conLai <= 0 || n >= 12} aria-label=${'Lấy một ' + it.dv + ' ' + thuong(it.ten)}>+</button></span>`)}
      <p class="ta">${xong && !cho.length ? html`<b>${d.ten} đã hết. </b>` : xong && conLai <= 0 && n ? html`<b>Bạn đang giữ những ${it.dv} cuối cùng. </b>` : it.out[0] > ch.cf.open ? html`<b>Về sạp lúc ${gio(it.out[0])}. </b>` : null}${chuThich}</p></article>`;
  }

  /* ---- đã đặt xong ---- */
  function Xong({ o, rong }) {
    const h1 = useRef(), D = ch.dong(o.basket), d = ngay(o.day), dai = D.length > 5;
    const w = Math.min(o.cancelled ? 460 : 680, rong - (o.cancelled ? 120 : 48)), hep = rong < 700 && !o.cancelled, h = Math.round(w * (hep ? 1.32 : 0.68)) + (hep && !dai ? Math.max(0, D.length - 2) * 40 : 0);
    useEffect(() => { scrollTo(0, 0); h1.current && h1.current.focus({ preventScroll: true }); }, [o.cancelled]);
    return html`<main class=${'xong' + (o.cancelled ? ' huy' : '')}>
      <div class="kien"><${Thung} w=${w} h=${h} dong=${!o.cancelled} buoc=${!o.cancelled}>${o.cancelled && html`<${DaXep} basket=${o.basket} w=${w - 24} h=${h - 28} toiDa=${8} bong />`}<//>
        ${!o.cancelled && html`<div class=${'the' + (dai ? ' dai' : '')}><h1 ref=${h1} tabindex="-1"><span>Đọc số này ở sạp</span> ${o.no}</h1><p class="cho-ai"><b>${o.name}</b>${d.ten} ${d.so}/${d.thang}, ${gio(o.slot)}</p>
          <ul>${D.map((i) => html`<li key=${i.id}>${i.n} ${i.dv} ${thuong(i.ten)}</li>`)}</ul><p class="tra">Trả ${tien(ch.tong(o.basket).tien)}</p></div>`}</div>
      ${o.cancelled && html`<h1 ref=${h1} tabindex="-1" class="da-huy">Đã huỷ đơn ${o.no}, mọi thứ đã về lại khay.</h1>`}
      <p class="sau">${o.cancelled ? html`<button onClick=${act.uncancel}>Bỏ lại vào thùng</button>` : html`Tới ${ch.hanSua(o.day)} bạn vẫn có thể <button onClick=${act.change}>mở thùng ra sửa</button> hoặc <button onClick=${act.cancel}>huỷ đơn</button>.`} <button class="nua" onClick=${act.again}>Đặt thùng khác</button></p>
    </main>`;
  }

  function App() {
    const s = ch.useCuaHang(), [rong, setRong] = useState(innerWidth), [mo, setMo] = useState(false), hep = rong < 1000;
    const toi = useRef([]), ve = useRef(null), ben = useRef(), giu = useRef({});
    useEffect(() => { const f = () => setRong(innerWidth); addEventListener('resize', f); return () => removeEventListener('resize', f); }, []);
    /* nhớ đúng trái nào trong khay đã được lấy, để trả về đúng chỗ */
    for (const it of window.HANG) {
      const c = conCho(it, s.day), n = s.basket[it.id] || 0, a = (giu.current[it.id] || []).filter((x) => c.includes(x)).slice(0, n);
      for (const x of [...c].reverse()) if (a.length < n && !a.includes(x)) a.push(x);
      giu.current[it.id] = a;
    }
    const khung = (e) => e && e.getBoundingClientRect();
    const layMon = (id, i, el) => {
      if ((s.basket[id] || 0) >= 12) return;
      const c = i ?? conCho(mon[id], s.day).filter((x) => !giu.current[id].includes(x)).pop();
      if (c == null) return;
      toi.current = [khung(el || document.querySelector(`[data-khay="${id}-${c}"]`))];
      giu.current[id].push(c);
      act.add(id);
    };
    const traMon = (id, el) => {
      const a = [...document.querySelectorAll(`[data-thung^="${id}-"]`)].filter((e) => e.offsetParent && /^\d+$/.test(e.dataset.thung.slice(id.length + 1)));
      ve.current = { cho: id + '-' + giu.current[id].at(-1), tu: khung(el || a.at(-1)) };
      act.add(id, -1);
    };
    useLayoutEffect(() => { const v = ve.current; ve.current = null; if (v && v.tu && !(hep && mo)) bay(document.querySelector(`[data-khay="${v.cho}"]`), v.tu); }, [s.basket]);
    useEffect(() => { if (s.editing) setMo(true); }, [s.editing]);
    useEffect(() => { document.documentElement.classList.toggle('giu', hep && mo && s.step !== 'done'); const f = (e) => e.key === 'Escape' && setMo(false); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [mo, hep, s.step]);
    const T = ch.tong(s.basket), V = ch.cacVuong(s.basket, s.day, s.slot).length, d = ngay(s.day), m = ch.moCua();
    const gui = async (f) => {
      const p = act.place();
      if (Object.keys(act.check()).length === 0 && !V) (hep ? ben.current : ben.current.querySelector('.trong')).scrollTo({ top: 0, behavior: GIAM.matches ? 'auto' : 'smooth' });
      if (await p) return setMo(false);
      requestAnimationFrame(() => { const e = f.querySelector('.ds .go, .gio.sai input:not(:disabled), [aria-invalid=true]'); e && e.focus(); });
    };
    if (s.step === 'done' && s.order) return html`<${Xong} o=${s.order} rong=${rong} />`;
    /* món không bán hôm đó xuống cuối; bản hẹp thì gom theo nhóm */
    const nghi = (i) => !i.days.includes(d.dow), DS = hep ? NHOM.flatMap(([g]) => window.HANG.filter((i) => i.group === g).sort((a, b) => nghi(a) - nghi(b))) : [...window.HANG].sort((a, b) => nghi(a) - nghi(b));
    return html`<div class="sap-hang">
      <div class="ban" inert=${hep && mo}>
        <header><h1>Fieldcrate</h1>
          <fieldset class="ngay"><legend class="an">Ngày lấy hàng</legend>${ch.cacNgay().map((x) => html`<label key=${x.key}><input type="radio" name="ngay" checked=${x.key === s.day} onChange=${() => act.day(x.key)} /><span><b>${x.ten}</b> ${x.so}</span></label>`)}</fieldset>
          <p>Thứ Ba đến Chủ nhật, 6:00 đến 13:00<br /><b>${m.mo ? 'Đang mở, tới ' + m.luc : 'Đang nghỉ, mở lại ' + m.luc}</b></p></header>
        ${s.stock === 'failed' && html`<p class="hong" role="alert">Chưa đếm được khay nên đang vẽ đầy hết. <button onClick=${act.loadStock}>Đếm lại</button></p>`}
        ${hep && html`<nav class="nhom" aria-label="Nhóm hàng">${NHOM.map(([g, t]) => html`<button key=${g} onClick=${() => document.getElementById('khay-' + DS.find((i) => i.group === g).id).scrollIntoView({ behavior: GIAM.matches ? 'auto' : 'smooth' })}>${t}</button>`)}</nav>`}
        <p class="bep">Rau chỉ rửa sơ cho sạch đất, bạn nhớ rửa lại trước khi nấu.</p>
        <main class="cac-khay" aria-busy=${s.stock === 'loading'}>${DS.map((it) => html`<${Khay} key=${it.id} it=${it} s=${s} hep=${hep} lay=${giu.current[it.id]} layMon=${layMon} traMon=${traMon} />`)}</main>
        <footer>Fieldcrate là cửa hàng hư cấu, trang mẫu của <a href="/">Hailuu Studio</a>. Ảnh: <a href="https://github.com/fruits-360/fruits-360-original-size" rel="noopener">Fruits-360</a>, Mihai Oltean, <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.vi" rel="noopener">CC BY-SA 4.0</a>, đã tách nền và chỉnh sáng.</footer>
      </div>
      <aside ref=${ben} class=${'ben' + (mo ? ' mo' : '')} aria-label="Thùng của bạn">
        <button class=${'liec' + (T.n || mo ? '' : ' rong')} onClick=${() => setMo(!mo)} aria-expanded=${mo} disabled=${!T.n && !mo}>
          ${hep && T.n > 0 && !mo && html`<${DaXep} basket=${s.basket} w=${112} h=${62} toiDa=${5} toi=${toi} />`}
          <span>${T.n ? html`<b>${tien(T.tien)}</b> ${V ? html`<strong>${V} món cần gỡ</strong>` : s.editing ? 'Đang sửa ' + s.editing : T.n + ' món'}` : 'Thùng còn trống'}</span>${(T.n > 0 || mo) && html`<em>${mo ? 'Về lại sạp' : 'Mở thùng'}</em>`}</button>
        <div class="trong"><${Thung} w=${276} h=${200} dong=${s.status === 'sending'}>${T.n ? html`<${DaXep} basket=${s.basket} w=${252} h=${172} toiDa=${7.4} toi=${hep ? null : toi} onPick=${traMon} />` : html`<p class="khong-co">Lấy vài món trong khay bỏ vào đây.</p>`}<//>
          ${T.n > 0 ? html`<${Phieu} s=${s} tra=${traMon} gui=${gui} />` : html`<p class="luat">Đơn cho ${thuong(d.ten)} chốt lúc ${ch.hanSua(d.key)}. Trả tiền tại sạp.</p>`}</div>
      </aside></div>`;
  }
  render(html`<${App} />`, document.getElementById('app'));
})();
