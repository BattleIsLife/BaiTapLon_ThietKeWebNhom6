document.addEventListener('DOMContentLoaded', () => {
  const root = window.LX_ROOT || '';
  const CART_KEY = '123clothes_cart';
  const WISHLIST_KEY = '123clothes_wishlist';
  const FREESHIP_THRESHOLD = 200000;

  const escapeHtml = (str) => String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const parsePrice = (text) => parseInt(String(text || '').replace(/[^\d]/g, ''), 10) || 0;
  const formatVnd = (num) => `${Number(num || 0).toLocaleString('vi-VN')} VNĐ`;

  // ==== BACK TO TOP ====
  const backTop = document.getElementById('lx-back-top') || document.getElementById('backToTop');
  if (backTop) {
    backTop.style.display = 'none';
    window.addEventListener('scroll', () => {
      backTop.style.display = window.scrollY > 320 ? 'flex' : 'none';
    });
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // ==== DRAWERS (CART & MOBILE) ====
  const backdrop = document.getElementById('lx-drawer-backdrop');
  const cartDrawer = document.getElementById('lx-cart-drawer');
  const mobileDrawer = document.getElementById('lx-mobile-drawer');

  const closeAllDrawers = () => {
    if (backdrop) backdrop.classList.remove('open');
    if (cartDrawer) cartDrawer.classList.remove('open');
    if (mobileDrawer) mobileDrawer.classList.remove('open');
  };

  const openCartDrawer = () => {
    closeAllDrawers();
    if (backdrop) backdrop.classList.add('open');
    if (cartDrawer) cartDrawer.classList.add('open');
  };

  const openMobileDrawer = () => {
    closeAllDrawers();
    if (backdrop) backdrop.classList.add('open');
    if (mobileDrawer) mobileDrawer.classList.add('open');
  };

  document.getElementById('lx-cart-open')?.addEventListener('click', openCartDrawer);
  document.getElementById('lx-cart-close')?.addEventListener('click', closeAllDrawers);
  document.getElementById('lx-mobile-open')?.addEventListener('click', openMobileDrawer);
  document.getElementById('lx-mobile-close')?.addEventListener('click', closeAllDrawers);
  backdrop?.addEventListener('click', closeAllDrawers);

  // ==== LIVE SEARCH OVERLAY ====
  const searchOverlay = document.getElementById('lx-search-overlay');
  const searchInput = document.getElementById('lx-search-input');
  const searchResults = document.getElementById('lx-search-results');

  const allProducts = Object.values(window.PRODUCTS_BY_GROUP || {}).flat();

  const renderSearchResults = (query) => {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();
    const matched = q
      ? allProducts.filter((p) => (p.name || '').toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q)).slice(0, 8)
      : allProducts.slice(0, 4);

    if (!matched.length) {
      searchResults.innerHTML = '<p style="grid-column:1/-1;color:#736e66;font-size:14px;">Không tìm thấy sản phẩm phù hợp.</p>';
      return;
    }

    searchResults.innerHTML = matched.map((p) => `
      <a href="${root}${p.link}" class="lx-search-card">
        <img src="${root}${p.image}" alt="${escapeHtml(p.name)}">
        <div class="lx-search-card-title">${escapeHtml(p.name)}</div>
        <div class="lx-search-card-price">${escapeHtml(p.price_new)}</div>
      </a>
    `).join('');
  };

  document.getElementById('lx-search-open')?.addEventListener('click', () => {
    if (!searchOverlay) return;
    searchOverlay.classList.add('open');
    renderSearchResults(searchInput ? searchInput.value : '');
    setTimeout(() => searchInput?.focus(), 100);
  });

  document.getElementById('lx-search-close')?.addEventListener('click', () => {
    searchOverlay?.classList.remove('open');
  });

  searchOverlay?.addEventListener('click', (e) => {
    if (e.target === searchOverlay) searchOverlay.classList.remove('open');
  });

  searchInput?.addEventListener('input', (e) => {
    renderSearchResults(e.target.value);
  });

  // ==== CART STATE (localStorage) ====
  const getCart = () => {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; }
    catch { return []; }
  };

  const saveCart = (cart) => localStorage.setItem(CART_KEY, JSON.stringify(cart));

  const addToCart = (item) => {
    const cart = getCart();
    const existing = cart.find((it) => it.name === item.name && it.size === item.size);
    if (existing) existing.qty += item.qty;
    else cart.push(item);
    saveCart(cart);
    renderCart();
    openCartDrawer();
  };

  const renderCart = () => {
    const cart = getCart();
    const badge = document.getElementById('lx-cart-badge');
    const body = document.getElementById('lx-cart-body');
    const totalEl = document.getElementById('lx-cart-total');
    const freeshipBar = document.getElementById('lx-freeship-bar');

    const totalQty = cart.reduce((s, it) => s + (it.qty || 1), 0);
    const totalAmount = cart.reduce((s, it) => s + (it.price || 0) * (it.qty || 1), 0);

    if (badge) {
      badge.textContent = totalQty;
      badge.style.display = totalQty > 0 ? 'inline-flex' : 'none';
    }

    if (freeshipBar) {
      const remaining = Math.max(0, FREESHIP_THRESHOLD - totalAmount);
      const pct = Math.min(100, Math.round((totalAmount / FREESHIP_THRESHOLD) * 100));
      const msg = remaining === 0
        ? 'Bạn đã đạt điều kiện <strong>Miễn phí vận chuyển</strong>!'
        : `Mua thêm <strong>${formatVnd(remaining)}</strong> để được miễn phí vận chuyển`;
      freeshipBar.innerHTML = `
        <div>${msg}</div>
        <div class="lx-freeship-track"><div class="lx-freeship-fill" style="width:${pct}%"></div></div>
      `;
    }

    if (totalEl) totalEl.textContent = formatVnd(totalAmount);
    if (!body) return;

    if (!cart.length) {
      body.innerHTML = '<p style="color:#736e66;font-size:14px;text-align:center;margin-top:40px;">Giỏ hàng của bạn đang trống.</p>';
      return;
    }

    body.innerHTML = cart.map((item, idx) => `
      <div class="lx-cart-item">
        <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">
        <div>
          <div class="lx-cart-item-title">${escapeHtml(item.name)}</div>
          <div class="lx-cart-item-meta">Size: ${escapeHtml(item.size)} · ${formatVnd(item.price)}</div>
          <div class="lx-cart-item-controls">
            <div class="lx-qty-box">
              <button type="button" class="lx-qty-dec" data-idx="${idx}">-</button>
              <span>${item.qty}</span>
              <button type="button" class="lx-qty-inc" data-idx="${idx}">+</button>
            </div>
            <button type="button" class="lx-remove-btn" data-idx="${idx}">Xóa</button>
          </div>
        </div>
      </div>
    `).join('');

    body.querySelectorAll('.lx-qty-dec').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = getCart();
        const i = Number(btn.dataset.idx);
        if (next[i].qty > 1) next[i].qty -= 1;
        else next.splice(i, 1);
        saveCart(next);
        renderCart();
      });
    });

    body.querySelectorAll('.lx-qty-inc').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = getCart();
        const i = Number(btn.dataset.idx);
        next[i].qty += 1;
        saveCart(next);
        renderCart();
      });
    });

    body.querySelectorAll('.lx-remove-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const next = getCart();
        next.splice(Number(btn.dataset.idx), 1);
        saveCart(next);
        renderCart();
      });
    });
  };

  document.getElementById('lx-cart-clear')?.addEventListener('click', () => {
    saveCart([]);
    renderCart();
  });

  renderCart();

  // ==== QUICK-ADD SIZE MATRIX ON LUXURY PRODUCT CARDS ====
  document.querySelectorAll('.lx-size-btn').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const card = btn.closest('.lx-product-card');
      if (!card) return;
      const name = card.querySelector('.lx-card-title')?.textContent.trim() || 'Sản phẩm 123CLOTHES';
      const price = parsePrice(card.querySelector('.lx-price-now')?.textContent);
      const image = card.querySelector('.lx-img-primary')?.src || '';
      const size = btn.textContent.trim();
      addToCart({ name, price, qty: 1, size, image });
    });
  });

  // ==== WISHLIST TOGGLE ====
  const getWishlist = () => {
    try { return JSON.parse(localStorage.getItem(WISHLIST_KEY)) || []; }
    catch { return []; }
  };
  const wishlist = getWishlist();

  document.querySelectorAll('.lx-wishlist-btn').forEach((btn) => {
    const card = btn.closest('.lx-product-card');
    const title = card?.querySelector('.lx-card-title')?.textContent.trim();
    if (title && wishlist.includes(title)) btn.classList.add('active');

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.toggle('active');
      if (!title) return;
      const list = getWishlist();
      const idx = list.indexOf(title);
      if (idx === -1) list.push(title);
      else list.splice(idx, 1);
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(list));
    });
  });

  // ==== PRODUCT DETAIL PAGE ADD-TO-CART & GALLERY ====
  const mainImage = document.getElementById('main-image');
  if (mainImage) {
    document.querySelectorAll('.lx-pdp-thumb').forEach((thumb) => {
      thumb.addEventListener('click', () => {
        mainImage.src = thumb.src;
        document.querySelectorAll('.lx-pdp-thumb').forEach((t) => t.classList.remove('active'));
        thumb.classList.add('active');
      });
    });

    document.querySelectorAll('.lx-pdp-add-cart, .lx-pdp-buy-now').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nameEl = document.querySelector('.lx-pdp-title');
        const priceEl = document.querySelector('.lx-pdp-price-new');
        const qtyEl = document.getElementById('qty');
        const sizeInput = document.querySelector('input[name="size"]:checked');
        let size = 'M';
        if (sizeInput?.id) {
          const sizeLabel = document.querySelector(`label[for="${sizeInput.id}"]`);
          if (sizeLabel) size = sizeLabel.textContent.trim();
        }
        addToCart({
          name: nameEl ? nameEl.textContent.trim() : 'Sản phẩm 123CLOTHES',
          price: parsePrice(priceEl ? priceEl.textContent : '0'),
          qty: Math.max(1, parseInt(qtyEl ? qtyEl.value : '1', 10) || 1),
          size,
          image: mainImage.src,
        });
      });
    });
  }

  // ==== CATEGORY SORTING ====
  const sortSelect = document.querySelector('.lx-sort-select');
  const catGrid = document.querySelector('.lx-cat-grid');
  if (sortSelect && catGrid) {
    const originalCards = Array.from(catGrid.children);
    sortSelect.addEventListener('change', () => {
      const mode = sortSelect.value;
      let sorted = [...originalCards];
      if (mode === 'price-asc') {
        sorted.sort((a, b) => parsePrice(a.querySelector('.lx-price-now')?.textContent) - parsePrice(b.querySelector('.lx-price-now')?.textContent));
      } else if (mode === 'price-desc') {
        sorted.sort((a, b) => parsePrice(b.querySelector('.lx-price-now')?.textContent) - parsePrice(a.querySelector('.lx-price-now')?.textContent));
      }
      catGrid.innerHTML = '';
      sorted.forEach((card) => catGrid.appendChild(card));
    });
  }

  // ==== HERO EDITORIAL SLIDER ====
  const heroSlides = document.querySelectorAll('.lx-hero-slide');
  const heroDots = document.querySelectorAll('.lx-hero-dot');
  if (heroSlides.length > 0) {
    let idx = 0;
    const goToSlide = (n) => {
      heroSlides.forEach((s) => s.classList.remove('active'));
      heroDots.forEach((d) => d.classList.remove('active'));
      idx = (n + heroSlides.length) % heroSlides.length;
      heroSlides[idx].classList.add('active');
      heroDots[idx]?.classList.add('active');
    };
    heroDots.forEach((dot, i) => dot.addEventListener('click', () => goToSlide(i)));
    setInterval(() => goToSlide(idx + 1), 4500);
  }

  // ==== SCROLL REVEAL ====
  const revealEls = document.querySelectorAll('.lx-reveal');
  if (revealEls.length > 0 && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // ==== SCROLL PROGRESS BAR & HERO PARALLAX ====
  const progressBar = document.getElementById('lx-scroll-progress');
  const heroEl = document.querySelector('.lx-hero');
  window.addEventListener('scroll', () => {
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar && docHeight > 0) {
      progressBar.style.width = `${Math.min(100, (window.scrollY / docHeight) * 100)}%`;
    }
    if (heroEl && window.scrollY < heroEl.offsetHeight) {
      const activeImg = heroEl.querySelector('.lx-hero-slide.active img');
      if (activeImg) {
        activeImg.style.transform = `translateY(${window.scrollY * 0.18}px)`;
      }
    }
  }, { passive: true });

  // ==== CUSTOM MAGNETIC CURSOR & MAGNETIC BUTTONS ====
  const cursor = document.getElementById('lx-cursor');
  if (cursor && window.matchMedia('(pointer: fine)').matches) {
    let mx = 0, my = 0, cx = 0, cy = 0;
    window.addEventListener('mousemove', (e) => {
      mx = e.clientX;
      my = e.clientY;
    }, { passive: true });

    const loopCursor = () => {
      cx += (mx - cx) * 0.22;
      cy += (my - cy) * 0.22;
      cursor.style.transform = `translate(${cx}px, ${cy}px) translate(-50%, -50%)`;
      requestAnimationFrame(loopCursor);
    };
    requestAnimationFrame(loopCursor);

    document.querySelectorAll('a, button, .lx-hotspot, .lx-runway-card').forEach((el) => {
      el.addEventListener('mouseenter', () => document.body.classList.add('lx-cursor-hover'));
      el.addEventListener('mouseleave', () => document.body.classList.remove('lx-cursor-hover'));
    });

    document.querySelectorAll('.lx-magnetic').forEach((btn) => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.22;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.22;
        btn.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // ==== INTERACTIVE PRODUCT TABS ====
  const tabBtns = document.querySelectorAll('.lx-tab-btn');
  const tabPanels = document.querySelectorAll('.lx-tab-panel');
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.dataset.tab;
      tabBtns.forEach((b) => b.classList.remove('active'));
      tabPanels.forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(targetId)?.classList.add('active');
    });
  });

  // ==== HORIZONTAL RUNWAY DRAG-TO-SCROLL ====
  const runway = document.getElementById('lx-runway-track');
  if (runway) {
    let isDown = false, startX = 0, scrollLeft = 0;
    runway.addEventListener('mousedown', (e) => {
      isDown = true;
      runway.style.cursor = 'grabbing';
      startX = e.pageX - runway.offsetLeft;
      scrollLeft = runway.scrollLeft;
    });
    window.addEventListener('mouseup', () => {
      isDown = false;
      runway.style.cursor = 'grab';
    });
    runway.addEventListener('mousemove', (e) => {
      if (!isDown) return;
      e.preventDefault();
      const x = e.pageX - runway.offsetLeft;
      runway.scrollLeft = scrollLeft - (x - startX) * 1.4;
    });
  }

  // ==== ANIMATED COUNT-UP STATS ====
  const statEls = document.querySelectorAll('.lx-stat-num[data-target]');
  if (statEls.length > 0 && 'IntersectionObserver' in window) {
    const statObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.target, 10) || 0;
        const suffix = el.dataset.suffix || '';
        const duration = 1200;
        const start = performance.now();
        const tick = (now) => {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          const val = Math.round(target * eased);
          el.textContent = `${val.toLocaleString('vi-VN')}${suffix}`;
          if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
        statObs.unobserve(el);
      });
    }, { threshold: 0.3 });
    statEls.forEach((el) => statObs.observe(el));
  }

  // ==== FAQ ACCORDION ====
  document.querySelectorAll('.lx-faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.lx-faq-item');
      if (!item) return;
      const isOpen = item.classList.contains('open');
      document.querySelectorAll('.lx-faq-item.open').forEach((el) => el.classList.remove('open'));
      if (!isOpen) item.classList.add('open');
    });
  });

  // ==== BEFORE/AFTER COMPARISON SLIDER ====
  const compareBox = document.getElementById('lx-compare-box');
  const compareOverlay = document.getElementById('lx-compare-overlay');
  const compareDivider = document.getElementById('lx-compare-divider');
  if (compareBox && compareOverlay && compareDivider) {
    const compareOverlayImg = compareOverlay.querySelector('img');
    const syncOverlayWidth = () => {
      if (compareOverlayImg) compareOverlayImg.style.width = `${compareBox.offsetWidth}px`;
    };
    syncOverlayWidth();
    window.addEventListener('resize', syncOverlayWidth);

    const updateCompare = (clientX) => {
      const rect = compareBox.getBoundingClientRect();
      const pct = Math.max(5, Math.min(95, ((clientX - rect.left) / rect.width) * 100));
      compareOverlay.style.width = `${pct}%`;
      compareDivider.style.left = `${pct}%`;
    };

    let dragging = false;
    compareBox.addEventListener('mousedown', (e) => { dragging = true; updateCompare(e.clientX); });
    window.addEventListener('mouseup', () => { dragging = false; });
    window.addEventListener('mousemove', (e) => { if (dragging) updateCompare(e.clientX); });
    compareBox.addEventListener('touchmove', (e) => {
      if (e.touches[0]) updateCompare(e.touches[0].clientX);
    }, { passive: true });
  }

  // ==== 3D PERSPECTIVE TILT & GLARE ====
  document.querySelectorAll('.lx-tilt-card').forEach((card) => {
    const glare = card.querySelector('.lx-tilt-glare');
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      const rotX = (0.5 - y) * 14;
      const rotY = (x - 0.5) * 14;
      card.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg) scale(1.02)`;
      if (glare) {
        glare.style.background = `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,255,255,0.32), transparent 60%)`;
      }
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'rotateX(0) rotateY(0) scale(1)';
    });
  });

  // ==== GRAND FINALE SPOTLIGHT FOLLOWER ====
  const finale = document.getElementById('lx-finale');
  const spotlight = document.getElementById('lx-finale-spotlight');
  if (finale && spotlight) {
    finale.addEventListener('mousemove', (e) => {
      const rect = finale.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      spotlight.style.background = `radial-gradient(circle 380px at ${x}px ${y}px, rgba(214, 195, 165, 0.24), transparent 70%)`;
    });
  }

  // ==== TESTIMONIAL CARDS SPOTLIGHT GLOW ====
  document.querySelectorAll('.lx-quote-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });

  // ==== MOOD PALETTE SWITCHER ====
  const moodStage = document.getElementById('lx-mood-stage');
  const moodImg = document.getElementById('lx-mood-img');
  const moodTitle = document.getElementById('lx-mood-title');
  const moodDesc = document.getElementById('lx-mood-desc');
  document.querySelectorAll('.lx-mood-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lx-mood-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (moodStage) {
        moodStage.style.backgroundColor = btn.dataset.bg || '#ffffff';
        moodStage.style.color = btn.dataset.color || '#141414';
      }
      if (moodImg && btn.dataset.img) {
        moodImg.style.opacity = '0';
        setTimeout(() => {
          moodImg.src = btn.dataset.img;
          moodImg.style.opacity = '1';
        }, 200);
      }
      if (moodTitle && btn.dataset.title) moodTitle.textContent = btn.dataset.title;
      if (moodDesc && btn.dataset.desc) moodDesc.textContent = btn.dataset.desc;
    });
  });

  // ==== INTERACTIVE 3D STACKED CARD DECK ====
  const deckCards = Array.from(document.querySelectorAll('.lx-deck-card'));
  const deckNextBtn = document.getElementById('lx-deck-next');
  if (deckCards.length > 0) {
    let deckOrder = deckCards.map((_, i) => i);
    const layoutDeck = () => {
      deckOrder.forEach((cardIdx, pos) => {
        const card = deckCards[cardIdx];
        const angle = (pos - 1) * 4;
        const offset = pos * 10;
        const scale = 1 - pos * 0.04;
        card.style.zIndex = String(deckCards.length - pos);
        card.style.transform = `translate(${offset}px, ${offset * 0.6}px) rotate(${angle}deg) scale(${scale})`;
        card.style.opacity = pos > 3 ? '0' : '1';
      });
    };
    const cycleDeck = () => {
      const top = deckOrder.shift();
      deckOrder.push(top);
      layoutDeck();
    };
    layoutDeck();
    deckCards.forEach((c) => c.addEventListener('click', cycleDeck));
    deckNextBtn?.addEventListener('click', cycleDeck);
  }

  // ==== HOVER-REVEAL FLOATING IMAGE LIST ====
  const floatPreview = document.getElementById('lx-floating-preview');
  const floatImg = floatPreview?.querySelector('img');
  if (floatPreview && floatImg && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.lx-float-item').forEach((item) => {
      item.addEventListener('mouseenter', () => {
        if (item.dataset.img) floatImg.src = item.dataset.img;
        floatPreview.classList.add('active');
      });
      item.addEventListener('mouseleave', () => {
        floatPreview.classList.remove('active');
      });
      item.addEventListener('mousemove', (e) => {
        floatPreview.style.left = `${e.clientX}px`;
        floatPreview.style.top = `${e.clientY}px`;
      });
    });
  }

  // ==== SCROLL-LINKED ZOOM IMAGE ====
  const zoomImg = document.getElementById('lx-scroll-zoom-img');
  if (zoomImg) {
    window.addEventListener('scroll', () => {
      const rect = zoomImg.getBoundingClientRect();
      const vh = window.innerHeight;
      if (rect.top < vh && rect.bottom > 0) {
        const progress = Math.max(0, Math.min(1, (vh - rect.top) / (vh + rect.height)));
        zoomImg.style.transform = `scale(${1 + progress * 0.14})`;
      }
    }, { passive: true });
  }

  // ==== FABRIC LOUPE MAGNIFIER ====
  const loupeStage = document.getElementById('lx-loupe-stage');
  const loupeLens = document.getElementById('lx-loupe-lens');
  const loupeImg = loupeStage?.querySelector('img');
  if (loupeStage && loupeLens && loupeImg) {
    loupeLens.style.backgroundImage = `url('${loupeImg.src}')`;
    loupeStage.addEventListener('mousemove', (e) => {
      const rect = loupeStage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const zoom = 2.2;
      loupeLens.style.left = `${x}px`;
      loupeLens.style.top = `${y}px`;
      loupeLens.style.backgroundSize = `${rect.width * zoom}px ${rect.height * zoom}px`;
      loupeLens.style.backgroundPosition = `${-(x * zoom - loupeLens.offsetWidth / 2)}px ${-(y * zoom - loupeLens.offsetHeight / 2)}px`;
    });
  }

  // ==== 3D COVERFLOW CAROUSEL ====
  const cfItems = Array.from(document.querySelectorAll('.lx-cf-item'));
  if (cfItems.length > 0) {
    let cfCenter = Math.floor(cfItems.length / 2);
    const renderCoverflow = () => {
      cfItems.forEach((item, i) => {
        const offset = i - cfCenter;
        const abs = Math.abs(offset);
        const tx = offset * 190;
        const tz = -abs * 120;
        const ry = offset * -22;
        item.style.transform = `translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg)`;
        item.style.zIndex = String(10 - abs);
        item.style.opacity = abs > 2 ? '0' : String(1 - abs * 0.22);
        item.style.filter = abs === 0 ? 'none' : 'brightness(0.88)';
      });
    };
    renderCoverflow();
    document.getElementById('lx-cf-prev')?.addEventListener('click', () => {
      cfCenter = (cfCenter - 1 + cfItems.length) % cfItems.length;
      renderCoverflow();
    });
    document.getElementById('lx-cf-next')?.addEventListener('click', () => {
      cfCenter = (cfCenter + 1) % cfItems.length;
      renderCoverflow();
    });
    cfItems.forEach((item, i) => {
      item.addEventListener('click', () => {
        cfCenter = i;
        renderCoverflow();
      });
    });
  }

  // ==== HTML5 CANVAS SILK CONSTELLATION ====
  const silkCanvas = document.getElementById('lx-silk-canvas');
  if (silkCanvas) {
    const ctx = silkCanvas.getContext('2d');
    let w = 0, h = 0;
    const resizeCanvas = () => {
      w = silkCanvas.width = silkCanvas.offsetWidth;
      h = silkCanvas.height = silkCanvas.offsetHeight;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const pts = Array.from({ length: 55 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      r: Math.random() * 1.8 + 0.8,
    }));
    const pointer = { x: -999, y: -999 };
    silkCanvas.addEventListener('mousemove', (e) => {
      const rect = silkCanvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });
    silkCanvas.addEventListener('mouseleave', () => { pointer.x = -999; pointer.y = -999; });

    const drawSilk = () => {
      ctx.clearRect(0, 0, w, h);
      pts.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > w) p.vx *= -1;
        if (p.y < 0 || p.y > h) p.vy *= -1;

        const dxm = pointer.x - p.x;
        const dym = pointer.y - p.y;
        const distM = Math.hypot(dxm, dym);
        if (distM < 150 && distM > 1) {
          p.x += dxm * 0.015;
          p.y += dym * 0.015;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(214, 195, 165, 0.75)';
        ctx.fill();

        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(214, 195, 165, ${(1 - d / 120) * 0.25})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      });
      requestAnimationFrame(drawSilk);
    };
    requestAnimationFrame(drawSilk);
  }

  // ==== INTERACTIVE MIX & MATCH STUDIO ====
  const studioTops = [
    { name: 'Áo Sơ Mi Tay Dài Cotton', price: 299000, img: 'assets/images/products/ao/ao-so-mi-tay-dai.png' },
    { name: 'Áo Polo Sọc Cổ Tim', price: 199000, img: 'assets/images/products/ao/ao-polo-soc-co-tim.png' },
    { name: 'Áo Kiểu Nữ Tay Phồng', price: 249000, img: 'assets/images/products/ao/aokieunutayphong.jpg' },
  ];
  const studioBots = [
    { name: 'Quần Tây Sidetab QT065', price: 297000, img: 'assets/images/products/quan/quan-tay-sidetab-gan-day-3-soc-form-slimfit-qt065-mau-den-truoc.jpg' },
    { name: 'Chân Váy Xếp Ly Công Sở', price: 279000, img: 'assets/images/products/chan-vay/20240719_qhO8UWOulS.jpeg' },
    { name: 'Túi Xách Da Công Sở', price: 399000, img: 'assets/images/products/phu-kien/tuixach1.webp' },
  ];
  let topIdx = 0, botIdx = 0;
  const topImgEl = document.getElementById('lx-studio-top-img');
  const botImgEl = document.getElementById('lx-studio-bot-img');
  const topNameEl = document.getElementById('lx-studio-top-name');
  const botNameEl = document.getElementById('lx-studio-bot-name');
  const studioTotalEl = document.getElementById('lx-studio-total');

  const renderStudio = () => {
    if (!topImgEl || !botImgEl) return;
    const t = studioTops[topIdx];
    const b = studioBots[botIdx];
    topImgEl.src = t.img;
    botImgEl.src = b.img;
    if (topNameEl) topNameEl.textContent = `${t.name} · ${formatVnd(t.price)}`;
    if (botNameEl) botNameEl.textContent = `${b.name} · ${formatVnd(b.price)}`;
    if (studioTotalEl) studioTotalEl.textContent = formatVnd(t.price + b.price);
  };
  if (topImgEl) {
    renderStudio();
    document.getElementById('lx-top-prev')?.addEventListener('click', () => { topIdx = (topIdx - 1 + studioTops.length) % studioTops.length; renderStudio(); });
    document.getElementById('lx-top-next')?.addEventListener('click', () => { topIdx = (topIdx + 1) % studioTops.length; renderStudio(); });
    document.getElementById('lx-bot-prev')?.addEventListener('click', () => { botIdx = (botIdx - 1 + studioBots.length) % studioBots.length; renderStudio(); });
    document.getElementById('lx-bot-next')?.addEventListener('click', () => { botIdx = (botIdx + 1) % studioBots.length; renderStudio(); });
    document.getElementById('lx-studio-add-set')?.addEventListener('click', () => {
      const t = studioTops[topIdx];
      const b = studioBots[botIdx];
      const cart = getCart();
      [t, b].forEach((p) => {
        const ex = cart.find((it) => it.name === p.name && it.size === 'M');
        if (ex) ex.qty += 1;
        else cart.push({ name: p.name, price: p.price, qty: 1, size: 'M', image: p.img });
      });
      saveCart(cart);
      renderCart();
      openCartDrawer();
    });
  }

  // ==== SCRATCH-TO-REVEAL VIP VOUCHER ====
  const scratchCanvas = document.getElementById('lx-scratch-canvas');
  if (scratchCanvas) {
    const sctx = scratchCanvas.getContext('2d');
    const sw = scratchCanvas.width = scratchCanvas.offsetWidth || 420;
    const sh = scratchCanvas.height = scratchCanvas.offsetHeight || 200;
    const grad = sctx.createLinearGradient(0, 0, sw, sh);
    grad.addColorStop(0, '#c8b492');
    grad.addColorStop(0.5, '#e6d7bd');
    grad.addColorStop(1, '#b69f79');
    sctx.fillStyle = grad;
    sctx.fillRect(0, 0, sw, sh);
    sctx.fillStyle = '#2c2623';
    sctx.font = '600 13px "Be Vietnam Pro", sans-serif';
    sctx.textAlign = 'center';
    sctx.fillText('CÀO NHẸ ĐỂ NHẬN MÃ ƯU ĐÃI VIP', sw / 2, sh / 2 + 4);

    let scratching = false;
    const scratchAt = (clientX, clientY) => {
      const rect = scratchCanvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * sw;
      const y = ((clientY - rect.top) / rect.height) * sh;
      sctx.globalCompositeOperation = 'destination-out';
      sctx.beginPath();
      sctx.arc(x, y, 22, 0, Math.PI * 2);
      sctx.fill();
    };
    scratchCanvas.addEventListener('mousedown', (e) => { scratching = true; scratchAt(e.clientX, e.clientY); });
    window.addEventListener('mouseup', () => { scratching = false; });
    scratchCanvas.addEventListener('mousemove', (e) => { if (scratching) scratchAt(e.clientX, e.clientY); });
    scratchCanvas.addEventListener('touchmove', (e) => {
      if (e.touches[0]) scratchAt(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
  }

  // ==== 3D EXPLODED HOLOGRAM LAYERS ====
  const layersStage = document.getElementById('lx-layers-stage');
  if (layersStage) {
    const back = layersStage.querySelector('.lx-layer-back');
    const mid = layersStage.querySelector('.lx-layer-mid');
    const front = layersStage.querySelector('.lx-layer-front');
    layersStage.addEventListener('mousemove', (e) => {
      const rect = layersStage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      if (back) back.style.transform = `translate(${-50 + nx * 24}px, ${-24 + ny * 24}px)`;
      if (mid) mid.style.transform = `translate(${nx * 44}px, ${ny * 44}px)`;
      if (front) front.style.transform = `translate(${110 + nx * 72}px, ${110 + ny * 72}px)`;
    });
    layersStage.addEventListener('mouseleave', () => {
      if (back) back.style.transform = 'translate(-50px, -24px)';
      if (mid) mid.style.transform = 'translate(0, 0)';
      if (front) front.style.transform = 'translate(110px, 110px)';
    });
  }

  // ==== CLOTH WAVE MESH CANVAS ====
  const clothCanvas = document.getElementById('lx-cloth-canvas');
  if (clothCanvas) {
    const cctx = clothCanvas.getContext('2d');
    let cw = 0, ch = 0;
    const resizeCloth = () => {
      cw = clothCanvas.width = clothCanvas.offsetWidth;
      ch = clothCanvas.height = clothCanvas.offsetHeight;
    };
    resizeCloth();
    window.addEventListener('resize', resizeCloth);

    const cmouse = { x: -999, y: -999 };
    clothCanvas.addEventListener('mousemove', (e) => {
      const r = clothCanvas.getBoundingClientRect();
      cmouse.x = e.clientX - r.left;
      cmouse.y = e.clientY - r.top;
    });
    clothCanvas.addEventListener('mouseleave', () => { cmouse.x = -999; cmouse.y = -999; });

    let t = 0;
    const drawCloth = () => {
      t += 0.025;
      cctx.clearRect(0, 0, cw, ch);
      const rows = 14;
      for (let r = 0; r < rows; r++) {
        cctx.beginPath();
        const baseY = (ch / (rows + 1)) * (r + 1);
        for (let x = 0; x <= cw; x += 24) {
          const wave = Math.sin(x * 0.008 + t + r * 0.4) * 18;
          const dist = Math.hypot(x - cmouse.x, baseY - cmouse.y);
          const push = dist < 160 ? ((160 - dist) / 160) * 34 * Math.sin(dist * 0.05 - t * 2) : 0;
          const y = baseY + wave + push;
          if (x === 0) cctx.moveTo(x, y);
          else cctx.lineTo(x, y);
        }
        cctx.strokeStyle = `rgba(214, 195, 165, ${0.12 + (r / rows) * 0.22})`;
        cctx.lineWidth = 1.1;
        cctx.stroke();
      }
      requestAnimationFrame(drawCloth);
    };
    requestAnimationFrame(drawCloth);
  }

  // ==== KINETIC GRAVITY PHYSICS PILLS ====
  const gravStage = document.getElementById('lx-gravity-stage');
  if (gravStage) {
    const pills = Array.from(gravStage.querySelectorAll('.lx-grav-pill')).map((el, i) => ({
      el,
      x: 40 + (i * 130) % Math.max(200, gravStage.offsetWidth - 180),
      y: 20 + (i % 3) * 40,
      vx: (Math.random() - 0.5) * 4,
      vy: 0,
      w: el.offsetWidth || 140,
      h: el.offsetHeight || 42,
    }));

    const stepGravity = () => {
      const sw = gravStage.offsetWidth;
      const sh = gravStage.offsetHeight;
      pills.forEach((p) => {
        p.vy += 0.38;
        p.x += p.vx;
        p.y += p.vy;
        if (p.y + p.h > sh - 8) {
          p.y = sh - 8 - p.h;
          p.vy *= -0.62;
          p.vx *= 0.985;
        }
        if (p.x < 8) { p.x = 8; p.vx *= -0.8; }
        if (p.x + p.w > sw - 8) { p.x = sw - 8 - p.w; p.vx *= -0.8; }
        p.el.style.transform = `translate(${p.x}px, ${p.y}px)`;
      });
      requestAnimationFrame(stepGravity);
    };
    requestAnimationFrame(stepGravity);

    gravStage.addEventListener('click', (e) => {
      const r = gravStage.getBoundingClientRect();
      const cx = e.clientX - r.left;
      pills.forEach((p) => {
        p.vy = -(8 + Math.random() * 7);
        p.vx = ((p.x + p.w / 2) - cx) * 0.04 + (Math.random() - 0.5) * 4;
      });
    });
  }

  // ==== PIXEL-GRID MOSAIC REVEAL ====
  const mosaicGrid = document.getElementById('lx-mosaic-grid');
  if (mosaicGrid) {
    for (let i = 0; i < 40; i++) {
      const tile = document.createElement('div');
      tile.className = 'lx-mosaic-tile';
      tile.addEventListener('mouseenter', () => tile.classList.add('revealed'));
      mosaicGrid.appendChild(tile);
    }
    document.getElementById('lx-mosaic-reset')?.addEventListener('click', () => {
      mosaicGrid.querySelectorAll('.lx-mosaic-tile').forEach((t) => t.classList.remove('revealed'));
    });
  }

  // ==== 360 DIAL TURNTABLE ====
  const dialWheel = document.getElementById('lx-dial-wheel');
  const dialCenter = document.getElementById('lx-dial-center');
  const dialImg = document.getElementById('lx-dial-img');
  document.querySelectorAll('.lx-dial-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.lx-dial-btn').forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      if (dialWheel) dialWheel.style.transform = `rotate(${btn.dataset.deg || 0}deg)`;
      if (dialCenter) dialCenter.textContent = btn.textContent.trim();
      if (dialImg && btn.dataset.img) {
        dialImg.style.opacity = '0';
        setTimeout(() => {
          dialImg.src = btn.dataset.img;
          dialImg.style.opacity = '1';
        }, 180);
      }
    });
  });

  // ==== AWWWARDS CURSOR IMAGE TRAIL STAGE ====
  const trailStage = document.getElementById('lx-trail-stage');
  if (trailStage) {
    const trailImages = [
      'assets/images/products/dam-vay/dam1(1).png',
      'assets/images/products/dam-vay/dam2(1).png',
      'assets/images/products/ao/ao-so-mi-tay-dai.png',
      'assets/images/products/ao/aokieunutayphong.jpg',
      'assets/images/products/chan-vay/20240719_qhO8UWOulS.jpeg',
      'assets/images/products/phu-kien/tuixach1.webp',
    ];
    let lastX = 0, lastY = 0, trailIdx = 0;
    trailStage.addEventListener('mousemove', (e) => {
      const rect = trailStage.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (Math.hypot(x - lastX, y - lastY) < 65) return;
      lastX = x;
      lastY = y;

      const img = document.createElement('img');
      img.className = 'lx-trail-img';
      img.src = trailImages[trailIdx % trailImages.length];
      trailIdx += 1;
      const rot = (Math.random() - 0.5) * 18;
      img.style.left = `${x}px`;
      img.style.top = `${y}px`;
      img.style.transform = `translate(-50%, -50%) rotate(${rot}deg) scale(0.75)`;
      trailStage.appendChild(img);

      requestAnimationFrame(() => {
        img.classList.add('show');
        img.style.transform = `translate(-50%, -50%) rotate(${rot}deg) scale(1)`;
      });
      setTimeout(() => img.classList.add('fade'), 550);
      setTimeout(() => img.remove(), 1100);
    });
  }

  // ==== SPLIT-TEXT CHARACTER STAGGER ====
  const splitEl = document.getElementById('lx-split-chars');
  if (splitEl) {
    const text = splitEl.textContent.trim();
    splitEl.innerHTML = Array.from(text).map((ch, idx) => (
      ch === ' ' ? ' ' : `<span class="lx-char" style="--ci:${idx}">${escapeHtml(ch)}</span>`
    )).join('');
  }

  // ==== KINETIC DOT-GRID WAVE DISTORTION CANVAS ====
  const dotCanvas = document.getElementById('lx-dotgrid-canvas');
  if (dotCanvas) {
    const dctx = dotCanvas.getContext('2d');
    let dw = 0, dh = 0;
    const resizeDot = () => {
      dw = dotCanvas.width = dotCanvas.offsetWidth;
      dh = dotCanvas.height = dotCanvas.offsetHeight;
    };
    resizeDot();
    window.addEventListener('resize', resizeDot);

    const dm = { x: -999, y: -999, tx: -999, ty: -999 };
    dotCanvas.addEventListener('mousemove', (e) => {
      const r = dotCanvas.getBoundingClientRect();
      dm.tx = e.clientX - r.left;
      dm.ty = e.clientY - r.top;
    });
    dotCanvas.addEventListener('mouseleave', () => { dm.tx = -999; dm.ty = -999; });

    let ang = 0;
    const drawDots = () => {
      ang += 0.03;
      dm.x += (dm.tx - dm.x) * 0.14;
      dm.y += (dm.ty - dm.y) * 0.14;
      dctx.clearRect(0, 0, dw, dh);
      const cols = 28, rows = 15;
      const cw = dw / cols, rh = dh / rows;
      for (let i = 1; i < cols; i++) {
        for (let j = 1; j < rows; j++) {
          let x = i * cw;
          let y = j * rh + Math.sin(ang + i * 0.35) * 6;
          const dx = dm.x - x;
          const dy = dm.y - y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130 && dist > 1) {
            const f = 1 - dist / 130;
            x -= (dx / dist) * f * 28;
            y -= (dy / dist) * f * 28;
          }
          dctx.fillStyle = dist < 130 ? 'rgba(214, 195, 165, 0.9)' : 'rgba(255, 255, 255, 0.22)';
          dctx.beginPath();
          dctx.arc(x, y, dist < 130 ? 2.6 : 1.5, 0, Math.PI * 2);
          dctx.fill();
        }
      }
      requestAnimationFrame(drawDots);
    };
    requestAnimationFrame(drawDots);
  }

  // ==== INTERACTIVE 3D DRAGGABLE CUBE ====
  const cube = document.getElementById('lx-cube');
  const cubeScene = document.getElementById('lx-cube-scene');
  if (cube && cubeScene) {
    let cx = -14, cy = -24, draggingCube = false, sx = 0, sy = 0;
    const applyCube = () => {
      cube.style.transform = `translateZ(-130px) rotateX(${cx}deg) rotateY(${cy}deg)`;
    };
    applyCube();

    cubeScene.addEventListener('mousedown', (e) => {
      draggingCube = true;
      sx = e.clientX;
      sy = e.clientY;
      cube.style.transition = 'none';
    });
    window.addEventListener('mousemove', (e) => {
      if (!draggingCube) return;
      cy += (e.clientX - sx) * 0.5;
      cx -= (e.clientY - sy) * 0.5;
      sx = e.clientX;
      sy = e.clientY;
      applyCube();
    });
    window.addEventListener('mouseup', () => {
      if (!draggingCube) return;
      draggingCube = false;
      cube.style.transition = 'transform 0.75s cubic-bezier(0.22, 1, 0.36, 1)';
    });

    document.querySelectorAll('.lx-cube-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        cube.style.transition = 'transform 0.75s cubic-bezier(0.22, 1, 0.36, 1)';
        cx = Number(btn.dataset.rx || 0);
        cy = Number(btn.dataset.ry || 0);
        applyCube();
      });
    });
  }

  // ==== ELASTIC SILK STRING PHYSICS ====
  const elasticBox = document.getElementById('lx-elastic-box');
  const elasticPath = document.getElementById('lx-elastic-path');
  if (elasticBox && elasticPath) {
    let targetY = 80, currentY = 80, targetX = 500;
    elasticBox.addEventListener('mousemove', (e) => {
      const r = elasticBox.getBoundingClientRect();
      targetX = ((e.clientX - r.left) / r.width) * 1000;
      targetY = ((e.clientY - r.top) / r.height) * 160;
    });
    elasticBox.addEventListener('mouseleave', () => {
      targetX = 500;
      targetY = 80;
    });
    const stepElastic = () => {
      currentY += (targetY - currentY) * 0.14;
      elasticPath.setAttribute('d', `M 0 80 Q ${targetX} ${currentY} 1000 80`);
      requestAnimationFrame(stepElastic);
    };
    requestAnimationFrame(stepElastic);
  }

  // ==== SVG SIGNATURE STROKE DRAWING ON SCROLL ====
  const sigPaths = document.querySelectorAll('.lx-sig-path');
  if (sigPaths.length > 0) {
    sigPaths.forEach((p) => {
      const len = p.getTotalLength();
      p.style.strokeDasharray = len;
      p.style.strokeDashoffset = len;
      p.dataset.len = len;
    });
    const sigSection = document.getElementById('lx-signature-section');
    window.addEventListener('scroll', () => {
      if (!sigSection) return;
      const r = sigSection.getBoundingClientRect();
      const vh = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.75)));
      sigPaths.forEach((p) => {
        const len = Number(p.dataset.len || 0);
        p.style.strokeDashoffset = len * (1 - progress);
      });
    }, { passive: true });
  }

  // ==== HOLOGRAPHIC FOIL CARDS & TEXT SCRAMBLE ====
  document.querySelectorAll('.lx-holo-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      card.style.setProperty('--rx', `${-(y - r.height / 2) / 14}deg`);
      card.style.setProperty('--ry', `${(x - r.width / 2) / 14}deg`);
      card.style.setProperty('--hx', `${x}px`);
      card.style.setProperty('--hy', `${y}px`);
    });
    card.addEventListener('mouseleave', () => {
      card.style.setProperty('--rx', '0deg');
      card.style.setProperty('--ry', '0deg');
    });
  });

  const scrambleChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  document.querySelectorAll('.lx-scramble').forEach((el) => {
    const finalTxt = el.dataset.text || el.textContent;
    el.closest('.lx-holo-card')?.addEventListener('mouseenter', () => {
      let iter = 0;
      clearInterval(el._scrTimer);
      el._scrTimer = setInterval(() => {
        el.textContent = finalTxt.split('').map((c, idx) => (
          c === ' ' ? ' ' : (idx < iter ? finalTxt[idx] : scrambleChars[Math.floor(Math.random() * scrambleChars.length)])
        )).join('');
        if (iter >= finalTxt.length) clearInterval(el._scrTimer);
        iter += 0.5;
      }, 28);
    });
  });
});

// Modal helpers (trang Hướng dẫn / Tuyển dụng)
function openModal(imageSrc) {
  const modal = document.getElementById('imageModal');
  const modalImg = document.getElementById('modalImage');
  if (modal && modalImg) {
    modalImg.src = imageSrc;
    modal.style.display = 'flex';
  }
}

function closeModal() {
  const modal = document.getElementById('imageModal');
  if (modal) modal.style.display = 'none';
}

function openForm(jobTitle) {
  const applyModal = document.getElementById('applyModal');
  const jobTitleEl = document.getElementById('jobTitle');
  if (applyModal && jobTitleEl) {
    applyModal.style.display = 'flex';
    jobTitleEl.textContent = jobTitle;
  }
}

function closeForm() {
  const applyModal = document.getElementById('applyModal');
  if (applyModal) applyModal.style.display = 'none';
}
