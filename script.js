/**
 * MANNA EVERMORE LLC — Main Script (script.js)
 * =============================================
 * Cart, wishlist, product card rendering,
 * search, toast, mobile nav, cart sidebar.
 * Zero inline onclick / JSON-in-HTML patterns.
 */
'use strict';

/* ─────────────────────────────────────────────
   STATE  (localStorage)
───────────────────────────────────────────── */
var cart     = JSON.parse(localStorage.getItem('me_cart')     || '[]');
var wishlist = JSON.parse(localStorage.getItem('me_wishlist') || '[]');

function saveCart()     { localStorage.setItem('me_cart',     JSON.stringify(cart)); }
function saveWishlist() { localStorage.setItem('me_wishlist', JSON.stringify(wishlist)); }

/* ─────────────────────────────────────────────
   CART
───────────────────────────────────────────── */
function addToCart(p) {
  var item = cart.find(function(i){ return i.id === p.id; });
  if (item) {
    item.qty++;
  } else {
    cart.push({ id: p.id, name: p.name, price: p.price, emoji: p.emoji, imagePath: p.imagePath, qty: 1 });
  }
  saveCart();
  refreshCartBadge();
  renderCartSidebar();
  showToast('Added to cart — ' + p.name, 'success');
}

function removeFromCart(id) {
  cart = cart.filter(function(i){ return i.id !== id; });
  saveCart();
  refreshCartBadge();
  renderCartSidebar();
}

/* ─────────────────────────────────────────────
   WISHLIST
───────────────────────────────────────────── */
function toggleWishlist(p) {
  var idx = wishlist.findIndex(function(i){ return i.id === p.id; });
  if (idx > -1) {
    wishlist.splice(idx, 1);
    showToast('Removed from wishlist');
  } else {
    wishlist.push({ id: p.id, name: p.name, price: p.price, emoji: p.emoji, imagePath: p.imagePath });
    showToast('Saved to wishlist ❤️', 'success');
  }
  saveWishlist();
  refreshWishlistBadge();
  /* Sync all wishlist buttons for this product on the page */
  document.querySelectorAll('[data-wish="' + p.id + '"]').forEach(function(btn){
    var on = isWishlisted(p.id);
    btn.classList.toggle('active', on);
    btn.textContent = on ? '❤️' : '🤍';
  });
}

function isWishlisted(id) {
  return wishlist.some(function(i){ return i.id === id; });
}

/* ─────────────────────────────────────────────
   BADGES
───────────────────────────────────────────── */
function refreshCartBadge() {
  var n = cart.reduce(function(s, i){ return s + i.qty; }, 0);
  document.querySelectorAll('.cart-count').forEach(function(el){
    el.textContent = n;
    el.classList.toggle('visible', n > 0);
    el.style.display = n > 0 ? 'flex' : 'none';
  });
}

function refreshWishlistBadge() {
  var n = wishlist.length;
  document.querySelectorAll('.wish-count').forEach(function(el){
    el.textContent = n;
    el.classList.toggle('visible', n > 0);
    el.style.display = n > 0 ? 'flex' : 'none';
  });
}

/* ─────────────────────────────────────────────
   CART SIDEBAR
───────────────────────────────────────────── */
function openCart() {
  var overlay = document.getElementById('cartOverlay');
  var sidebar = document.getElementById('cartSidebar');
  if (overlay) overlay.classList.add('open');
  if (sidebar) sidebar.classList.add('open');
  renderCartSidebar();
}

function closeCart() {
  var overlay = document.getElementById('cartOverlay');
  var sidebar = document.getElementById('cartSidebar');
  if (overlay) overlay.classList.remove('open');
  if (sidebar) sidebar.classList.remove('open');
}

function renderCartSidebar() {
  var body = document.getElementById('cartBody');
  var foot = document.getElementById('cartFoot');
  if (!body) return;

  if (!cart.length) {
    body.innerHTML = '<div class="cart-empty"><div>🛒</div><p>Your cart is empty.</p></div>';
    if (foot) foot.style.display = 'none';
    return;
  }
  if (foot) foot.style.display = 'block';

  var html = '';
  cart.forEach(function(item){
    html += '<div class="cart-item">'
      + '<div class="ci-img">' + (item.emoji || '📦') + '</div>'
      + '<div class="ci-info">'
        + '<div class="ci-name">' + esc(item.name) + '</div>'
        + '<div class="ci-price">$' + (item.price * item.qty).toFixed(2)
          + '<span class="ci-qty"> (×' + item.qty + ')</span></div>'
      + '</div>'
      + '<button class="ci-del" data-del="' + esc(item.id) + '" title="Remove">×</button>'
    + '</div>';
  });
  body.innerHTML = html;

  body.querySelectorAll('[data-del]').forEach(function(btn){
    btn.addEventListener('click', function(){ removeFromCart(btn.dataset.del); });
  });

  var total = cart.reduce(function(s, i){ return s + i.price * i.qty; }, 0);
  var tel = document.getElementById('cartTotal');
  if (tel) tel.textContent = '$' + total.toFixed(2);
}

/* ─────────────────────────────────────────────
   PRODUCT CARD FACTORY
───────────────────────────────────────────── */
function makeCard(p, base) {
  base = base || '';
  var url    = base + 'product.html?id=' + p.id;
  var onSale = !!(p.oldPrice && p.oldPrice > p.price);
  var wished = isWishlisted(p.id);

  var card = document.createElement('div');
  card.className = 'product-card fade-up';

  var imgHtml = p.imagePath
    ? '<img src="' + esc(p.imagePath) + '" alt="' + esc(p.name) + '" loading="lazy" onerror="this.style.display=\'none\';">'
      + '<div class="pc-emoji" style="display:none">' + (p.emoji || '📦') + '</div>'
    : '<div class="pc-emoji">' + (p.emoji || '📦') + '</div>';

  card.innerHTML =
    '<div class="pc-img">'
      + imgHtml
      + (onSale ? '<span class="pc-sale">SALE</span>' : '')
      + (p.stock === 'Low Stock' ? '<span class="pc-stock-low">Low Stock</span>' : '')
      + '<button class="pc-wish' + (wished ? ' active' : '') + '" data-wish="' + esc(p.id) + '">'
          + (wished ? '❤️' : '🤍')
        + '</button>'
      + '<div class="pc-overlay">'
          + '<a class="btn btn-navy btn-sm" href="' + url + '">View Details</a>'
          + '<button class="btn btn-ghost btn-sm pc-cart">Add to Cart</button>'
        + '</div>'
    + '</div>'
    + '<div class="pc-body">'
      + '<div class="pc-cat">' + catLabel(p.category) + '</div>'
      + '<div class="pc-name">' + esc(p.name) + '</div>'
      + '<div class="pc-footer">'
        + '<div class="pc-prices">'
            + '<span class="pc-price">$' + p.price.toFixed(2) + '</span>'
            + (onSale ? '<span class="pc-old">$' + p.oldPrice.toFixed(2) + '</span>' : '')
          + '</div>'
        + '<button class="pc-add" title="Add to cart">+</button>'
      + '</div>'
    + '</div>';

  card.addEventListener('click', function(e){
    if (e.target.closest('button') || e.target.closest('a')) return;
    window.location.href = url;
  });
  card.style.cursor = 'pointer';

  card.querySelector('.pc-wish').addEventListener('click', function(e){
    e.stopPropagation(); toggleWishlist(p);
  });
  card.querySelector('.pc-cart').addEventListener('click', function(e){
    e.stopPropagation(); addToCart(p);
  });
  card.querySelector('.pc-add').addEventListener('click', function(e){
    e.stopPropagation(); addToCart(p);
  });

  return card;
}

/* ─────────────────────────────────────────────
   SCROLLER CARD
───────────────────────────────────────────── */
function makeScrollerCard(p, base) {
  base = base || '';
  var url    = base + 'product.html?id=' + p.id;
  var onSale = !!(p.oldPrice && p.oldPrice > p.price);

  var card = document.createElement('div');
  card.className = 'sc-card';

  var imgHtml = p.imagePath
    ? '<img src="' + esc(p.imagePath) + '" alt="' + esc(p.name) + '" loading="lazy" onerror="this.style.display=\'none\';">'
      + '<div class="sc-placeholder" style="display:none">' + (p.emoji || '📦') + '</div>'
    : '<div class="sc-placeholder">' + (p.emoji || '📦') + '</div>';

  card.innerHTML =
    '<div class="sc-img">'
      + imgHtml
      + (onSale ? '<span class="sc-sale">SALE</span>' : '')
    + '</div>'
    + '<div class="sc-body">'
      + '<div class="sc-cat">' + catLabel(p.category) + '</div>'
      + '<div class="sc-name">' + esc(p.name) + '</div>'
      + '<span class="sc-price">$' + p.price.toFixed(2) + '</span>'
      + (onSale ? '<span class="sc-old">$' + p.oldPrice.toFixed(2) + '</span>' : '')
    + '</div>';

  card.addEventListener('click', function(){ window.location.href = url; });
  return card;
}

/* ─────────────────────────────────────────────
   RENDER HELPERS
───────────────────────────────────────────── */
function renderProducts(containerId, products, base) {
  var el = document.getElementById(containerId);
  if (!el) return;
  el.innerHTML = '';
  products.forEach(function(p, i){
    var card = makeCard(p, base);
    card.style.animationDelay = (i * 0.04) + 's';
    el.appendChild(card);
  });
}

function renderScroller(trackId, products, base) {
  var el = document.getElementById(trackId);
  if (!el) return;
  el.innerHTML = '';
  products.forEach(function(p){ el.appendChild(makeScrollerCard(p, base)); });
}

/* ─────────────────────────────────────────────
   SCROLLER CONTROLS
───────────────────────────────────────────── */
function initScroller(trackId, prevId, nextId) {
  var track = document.getElementById(trackId);
  var prev  = document.getElementById(prevId);
  var next  = document.getElementById(nextId);
  if (prev && track) prev.addEventListener('click', function(){ track.scrollBy({ left: -480, behavior: 'smooth' }); });
  if (next && track) next.addEventListener('click', function(){ track.scrollBy({ left:  480, behavior: 'smooth' }); });
}

/* ─────────────────────────────────────────────
   SEARCH
───────────────────────────────────────────── */
function initSearch(base) {
  base = base || '';
  document.querySelectorAll('.search-box').forEach(function(box){
    var input = box.querySelector('input');
    var btn   = box.querySelector('.search-submit');
    if (!input || !btn) return;

    function go() {
      var q = input.value.trim().toLowerCase();
      if (!q) return;
      var hits = PRODUCTS.filter(function(p){
        return p.name.toLowerCase().indexOf(q) > -1
            || p.category.indexOf(q) > -1
            || (p.sku && p.sku.toLowerCase().indexOf(q) > -1);
      });
      if (!hits.length) { showToast('No products found for "' + input.value + '"'); return; }
      /* If we're on index.html, product.html is at pages/product.html */
      /* If we're in pages/, product.html is in same folder */
      window.location.href = base + 'product.html?id=' + hits[0].id;
    }

    btn.addEventListener('click', go);
    input.addEventListener('keypress', function(e){ if (e.key === 'Enter') go(); });
  });
}

/* ─────────────────────────────────────────────
   MOBILE NAV
───────────────────────────────────────────── */
function initNav() {
  var toggle = document.querySelector('.nav-toggle');
  var list   = document.querySelector('.nav-list');
  if (toggle && list) {
    toggle.addEventListener('click', function(){ list.classList.toggle('open'); });
  }
  document.querySelectorAll('.nav-item').forEach(function(item){
    if (!item.querySelector('.nav-drop')) return;
    item.querySelector('.nav-link').addEventListener('click', function(e){
      if (window.innerWidth <= 680) {
        e.preventDefault();
        item.classList.toggle('open');
      }
    });
  });
}

/* ─────────────────────────────────────────────
   PRODUCT DETAIL PAGE  (product.html)
───────────────────────────────────────────── */
function initProductDetail(base) {
  base = base || '';

  /* Read ?id= from URL */
  var params = new URLSearchParams(window.location.search);
  var id = params.get('id');
  var p  = id ? getById(id) : null;

  /* Product not found */
  if (!p) {
    var content = document.getElementById('pdContent');
    if (content) {
      content.innerHTML =
        '<div style="text-align:center;padding:80px 20px">'
        + '<div style="font-size:64px">😕</div>'
        + '<h2 style="margin:16px 0 8px;font-family:Cormorant Garamond,serif;color:#0d2340">Product not found</h2>'
        + '<p style="margin-bottom:24px;color:#6e7d96">That product doesn\'t exist. Check the URL or browse below.</p>'
        + '<a class="btn btn-navy" href="' + base + 'index.html">Back to Home</a>'
        + '</div>';
    }
    return;
  }

  /* ── Page <title> ── */
  document.title = p.name + ' — MANNA EVERMORE LLC';

  /* ── Breadcrumb ──
       product.html is IN /pages/ so category page is SAME folder (no ../ needed) */
  var bc = document.getElementById('pdBreadcrumb');
  if (bc) {
    bc.innerHTML =
      '<a href="' + base + 'index.html" style="color:var(--navy-3)">Home</a>'
      + '<span style="opacity:.4;margin:0 4px">›</span>'
      + '<a href="' + p.category + '.html" style="color:var(--navy-3)">' + catLabel(p.category) + '</a>'
      + '<span style="opacity:.4;margin:0 4px">›</span>'
      + '<span style="color:var(--g700)">' + esc(p.name) + '</span>';
  }

  /* ── Main image ── */
 var mainImg = document.getElementById('pdMainImg');
if (mainImg) {
    mainImg.innerHTML = '';
    if (p.imagePath) {
        var img = document.createElement('img');
        img.alt = p.name;
        // Yahan styling ko update kiya gaya hai
        img.style.cssText = 'width:100%; height:100%; object-fit:contain; padding:10px;'; 
        img.onerror = function() { mainImg.textContent = p.emoji || '📦'; };
        img.src = p.imagePath;
        mainImg.appendChild(img);
        
    } else {
        mainImg.style.fontSize = '110px';
        mainImg.textContent = p.emoji || '📦';
    }
}
  /* ── Thumbs (sync emoji) ── */
  ['pdThumb1','pdThumb2','pdThumb3'].forEach(function(tid){
    var t = document.getElementById(tid);
    if (t) t.textContent = p.emoji || '📦';
  });

  /* ── Category eyebrow ── */
  var catEl = document.getElementById('pdCat');
  if (catEl) catEl.textContent = catLabel(p.category);

  /* ── Title ── */
  var titleEl = document.getElementById('pdTitle');
  if (titleEl) titleEl.textContent = p.name;

  /* ── Price ── */
  var priceEl = document.getElementById('pdPrice');
  if (priceEl) {
    var onSale = !!(p.oldPrice && p.oldPrice > p.price);
    var pct = onSale ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
    priceEl.innerHTML =
      '<span class="pd-price">$' + p.price.toFixed(2) + '</span>'
      + (onSale ? '<span class="pd-old">$' + p.oldPrice.toFixed(2) + '</span>' : '')
      + (onSale ? '<span class="pd-off">' + pct + '% OFF</span>' : '');
  }

  /* ── Stock badge ── */
  var stockEl = document.getElementById('pdStock');
  if (stockEl) {
    var cls = p.stock === 'Low Stock' ? 'low' : p.stock === 'Out of Stock' ? 'out' : 'in';
    stockEl.className = 'pd-stock-badge ' + cls;
    stockEl.textContent = (cls === 'in' ? '✓ ' : '⚠ ') + (p.stock || 'In Stock');
  }

  /* ── Description ── */
  var descEl = document.getElementById('pdDesc');
  if (descEl) descEl.textContent = p.description || '';

  /* ── Features list ── */
  var featEl = document.getElementById('pdFeatures');
  if (featEl) {
    featEl.innerHTML = '';
    if (p.features && p.features.length) {
      var ul = document.createElement('ul');
      p.features.forEach(function(f){
        var li = document.createElement('li');
        li.textContent = f;
        ul.appendChild(li);
      });
      featEl.appendChild(ul);
    }
  }

  /* ── Meta grid ── */
  var metaEl = document.getElementById('pdMeta');
  if (metaEl) {
    metaEl.innerHTML =
      metaItem('SKU',        p.sku        || '—')
    + metaItem('Brand',      p.brand      || '—')
    + metaItem('Weight',     p.weight     || '—')
    + metaItem('Dimensions', p.dimensions || '—')
    + metaItem('UPC',        p.upc        || '—')
    + '<div class="pd-meta-item pd-meta-full">'
        + '<span>Availability</span>'
        + '<strong style="color:var(--green)">' + esc(p.stock || 'In Stock') + '</strong>'
      + '</div>';
  }

  /* ── Spec table ── */
  var specEl = document.getElementById('pdSpecTable');
  if (specEl) {
    specEl.innerHTML =
      specRow('SKU',          p.sku)
    + specRow('UPC',          p.upc)
    + specRow('Brand',        p.brand)
    + specRow('Weight',       p.weight)
    + specRow('Dimensions',   p.dimensions)
    + specRow('Category',     catLabel(p.category))
    + specRow('Availability', p.stock);
  }

  /* ── Description tab text ── */
  var tabDesc = document.getElementById('tabDescText');
  if (tabDesc) tabDesc.textContent = p.description || '';

  /* ── PayPal note ── */
  var ppEl = document.getElementById('pdPaypal');
  if (ppEl) {
    if (p.price >= 35) {
      ppEl.textContent = '💳 Pay in 4 interest-free payments of $' + (p.price / 4).toFixed(2) + ' with PayPal';
      ppEl.style.display = 'block';
    } else {
      ppEl.style.display = 'none';
    }
  }

  /* ── Wishlist button ── */
  var wBtn = document.getElementById('pdWishBtn');
  if (wBtn) {
    function refreshWish() {
      var on = isWishlisted(p.id);
      wBtn.classList.toggle('active', on);
      wBtn.textContent = on ? '❤️' : '🤍';
    }
    refreshWish();
    wBtn.addEventListener('click', function(){ toggleWishlist(p); refreshWish(); });
  }

  /* ── Add to Cart ── */
  var cartBtn = document.getElementById('pdCartBtn');
  if (cartBtn) {
    cartBtn.addEventListener('click', function(){
      var qty = parseInt(document.getElementById('pdQtyVal').value) || 1;
      for (var i = 0; i < qty; i++) addToCart(p);
    });
  }

  /* ── Qty +/- ── */
  var qMinus = document.getElementById('pdQtyMinus');
  var qPlus  = document.getElementById('pdQtyPlus');
  var qVal   = document.getElementById('pdQtyVal');
  if (qMinus && qVal) qMinus.addEventListener('click', function(){ qVal.value = Math.max(1, parseInt(qVal.value) - 1); });
  if (qPlus  && qVal) qPlus.addEventListener('click',  function(){ qVal.value = Math.min(99, parseInt(qVal.value) + 1); });

  /* ── Related products ── (same folder base '') */
  var related = getRelated(p.id, 4);
  renderProducts('pdRelated', related, '');
}

/* ─────────────────────────────────────────────
   WISHLIST PAGE
───────────────────────────────────────────── */
function initWishlistPage(base) {
  base = base || '';
  var grid  = document.getElementById('wishGrid');
  var empty = document.getElementById('wishEmpty');
  if (!grid) return;

  function refresh() {
    if (!wishlist.length) {
      grid.innerHTML = '';
      if (empty) empty.style.display = 'block';
      return;
    }
    if (empty) empty.style.display = 'none';
    var prods = wishlist.map(function(w){ return getById(w.id); }).filter(Boolean);
    renderProducts('wishGrid', prods, base);
  }
  refresh();
}

/* ─────────────────────────────────────────────
   TABS
───────────────────────────────────────────── */
function initTabs() {
  document.querySelectorAll('.tab-nav').forEach(function(nav){
    nav.querySelectorAll('.tab-btn').forEach(function(btn){
      btn.addEventListener('click', function(){
        nav.querySelectorAll('.tab-btn').forEach(function(b){ b.classList.remove('active'); });
        document.querySelectorAll('.tab-pane').forEach(function(p){ p.classList.remove('active'); });
        btn.classList.add('active');
        var pane = document.getElementById(btn.dataset.tab);
        if (pane) pane.classList.add('active');
      });
    });
  });
}

/* ─────────────────────────────────────────────
   CONTACT FORM
───────────────────────────────────────────── */
function initContactForm() {
  var form = document.getElementById('contactForm');
  if (!form) return;
  form.addEventListener('submit', function(e){
    e.preventDefault();
    showToast('Message sent! We\'ll be in touch soon ✉️', 'success');
    form.reset();
  });
}

/* ─────────────────────────────────────────────
   NEWSLETTER
───────────────────────────────────────────── */
function initNewsletter() {
  document.querySelectorAll('.nl-form').forEach(function(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      showToast('Thanks for subscribing! 🎉', 'success');
      form.reset();
    });
  });
}

/* ─────────────────────────────────────────────
   TOAST
───────────────────────────────────────────── */
function showToast(msg, type) {
  var t = document.getElementById('gToast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'gToast';
    t.className = 'toast';
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.className = 'toast' + (type ? ' ' + type : '');
  requestAnimationFrame(function(){ t.classList.add('show'); });
  clearTimeout(t._timer);
  t._timer = setTimeout(function(){ t.classList.remove('show'); }, 3200);
}

/* ─────────────────────────────────────────────
   UTILITY
───────────────────────────────────────────── */
function esc(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function catLabel(c) {
  return c === 'food-service' ? 'Food Service' : c === 'school-supplies' ? 'School Supplies' : c;
}

function metaItem(label, value) {
  return '<div class="pd-meta-item"><span>' + esc(label) + '</span><strong>' + esc(value) + '</strong></div>';
}

function specRow(label, value) {
  return '<tr><td>' + esc(label) + '</td><td>' + esc(value || '—') + '</td></tr>';
}

/* ─────────────────────────────────────────────
   DOM READY — runs on every page
───────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function(){
  refreshCartBadge();
  refreshWishlistBadge();
  initNav();
  initTabs();
  initNewsletter();
  initContactForm();

  var overlay  = document.getElementById('cartOverlay');
  var closeBtn = document.getElementById('cartCloseBtn');
  var checkout = document.getElementById('cartCheckoutBtn');
  if (overlay)  overlay.addEventListener('click', closeCart);
  if (closeBtn) closeBtn.addEventListener('click', closeCart);
  if (checkout) checkout.addEventListener('click', function(){ window.location.href = 'payment.html'; });

  document.querySelectorAll('.open-cart').forEach(function(btn){
    btn.addEventListener('click', openCart);
  });
});
