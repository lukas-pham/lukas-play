/* Dựng trang từ window.DU_AN: bộ bài ở đầu trang, dải chữ chạy, mỗi dự án một khối toàn màn hình */
(function () {
  'use strict';
  const EN = document.documentElement.lang === 'en'; // trang /en/ dùng chung tệp này
  const GOC = EN ? '../' : ''; // ảnh nằm ở gốc trang
  const T = EN ? {
    game: 'Game', 'ung-dung': 'App', sapCoLink: 'coming soon', toi: 'Go to ', capNhat: 'Updated ',
    choiNgay: 'Play now', choiBeta: 'Play the beta', moUngDung: 'Open the app', moLaDung: 'Open and use',
    chung: ['Free', 'Nothing to install', 'Works on your phone'],
    sapMo: 'Opening soon', dangChuanBi: 'The online link is on its way', chiTiengViet: ' · in Vietnamese only',
    anh: (ten, may) => ten + ' on a ' + may, mayTinh: 'computer', dienThoai: 'phone', diem: 'Highlights',
    daChep: 'Copied', khongChep: 'Could not copy',
  } : {
    game: 'Game', 'ung-dung': 'Ứng dụng', sapCoLink: 'sắp có link', toi: 'Tới ', capNhat: 'Cập nhật ',
    choiNgay: 'Chơi ngay', choiBeta: 'Chơi bản beta', moUngDung: 'Mở ứng dụng', moLaDung: 'Mở là dùng',
    chung: ['Miễn phí', 'Không cần cài', 'Chạy trên điện thoại'],
    sapMo: 'Sắp mở', dangChuanBi: 'Link chơi online đang được chuẩn bị', chiTiengViet: '',
    anh: (ten, may) => 'Ảnh chụp ' + ten + ' trên ' + may, mayTinh: 'máy tính', dienThoai: 'điện thoại', diem: 'Điểm nổi bật',
    daChep: 'Đã chép', khongChep: 'Không chép được',
  };
  const list = (window.DU_AN || []).map((p) => (EN ? { ...p, ...p.en } : p)).sort((a, b) => !!b.ghim - !!a.ghim || (a.ngay < b.ngay ? 1 : -1));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (id) => document.getElementById(id);

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  const pad = (n) => String(n).padStart(2, '0');
  const fmtDate = (s) => (EN
    ? new Date(s).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
    : s.split('-').reverse().join('/'));
  const host = (u) => { try { return new URL(u).host; } catch (_) { return T.sapCoLink; } };
  /* Ảnh: dùng bản WebP (tools/anh.py tạo từ JPG), có bản nửa cỡ cho màn nhỏ */
  function pic(img, src, sizes) {
    const [path, q] = src.split('?'), v = q ? '?' + q : '';
    const base = GOC + path.replace(/\.jpg$/, ''), half = /-m$/.test(base) ? 375 : 480;
    img.src = base + '.webp' + v;
    img.srcset = base + '-' + half + '.webp' + v + ' ' + half + 'w, ' + base + '.webp' + v + ' ' + half * 2 + 'w';
    img.sizes = sizes;
  }
  const go = (id) => document.getElementById(id).scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });

  /* ---------- Bộ bài ở đầu trang: mỗi lá một dự án, bấm để tới khối của nó ---------- */
  const deck = $('deck');
  const shown = list.slice(0, 5);
  shown.forEach((p, i) => {
    const mid = (shown.length - 1) / 2;
    const b = el('button', 'card');
    b.type = 'button';
    b.style.setProperty('--i', String((i - mid) * Math.min(1, 1.5 / (mid || 1)))); // nhiều lá thì xoè hẹp lại, không đè lên chữ
    b.style.setProperty('--accent', p.mau.accent);
    b.style.zIndex = String(10 - Math.abs(Math.round(i - mid)));
    b.title = T.toi + p.ten;
    const img = el('img');
    pic(img, p.anhDt || p.anh, '230px');
    img.alt = '';
    img.decoding = 'async';
    const cap = el('span', 'card__cap');
    cap.append(el('b', null, pad(i + 1)), el('span', null, p.ten + (p.beta ? ' (beta)' : '')));
    b.append(img, cap);
    b.addEventListener('click', () => go(p.id));
    deck.append(b);
  });

  /* ---------- Dải chữ chạy ---------- */
  const words = [];
  list.forEach((p) => words.push(p.ten, p.loai === 'game' ? T.choiNgay : T.moLaDung));
  words.push(...T.chung);
  const run = $('ticker');
  for (let k = 0; k < 2; k++) // hai lượt nối nhau để chạy vòng liền mạch
    words.forEach((w) => { run.append(el('span', null, w), el('i', null, '✦')); });

  /* ---------- Khối từng dự án ---------- */
  const shows = $('ds');
  list.forEach((p, i) => {
    const s = el('section', 'show ' + (i % 2 ? 'show--r' : 'show--l'));
    s.id = p.id;
    s.style.setProperty('--bg', p.mau.bg);
    s.style.setProperty('--ink', p.mau.ink);
    s.style.setProperty('--accent', p.mau.accent);
    if (p.mau.trenAccent) s.style.setProperty('--on-accent', p.mau.trenAccent);
    s.setAttribute('aria-labelledby', p.id + '-t');
    s.dataset.idx = String(i);

    const num = el('span', 'show__num', pad(i + 1));
    num.setAttribute('aria-hidden', 'true');

    // chữ
    const copy = el('div', 'show__copy');
    const meta = el('p', 'show__meta');
    const t = el('time', null, T.capNhat + fmtDate(p.ngay));
    t.dateTime = p.ngay;
    meta.append(el('span', 'pill', T[p.loai] || p.loai), ...(p.beta ? [el('span', 'pill pill--beta', 'Beta')] : []), t);
    const h = el('h2', 'show__title');
    h.id = p.id + '-t';
    const parts = p.ten.split(' ');
    const cut = Math.ceil(parts.length / 2); // tên dài thì ngắt thành hai dòng cho to
    h.append(el('span', null, parts.slice(0, cut).join(' ')), el('span', null, parts.slice(cut).join(' ')));
    const cta = el('div', 'show__cta');
    if (p.link) {
      const a = el('a', 'btn');
      a.href = p.link;
      a.target = '_blank';
      a.rel = 'noopener';
      a.append(el('span', null, p.loai === 'game' ? (p.beta ? T.choiBeta : T.choiNgay) : T.moUngDung), el('i', null, '→'));
      cta.append(a, el('small', null, host(p.link) + (p.chiTiengViet ? T.chiTiengViet : '')));
    } else {
      cta.append(el('span', 'btn btn--off', T.sapMo), el('small', null, T.dangChuanBi));
    }
    copy.append(meta, h, el('p', 'show__slogan', p.khauHieu), el('p', 'show__desc', p.moTa), cta);

    // sân khấu: khung trình duyệt + điện thoại + nhãn dán
    const stage = el('div', 'show__stage');
    const web = el('figure', 'frame frame--web');
    const bar = el('div', 'frame__bar');
    bar.append(el('i'), el('i'), el('i'), el('span', null, host(p.link)));
    const wimg = el('img');
    pic(wimg, p.anh, '(max-width: 760px) 92vw, 46vw'); wimg.alt = T.anh(p.ten, T.mayTinh); wimg.loading = 'lazy'; wimg.width = 960; wimg.height = 600;
    web.append(bar, wimg);
    stage.append(web);
    if (p.anhDt) {
      const ph = el('figure', 'frame frame--phone');
      const pimg = el('img');
      pic(pimg, p.anhDt, '(max-width: 760px) 32vw, 14vw'); pimg.alt = T.anh(p.ten, T.dienThoai); pimg.loading = 'lazy'; pimg.width = 750; pimg.height = 1520;
      ph.append(pimg);
      stage.append(ph);
    }
    const ul = el('ul', 'stickers');
    ul.setAttribute('aria-label', T.diem);
    (p.diem || []).slice(0, 3).forEach((d, k) => ul.append(el('li', 'st st--' + (k + 1), d)));
    stage.append(ul);

    s.append(num, copy, stage);
    shows.append(s);
  });

  if (list.length) $('updated').textContent = '© 2026 Hailuu Studio · ' + T.capNhat + fmtDate(list.map((p) => p.ngay).sort().pop());

  /* ---------- Chép địa chỉ email (máy không cài ứng dụng mail thì link mailto không mở được gì) ---------- */
  const copyBtn = $('mailCopy');
  if (navigator.clipboard) {
    const label = copyBtn.textContent;
    let timer = 0;
    copyBtn.hidden = false;
    copyBtn.addEventListener('click', async () => {
      let msg = T.daChep;
      try { await navigator.clipboard.writeText($('mail').textContent.trim()); } catch (_) { msg = T.khongChep; }
      copyBtn.textContent = $('mailStatus').textContent = msg;
      clearTimeout(timer);
      timer = setTimeout(() => { copyBtn.textContent = label; $('mailStatus').textContent = ''; }, 2000);
    });
  }

  /* ---------- Hiện dần khi cuộn tới + chỉ mục chương ---------- */
  const secs = Array.from(document.querySelectorAll('.show'));
  const chapter = $('chapter');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.18 });
    secs.forEach((s) => io.observe(s));
    document.querySelectorAll('.next').forEach((s) => io.observe(s));
  } else secs.forEach((s) => s.classList.add('in'));

  let ticking = false;
  function onScroll() {
    ticking = false;
    const vh = innerHeight;
    let cur = -1;
    secs.forEach((s, i) => {
      const r = s.getBoundingClientRect();
      if (r.top < vh * 0.5 && r.bottom > vh * 0.5) cur = i;
      if (!reduced && r.bottom > 0 && r.top < vh) {
        const p = (r.top + r.height / 2 - vh / 2) / vh; // -1 … 1 quanh giữa màn hình
        s.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(3));
      }
    });
    chapter.classList.toggle('on', cur >= 0);
    if (cur >= 0) {
      $('chNum').textContent = pad(cur + 1) + '/' + pad(secs.length);
      $('chName').textContent = list[cur].ten;
      $('chBar').style.transform = 'scaleX(' + ((cur + 1) / secs.length).toFixed(3) + ')';
      chapter.style.setProperty('--accent', list[cur].mau.accent);
    }
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('resize', onScroll);
  onScroll();

  /* ---------- Bộ bài nghiêng theo con trỏ ---------- */
  if (!reduced && matchMedia('(pointer: fine)').matches) {
    const hero = document.querySelector('.hero');
    hero.addEventListener('pointermove', (e) => {
      const r = deck.getBoundingClientRect();
      const x = (e.clientX - (r.left + r.width / 2)) / r.width, y = (e.clientY - (r.top + r.height / 2)) / r.height;
      deck.style.setProperty('--rx', (-y * 8).toFixed(2) + 'deg');
      deck.style.setProperty('--ry', (x * 10).toFixed(2) + 'deg');
    });
    hero.addEventListener('pointerleave', () => { deck.style.setProperty('--rx', '0deg'); deck.style.setProperty('--ry', '0deg'); });
  }
})();
