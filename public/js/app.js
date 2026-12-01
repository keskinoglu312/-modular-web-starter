(() => {
  const cfg = window.SITE_CONFIG;
  let activeCategory = 'Tümü';
  let searchQuery = '';
  let promoRate = 0;
  let cart = JSON.parse(localStorage.getItem('novakit_cart') || '[]');

  // Populate static brand/hero text from config
  document.getElementById('brandName').textContent = cfg.brandName;
  document.getElementById('heroBadge').textContent = cfg.heroBadge;
  document.getElementById('heroTitle').textContent = cfg.heroTitle;
  document.getElementById('heroSubtitle').textContent = cfg.heroSubtitle;
  document.getElementById('year').textContent = new Date().getFullYear();

  const formatMoney = (amount) => `${cfg.currencySymbol}${amount.toFixed(0)}`;

  // Theme preset switcher (demonstrates CSS-only customization)
  document.querySelectorAll('.theme-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById('activeThemeCss').setAttribute('href', btn.dataset.theme);
      document.querySelectorAll('.theme-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });

  // Categories
  const categories = ['Tümü', ...new Set(cfg.products.map((p) => p.category))];
  const categoryContainer = document.getElementById('categoryFilters');
  function renderCategories() {
    categoryContainer.innerHTML = '';
    categories.forEach((cat) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `cat-pill ${cat === activeCategory ? 'active' : ''}`;
      btn.textContent = cat;
      btn.addEventListener('click', () => {
        activeCategory = cat;
        renderCategories();
        renderProducts();
      });
      categoryContainer.appendChild(btn);
    });
  }

  // Products
  const productGrid = document.getElementById('productGrid');
  function renderProducts() {
    const filtered = cfg.products.filter((p) => {
      const matchesCat = activeCategory === 'Tümü' || p.category === activeCategory;
      const matchesSearch =
        p.name.toLowerCase().includes(searchQuery) ||
        p.description.toLowerCase().includes(searchQuery);
      return matchesCat && matchesSearch;
    });

    productGrid.innerHTML = '';
    filtered.forEach((product) => {
      const card = document.createElement('article');
      card.className = 'product-card';
      card.innerHTML = `
        <div>
          <div class="product-thumb">${product.icon}</div>
          <span class="product-cat">${product.category}</span>
          <h3>${product.name}</h3>
          <p>${product.description}</p>
        </div>
        <div class="product-foot">
          <span class="price-tag">${formatMoney(product.price)}</span>
          <button type="button" class="btn btn-primary" data-add="${product.id}">Sepete Ekle</button>
        </div>
      `;
      card.querySelector('[data-add]').addEventListener('click', () => addToCart(product.id));
      productGrid.appendChild(card);
    });
  }

  document.getElementById('searchInput').addEventListener('input', (e) => {
    searchQuery = e.target.value.trim().toLowerCase();
    renderProducts();
  });

  // Cart logic
  function saveCart() {
    localStorage.setItem('novakit_cart', JSON.stringify(cart));
  }

  function addToCart(productId) {
    const existing = cart.find((item) => item.id === productId);
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id: productId, qty: 1 });
    }
    saveCart();
    renderCart();
  }

  function updateQty(productId, delta) {
    const item = cart.find((entry) => entry.id === productId);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter((entry) => entry.id !== productId);
    }
    saveCart();
    renderCart();
  }

  function computeTotals() {
    const subtotal = cart.reduce((sum, item) => {
      const product = cfg.products.find((p) => p.id === item.id);
      return sum + (product ? product.price * item.qty : 0);
    }, 0);
    const discount = subtotal * promoRate;
    return { subtotal, discount, total: Math.max(0, subtotal - discount) };
  }

  function renderCart() {
    const count = cart.reduce((sum, i) => sum + i.qty, 0);
    document.getElementById('cartCount').textContent = count;

    const list = document.getElementById('cartItems');
    if (cart.length === 0) {
      list.innerHTML = '<p style="color:var(--color-text-muted);">Sepetiniz şu an boş.</p>';
    } else {
      list.innerHTML = '';
      cart.forEach((item) => {
        const product = cfg.products.find((p) => p.id === item.id);
        if (!product) return;
        const row = document.createElement('div');
        row.className = 'cart-item';
        row.innerHTML = `
          <div>
            <strong>${product.name}</strong>
            <div style="font-size:0.84rem; color:var(--color-text-muted);">${formatMoney(product.price)} × ${item.qty}</div>
          </div>
          <div class="qty-controls">
            <button type="button" class="qty-btn" data-dec="${product.id}">-</button>
            <span>${item.qty}</span>
            <button type="button" class="qty-btn" data-inc="${product.id}">+</button>
          </div>
        `;
        row.querySelector('[data-dec]').addEventListener('click', () => updateQty(product.id, -1));
        row.querySelector('[data-inc]').addEventListener('click', () => updateQty(product.id, 1));
        list.appendChild(row);
      });
    }

    const { subtotal, discount, total } = computeTotals();
    document.getElementById('subtotalText').textContent = formatMoney(subtotal);
    document.getElementById('discountText').textContent = `-${formatMoney(discount)}`;
    document.getElementById('totalText').textContent = formatMoney(total);
  }

  // Drawer & Modal Controls
  const cartDrawer = document.getElementById('cartDrawer');
  const checkoutModal = document.getElementById('checkoutModal');

  document.getElementById('openCartBtn').addEventListener('click', () => cartDrawer.classList.add('open'));
  document.getElementById('closeCartBtn').addEventListener('click', () => cartDrawer.classList.remove('open'));
  document.getElementById('applyPromoBtn').addEventListener('click', () => {
    const code = document.getElementById('promoInput').value.trim().toUpperCase();
    promoRate = cfg.promoCodes[code] || 0;
    if (!promoRate && code) alert('Geçersiz kupon kodu.');
    renderCart();
  });

  document.getElementById('openCheckoutBtn').addEventListener('click', () => {
    if (cart.length === 0) {
      alert('Ödemeye geçmek için sepete ürün ekleyin.');
      return;
    }
    cartDrawer.classList.remove('open');
    checkoutModal.classList.add('open');
  });
  document.getElementById('closeCheckoutBtn').addEventListener('click', () => checkoutModal.classList.remove('open'));

  // Card formatting & Luhn check
  const cardInput = document.getElementById('cardNumber');
  cardInput.addEventListener('input', (e) => {
    const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
    e.target.value = digits.replace(/(.{4})/g, '$1 ').trim();
  });

  function isValidLuhn(numberStr) {
    const digits = numberStr.replace(/\s+/g, '');
    if (digits.length < 13) return false;
    let sum = 0;
    let shouldDouble = false;
    for (let i = digits.length - 1; i >= 0; i--) {
      let digit = parseInt(digits[i], 10);
      if (shouldDouble) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
      shouldDouble = !shouldDouble;
    }
    return sum % 10 === 0;
  }

  document.getElementById('paymentProviderSelect').addEventListener('change', (e) => {
    document.getElementById('providerLabel').textContent = e.target.options[e.target.selectedIndex].text;
  });

  // Checkout Submission -> Backend Payment API (with offline static fallback)
  document.getElementById('checkoutForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const errEl = document.getElementById('checkoutError');
    errEl.textContent = '';

    const cardDigits = cardInput.value.replace(/\s+/g, '');
    if (!isValidLuhn(cardDigits)) {
      errEl.textContent = 'Lütfen geçerli bir kart numarası girin (Test: 4242 4242 4242 4242).';
      return;
    }

    const payBtn = document.getElementById('payNowBtn');
    payBtn.disabled = true;
    payBtn.textContent = 'Ödeme İşleniyor...';

    const payload = {
      provider: document.getElementById('paymentProviderSelect').value,
      currency: cfg.currencyCode,
      customer: {
        name: document.getElementById('customerName').value.trim(),
        email: document.getElementById('customerEmail').value.trim(),
      },
      items: cart,
      totals: computeTotals(),
    };

    try {
      let result;
      if (window.location.protocol.startsWith('http')) {
        const res = await fetch('/api/checkout', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        result = await res.json();
        if (!res.ok) throw new Error(result.error || 'Ödeme başlatılamadı');
      } else {
        // Allows testing even when opened directly via file:// without Node server
        result = {
          status: 'succeeded',
          provider: payload.provider,
          transactionId: `TXN-LOCAL-${Date.now()}`,
          amount: payload.totals.total,
          currency: payload.currency,
        };
      }

      cart = [];
      promoRate = 0;
      saveCart();
      renderCart();

      document.getElementById('checkoutContent').innerHTML = `
        <div class="success-box">
          <div class="success-icon">✓</div>
          <h3>Ödeme Başarılı!</h3>
          <p>İşlem No: <strong>${result.transactionId}</strong></p>
          <p>Sağlayıcı: <strong>${result.provider.toUpperCase()}</strong> · Tutar: <strong>${formatMoney(result.amount)}</strong></p>
          <button type="button" class="btn btn-primary" onclick="location.reload()">Mağazaya Dön</button>
        </div>
      `;
    } catch (error) {
      errEl.textContent = error.message;
      payBtn.disabled = false;
      payBtn.textContent = 'Ödemeyi Tamamla';
    }
  });

  renderCategories();
  renderProducts();
  renderCart();
})();
