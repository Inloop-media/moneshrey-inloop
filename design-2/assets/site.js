/* Monèshrey — shared data and site chrome for every page:
   header, menu drawer, bag drawer (kept across pages), footer, WhatsApp button, scroll reveals.
   Each page adds its own script after this one and uses window.MB. */
(() => {
/* ---- store settings: confirm these with the client (open questions in the brief) ---- */
const CFG = {
  WA_NUMBER: '918826330573',     // the store's number from its Contact Us and policy pages (+91 8826330573)
  FREE_SHIP: 0,                  // the store ships free on every order (Shipping Policy), so no threshold bar
  COD: false,                    // not stated in the store's policies, so the site does not promise it
  DELIVERY_DAYS: 7,              // Shipping Policy: metro 3–5, elsewhere 5–7 business days
  EMAIL: 'moneshrey@gmail.com',  // from the live Contact page; the brief recommends a brand address
  PHONE: '',                     // not shown on the site (client, 23 Dec); fill in to bring the Contact row back
  RESPONSE: 'quickly',           // no reply time is stated in the store's policies
  POPUP_DELAY: 18,               // seconds before the sign-up pop-up (0 turns it off)
  POPUP_OFFER: 'Any 3 shades for ₹999',  // the store's live offer
  INSTAGRAM: 'https://www.instagram.com/moneshreyy/',
  CHECKOUT: 'https://moneshrey.in/cart',
  ADDRESS: '84A/B-1, Sector-5, Akash Plaza, Rajendra Nagar, Sahibabad, Ghaziabad, Uttar Pradesh 201005, India',
};

/* ---- the 8 shades. Copy (d, x, end) is the store's own product description.
   c = swatch colour sampled from the on-lip photo (lower lip, images-hd/lips). fam = shade families for the Shop filters. ---- */
const LOVE = ['Rich, highly pigmented colour in a single swipe', 'Lightweight, comfortable matte finish', 'Suitable for everyday makeup', 'Long-lasting and transfer-resistant wear', 'Smooth application that doesn’t feel cakey'];
const S = [
  { n: 'Nude Eclipse', slug: 'nude-eclipse', c: '#7A504F', t: 'Balanced warm nude', fam: ['nudes'],
    d: ['A beautifully balanced nude that redefines effortless elegance. Designed to enhance your natural beauty, this timeless shade delivers the perfect blend of warmth and sophistication — for the office, brunch with friends, or an evening out.',
        'Its lightweight liquid formula glides on effortlessly, delivering intense colour payoff with a comfortable matte finish that stays put for hours without feeling heavy or drying.'],
    x: 'A universally flattering nude perfect for every occasion', end: 'The perfect nude for every mood and moment.' },
  { n: 'Pink Whisper', slug: 'pink-whisper', c: '#BE4A41', t: 'Soft rosy pink', fam: ['pinks'],
    d: ['A delicate pink that captures the essence of effortless femininity. Fresh, charming and undeniably elegant, it adds a subtle flush of colour for a naturally radiant look — perfect for everyday wear and brunch dates.',
        'Its lightweight liquid formula glides on effortlessly, delivering intense colour payoff with a comfortable matte finish that stays put for hours without feeling heavy or drying.'],
    x: 'A soft, feminine pink perfect for everyday elegance', end: 'True beauty lies in the little details.' },
  { n: 'Bronze Flame', slug: 'bronze-flame', c: '#874542', t: 'Warm fiery bronze', fam: ['browns', 'bolds'],
    d: ['A captivating bronze-toned shade with warm, fiery undertones that exude confidence and sophistication. Bold yet effortlessly wearable — made for festive celebrations, evening events, or whenever you’re ready to command attention.',
        'Its lightweight liquid formula glides on effortlessly, delivering intense colour payoff with a comfortable matte finish that stays put for hours without feeling heavy or drying.'],
    x: 'A warm bronze shade perfect for elevating any look', end: 'A bold expression of elegance that leaves a lasting impression.' },
  { n: 'Brown Theory', slug: 'brown-theory', c: '#AC3E2A', t: 'Rich earthy brown', fam: ['browns'],
    d: ['A rich, sophisticated brown that proves timeless elegance never goes out of style. Bold yet effortlessly wearable, it brings warmth and depth to your look — from power meetings to evening outings — with flattering, earthy undertones.',
        'Its lightweight liquid formula glides on effortlessly, delivering intense colour payoff with a comfortable matte finish that stays put for hours without feeling heavy or drying.'],
    x: 'A versatile brown that transitions seamlessly from day to night', end: 'Because confidence is always in style.' },
  { n: 'Miss Mauve', slug: 'miss-mauve', c: '#8C4A50', t: 'Dusty mauve nude', fam: ['nudes'],
    d: ['A sophisticated dusty mauve that strikes the perfect balance between elegance and everyday wear. This universally flattering shade adds a soft touch of glamour — ideal for everything from office meetings to evening plans.',
        'Its lightweight liquid formula glides on effortlessly, delivering intense colour payoff with a comfortable matte finish that stays put for hours without feeling heavy or drying.'],
    x: 'Perfect for everyday elegance and special occasions', end: 'Timeless beauty never goes out of style.' },
  { n: 'Dusky Petal', slug: 'dusky-petal', c: '#9D5D5D', t: 'Rosy petal red', fam: ['pinks', 'bolds'],
    d: ['Inspired by the soft beauty of blooming petals at dusk. Elegant and effortlessly chic, this shade strikes the perfect balance between subtle and striking — an ideal choice for everyday wear as well as special occasions.',
        'Its lightweight liquid formula glides on effortlessly, delivering intense colour payoff with a comfortable matte finish that stays put for hours without feeling heavy or drying.'],
    x: 'A soft rosy shade that complements a variety of skin tones', end: 'A graceful shade that blooms beautifully from day to night.' },
  { n: 'Chocolate Obsessed', slug: 'chocolate-obsessed', c: '#743433', t: 'Deep chocolate brown', fam: ['browns', 'bolds'],
    d: ['A decadent chocolate brown crafted for those who love rich, indulgent hues. Deep, luxurious and irresistibly chic, this statement colour adds warmth and sophistication to every look.',
        'Its lightweight liquid formula glides on effortlessly, delivering intense colour payoff with a comfortable matte finish that stays put for hours without feeling heavy or drying.'],
    x: 'A luxurious chocolate brown that makes a bold yet sophisticated statement', end: 'Some cravings are simply too beautiful to resist.' },
  { n: 'Shocking Pink', slug: 'shocking-pink', c: '#AD4F62', t: 'Vibrant statement pink', fam: ['pinks', 'bolds'],
    d: ['A vibrant, electrifying pink made to turn heads. Bold, playful and unapologetically confident — for girls’ nights out, festive celebrations, or any day you want your lips to do the talking.',
        'Its lightweight liquid formula glides on effortlessly, delivering intense colour payoff with a comfortable matte finish that stays put for hours without feeling heavy or drying.'],
    x: 'A bold, vibrant pink that instantly brightens any look', end: 'Confidence looks best when worn boldly.' },
];
S.forEach((s, i) => { s.i = i; s.love = [...LOVE, s.x]; s.price = 520; s.mrp = 650; });
const FAM = { nudes: 'Nudes', pinks: 'Pinks', browns: 'Browns', bolds: 'Bolds' };

/* preview-site quotes only: the Shopify build leaves the reviews panel out until real Judge.me reviews exist */
const REV = [
  { q: 'Finally a nude that doesn’t make me look washed out. Wore it through a full shaadi day.', s: 'Nude Eclipse' },
  { q: 'Survived chai, lunch and a forty-minute metro ride. Barely needed a touch-up.', s: 'Bronze Flame' },
  { q: 'Matte without the cracked-lip feeling. I forget I’m wearing it.', s: 'Miss Mauve' },
];
const FAQ = [
  ['Is it drying?', 'Not at all. It’s a soft matte — lightweight, comfy and non-crusty all day.'],
  ['How long does it last?', 'Up to 16 hours — through coffee dates, office hours, weddings and random life drama, with minimal touch-ups.'],
  ['Is it transfer-proof?', 'Mostly, yes. It stays put really well, though oily food can test the formula.'],
  ['Is it waterproof?', 'Yes — sweat, humidity and hot-girl summers approved.'],
  ['Can I return or exchange?', 'For hygiene reasons, opened beauty products can’t be returned. If your order arrives damaged or incorrect, we’ll fix it as soon as possible.'],
];

/* ---- helpers ---- */
const $ = id => document.getElementById(id);
const fmt = n => '₹' + n.toLocaleString('en-IN');
const lip = (s, w) => `/images-hd/lips/${s.slug}-${w}.webp`;            // on-lip swatch 900 / 1600
const pk = (s, w, v = '') => `/images-hd/products/${s.slug}${v}-${w}.webp`; // pack shot 400 / 800 / 1400 (v = '-open')
const img = (n, ws) => ({ src: `/images-hd/campaign/${n}-${ws[1] || ws[0]}.webp`, srcset: ws.map(w => `/images-hd/campaign/${n}-${w}.webp ${w}w`).join(', ') });
const wa = t => CFG.WA_NUMBER ? `https://wa.me/${CFG.WA_NUMBER}?text=${encodeURIComponent(t)}` : '/design-2/contact';
const bySlug = slug => S.find(s => s.slug === slug);
const byName = n => S.find(s => s.n === n) || S[0];
const url = {
  shop: '/design-2/shop', fam: f => '/design-2/shop?family=' + f, shade: s => '/design-2/shades/' + s.slug, trio: '/design-2/trio',
  trioWith: s => '/design-2/trio?with=' + s.slug, about: '/design-2/about', contact: '/design-2/contact', help: '/design-2/help', finder: '/design-2/find-your-shade',
};
const eta = new Date(Date.now() + CFG.DELIVERY_DAYS * 864e5).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
const path = location.pathname.replace(/\.html$/, '').replace(/\/$/, '') || '/';
const cur = href => (href === path ? ' aria-current="page"' : '');
const LOGO = '/images-hd/brand/logo-600.webp';

/* ---- product card (used on Home, Shop and product pages): HD pack shot on white, lip photo on hover ---- */
const card = (s, i = 0) => `
<article class="pg-it rv" role="listitem" data-fam="${s.fam.join(' ')}" style="--d:${(i % 4) * 70}ms">
  <a class="pg-im" href="${url.shade(s)}" aria-label="${s.n} — view shade">
    <img src="${pk(s, 800)}" srcset="${pk(s, 800)} 800w, ${pk(s, 1400)} 1400w" sizes="(max-width:900px) 50vw, 25vw" alt="${s.n} liquid matte lipstick" loading="lazy">
    <img class="pg-alt" src="${lip(s, 900)}" srcset="${lip(s, 900)} 900w, ${lip(s, 1600)} 1600w" sizes="(max-width:900px) 50vw, 25vw" alt="${s.n} colour preview on lips" loading="lazy">
    ${s.tag ? `<span class="pg-tag ui">${s.tag}</span>` : ''}
  </a>
  <div class="pg-meta">
    <div><h3><a href="${url.shade(s)}">${s.n}</a></h3><p>${s.t}</p></div>
    <span class="pg-pr">${fmt(s.price)}<s>${fmt(s.mrp)}</s></span>
  </div>
  <button class="pg-add ui" data-add="${s.i}" aria-label="Add ${s.n} to bag"${s.av === false ? ' disabled' : ''}>${s.av === false ? 'Sold out' : 'Add to bag'}</button>
</article>`;

/* ---- Lip N Cheek Tint: shown only when the store has the product (window.MB_TINT from the Shopify layout).
   On the local preview and the Vercel demo a sample stands in so the page can be reviewed. ---- */
const TINT = window.MB_TINT || (/^(localhost|127\.)|\.vercel\.app$/.test(location.hostname) ? { u: '/design-2/tint', t: 'Lip N Cheek Tint', mrp: 599, pr: 539, av: true, im: [], v: ['Rosè', 'Chèrie', 'Caramelle', 'Toffeè'].map((t, id) => ({ id, t, av: true })), sample: true } : null);
// the 4 shades: names as printed on the pack, dot = colour of the stick in the catalogue photo
const TINT_S = [
  { s: 'rose', n: 'Rosè', c: '#BB3C4D', b: '#722842', d: 'Rosy pink' },
  { s: 'cherie', n: 'Chèrie', c: '#A6021F', b: '#78182B', d: 'Juicy red' },
  { s: 'caramelle', n: 'Caramelle', c: '#C44C32', b: '#8F4732', d: 'Soft caramel' },
  { s: 'toffee', n: 'Toffeè', c: '#77201F', b: '#5C2E2B', d: 'Deep toffee brown' },
];
const tintKey = t => t.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase();
const tintShade = t => TINT_S.find(x => x.s === tintKey(t));
if (TINT) TINT.v.forEach(v => { v.s = tintShade(v.t); });
const TINT_ON = !!TINT && TINT.v.every(v => v.s);   // photos exist for every shade on sale
const tintUrl = s => `${TINT.u}${TINT.u.includes('?') ? '&' : '?'}shade=${s}`;
const tp = (s, n, w) => `/images-hd/tints/${s}-${n}-${w}.webp`; // 1 open + cap, 2 closed, 3 stick, 4 stick + box, 5 box, cut = 1 without background (480, 900) / 480 900 1200
const tpic = (x, n, sizes, lazy = true) => `<img src="${tp(x.s, n, 900)}" srcset="${tp(x.s, n, 480)} 480w, ${tp(x.s, n, 900)} 900w, ${tp(x.s, n, 1200)} 1200w" sizes="${sizes}" width="900" height="1125" alt="Lip N Cheek Tint in ${x.n}${['', ', open, with its cap', '', ', the stick', ' with its box', ', the box'][n]}"${lazy ? ' loading="lazy"' : ''}>`;
const TINT_DEAL = { 2: 829, 3: 1199 };   // bundle prices: the matching automatic discounts live in Shopify
const TINT_USP = [
  ['Everyday makeup', 'Made for the days you want a little colour and no fuss.'],
  ['Lightweight, non-sticky, hydrating', 'A comfortable formula you can forget you’re wearing.'],
  ['Long-lasting colour', 'One application that keeps going.'],
  ['No brush, no blender', 'Simply tap and blend with your fingers.'],
  ['Natural blush on cheeks', 'A soft flush that looks like your own.'],
  ['Hydrated, pink-tinted lips', 'Leaves lips looking hydrated with a natural pink tint.'],
];
const tintSrc = (u, w) => u.replace(/width=\d+/, 'width=' + w);
/* ---- THE RANGE: one list of every product line. The menu, Home ("Shop by product" + one section each)
   and the Shop page all read it, so a new product is added here or, with no code, in Shopify:
   give the product the tag "range" and it arrives through window.MB_MORE. ---- */
const cdnPic = (u, alt, sizes) => `<img src="${tintSrc(u, 900)}" srcset="${tintSrc(u, 480)} 480w, ${tintSrc(u, 900)} 900w, ${tintSrc(u, 1200)} 1200w" sizes="${sizes}" alt="${alt}" loading="lazy">`;
const many = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const RANGE = [{
  key: 'lipstick', n: 'Liquid Matte', e: 'Lipstick', u: '/design-2/shop#lipstick', count: many(S.length, 'shade'), pr: S[0].price, mrp: S[0].mrp, deal: 'Any 3 for ₹999', tone: '#F3DCDC',
  p: 'Up to 16-hour, waterproof matte, built around Indian undertones.', pic: z => `<img src="${pk(bySlug('nude-eclipse'), 800)}" sizes="${z}" alt="Monèshrey liquid matte lipstick" loading="lazy">`,
}];
if (TINT) RANGE.push({
  key: 'tint', n: 'Lip N Cheek', e: 'Tint', u: TINT.u, tag: 'New', eye: 'New · Launch offer', count: many(TINT.v.length, 'shade'), pr: TINT.pr, mrp: TINT.mrp, cta: 'Shop the tint', tone: '#F6E3DD', h: 'One stick. <em>Lips and cheeks.</em>', eye2: 'New · Lip N Cheek Tint',
  how: [['Dot', 'a little on cheeks or lips'], ['Tap', 'with your fingertips'], ['Blend', 'until it looks natural']],
  deal: `2 tints ${fmt(TINT_DEAL[2])} · 3 tints ${fmt(TINT_DEAL[3])}`,
  p: `One tint for lips and cheeks${TINT.v.length > 1 ? `, in ${TINT.v.length} shades` : ''}. Lightweight, non-sticky and hydrating. Just tap and blend with your fingers.`,
  v: TINT.v.map((v, i) => ({ id: v.id, av: v.av, n: v.s ? v.s.n : v.t, d: v.s ? v.s.d : '', c: v.s ? v.s.c : '', b: v.s ? v.s.b : '', cut: TINT_ON ? `<img src="${tp(v.s.s, 'cut', 900)}" srcset="${tp(v.s.s, 'cut', 480)} 480w, ${tp(v.s.s, 'cut', 900)} 900w" sizes="(max-width:900px) 84vw, 46vw" width="900" height="862" alt="Lip N Cheek Tint in ${v.s.n}, open, with its cap" loading="lazy" draggable="false">` : '', u: TINT_ON ? tintUrl(v.s.s) : TINT.u,
    pic: (z, k = 1) => TINT_ON ? tpic(v.s, k, z) : TINT.im.length ? cdnPic(TINT.im[i] || TINT.im[0], TINT.t, z) : '' })),
});
(window.MB_MORE || []).forEach(m => { const w = m.t.trim().split(' '), e = w.pop(); RANGE.push({
  key: m.h, n: w.join(' '), e, u: m.u, tag: 'New', eye: 'New', count: m.v.length > 1 ? many(m.v.length, 'shade') : '', pr: m.pr, mrp: m.mrp, cta: 'Shop now', tone: '#EFE4DC', deal: '', p: m.d,
  v: m.v.map(v => ({ id: v.id, av: v.av, n: v.t === 'Default Title' ? m.t : v.t, d: '', c: '', u: m.u + '?variant=' + v.id, pic: z => v.im || m.im ? cdnPic(v.im || m.im, m.t, z) : '' })),
}); });
RANGE.forEach(r => { r.pic = r.pic || r.v[0].pic; r.name = `${r.n ? r.n + ' ' : ''}<em>${r.e}</em>`; r.t = `${r.n} ${r.e}`.trim(); r.off = r.mrp > r.pr ? Math.round((1 - r.pr / r.mrp) * 100) : 0; });
const NEWER = RANGE.slice(1);                    // everything after the lipstick, newest last
const MULTI = NEWER.length > 0;
const price = r => `<p class="pf-pr"><b>${fmt(r.pr)}</b>${r.off ? `<s>${fmt(r.mrp)}</s><span>${r.off}% off</span>` : ''}</p>`;
// Home: the range banner. Each shade: circle centre (x, y) and the printed name (left, top, width, height), all in % of the laptop picture.
// Laptop: circle and name open the shade. Phones: the circle shows the name under the picture, with a Shop link, so a swipe never opens a page.
const DUO = [['chocolate-obsessed', 26.65, 37.93, 17, 25.47, 14.5, 9.32], ['shocking-pink', 60.9, 20.85, 62.5, 17.48, 17.5, 6.21], ['nude-eclipse', 78.81, 57.62, 80, 50.31, 15.5, 6.65], ['cherie', 21.44, 73.16, 11.5, 73.38, 8.5, 7.1], ['caramelle', 51.06, 92.26, 36.5, 90.24, 12.7, 6.65], ['rose', 82.1, 83.48, 83.5, 80.04, 6.5, 6.21]];
const duo = () => { if (!TINT) return ''; const d = img('range', [1000, 1600, 2400]), m = img('rangem', [800, 1200]); return `<section class="duo" aria-label="Lipstick and tint">
  <div class="duo-tx"><h2 class="disp">Tap it. <em>Steal the scene.</em></h2>
    <p>Matte lips that outlast the party. Cheeks that blush on cue. Everything your pouch was missing.</p>
    <div class="act"><a class="pill solid" href="/design-2/shop">Shop all</a><a class="pill" href="${TINT.u}">Meet the tint</a></div></div>
  <div class="duo-im"><picture><source media="(max-width:900px)" srcset="${m.srcset}" sizes="100vw"><img src="${d.src}" srcset="${d.srcset}" sizes="68vw" width="2400" height="1686" loading="lazy" alt="The Monèshrey range: liquid matte lipsticks in Chocolate Obsessed, Shocking Pink and Nude Eclipse with Lip N Cheek Tints in Chèrie, Caramelle and Rosè"></picture>${DUO.map(([k, cx, cy, l, t, w, h]) => { const x = bySlug(k), v = TINT.v.find(q => q.s && q.s.s === k); if (!x && !v) return ''; const u = x ? url.shade(x) : tintUrl(k), n = x ? x.n : v.s.n;
    return `<a class="duo-n" href="${u}" tabindex="-1" aria-hidden="true" draggable="false" style="left:${l}%;top:${t}%;width:${w}%;height:${h}%"></a><a class="duo-c" href="${u}" draggable="false" aria-label="${n}" data-d="${x ? x.t : v.s.d}" style="--x:${cx}%;--m:${((cx * 24 - 60) / 23).toFixed(2)}%;--y:${cy}%;--t:${x ? x.c : v.s.c}"></a>`; }).join('')}</div>
  <p class="duo-cap" id="duoCap" aria-live="polite"><span class="ui">Tap a circle to see the shade</span></p></section>`; };
// Home: a product's own section. One full-width stage in the shade's deep tone, its name huge behind the product. Picking a shade (or swiping) changes the stage.
const feature = r => `<section class="stg" aria-label="${r.t}" data-stg="${r.key}" style="--b:${r.v[0].b || '#3A1216'}">
  <div class="stg-top"><span class="ui eyebrow">${r.eye2 || r.eye}</span><h2 class="disp">${r.h || r.name}</h2></div>
  <div class="stg-mid">${r.v.map((v, k) => `<div class="stg-s${k ? '' : ' on'}"${k ? ' aria-hidden="true"' : ''}><span class="stg-n" aria-hidden="true" style="--w:${Math.max(4, v.n.length)}">${v.n}</span><a href="${v.u}" aria-label="View ${r.t}, ${v.n}" draggable="false"${k ? ' tabindex="-1"' : ''}>${v.cut || `<span class="stg-w">${v.pic('(max-width:900px) 84vw, 46vw')}</span>`}</a></div>`).join('')}</div>
  <div class="stg-l">${r.how ? `<ol>${r.how.map((h, k) => `<li><span class="ui">0${k + 1}</span><b>${h[0]}</b><small>${h[1]}</small></li>`).join('')}</ol>` : `<p>${r.p}</p>`}</div>
  <div class="stg-r">${r.v.length > 1 ? `<div class="stg-sh" role="radiogroup" aria-label="Shade">${r.v.map((v, k) => `<button type="button" role="radio" aria-checked="${!k}" data-k="${k}">${v.c ? `<i style="background:${v.c}"></i>` : ''}<b>${v.n}</b>${v.d ? `<small>${v.d}</small>` : ''}</button>`).join('')}</div>` : ''}
    ${price(r)}${r.deal ? `<p class="pf-deal ui">${r.deal}</p>` : ''}<a class="pill light solid" href="${r.v[0].u}">${r.cta}</a></div></section>`;
// Shop: a product's own section, one card per shade
const shelf = r => `<section class="sf" id="${r.key}" aria-label="${r.t}"><header class="sf-h"><div><h2 class="disp">${r.name}</h2>${r.p ? `<p>${r.p}</p>` : ''}</div>
  <div class="sf-b">${price(r)}${r.deal ? `<p class="pf-deal ui">${r.deal}</p>` : ''}<a class="pill" href="${r.u}">${r.key === 'tint' ? 'Choose 1, 2 or 3' : 'View details'}</a></div></header>
  <ul class="sf-g" style="--n:${Math.min(Math.max(r.v.length, 3), 4)}">${r.v.map(v => `<li><a class="sf-im" href="${v.u}" style="--t:${v.c || r.tone}">${v.pic('(max-width:900px) 46vw, 24vw')}</a><div class="sf-m"><h3><a href="${v.u}">${v.n}</a></h3>${v.d ? `<p class="ui"><i style="background:${v.c}"></i>${v.d}</p>` : ''}</div><button class="pg-add ui" type="button" data-line="${v.id}"${v.av ? '' : ' disabled'} aria-label="Add ${r.t}, ${v.n} to bag">${v.av ? 'Add to bag' : 'Sold out'}</button></li>`).join('')}</ul></section>`;
// Lipstick page: the tints as cards, same card as the lipsticks
const tintCards = () => { const r = RANGE.find(x => x.key === 'tint'), z = '(max-width:900px) 50vw, 25vw'; return r.v.slice(0, 4).map((v, i) => `
<article class="pg-it pg-t rv" role="listitem" style="--d:${i * 70}ms">
  <a class="pg-im" href="${v.u}" aria-label="${r.t} in ${v.n} — view shade">${v.pic(z)}${TINT_ON ? v.pic(z, 4).replace('<img', '<img class="pg-alt"') : ''}</a>
  <div class="pg-meta"><div><h3><a href="${v.u}">${v.n}</a></h3><p>${v.d || r.t}</p></div><span class="pg-pr">${fmt(r.pr)}${r.off ? `<s>${fmt(r.mrp)}</s>` : ''}</span></div>
  <button class="pg-add ui" type="button" data-line="${v.id}"${v.av ? '' : ' disabled'} aria-label="Add ${r.t}, ${v.n} to bag">${v.av ? 'Add to bag' : 'Sold out'}</button>
</article>`).join(''); };
const shopTabs = () => !MULTI ? '' : `<nav class="sf-tabs ui" aria-label="Jump to a product">${RANGE.map(r => `<a href="#${r.key}">${r.t}${r.count ? ` <small>${r.count}</small>` : ''}</a>`).join('')}</nav>`;
const addTint = lines => window.MB_SHOP && !TINT.sample ? addLines(lines) : note('Preview only', 'This product isn’t in the store yet', LOGO);
document.addEventListener('click', e => { const b = e.target.closest('[data-line]'); if (b) addTint([{ id: +b.dataset.line, quantity: 1 }]); });

/* ---- header (hero overlay on Home, sticky bar elsewhere) ---- */
const BURGER = '<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true"><path d="M3 6.5h18M3 12h18M3 17.5h18"/></svg>';
const navL = `<button class="menu ui" aria-label="Open menu" aria-controls="drawer" aria-expanded="false">${BURGER}</button>
  ${MULTI ? `<div class="dd dd-s"><a href="/design-2/shop"${cur('/design-2/shop')}>Shop</a><div class="dd-m ui">${RANGE.map(r => `<a href="${r.u}">${r.t}<small>${r.tag || r.count}</small></a>`).join('')}<a href="/design-2/shop">Shop all</a></div></div>` : `<a href="/design-2/shop"${cur('/design-2/shop')}>Shop</a>`}
  <a href="/design-2/trio"${cur('/design-2/trio')}>The Trio</a>`;
const navR = `<a href="/design-2/about"${cur('/design-2/about')}>About</a>
  <div class="dd"><button type="button" aria-haspopup="true">Help</button><div class="dd-m ui"><a href="/design-2/contact">Contact us</a><a href="/design-2/help#track">Track order</a><a href="/design-2/help#returns">Returns</a><a href="/design-2/help">Help centre</a></div></div>
  <a class="fys" href="/design-2/find-your-shade"${cur('/design-2/find-your-shade')}>Find your shade</a>
  <a class="bagl" href="#" data-bag aria-controls="bagD">Bag (<span class="bc">0</span>)</a>`;
document.querySelectorAll('[data-nav]').forEach(el => {
  el.innerHTML = `<div class="l">${navL}</div><a class="logo" href="/design-2/" aria-label="Monèshrey home"><img src="${LOGO}" alt="Monèshrey Beauty" width="140" height="30"></a><div class="r">${navR}</div>`;
});

/* ---- body-level chrome: mini header (home), drawers, toast, WhatsApp ---- */
const isHome = document.body.dataset.page === 'home';
const chrome = `
${isHome ? `<div class="mini ui" id="mini"><button class="mm ui" aria-label="Open menu" aria-controls="drawer" aria-expanded="false">${BURGER}</button><img src="${LOGO}" alt="Monèshrey" width="94" height="20"><a href="/design-2/shop">Shop</a><a href="/design-2/find-your-shade">Find your shade</a><a href="/design-2/trio">The Trio</a><a class="bag" href="#" data-bag aria-controls="bagD">Bag <span class="bc">0</span></a></div>` : ''}
<a class="wa ui" id="waF" href="#" target="_blank" rel="noopener" aria-label="Ask us"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm3 6.5h10v-1.5H7Zm0 3.5h7v-1.5H7Z"/></svg><span>Confused about your shade? Ask us</span></a>
<div class="drawer" id="drawer" role="dialog" aria-modal="true" aria-label="Menu" inert>
  <div class="dr-in">
    <div class="dr-top"><img src="${LOGO}" alt="Monèshrey"><button class="ui" data-close>Close</button></div>
    <nav class="dr-nav">
      <a href="/design-2/shop">Shop all <span>${MULTI ? many(RANGE.length, 'product') : '8 shades'}</span></a>
      ${MULTI ? RANGE.map(r => `<a class="dr-p" href="${r.u}">${r.t} <span>${r.tag || r.count}</span></a>`).join('') : ''}
      <a href="/design-2/find-your-shade">Find your shade <span>Quiz</span></a>
      <a href="/design-2/trio">The Trio <span>3 for ₹999</span></a>
      <a href="/design-2/about">Our story</a>
      <a href="/design-2/help">Help</a>
    </nav>
    <div class="dr-sub ui"><a href="/design-2/contact">Contact</a><a href="/design-2/help#track">Track order</a><a href="/design-2/help#returns">Returns</a><a href="${CFG.INSTAGRAM}">Instagram</a></div>
    <a class="pill solid" href="/design-2/trio">Any 3 shades for ₹999</a>
  </div>
</div>
<div class="drawer right" id="bagD" role="dialog" aria-modal="true" aria-label="Your bag" inert>
  <div class="dr-in">
    <div class="dr-top"><span class="disp bag-h">Your <em>bag</em><small class="ui" id="bagN"></small></span><button class="ui" data-close>Close</button></div>
    <div class="ship"><p class="ui" id="shipT"></p><div class="bar"><i id="shipBar"></i></div></div>
    <div class="items" id="bagItems"></div>
    <a class="upsell" id="upsell" href="/design-2/trio" hidden><span>Any 3 shades for <b>₹999</b> — build your trio</span><span aria-hidden="true">→</span></a>
    <div class="bag-ft" id="bagFt">
      <div class="tot"><span class="ui">Subtotal</span><b id="bagTot">₹0</b></div>
      <a class="pill solid" href="${CFG.CHECKOUT}">Checkout</a>
      <ul class="assure ui"><li>Free shipping across India</li><li>Delivered in 3–7 business days</li><li>Secure checkout</li></ul>
    </div>
  </div>
</div>
<div class="toast" id="toast" role="status"><img id="tImg" alt="Added to your bag"><div><b id="tT"></b><small id="tS"></small></div></div>`;
document.body.insertAdjacentHTML('beforeend', chrome);

/* ---- footer ---- */
const foot = $('site-foot');
if (foot) foot.outerHTML = `
<section class="panel wordmark" aria-hidden="true"><div class="wm"></div><div class="tl ui"><span>Made for Indian skin</span><span>Liquid matte · 8 shades</span></div></section>
<footer class="panel foot">
  <div class="news">
    <div><h3 class="disp">Join the <em>list</em></h3><p>Sign up to unlock any 3 shades for ₹999, plus first dibs on new drops.</p></div>
    <div>
      <!-- Posts to Shopify's built-in customer (newsletter) form; on the Shopify theme replace with {% form 'customer' %} -->
      <form id="news" method="post" action="https://moneshrey.in/contact#contact_form" accept-charset="UTF-8" target="_blank">
        <input type="hidden" name="form_type" value="customer"><input type="hidden" name="utf8" value="✓"><input type="hidden" name="contact[tags]" value="newsletter">
        <input type="email" name="contact[email]" id="email" required placeholder="Email address" aria-label="Email address" autocomplete="email">
        <button class="pill solid" type="submit">Subscribe</button>
      </form>
      <div class="ok" id="ok" role="status"></div>
      
    </div>
  </div>
  <div class="cols">
    <div><h4>Shop</h4><ul><li><a href="/design-2/shop">Shop all shades</a></li><li><a href="/design-2/find-your-shade">Find your shade</a></li><li><a href="/design-2/trio">The Trio — 3 for ₹999</a></li></ul></div>
    <div><h4>Discover</h4><ul><li><a href="/design-2/find-your-shade">Find your shade</a></li><li><a href="/design-2/about">Our story</a></li><li><a href="/design-2/#reviews">Reviews</a></li><li><a href="${CFG.INSTAGRAM}">Instagram</a></li></ul></div>
    <div><h4>Help</h4><ul><li><a href="/design-2/contact">Contact us</a></li><li><a href="/design-2/help#track">Track order</a></li><li><a href="/design-2/help#shipping">Shipping</a></li><li><a href="/design-2/help#returns">Returns &amp; exchange</a></li><li><a href="/design-2/help#cancellation">Cancellation</a></li></ul></div>
    <div><h4>Official</h4><ul><li><a href="/design-2/help#privacy">Privacy policy</a></li><li><a href="/design-2/help#terms">Terms &amp; conditions</a></li></ul><h4 style="margin-top:28px">Follow us</h4><div class="soc"><a href="${CFG.INSTAGRAM}" target="_blank" rel="noopener" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.9"><rect x="3.2" y="3.2" width="17.6" height="17.6" rx="5"/><circle cx="12" cy="12" r="4.1"/></g><circle cx="17" cy="7" r="1.25"/></svg></a><a href="https://www.facebook.com/p/MoneShrey-61593633786001/" target="_blank" rel="noopener" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3A21 21 0 0 0 14.3 4c-2.3 0-3.9 1.4-3.9 4v2.3H7.8v3h2.6V21h3.1Z"/></svg></a></div></div>
  </div>
  <div class="legal"><span>© 2026 Monèshrey Beauty</span><span>Made for Indian skin · Waterproof · Cruelty free</span></div>
</footer>`;
const news = $('news');
if (news) news.addEventListener('submit', () => { $('ok').textContent = 'You’re in — your 3 for ₹999 code is on its way.'; setTimeout(() => { $('email').value = ''; }, 0); });

/* ---- toast ---- */
let tt;
const note = (title, sub, im) => { $('tT').textContent = title; $('tS').textContent = sub; $('tImg').src = im; $('toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('toast').classList.remove('on'), 2600); };

/* ---- drawers ---- */
const mkDrawer = (el, openers) => {
  let lastF;
  const open = () => { if (el.classList.contains('on')) return; lastF = document.activeElement; el.inert = false; el.classList.add('on'); document.body.style.overflow = 'hidden'; openers.forEach(b => b.setAttribute('aria-expanded', 'true')); setTimeout(() => { const f = el.querySelector('[data-close]'); f && f.focus(); }, 60); };
  const close = () => { if (!el.classList.contains('on')) return; el.classList.remove('on'); el.inert = true; document.body.style.overflow = ''; openers.forEach(b => b.setAttribute('aria-expanded', 'false')); lastF && lastF.focus && lastF.focus(); };
  openers.forEach(b => b.addEventListener('click', e => { e.preventDefault(); open(); }));
  el.addEventListener('click', e => { if (e.target === el || e.target.closest('[data-close]') || e.target.closest('a')) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  return { open, close };
};
const menu = mkDrawer($('drawer'), [...document.querySelectorAll('.menu,.mm')]);
matchMedia('(min-width:901px)').addEventListener('change', e => { if (e.matches) menu.close(); });
const bagD = mkDrawer($('bagD'), [...document.querySelectorAll('[data-bag]')]);

/* ---- sign-up pop-up (brief): after a delay or when leaving the page; never over the first screen on a phone; once per visitor ---- */
let popSeen = false;
try { popSeen = !!localStorage.getItem('mb_pop'); } catch (e) { popSeen = false; }
if (!popSeen && CFG.POPUP_DELAY) {
  document.body.insertAdjacentHTML('beforeend', `
<div class="drawer pop" id="pop" role="dialog" aria-modal="true" aria-labelledby="popH" inert>
  <div class="pop-in">
    <div class="pop-img"><img src="/images-hd/campaign/trio-800.webp" alt="Three Monèshrey liquid lipsticks for ₹999"></div>
    <div class="pop-tx">
      <button class="pop-x" data-close aria-label="Close">×</button>
      <span class="ui eyebrow">Join the list</span>
      <h2 class="disp" id="popH">${CFG.POPUP_OFFER}</h2>
      <p>New shades first, shade advice and members-only offers. No spam, unsubscribe any time.</p>
      <!-- Posts to Shopify's customer form; on the Shopify theme replace with {% form 'customer' %} -->
      <form id="popF" class="pop-f" method="post" action="https://moneshrey.in/contact#contact_form" accept-charset="UTF-8" target="_blank">
        <input type="hidden" name="form_type" value="customer"><input type="hidden" name="contact[tags]" value="newsletter,popup">
        <input type="email" name="contact[email]" required placeholder="Email address" aria-label="Email address" autocomplete="email">
        <input type="tel" name="contact[phone]" placeholder="WhatsApp number (optional)" aria-label="WhatsApp number (optional)" autocomplete="tel">
        <button class="pill solid" type="submit">Claim my offer</button>
      </form>
      <p class="ok" id="popOk" role="status"></p>
      <button class="pop-no ui" data-close>No thanks</button>
    </div>
  </div>
</div>`);
  const pop = $('pop'), popD = mkDrawer(pop, []);
  let fired = false, timeUp = false;
  const isPhone = matchMedia('(max-width:600px)').matches;
  const fire = () => {
    if (fired || document.querySelector('.drawer.on, .vw.on')) return;
    fired = true; popD.open();
    try { localStorage.setItem('mb_pop', '1'); } catch (e) { /* private mode */ }
  };
  setTimeout(() => { timeUp = true; if (!isPhone || scrollY > innerHeight * 0.9) fire(); }, CFG.POPUP_DELAY * 1000);
  if (isPhone) addEventListener('scroll', () => { if (timeUp && scrollY > innerHeight * 0.9) fire(); }, { passive: true });
  else document.addEventListener('mouseout', e => { if (!e.relatedTarget && e.clientY <= 0) fire(); });
  $('popF').addEventListener('submit', () => { $('popOk').textContent = 'Thank you — your welcome offer is on its way.'; });
}

/* ---- bag (saved in this browser so it follows you between pages) ---- */
let bag = [];
try { bag = JSON.parse(localStorage.getItem('mb_bag') || '[]'); } catch (e) { bag = []; }
const saveBag = () => { try { localStorage.setItem('mb_bag', JSON.stringify(bag)); } catch (e) { /* private mode */ } };
const drawBag = () => {
  const n = bag.reduce((a, b) => a + b.qty, 0), tot = bag.reduce((a, b) => a + b.price * b.qty, 0);
  document.querySelectorAll('.bc').forEach(e => { e.textContent = n; });
  $('bagN').textContent = n ? `${n} item${n > 1 ? 's' : ''}` : '';
  $('bagTot').textContent = fmt(tot);
  $('bagFt').hidden = !n;
  $('upsell').hidden = !bag.some(b => !b.trio);
  const ship = $('shipT').parentElement; ship.hidden = !CFG.FREE_SHIP || !n;
  if (CFG.FREE_SHIP) { $('shipT').textContent = tot >= CFG.FREE_SHIP ? 'You’ve unlocked free shipping' : `You’re ${fmt(CFG.FREE_SHIP - tot)} away from free shipping`; $('shipBar').style.width = Math.min(100, tot / CFG.FREE_SHIP * 100) + '%'; }
  $('bagItems').innerHTML = n ? bag.map(b => `
  <div class="it"><img src="${b.img}" alt="${b.n}"><div><b>${b.n}</b><small>${b.sub}</small>
    <div class="qty"><button data-k="${b.k}" data-d="-1" aria-label="Decrease quantity">−</button><span>${b.qty}</span><button data-k="${b.k}" data-d="1" aria-label="Increase quantity">+</button></div></div>
    <div class="pr">${fmt(b.price * b.qty)}<s>${fmt(b.mrp * b.qty)}</s><button class="rm" data-k="${b.k}">Remove</button></div></div>`).join('')
    : `<div class="empty"><span class="disp">Your bag is <em>empty</em></span><span>Eight shades, made for Indian skin.</span><a class="pill" href="/design-2/shop">Shop all shades</a></div>`;
};
$('bagItems').addEventListener('click', e => {
  const b = e.target.closest('[data-k]'); if (!b) return; const it = bag.find(x => x.k === b.dataset.k); if (!it) return;
  if (b.classList.contains('rm')) it.qty = 0; else it.qty += +b.dataset.d; bag = bag.filter(x => x.qty > 0); saveBag(); drawBag();
});
const addItem = (it, qty = 1) => { const f = bag.find(b => b.k === it.k); f ? f.qty += qty : bag.push({ ...it, qty }); saveBag(); drawBag(); bagD.open(); };
const addShade = (i, qty = 1) => { const s = S[i]; addItem({ k: 's' + i, n: s.n, sub: s.t, img: pk(s, 400), price: s.price, mrp: s.mrp }, qty); };
const addTrio = ids => addItem({ k: 'trio:' + [...ids].sort().join('-'), trio: true, n: 'The Trio', sub: ids.map(i => S[i].n).join(' · '), img: pk(S[ids[0]], 400), price: 999, mrp: 1950 });
const addPair = (i, v) => { addShade(i); addItem({ k: 'tint:' + v.s.s, n: 'Lip N Cheek Tint', sub: v.s.n, img: tp(v.s.s, '1', 480), price: TINT.pr, mrp: TINT.mrp }); }; /* one lipstick + one tint */
drawBag();
document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) { e.preventDefault(); addShade(+b.dataset.add); } });

/* ---- WhatsApp button: appears once you scroll ---- */
const waF = $('waF');
const waMsg = () => { const s = window.MB_SLUG && S.find(x => x.slug === window.MB_SLUG); return s ? `Hi Monèshrey! I have a question about ${s.n}.` : `Hi Monèshrey! I'm confused about my shade, can you help?`; };
waF.href = wa(waMsg());
if (!CFG.WA_NUMBER) waF.removeAttribute('target');
const waOn = new Set(), waO = new IntersectionObserver(es => { es.forEach(e => waOn[e.isIntersecting ? 'add' : 'delete'](e.target)); waF.classList.toggle('sm', waOn.size > 0); waF.classList.toggle('hid', [...waOn].some(x => x.matches('.trio2'))); }, { rootMargin: '-35% 0px -20% 0px' });
document.querySelectorAll('.stg, .trio2, .duo').forEach(x => waO.observe(x));   // icon only over the tint section and the offers
const heroEl = $('hero');
if (heroEl) new IntersectionObserver(([en]) => waF.classList.toggle('on', !en.isIntersecting)).observe(heroEl);
else { const t = () => waF.classList.toggle('on', scrollY > 320); addEventListener('scroll', t, { passive: true }); t(); }

/* ---- scroll reveals ---- */
const io = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: .15 });
const reveal = root => (root || document).querySelectorAll('.rv:not(.in),.reveal:not(.in)').forEach(el => io.observe(el));
reveal();

/* ---- shared snippets ---- */
const reviewsHTML = () => REV.map(r => { const s = byName(r.s); return `<figure class="q"><span class="st" aria-label="5 out of 5 stars">★★★★★</span><blockquote>“${r.q}”</blockquote><figcaption class="ui"><i style="background:${s.c}"></i>Verified buyer · ${s.n}</figcaption></figure>`; }).join('');
const faqHTML = (list = FAQ, openFirst = true) => list.map((q, i) => `<details${i || !openFirst ? '' : ' open'}><summary>${q[0]}<span>+</span></summary><p>${q[1]}</p></details>`).join('');
const pic = (el, n, sizes, ws) => { const o = img(n, ws); el.sizes = sizes; el.srcset = o.srcset; el.src = o.src; };

const fill = (k, html) => document.querySelectorAll(`[data-${k}]`).forEach(e => { if (html) e.outerHTML = html; else e.remove(); });
fill('duo', duo()); fill('features', NEWER.map(feature).join('')); fill('shelves', NEWER.map(shelf).join('')); fill('shoptabs', shopTabs());
document.querySelectorAll('[data-stg]').forEach(el => { const r = RANGE.find(x => x.key === el.dataset.stg), sl = [...el.querySelectorAll('.stg-s')], bt = [...el.querySelectorAll('[data-k]')], mid = el.querySelector('.stg-mid'); let k = 0, x0 = 0, y0 = 0, moved = false;
  const show = n => { k = (n + sl.length) % sl.length; const v = r.v[k]; el.style.setProperty('--b', v.b || '#3A1216'); el.querySelector('.stg-r > .pill').href = v.u;
    sl.forEach((s, q) => { s.classList.toggle('on', q === k); s.toggleAttribute('aria-hidden', q !== k); if (q !== k) s.setAttribute('aria-hidden', 'true'); s.querySelector('a').tabIndex = q === k ? 0 : -1; }); bt.forEach((b, q) => b.setAttribute('aria-checked', q === k)); };
  bt.forEach((b, q) => b.addEventListener('click', () => show(q)));
  mid.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; moved = false; });
  const end = e => { const dx = e.clientX - x0; if (!x0) return; moved = Math.hypot(dx, e.clientY - y0) > 10; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - y0)) show(k + (dx < 0 ? 1 : -1)); x0 = 0; };
  mid.addEventListener('pointerup', end); mid.addEventListener('click', e => { if (moved) e.preventDefault(); }, true); });
const duoIm = document.querySelector('.duo-im');
if (duoIm) { let px = 0, py = 0; duoIm.addEventListener('pointerdown', e => { px = e.clientX; py = e.clientY; });
  duoIm.addEventListener('click', e => { const a = e.target.closest('a'); if (!a) return; if (e.detail && Math.hypot(e.clientX - px, e.clientY - py) > 10) { e.preventDefault(); return; }
    if (!matchMedia('(max-width:900px)').matches) return; e.preventDefault();
    duoIm.querySelectorAll('.duo-c').forEach(c => c.classList.toggle('on', c === a)); $('duoCap').innerHTML = `<i style="background:${a.style.getPropertyValue('--t')}"></i><b>${a.getAttribute('aria-label')}</b><small>${a.dataset.d}</small><a class="lnk" href="${a.getAttribute('href')}">Shop <span aria-hidden="true">→</span></a>`; }); }
window.MB = { tintUrl, tp, tintCards, MULTI, tintSrc, TINT_ON, tpic, TINT, TINT_DEAL, TINT_USP, addTint, CFG, S, FAM, REV, FAQ, $, fmt, lip, pk, img, pic, wa, url, bySlug, byName, eta, card, note, addItem, addShade, addTrio, addPair, openBag: () => bagD.open(), reviewsHTML, faqHTML, reveal };
})();
