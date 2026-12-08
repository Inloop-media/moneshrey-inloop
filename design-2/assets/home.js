/* Design 2 homepage: shade wall, manifesto, trio, season, reviews, reels, FAQ */
(() => {
const { S, CFG, $, lip, pk, pic, wa, url, note, addShade, addTrio, REV, byName, faqHTML, reveal } = window.MB;

requestAnimationFrame(() => $('hero').classList.add('on'));
new IntersectionObserver(([en]) => $('mini').classList.toggle('on', !en.isIntersecting), { threshold: 0 }).observe($('hero'));

/* trust strip (brief): cruelty free · paraben free · fragrance free · COD */
const T = [
  ['M8 1.5v13M1.5 8h13M3.4 3.4l9.2 9.2M12.6 3.4l-9.2 9.2', 'Made for Indian skin'],
  ['M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2Zm0 2.3V8l2.6 1.6', 'Up to 16-hour wear'],
  ['M8 1.5S3.5 6.6 3.5 9.7a4.5 4.5 0 0 0 9 0C12.5 6.6 8 1.5 8 1.5Z', 'Waterproof'],
  ['M2.5 13.5c0-6 4-10 11-11-1 7-5 11-11 11Zm0 0 6-6', 'Paraben & fragrance free'],
  ['M8 13.6S2 10 2 5.9A3.2 3.2 0 0 1 8 4.3a3.2 3.2 0 0 1 6 1.6C14 10 8 13.6 8 13.6Z', 'Cruelty free'],
  ...(CFG.COD ? [['M1.5 4h13v8.5h-13zM8 6.4a1.8 1.8 0 1 0 0 3.7 1.8 1.8 0 0 0 0-3.7Z', 'Cash on delivery']] : []),
];
const li = (dup) => T.map(([d, t]) => `<li${dup ? ' class="dup" aria-hidden="true"' : ''}><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.1"><path d="${d}"/></svg>${t}</li>`).join('');
$('trust').innerHTML = `<ul class="trust-t" aria-label="Why Monèshrey">${li(false)}${li(true)}</ul>`;

/* shade wall: one featured shade on lips, eight round swatches to switch it */
const skRow = $('skRow'); let skCur = -1, skFront = $('skLipA'), skBack = $('skLipB');
skRow.innerHTML = S.map((s, i) => `
<button class="sk-sw" role="tab" aria-selected="false" data-i="${i}">
  <span class="sk-dot"><img src="${lip(s, 900)}" alt="" loading="lazy"></span>
  <span class="sk-n">${s.n}</span>
</button>`).join('');
const skShow = i => {
  if (i === skCur) return; skCur = i; const s = S[i];
  skRow.querySelectorAll('.sk-sw').forEach((b, j) => b.setAttribute('aria-selected', j === i));
  skBack.srcset = `${lip(s, 900)} 900w, ${lip(s, 1600)} 1600w`; skBack.sizes = '(max-width:900px) 100vw, 50vw';
  skBack.src = lip(s, 1600); skBack.alt = `${s.n} worn on lips`;
  const swap = () => { skBack.style.opacity = 1; skFront.style.opacity = 0; [skFront, skBack] = [skBack, skFront]; };
  skBack.complete ? swap() : skBack.addEventListener('load', swap, { once: true });
  $('skNo').textContent = `Shade ${String(i + 1).padStart(2, '0')} / ${String(S.length).padStart(2, '0')}${s.tag ? ' · ' + s.tag : ''}`;
  $('skBig').textContent = String(i + 1).padStart(2, '0');
  $('skName').textContent = s.n; $('skTone').textContent = s.t;
  $('skD').textContent = s.x || '';
  $('skAdd').dataset.add = s.i; $('skAdd').setAttribute('aria-label', `Add ${s.n} to bag`);
  $('skLink').href = url.shade(s);
  $('skPack').src = `/images-hd/products/${s.slug}-open-cut.webp`; $('skPack').alt = `${s.n} pack, open`;
};
skRow.addEventListener('click', e => { const b = e.target.closest('.sk-sw'); if (b) skShow(+b.dataset.i); });
if (matchMedia('(hover:hover)').matches) skRow.addEventListener('mouseover', e => { const b = e.target.closest('.sk-sw'); if (b) skShow(+b.dataset.i); });
skShow(0);
$('waTry').href = wa('Hi Monèshrey! Can you help me pick a shade for my skin tone?');

/* manifesto + trio + season images */
pic($('maniImg'), 'lip-drip', '(max-width:900px) 100vw, 46vw', [800, 1400, 2000]);
pic($('trioImg'), 'trio', '100vw', [800, 1600, 2400]);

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

/* seasonal banner: shown until its end date, then it hides itself */
const sea = $('season');
if (sea && new Date() <= new Date(sea.dataset.until + 'T23:59:59')) {
  sea.hidden = false;
  pic($('seasonImg'), 'pinkmodel', '(max-width:900px) 100vw, 60vw', [800, 1620]);
  $('seaSh').innerHTML = ['Bronze Flame', 'Chocolate Obsessed', 'Dusky Petal'].map(n => { const s = byName(n); return `<a href="${url.shade(s)}"><i style="background:${s.c}"></i>${s.n}</a>`; }).join('');
}

/* reviews: one at a time */
let ri = 0, rt;
const drawRev = () => {
  const r = REV[ri], s = byName(r.s);
  $('r2').innerHTML = `<figure class="r2-q"><span class="st" aria-label="5 out of 5 stars">★★★★★</span><blockquote>“${r.q}”</blockquote><figcaption class="ui"><i style="background:${s.c}"></i>Verified buyer · <a href="${url.shade(s)}">${s.n}</a></figcaption></figure>`;
  $('r2d').innerHTML = REV.map((_, j) => `<i${j === ri ? ' class="on"' : ''}></i>`).join('');
};
const goRev = d => { ri = (ri + d + REV.length) % REV.length; drawRev(); clearInterval(rt); rt = setInterval(() => goRev(1), 7000); };
$('r2p').onclick = () => goRev(-1); $('r2n').onclick = () => goRev(1);
drawRev(); rt = setInterval(() => goRev(1), 7000);

/* faq */
$('faq').innerHTML = faqHTML();
$('waFaq').href = wa('Hi Monèshrey! Can you help me pick a shade for my skin tone?');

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
];
const vsrc = r => SH + r.v; const fsrc = r => r.hd ? `https://cdn.shopify.com/videos/c/vp/${r.p}/${r.p}.HD-720p-1.6Mbps-${r.hd}.mp4` : vsrc(r); const psrc = r => `/images-hd/reels/reel-${r.p}.webp`;
$('reelRail').innerHTML = R.map((r, i) => { const s = byName(r.s); return `
  <article class="reel" data-i="${i}">
    <img class="po" src="${psrc(r)}" alt="Creator reel wearing ${s.n}" draggable="false" loading="lazy">
    <video muted loop playsinline preload="none" data-src="${vsrc(r)}"></video>
    <span class="by">${r.by}</span>
    <span class="pl"><svg viewBox="0 0 12 12" fill="currentColor"><path d="M3 1.5v9l7.5-4.5z"/></svg></span>
    <div class="prod"><img src="${pk(s, 400)}" alt="" loading="lazy"><div><b>${s.n}</b><small>Shop the look · ₹520</small></div><button class="radd" aria-label="Shop the look: add ${s.n} to bag">+</button></div>
  </article>`; }).join('');
const rio = new IntersectionObserver(es => es.forEach(en => { const c = en.target, v = c.querySelector('video'); if (en.intersectionRatio > .6) { if (!v.src) v.src = v.dataset.src; v.play().then(() => c.classList.add('playing')).catch(() => {}); } else { v.pause(); c.classList.remove('playing'); } }), { threshold: [0, .6, 1] });
document.querySelectorAll('.reel').forEach(c => rio.observe(c));
$('reelRail').addEventListener('click', e => { const c = e.target.closest('.reel'); if (!c) return; const r = R[+c.dataset.i]; if (e.target.closest('.radd')) { addShade(byName(r.s).i); return; } openV(+c.dataset.i); });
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
  $('vBy').textContent = r.by; $('vImg').src = pk(s, 400); $('vName').textContent = s.n; $('vTone').textContent = s.t + ' · ₹520';
};
const go = d => { const n = vi + d; if (n < 0) return; if (n >= R.length) { closeV(); return; } vi = n; loadV(); };
vv.addEventListener('timeupdate', () => { const b = $('vBars').children[vi]?.firstChild; if (b && vv.duration) b.style.width = (vv.currentTime / vv.duration * 100) + '%'; });
vv.addEventListener('ended', () => go(1));
$('vPrev').onclick = $('vTapL').onclick = () => go(-1); $('vNext').onclick = $('vTapR').onclick = () => go(1);
$('vClose').onclick = closeV;
$('vw').addEventListener('click', e => { if (e.target.id === 'vw') closeV(); });
$('vMute').onclick = () => { muted = !muted; vv.muted = muted; $('vMuteX').style.display = muted ? '' : 'none'; $('vMute').setAttribute('aria-label', muted ? 'Unmute' : 'Mute'); };
$('vAdd').onclick = () => { const s = byName(R[vi].s); closeV(); addShade(s.i); };
addEventListener('keydown', e => { if (!$('vw').classList.contains('on')) return; if (e.key === 'Escape') closeV(); if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); });
let ty = 0; $('vw').addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
$('vw').addEventListener('touchend', e => { const d = e.changedTouches[0].clientY - ty; if (d > 90) closeV(); else if (d < -60) go(1); });

reveal();
})();
