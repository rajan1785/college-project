/* ============================================
   ShopZone - User Pages
   ============================================ */

/* --- Profile --- */
async function initProfilePage() {
    const container = document.getElementById('profile-content');
    if (!container) return;
    setLoading(container);

    try {
        const user = await API.get('/api/user/profile');
        renderProfilePage(container, user);
    } catch (e) {
        container.innerHTML = `<div class="empty-state"><h3>Unable to load profile</h3><p>${escapeHtml(e.message)}</p></div>`;
    }
}

function renderProfilePage(container, user) {
    container.innerHTML = `
        <div class="card mb-6">
            <div class="card-header"><h3 style="font-size:1.125rem; margin:0;">Personal Information</h3></div>
            <div class="card-body">
                <form id="profile-form">
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                        <div class="form-group">
                            <label class="form-label" for="p-name">Full Name</label>
                            <input type="text" id="p-name" class="form-control" value="${escapeHtml(user.name || '')}" required>
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="p-email">Email Address</label>
                            <input type="email" id="p-email" class="form-control" value="${escapeHtml(user.email || '')}" disabled style="opacity:0.6;">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="p-phone">Phone Number</label>
                            <input type="text" id="p-phone" class="form-control" value="${escapeHtml(user.phone || '')}" placeholder="10-digit phone number">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="p-city">City</label>
                            <input type="text" id="p-city" class="form-control" value="${escapeHtml(user.city || '')}" placeholder="Your city">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="p-state">State</label>
                            <input type="text" id="p-state" class="form-control" value="${escapeHtml(user.state || '')}" placeholder="Your state">
                        </div>
                        <div class="form-group">
                            <label class="form-label" for="p-zip">PIN Code</label>
                            <input type="text" id="p-zip" class="form-control" value="${escapeHtml(user.zip || user.zipCode || '')}" placeholder="6-digit PIN">
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="p-address">Address</label>
                        <textarea id="p-address" class="form-control" rows="2" placeholder="Your full address">${escapeHtml(user.address || '')}</textarea>
                    </div>
                    <button type="submit" class="btn btn-primary">Save Changes</button>
                </form>
            </div>
        </div>

        <div class="card">
            <div class="card-header"><h3 style="font-size:1.125rem; margin:0;">Change Password</h3></div>
            <div class="card-body">
                <form id="password-form" style="max-width:400px;">
                    <div class="form-group">
                        <label class="form-label" for="current-password">Current Password</label>
                        <input type="password" id="current-password" class="form-control" required>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="new-password">New Password</label>
                        <input type="password" id="new-password" class="form-control" required minlength="8">
                        <div class="form-hint">Minimum 8 characters</div>
                    </div>
                    <div class="form-group">
                        <label class="form-label" for="confirm-new-password">Confirm New Password</label>
                        <input type="password" id="confirm-new-password" class="form-control" required>
                    </div>
                    <button type="submit" class="btn btn-primary">Update Password</button>
                </form>
            </div>
        </div>`;

    // Profile form
    document.getElementById('profile-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button[type="submit"]');
        btn.innerHTML = '<div class="spinner-sm spinner"></div> Saving...';
        btn.disabled = true;
        try {
            await API.put('/api/user/profile', {
                name: document.getElementById('p-name').value.trim(),
                phone: document.getElementById('p-phone').value.trim(),
                address: document.getElementById('p-address').value.trim(),
                city: document.getElementById('p-city').value.trim(),
                state: document.getElementById('p-state').value.trim(),
                zip: document.getElementById('p-zip').value.trim(),
            });
            showToast('Profile updated successfully!', 'success');
        } catch (err) {
            showToast(err.message || 'Failed to update profile', 'error');
        } finally {
            btn.innerHTML = 'Save Changes';
            btn.disabled = false;
        }
    });

    // Password form
    document.getElementById('password-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const currentPw = document.getElementById('current-password').value;
        const newPw = document.getElementById('new-password').value;
        const confirmPw = document.getElementById('confirm-new-password').value;

        if (newPw.length < 8) {
            showToast('New password must be at least 8 characters', 'warning');
            return;
        }
        if (newPw !== confirmPw) {
            showToast('New passwords do not match', 'warning');
            return;
        }

        const btn = e.target.querySelector('button[type="submit"]');
        btn.innerHTML = '<div class="spinner-sm spinner"></div> Updating...';
        btn.disabled = true;
        try {
            await API.put('/api/user/password', { currentPassword: currentPw, newPassword: newPw });
            showToast('Password updated successfully!', 'success');
            e.target.reset();
        } catch (err) {
            showToast(err.message || 'Failed to update password', 'error');
        } finally {
            btn.innerHTML = 'Update Password';
            btn.disabled = false;
        }
    });
}

/* --- Orders --- */
async function initOrdersPage() {
    const container = document.getElementById('orders-content');
    if (!container) return;
    setLoading(container);

    try {
        const data = await API.get('/api/orders');
        const orders = data.orders || data.content || data || [];
        renderOrdersList(container, orders);
    } catch (e) {
        container.innerHTML = `<div class="empty-state"><h3>Unable to load orders</h3><p>${escapeHtml(e.message)}</p></div>`;
    }
}

function renderOrdersList(container, orders) {
    if (!orders.length) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">&#128230;</div>
                <h3>No orders yet</h3>
                <p>When you place orders, they will appear here.</p>
                <a href="${BASE}/pages/shop/products.html" class="btn btn-primary">Start Shopping</a>
            </div>`;
        return;
    }

    container.innerHTML = orders.map(order => {
        const statusColors = {
            'PENDING': 'warning', 'PROCESSING': 'info', 'SHIPPED': 'primary',
            'DELIVERED': 'success', 'CANCELLED': 'danger', 'CONFIRMED': 'info'
        };
        const color = statusColors[order.status] || 'secondary';
        return `
            <div class="order-card">
                <div class="order-card-header">
                    <h4>Order #${order.id || order.orderNumber}</h4>
                    <span class="badge badge-${color}">${order.status}</span>
                </div>
                <div class="order-card-meta">
                    <span>Placed on: ${order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN', {day:'numeric',month:'short',year:'numeric'}) : 'N/A'}</span>
                    <span>Items: ${order.itemCount || (order.items ? order.items.length : 'N/A')}</span>
                    <span>Payment: ${order.paymentMethod || 'N/A'}</span>
                </div>
                <div class="order-card-footer">
                    <span style="font-size:18px; font-weight:700;">${formatPrice(order.totalAmount || order.total)}</span>
                    <a href="${BASE}/pages/user/orders.html?id=${order.id}" class="btn btn-outline btn-sm" onclick="viewOrderDetail(${order.id}); return false;">View Details</a>
                </div>
            </div>`;
    }).join('');
}

async function viewOrderDetail(orderId) {
    try {
        const order = await API.get(`/api/orders/${orderId}`);
        const items = order.items || order.orderItems || [];
        const statusSteps = ['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'];
        const currentIdx = statusSteps.indexOf(order.status);

        showModal(`Order #${order.id || order.orderNumber}`, `
            <div style="margin-bottom:20px;">
                <div class="status-timeline">
                    ${statusSteps.map((step, i) => `
                        <div class="status-step ${i < currentIdx ? 'completed' : ''} ${i === currentIdx ? 'active' : ''}">
                            <div class="status-dot">${i < currentIdx ? '&#10003;' : i + 1}</div>
                            <div class="status-label">${step}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div style="margin-bottom:16px;">
                ${items.map(item => `
                    <div style="display:flex; align-items:center; gap:12px; padding:10px 0; border-bottom:1px solid var(--dark-200);">
                        <img src="${item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=60&h=60&fit=crop'}" style="width:48px; height:48px; border-radius:6px; object-fit:cover;" alt="">
                        <div style="flex:1;">
                            <div style="font-size:14px; font-weight:500;">${escapeHtml(item.name || item.productName)}</div>
                            <div style="font-size:12px; color:var(--dark-400);">Qty: ${item.quantity} x ${formatPrice(item.price)}</div>
                        </div>
                        <div style="font-weight:600;">${formatPrice(item.price * item.quantity)}</div>
                    </div>
                `).join('')}
            </div>
            <div style="border-top:2px solid var(--dark-200); padding-top:12px;">
                <div style="display:flex; justify-content:space-between; margin-bottom:4px; font-size:14px;">
                    <span>Total</span><span style="font-weight:700; font-size:18px;">${formatPrice(order.totalAmount || order.total)}</span>
                </div>
            </div>
            <div style="margin-top:16px; padding:12px; background:var(--dark-100); border-radius:8px; font-size:13px;">
                <strong>Shipping:</strong> ${escapeHtml(order.shippingAddress || 'N/A')}, ${escapeHtml(order.shippingCity || '')}, ${escapeHtml(order.shippingState || '')} - ${escapeHtml(order.shippingZip || '')}
            </div>`);
    } catch (e) {
        showToast(e.message || 'Failed to load order details', 'error');
    }
}

/* --- Order Detail Page --- */
async function initOrderDetail() {
    const orderId = getUrlParam('id');
    if (orderId) {
        viewOrderDetail(orderId);
    }
}

/* --- Wishlist --- */
async function initWishlistPage() {
    const container = document.getElementById('wishlist-content');
    if (!container) return;
    setLoading(container);

    try {
        const data = await API.get('/api/wishlist');
        const items = data.products || data.items || data || [];
        renderWishlist(container, items);
    } catch (e) {
        container.innerHTML = `<div class="empty-state"><h3>Unable to load wishlist</h3><p>${escapeHtml(e.message)}</p></div>`;
    }
}

function renderWishlist(container, items) {
    if (!items.length) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">&#10084;</div>
                <h3>Your wishlist is empty</h3>
                <p>Save items you love to your wishlist and come back to them anytime.</p>
                <a href="${BASE}/pages/shop/products.html" class="btn btn-primary">Browse Products</a>
            </div>`;
        return;
    }

    container.innerHTML = `
        <div class="product-grid">
            ${items.map(product => `
                <div class="product-card" id="wishlist-item-${product.id}">
                    <div class="product-card-image">
                        <img src="${product.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop'}" alt="${escapeHtml(product.name)}" loading="lazy">
                        <div class="product-card-actions" style="opacity:1; transform:none;">
                            <button class="btn btn-add-cart" onclick="addToCart(${product.id}, 1)">Add to Cart</button>
                            <button class="btn btn-wishlist active" onclick="removeFromWishlist(${product.id})" aria-label="Remove">&times;</button>
                        </div>
                    </div>
                    <div class="product-card-body">
                        <div class="product-card-rating">${renderStars(product.rating)}<span class="rating-count">(${product.reviewCount || 0})</span></div>
                        <h3 class="product-card-title"><a href="${BASE}/pages/shop/product-detail.html?slug=${encodeURIComponent(product.slug || product.id)}">${escapeHtml(product.name)}</a></h3>
                        <div class="product-card-price">
                            <span class="price-current">${formatPrice(product.price)}</span>
                            ${product.originalPrice && product.originalPrice > product.price ? `<span class="price-original">${formatPrice(product.originalPrice)}</span>` : ''}
                        </div>
                    </div>
                </div>
            `).join('')}
        </div>`;
}

async function removeFromWishlist(productId) {
    try {
        await API.post('/api/wishlist', { productId, action: 'remove' });
        const el = document.getElementById(`wishlist-item-${productId}`);
        if (el) {
            el.style.transition = 'opacity 0.3s, transform 0.3s';
            el.style.opacity = '0';
            el.style.transform = 'scale(0.9)';
            setTimeout(() => {
                el.remove();
                // Check if empty
                const grid = document.querySelector('.product-grid');
                if (grid && !grid.children.length) {
                    initWishlistPage();
                }
            }, 300);
        }
        showToast('Removed from wishlist', 'success');
    } catch (e) {
        showToast(e.message || 'Failed to remove item', 'error');
    }
}

/* --- Password Page (standalone) --- */
async function initPasswordPage() {
    // Handled within profile page
}
