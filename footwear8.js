// ============================================================
//  footwear.js  –  MARIA-SPORTS-WEAR
//  Renders product grid + full shopping cart (slide-in drawer)
//  Orders are saved to localStorage → admin.html reads them
// ============================================================

// ── Cart state ───────────────────────────────────────────────
let cart = [];   // { product, selectedColor, selectedSize, qty }
const SIZES = [38, 39, 40, 41, 42, 43, 44, 45];

// ── Colour hex map (for swatch dots) ────────────────────────
const COLOR_HEX = {
  black: '#1a1a1a', white: '#f5f5f5', red: '#e63946',
  blue:  '#4361ee', gray: '#9e9e9e',  grey: '#9e9e9e',
  brown: '#795548', pink: '#f48fb1',  yellow: '#fdd835'
};

// ── Format price (Tanzanian shillings) ──────────────────────
function formatPrice(amount) {
  return 'TZS ' + amount.toLocaleString();
}

// ── Build colour swatches HTML ───────────────────────────────
function buildSwatches(colorObj) {
  return Object.values(colorObj).map(color =>
    `<span class="swatch" style="background:${COLOR_HEX[color] || '#ccc'}" title="${color}"></span>`
  ).join('');
}

// ── Render all product cards into .js-grid-container ────────
function renderProducts() {
  const grid = document.querySelector('.js-grid-container');
  if (!grid) return;

  grid.innerHTML = products.map((product, index) => {
    const colors = Object.values(product.color_available);

    return `
      <div class="product-card" style="animation-delay: ${index * 60}ms">
        <div class="card-image-wrap">
          <img src="${product.image}" alt="${product.name}" loading="lazy"
               onerror="this.src=''; this.parentElement.classList.add('img-error')">
          <button class="quick-add-btn" onclick="openColorPicker(${index})">
            + Add to Cart
          </button>
        </div>
        <div class="card-info">
          <h3 class="card-name">${product.name}</h3>
          <p class="card-price">${formatPrice(product.price)}</p>
          <div class="card-swatches">${buildSwatches(product.color_available)}</div>
        </div>
      </div>`;
  }).join('');
}

// ── Color picker modal ───────────────────────────────────────
function openColorPicker(productIndex) {
  const product = products[productIndex];
  const colors  = Object.values(product.color_available);

  document.getElementById('picker-title').textContent = product.name;
  document.getElementById('picker-price').textContent = formatPrice(product.price);

  const optionsEl = document.getElementById('picker-options');
  optionsEl.innerHTML = colors.map(color => `
    <button class="color-option" onclick="selectPickerColor(this, '${color}')">
      <span class="swatch-lg" style="background:${COLOR_HEX[color] || '#ccc'}"></span>
      <span>${color}</span>
    </button>`).join('');

  const sizesEl = document.getElementById('picker-sizes');
  sizesEl.innerHTML = SIZES.map(size => `
    <button class="size-option" onclick="selectPickerSize(this, ${size})">${size}</button>`
  ).join('');

  document.getElementById('picker-selected-color').value = '';
  document.getElementById('picker-selected-size').value = '';
  document.getElementById('picker-add-btn').dataset.index = productIndex;

  document.getElementById('color-picker-modal').classList.add('open');
}

function selectPickerColor(btn, color) {
  document.querySelectorAll('.color-option').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  document.getElementById('picker-selected-color').value = color;
}

function selectPickerSize(btn, size) {
  document.querySelectorAll('.size-option').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  document.getElementById('picker-selected-size').value = size;
}

function closeColorPicker() {
  document.getElementById('color-picker-modal').classList.remove('open');
}

function confirmAddToCart() {
  const color = document.getElementById('picker-selected-color').value;
  const size  = document.getElementById('picker-selected-size').value;
  if (!color) { alert('Please select a colour first.'); return; }
  if (!size)  { alert('Please select a size first.'); return; }

  const index   = +document.getElementById('picker-add-btn').dataset.index;
  const product = products[index];
  addToCart(product, color, size);
  closeColorPicker();
  openCart();
}

// ── Cart logic ───────────────────────────────────────────────
function addToCart(product, selectedColor, selectedSize) {
  const existing = cart.find(
    item => item.product.name === product.name && item.selectedColor === selectedColor && item.selectedSize === selectedSize
  );
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ product, selectedColor, selectedSize, qty: 1 });
  }
  updateCartBadge();
  renderCart();
}

function removeFromCart(index) {
  cart.splice(index, 1);
  updateCartBadge();
  renderCart();
}

function changeQty(index, delta) {
  cart[index].qty += delta;
  if (cart[index].qty <= 0) removeFromCart(index);
  else { updateCartBadge(); renderCart(); }
}

function cartTotal() {
  return cart.reduce((sum, item) => sum + item.product.price * item.qty, 0);
}

function updateCartBadge() {
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const badge = document.getElementById('cart-badge');
  badge.textContent = totalItems;
  badge.style.display = totalItems > 0 ? 'flex' : 'none';
}

// ── Render cart items ────────────────────────────────────────
function renderCart() {
  const listEl  = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  const emptyEl = document.getElementById('cart-empty');
  const footerEl = document.getElementById('cart-footer');

  if (cart.length === 0) {
    listEl.innerHTML  = '';
    emptyEl.style.display = 'flex';
    footerEl.style.display = 'none';
    return;
  }

  emptyEl.style.display  = 'none';
  footerEl.style.display = 'block';

  listEl.innerHTML = cart.map((item, i) => `
    <div class="cart-item">
      <div class="cart-item-img-wrap">
        <img src="${item.product.image}" alt="${item.product.name}"
             onerror="this.src=''; this.parentElement.classList.add('img-error')">
      </div>
      <div class="cart-item-info">
        <p class="cart-item-name">${item.product.name}</p>
        <p class="cart-item-color">
          <span class="swatch-sm" style="background:${COLOR_HEX[item.selectedColor] || '#ccc'}"></span>
          ${item.selectedColor}
        </p>
        <p class="cart-item-size">Size: <strong>${item.selectedSize}</strong></p>
        <p class="cart-item-price">${formatPrice(item.product.price * item.qty)}</p>
        <div class="qty-row">
          <button class="qty-btn" onclick="changeQty(${i}, -1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${i}, +1)">+</button>
          <button class="remove-btn" onclick="removeFromCart(${i})">Remove</button>
        </div>
      </div>
    </div>`).join('');

  totalEl.textContent = formatPrice(cartTotal());
}

// ── Cart drawer open / close ─────────────────────────────────
function openCart() {
  document.getElementById('cart-drawer').classList.add('open');
  document.getElementById('cart-overlay').classList.add('open');
}

function closeCart() {
  document.getElementById('cart-drawer').classList.remove('open');
  document.getElementById('cart-overlay').classList.remove('open');
}

// ── Checkout ─────────────────────────────────────────────────
function proceedToCheckout() {
  if (cart.length === 0) return;

  const lines = cart.map(item =>
    `• ${item.product.name} (${item.selectedColor}, Size ${item.selectedSize}) x${item.qty} = ${formatPrice(item.product.price * item.qty)}`
  );
  lines.push('');
  lines.push('TOTAL: ' + formatPrice(cartTotal()));

  document.getElementById('checkout-summary').textContent = lines.join('\n');
  document.getElementById('checkout-total-amount').textContent = formatPrice(cartTotal());
  document.getElementById('checkout-modal').classList.add('open');
  closeCart();
}

function closeCheckout() {
  document.getElementById('checkout-modal').classList.remove('open');
}

// ── Copy payment number to clipboard ─────────────────────────
function copyNumber(num, btn) {
  navigator.clipboard.writeText(num).then(() => {
    const orig = btn.textContent;
    btn.textContent = 'Copied!';
    btn.style.background = '#2ecc71';
    btn.style.color = '#fff';
    setTimeout(() => {
      btn.textContent = orig;
      btn.style.background = '';
      btn.style.color = '';
    }, 2000);
  });
}

// ── Save order to localStorage (admin reads this) ────────────
function saveOrderToAdmin(orderData) {
  const KEY = 'mariasportswear_orders';
  let orders = [];
  try {
    orders = JSON.parse(localStorage.getItem(KEY) || '[]');
  } catch(e) { orders = []; }
  orders.unshift(orderData); // newest first
  localStorage.setItem(KEY, JSON.stringify(orders));

  // Dispatch storage event so admin page updates if open in same browser
  window.dispatchEvent(new StorageEvent('storage', {
    key: KEY,
    newValue: JSON.stringify(orders),
    storageArea: localStorage
  }));
}

// ── Place order ──────────────────────────────────────────────
function placeOrder(e) {
  e.preventDefault();
  const name     = document.getElementById('order-name').value.trim();
  const phone    = document.getElementById('order-phone').value.trim();
  const addr     = document.getElementById('order-address').value.trim();

  if (!name || !phone || !addr) return;

  // Build order object
  const order = {
    id:        'ORD-' + Date.now(),
    timestamp: new Date().toISOString(),
    status:    'pending',
    customer: { name, phone, location: addr },
    items: cart.map(item => ({
      name:    item.product.name,
      color:   item.selectedColor,
      size:    item.selectedSize,
      price:   item.product.price,
      qty:     item.qty,
      subtotal: item.product.price * item.qty
    })),
    total: cartTotal()
  };

  // Save to localStorage → admin platform picks this up
  saveOrderToAdmin(order);

  // Show success
  showOrderSuccess(name, order.id);

  // Reset
  cart = [];
  updateCartBadge();
  renderCart();
  closeCheckout();
  document.getElementById('order-form').reset();
}

// ── Success toast ────────────────────────────────────────────
function showOrderSuccess(name, orderId) {
  const toast = document.createElement('div');
  toast.id = 'order-toast';
  toast.innerHTML = `
    <div class="toast-icon">✓</div>
    <div>
      <strong>Order Placed!</strong>
      <p>Thank you, ${name}! Order <em>${orderId}</em> has been sent.</p>
      <p style="font-size:11px;opacity:.7;margin-top:4px">We'll contact you to confirm delivery.</p>
    </div>`;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 10);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 4500);
}

// ── Inject HTML scaffolding ──────────────────────────────────
function injectCartUI() {
  // Inject toast styles
  const toastStyle = document.createElement('style');
  toastStyle.textContent = `
    #order-toast {
      position: fixed; bottom: 28px; left: 50%; transform: translateX(-50%) translateY(20px);
      background: #0d0d0d; color: #fafafa;
      padding: 16px 22px; border-radius: 12px;
      display: flex; align-items: flex-start; gap: 14px;
      z-index: 9999; opacity: 0; transition: opacity .35s, transform .35s;
      box-shadow: 0 8px 32px rgba(0,0,0,.3); max-width: 360px; width: calc(100vw - 40px);
      font-family: 'DM Sans', sans-serif; font-size: 13px; line-height: 1.5;
    }
    #order-toast.show { opacity: 1; transform: translateX(-50%) translateY(0); }
    .toast-icon {
      width: 32px; height: 32px; border-radius: 50%;
      background: #e63946; color: #fff;
      display: flex; align-items: center; justify-content: center;
      font-size: 16px; font-weight: 700; flex-shrink: 0; margin-top: 2px;
    }
    #order-toast strong { font-size: 14px; display: block; margin-bottom: 2px; }
    #order-toast em { color: #e63946; font-style: normal; font-weight: 600; }

    /* ── Payment section styles ── */
    .payment-section { margin: 18px 0 0; border-top: 1px solid #e0e0e0; padding-top: 16px; }
    .payment-title { font-size: 10px; text-transform: uppercase; letter-spacing: 1.5px; font-weight: 600; color: #888; margin-bottom: 12px; }
    .payment-cards { display: flex; flex-direction: column; gap: 10px; }
    .payment-card { border: 1.5px solid #e0e0e0; border-radius: 10px; padding: 12px 14px; display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .payment-card.airtel { border-color: #e63946; background: #fff8f8; }
    .payment-card.vodacom { border-color: #cc0000; background: #fff8f8; }
    .payment-logo { font-family: 'Bebas Neue', sans-serif; font-size: 15px; letter-spacing: 1px; display: flex; align-items: center; gap: 6px; min-width: 80px; }
    .payment-logo .dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .airtel .dot { background: #e63946; }
    .vodacom .dot { background: #cc0000; }
    .payment-num { font-family: 'DM Sans', sans-serif; font-size: 16px; font-weight: 700; letter-spacing: 1px; flex: 1; text-align: center; }
    .copy-btn { background: #f2f2f0; border: 1px solid #e0e0e0; padding: 5px 12px; border-radius: 6px; font-family: 'DM Sans', sans-serif; font-size: 11px; font-weight: 600; cursor: pointer; transition: all .2s; white-space: nowrap; }
    .copy-btn:hover { border-color: #0d0d0d; background: #0d0d0d; color: #fff; }
    .payment-note { margin-top: 12px; background: #f4f4f2; border-radius: 8px; padding: 11px 13px; font-size: 12px; line-height: 1.7; color: #444; }
    .payment-note strong { color: #0d0d0d; }
    .call-link { display: inline-flex; align-items: center; gap: 4px; color: #e63946; font-weight: 600; text-decoration: none; }
    .call-link:hover { text-decoration: underline; }
    .total-banner { background: #0d0d0d; color: #fafafa; border-radius: 8px; padding: 12px 14px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; font-size: 13px; }
    .total-banner span:last-child { font-family: 'Bebas Neue', sans-serif; font-size: 22px; letter-spacing: 1px; color: #e63946; }
  `;
  document.head.appendChild(toastStyle);

  document.body.insertAdjacentHTML('beforeend', `

    <!-- Order tracker button (fixed top-right, left of cart) -->
    <button class="tracker-toggle-btn" onclick="openTracker()" aria-label="Track your order" title="Track Order">
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
           stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 10V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l2-1.14"/>
        <path d="M16.5 9.4L7.55 4.24"/>
        <polyline points="3.29 7 12 12 20.71 7"/>
        <line x1="12" y1="22" x2="12" y2="12"/>
        <circle cx="18.5" cy="15.5" r="2.5"/>
        <path d="M20.27 17.27L22 19"/>
      </svg>
      <span class="tracker-label">Track</span>
    </button>

    <!-- Cart toggle button (fixed top-right) -->
    <button class="cart-toggle-btn" onclick="openCart()" aria-label="Open cart">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
           stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
        <line x1="3" y1="6" x2="21" y2="6"/>
        <path d="M16 10a4 4 0 01-8 0"/>
      </svg>
      <span id="cart-badge" style="display:none">0</span>
    </button>

    <!-- Order Tracker Modal -->
    <div id="tracker-modal">
      <div class="modal-box tracker-box">
        <div class="modal-header">
          <h3>Track Your Order</h3>
          <button class="close-btn" onclick="closeTracker()">✕</button>
        </div>
        <div class="tracker-search">
          <input type="text" id="tracker-input" placeholder="Enter Order ID e.g. ORD-1234567890" />
          <button class="tracker-search-btn" onclick="lookupOrder()">Search</button>
        </div>
        <div id="tracker-result"></div>
        <div class="tracker-hint">
          <button class="tracker-all-btn" onclick="showAllOrders()">📋 Show all my orders</button>
        </div>
      </div>
    </div>

    <!-- Cart overlay -->
    <div id="cart-overlay" onclick="closeCart()"></div>

    <!-- Cart drawer -->
    <div id="cart-drawer">
      <div class="cart-header">
        <h2>Your Cart</h2>
        <button class="close-btn" onclick="closeCart()">✕</button>
      </div>
      <div id="cart-empty">
        <p>Your cart is empty.</p>
        <p style="font-size:13px;opacity:.6">Add some shoes to get started!</p>
      </div>
      <div id="cart-items"></div>
      <div id="cart-footer">
        <div class="cart-total-row">
          <span>Total</span>
          <span id="cart-total">TZS 0</span>
        </div>
        <button class="checkout-btn" onclick="proceedToCheckout()">Proceed to Checkout →</button>
      </div>
    </div>

    <!-- Colour picker modal -->
    <div id="color-picker-modal" onclick="e => { if(e.target===this) closeColorPicker(); }">
      <div class="modal-box">
        <div class="modal-header">
          <div>
            <h3 id="picker-title"></h3>
            <p id="picker-price" style="font-size:13px;opacity:.7;margin:2px 0 0"></p>
          </div>
          <button class="close-btn" onclick="closeColorPicker()">✕</button>
        </div>
        <p style="font-size:13px;margin:0 0 12px">Choose a colour:</p>
        <div id="picker-options"></div>
        <p style="font-size:13px;margin:16px 0 8px">Choose a size:</p>
        <div id="picker-sizes" class="size-grid"></div>
        <input type="hidden" id="picker-selected-color">
        <input type="hidden" id="picker-selected-size">
        <button id="picker-add-btn" class="checkout-btn" onclick="confirmAddToCart()" style="margin-top:16px">
          Add to Cart
        </button>
      </div>
    </div>

    <!-- Checkout / order form modal -->
    <div id="checkout-modal">
      <div class="modal-box" style="max-width:420px">
        <div class="modal-header">
          <h3>Place Your Order</h3>
          <button class="close-btn" onclick="closeCheckout()">✕</button>
        </div>
        <pre id="checkout-summary"></pre>

        <!-- Step 1: Customer details -->
        <form id="order-form" onsubmit="placeOrder(event)">
          <label>Full Name
            <input type="text" id="order-name" placeholder="Maria Joseph" required>
          </label>
          <label>Phone Number
            <input type="tel" id="order-phone" placeholder="+255 700 000 000" required>
          </label>
          <label>Delivery Location
            <input type="text" id="order-address" placeholder="Arusha, Tanzania" required>
          </label>

          <!-- Step 2: Payment info -->
          <div class="payment-section">
            <div class="payment-title">💳 Pay Before Confirming</div>

            <div class="total-banner">
              <span>Amount to Pay</span>
              <span id="checkout-total-amount">TZS 0</span>
            </div>

            <div class="payment-cards">
              <div class="payment-card airtel">
                <div class="payment-logo">
                  <span class="dot"></span>
                  Airtel
                </div>
                <div class="payment-num">124567</div>
                <button type="button" class="copy-btn" onclick="copyNumber('124567', this)">Copy</button>
              </div>
              <div class="payment-card vodacom">
                <div class="payment-logo">
                  <span class="dot"></span>
                  M-Pesa
                </div>
                <div class="payment-num">56835656</div>
                <button type="button" class="copy-btn" onclick="copyNumber('56835656', this)">Copy</button>
              </div>
            </div>

            <div class="payment-note">
              <strong>How to complete your order:</strong><br>
              1. Send the full payment to one of the numbers above.<br>
              2. Fill in your details and click <em>Confirm Order</em>.<br>
              3. After paying, call us to confirm: <a class="call-link" href="tel:+255789428088">📞 +255 789 428 088</a>
            </div>
          </div>

          <button type="submit" class="checkout-btn" style="margin-top:16px">✓ Confirm Order</button>
        </form>
      </div>
    </div>
  `);
}

// ── Order Tracker ─────────────────────────────────────────────
const STATUS_STEPS = ['pending', 'confirmed', 'shipped', 'delivered'];
const STATUS_LABELS = {
  pending:   { label: 'Pending',   icon: '🕐', desc: 'Your order has been received and is awaiting admin confirmation.' },
  confirmed: { label: 'Confirmed', icon: '✅', desc: 'Your order has been confirmed! We are preparing your items.' },
  shipped:   { label: 'Shipped',   icon: '🚚', desc: 'Your order is on its way! Expect delivery soon.' },
  delivered: { label: 'Delivered', icon: '🎉', desc: 'Your order has been delivered. Enjoy your new footwear!' },
  cancelled: { label: 'Cancelled', icon: '❌', desc: 'This order has been cancelled. Please contact us for support.' }
};

function openTracker() {
  document.getElementById('tracker-modal').classList.add('open');
  document.getElementById('tracker-input').focus();
}

function closeTracker() {
  document.getElementById('tracker-modal').classList.remove('open');
}

function getAllOrders() {
  try {
    return JSON.parse(localStorage.getItem('mariasportswear_orders') || '[]');
  } catch(e) { return []; }
}

function lookupOrder() {
  const id = document.getElementById('tracker-input').value.trim().toUpperCase();
  if (!id) { renderTrackerResult(null, 'Please enter an Order ID.'); return; }
  const orders = getAllOrders();
  const order = orders.find(o => o.id.toUpperCase() === id);
  if (!order) {
    renderTrackerResult(null, `No order found with ID <strong>${id}</strong>.<br>Please check your Order ID and try again.`);
  } else {
    renderTrackerResult(order);
  }
}

function showAllOrders() {
  const orders = getAllOrders();
  const resultEl = document.getElementById('tracker-result');
  if (orders.length === 0) {
    resultEl.innerHTML = `<div class="tracker-empty">No orders found on this device.</div>`;
    return;
  }
  resultEl.innerHTML = `
    <div class="tracker-all-list">
      <p class="tracker-all-title">Your orders (newest first):</p>
      ${orders.map(o => {
        const st = STATUS_LABELS[o.status] || STATUS_LABELS['pending'];
        return `<div class="tracker-all-item" onclick="selectOrder('${o.id}')">
          <div>
            <strong>${o.id}</strong>
            <span class="tracker-all-date">${new Date(o.timestamp).toLocaleDateString()}</span>
          </div>
          <div>
            <span class="status-badge status-${o.status}">${st.icon} ${st.label}</span>
            <span class="tracker-all-total">${formatPrice(o.total)}</span>
          </div>
        </div>`;
      }).join('')}
    </div>`;
}

function selectOrder(id) {
  document.getElementById('tracker-input').value = id;
  lookupOrder();
}

function renderTrackerResult(order, errorMsg) {
  const resultEl = document.getElementById('tracker-result');
  if (!order) {
    resultEl.innerHTML = `<div class="tracker-error">${errorMsg}</div>`;
    return;
  }
  const status = order.status || 'pending';
  const isCancelled = status === 'cancelled';
  const steps = STATUS_STEPS;
  const currentStep = steps.indexOf(status);

  const stepsHTML = isCancelled
    ? `<div class="tracker-cancelled-banner">❌ This order has been cancelled.</div>`
    : `<div class="tracker-steps">
        ${steps.map((s, i) => {
          const isActive = i <= currentStep;
          const isCurrent = i === currentStep;
          return `<div class="tracker-step ${isActive ? 'active' : ''} ${isCurrent ? 'current' : ''}">
            <div class="step-dot">${isActive ? (isCurrent ? STATUS_LABELS[s].icon : '✓') : ''}</div>
            <div class="step-name">${STATUS_LABELS[s].label}</div>
          </div>${i < steps.length - 1 ? '<div class="step-line ' + (i < currentStep ? 'active' : '') + '"></div>' : ''}`;
        }).join('')}
      </div>`;

  const st = STATUS_LABELS[status] || STATUS_LABELS['pending'];
  resultEl.innerHTML = `
    <div class="tracker-card">
      <div class="tracker-card-header">
        <div>
          <div class="tracker-order-id">${order.id}</div>
          <div class="tracker-order-date">Placed: ${new Date(order.timestamp).toLocaleString()}</div>
        </div>
        <span class="status-badge status-${status}">${st.icon} ${st.label}</span>
      </div>
      ${stepsHTML}
      <div class="tracker-status-desc">${st.desc}</div>
      <div class="tracker-customer">
        <div class="tracker-section-label">Customer</div>
        <strong>${order.customer.name}</strong> &nbsp;·&nbsp; ${order.customer.phone}
        <div style="font-size:12px;color:#888;margin-top:2px">📍 ${order.customer.location}</div>
      </div>
      <div class="tracker-items">
        <div class="tracker-section-label">Items</div>
        ${order.items.map(item => `
          <div class="tracker-item-row">
            <span>${item.name} <span class="tracker-item-meta">${item.color}, Size ${item.size}</span></span>
            <span>×${item.qty} &nbsp; ${formatPrice(item.subtotal)}</span>
          </div>`).join('')}
        <div class="tracker-total-row">
          <span>Total</span>
          <strong>${formatPrice(order.total)}</strong>
        </div>
      </div>
      ${status === 'delivered'
        ? (order.receivedAt
            ? (order.rating
                ? `<div class="tracker-received-confirmed">
                     ✅ <strong>Delivery confirmed</strong> — ${new Date(order.receivedAt).toLocaleString()}<br>
                     <span class="confirmed-rating-stars">${'★'.repeat(order.rating)}${'☆'.repeat(5 - order.rating)}</span>
                     <span class="confirmed-rating-review">${order.review ? '"' + order.review + '"' : ''}</span>
                   </div>`
                : `<div class="tracker-received-confirmed">
                     ✅ <strong>Delivery confirmed</strong> — ${new Date(order.receivedAt).toLocaleString()}
                   </div>
                   <div class="tracker-rating-section" id="rating-section-${order.id}">
                     <p class="tracker-rating-title">How was your experience?</p>
                     <div class="star-row" id="stars-${order.id}">
                       ${[1,2,3,4,5].map(n => `<span class="star" data-val="${n}" onclick="selectStar('${order.id}', ${n})">☆</span>`).join('')}
                     </div>
                     <textarea id="review-${order.id}" class="rating-textarea" placeholder="Tell us about your experience (optional)..." rows="3"></textarea>
                     <button class="rating-submit-btn" onclick="submitRating('${order.id}')">Submit Review</button>
                   </div>`)
            : `<div class="tracker-confirm-section">
                 <p class="tracker-confirm-msg">Did you receive your order?</p>
                 <button class="tracker-confirm-btn" onclick="confirmDeliveryReceived('${order.id}')">✓ Yes, I received my order</button>
               </div>`)
        : ''}
    </div>`;
}

// Allow pressing Enter in tracker input
document.addEventListener('keydown', function(e) {
  if (document.getElementById('tracker-modal') && document.getElementById('tracker-modal').classList.contains('open')) {
    if (e.key === 'Enter') lookupOrder();
    if (e.key === 'Escape') closeTracker();
  }
});

// ── Inject Tracker UI Styles ──────────────────────────────────
(function injectTrackerStyles() {
  const s = document.createElement('style');
  s.textContent = `
    /* Tracker button */
    .tracker-toggle-btn {
      position: fixed;
      top: 14px; right: 242px;
      z-index: 300;
      background: rgba(255,255,255,.12);
      border: 1px solid rgba(255,255,255,.22);
      color: var(--white);
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 5px 10px 5px 7px;
      border-radius: 20px;
      font-family: 'DM Sans', sans-serif;
      font-size: 12px;
      font-weight: 500;
      letter-spacing: .3px;
      transition: background .2s, border-color .2s;
      backdrop-filter: blur(4px);
    }
    .tracker-toggle-btn:hover {
      background: var(--accent);
      border-color: var(--accent);
    }
    .tracker-label { line-height: 1; }

    /* Tracker modal backdrop */
    #tracker-modal {
      display: none;
      position: fixed; inset: 0;
      background: rgba(0,0,0,.5);
      z-index: 400;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    #tracker-modal.open { display: flex; }

    .tracker-box { max-width: 440px; }

    /* Search bar */
    .tracker-search {
      display: flex;
      gap: 8px;
      margin-bottom: 16px;
    }
    .tracker-search input {
      flex: 1;
      font-family: 'DM Sans', sans-serif;
      font-size: 13px;
      padding: 10px 12px;
      border: 1.5px solid var(--border);
      border-radius: 8px;
      outline: none;
      transition: border-color .15s;
    }
    .tracker-search input:focus { border-color: var(--black); }
    .tracker-search-btn {
      background: var(--black);
      color: var(--white);
      border: none;
      padding: 10px 16px;
      border-radius: 8px;
      font-family: 'DM Sans', sans-serif;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
      transition: background .2s;
      white-space: nowrap;
    }
    .tracker-search-btn:hover { background: var(--accent); }

    /* Hint row */
    .tracker-hint { text-align: center; margin-top: 12px; }
    .tracker-all-btn {
      background: none;
      border: 1px solid var(--border);
      padding: 7px 14px;
      border-radius: 8px;
      font-family: 'DM Sans', sans-serif;
      font-size: 12px;
      color: var(--muted);
      cursor: pointer;
      transition: border-color .2s, color .2s;
    }
    .tracker-all-btn:hover { border-color: var(--black); color: var(--black); }

    /* Error / empty */
    .tracker-error, .tracker-empty {
      background: #fff5f5;
      border: 1px solid #fcc;
      border-radius: 8px;
      padding: 12px 14px;
      font-size: 13px;
      color: #c0392b;
      line-height: 1.6;
      text-align: center;
    }
    .tracker-empty { background: var(--surface); border-color: var(--border); color: var(--muted); }

    /* Order card */
    .tracker-card {
      border: 1.5px solid var(--border);
      border-radius: 12px;
      overflow: hidden;
    }
    .tracker-card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      padding: 14px 16px;
      background: var(--surface);
      border-bottom: 1px solid var(--border);
      gap: 8px;
    }
    .tracker-order-id {
      font-family: 'Bebas Neue', sans-serif;
      font-size: 18px;
      letter-spacing: 1px;
    }
    .tracker-order-date { font-size: 11px; color: var(--muted); margin-top: 2px; }

    /* Status badge */
    .status-badge {
      font-size: 11px;
      font-weight: 600;
      padding: 4px 10px;
      border-radius: 20px;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .status-pending   { background: #fff3cd; color: #856404; }
    .status-confirmed { background: #d1ecf1; color: #0c5460; }
    .status-shipped   { background: #d4edda; color: #155724; }
    .status-delivered { background: #0d0d0d; color: #fff; }
    .status-cancelled { background: #f8d7da; color: #721c24; }

    /* Progress steps */
    .tracker-steps {
      display: flex;
      align-items: center;
      padding: 18px 16px 14px;
      gap: 0;
    }
    .tracker-step {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      flex-shrink: 0;
    }
    .step-dot {
      width: 30px; height: 30px;
      border-radius: 50%;
      background: var(--border);
      border: 2px solid var(--border);
      display: flex; align-items: center; justify-content: center;
      font-size: 13px;
      color: var(--muted);
      transition: all .3s;
    }
    .tracker-step.active .step-dot {
      background: var(--surface);
      border-color: #aaa;
      color: var(--black);
    }
    .tracker-step.current .step-dot {
      background: var(--black);
      border-color: var(--black);
      color: #fff;
      box-shadow: 0 0 0 4px rgba(0,0,0,.1);
    }
    .step-name {
      font-size: 10px;
      font-weight: 500;
      color: var(--muted);
      text-align: center;
      white-space: nowrap;
    }
    .tracker-step.active .step-name { color: var(--black); }
    .tracker-step.current .step-name { font-weight: 700; color: var(--black); }

    .step-line {
      flex: 1;
      height: 2px;
      background: var(--border);
      margin-bottom: 18px;
      transition: background .3s;
    }
    .step-line.active { background: var(--black); }

    /* Status description */
    .tracker-status-desc {
      padding: 10px 16px;
      font-size: 12px;
      color: #555;
      background: #fafaf8;
      border-top: 1px solid var(--border);
      border-bottom: 1px solid var(--border);
      line-height: 1.6;
    }
    .tracker-cancelled-banner {
      margin: 14px 16px;
      background: #f8d7da;
      color: #721c24;
      border-radius: 8px;
      padding: 10px 14px;
      font-size: 13px;
      font-weight: 500;
    }

    /* Customer & items */
    .tracker-section-label {
      font-size: 10px;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      font-weight: 600;
      color: var(--muted);
      margin-bottom: 6px;
    }
    .tracker-customer {
      padding: 12px 16px;
      font-size: 13px;
      border-bottom: 1px solid var(--border);
    }
    .tracker-items { padding: 12px 16px; font-size: 12px; }
    .tracker-item-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 4px 0;
      gap: 8px;
    }
    .tracker-item-meta { color: var(--muted); font-size: 11px; }
    .tracker-total-row {
      display: flex;
      justify-content: space-between;
      margin-top: 8px;
      padding-top: 8px;
      border-top: 1px solid var(--border);
      font-size: 13px;
    }

    /* All orders list */
    .tracker-all-list { margin-bottom: 4px; }
    .tracker-all-title {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--muted);
      margin-bottom: 8px;
      font-weight: 600;
    }
    .tracker-all-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      padding: 9px 12px;
      border: 1px solid var(--border);
      border-radius: 8px;
      margin-bottom: 6px;
      cursor: pointer;
      transition: background .15s;
      font-size: 12px;
    }
    .tracker-all-item:hover { background: var(--surface); }
    .tracker-all-date { color: var(--muted); font-size: 11px; margin-left: 6px; }
    .tracker-all-total { font-size: 11px; color: var(--muted); margin-top: 2px; display: block; text-align: right; }
  `;
  document.head.appendChild(s);
})();

// ── Confirm delivery received (customer side) ────────────────
function confirmDeliveryReceived(orderId) {
  const KEY = 'mariasportswear_orders';
  let orders = [];
  try { orders = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch(e) { orders = []; }
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  if (order.receivedAt) return; // already confirmed
  order.receivedAt = new Date().toISOString();
  localStorage.setItem(KEY, JSON.stringify(orders));

  // Dispatch so admin page updates if open
  window.dispatchEvent(new StorageEvent('storage', {
    key: KEY,
    newValue: JSON.stringify(orders),
    storageArea: localStorage
  }));

  // Re-render the result to show confirmation state
  renderTrackerResult(order);

  // Show a small toast
  const t = document.createElement('div');
  t.id = 'recv-toast';
  t.innerHTML = '<div class="toast-icon">✓</div><div><strong>Thank you!</strong><p>Your delivery has been confirmed.</p></div>';
  t.style.cssText = 'position:fixed;bottom:28px;left:50%;transform:translateX(-50%) translateY(20px);background:#0d0d0d;color:#fafafa;padding:14px 20px;border-radius:12px;display:flex;align-items:center;gap:12px;z-index:9999;opacity:0;transition:opacity .3s,transform .3s;font-family:DM Sans,sans-serif;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:300px';
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity='1'; t.style.transform='translateX(-50%) translateY(0)'; }, 10);
  setTimeout(() => { t.style.opacity='0'; setTimeout(() => t.remove(), 350); }, 3500);
}

// ── Star rating (customer side) ──────────────────────────────
function selectStar(orderId, val) {
  const stars = document.querySelectorAll(`#stars-${orderId} .star`);
  stars.forEach((s, i) => {
    s.textContent = i < val ? '★' : '☆';
    s.classList.toggle('active', i < val);
  });
  document.getElementById(`stars-${orderId}`).dataset.selected = val;
}

function submitRating(orderId) {
  const starsEl = document.getElementById(`stars-${orderId}`);
  const rating = parseInt(starsEl.dataset.selected || '0');
  if (!rating) { alert('Please select a star rating first.'); return; }
  const review = document.getElementById(`review-${orderId}`).value.trim();

  const KEY = 'mariasportswear_orders';
  let orders = [];
  try { orders = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch(e) { orders = []; }
  const order = orders.find(o => o.id === orderId);
  if (!order) return;
  order.rating = rating;
  order.review = review;
  order.ratedAt = new Date().toISOString();
  localStorage.setItem(KEY, JSON.stringify(orders));

  window.dispatchEvent(new StorageEvent('storage', {
    key: KEY, newValue: JSON.stringify(orders), storageArea: localStorage
  }));

  // Re-render to show submitted state
  renderTrackerResult(order);

  // Toast
  const t = document.createElement('div');
  t.innerHTML = '<div class="toast-icon">★</div><div><strong>Thank you for your review!</strong><p>Your feedback helps us improve.</p></div>';
  t.style.cssText = 'position:fixed;bottom:28px;left:50%;transform:translateX(-50%) translateY(20px);background:#0d0d0d;color:#fafafa;padding:14px 20px;border-radius:12px;display:flex;align-items:center;gap:12px;z-index:9999;opacity:0;transition:opacity .3s,transform .3s;font-family:DM Sans,sans-serif;font-size:13px;box-shadow:0 8px 24px rgba(0,0,0,.3);max-width:320px';
  document.body.appendChild(t);
  setTimeout(() => { t.style.opacity='1'; t.style.transform='translateX(-50%) translateY(0)'; }, 10);
  setTimeout(() => { t.style.opacity='0'; setTimeout(() => t.remove(), 350); }, 3500);
}

// ── Live date & time clock ────────────────────────────────────
(function injectLiveClock() {
  const header = document.querySelector('header');
  if (!header) return;

  const clockEl = document.createElement('div');
  clockEl.id = 'live-clock';
  clockEl.innerHTML = '<span id="clock-date"></span><span id="clock-time"></span>';
  header.appendChild(clockEl);

  const clockStyle = document.createElement('style');
  clockStyle.textContent = `
    #live-clock {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 1px;
      font-family: 'DM Sans', sans-serif;
      line-height: 1.3;
    }
    #clock-date {
      font-size: 10px;
      color: rgba(255,255,255,.45);
      letter-spacing: .5px;
      text-transform: uppercase;
    }
    #clock-time {
      font-family: 'Bebas Neue', sans-serif;
      font-size: 20px;
      letter-spacing: 2px;
      color: rgba(255,255,255,.85);
    }
    @media (max-width: 600px) {
      #clock-time { font-size: 16px; }
      #clock-date { font-size: 9px; }
    }
  `;
  document.head.appendChild(clockStyle);

  function tick() {
    const now = new Date();
    const dateStr = now.toLocaleDateString('en-TZ', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    const timeStr = now.toLocaleTimeString('en-TZ', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    document.getElementById('clock-date').textContent = dateStr;
    document.getElementById('clock-time').textContent = timeStr;
  }
  tick();
  setInterval(tick, 1000);
})();

// ── Boot ─────────────────────────────────────────────────────

// Inject contact bar above the existing <header>
(function injectContactBar() {
  const header = document.querySelector('header');
  if (!header) return;
  const bar = document.createElement('div');
  bar.className = 'contact-bar';
  bar.innerHTML = `
    <a href="https://instagram.com/edmax_numb" target="_blank" rel="noopener">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
        <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/>
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
      </svg>
      @edmax_numb
    </a>
    <div class="sep"></div>
    <a href="mailto:edigarjaoko@gmail.com">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
        <polyline points="22,6 12,13 2,6"/>
      </svg>
      edigarjaoko@gmail.com
    </a>
    <div class="sep"></div>
    <a href="tel:+255789428088">
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.8a19.79 19.79 0 01-3.07-8.67A2 2 0 012 1h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 8.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z"/>
      </svg>
      +255 789 428 088
    </a>
  `;
  header.parentNode.insertBefore(bar, header);
})();

injectCartUI();
renderProducts();
updateCartBadge();
renderCart();
