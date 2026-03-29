/* ============================================
   ShopZone - Admin Panel
   ============================================ */

/* --- Sidebar toggle for mobile --- */
function toggleAdminSidebar() {
    const sidebar = document.querySelector('.admin-sidebar');
    const overlay = document.querySelector('.admin-sidebar-overlay');
    if (sidebar) sidebar.classList.toggle('active');
    if (overlay) overlay.classList.toggle('active');
}

function closeAdminSidebar() {
    const sidebar = document.querySelector('.admin-sidebar');
    const overlay = document.querySelector('.admin-sidebar-overlay');
    if (sidebar) sidebar.classList.remove('active');
    if (overlay) overlay.classList.remove('active');
}

/* --- Dashboard --- */
async function initAdminDashboard() {
    highlightSidebarLink();
    const container = document.getElementById('admin-dashboard-content');
    if (!container) return;
    setLoading(container);

    try {
        const data = await API.get('/api/admin/dashboard');
        renderAdminDashboard(container, data);
    } catch (e) {
        container.innerHTML = `<div class="empty-state"><h3>Unable to load dashboard</h3><p>${escapeHtml(e.message)}</p></div>`;
    }
}

function renderAdminDashboard(container, data) {
    const stats = data.stats || data;
    const recentOrders = data.recentOrders || [];
    const topProducts = data.topProducts || [];

    container.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-info">
                    <h3>Total Products</h3>
                    <div class="stat-value">${stats.totalProducts || 0}</div>
                    <span class="stat-change positive">Active catalog</span>
                </div>
                <div class="stat-icon blue">&#128230;</div>
            </div>
            <div class="stat-card">
                <div class="stat-info">
                    <h3>Total Orders</h3>
                    <div class="stat-value">${stats.totalOrders || 0}</div>
                    <span class="stat-change positive">${stats.pendingOrders || 0} pending</span>
                </div>
                <div class="stat-icon green">&#128203;</div>
            </div>
            <div class="stat-card">
                <div class="stat-info">
                    <h3>Revenue</h3>
                    <div class="stat-value">${formatPrice(stats.totalRevenue || stats.revenue || 0)}</div>
                    <span class="stat-change positive">Total earnings</span>
                </div>
                <div class="stat-icon amber">&#8377;</div>
            </div>
            <div class="stat-card">
                <div class="stat-info">
                    <h3>Total Users</h3>
                    <div class="stat-value">${stats.totalUsers || 0}</div>
                    <span class="stat-change positive">Registered users</span>
                </div>
                <div class="stat-icon red">&#128101;</div>
            </div>
        </div>

        <div class="dashboard-grid">
            <div class="admin-card">
                <div class="admin-card-header">
                    <h3>Recent Orders</h3>
                    <a href="${BASE}/pages/admin/orders.html" class="btn btn-ghost btn-sm">View All</a>
                </div>
                <div class="admin-card-body no-padding">
                    <div class="table-container" style="border:none;">
                        <table class="admin-table">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Customer</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${recentOrders.length ? recentOrders.slice(0, 5).map(o => {
                                    const sc = {'PENDING':'warning','PROCESSING':'info','SHIPPED':'primary','DELIVERED':'success','CANCELLED':'danger','CONFIRMED':'info'};
                                    return `<tr>
                                        <td><strong>#${o.id || o.orderNumber}</strong></td>
                                        <td>${escapeHtml(o.customerName || o.userName || 'N/A')}</td>
                                        <td>${formatPrice(o.totalAmount || o.total)}</td>
                                        <td><span class="badge badge-${sc[o.status] || 'secondary'}">${o.status}</span></td>
                                        <td>${o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN', {day:'numeric',month:'short'}) : 'N/A'}</td>
                                    </tr>`;
                                }).join('') : '<tr><td colspan="5" style="text-align:center; padding:24px; color:var(--dark-400);">No recent orders</td></tr>'}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <div class="admin-card">
                <div class="admin-card-header">
                    <h3>Top Products</h3>
                    <a href="${BASE}/pages/admin/products.html" class="btn btn-ghost btn-sm">View All</a>
                </div>
                <div class="admin-card-body">
                    ${topProducts.length ? topProducts.slice(0, 5).map((p, i) => `
                        <div class="top-product-item">
                            <div class="top-product-rank">${i + 1}</div>
                            <div class="top-product-info">
                                <div class="top-product-name">${escapeHtml(p.name)}</div>
                                <div class="top-product-sales">${p.salesCount || 0} sold</div>
                            </div>
                            <div class="top-product-revenue">${formatPrice(p.revenue || p.totalRevenue || 0)}</div>
                        </div>
                    `).join('') : '<p style="text-align:center; color:var(--dark-400);">No data available</p>'}
                </div>
            </div>
        </div>`;
}

/* --- Admin Products --- */
async function initAdminProducts() {
    highlightSidebarLink();
    const container = document.getElementById('admin-products-content');
    if (!container) return;

    loadAdminProducts();

    const searchInput = document.getElementById('admin-product-search');
    if (searchInput) {
        searchInput.addEventListener('input', debounce(() => loadAdminProducts(1, searchInput.value), 400));
    }
}

async function loadAdminProducts(page = 1, search = '') {
    const tbody = document.getElementById('products-tbody');
    const paginationEl = document.getElementById('admin-products-pagination');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; padding:40px;"><div class="spinner" style="margin:0 auto;"></div></td></tr>';

    try {
        const params = new URLSearchParams({ page, size: 10 });
        if (search) params.set('search', search);
        const data = await API.get(`/api/admin/products?${params}`);
        const products = data.content || data.products || data || [];

        tbody.innerHTML = products.length ? products.map(p => `
            <tr>
                <td>${p.id}</td>
                <td>
                    <div class="table-product">
                        <div class="table-product-img"><img src="${p.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=60&h=60&fit=crop'}" alt=""></div>
                        <span class="table-product-name">${escapeHtml(p.name)}</span>
                    </div>
                </td>
                <td>${formatPrice(p.price)}</td>
                <td>${p.salePrice ? formatPrice(p.salePrice) : '-'}</td>
                <td>${p.stock}</td>
                <td>${escapeHtml(p.category || 'N/A')}</td>
                <td>
                    <label class="status-toggle">
                        <input type="checkbox" ${p.active !== false ? 'checked' : ''} onchange="toggleProductStatus(${p.id}, this.checked)">
                        <span class="toggle-slider"></span>
                    </label>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-ghost btn-sm" onclick="editProduct(${p.id})">Edit</button>
                        <button class="btn btn-ghost btn-sm text-danger" onclick="deleteProduct(${p.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('') : '<tr><td colspan="8" style="text-align:center; padding:40px; color:var(--dark-400);">No products found</td></tr>';

        if (paginationEl) {
            renderPagination(paginationEl, page, data.totalPages || 1);
        }
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="8" style="text-align:center; padding:40px; color:var(--danger);">${escapeHtml(e.message)}</td></tr>`;
    }
}

function showAddProductModal() {
    showModal('Add Product', `
        <form id="product-modal-form">
            <div class="form-group">
                <label class="form-label">Product Name *</label>
                <input type="text" class="form-control" id="pm-name" required>
            </div>
            <div class="form-group">
                <label class="form-label">Description</label>
                <textarea class="form-control" id="pm-description" rows="3"></textarea>
            </div>
            <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px;">
                <div class="form-group">
                    <label class="form-label">Price (&#8377;) *</label>
                    <input type="number" class="form-control" id="pm-price" required min="0" step="0.01">
                </div>
                <div class="form-group">
                    <label class="form-label">Sale Price (&#8377;)</label>
                    <input type="number" class="form-control" id="pm-sale-price" min="0" step="0.01">
                </div>
                <div class="form-group">
                    <label class="form-label">Stock *</label>
                    <input type="number" class="form-control" id="pm-stock" required min="0">
                </div>
                <div class="form-group">
                    <label class="form-label">Category</label>
                    <select class="form-control" id="pm-category"><option value="">Select...</option></select>
                </div>
            </div>
            <div class="form-group">
                <label class="form-label">Image URL</label>
                <input type="url" class="form-control" id="pm-image" placeholder="https://...">
            </div>
            <div class="form-check">
                <input type="checkbox" id="pm-featured">
                <label for="pm-featured">Featured Product</label>
            </div>
        </form>`,
        `<button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
         <button class="btn btn-primary" onclick="saveProduct()">Save Product</button>`);

    loadCategoryOptions('pm-category');
}

async function saveProduct(id = null) {
    const payload = {
        name: document.getElementById('pm-name').value.trim(),
        description: document.getElementById('pm-description').value.trim(),
        price: parseFloat(document.getElementById('pm-price').value),
        salePrice: parseFloat(document.getElementById('pm-sale-price').value) || null,
        stock: parseInt(document.getElementById('pm-stock').value),
        categoryId: document.getElementById('pm-category').value || null,
        imageUrl: document.getElementById('pm-image').value.trim() || null,
        featured: document.getElementById('pm-featured').checked,
    };

    if (!payload.name || isNaN(payload.price)) {
        showToast('Please fill required fields', 'warning');
        return;
    }

    try {
        if (id) {
            await API.put(`/api/admin/products/${id}`, payload);
            showToast('Product updated', 'success');
        } else {
            await API.post('/api/admin/products', payload);
            showToast('Product created', 'success');
        }
        closeModal();
        loadAdminProducts();
    } catch (e) {
        showToast(e.message || 'Failed to save product', 'error');
    }
}

async function editProduct(id) {
    try {
        const p = await API.get(`/api/admin/products/${id}`);
        showAddProductModal();
        document.getElementById('pm-name').value = p.name || '';
        document.getElementById('pm-description').value = p.description || '';
        document.getElementById('pm-price').value = p.price || '';
        document.getElementById('pm-sale-price').value = p.salePrice || '';
        document.getElementById('pm-stock').value = p.stock || 0;
        document.getElementById('pm-image').value = p.imageUrl || '';
        document.getElementById('pm-featured').checked = p.featured || false;

        // Update modal title and save button
        document.querySelector('#global-modal .modal-header h3').textContent = 'Edit Product';
        const saveBtn = document.querySelector('#global-modal .modal-footer .btn-primary');
        if (saveBtn) saveBtn.setAttribute('onclick', `saveProduct(${id})`);

        setTimeout(() => {
            if (p.categoryId) document.getElementById('pm-category').value = p.categoryId;
        }, 500);
    } catch (e) {
        showToast(e.message || 'Failed to load product', 'error');
    }
}

async function toggleProductStatus(id, active) {
    try {
        await API.put(`/api/admin/products/${id}`, { active });
    } catch (e) {
        showToast(e.message || 'Failed to update status', 'error');
        loadAdminProducts();
    }
}

async function deleteProduct(id) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
        await API.delete(`/api/admin/products/${id}`);
        showToast('Product deleted', 'success');
        loadAdminProducts();
    } catch (e) {
        showToast(e.message || 'Failed to delete product', 'error');
    }
}

/* --- Admin Categories --- */
async function initAdminCategories() {
    highlightSidebarLink();
    loadAdminCategories();
}

async function loadAdminCategories() {
    const tbody = document.getElementById('categories-tbody');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; padding:40px;"><div class="spinner" style="margin:0 auto;"></div></td></tr>';

    try {
        const data = await API.get('/api/admin/categories');
        const categories = data.content || data.categories || data || [];

        tbody.innerHTML = categories.length ? categories.map(c => `
            <tr>
                <td>${c.id}</td>
                <td><strong>${escapeHtml(c.name)}</strong></td>
                <td style="color:var(--dark-400);">${escapeHtml(c.slug || 'N/A')}</td>
                <td>${c.productCount || 0}</td>
                <td>
                    <label class="status-toggle">
                        <input type="checkbox" ${c.active !== false ? 'checked' : ''} onchange="toggleCategoryStatus(${c.id}, this.checked)">
                        <span class="toggle-slider"></span>
                    </label>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-ghost btn-sm" onclick="editCategory(${c.id})">Edit</button>
                        <button class="btn btn-ghost btn-sm text-danger" onclick="deleteCategory(${c.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('') : '<tr><td colspan="6" style="text-align:center; padding:40px; color:var(--dark-400);">No categories found</td></tr>';
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:var(--danger);">${escapeHtml(e.message)}</td></tr>`;
    }
}

function showAddCategoryModal() {
    showModal('Add Category', `
        <form id="category-modal-form">
            <div class="form-group">
                <label class="form-label">Category Name *</label>
                <input type="text" class="form-control" id="cm-name" required>
            </div>
            <div class="form-group">
                <label class="form-label">Description</label>
                <textarea class="form-control" id="cm-description" rows="3"></textarea>
            </div>
            <div class="form-group">
                <label class="form-label">Image URL</label>
                <input type="url" class="form-control" id="cm-image" placeholder="https://...">
            </div>
        </form>`,
        `<button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
         <button class="btn btn-primary" onclick="saveCategory()">Save Category</button>`);
}

async function saveCategory(id = null) {
    const payload = {
        name: document.getElementById('cm-name').value.trim(),
        description: document.getElementById('cm-description').value.trim(),
        imageUrl: document.getElementById('cm-image').value.trim() || null,
    };
    if (!payload.name) { showToast('Name is required', 'warning'); return; }

    try {
        if (id) {
            await API.put(`/api/admin/categories/${id}`, payload);
            showToast('Category updated', 'success');
        } else {
            await API.post('/api/admin/categories', payload);
            showToast('Category created', 'success');
        }
        closeModal();
        loadAdminCategories();
    } catch (e) {
        showToast(e.message || 'Failed to save category', 'error');
    }
}

async function editCategory(id) {
    try {
        const c = await API.get(`/api/admin/categories/${id}`);
        showAddCategoryModal();
        document.getElementById('cm-name').value = c.name || '';
        document.getElementById('cm-description').value = c.description || '';
        document.getElementById('cm-image').value = c.imageUrl || '';
        document.querySelector('#global-modal .modal-header h3').textContent = 'Edit Category';
        const saveBtn = document.querySelector('#global-modal .modal-footer .btn-primary');
        if (saveBtn) saveBtn.setAttribute('onclick', `saveCategory(${id})`);
    } catch (e) {
        showToast(e.message || 'Failed to load category', 'error');
    }
}

async function toggleCategoryStatus(id, active) {
    try {
        await API.put(`/api/admin/categories/${id}`, { active });
    } catch (e) {
        showToast(e.message, 'error');
        loadAdminCategories();
    }
}

async function deleteCategory(id) {
    if (!confirm('Delete this category?')) return;
    try {
        await API.delete(`/api/admin/categories/${id}`);
        showToast('Category deleted', 'success');
        loadAdminCategories();
    } catch (e) {
        showToast(e.message || 'Failed to delete', 'error');
    }
}

/* --- Admin Orders --- */
async function initAdminOrders() {
    highlightSidebarLink();
    loadAdminOrders();

    const statusFilter = document.getElementById('order-status-filter');
    if (statusFilter) {
        statusFilter.addEventListener('change', () => loadAdminOrders(1, statusFilter.value));
    }
}

async function loadAdminOrders(page = 1, status = '') {
    const tbody = document.getElementById('orders-tbody');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; padding:40px;"><div class="spinner" style="margin:0 auto;"></div></td></tr>';

    try {
        const params = new URLSearchParams({ page, size: 10 });
        if (status) params.set('status', status);
        const data = await API.get(`/api/admin/orders?${params}`);
        const orders = data.content || data.orders || data || [];

        tbody.innerHTML = orders.length ? orders.map(o => {
            const sc = {'PENDING':'warning','PROCESSING':'info','SHIPPED':'primary','DELIVERED':'success','CANCELLED':'danger','CONFIRMED':'info'};
            return `
            <tr onclick="showAdminOrderDetail(${o.id})" style="cursor:pointer;">
                <td><strong>#${o.id || o.orderNumber}</strong></td>
                <td>${escapeHtml(o.customerName || o.userName || 'N/A')}</td>
                <td>${o.createdAt ? new Date(o.createdAt).toLocaleDateString('en-IN') : 'N/A'}</td>
                <td><strong>${formatPrice(o.totalAmount || o.total)}</strong></td>
                <td><span class="badge badge-${sc[o.status] || 'secondary'}">${o.status}</span></td>
                <td>${o.paymentMethod || 'N/A'}</td>
                <td>
                    <select class="form-control" style="padding:4px 8px; font-size:12px; min-width:120px;" onchange="updateOrderStatus(${o.id}, this.value); event.stopPropagation();">
                        ${['PENDING','CONFIRMED','PROCESSING','SHIPPED','DELIVERED','CANCELLED'].map(s => `<option value="${s}" ${o.status === s ? 'selected' : ''}>${s}</option>`).join('')}
                    </select>
                </td>
            </tr>`;
        }).join('') : '<tr><td colspan="7" style="text-align:center; padding:40px; color:var(--dark-400);">No orders found</td></tr>';
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align:center; color:var(--danger);">${escapeHtml(e.message)}</td></tr>`;
    }
}

async function updateOrderStatus(id, status) {
    try {
        await API.put(`/api/admin/orders/${id}`, { status });
        showToast(`Order #${id} updated to ${status}`, 'success');
    } catch (e) {
        showToast(e.message || 'Failed to update', 'error');
        loadAdminOrders();
    }
}

async function showAdminOrderDetail(id) {
    try {
        const order = await API.get(`/api/admin/orders/${id}`);
        const items = order.items || order.orderItems || [];
        showModal(`Order #${order.id || order.orderNumber}`, `
            <div class="order-detail-grid" style="grid-template-columns:1fr 1fr; gap:16px;">
                <div class="order-info-card">
                    <h4>Customer</h4>
                    <div class="order-info-row"><label>Name</label><span>${escapeHtml(order.customerName || order.userName || 'N/A')}</span></div>
                    <div class="order-info-row"><label>Email</label><span>${escapeHtml(order.customerEmail || order.userEmail || 'N/A')}</span></div>
                </div>
                <div class="order-info-card">
                    <h4>Shipping</h4>
                    <div class="order-info-row"><label>Address</label><span>${escapeHtml(order.shippingAddress || 'N/A')}</span></div>
                    <div class="order-info-row"><label>City</label><span>${escapeHtml(order.shippingCity || '')}, ${escapeHtml(order.shippingState || '')}</span></div>
                    <div class="order-info-row"><label>PIN</label><span>${escapeHtml(order.shippingZip || '')}</span></div>
                </div>
            </div>
            <h4 style="margin:16px 0 8px; font-size:14px;">Items</h4>
            ${items.map(item => `
                <div style="display:flex; align-items:center; gap:12px; padding:8px 0; border-bottom:1px solid var(--dark-200);">
                    <div style="flex:1; font-size:14px;">${escapeHtml(item.name || item.productName)} x ${item.quantity}</div>
                    <div style="font-weight:600;">${formatPrice(item.price * item.quantity)}</div>
                </div>
            `).join('')}
            <div style="text-align:right; margin-top:12px; font-size:18px; font-weight:700;">Total: ${formatPrice(order.totalAmount || order.total)}</div>
            ${order.notes ? `<div style="margin-top:12px; padding:12px; background:var(--dark-100); border-radius:8px; font-size:13px;"><strong>Notes:</strong> ${escapeHtml(order.notes)}</div>` : ''}`);
    } catch (e) {
        showToast(e.message || 'Failed to load order', 'error');
    }
}

/* --- Admin Reviews --- */
async function initAdminReviews() {
    highlightSidebarLink();
    loadAdminReviews();
}

async function loadAdminReviews() {
    const container = document.getElementById('admin-reviews-content');
    if (!container) return;
    setLoading(container);

    try {
        const data = await API.get('/api/admin/reviews');
        const reviews = data.content || data.reviews || data || [];

        if (!reviews.length) {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">&#11088;</div><h3>No reviews to moderate</h3><p>All reviews have been processed.</p></div>';
            return;
        }

        container.innerHTML = reviews.map(r => `
            <div class="admin-review-card" id="review-${r.id}">
                <div class="admin-review-header">
                    <div>
                        <div class="admin-review-product">${escapeHtml(r.productName || 'Product')}</div>
                        <div class="admin-review-user">by ${escapeHtml(r.userName || 'Anonymous')} &middot; ${r.createdAt ? new Date(r.createdAt).toLocaleDateString('en-IN') : ''}</div>
                    </div>
                    <div>${renderStars(r.rating)}</div>
                </div>
                <div class="admin-review-body">${escapeHtml(r.comment)}</div>
                <div class="admin-review-footer">
                    <span class="badge badge-${r.status === 'APPROVED' ? 'success' : r.status === 'REJECTED' ? 'danger' : 'warning'}">${r.status || 'PENDING'}</span>
                    <div class="admin-review-actions">
                        <button class="btn btn-sm" style="color:var(--success);" onclick="moderateReview(${r.id}, 'APPROVED')">&#10003; Approve</button>
                        <button class="btn btn-sm" style="color:var(--danger);" onclick="moderateReview(${r.id}, 'REJECTED')">&#10007; Reject</button>
                        <button class="btn btn-sm text-danger" onclick="deleteReview(${r.id})">Delete</button>
                    </div>
                </div>
            </div>
        `).join('');
    } catch (e) {
        container.innerHTML = `<div class="empty-state"><h3>Failed to load reviews</h3><p>${escapeHtml(e.message)}</p></div>`;
    }
}

async function moderateReview(id, status) {
    try {
        await API.put(`/api/admin/reviews/${id}`, { status });
        showToast(`Review ${status.toLowerCase()}`, 'success');
        loadAdminReviews();
    } catch (e) {
        showToast(e.message || 'Failed to update review', 'error');
    }
}

async function deleteReview(id) {
    if (!confirm('Delete this review?')) return;
    try {
        await API.delete(`/api/admin/reviews/${id}`);
        showToast('Review deleted', 'success');
        loadAdminReviews();
    } catch (e) {
        showToast(e.message || 'Failed to delete', 'error');
    }
}

/* --- Super Admin Dashboard --- */
async function initSuperAdminDashboard() {
    highlightSidebarLink();
    const container = document.getElementById('admin-dashboard-content');
    if (!container) return;
    setLoading(container);

    try {
        const data = await API.get('/api/superadmin/dashboard');
        renderAdminDashboard(container, data);

        // Add admin count stat if available
        if (data.stats && data.stats.totalAdmins != null) {
            const statsGrid = container.querySelector('.stats-grid');
            if (statsGrid) {
                statsGrid.innerHTML += `
                    <div class="stat-card">
                        <div class="stat-info">
                            <h3>Total Admins</h3>
                            <div class="stat-value">${data.stats.totalAdmins}</div>
                            <span class="stat-change positive">System admins</span>
                        </div>
                        <div class="stat-icon blue">&#128100;</div>
                    </div>`;
            }
        }
    } catch (e) {
        container.innerHTML = `<div class="empty-state"><h3>Unable to load dashboard</h3><p>${escapeHtml(e.message)}</p></div>`;
    }
}

/* --- Admin Management --- */
async function initAdminManagement() {
    highlightSidebarLink();
    loadAdmins();
}

async function loadAdmins() {
    const tbody = document.getElementById('admins-tbody');
    if (!tbody) return;
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center; padding:40px;"><div class="spinner" style="margin:0 auto;"></div></td></tr>';

    try {
        const data = await API.get('/api/superadmin/admins');
        const admins = data.admins || data.content || data || [];

        tbody.innerHTML = admins.length ? admins.map(a => `
            <tr>
                <td><strong>${escapeHtml(a.name)}</strong></td>
                <td>${escapeHtml(a.email)}</td>
                <td><span class="badge badge-${a.role === 'SUPERADMIN' ? 'primary' : 'info'}">${a.role}</span></td>
                <td>
                    <label class="status-toggle">
                        <input type="checkbox" ${a.active !== false ? 'checked' : ''} onchange="toggleAdminStatus(${a.id}, this.checked)">
                        <span class="toggle-slider"></span>
                    </label>
                </td>
                <td>
                    <div class="table-actions">
                        <button class="btn btn-ghost btn-sm text-danger" onclick="removeAdmin(${a.id})">Remove</button>
                    </div>
                </td>
            </tr>
        `).join('') : '<tr><td colspan="5" style="text-align:center; padding:40px; color:var(--dark-400);">No admins found</td></tr>';
    } catch (e) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--danger);">${escapeHtml(e.message)}</td></tr>`;
    }
}

function showAddAdminModal() {
    showModal('Add Admin', `
        <form id="admin-modal-form">
            <div class="form-group">
                <label class="form-label">Name *</label>
                <input type="text" class="form-control" id="am-name" required>
            </div>
            <div class="form-group">
                <label class="form-label">Email *</label>
                <input type="email" class="form-control" id="am-email" required>
            </div>
            <div class="form-group">
                <label class="form-label">Password *</label>
                <input type="password" class="form-control" id="am-password" required minlength="8">
                <div class="form-hint">Minimum 8 characters</div>
            </div>
        </form>`,
        `<button class="btn btn-ghost" onclick="closeModal()">Cancel</button>
         <button class="btn btn-primary" onclick="createAdmin()">Create Admin</button>`);
}

async function createAdmin() {
    const name = document.getElementById('am-name').value.trim();
    const email = document.getElementById('am-email').value.trim();
    const password = document.getElementById('am-password').value;

    if (!name || !email || !password) {
        showToast('Please fill all fields', 'warning');
        return;
    }

    try {
        await API.post('/api/superadmin/admins', { name, email, password });
        showToast('Admin created successfully', 'success');
        closeModal();
        loadAdmins();
    } catch (e) {
        showToast(e.message || 'Failed to create admin', 'error');
    }
}

async function toggleAdminStatus(id, active) {
    try {
        await API.put(`/api/superadmin/admins/${id}`, { active });
    } catch (e) {
        showToast(e.message, 'error');
        loadAdmins();
    }
}

async function removeAdmin(id) {
    if (!confirm('Remove this admin?')) return;
    try {
        await API.delete(`/api/superadmin/admins/${id}`);
        showToast('Admin removed', 'success');
        loadAdmins();
    } catch (e) {
        showToast(e.message || 'Failed to remove admin', 'error');
    }
}

/* --- Settings --- */
async function initSettings() {
    highlightSidebarLink();
    const form = document.getElementById('settings-form');
    if (!form) return;

    try {
        const settings = await API.get('/api/superadmin/settings');
        document.getElementById('s-site-name').value = settings.siteName || '';
        document.getElementById('s-tagline').value = settings.tagline || '';
        document.getElementById('s-currency').value = settings.currency || 'INR';
        document.getElementById('s-tax-rate').value = settings.taxRate || 18;
        document.getElementById('s-shipping-rate').value = settings.shippingRate || 49;
        document.getElementById('s-min-free-shipping').value = settings.minFreeShipping || 500;
    } catch (e) {
        showToast('Failed to load settings', 'error');
    }

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = form.querySelector('button[type="submit"]');
        btn.innerHTML = '<div class="spinner-sm spinner"></div> Saving...';
        btn.disabled = true;

        try {
            await API.put('/api/superadmin/settings', {
                siteName: document.getElementById('s-site-name').value.trim(),
                tagline: document.getElementById('s-tagline').value.trim(),
                currency: document.getElementById('s-currency').value,
                taxRate: parseFloat(document.getElementById('s-tax-rate').value),
                shippingRate: parseFloat(document.getElementById('s-shipping-rate').value),
                minFreeShipping: parseFloat(document.getElementById('s-min-free-shipping').value),
            });
            showToast('Settings saved successfully!', 'success');
        } catch (err) {
            showToast(err.message || 'Failed to save settings', 'error');
        } finally {
            btn.innerHTML = 'Save Settings';
            btn.disabled = false;
        }
    });
}

/* --- Utility: Highlight active sidebar link --- */
function highlightSidebarLink() {
    const path = window.location.pathname;
    document.querySelectorAll('.admin-nav a').forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') && path.includes(link.getAttribute('href'))) {
            link.classList.add('active');
        }
    });
}

/* --- Utility: Load category options into select --- */
async function loadCategoryOptions(selectId) {
    const select = document.getElementById(selectId);
    if (!select) return;
    try {
        const data = await API.get('/api/categories');
        const categories = data.categories || data || [];
        categories.forEach(c => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.textContent = c.name;
            select.appendChild(opt);
        });
    } catch (e) { /* silent */ }
}
