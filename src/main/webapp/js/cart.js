/* ============================================
   ShopZone - Cart & Checkout
   ============================================ */

async function initCartPage() {
    const container = document.getElementById('cart-content');
    if (!container) return;
    setLoading(container);

    try {
        const data = await API.get('/api/cart');
        renderCart(container, data);
    } catch (e) {
        container.innerHTML = `<div class="empty-state"><div class="empty-state-icon">&#128722;</div><h3>Unable to load cart</h3><p>${escapeHtml(e.message)}</p><a href="${BASE}/pages/shop/products.html" class="btn btn-primary">Browse Products</a></div>`;
    }
}

function renderCart(container, data) {
    const items = data.items || data.cartItems || [];

    if (!items.length) {
        container.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">&#128722;</div>
                <h3>Your cart is empty</h3>
                <p>Looks like you haven't added anything to your cart yet. Start shopping to find great products!</p>
                <a href="${BASE}/pages/shop/products.html" class="btn btn-primary btn-lg">Start Shopping</a>
            </div>`;
        return;
    }

    const subtotal = items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = subtotal >= 500 ? 0 : 49;
    const tax = Math.round(subtotal * 0.18);
    const total = subtotal + shipping + tax;

    container.innerHTML = `
        <div class="cart-layout">
            <div class="card">
                <div class="card-header" style="display:flex; justify-content:space-between; align-items:center;">
                    <h3 style="margin:0; font-size:1.125rem;">Shopping Cart (${items.length} item${items.length > 1 ? 's' : ''})</h3>
                    <button class="btn btn-ghost btn-sm" onclick="clearCart()">Clear Cart</button>
                </div>
                <div class="card-body" style="padding:0;">
                    ${items.map(item => `
                        <div class="cart-item" data-id="${item.productId || item.id}">
                            <div class="cart-item-image">
                                <img src="${item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=100&h=100&fit=crop'}" alt="${escapeHtml(item.name || item.productName)}">
                            </div>
                            <div class="cart-item-name">
                                <a href="${BASE}/pages/shop/product-detail.html?slug=${encodeURIComponent(item.slug || item.productId || item.id)}">${escapeHtml(item.name || item.productName)}</a>
                            </div>
                            <div class="cart-item-price">${formatPrice(item.price)}</div>
                            <div class="quantity-selector">
                                <button onclick="updateQuantity(${item.productId || item.id}, ${item.quantity - 1})">-</button>
                                <input type="number" value="${item.quantity}" min="1" max="99" onchange="updateQuantity(${item.productId || item.id}, parseInt(this.value))" readonly>
                                <button onclick="updateQuantity(${item.productId || item.id}, ${item.quantity + 1})">+</button>
                            </div>
                            <div class="cart-item-price" style="font-weight:700;">${formatPrice(item.price * item.quantity)}</div>
                            <button class="cart-item-remove" onclick="removeFromCart(${item.productId || item.id})" aria-label="Remove">&times;</button>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div>
                <div class="cart-summary">
                    <h3>Order Summary</h3>
                    <div class="cart-summary-row">
                        <span>Subtotal</span><span>${formatPrice(subtotal)}</span>
                    </div>
                    <div class="cart-summary-row">
                        <span>Shipping</span><span>${shipping === 0 ? '<span style="color:var(--success)">FREE</span>' : formatPrice(shipping)}</span>
                    </div>
                    <div class="cart-summary-row">
                        <span>Tax (18% GST)</span><span>${formatPrice(tax)}</span>
                    </div>
                    <div class="cart-summary-total">
                        <span>Total</span><span>${formatPrice(total)}</span>
                    </div>
                    ${subtotal < 500 ? '<p style="font-size:12px; color:var(--dark-400); margin-top:8px; margin-bottom:0;">Add ' + formatPrice(500 - subtotal) + ' more for free shipping!</p>' : ''}
                    <a href="${BASE}/pages/cart/checkout.html" class="btn btn-primary btn-block" style="margin-top:16px;">Proceed to Checkout</a>
                    <a href="${BASE}/pages/shop/products.html" class="btn btn-outline btn-block" style="margin-top:8px;">Continue Shopping</a>
                </div>
            </div>
        </div>`;
}

async function updateQuantity(productId, quantity) {
    if (quantity < 1) {
        removeFromCart(productId);
        return;
    }

    try {
        const data = await API.post('/api/cart', { action: 'update', productId, quantity });
        updateCartBadge(data.totalItems || data.cartCount || 0);
        initCartPage();
    } catch (e) {
        showToast(e.message || 'Failed to update quantity', 'error');
    }
}

async function removeFromCart(productId) {
    try {
        const data = await API.post('/api/cart', { action: 'remove', productId });
        updateCartBadge(data.totalItems || data.cartCount || 0);
        showToast('Item removed from cart', 'success');
        initCartPage();
    } catch (e) {
        showToast(e.message || 'Failed to remove item', 'error');
    }
}

async function clearCart() {
    try {
        await API.post('/api/cart', { action: 'clear' });
        updateCartBadge(0);
        showToast('Cart cleared', 'success');
        initCartPage();
    } catch (e) {
        showToast(e.message || 'Failed to clear cart', 'error');
    }
}

/* --- Checkout Page --- */
async function initCheckoutPage() {
    const container = document.getElementById('checkout-content');
    if (!container) return;
    setLoading(container);

    try {
        const cart = await API.get('/api/cart');
        const items = cart.items || cart.cartItems || [];

        if (!items.length) {
            container.innerHTML = '<div class="empty-state"><div class="empty-state-icon">&#128722;</div><h3>Your cart is empty</h3><a href="${BASE}/pages/shop/products.html" class="btn btn-primary">Shop Now</a></div>';
            return;
        }

        renderCheckoutPage(container, items, cart);
    } catch (e) {
        container.innerHTML = `<div class="empty-state"><h3>Unable to load checkout</h3><p>${escapeHtml(e.message)}</p></div>`;
    }
}

function renderCheckoutPage(container, items, cart) {
    const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
    const shipping = subtotal >= 500 ? 0 : 49;
    const tax = Math.round(subtotal * 0.18);
    const total = subtotal + shipping + tax;

    container.innerHTML = `
        <div class="checkout-layout">
            <div>
                <form id="checkout-form">
                    <div class="checkout-section">
                        <h3>Shipping Address</h3>
                        <div class="form-group">
                            <label class="form-label" for="address">Street Address *</label>
                            <input type="text" id="address" class="form-control" placeholder="Enter your street address" required>
                        </div>
                        <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
                            <div class="form-group">
                                <label class="form-label" for="city">City *</label>
                                <input type="text" id="city" class="form-control" placeholder="City" required>
                            </div>
                            <div class="form-group">
                                <label class="form-label" for="state">State *</label>
                                <input type="text" id="state" class="form-control" placeholder="State" required>
                            </div>
                        </div>
                        <div class="form-group" style="max-width:200px;">
                            <label class="form-label" for="zip">PIN Code *</label>
                            <input type="text" id="zip" class="form-control" placeholder="6-digit PIN" maxlength="6" required>
                        </div>
                    </div>
                    <div class="checkout-section">
                        <h3>Payment Method</h3>
                        <div class="payment-options">
                            <label class="payment-option selected" data-method="COD">
                                <input type="radio" name="payment" value="COD" checked style="accent-color:var(--primary);">
                                <div>
                                    <span>Cash on Delivery</span><br>
                                    <small>Pay when your order arrives</small>
                                </div>
                            </label>
                            <label class="payment-option" data-method="UPI">
                                <input type="radio" name="payment" value="UPI" style="accent-color:var(--primary);">
                                <div>
                                    <span>UPI Payment</span><br>
                                    <small>Pay via UPI (GPay, PhonePe, etc.)</small>
                                </div>
                            </label>
                            <label class="payment-option disabled" data-method="CARD">
                                <input type="radio" name="payment" value="CARD" disabled style="accent-color:var(--primary);">
                                <div>
                                    <span>Credit/Debit Card</span><br>
                                    <small>Coming soon</small>
                                </div>
                            </label>
                        </div>
                    </div>
                    <div class="checkout-section">
                        <h3>Order Notes <span style="font-weight:400;font-size:14px;color:var(--dark-400);">(Optional)</span></h3>
                        <div class="form-group">
                            <textarea id="notes" class="form-control" rows="3" placeholder="Any special instructions for delivery..."></textarea>
                        </div>
                    </div>
                </form>
            </div>
            <div>
                <div class="cart-summary" style="position:sticky; top:96px;">
                    <h3>Order Summary</h3>
                    <div style="max-height:280px; overflow-y:auto; margin-bottom:16px;">
                        ${items.map(item => `
                            <div style="display:flex; align-items:center; gap:12px; padding:8px 0; border-bottom:1px solid var(--dark-200);">
                                <img src="${item.imageUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=60&h=60&fit=crop'}" style="width:48px; height:48px; border-radius:6px; object-fit:cover;" alt="">
                                <div style="flex:1; min-width:0;">
                                    <div style="font-size:13px; font-weight:500; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${escapeHtml(item.name || item.productName)}</div>
                                    <div style="font-size:12px; color:var(--dark-400);">Qty: ${item.quantity}</div>
                                </div>
                                <div style="font-size:13px; font-weight:600;">${formatPrice(item.price * item.quantity)}</div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="cart-summary-row"><span>Subtotal</span><span>${formatPrice(subtotal)}</span></div>
                    <div class="cart-summary-row"><span>Shipping</span><span>${shipping === 0 ? '<span style="color:var(--success)">FREE</span>' : formatPrice(shipping)}</span></div>
                    <div class="cart-summary-row"><span>Tax (18% GST)</span><span>${formatPrice(tax)}</span></div>
                    <div class="cart-summary-total"><span>Total</span><span>${formatPrice(total)}</span></div>
                    <button class="btn btn-primary btn-block btn-lg" style="margin-top:20px;" id="place-order-btn" onclick="placeOrder()">Place Order</button>
                    <p style="font-size:11px; color:var(--dark-400); text-align:center; margin-top:8px; margin-bottom:0;">By placing this order, you agree to our Terms of Service</p>
                </div>
            </div>
        </div>`;

    // Payment option selection
    container.querySelectorAll('.payment-option:not(.disabled)').forEach(opt => {
        opt.addEventListener('click', () => {
            container.querySelectorAll('.payment-option').forEach(o => o.classList.remove('selected'));
            opt.classList.add('selected');
            opt.querySelector('input[type="radio"]').checked = true;
        });
    });
}

async function placeOrder() {
    const address = document.getElementById('address');
    const city = document.getElementById('city');
    const state = document.getElementById('state');
    const zip = document.getElementById('zip');
    const notes = document.getElementById('notes');
    const payment = document.querySelector('input[name="payment"]:checked');
    const btn = document.getElementById('place-order-btn');

    // Validate
    let valid = true;
    [address, city, state, zip].forEach(input => {
        if (!input.value.trim()) {
            input.classList.add('is-invalid');
            valid = false;
        } else {
            input.classList.remove('is-invalid');
        }
    });

    if (zip && zip.value.trim() && !/^[0-9]{6}$/.test(zip.value.trim())) {
        zip.classList.add('is-invalid');
        showToast('Please enter a valid 6-digit PIN code', 'warning');
        valid = false;
    }

    if (!valid) {
        showToast('Please fill in all required fields', 'warning');
        return;
    }

    if (btn) {
        btn.innerHTML = '<div class="spinner-sm spinner"></div> Processing...';
        btn.disabled = true;
    }

    try {
        const data = await API.post('/api/checkout', {
            shippingAddress: address.value.trim(),
            shippingCity: city.value.trim(),
            shippingState: state.value.trim(),
            shippingZip: zip.value.trim(),
            paymentMethod: payment ? payment.value : 'COD',
            notes: notes ? notes.value.trim() : '',
        });

        updateCartBadge(0);

        const orderId = data.orderId || data.id || 'N/A';
        showModal('Order Placed Successfully!', `
            <div style="text-align:center; padding:16px 0;">
                <div style="font-size:64px; margin-bottom:16px;">&#10004;</div>
                <h3 style="margin-bottom:8px; color:var(--success);">Thank You!</h3>
                <p>Your order <strong>#${orderId}</strong> has been placed successfully.</p>
                <p style="font-size:14px; color:var(--dark-400);">You will receive an email confirmation shortly.</p>
                <div style="display:flex; gap:12px; justify-content:center; margin-top:24px;">
                    <a href="${BASE}/pages/user/orders.html" class="btn btn-primary">View Orders</a>
                    <a href="${BASE}/" class="btn btn-outline">Continue Shopping</a>
                </div>
            </div>`);
    } catch (e) {
        showToast(e.message || 'Failed to place order. Please try again.', 'error');
    } finally {
        if (btn) {
            btn.innerHTML = 'Place Order';
            btn.disabled = false;
        }
    }
}
