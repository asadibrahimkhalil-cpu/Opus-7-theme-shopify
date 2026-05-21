/* Pellair Oils — Theme JS
 * Cart drawer, search overlay, mobile menu, product gallery, qty steppers, AJAX cart
 */
(function () {
  'use strict';
  var P = window.Pellair = window.Pellair || {};

  function $(s, c) { return (c || document).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function on(el, ev, fn) { if (!el) return; ev.split(' ').forEach(function (e) { el.addEventListener(e, fn); }); }

  function formatMoney(cents) {
    var fmt = (P.money_format || '${{amount}}');
    var n = (cents / 100).toFixed(2);
    return fmt.replace(/\{\{\s*amount\s*\}\}/g, n).replace(/\{\{\s*amount_no_decimals\s*\}\}/g, Math.round(cents / 100));
  }
  P.formatMoney = formatMoney;

  /* ---------- Mobile nav ---------- */
  on($('[data-mobile-nav-open]'), 'click', function () {
    var n = $('#MobileNav'); if (!n) return;
    n.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
  });
  document.addEventListener('click', function (e) {
    if (e.target.matches('[data-mobile-nav-close],#MobileNav') ) {
      var n = $('#MobileNav'); if (!n) return;
      n.removeAttribute('open');
      document.body.style.overflow = '';
    }
  });

  /* ---------- Search overlay ---------- */
  var searchEl = $('#SearchOverlay');
  on($('[data-search-open]'), 'click', function () { openSearch(); });
  function openSearch() {
    if (!searchEl) return;
    searchEl.setAttribute('data-open', 'true');
    setTimeout(function () { var i = $('input', searchEl); if (i) i.focus(); }, 50);
  }
  function closeSearch() { if (searchEl) searchEl.setAttribute('data-open', 'false'); }
  on(searchEl, 'click', function (e) { if (e.target === searchEl || e.target.matches('[data-search-close]')) closeSearch(); });
  on(document, 'keydown', function (e) { if (e.key === 'Escape') { closeSearch(); closeCart(); } });

  if (searchEl) {
    var input = $('input', searchEl), results = $('.results', searchEl), tt;
    on(input, 'input', function () {
      clearTimeout(tt);
      var q = this.value.trim();
      if (!q) { results.innerHTML = ''; return; }
      tt = setTimeout(function () { runPredictive(q); }, 200);
    });
    function runPredictive(q) {
      fetch(P.routes.predictive_search_url + '?q=' + encodeURIComponent(q) + '&resources[type]=product&resources[limit]=8&section_id=predictive-search')
        .then(function (r) { return r.text(); })
        .then(function (html) {
          // fallback to JSON if section not present
          fetch(P.routes.predictive_search_url + '.json?q=' + encodeURIComponent(q) + '&resources[type]=product&resources[limit]=8')
            .then(function(r){return r.json()})
            .then(function(data){
              var items = (data.resources && data.resources.results && data.resources.results.products) || [];
              if (!items.length) { results.innerHTML = '<p class="muted center" style="padding:1rem">No matches found.</p>'; return; }
              results.innerHTML = items.map(function (p) {
                var img = (p.image || (p.featured_image && p.featured_image.url) || '');
                return '<a href="' + p.url + '">' +
                  (img ? '<img src="' + img + '" alt="">' : '') +
                  '<div><div class="serif" style="color:var(--color-heading)">' + p.title + '</div>' +
                  '<div class="muted small">' + (p.vendor || '') + '</div></div></a>';
              }).join('');
            });
        });
    }
  }

  /* ---------- Cart drawer ---------- */
  var cartEl = $('#CartDrawer');
  var cartOverlay = $('#CartOverlay');
  function openCart() { if (!cartEl) return; cartEl.setAttribute('data-open', 'true'); cartOverlay && cartOverlay.setAttribute('data-open', 'true'); document.body.style.overflow = 'hidden'; refreshCart(); }
  function closeCart() { if (!cartEl) return; cartEl.setAttribute('data-open', 'false'); cartOverlay && cartOverlay.setAttribute('data-open', 'false'); document.body.style.overflow = ''; }
  P.openCart = openCart; P.closeCart = closeCart;

  document.addEventListener('click', function (e) {
    var openBtn = e.target.closest('[data-cart-open]');
    if (openBtn) { e.preventDefault(); openCart(); }
    if (e.target.matches('[data-cart-close]') || e.target === cartOverlay) { closeCart(); }
  });

  function refreshCart() {
    fetch('/cart.js', { headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.json(); }).then(renderCart);
  }
  function renderCart(cart) {
    if (!cartEl) return;
    var itemsEl = $('[data-cart-items]', cartEl);
    var subEl = $('[data-cart-subtotal]', cartEl);
    var countEls = $$('[data-cart-count]');
    countEls.forEach(function (el) { el.textContent = cart.item_count; el.style.display = cart.item_count ? '' : 'none'; });
    if (!cart.item_count) {
      itemsEl.innerHTML = '<div class="cart-empty"><p class="serif" style="font-size:1.4rem;color:var(--color-heading)">Your order is empty</p><p>Approved trade partners — start with our latest releases.</p><a href="/collections/all" class="btn btn-ghost">Browse catalog</a></div>';
      if (subEl) subEl.textContent = '';
      var foot = $('[data-cart-foot]', cartEl); if (foot) foot.style.display = 'none';
      return;
    }
    var foot = $('[data-cart-foot]', cartEl); if (foot) foot.style.display = '';
    itemsEl.innerHTML = cart.items.map(function (it) {
      var opts = (it.options_with_values || []).map(function (o) { return o.name + ': ' + o.value; }).join(' · ');
      return '<div class="cart-line" data-line="' + it.key + '">' +
        '<a href="' + it.url + '">' + (it.image ? '<img src="' + it.image + '" alt="">' : '') + '</a>' +
        '<div><p class="name"><a href="' + it.url + '">' + it.product_title + '</a></p>' +
        (opts ? '<p class="opts">' + opts + '</p>' : '') +
        '<div class="qty"><button type="button" data-qty-dec aria-label="Decrease">−</button>' +
        '<input type="number" value="' + it.quantity + '" min="0" data-qty-input>' +
        '<button type="button" data-qty-inc aria-label="Increase">+</button></div></div>' +
        '<div class="price">' + formatMoney(it.final_line_price) + '<br><button type="button" data-line-remove class="muted small" style="margin-top:.4rem">Remove</button></div>' +
        '</div>';
    }).join('');
    if (subEl) subEl.textContent = formatMoney(cart.total_price);
  }

  document.addEventListener('click', function (e) {
    var line = e.target.closest('[data-line]');
    if (!line) return;
    var key = line.getAttribute('data-line');
    var input = $('[data-qty-input]', line);
    if (e.target.matches('[data-qty-inc]')) { input.value = parseInt(input.value || '1', 10) + 1; updateLine(key, input.value); }
    if (e.target.matches('[data-qty-dec]')) { input.value = Math.max(0, parseInt(input.value || '1', 10) - 1); updateLine(key, input.value); }
    if (e.target.matches('[data-line-remove]')) { updateLine(key, 0); }
  });
  document.addEventListener('change', function (e) {
    if (!e.target.matches('[data-qty-input]')) return;
    var line = e.target.closest('[data-line]');
    updateLine(line.getAttribute('data-line'), e.target.value);
  });
  function updateLine(id, qty) {
    fetch(P.routes.cart_change_url + '.js', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ id: id, quantity: parseInt(qty || 0, 10) })
    }).then(function (r) { return r.json(); }).then(renderCart);
  }

  /* ---------- Add to cart (AJAX) ---------- */
  document.addEventListener('submit', function (e) {
    var form = e.target.closest('form[action*="/cart/add"]');
    if (!form) return;
    if (form.dataset.noAjax === 'true') return;
    e.preventDefault();
    var btn = form.querySelector('[type=submit]');
    var label = btn ? btn.innerHTML : '';
    if (btn) { btn.disabled = true; btn.innerHTML = 'Adding…'; }
    var fd = new FormData(form);
    fetch(P.routes.cart_add_url + '.js', { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, body: j }; }); })
      .then(function (res) {
        if (!res.ok) {
          alert(res.body.description || res.body.message || 'Could not add to cart.');
          return;
        }
        openCart();
      })
      .finally(function () {
        if (btn) { btn.disabled = false; btn.innerHTML = label; }
      });
  });

  /* ---------- Qty steppers (product page) ---------- */
  document.addEventListener('click', function (e) {
    var stepper = e.target.closest('.qty');
    if (!stepper) return;
    var input = $('input', stepper);
    if (!input) return;
    if (e.target.matches('[data-qty-page-inc]')) { input.value = parseInt(input.value || '1', 10) + 1; input.dispatchEvent(new Event('change', { bubbles: true })); }
    if (e.target.matches('[data-qty-page-dec]')) { input.value = Math.max(parseInt(input.min || '1', 10), parseInt(input.value || '1', 10) - 1); input.dispatchEvent(new Event('change', { bubbles: true })); }
  });

  /* ---------- Product gallery ---------- */
  $$('[data-gallery]').forEach(function (g) {
    var main = $('[data-gallery-main] img', g);
    $$('[data-gallery-thumb]', g).forEach(function (b) {
      on(b, 'click', function () {
        $$('[data-gallery-thumb]', g).forEach(function (x) { x.classList.remove('is-active'); });
        b.classList.add('is-active');
        if (main) main.src = b.dataset.full || $('img', b).src;
      });
    });
  });

  /* ---------- Product variant select ---------- */
  $$('[data-product-form]').forEach(function (form) {
    var variants;
    try { variants = JSON.parse(form.dataset.variants || '[]'); } catch (e) { variants = []; }
    var optionInputs = $$('[data-option-input]', form);
    var idInput = $('[name="id"]', form);
    var priceEl = $('[data-price]');
    var compareEl = $('[data-compare]');
    var unavail = $('[data-unavailable]');
    function selectedOptions() {
      var groups = {};
      optionInputs.forEach(function (i) {
        if (i.type === 'radio' && !i.checked) return;
        groups[i.dataset.optionInput] = i.value;
      });
      return Object.keys(groups).sort(function(a,b){return parseInt(a,10)-parseInt(b,10)}).map(function (k) { return groups[k]; });
    }
    function update() {
      var sel = selectedOptions();
      var match = variants.find(function (v) {
        return JSON.stringify(v.options) === JSON.stringify(sel);
      });
      if (!match) { if (unavail) unavail.hidden = false; if (idInput) idInput.value = ''; return; }
      if (unavail) unavail.hidden = true;
      if (idInput) idInput.value = match.id;
      if (priceEl) priceEl.textContent = formatMoney(match.price);
      if (compareEl) {
        if (match.compare_at_price && match.compare_at_price > match.price) {
          compareEl.textContent = formatMoney(match.compare_at_price); compareEl.hidden = false;
        } else { compareEl.hidden = true; }
      }
      var btn = $('[data-atc]', form);
      if (btn) {
        if (!match.available) { btn.disabled = true; btn.innerHTML = 'Sold out'; }
        else { btn.disabled = false; btn.innerHTML = btn.dataset.label || 'Add to cart'; }
      }
    }
    optionInputs.forEach(function (i) { on(i, 'change', update); });
    update();
  });

  /* ---------- Header scroll shadow ---------- */
  var header = $('.site-header');
  if (header) {
    var lastY = 0;
    on(window, 'scroll', function () {
      var y = window.scrollY;
      header.classList.toggle('scrolled', y > 8);
      lastY = y;
    });
  }
})();
