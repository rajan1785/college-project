/* ============================================
   ShopZone - Shop / Product Pages
   ============================================ */

let currentPage = 1;
let currentSort = 'newest';
let currentCategory = '';
let currentSearch = '';

/* --- Products Page --- */
async function initProductsPage() {
    currentPage = parseInt(getUrlParam('page')) || 1;
    currentSort = getUrlParam('sort') || 'newest';
    currentCategory = getUrlParam('category') || '';
    currentSearch = getUrlParam('search') || '';

    // Set search input value
    const searchInput = document.getElementById('shop-search');
    if (searchInput && currentSearch) searchInput.value = currentSearch;

    // Set sort dropdown
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) sortSelect.value = currentSort;

    // Setup events
    setupFilters();

    // Load categories for sidebar
    loadCategoryFilters();

    // Load products
    await loadProducts(currentPage, currentSort, currentCategory, currentSearch);
}

async function loadCategoryFilters() {
    const filterList = document.getElementById('category-filter-list');
    if (!filterList) return;

    try {
        const categories = await API.get('/api/categories');
        filterList.innerHTML = `
            <div class="filter-item ${!currentCategory ? 'active' : ''}" onclick="filterByCategory('')">
                <span>All Categories</span>
            </div>
            ${(categories || []).map(cat => `
                <div class="filter-item ${currentCategory === (cat.slug || cat.name) ? 'active' : ''}" onclick="filterByCategory('${escapeHtml(cat.slug || cat.name)}')">
                    <span>${escapeHtml(cat.name)}</span>
                    <span style="margin-left:auto;font-size:12px;color:var(--dark-400);">${cat.productCount || ''}</span>
                </div>
            `).join('')}`;
    } catch (e) {
        // Silent fail
    }
}

async function loadProducts(page, sort, category, search) {
    const grid = document.getElementById('product-grid');
    const countEl = document.getElementById('result-count');
    const paginationEl = document.getElementById('pagination');

    if (grid) setLoading(grid);

    const params = new URLSearchParams();
    params.set('page', page);
    params.set('size', '12');
    if (sort) params.set('sort', sort);
    if (category) params.set('category', category);
    if (search) params.set('search', search);

    try {
        const data = await API.get(`/api/products?${params.toString()}`);
        const products = data.content || data.products || data || [];
        const totalPages = data.totalPages || 1;
        const totalElements = data.totalElements || products.length;

        if (countEl) {
            countEl.textContent = `${totalElements} product${totalElements !== 1 ? 's' : ''} found`;
        }

        if (grid) {
            if (!products.length) {
                grid.innerHTML = `
                    <div class="empty-state" style="grid-column:1/-1;">
                        <div class="empty-state-icon">&#128270;</div>
                        <h3>No products found</h3>
                        <p>Try adjusting your filters or search term.</p>
                        <button class="btn btn-primary" onclick="clearFilters()">Clear Filters</button>
                    </div>`;
            } else {
                renderProductGrid(grid, products);
            }
        }

        if (paginationEl) {
            renderPagination(paginationEl, page, totalPages);
        }
    } catch (e) {
        if (grid) grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><h3>Failed to load products</h3><p>${escapeHtml(e.message)}</p></div>`;
    }
}

function renderProductGrid(container, products) {
    container.innerHTML = products.map(p => renderProductCard(p)).join('');
    observeNewImages(container);
}

function renderPagination(container, current, total) {
    if (total <= 1) {
        container.innerHTML = '';
        return;
    }

    let html = '';
    html += `<button class="pagination-btn" ${current <= 1 ? 'disabled' : ''} onclick="goToPage(${current - 1})">&#8249;</button>`;

    const range = 2;
    for (let i = 1; i <= total; i++) {
        if (i === 1 || i === total || (i >= current - range && i <= current + range)) {
            html += `<button class="pagination-btn ${i === current ? 'active' : ''}" onclick="goToPage(${i})">${i}</button>`;
        } else if (i === current - range - 1 || i === current + range + 1) {
            html += `<span class="pagination-ellipsis">...</span>`;
        }
    }

    html += `<button class="pagination-btn" ${current >= total ? 'disabled' : ''} onclick="goToPage(${current + 1})">&#8250;</button>`;
    container.innerHTML = html;
}

function goToPage(page) {
    currentPage = page;
    updateUrl();
    loadProducts(currentPage, currentSort, currentCategory, currentSearch);
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function setupFilters() {
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) {
        sortSelect.addEventListener('change', () => {
            currentSort = sortSelect.value;
            currentPage = 1;
            updateUrl();
            loadProducts(currentPage, currentSort, currentCategory, currentSearch);
        });
    }

    const searchInput = document.getElementById('shop-search');
    const searchBtn = document.getElementById('shop-search-btn');
    if (searchInput) {
        searchInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                currentSearch = searchInput.value.trim();
                currentPage = 1;
                updateUrl();
                loadProducts(currentPage, currentSort, currentCategory, currentSearch);
            }
        });
    }
    if (searchBtn) {
        searchBtn.addEventListener('click', () => {
            if (searchInput) {
                currentSearch = searchInput.value.trim();
                currentPage = 1;
                updateUrl();
                loadProducts(currentPage, currentSort, currentCategory, currentSearch);
            }
        });
    }

    // Mobile filter toggle
    const filterBtn = document.getElementById('mobile-filter-btn');
    const sidebar = document.querySelector('.shop-sidebar');
    const overlay = document.getElementById('filter-drawer-overlay');
    if (filterBtn && sidebar) {
        filterBtn.addEventListener('click', () => {
            sidebar.classList.add('mobile-open');
            if (overlay) overlay.classList.add('active');
        });
    }
    if (overlay) {
        overlay.addEventListener('click', () => {
            if (sidebar) sidebar.classList.remove('mobile-open');
            overlay.classList.remove('active');
        });
    }
}

function filterByCategory(category) {
    currentCategory = category;
    currentPage = 1;
    updateUrl();
    loadProducts(currentPage, currentSort, currentCategory, currentSearch);

    // Close mobile filter if open
    const sidebar = document.querySelector('.shop-sidebar');
    const overlay = document.getElementById('filter-drawer-overlay');
    if (sidebar) sidebar.classList.remove('mobile-open');
    if (overlay) overlay.classList.remove('active');

    // Update active state
    document.querySelectorAll('.filter-item').forEach(item => item.classList.remove('active'));
    event.target.closest('.filter-item')?.classList.add('active');
}

function clearFilters() {
    currentCategory = '';
    currentSearch = '';
    currentSort = 'newest';
    currentPage = 1;
    const searchInput = document.getElementById('shop-search');
    if (searchInput) searchInput.value = '';
    const sortSelect = document.getElementById('sort-select');
    if (sortSelect) sortSelect.value = 'newest';
    updateUrl();
    loadProducts(currentPage, currentSort, currentCategory, currentSearch);
    loadCategoryFilters();
}

function updateUrl() {
    const params = new URLSearchParams();
    if (currentPage > 1) params.set('page', currentPage);
    if (currentSort && currentSort !== 'newest') params.set('sort', currentSort);
    if (currentCategory) params.set('category', currentCategory);
    if (currentSearch) params.set('search', currentSearch);
    const qs = params.toString();
    window.history.replaceState({}, '', window.location.pathname + (qs ? '?' + qs : ''));
}

/* --- Product Detail --- */
async function initProductDetail() {
    const slug = getUrlParam('slug');
    const container = document.getElementById('product-detail-content');
    if (!container || !slug) return;
    setLoading(container);

    try {
        const product = await API.get(`/api/products/${encodeURIComponent(slug)}`);
        renderProductDetail(container, product);
    } catch (e) {
        container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">&#128533;</div><h3>Product not found</h3><p>The product you're looking for doesn't exist or has been removed.</p><a href="${BASE}/pages/shop/products.html" class="btn btn-primary">Browse Products</a></div>`;
    }
}

function renderProductDetail(container, product) {
    const discount = product.originalPrice && product.originalPrice > product.price
        ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;
    const inStock = product.stock > 0;
    const reviews = product.reviews || [];

    container.innerHTML = `
        <nav class="breadcrumb">
            <a href="${BASE}/">Home</a> <span class="breadcrumb-separator">/</span>
            <a href="${BASE}/pages/shop/products.html">Shop</a> <span class="breadcrumb-separator">/</span>
            ${product.category ? `<a href="${BASE}/pages/shop/products.html?category=${encodeURIComponent(product.categorySlug || product.category)}">${escapeHtml(product.category)}</a> <span class="breadcrumb-separator">/</span>` : ''}
            <span class="breadcrumb-current">${escapeHtml(product.name)}</span>
        </nav>

        <div class="product-detail">
            <div class="product-detail-image">
                <img src="${product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&h=600&fit=crop'}" alt="${escapeHtml(product.name)}">
            </div>
            <div class="product-detail-info">
                ${product.category ? `<span class="badge badge-primary" style="margin-bottom:12px;">${escapeHtml(product.category)}</span>` : ''}
                <h1>${escapeHtml(product.name)}</h1>
                <div class="product-card-rating" style="margin-bottom:16px;">
                    ${renderStars(product.rating)}
                    <span class="rating-count">(${product.reviewCount || reviews.length} reviews)</span>
                </div>
                <div class="product-detail-price">
                    <span class="price-current">${formatPrice(product.price)}</span>
                    ${product.originalPrice && product.originalPrice > product.price ? `<span class="price-original">${formatPrice(product.originalPrice)}</span>` : ''}
                    ${discount > 0 ? `<span class="badge badge-success">${discount}% OFF</span>` : ''}
                </div>
                <p class="product-detail-description">${escapeHtml(product.description || 'No description available.')}</p>
                <div class="product-detail-meta">
                    <span class="stock-badge ${inStock ? 'in-stock' : 'out-of-stock'}">
                        ${inStock ? '&#10003; In Stock' + (product.stock < 10 ? ' (' + product.stock + ' left)' : '') : '&#10007; Out of Stock'}
                    </span>
                </div>
                ${inStock ? `
                <div style="display:flex; align-items:center; gap:16px; margin-top:16px;">
                    <label style="font-size:14px; font-weight:500;">Quantity:</label>
                    <div class="quantity-selector">
                        <button onclick="changeDetailQty(-1)">-</button>
                        <input type="number" id="detail-qty" value="1" min="1" max="${product.stock}" readonly>
                        <button onclick="changeDetailQty(1)">+</button>
                    </div>
                </div>
                <div class="product-detail-actions">
                    <button class="btn btn-primary btn-lg" onclick="addToCart(${product.id}, parseInt(document.getElementById('detail-qty').value))">
                        &#128722; Add to Cart
                    </button>
                    <button class="btn btn-outline btn-lg" onclick="toggleWishlist(${product.id}, this)">
                        &hearts; Wishlist
                    </button>
                </div>` : `
                <div class="product-detail-actions">
                    <button class="btn btn-primary btn-lg" disabled>Out of Stock</button>
                </div>`}
            </div>
        </div>

        <div class="tabs" id="product-tabs">
            <button class="tab-btn active" data-tab="description">Description</button>
            <button class="tab-btn" data-tab="reviews">Reviews (${product.reviewCount || reviews.length})</button>
        </div>

        <div class="tab-content">
            <div class="tab-pane active" id="tab-description">
                <div style="line-height:1.8; color:var(--dark-600);">
                    ${product.fullDescription || product.description || '<p>No detailed description available for this product.</p>'}
                </div>
            </div>
            <div class="tab-pane" id="tab-reviews">
                <div id="reviews-container">
                    ${reviews.length ? reviews.map(r => `
                        <div class="review-card">
                            <div class="review-header">
                                <div class="review-avatar">${(r.userName || 'U').charAt(0).toUpperCase()}</div>
                                <div>
                                    <div class="review-author">${escapeHtml(r.userName || 'Anonymous')}</div>
                                    <div style="display:flex; align-items:center; gap:8px;">
                                        ${renderStars(r.rating)}
                                        <span class="review-date">${r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN') : ''}</span>
                                    </div>
                                </div>
                            </div>
                            <p class="review-text">${escapeHtml(r.comment)}</p>
                        </div>
                    `).join('') : '<div class="empty-state"><p>No reviews yet. Be the first to review!</p></div>'}
                </div>
                <div id="review-form-section" style="margin-top:24px; padding-top:24px; border-top:1px solid var(--dark-200);">
                    <h4 style="margin-bottom:16px;">Write a Review</h4>
                    <form id="review-form" onsubmit="submitReview(${product.id}, event)">
                        <div class="form-group">
                            <label class="form-label">Rating *</label>
                            <div class="star-rating-input" id="star-rating-input">
                                <span class="star" data-value="5">&#9733;</span>
                                <span class="star" data-value="4">&#9733;</span>
                                <span class="star" data-value="3">&#9733;</span>
                                <span class="star" data-value="2">&#9733;</span>
                                <span class="star" data-value="1">&#9733;</span>
                            </div>
                            <input type="hidden" id="review-rating" value="0">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="review-comment">Your Review *</label>
                            <textarea id="review-comment" class="form-control" rows="4" placeholder="Share your experience with this product..." required></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary">Submit Review</button>
                    </form>
                </div>
            </div>
        </div>

        <section class="section" id="related-products-section" style="display:none;">
            <div class="section-header-line">
                <h2>Related Products</h2>
                <a href="${BASE}/pages/shop/products.html${product.category ? '?category=' + encodeURIComponent(product.categorySlug || product.category) : ''}" class="btn btn-outline btn-sm">View All</a>
            </div>
            <div class="product-grid" id="related-products"></div>
        </section>`;

    // Tab switching
    container.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            container.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            container.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            const pane = document.getElementById(`tab-${btn.dataset.tab}`);
            if (pane) pane.classList.add('active');
        });
    });

    // Star rating input
    const starsContainer = document.getElementById('star-rating-input');
    const ratingInput = document.getElementById('review-rating');
    if (starsContainer) {
        starsContainer.querySelectorAll('.star').forEach(star => {
            star.addEventListener('click', () => {
                const val = star.dataset.value;
                ratingInput.value = val;
                starsContainer.querySelectorAll('.star').forEach(s => {
                    s.classList.toggle('active', parseInt(s.dataset.value) <= parseInt(val));
                });
            });
        });
    }

    // Load related products
    loadRelatedProducts(product.category || product.categorySlug, product.id);
}

function changeDetailQty(delta) {
    const input = document.getElementById('detail-qty');
    if (!input) return;
    const newVal = parseInt(input.value) + delta;
    if (newVal >= 1 && newVal <= parseInt(input.max)) {
        input.value = newVal;
    }
}

async function submitReview(productId, event) {
    event.preventDefault();
    const rating = parseInt(document.getElementById('review-rating').value);
    const comment = document.getElementById('review-comment').value.trim();

    if (!rating || rating < 1) {
        showToast('Please select a rating', 'warning');
        return;
    }
    if (!comment) {
        showToast('Please write a review', 'warning');
        return;
    }

    try {
        await API.post('/api/reviews', { productId, rating, comment });
        showToast('Review submitted successfully!', 'success');
        // Reload product detail
        initProductDetail();
    } catch (e) {
        showToast(e.message || 'Failed to submit review', 'error');
    }
}

async function loadRelatedProducts(category, excludeId) {
    if (!category) return;
    try {
        const params = new URLSearchParams({ category, size: '4' });
        const data = await API.get(`/api/products?${params}`);
        const products = (data.content || data.products || data || []).filter(p => p.id !== excludeId).slice(0, 4);
        if (products.length) {
            const section = document.getElementById('related-products-section');
            const grid = document.getElementById('related-products');
            if (section && grid) {
                section.style.display = 'block';
                grid.innerHTML = products.map(p => renderProductCard(p)).join('');
                observeNewImages(grid);
            }
        }
    } catch (e) { /* silent */ }
}
