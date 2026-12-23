/* Design 2 homepage: shade wall, manifesto, trio, season, reviews, reels, FAQ */
(() => {
const { S, CFG, $, lip, pk, card, pic, wa, url, note, addShade, addTrio, REV, byName, faqHTML, reveal, addPair } = window.MB;

requestAnimationFrame(() => $('hero').classList.add('on'));
new IntersectionObserver(([en]) => $('mini').classList.toggle('on', !en.isIntersecting), { threshold: 0 }).observe($('hero'));

/* trust strip: only claims the store itself makes (banners, product copy, Shipping Policy) */
const T = [
  ['M8 1.5v13M1.5 8h13M3.4 3.4l9.2 9.2M12.6 3.4l-9.2 9.2', 'Made for Indian skin'],
  ['M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Zm0 2.3V8l2.6 1.6', 'Up to 16-hour wear'],
  ['M8 1.5S3.5 6.6 3.5 9.7a4.5 4.5 0 0 0 9 0C12.5 6.6 8 1.5 8 1.5Z', 'Waterproof'],
  ['M2.5 13.5c0-6 4-10 11-11-1 7-5 11-11 11Zm0 0 6-6', 'Free shipping across India'],
  ['M8 13.6S2 10 2 5.9A3.2 3.2 0 0 1 8 4.3a3.2 3.2 0 0 1 6 1.6C14 10 8 13.6 8 13.6Z', 'Cruelty free'],
  ...(CFG.COD ? [['M1.5 4h13v8.5h-13zM8 6.4a1.8 1.8 0 1 0 0 3.7 1.8 1.8 0 0 0 0-3.7Z', 'Cash on delivery']] : []),
];
const li = (dup) => T.map(([d, t]) => `<li${dup ? ' class="dup" aria-hidden="true"' : ''}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.1"><path d="${d}"/></svg>${t}</li>`).join('');
$('trust').innerHTML = `<ul class="trust-t" aria-label="Why Monèshrey">${li(false)}${li(true)}</ul>`;

/* shade grid: HD pack shots on white; hover shows the open lipstick */
$('pgrid').innerHTML = S.map(card).join('');


/* manifesto + trio + season images */
pic($('maniImg'), 'lip-drip', '(max-width:900px) 100vw, 46vw', [800, 1400, 2000]);


/* trio builder */
let trio = [];
const drawTrio = () => {
  $('slots').innerHTML = [0, 1, 2].map(k => { const s = trio[k] != null ? S[trio[k]] : null; return s ? `<button class="slot full" style="background:${s.c}" data-k="${k}" aria-label="Remove ${s.n}"></button>` : `<div class="slot">${k + 1}</div>`; }).join('');
  const b = $('trioAdd'); b.disabled = trio.length < 3; b.textContent = trio.length < 3 ? `Pick ${3 - trio.length} more` : 'Add trio to bag';
};
$('chips').innerHTML = S.map((s, i) => `<button class="chip" data-i="${i}"><i style="background:${s.c}"></i>${s.n}</button>`).join('');
$('chips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; if (trio.length >= 3) { note('Your trio is full', 'Tap a circle to swap a shade', pk(S[trio[0]], 400)); return; } trio.push(+b.dataset.i); drawTrio(); });
$('slots').addEventListener('click', e => { const b = e.target.closest('.slot.full'); if (b) { trio.splice(+b.dataset.k, 1); drawTrio(); } });
$('trioAdd').addEventListener('click', () => { if (trio.length < 3) return; addTrio(trio); trio = []; drawTrio(); });
drawTrio();

/* tint offer: any 3 tints at the bundle price */
const { TINT, TINT_ON, TINT_DEAL, addTint, tp, tintUrl, fmt } = window.MB;
if (TINT && TINT_ON && TINT.av && TINT.v.length > 2) {
  const V = TINT.v, was = fmt(TINT.mrp * 3), now = fmt(TINT_DEAL[3]); let set = [];
  $('ttPr').textContent = now; $('ttSum').innerHTML = `${now}<s>${was}</s>`;
  const draw = () => {
    $('ttSlots').innerHTML = [0, 1, 2].map(k => set[k] != null ? `<button class="slot full" style="background:${V[set[k]].s.c}" data-k="${k}" aria-label="Remove ${V[set[k]].s.n}"></button>` : `<div class="slot">${k + 1}</div>`).join('');
    const b = $('ttAdd'); b.disabled = set.length < 3; b.textContent = set.length < 3 ? `Pick ${3 - set.length} more` : 'Add 3 tints to bag';
  };
  $('ttChips').innerHTML = V.map((v, i) => `<button class="chip" data-i="${i}"${v.av ? '' : ' disabled'}><i style="background:${v.s.c}"></i>${v.s.n}</button>`).join('');
  $('ttChips').addEventListener('click', e => { const b = e.target.closest('.chip'); if (!b) return; if (set.length > 2) { note('Your set is full', 'Tap a circle to swap a tint', tp(V[set[0]].s.s, 1, 480)); return; } set.push(+b.dataset.i); draw(); });
  $('ttSlots').addEventListener('click', e => { const b = e.target.closest('.slot.full'); if (b) { set.splice(+b.dataset.k, 1); draw(); } });
  $('ttAdd').addEventListener('click', () => { if (set.length < 3) return; const c = {}; set.forEach(i => { c[V[i].id] = (c[V[i].id] || 0) + 1; }); addTint(Object.entries(c).map(([id, quantity]) => ({ id: +id, quantity }))); if (!TINT.sample) { set = []; draw(); } });
  draw(); $('tintTrio').hidden = false;
}

/* wedding-season hero: the three shade chips */
if ($('seaSh')) $('seaSh').innerHTML = ['Bronze Flame', 'Chocolate Obsessed', 'Dusky Petal'].map(n => { const s = byName(n); return `<a href="${url.shade(s)}"><i style="background:${s.c}"></i>${s.n}</a>`; }).join('');

/* hero slideshow: lipstick and tint take turns; they keep switching; a swipe (or the hidden keyboard buttons) changes it at once */
if (TINT && TINT_ON && $('hsNav')) {
  const H = $('hero'), P = [H.querySelectorAll('.s2-img'), H.querySelectorAll('.s2-txt')], B = $('hsNav').querySelectorAll('button');
  let at = 0, t, held = false;
  pic(P[0][1].querySelector('img'), 'tinthero', '(max-width:900px) 100vw, 60vw', [800, 1620, 2280]);
  $('tintSh').innerHTML = TINT.v.map(v => `<a href="${tintUrl(v.s.s)}"><i style="background:${v.s.c}"></i>${v.s.n}</a>`).join('');
  $('tintGo').href = TINT.u;
  const show = i => { at = i; P.forEach(l => l.forEach((el, k) => { el.hidden = false; el.classList.toggle('off', k !== i); el.inert = k !== i; })); B.forEach((b, k) => b.setAttribute('aria-pressed', k === i)); };
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const run = () => { clearInterval(t); if (!still) t = setInterval(() => { if (!held && !document.hidden) show(1 - at); }, 6000); };
  const pick = i => { show(i); run(); };
  H.classList.add('hs'); $('hsNav').hidden = false; show(0);
  run();
  B.forEach((b, i) => { b.onclick = () => pick(i); });
  H.addEventListener('focusin', e => { held = e.target.matches(':focus-visible'); }); H.addEventListener('focusout', () => { held = false; });
  let x0 = null, y0; H.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  H.addEventListener('touchend', e => { const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) pick(dx < 0 ? 1 : 0); }, { passive: true });
}

/* spin a pair: one lipstick + one tint, both added at today's prices (no combo discount) */
if (TINT && TINT_ON && $('combo')) {
  const W = $('combo'), V = TINT.v, NL = S.length, NT = V.length;
  const cimg = f => `/images-hd/combo/${f}.webp`;
  let a = Math.max(0, S.findIndex(s => s.slug === 'shocking-pink')), b = Math.max(0, V.findIndex(v => v.s.s === 'cherie'));
  const ch = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
  W.innerHTML = `<h2 class="disp">Spin your <em>perfect pair</em></h2>
  <div class="dF-r"><img class="dF-sw a" alt="" loading="lazy"><img class="dF-sw b" alt="" loading="lazy">${S.map(s => `<div class="dfi l"><img src="${cimg('lip-' + s.slug)}" alt="${s.n} liquid lipstick" loading="lazy"></div>`).join('')}${V.map(v => `<div class="dfi t"><img src="${cimg('tint-' + v.s.s)}" alt="Lip N Cheek Tint in ${v.s.n}" loading="lazy"></div>`).join('')}</div>
  <div class="dF-c">${[['a', 'lipstick'], ['b', 'tint']].map(([k, n]) => `<div class="ar" role="group" aria-label="Choose a ${n}"><button type="button" data-g="${k}-1" aria-label="Previous ${n}">${ch('M14.5 5.5 8 12l6.5 6.5')}</button><span class="nm" aria-live="polite"><i></i><b></b></span><button type="button" data-g="${k}1" aria-label="Next ${n}">${ch('M9.5 5.5 16 12l-6.5 6.5')}</button></div>`).join('')}<span class="dp"></span><button class="pill solid" type="button" data-both>Add both</button></div>`;
  W.hidden = false;
  const [na, nb] = W.querySelectorAll('.nm'), [sa, sb] = W.querySelectorAll('.dF-sw'), LI = W.querySelectorAll('.dfi.l'), TI = W.querySelectorAll('.dfi.t');
  const draw = () => {
    const s = S[a], v = V[b], w = W.clientWidth, m = w < 900, g = m ? .15 : .085;
    const put = (el, d, x, y, r, k) => { el.style.transform = `translate(-50%,-50%) translateX(${x}px) translateY(${y}%) rotate(${r}deg) scale(${k})`; el.style.opacity = d > (m ? 1 : 2) ? 0 : 1; el.style.zIndex = 9 - d; el.setAttribute('aria-hidden', d > 0); };
    LI.forEach((el, i) => { const d = (i - a + NL) % NL; put(el, d, -w * (g + d * (m ? .2 : .112)), 0, d ? 0 : -9, d ? .62 : 1); });
    TI.forEach((el, i) => { const d = (i - b + NT) % NT; put(el, d, w * (g + d * (m ? .24 : .122)), d ? 0 : 6, d ? 0 : 9, d ? .66 : 1); });
    sa.src = cimg('sm-' + s.slug); sb.src = cimg('tsm-' + v.s.s);
    na.lastChild.textContent = s.n; na.firstChild.style.background = s.c; nb.lastChild.textContent = v.s.n; nb.firstChild.style.background = v.s.c;
    W.querySelector('.dp').innerHTML = `${fmt(s.price + TINT.pr)}<s>${fmt(s.mrp + TINT.mrp)}</s>`;
  };
  draw(); new ResizeObserver(draw).observe(W);
  W.onclick = e => { const x = e.target.closest('button'); if (!x) return; if ('both' in x.dataset) return addPair(a, V[b]); const n = +x.dataset.g.slice(1); x.dataset.g[0] === 'a' ? a = (a + n + NL) % NL : b = (b + n + NT) % NT; draw(); };
}

/* reviews: one at a time */
let ri = 0, rt;
const drawRev = () => {
  const r = REV[ri], s = byName(r.s);
  $('r2').innerHTML = `<figure class="r2-q"><span class="st" aria-label="5 out of 5 stars">★★★★★</span><blockquote>“${r.q}”</blockquote><figcaption class="ui"><i style="background:${s.c}"></i>Verified buyer · <a href="${url.shade(s)}">${s.n}</a></figcaption></figure>`;
  $('r2d').innerHTML = REV.map((_, j) => `<i${j === ri ? ' class="on"' : ''}></i>`).join('');
};
const goRev = d => { ri = (ri + d + REV.length) % REV.length; drawRev(); clearInterval(rt); rt = setInterval(() => goRev(1), 7000); };
if ($('r2')) { $('r2p').onclick = () => goRev(-1); $('r2n').onclick = () => goRev(1);
drawRev(); rt = setInterval(() => goRev(1), 7000); }

/* faq */
$('faq').innerHTML = faqHTML();
pic($('faqImg'), 'noughts-crosses', '(max-width:900px) 100vw, 40vw', [800, 1600, 2400]);


/* drag-to-scroll + progress bar */
const dragify = (el, bar) => {
  let down = false, x0 = 0, s0 = 0, moved = 0;
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; down = true; moved = 0; x0 = e.clientX; s0 = el.scrollLeft; el.classList.add('drag'); });
  addEventListener('pointermove', e => { if (!down) return; const dx = e.clientX - x0; moved = Math.abs(dx); el.scrollLeft = s0 - dx; });
  addEventListener('pointerup', () => { if (!down) return; down = false; el.classList.remove('drag'); });
  el.addEventListener('click', e => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); } }, true);
  const upd = () => { const m = el.scrollWidth - el.clientWidth; const vis = Math.min(1, el.clientWidth / el.scrollWidth); bar.style.width = (vis * 100) + '%'; bar.style.transform = `translateX(${m > 0 ? (el.scrollLeft / m) * (1 / vis - 1) * 100 : 0}%)`; };
  el.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
};

/* reels — the 7 real creator reels from the store. Add a creator by adding one row:
   v = short preview file, p = video id, hd = HD file number, s = shade name, by = creator handle (optional) */
const SH = 'https://cdn.shopify.com/s/files/1/0807/4677/4776/files/';
const R = [
  { v: 'reelUp_x835cedi7s1777361856174_short.mp4', p: 'e55d4eb74e734ce098d5f32e588e6cba', hd: '82844859', s: 'Shocking Pink', by: '' },
  { v: 'reelUp_qk055wvm2r1779668392039_short.mp4', p: 'bee3068c50854aa0b6f4fb3a0067f5bc', hd: '84852369', s: 'Pink Whisper', by: '' },
  { v: 'reelUp_uj4juvfjmvb1779668392038_short.mp4', p: '1673de170a4a46c8b2a9a242e560d50f', hd: '84852368', s: 'Nude Eclipse', by: '' },
  { v: 'reelUp_kwjpog5re51779668269196_short.mp4', p: 'a68ad3e129b645d7ac6310cf379b327c', hd: '84852288', s: 'Bronze Flame', by: '' },
  { v: 'reelUp_an1k12t48y1779668269192_short.mp4', p: '378d853df0fc442b87bfa28858651d37', hd: '84852287', s: 'Miss Mauve', by: '' },
  { v: 'reelUp_qjf6wzo6zfr1779668269196_short.mp4', p: '1ba620cfd3bf4937acce9eb7a19b967b', hd: '84852290', s: 'Brown Theory', by: '' },
  { v: 'reelUp_3rvaxth03491779668269193_short.mp4', p: 'd4666e3edd494f6c9dca4b5b2b234d00', hd: '84852291', s: 'Dusky Petal', by: '' },
  /* new creator collabs. own = our saved copy in /videos/reels (<own>-short.mp4 preview, <own>.mp4 full) and
     images-hd/reels/reel-ig-<own>.webp poster; cs / cf = the same files in the store's Shopify Files (used on Shopify) */
  { own: 'namm-rataaaaa', s: 'Chocolate Obsessed', by: 'namm.rataaaaa',
    cs: 'https://cdn.shopify.com/s/files/1/0807/4677/4776/files/reelUp_qjrfhcl3v0a1796981825328_short.mp4?v=1796981839',
    cf: 'https://cdn.shopify.com/videos/c/o/v/5b395d83f6d44f9f883f0b3deee17f2d.mp4' },
  { own: 'hey-monikamishra', s: 'Bronze Flame', by: 'hey.monikamishra',
    cs: 'https://cdn.shopify.com/s/files/1/0807/4677/4776/files/reelUp_s2kfwux5qw1796981788243_short.mp4',
    cf: 'https://cdn.shopify.com/videos/c/o/v/40772c6300084a28bb871d3dfa324bf3.mp4' },
  { own: 'bhoomiikaa19', s: 'Shocking Pink', by: 'bhoomiikaa19',
    cs: 'https://cdn.shopify.com/s/files/1/0807/4677/4776/files/reelUp_47u4619ofi51796981752185_short.mp4',
    cf: 'https://cdn.shopify.com/videos/c/o/v/2c09a15309f74d9bb8839bb44a3573db.mp4' },
  { own: 'ft-poojaok', s: 'Bronze Flame', by: 'ft.poojaok',
    cs: 'https://cdn.shopify.com/s/files/1/0807/4677/4776/files/reelUp_z4pwanoh3n1796983118202_short.mp4',
    cf: 'https://cdn.shopify.com/videos/c/o/v/8ee835d2c46b4b78a5583e79e9b935d7.mp4' },
  { own: 'smritisbeautyjournal', s: 'Brown Theory', by: 'smritisbeautyjournal',
    cs: 'https://cdn.shopify.com/s/files/1/0807/4677/4776/files/reelUp_jlhgye2anip1796983149934_short.mp4',
    cf: 'https://cdn.shopify.com/videos/c/o/v/474f049925054a06b57f68979a5d07c6.mp4' },
];
/* influencer collabs posted on Instagram (with @moneshreyy): shown with Instagram's official embed.
   id = the code in the reel link, by = creator handle, s = shade featured (empty = all shades) */
const IG = [
];
const onShop = !!window.MB_SHOP;
const vsrc = r => r.own ? (onShop ? r.cs : `/videos/reels/${r.own}-short.mp4`) : SH + r.v;
const fsrc = r => r.own ? (r.short ? vsrc(r) : onShop ? r.cf : `/videos/reels/${r.own}.mp4`) : r.hd ? `https://cdn.shopify.com/videos/c/vp/${r.p}/${r.p}.HD-720p-1.6Mbps-${r.hd}.mp4` : vsrc(r);
const psrc = r => `/images-hd/reels/reel-${r.own ? 'ig-' + r.own : r.p}.webp`;
$('reelRail').innerHTML = R.map((r, i) => { const s = r.s ? byName(r.s) : null, s0 = s || S[0]; return `
  <article class="reel" data-i="${i}">
    <div class="rv">
      <img class="po" src="${psrc(r)}" alt="Creator reel${s ? ' wearing ' + s.n : ''}" draggable="false" loading="lazy">
      <video muted loop playsinline preload="none" data-src="${vsrc(r)}"></video>
      <span class="off">${Math.round((1 - s0.price / s0.mrp) * 100)}% OFF</span>${r.by ? `<span class="igby">@${r.by}</span>` : ''}
    </div>
    ${s ? `<a class="rp" href="${url.shade(s)}"><img src="${pk(s, 400)}" alt="${s.n} liquid matte lipstick" loading="lazy"><span><b>${s.n}</b><span class="pr"><ins>Rs. ${s.price}.00</ins> <del>Rs. ${s.mrp}.00</del></span></span></a>`
        : `<a class="rp" href="${url.shop}"><img src="${pk(S[0], 400)}" alt="Monèshrey liquid matte lipsticks, all 8 shades" loading="lazy"><span><b>All 8 shades</b><span class="pr"><ins>From Rs. ${S[0].price}.00</ins></span></span></a>`}
  </article>`; }).join('') + IG.map(r => { const s = r.s ? byName(r.s) : null; return `
  <article class="reel ig">
    <div class="rv"><div class="igw"><iframe src="https://www.instagram.com/reel/${r.id}/embed" title="Instagram reel by @${r.by}" loading="lazy" scrolling="no" allowtransparency="true" allow="autoplay; encrypted-media; picture-in-picture"></iframe></div><span class="igby">@${r.by}</span></div>
    ${s ? `<a class="rp" href="${url.shade(s)}"><img src="${pk(s, 400)}" alt="${s.n} liquid matte lipstick" loading="lazy"><span><b>${s.n}</b><span class="pr"><ins>Rs. ${s.price}.00</ins> <del>Rs. ${s.mrp}.00</del></span></span></a>`
        : `<a class="rp" href="${url.shop}"><img src="${pk(S[0], 400)}" alt="Monèshrey liquid matte lipsticks, all 8 shades" loading="lazy"><span><b>All 8 shades</b><span class="pr"><ins>From Rs. ${S[0].price}.00</ins></span></span></a>`}
  </article>`; }).join('');
/* Instagram embeds are drawn at Instagram's own width and scaled to fit the card */
const igFit = () => document.querySelectorAll('.reel.ig .igw').forEach(w => { w.style.setProperty('--k', w.offsetWidth / 183.4); });
addEventListener('resize', igFit); igFit();
/* only the one reel most in view plays, so the page never decodes several videos at once */
const ratio = new Map(); let playingCard = null;
const pickReel = () => {
  let best = null, br = .6; ratio.forEach((r, c) => { if (r > br) { br = r; best = c; } });
  if (best === playingCard) return;
  if (playingCard) { playingCard.querySelector('video').pause(); playingCard.classList.remove('playing'); }
  playingCard = best;
  if (best) { const v = best.querySelector('video'); if (!v.src) v.src = v.dataset.src; v.play().then(() => best.classList.add('playing')).catch(() => {}); }
};
const rio = new IntersectionObserver(es => { es.forEach(en => ratio.set(en.target, en.intersectionRatio)); pickReel(); }, { threshold: [0, .3, .6, .8, 1] });
document.querySelectorAll('.reel:not(.ig)').forEach(c => rio.observe(c));
$('reelRail').addEventListener('click', e => { const c = e.target.closest('.reel'); if (!c || c.classList.contains('ig')) return; const r = R[+c.dataset.i]; if (e.target.closest('.rp')) return; openV(+c.dataset.i); });
dragify($('reelRail'), $('reelBar'));
const step = d => { const el = $('reelRail'); const f = el.querySelector('.reel'); if (!f) return; el.scrollBy({ left: d * (f.offsetWidth + 16) * 2, behavior: 'smooth' }); };
$('uL').onclick = () => step(-1); $('uR').onclick = () => step(1);

/* full-screen story viewer */
let vi = 0, muted = true; const vv = $('vVid');
const openV = i => { vi = i; $('vw').classList.add('on'); document.body.style.overflow = 'hidden'; document.querySelectorAll('.reel video').forEach(v => v.pause()); loadV(); };
const closeV = () => { $('vw').classList.remove('on'); document.body.style.overflow = ''; vv.pause(); vv.removeAttribute('src'); vv.load(); };
const loadV = () => { const r = R[vi], s = byName(r.s);
  $('vBars').innerHTML = R.map((_, j) => `<i class="${j < vi ? 'done' : ''}"><b></b></i>`).join('');
  vv.src = fsrc(r); vv.poster = psrc(r); vv.muted = muted; vv.play().catch(() => {});
  $('vBy').textContent = r.by ? '@' + r.by : ''; $('vImg').src = pk(s, 400);
  $('vName').textContent = r.s ? s.n : 'All 8 shades'; $('vTone').textContent = r.s ? '₹520 · ' + s.t : 'From ₹520 · Find your shade';
};
const go = d => { const n = vi + d; if (n < 0) return; if (n >= R.length) { closeV(); return; } vi = n; loadV(); };
vv.addEventListener('timeupdate', () => { const b = $('vBars').children[vi]?.firstChild; if (b && vv.duration) b.style.width = (vv.currentTime / vv.duration * 100) + '%'; });
vv.addEventListener('ended', () => go(1));
$('vPrev').onclick = $('vTapL').onclick = () => go(-1); $('vNext').onclick = $('vTapR').onclick = () => go(1);
$('vClose').onclick = closeV;
$('vw').addEventListener('click', e => { if (e.target.id === 'vw') closeV(); });
$('vMute').onclick = () => { muted = !muted; vv.muted = muted; $('vMuteX').style.display = muted ? '' : 'none'; $('vMute').setAttribute('aria-label', muted ? 'Unmute' : 'Mute'); };
$('vAdd').onclick = () => { const r = R[vi]; if (!r.s) { location.href = url.shop; return; } closeV(); addShade(byName(r.s).i); };
addEventListener('keydown', e => { if (!$('vw').classList.contains('on')) return; if (e.key === 'Escape') closeV(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
let ty = 0; $('vw').addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
$('vw').addEventListener('touchend', e => { const d = e.changedTouches[0].clientY - ty; if (d > 90) closeV(); else if (d < -60) go(1); });

reveal();
})();
