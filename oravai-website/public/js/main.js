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
      selectedQty = parseInt(opt.dataset.qty);
      selectedPrice = parseFloat(opt.dataset.price);
    });
  });

  qtyOptions[1].classList.add('selected');

  document.getElementById('addToCartBtn').addEventListener('click', () => {
    addToCart(selectedQty, selectedPrice);
    quantityModal.classList.remove('open');
  });

  let cart = [];

  function addToCart(qty, price) {
    const existing = cart.find(item => item.id === 'collagen-mask');
    const discountedPrice = qty === 4 ? 19.98 : qty === 8 ? 29.99 : 9.99;

    if (existing) {
      existing.quantity = qty;
      existing.price = discountedPrice;
    } else {
      cart.push({
        id: 'collagen-mask',
        name: currentLang === 'ar' ? 'قناع الكولاجين الكوري الليلي' : 'Korean Collagen Night Mask',
        quantity: qty,
        price: discountedPrice,
        image: '/images/product-main.jpg',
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
      const itemTotal = item.price;
      html += `
        <div class="cart-item">
          <img src="${item.image}" alt="${item.name}" class="cart-item-image">
          <div class="cart-item-info">
            <div class="cart-item-title">${item.name}</div>
            <div class="cart-item-price">${itemTotal.toFixed(3)} JD</div>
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
    checkoutBtn.disabled = true;
    checkoutBtn.innerHTML = `<span class="spinner"></span> ${currentLang === 'ar' ? 'جاري التحميل...' : 'Loading...'}`;

    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart, lang: currentLang }),
      });

      const data = await response.json();

      if (data.url) {
        window.location.href = data.url;
      } else {
        alert(currentLang === 'ar' ? 'حدث خطأ. يرجى المحاولة مرة أخرى.' : 'An error occurred. Please try again.');
        checkoutBtn.disabled = false;
        checkoutBtn.textContent = translations[currentLang].checkout;
      }
    } catch (error) {
      console.error('Checkout error:', error);
      alert(currentLang === 'ar' ? 'حدث خطأ في الاتصال. يرجى المحاولة مرة أخرى.' : 'Connection error. Please try again.');
      checkoutBtn.disabled = false;
      checkoutBtn.textContent = translations[currentLang].checkout;
    }
  });

  document.getElementById('newsletterForm').addEventListener('submit', (e) => {
    e.preventDefault();
    alert(currentLang === 'ar' ? 'تم الاشتراك بنجاح!' : 'Subscribed successfully!');
    e.target.reset();
  });
});
