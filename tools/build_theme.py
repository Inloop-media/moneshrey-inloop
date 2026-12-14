"""Build a Shopify theme from repo/design-2 (Monèshrey revamp).

Usage: python -I build_theme.py <repo> <out>
Re-run after any change to design-2; it rebuilds <out> from scratch.
Preview routes use existing store pages with ?view= so no store data changes are needed
before launch (see ROUTES).
"""
import json, re, shutil, sys
from pathlib import Path

REPO, OUT = Path(sys.argv[1]), Path(sys.argv[2])
D2 = REPO / 'design-2'

# Where each design-2 page lives on Shopify. Pages use existing store pages + an alternate
# template (?view=), so nothing in the store has to change for the draft preview.
ROUTES = {
    'home': '/',
    'shop': '/collections/all',
    'trio': '/pages/offers-page',          # the store's existing "Offers" page (3 for 999)
    'about': '/pages/contact',             # the store's existing "About Us" page
    'contact': '/pages/contact-us',        # the store's existing "Contact Us" page
    'help': '/pages/help',                 # store page created 2026-12-11
    'finder': '/pages/find-your-shade',    # store page created 2026-12-11
}
# store page handle -> which design-2 template renders it (page.liquid dispatches on page.handle)
HANDLES = {'contact': 'page.about.liquid', 'contact-us': 'page.contact.liquid', 'offers-page': 'page.trio.liquid',
           'help': 'page.help.liquid', 'find-your-shade': 'page.finder.liquid'}
PAGES = {  # design-2 file -> (template file, data-page key)
    'index.html': ('index.liquid', 'home'),
    'shop.html': ('collection.liquid', 'shop'),
    'product.html': ('product.liquid', 'product'),
    'trio.html': ('page.trio.liquid', 'trio'),
    'about.html': ('page.about.liquid', 'about'),
    'contact.html': ('page.contact.liquid', 'contact'),
    'help.html': ('page.help.liquid', 'help'),
    'find-your-shade.html': ('page.finder.liquid', 'finder'),
    '404.html': ('404.liquid', '404'),
    'tint.html': ('product.tint.liquid', 'tint'),
}

def links(t):
    """Rewrite /design-2/... links to the Shopify routes."""
    rep = [
        ('/design-2/find-your-shade', ROUTES['finder']), ('/design-2/shop', ROUTES['shop']),
        ('/design-2/trio', ROUTES['trio']), ('/design-2/about', ROUTES['about']),
        ('/design-2/contact', ROUTES['contact']), ('/design-2/help', ROUTES['help']),
        ('/design-2/#', '/#'), ('"/design-2/"', '"/"'), ("'/design-2/'", "'/'"),
    ]
    for a, b in rep:
        t = t.replace(a, b)
    # a route that already has ?view= must take further params with & and anchors after it
    for r in ROUTES.values():
        if '?' in r:
            t = t.replace(r + '?', r + '&')
    return t

def img_html(t):
    """Static <img>/srcset paths in templates -> theme asset URLs."""
    return re.sub(r'/images-hd/(\w+)/([\w.-]+\.webp)', lambda m: "{{ '%s--%s' | asset_url }}" % (m.group(1), m.group(2)), t)

if OUT.exists():
    shutil.rmtree(OUT)
for d in ['layout', 'templates', 'assets', 'config', 'locales', 'snippets', 'sections']:
    (OUT / d).mkdir(parents=True)

# ---- images: images-hd/<dir>/<file> -> assets/<dir>--<file>
for f in (REPO / 'images-hd').rglob('*.webp'):
    shutil.copy(f, OUT / 'assets' / f'{f.parent.name}--{f.name}')

# ---- creator reel videos: repo/videos/reels/<name>.mp4 -> assets/reel--<name>.mp4
for f in (REPO / 'videos' / 'reels').glob('*.mp4'):
    shutil.copy(f, OUT / 'assets' / f'reel--{f.name}')

import hashlib
_h = hashlib.sha256()
for f in sorted((REPO / 'images-hd').rglob('*.webp')):
    _h.update(f.name.encode()); _h.update(f.read_bytes())
IMG_VER = _h.hexdigest()[:10]

# ---- css
for n in ['site.css', 'v2.css']:
    t = (D2 / 'assets' / n).read_text(encoding='utf-8')
    t = re.sub(r'url\(/images-hd/(\w+)/([\w.-]+)\)', r'url(\1--\2)', t)
    (OUT / 'assets' / ('mb-' + n)).write_text(t, encoding='utf-8')

# ---- site.js (shared chrome + Shopify cart)
s = (D2 / 'assets' / 'site.js').read_text(encoding='utf-8')
s = re.sub(r'\s*<!-- Posts to Shopify.*?-->', '', s)
s = s.replace('action="https://moneshrey.in/contact#contact_form" accept-charset="UTF-8" target="_blank"',
              'action="/contact#contact_form" accept-charset="UTF-8"')
s = s.replace("CHECKOUT: 'https://moneshrey.in/cart',", "CHECKOUT: '/checkout',")
s = re.sub(r"POPUP_DELAY: \d+,", "POPUP_DELAY: 0,", s)  # the store's EcomSend app shows the real sign-up popup
s = s.replace("const lip = (s, w) => `/images-hd/lips/${s.slug}-${w}.webp`;",
              "const A = (window.MB_SHOP || {}).a || '/images-hd/';\nconst IV = '?v=__IV__'; /* changes whenever any image changes, so nobody is served an old cached photo */\nconst lip = (s, w) => `${A}lips--${s.slug}-${w}.webp${IV}`;")
s = s.replace("const pk = (s, w, v = '') => `/images-hd/products/${s.slug}${v}-${w}.webp`;",
              "const pk = (s, w, v = '') => `${A}products--${s.slug}${v}-${w}.webp${IV}`;")
s = s.replace("src: `/images-hd/campaign/${n}-${ws[1] || ws[0]}.webp`, srcset: ws.map(w => `/images-hd/campaign/${n}-${w}.webp ${w}w`)",
              "src: `${A}campaign--${n}-${ws[1] || ws[0]}.webp${IV}`, srcset: ws.map(w => `${A}campaign--${n}-${w}.webp${IV} ${w}w`)")
s = s.replace("const LOGO = '/images-hd/brand/logo-600.webp';", "const LOGO = A + 'brand--logo-600.webp';")
s = s.replace('<img src="/images-hd/campaign/trio-800.webp" alt="">', '<img src="${A}campaign--trio-800.webp" alt="">')
s = s.replace("shade: s => '/design-2/shades/' + s.slug,", "shade: s => '/products/' + ((window.MB_SHOP || {}).p || {})[s.slug]?.h,")
s = s.replace("trioWith: s => '/design-2/trio?with=' + s.slug,", "trioWith: s => '/design-2/trio?with=' + s.slug,")
fa = s.index("if (foot) foot.outerHTML = `"); fb = s.index("</footer>`;", fa) + len("</footer>`;")
s = s[:fa] + r"""if (foot) { const M = window.MB_MENUS || { footer: [], main: [], social: [] }; const li = l => `<li><a href="${l.u}">${l.t}</a></li>`;
const ICO = { instagram: '<path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4Zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6Zm4.9-8.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2ZM12 3c-2.4 0-2.7 0-3.7.1-3.2.1-4.9 1.9-5 5C3 9.3 3 9.6 3 12s0 2.7.1 3.7c.1 3.2 1.9 4.9 5 5 1 .1 1.3.1 3.7.1s2.7 0 3.7-.1c3.2-.1 4.9-1.9 5-5 .1-1 .1-1.3.1-3.7s0-2.7-.1-3.7c-.1-3.2-1.9-4.9-5-5C14.7 3 14.4 3 12 3Z"/>',
  facebook: '<path d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3A21 21 0 0 0 14.3 4c-2.3 0-3.9 1.4-3.9 4v2.3H7.8v3h2.6V21h3.1Z"/>',
  youtube: '<path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8ZM10 15V9l5.2 3L10 15Z"/>',
  tiktok: '<path d="M16.6 5.8A4.3 4.3 0 0 1 15.5 3h-3.1v12.4a2.6 2.6 0 1 1-2.6-2.6c.3 0 .5 0 .8.1V9.7a5.7 5.7 0 1 0 4.9 5.7V9.1a7.4 7.4 0 0 0 4.3 1.4V7.4a4.3 4.3 0 0 1-3.2-1.6Z"/>',
  twitter: '<path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.3L1.8 3h6.4l4.4 5.8L17.8 3Zm-1.1 16.2h1.7L7.4 4.7H5.5l11.2 14.5Z"/>' };
const soc = M.social.map(x => `<a href="${x.u}" target="_blank" rel="noopener" aria-label="${x.t}"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${ICO[x.k] || ''}</svg></a>`).join('');
foot.outerHTML = `
<section class="panel wordmark" aria-hidden="true"><div class="wm"></div><div class="tl ui"><span>Made for Indian skin</span><span>Liquid matte · 8 shades</span><span>Ghaziabad, India</span></div></section>
<footer class="panel foot">
  <div class="news">
    <div><h3 class="disp">Join the <em>club</em></h3><p>Get new product announcements, skincare tips, and exclusive discounts.</p></div>
    <div>
      <form id="news" method="post" action="/contact#contact_form" accept-charset="UTF-8">
        <input type="hidden" name="form_type" value="customer"><input type="hidden" name="utf8" value="✓"><input type="hidden" name="contact[tags]" value="newsletter">
        <input type="email" name="contact[email]" id="email" required placeholder="Email address" aria-label="Email address" autocomplete="email">
        <button class="pill solid" type="submit">Sign up</button>
      </form>
      <div class="ok" id="ok" role="status"></div>
      <p class="wa-join">Prefer WhatsApp? <a id="waJoin" href="/pages/contact-us">Get new drops and offers on WhatsApp →</a></p>
    </div>
  </div>
  <div class="cols">
    <div><h4>Policies and More</h4><ul>${M.footer.map(li).join('')}</ul></div>
    <div><h4>Monèshrey</h4><ul>${M.main.map(li).join('')}</ul></div>
    <div><h4>Discover</h4><ul>${TINT ? `<li><a href="${TINT.u}">Lip N Cheek Tint</a></li>` : ''}<li><a href="${url.finder}">Find your shade</a></li><li><a href="${url.trio}">The Trio — any 3 for ₹999</a></li><li><a href="${url.help}">Help centre</a></li><li><a href="${url.help}#track">Track your order</a></li></ul></div>
    <div><h4>Follow us</h4><div class="soc">${soc}</div></div>
  </div>
  <div class="legal"><span>© ${new Date().getFullYear()} Monèshrey, ${M.powered || 'Powered by Shopify'}</span><span>${M.privacy ? `<a href="${M.privacy}">Privacy policy</a> · ` : ''}Made for Indian skin · Waterproof · Cruelty free</span></div>
</footer>`; }""" + s[fb:]
s = s.replace("$('ok').textContent = 'You’re in — your 3 for ₹999 code is on its way.'; setTimeout(() => { $('email').value = ''; }, 0);", "$('ok').textContent = 'Sending…';")
s = links(s)
# real prices from Shopify
s = s.replace("S.forEach((s, i) => { s.i = i; s.love = [...LOVE, s.x]; s.price = 520; s.mrp = 650; });",
              "S.forEach((s, i) => { const p = ((window.MB_SHOP || {}).p || {})[s.slug] || {}; s.i = i; s.love = [...LOVE, s.x]; s.price = p.pr || 520; s.mrp = p.mrp || 650; s.av = p.av !== false; });")
# replace the localStorage bag with the Shopify AJAX cart
a = s.index('/* ---- bag (saved in this browser')
b = s.index('/* ---- WhatsApp button')
CART = r"""/* ---- bag: the real Shopify cart (AJAX API), so it follows you between pages and to checkout ---- */
let cart = { items: [], item_count: 0, total_price: 0, total_discount: 0, attributes: {} };
const shopP = s => ((window.MB_SHOP || {}).p || {})[s.slug];
const slugOfHandle = h => { const p = (window.MB_SHOP || {}).p || {}; return Object.keys(p).find(k => p[k].h === h); };
const cj = (u, body) => fetch(u, body ? { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) } : { headers: { Accept: 'application/json' } }).then(r => r.json());
const setCart = c => { if (c && c.items) { cart = c; drawBag(); } return c; };
const loadCart = () => cj('/cart.js').then(setCart);
const drawBag = () => {
  const n = cart.item_count, tot = cart.total_price / 100, off = (cart.total_discount || 0) / 100;
  document.querySelectorAll('.bc').forEach(e => { e.textContent = n; });
  $('bagN').textContent = n ? `${n} item${n > 1 ? 's' : ''}` : '';
  $('bagTot').innerHTML = fmt(tot) + (off ? `<small class="ui" style="display:block;font-size:11px;color:var(--mute)">Offer applied − ${fmt(off)}</small>` : '');
  $('bagFt').hidden = !n;
  const lips = cart.items.reduce((a, b) => a + (bySlug(slugOfHandle(b.handle)) ? b.quantity : 0), 0); $('upsell').hidden = !lips || lips >= 3; /* the 3 for 999 offer is for lipsticks */
  const ship = $('shipT').parentElement; ship.hidden = !CFG.FREE_SHIP || !n;
  if (CFG.FREE_SHIP) { $('shipT').textContent = tot >= CFG.FREE_SHIP ? 'You’ve unlocked free shipping' : `You’re ${fmt(CFG.FREE_SHIP - tot)} away from free shipping`; $('shipBar').style.width = Math.min(100, tot / CFG.FREE_SHIP * 100) + '%'; }
  $('bagItems').innerHTML = n ? cart.items.map(b => { const s = bySlug(slugOfHandle(b.handle)); const im = s ? pk(s, 400) : (b.image || ''); const mrp = s ? s.mrp * b.quantity : b.original_line_price / 100; return `
  <div class="it"><img src="${im}" alt=""><div><b>${s ? s.n : b.product_title}</b><small>${s ? s.t : (b.variant_title || '')}</small>
    <div class="qty"><button data-k="${b.key}" data-q="${b.quantity - 1}" aria-label="Decrease quantity">−</button><span>${b.quantity}</span><button data-k="${b.key}" data-q="${b.quantity + 1}" aria-label="Increase quantity">+</button></div></div>
    <div class="pr">${fmt(b.final_line_price / 100)}${mrp > b.final_line_price / 100 ? `<s>${fmt(mrp)}</s>` : ''}<button class="rm" data-k="${b.key}" data-q="0">Remove</button></div></div>`; }).join('')
    : `<div class="empty"><span class="disp">Your bag is <em>empty</em></span><span>Eight shades, made for Indian skin.</span><a class="pill" href="${url.shop}">Shop all shades</a></div>`;
};
$('bagItems').addEventListener('click', e => {
  const b = e.target.closest('[data-k]'); if (!b) return;
  cj('/cart/change.js', { id: b.dataset.k, quantity: Math.max(0, +b.dataset.q) }).then(setCart);
});
let adding = false; /* a double tap never adds twice */
const addLines = items => { if (adding) return Promise.resolve(); adding = true; return cj('/cart/add.js', { items }).then(r => { const bad = r && r.status && r.description; if (bad) note('Couldn’t add to bag', r.description, A + 'brand--logo-600.webp'); return loadCart().then(() => { if (!bad) bagD.open(); }); }).catch(() => note('Couldn’t add to bag', 'Please check your connection and try again.', A + 'brand--logo-600.webp')).finally(() => { adding = false; }); };
const addShade = (i, qty = 1) => { const p = shopP(S[i]); if (!p || !p.av) { note('Sold out', S[i].n + ' isn’t available right now', pk(S[i], 400)); return; } return addLines([{ id: p.v, quantity: qty }]); };
const addTrio = ids => { const gone = ids.map(i => S[i]).find(s => !shopP(s) || !shopP(s).av); if (gone) { note('Sold out', gone.n + ' isn’t available right now', pk(gone, 400)); return; } const q = {}; ids.forEach(i => { const p = shopP(S[i]); if (p) q[p.v] = (q[p.v] || 0) + 1; }); return addLines(Object.entries(q).map(([id, quantity]) => ({ id: +id, quantity }))); };
const addItem = () => {};
drawBag(); loadCart();
/* Shopify sends the visitor back with ?contact_posted=true / ?customer_posted=true once a form is saved */
{ const q = new URLSearchParams(location.search), im = A + 'brand--logo-600.webp';
  if (q.get('contact_posted') === 'true') { if ($('cok')) $('cok').textContent = 'Thank you — your message has been sent.'; note('Message sent', 'Thank you. We’ll get back to you.', im); }
  if (q.get('customer_posted') === 'true') { if ($('ok')) $('ok').textContent = 'Thank you for signing up!'; note('You’re on the list', 'Thank you for signing up.', im); } }
// back/forward can restore an old page: refresh the bag count
addEventListener('pageshow', e => { if (e.persisted) loadCart(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-add]'); if (b) { e.preventDefault(); addShade(+b.dataset.add); } });

"""
s = s[:a] + CART + s[b:]
# trio link with a preselected shade: route already has ?view=
s = s.replace("trioWith: s => '/design-2/trio?with=' + s.slug,", "trioWith: s => '" + ROUTES['trio'] + ("&" if "?" in ROUTES['trio'] else "?") + "with=' + s.slug,")
(OUT / 'assets' / 'mb-site.js').write_text(s.replace('__IV__', IMG_VER), encoding='utf-8')

# ---- home.js
h = (D2 / 'assets' / 'home.js').read_text(encoding='utf-8')
h = h.replace("const psrc = r => `/images-hd/reels/reel-${r.own ? 'ig-' + r.own : r.p}.webp`;", "const psrc = r => `${(window.MB_SHOP || {}).a}reels--reel-${r.own ? 'ig-' + r.own : r.p}.webp`;")
h = h.replace("const vsrc = r => r.own ? (onShop ? r.cs : `/videos/reels/${r.own}-short.mp4`) : SH + r.v;",
              "const vsrc = r => r.own ? `${MB_SHOP.a}reel--${r.own}-short.mp4` : SH + r.v;")
h = h.replace("const fsrc = r => r.own ? (r.short ? vsrc(r) : onShop ? r.cf : `/videos/reels/${r.own}.mp4`)",
              "const fsrc = r => r.own ? (r.short ? vsrc(r) : `${MB_SHOP.a}reel--${r.own}.mp4`)")
assert '/images-hd/' not in h and '/videos/reels/' not in h
h = links(h)
(OUT / 'assets' / 'mb-home.js').write_text(h, encoding='utf-8')

# ---- templates
for src, (tpl, key) in PAGES.items():
    t = (D2 / src).read_text(encoding='utf-8')
    m = re.search(r'<body([^>]*)>(.*)</body>', t, re.S)
    attrs, body = m.group(1), m.group(2)
    cls = re.search(r'class="([^"]*)"', attrs)
    body = re.sub(r'\s*<!-- Posts to Shopify.*?-->', '', body)
    body = body.replace('action="https://moneshrey.in/contact#contact_form" accept-charset="UTF-8" target="_blank"',
                        'action="/contact#contact_form" accept-charset="UTF-8"')
    body = body.replace('<script src="/design-2/assets/site.js"></script>', "<script src=\"{{ 'mb-site.js' | asset_url }}\"></script>")
    body = body.replace('<script src="/design-2/assets/home.js"></script>', "<script src=\"{{ 'mb-home.js' | asset_url }}\"></script>")
    # product page: the shade comes from the Shopify product, the box photo from theme assets
    pass  # product.html's slugOf already maps Shopify product handles to shades
    body = body.replace("src: '/images-hd/products/box-1400.webp', set: '/images-hd/products/box-800.webp 800w, /images-hd/products/box-1400.webp 1400w'",
                        "src: MB_SHOP.a + 'products--box-1400.webp', set: MB_SHOP.a + 'products--box-800.webp 800w, ' + MB_SHOP.a + 'products--box-1400.webp 1400w'")
    # ---- real Judge.me reviews instead of the demo's sample quotes (Shopify only)
    if src == 'product.html':
        body = body.replace('<div class="rate"><span class="st" aria-hidden="true">★★★★★</span><a href="#reviews">Read reviews</a></div>',
            '<div class="rate"><div class="jdgm-widget jdgm-preview-badge" data-id="{{ product.id }}">{{ product.metafields.judgeme.badge }}</div></div>')
        # no sample quotes on the live store: the reviews panel is left out until real Judge.me reviews exist
        r0 = body.index('<section class="panel revs" id="reviews">'); r1 = body.index('</section>', r0) + len('</section>')
        body = body[:r0] + body[r1:]
        body = body.replace("$('qs').innerHTML = reviewsHTML();", "if ($('qs')) $('qs').innerHTML = reviewsHTML();")
        # each shade's reviews belong to its own product page, so switching shades opens that page
        body = body.replace("e.preventDefault(); go(bySlug(a.dataset.s), true);", "return;")
        assert 'Sample reviews' not in body and 'jdgm-preview-badge' in body
    if src == 'index.html':
        a0 = body.index('<!-- 6 · REVIEWS'); a1 = body.index('</section>', a0) + len('</section>')
        body = body[:a0] + body[a1:]
        assert 'Sample reviews' not in body
    body = body.replace("$('cok').textContent = `Thank you — we’ll get back to you ${CFG.RESPONSE}.`;", "$('cok').textContent = 'Sending…';")
    body = img_html(links(body))
    assert '/images-hd/' not in body and '/design-2' not in body, (src, re.findall(r'.{40}(?:/images-hd/|/design-2).{40}', body)[:3])
    TITLES = {'trio': 'The Trio – any 3 shades for ₹999', 'about': 'Our story', 'contact': 'Contact us', 'help': 'Help centre', 'finder': 'Find your shade'}
    head = "{%- liquid\n  assign mb_page = '" + key + "'\n  assign mb_class = '" + (cls.group(1) if cls else '') + "'\n  assign mb_title = '" + TITLES.get(key, '') + "'\n-%}\n"
    if key == 'product':
        head += "<script>window.MB_SLUG = {{ product.title | handleize | json }};</script>\n"
    (OUT / 'templates' / tpl).write_text(head + body.strip() + '\n', encoding='utf-8')

# generic shell for every other page type (policies, cart, search, blog, plain pages)
shell_src = (D2 / 'about.html').read_text(encoding='utf-8')
top = re.search(r'<body[^>]*>(.*?)<main>', shell_src, re.S).group(1)
GENERIC = """{%- assign mb_page = 'generic' -%}
""" + links(top) + """<main>
    <section class="sec" style="padding-top:clamp(40px,5vw,90px)">
      <div style="max-width:760px;margin:0 auto">
        <h1 class="disp" style="font-size:clamp(36px,4vw,60px);margin:0 0 24px">__TITLE__</h1>
        <div class="rte" style="line-height:1.75">__BODY__</div>
      </div>
    </section>
  </main>
  <div id="site-foot"></div>
</div>
<script src="{{ 'mb-site.js' | asset_url }}"></script>
"""
generic = {
    'page.liquid': ('{{ page.title }}', '{{ page.content }}'),
    'cart.liquid': ('Your bag', '<p>Opening your bag…</p><script>addEventListener("load",()=>document.querySelector("[data-bag]")?.click())</script>'),
    'search.liquid': ('Search', '{% for item in search.results %}<p><a href="{{ item.url }}">{{ item.title }}</a></p>{% else %}<p>No results.</p>{% endfor %}'),
    'list-collections.liquid': ('Shop', '<p><a href="/collections/all">Shop all shades →</a></p>'),
    'blog.liquid': ('{{ blog.title }}', '{% for article in blog.articles %}<p><a href="{{ article.url }}">{{ article.title }}</a></p>{% endfor %}'),
    'article.liquid': ('{{ article.title }}', '{{ article.content }}'),
}
# keep the design templates' bodies for dispatching
bodies = {tpl: (OUT / 'templates' / tpl).read_text(encoding='utf-8') for tpl in set(HANDLES.values())}
for name, (title, content) in generic.items():
    (OUT / 'templates' / name).write_text(GENERIC.replace('__TITLE__', title).replace('__BODY__', content), encoding='utf-8')

# product pages: the 8 lipstick shades, the tint, and a plain page for anything else the store adds later
lipstick = (OUT / 'templates' / 'product.liquid').read_text(encoding='utf-8')
tint = (OUT / 'templates' / 'product.tint.liquid').read_text(encoding='utf-8')
SHADES = ['pink-whisper', 'nude-eclipse', 'bronze-flame', 'miss-mauve', 'dusky-petal', 'brown-theory', 'shocking-pink', 'chocolate-obsessed']
plain = GENERIC.replace('__TITLE__', '{{ product.title }}').replace('__BODY__', '''{% if product.featured_image %}<img src="{{ product.featured_image | image_url: width: 1000 }}" alt="{{ product.title }}" style="width:100%;border-radius:12px">{% endif %}
<p><b>{{ product.price | money_without_trailing_zeros }}</b></p>{% form 'product', product %}{% if product.has_only_default_variant %}<input type="hidden" name="id" value="{{ product.selected_or_first_available_variant.id }}">{% else %}<select name="id" aria-label="Option">{% for v in product.variants %}<option value="{{ v.id }}"{% unless v.available %} disabled{% endunless %}>{{ v.title }}</option>{% endfor %}</select>{% endif %}
<button class="pill solid" type="submit"{% unless product.available %} disabled{% endunless %}>{% if product.available %}Add to bag{% else %}Sold out{% endif %}</button>{% endform %}{{ product.description }}''')
(OUT / 'templates' / 'product.liquid').write_text(
    "{%- assign mb_slug = product.title | handleize -%}\n{%- if product.handle == 'lip-n-cheek-tint' -%}\n" + tint +
    "\n{%- elsif '" + '|'.join(SHADES) + "' contains mb_slug -%}\n" + lipstick + "\n{%- else -%}\n" + plain + "\n{%- endif -%}\n", encoding='utf-8')

gen_page = (OUT / 'templates' / 'page.liquid').read_text(encoding='utf-8')
disp = "{%- case page.handle -%}\n"
for h, tpl in HANDLES.items():
    disp += "{%- when '" + h + "' -%}\n" + bodies[tpl] + "\n"
disp += "{%- else -%}\n" + gen_page + "\n{%- endcase -%}\n"
(OUT / 'templates' / 'page.liquid').write_text(disp, encoding='utf-8')
# the store's pages may carry the "contact" template suffix (Shopify's default for a contact page): dispatch there too
dc = "{%- case page.handle -%}\n"
for h, tpl in HANDLES.items():
    if tpl != 'page.contact.liquid':
        dc += "{%- when '" + h + "' -%}\n" + bodies[tpl] + "\n"
dc += "{%- else -%}\n" + bodies['page.contact.liquid'] + "\n{%- endcase -%}\n"
(OUT / 'templates' / 'page.contact.liquid').write_text(dc, encoding='utf-8')
nf = (OUT / 'templates' / '404.liquid').read_text(encoding='utf-8')
nf = ("{%- assign mb_req = request.path | split: '?' | first -%}\n{%- if mb_req contains '/pages/help' -%}\n" + bodies['page.help.liquid'] +
      "\n{%- elsif mb_req contains '/pages/find-your-shade' -%}\n" + bodies['page.finder.liquid'] +
      "\n{%- else -%}\n" + nf + "\n{%- endif -%}\n")
(OUT / 'templates' / '404.liquid').write_text(nf, encoding='utf-8')

# ---- store pages the old theme had: gift card and password (store closed)
HEADS = """<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;500&family=Jost:wght@300;400;500&display=swap" rel="stylesheet">
{{ 'mb-site.css' | asset_url | stylesheet_tag }}{{ 'mb-v2.css' | asset_url | stylesheet_tag }}"""
BOX = '<main style="min-height:100vh;display:grid;place-content:center;justify-items:center;gap:18px;padding:32px 20px;text-align:center;background:var(--cream);color:var(--ox)"><img src="{{ \'brand--logo-600.webp\' | asset_url }}" alt="{{ shop.name }}" width="180">'
(OUT / 'templates' / 'gift_card.liquid').write_text("""{% layout none %}<!doctype html><html lang="en"><head><title>Gift card – {{ shop.name }}</title>""" + HEADS + """{{ content_for_header }}</head><body>""" + BOX + """
<h1 class="disp" style="font-size:40px;margin:0">{{ gift_card.initial_value | money }} gift card</h1>
{% if gift_card.enabled == false or gift_card.expired %}<p>This gift card is no longer active.</p>{% else %}<p>Balance: <b>{{ gift_card.balance | money }}</b></p>
<p style="font-size:22px;letter-spacing:.12em;border:1px dashed var(--line);border-radius:12px;padding:14px 20px">{{ gift_card.code | format_code }}</p><p>Enter this code at checkout.</p>
{% if gift_card.expires_on %}<p>Valid until {{ gift_card.expires_on | date: '%d %b %Y' }}</p>{% endif %}<a class="pill solid" href="{{ shop.url }}">Shop now</a>{% endif %}</main></body></html>
""", encoding='utf-8')
(OUT / 'layout' / 'password.liquid').write_text("""<!doctype html><html lang="en"><head><title>{{ shop.name }}</title>""" + HEADS + """{{ content_for_header }}</head><body>{{ content_for_layout }}</body></html>
""", encoding='utf-8')
(OUT / 'templates' / 'password.liquid').write_text("""{% layout 'password' %}""" + BOX + """
<h1 class="disp" style="font-size:40px;margin:0">We’ll be back soon</h1>{% if shop.password_message != blank %}<p>{{ shop.password_message }}</p>{% endif %}
{% form 'storefront_password' %}{{ form.errors | default_errors }}<input type="password" name="password" placeholder="Store password" aria-label="Store password" style="height:46px;padding:0 18px;border:1px solid var(--line);border-radius:30px"> <button class="pill solid" type="submit">Enter</button>{% endform %}</main>
""", encoding='utf-8')

# ---- layout
idx = (D2 / 'index.html').read_text(encoding='utf-8')
icon = re.search(r'<link rel="icon" href="([^"]+)">', idx).group(1)
prod_json = ("{%- for p in collections.all.products -%}"
             "{{ p.title | handleize | json }}:{\"h\":{{ p.handle | json }},\"v\":{{ p.selected_or_first_available_variant.id }},"
             "\"pr\":{{ p.price | divided_by: 100 }},\"mrp\":{{ p.compare_at_price | default: 0 | divided_by: 100 }},\"av\":{{ p.available }}}"
             "{%- unless forloop.last -%},{%- endunless -%}{%- endfor -%}")
LAYOUT = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
{%- capture mb_body -%}{{ content_for_layout }}{%- endcapture -%}
<title>{% if mb_title != blank %}{{ mb_title }}{% else %}{{ page_title }}{% endif %}{% unless page_title contains shop.name and mb_title == blank %} – {{ shop.name }}{% endunless %}</title>
{%- if page_description %}<meta name="description" content="{{ page_description | escape }}">{% endif %}
<link rel="canonical" href="{{ canonical_url }}">
<meta name="theme-color" content="#FFFAF7">
<meta property="og:site_name" content="{{ shop.name }}">
<meta property="og:title" content="{{ page_title | escape }}">
<meta property="og:image" content="https:{{ 'campaign--trio-1600.webp' | asset_url }}">
<link rel="icon" href="__ICON__">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500;600&display=swap" rel="stylesheet">
{{ 'mb-site.css' | asset_url | stylesheet_tag }}
{{ 'mb-v2.css' | asset_url | stylesheet_tag }}
<script>window.MB_SHOP = { a: {{ 'mb-site.js' | asset_url | split: 'mb-site.js' | first | json }}, p: { __PRODUCTS__ } };</script>
{%- assign mb_t = all_products['lip-n-cheek-tint'] -%}
{%- if mb_t.handle == 'lip-n-cheek-tint' -%}<script>window.MB_TINT = { u: {{ mb_t.url | json }}, t: {{ mb_t.title | json }}, pr: {{ mb_t.price | divided_by: 100.0 }}, mrp: {{ mb_t.compare_at_price | default: 0 | divided_by: 100.0 }}, av: {{ mb_t.available }}, im: [{%- for i in mb_t.images limit: 7 -%}{{ i | image_url: width: 1600 | json }}{%- unless forloop.last -%},{%- endunless -%}{%- endfor -%}], v: [{%- for v in mb_t.variants -%}{ id: {{ v.id }}, t: {{ v.title | json }}, av: {{ v.available }} }{%- unless forloop.last -%},{%- endunless -%}{%- endfor -%}] };</script>{%- endif -%}
<script>window.MB_MENUS = {
  footer: [{%- for l in linklists.footer.links -%}{ "t": {{ l.title | json }}, "u": {{ l.url | json }} }{%- unless forloop.last -%},{%- endunless -%}{%- endfor -%}],
  main: [{%- for l in linklists['main-menu'].links -%}{ "t": {{ l.title | json }}, "u": {{ l.url | json }} }{%- unless forloop.last -%},{%- endunless -%}{%- endfor -%}],
  social: [{"k":"facebook","t":"Facebook","u":"https://www.instagram.com/moneshreyy/"},{"k":"instagram","t":"Instagram","u":"https://www.instagram.com/moneshreyy/"},{"k":"youtube","t":"YouTube","u":"https://www.instagram.com/moneshreyy/"},{"k":"tiktok","t":"TikTok","u":"https://www.instagram.com/moneshreyy/"},{"k":"twitter","t":"Twitter","u":"https://www.instagram.com/moneshreyy/"}],
  privacy: {{ shop.privacy_policy.url | json }},
  powered: {{ powered_by_link | json }}
};</script>
{{ content_for_header }}
</head>
<body data-page="{{ mb_page | default: 'generic' }}"{% if mb_class != blank %} class="{{ mb_class }}"{% endif %}>
{{ mb_body }}
</body>
</html>
""".replace('__ICON__', icon).replace('__PRODUCTS__', prod_json)
(OUT / 'layout' / 'theme.liquid').write_text(LAYOUT, encoding='utf-8')

# ---- minimal config + locale so the theme uploads cleanly
(OUT / 'config' / 'settings_schema.json').write_text(json.dumps([{
    'name': 'theme_info', 'theme_name': 'Monèshrey Atelier', 'theme_version': '1.0.0',
    'theme_author': 'Inloop Media', 'theme_documentation_url': 'https://moneshrey-inloop.vercel.app', 'theme_support_url': 'https://moneshrey-inloop.vercel.app'}], indent=2), encoding='utf-8')
(OUT / 'config' / 'settings_data.json').write_text(json.dumps({'current': {'blocks': {
    '14060646107696862457': {'type': 'shopify://apps/judge-me-reviews/blocks/judgeme_core/61ccd3b1-a9f2-4160-9fe9-4fec8413e5d8', 'disabled': False, 'settings': {}},
    '4015264832934714879': {'type': 'shopify://apps/sendwill-email-popups/blocks/app/a5670cf8-5705-4b01-ad9e-447033feae26', 'disabled': False, 'settings': {}},
    '9356323809658795675': {'type': 'shopify://apps/reelup-shoppable-videos/blocks/reelup/a8ec9e4d-d192-44f7-9c23-595f9ee7dd5b', 'disabled': True, 'settings': {'debugging_global_script': '', 'enable_reelPops': False}},
}}}, indent=2), encoding='utf-8')
(OUT / 'locales' / 'en.default.json').write_text(json.dumps({'general': {'title': 'Monèshrey'}}, indent=2), encoding='utf-8')
print('built', sum(1 for _ in OUT.rglob('*') if _.is_file()), 'files ->', OUT)
