document.addEventListener('DOMContentLoaded', () => {
  const savedLang = localStorage.getItem('oravai_lang') || 'ar';
  setLanguage(savedLang);

  document.querySelectorAll('.lang-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setLanguage(btn.dataset.lang);
    });
  });

  document.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', () => {
      q.parentElement.classList.toggle('open');
    });
  });

  document.querySelectorAll('.thumb').forEach(thumb => {
    thumb.addEventListener('click', () => {
      document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      document.getElementById('mainProductImage').src = thumb.dataset.src;
    });
  });

  const quantityModal = document.getElementById('quantityModal');
  const modalClose = document.getElementById('modalClose');
  const modalOverlay = document.getElementById('quantityModal');
  const qtyOptions = document.querySelectorAll('.qty-option');
  let selectedQty = 4;
  let selectedPrice = 19.98;
  let selectedVariantId = '';
  let selectedCartQuantity = 1;

  function findVariantForQuantity(qty, variants) {
    const availableVariants = (variants || []).filter(variant => variant && variant.id && variant.available !== false);
    const variantList = availableVariants.length ? availableVariants : (variants || []).filter(variant => variant && variant.id);
    const quantityText = String(qty);
    const titleMatch = variantList.find(variant => String(variant.title || '').includes(quantityText));

    if (titleMatch) return titleMatch.id;

    const indexByQuantity = { 1: 0, 4: 1, 8: 2 };
    const indexedVariant = variantList[indexByQuantity[qty]];

    return indexedVariant ? indexedVariant.id : (variantList[0] && variantList[0].id) || '';
  }

  function getCurrentProductHandle() {
    if (window.oravaiProduct && window.oravaiProduct.handle) return window.oravaiProduct.handle;

    const match = window.location.pathname.match(/\/products\/([^/?#]+)/);
    return match ? decodeURIComponent(match[1]) : '';
  }

  async function resolveVariantId(item) {
    if (item.variantId) return item.variantId;

    const optionVariant = document.querySelector(`.qty-option[data-qty="${item.quantity}"]`)?.dataset.variantId;
    if (optionVariant) return optionVariant;

    const embeddedVariants = (window.oravaiProduct && window.oravaiProduct.variants) || [];
    const embeddedVariant = findVariantForQuantity(item.quantity, embeddedVariants);
    if (embeddedVariant) {
      if (embeddedVariants.length < 3) item.cartQuantity = item.quantity;
      return embeddedVariant;
    }

    const productHandle = getCurrentProductHandle();
    if (!productHandle) return '';

    try {
      const response = await fetch(`/products/${encodeURIComponent(productHandle)}.js`);
      if (!response.ok) return '';

      const product = await response.json();
      if ((product.variants || []).length < 3) item.cartQuantity = item.quantity;
      return findVariantForQuantity(item.quantity, product.variants);
    } catch (error) {
      return '';
    }
  }

  document.querySelectorAll('.btn-buy').forEach(btn => {
    btn.addEventListener('click', () => {
      quantityModal.classList.add('open');
    });
  });

  modalClose.addEventListener('click', () => {
    quantityModal.classList.remove('open');
  });

  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      modalOverlay.classList.remove('open');
    }
  });

  qtyOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      qtyOptions.forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      selectedQty = parseInt(opt.dataset.qty, 10);
      selectedPrice = parseFloat(opt.dataset.price);
      selectedVariantId = opt.dataset.variantId || '';
      selectedCartQuantity = parseInt(opt.dataset.cartQuantity || '1', 10);
    });
  });

  if (qtyOptions[1]) {
    qtyOptions[1].classList.add('selected');
    selectedVariantId = qtyOptions[1].dataset.variantId || '';
    selectedCartQuantity = parseInt(qtyOptions[1].dataset.cartQuantity || '1', 10);
  }

  document.getElementById('addToCartBtn').addEventListener('click', () => {
    addToCart(selectedQty, selectedPrice, selectedVariantId, selectedCartQuantity);
    quantityModal.classList.remove('open');
  });

  let cart = [];

  function addToCart(qty, price, variantId, cartQuantity) {
    const existing = cart.find(item => item.id === 'collagen-mask');
    const productImage = document.getElementById('mainProductImage');

    if (existing) {
      existing.quantity = qty;
      existing.price = price;
      existing.variantId = variantId;
      existing.cartQuantity = cartQuantity;
    } else {
      cart.push({
        id: 'collagen-mask',
        variantId,
        cartQuantity,
        name: currentLang === 'ar' ? 'قناع الكولاجين الكوري الليلي' : 'Korean Collagen Night Mask',
        quantity: qty,
        price,
        image: productImage ? productImage.src : '',
      });
    }
    updateCart();
  }

  function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
  }

  function updateCart() {
    const cartItems = document.getElementById('cartItems');
    const cartFooter = document.getElementById('cartFooter');
    const cartCount = document.getElementById('cartCount');
    const cartTotal = document.getElementById('cartTotalPrice');

    if (cart.length === 0) {
      cartItems.innerHTML = `<p class="cart-empty" data-i18n="cart_empty">${translations[currentLang].cart_empty}</p>`;
      cartFooter.style.display = 'none';
      cartCount.textContent = '0';
      return;
    }

    cartFooter.style.display = 'block';
    let total = 0;
    let totalQty = 0;

    let html = '';
    cart.forEach(item => {
      total += item.price;
      totalQty += item.quantity;
      html += `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" class="cart-item-image">
          <div class="cart-item-info">
            <div class="cart-item-title">${item.name}</div>
            <div class="cart-item-price">${item.price.toFixed(3)} JD</div>
            <div class="cart-item-controls">
              <span>${currentLang === 'ar' ? 'الكمية' : 'Qty'}: ${item.quantity}</span>
              <button class="remove-btn" data-id="${item.id}">${currentLang === 'ar' ? 'إزالة' : 'Remove'}</button>
            </div>
          </div>
        </div>
      `;
    });

    cartItems.innerHTML = html;
    cartTotal.textContent = total.toFixed(3) + ' JD';
    cartCount.textContent = totalQty;

    document.querySelectorAll('.remove-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        removeFromCart(btn.dataset.id);
      });
    });
  }

  const cartToggle = document.getElementById('cartToggle');
  const cartDrawer = document.getElementById('cartDrawer');
  const cartOverlay = document.getElementById('cartOverlay');
  const cartClose = document.getElementById('cartClose');

  cartToggle.addEventListener('click', (e) => {
    e.preventDefault();
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
  });

  function closeCart() {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
  }

  cartClose.addEventListener('click', closeCart);
  cartOverlay.addEventListener('click', closeCart);

  const checkoutBtn = document.getElementById('checkoutBtn');
  checkoutBtn.addEventListener('click', async () => {
    if (cart.length === 0) return;

    for (const item of cart) {
      item.variantId = await resolveVariantId(item);
    }

    const missingVariant = cart.some(item => !item.variantId);
    if (missingVariant) {
      alert(currentLang === 'ar' ? 'يرجى ضبط معرفات المنتجات في إعدادات الثيم.' : 'Please set the Shopify variant IDs in the theme settings.');
      return;
    }

    checkoutBtn.disabled = true;
    checkoutBtn.innerHTML = `<span class="spinner"></span> ${currentLang === 'ar' ? 'جاري التحميل...' : 'Loading...'}`;

    const cartItems = cart
      .map(item => `${encodeURIComponent(item.variantId)}:${encodeURIComponent(item.cartQuantity || 1)}`)
      .join(',');

    window.location.href = `/cart/${cartItems}?checkout`;
  });

  document.getElementById('newsletterForm').addEventListener('submit', (e) => {
    e.preventDefault();
    alert(currentLang === 'ar' ? 'تم الاشتراك بنجاح!' : 'Subscribed successfully!');
    e.target.reset();
  });
});
