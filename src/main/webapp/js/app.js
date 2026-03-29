/* ============================================
   ShopZone - Main Application
   ============================================ */

let currentUser = null;

document.addEventListener('DOMContentLoaded', async () => {
    loadHeader();
    await checkAuth();
    initRouter();
    initScrollToTop();
    initLazyImages();
});

/* --- Header --- */
function loadHeader() {
    const headerContainer = document.getElementById('header-container');
    if (!headerContainer) return;

    headerContainer.innerHTML = `
    <header class="header" id="main-header">
        <div class="header-inner">
            <a href="${BASE}/" class="logo">
                <div class="logo-icon">S</div>
                Shop<span>Zone</span>
            </a>
            <nav class="nav-menu" id="nav-menu">
                <a href="${BASE}/" class="${isActive('/')}">Home</a>
                <a href="${BASE}/pages/shop/products.html" class="${isActive('/pages/shop/products')}">Shop</a>
                <a href="${BASE}/pages/shop/products.html?category=electronics" class="${isActive('electronics')}">Electronics</a>
                <a href="${BASE}/pages/shop/products.html?category=fashion" class="${isActive('fashion')}">Fashion</a>
                <a href="${BASE}/pages/shop/products.html?category=home" class="${isActive('home-garden')}">Home & Garden</a>
            </nav>
            <div class="header-actions">
                <div class="header-search" id="header-search">
                    <input type="text" placeholder="Search products..." id="header-search-input" autocomplete="off">
                    <button class="header-search-btn" id="header-search-btn" aria-label="Search">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/></svg>
                    </button>
                </div>
                <a href="${BASE}/pages/cart/cart.html" class="header-action-btn" aria-label="Cart">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 01-8 0"/></svg>
                    <span class="cart-badge" id="cart-badge"></span>
                </a>
                <div id="auth-area">
                    <!-- Filled by checkAuth -->
                </div>
                <button class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Menu">
                    <span></span><span></span><span></span>
                </button>
            </div>
        </div>
    </header>`;

    initHeaderEvents();
}

function isActive(path) {
    const loc = window.location.pathname + window.location.search;
    if (path === '/') return (loc === BASE + '/' || loc === BASE + '/index.html' || loc === '/') ? 'active' : '';
    return loc.includes(path) ? 'active' : '';
}

function initHeaderEvents() {
    // Mobile menu toggle
    const menuBtn = document.getElementById('mobile-menu-btn');
    const navMenu = document.getElementById('nav-menu');
    if (menuBtn && navMenu) {
        menuBtn.addEventListener('click', () => {
            menuBtn.classList.toggle('active');
            navMenu.classList.toggle('active');
        });
    }

    // Search toggle & submit
    const searchBtn = document.getElementById('header-search-btn');
    const searchContainer = document.getElementById('header-search');
    const searchInput = document.getElementById('header-search-input');
    if (searchBtn && searchContainer && searchInput) {
        searchBtn.addEventListener('click', () => {
            if (searchContainer.classList.contains('active') && searchInput.value.trim()) {
                window.location.href = `${BASE}/pages/shop/products.html?search=${encodeURIComponent(searchInput.value.trim())}`;
            } else {
                searchContainer.classList.toggle('active');
                if (searchContainer.classList.contains('active')) {
                    searchInput.focus();
                }
            }
        });

        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && searchInput.value.trim()) {
                window.location.href = `${BASE}/pages/shop/products.html?search=${encodeURIComponent(searchInput.value.trim())}`;
            }
        });
    }

    // Header scroll effect
    window.addEventListener('scroll', () => {
        const header = document.getElementById('main-header');
        if (header) {
            header.classList.toggle('scrolled', window.scrollY > 10);
        }
    });

    // Close mobile menu on link click
    const navLinks = navMenu ? navMenu.querySelectorAll('a') : [];
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            if (menuBtn) menuBtn.classList.remove('active');
        });
    });
}

/* --- Auth Check --- */
async function checkAuth() {
    const authArea = document.getElementById('auth-area');
    if (!authArea) return;

    try {
        const data = await API.get('/api/auth/check');
        if (data && data.authenticated) {
            currentUser = data.user || data;
            renderUserMenu(authArea);
            updateCartBadge(data.cartCount || 0);
        } else {
            currentUser = null;
            renderAuthButtons(authArea);
        }
    } catch (e) {
        currentUser = null;
        renderAuthButtons(authArea);
    }
}

function renderAuthButtons(container) {
    container.innerHTML = `
        <div class="auth-buttons">
            <a href="${BASE}/pages/auth/login.html" class="btn btn-ghost btn-sm">Sign In</a>
            <a href="${BASE}/pages/auth/register.html" class="btn btn-primary btn-sm">Sign Up</a>
        </div>`;
}

function renderUserMenu(container) {
    const initial = currentUser.name ? currentUser.name.charAt(0).toUpperCase() : 'U';
    const isAdmin = currentUser.role === 'ADMIN' || currentUser.role === 'SUPERADMIN';

    container.innerHTML = `
        <div class="user-dropdown" id="user-dropdown">
            <button class="user-dropdown-toggle" id="user-dropdown-toggle">
                <div class="user-avatar">${initial}</div>
            </button>
            <div class="user-dropdown-menu">
                <div style="padding: 8px 16px 12px; border-bottom: 1px solid var(--dark-200); margin-bottom: 4px;">
                    <div style="font-weight:600; font-size:14px; color:var(--dark);">${escapeHtml(currentUser.name || 'User')}</div>
                    <div style="font-size:12px; color:var(--dark-400);">${escapeHtml(currentUser.email || '')}</div>
                </div>
                <a href="${BASE}/pages/user/profile.html"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg> My Profile</a>
                <a href="${BASE}/pages/user/orders.html"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 01-8 0"/></svg> My Orders</a>
                <a href="${BASE}/pages/user/wishlist.html"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg> Wishlist</a>
                ${isAdmin ? `<div class="user-dropdown-divider"></div><a href="${BASE}/pages/admin/dashboard.html"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg> Admin Panel</a>` : ''}
                <div class="user-dropdown-divider"></div>
                <button onclick="logout()"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg> Sign Out</button>
            </div>
        </div>`;

    const dropdown = document.getElementById('user-dropdown');
    const toggle = document.getElementById('user-dropdown-toggle');
    if (toggle && dropdown) {
        toggle.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('active');
        });
        document.addEventListener('click', (e) => {
            if (!dropdown.contains(e.target)) {
                dropdown.classList.remove('active');
            }
        });
    }
}

/* --- Cart Badge --- */
function updateCartBadge(count) {
    const badge = document.getElementById('cart-badge');
    if (badge) {
        badge.textContent = count > 0 ? count : '';
        badge.setAttribute('data-count', count);
    }
}

/* --- Logout --- */
async function logout() {
    try {
        await API.post('/api/auth/logout');
    } catch (e) { /* ignore */ }
    currentUser = null;
    window.location.href = BASE + '/';
}

/* --- Toast Notification --- */
function showToast(message, type = 'info') {
    let container = document.querySelector('.toast-container');
    if (!container) {
        container = document.createElement('div');
        container.className = 'toast-container';
        document.body.appendChild(container);
    }

    const icons = {
        success: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
        error: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>',
        info: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>',
        warning: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>',
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <span class="toast-icon">${icons[type] || icons.info}</span>
        <span class="toast-message">${escapeHtml(message)}</span>
        <button class="toast-close" onclick="this.parentElement.classList.add('removing'); setTimeout(() => this.parentElement.remove(), 300);">&times;</button>`;
    container.appendChild(toast);

    setTimeout(() => {
        if (toast.parentElement) {
            toast.classList.add('removing');
            setTimeout(() => toast.remove(), 300);
        }
    }, 4000);
}

/* --- Modal --- */
function showModal(title, content, footerHtml = '') {
    closeModal();

    const overlay = document.createElement('div');
    overlay.className = 'modal-overlay active';
    overlay.id = 'modal-overlay';
    overlay.addEventListener('click', closeModal);

    const modal = document.createElement('div');
    modal.className = 'modal active';
    modal.id = 'global-modal';
    modal.addEventListener('click', (e) => e.stopPropagation());
    modal.innerHTML = `
        <div class="modal-header">
            <h3>${title}</h3>
            <button class="modal-close" onclick="closeModal()">&times;</button>
        </div>
        <div class="modal-body">${content}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}`;

    document.body.appendChild(overlay);
    document.body.appendChild(modal);
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const overlay = document.getElementById('modal-overlay');
    const modal = document.getElementById('global-modal');
    if (overlay) overlay.remove();
    if (modal) modal.remove();
    document.body.style.overflow = '';
}

/* --- Utilities --- */
function formatPrice(amount) {
    if (amount == null) return '\u20B90';
    return '\u20B9' + Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
}

function renderStars(rating) {
    const r = Math.round(rating || 0);
    let html = '<div class="stars">';
    for (let i = 1; i <= 5; i++) {
        html += i <= r ? '<span class="star">\u2605</span>' : '<span class="star star-empty">\u2606</span>';
    }
    html += '</div>';
    return html;
}

function escapeHtml(str) {
    if (!str) return '';
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function debounce(func, wait = 300) {
    let timeout;
    return function (...args) {
        clearTimeout(timeout);
        timeout = setTimeout(() => func.apply(this, args), wait);
    };
}

function getUrlParam(key) {
    return new URLSearchParams(window.location.search).get(key);
}

function setLoading(container, loading = true) {
    if (loading) {
        container.innerHTML = `<div class="loading-container"><div class="spinner"></div><p>Loading...</p></div>`;
    }
}

/* --- Router --- */
function initRouter() {
    const path = window.location.pathname;

    if (path === '/' || path === '/index.html') {
        if (typeof initHomePage === 'function') initHomePage();
    } else if (path.includes('/auth/login')) {
        if (typeof initLoginPage === 'function') initLoginPage();
    } else if (path.includes('/auth/register')) {
        if (typeof initRegisterPage === 'function') initRegisterPage();
    } else if (path.includes('/shop/products.html')) {
        if (typeof initProductsPage === 'function') initProductsPage();
    } else if (path.includes('/shop/product-detail.html')) {
        if (typeof initProductDetail === 'function') initProductDetail();
    } else if (path.includes('/cart/cart.html')) {
        if (typeof initCartPage === 'function') initCartPage();
    } else if (path.includes('/cart/checkout.html')) {
        if (typeof initCheckoutPage === 'function') initCheckoutPage();
    } else if (path.includes('/user/profile.html')) {
        if (typeof initProfilePage === 'function') initProfilePage();
    } else if (path.includes('/user/orders.html')) {
        if (typeof initOrdersPage === 'function') initOrdersPage();
    } else if (path.includes('/user/order-detail.html')) {
        if (typeof initOrderDetail === 'function') initOrderDetail();
    } else if (path.includes('/user/wishlist.html')) {
        if (typeof initWishlistPage === 'function') initWishlistPage();
    } else if (path.includes('/admin/dashboard.html')) {
        if (typeof initAdminDashboard === 'function') initAdminDashboard();
    } else if (path.includes('/admin/products.html')) {
        if (typeof initAdminProducts === 'function') initAdminProducts();
    } else if (path.includes('/admin/categories.html')) {
        if (typeof initAdminCategories === 'function') initAdminCategories();
    } else if (path.includes('/admin/orders.html')) {
        if (typeof initAdminOrders === 'function') initAdminOrders();
    } else if (path.includes('/admin/reviews.html')) {
        if (typeof initAdminReviews === 'function') initAdminReviews();
    } else if (path.includes('/superadmin/dashboard.html')) {
        if (typeof initSuperAdminDashboard === 'function') initSuperAdminDashboard();
    } else if (path.includes('/superadmin/admins.html')) {
        if (typeof initAdminManagement === 'function') initAdminManagement();
    } else if (path.includes('/superadmin/settings.html')) {
        if (typeof initSettings === 'function') initSettings();
    }
}

/* --- Scroll to Top --- */
function initScrollToTop() {
    const btn = document.getElementById('scroll-top-btn');
    if (!btn) return;

    window.addEventListener('scroll', () => {
        btn.classList.toggle('visible', window.scrollY > 400);
    });

    btn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

/* --- Lazy Images --- */
function initLazyImages() {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
                observer.unobserve(img);
            }
        });
    }, { rootMargin: '100px' });

    document.querySelectorAll('img[data-src]').forEach(img => observer.observe(img));
}

function observeNewImages(container) {
    if (!('IntersectionObserver' in window) || !container) return;
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const img = entry.target;
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                }
                observer.unobserve(img);
            }
        });
    }, { rootMargin: '100px' });
    container.querySelectorAll('img[data-src]').forEach(img => observer.observe(img));
}

/* --- Home Page Init --- */
async function initHomePage() {
    const featuredGrid = document.getElementById('featured-products');
    const categoryGrid = document.getElementById('featured-categories');

    if (featuredGrid) setLoading(featuredGrid);
    if (categoryGrid) setLoading(categoryGrid);

    try {
        const data = await API.get('/api/featured');

        if (categoryGrid && data.categories) {
            categoryGrid.innerHTML = data.categories.slice(0, 4).map(cat => `
                <a href="${BASE}/pages/shop/products.html?category=${encodeURIComponent(cat.slug || cat.name)}" class="category-card">
                    <img src="${cat.imageUrl || 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=400&h=300&fit=crop'}" alt="${escapeHtml(cat.name)}" loading="lazy">
                    <div class="category-card-overlay">
                        <h3>${escapeHtml(cat.name)}</h3>
                        <span>${cat.productCount || 0} Products</span>
                    </div>
                </a>`).join('');
        }

        if (featuredGrid && data.products) {
            featuredGrid.innerHTML = data.products.slice(0, 8).map(p => renderProductCard(p)).join('');
            observeNewImages(featuredGrid);
        }
    } catch (e) {
        if (featuredGrid) featuredGrid.innerHTML = '<div class="empty-state"><div class="empty-state-icon"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg></div><h3>Unable to load products</h3><p>Please try again later.</p></div>';
        if (categoryGrid) categoryGrid.innerHTML = '';
    }
}

/* --- Render Product Card (shared) --- */
function renderProductCard(product) {
    const discount = product.originalPrice && product.originalPrice > product.price
        ? Math.round((1 - product.price / product.originalPrice) * 100)
        : 0;

    return `
    <div class="product-card animate-slideUp">
        <div class="product-card-image">
            <img src="${product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop'}" alt="${escapeHtml(product.name)}" loading="lazy">
            ${product.category ? `<span class="product-card-category">${escapeHtml(product.category)}</span>` : ''}
            ${discount > 0 ? `<span class="product-card-badge">-${discount}%</span>` : ''}
            <div class="product-card-actions">
                <button class="btn btn-add-cart" onclick="addToCart(${product.id}, 1); event.stopPropagation();">Add to Cart</button>
                <button class="btn btn-wishlist" onclick="toggleWishlist(${product.id}, this); event.stopPropagation();" aria-label="Wishlist"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/></svg></button>
            </div>
        </div>
        <div class="product-card-body">
            <div class="product-card-rating">
                ${renderStars(product.rating)}
                <span class="rating-count">(${product.reviewCount || 0})</span>
            </div>
            <h3 class="product-card-title">
                <a href="${BASE}/pages/shop/product-detail.html?slug=${encodeURIComponent(product.slug || product.id)}">${escapeHtml(product.name)}</a>
            </h3>
            <div class="product-card-price">
                <span class="price-current">${formatPrice(product.price)}</span>
                ${product.originalPrice && product.originalPrice > product.price ? `<span class="price-original">${formatPrice(product.originalPrice)}</span>` : ''}
                ${discount > 0 ? `<span class="price-discount">${discount}% off</span>` : ''}
            </div>
        </div>
    </div>`;
}

/* --- Global Add to Cart --- */
async function addToCart(productId, quantity = 1) {
    try {
        const data = await API.post('/api/cart', { action: 'add', productId, quantity });
        updateCartBadge(data.totalItems || data.cartCount || 0);
        showToast('Product added to cart!', 'success');
    } catch (e) {
        if (e.message === 'Unauthorized') {
            showToast('Please sign in to add items to cart', 'warning');
            return;
        }
        showToast(e.message || 'Failed to add to cart', 'error');
    }
}

/* --- Global Toggle Wishlist --- */
async function toggleWishlist(productId, btn) {
    try {
        const isActive = btn && btn.classList.contains('active');
        await API.post('/api/wishlist', { productId, action: isActive ? 'remove' : 'add' });
        if (btn) btn.classList.toggle('active');
        showToast(isActive ? 'Removed from wishlist' : 'Added to wishlist', 'success');
    } catch (e) {
        if (e.message === 'Unauthorized') {
            showToast('Please sign in to use wishlist', 'warning');
            return;
        }
        showToast(e.message || 'Failed to update wishlist', 'error');
    }
}

function getCurrentUser() {
    return currentUser;
}

