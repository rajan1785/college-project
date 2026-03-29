/* ============================================
   ShopZone - Authentication
   ============================================ */

function initLoginPage() {
    const form = document.getElementById('login-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearErrors(form);

        const email = form.querySelector('#email').value.trim();
        const password = form.querySelector('#password').value;

        // Validate
        let valid = true;
        if (!email || !isValidEmail(email)) {
            showFieldError(form.querySelector('#email'), 'Please enter a valid email address');
            valid = false;
        }
        if (!password) {
            showFieldError(form.querySelector('#password'), 'Password is required');
            valid = false;
        }
        if (!valid) return;

        const btn = form.querySelector('button[type="submit"]');
        setButtonLoading(btn, true);

        try {
            const data = await API.post('/api/auth/login', { email, password });
            showToast('Login successful! Redirecting...', 'success');

            const user = data.user || data;
            setTimeout(() => {
                if (user.role === 'ADMIN' || user.role === 'SUPERADMIN') {
                    window.location.href = BASE + '/pages/admin/dashboard.html';
                } else {
                    const redirect = getUrlParam('redirect');
                    window.location.href = redirect || (BASE + '/');
                }
            }, 500);
        } catch (e) {
            showToast(e.message || 'Invalid email or password', 'error');
        } finally {
            setButtonLoading(btn, false);
        }
    });
}

function initRegisterPage() {
    const form = document.getElementById('register-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        clearErrors(form);

        const name = form.querySelector('#name').value.trim();
        const email = form.querySelector('#email').value.trim();
        const phone = form.querySelector('#phone').value.trim();
        const password = form.querySelector('#password').value;
        const confirmPassword = form.querySelector('#confirm-password').value;
        const terms = form.querySelector('#terms');

        let valid = true;

        if (!name || name.length < 2) {
            showFieldError(form.querySelector('#name'), 'Name must be at least 2 characters');
            valid = false;
        }
        if (!email || !isValidEmail(email)) {
            showFieldError(form.querySelector('#email'), 'Please enter a valid email address');
            valid = false;
        }
        if (phone && !/^[0-9]{10}$/.test(phone)) {
            showFieldError(form.querySelector('#phone'), 'Please enter a valid 10-digit phone number');
            valid = false;
        }
        if (!password || password.length < 8) {
            showFieldError(form.querySelector('#password'), 'Password must be at least 8 characters');
            valid = false;
        }
        if (password !== confirmPassword) {
            showFieldError(form.querySelector('#confirm-password'), 'Passwords do not match');
            valid = false;
        }
        if (terms && !terms.checked) {
            showToast('Please accept the terms and conditions', 'warning');
            valid = false;
        }
        if (!valid) return;

        const btn = form.querySelector('button[type="submit"]');
        setButtonLoading(btn, true);

        try {
            await API.post('/api/auth/register', { name, email, password, phone });
            showToast('Registration successful! Please sign in.', 'success');
            setTimeout(() => {
                window.location.href = BASE + '/pages/auth/login.html';
            }, 1000);
        } catch (e) {
            showToast(e.message || 'Registration failed. Please try again.', 'error');
        } finally {
            setButtonLoading(btn, false);
        }
    });
}

/* --- Helpers --- */
function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showFieldError(input, message) {
    if (!input) return;
    input.classList.add('is-invalid');
    const group = input.closest('.form-group');
    if (group) {
        let err = group.querySelector('.form-error');
        if (!err) {
            err = document.createElement('div');
            err.className = 'form-error';
            group.appendChild(err);
        }
        err.textContent = message;
    }
}

function clearErrors(form) {
    form.querySelectorAll('.is-invalid').forEach(el => el.classList.remove('is-invalid'));
    form.querySelectorAll('.form-error').forEach(el => el.remove());
}

function setButtonLoading(btn, loading) {
    if (!btn) return;
    if (loading) {
        btn.dataset.originalText = btn.innerHTML;
        btn.innerHTML = '<div class="spinner-sm spinner"></div> Please wait...';
        btn.disabled = true;
    } else {
        btn.innerHTML = btn.dataset.originalText || 'Submit';
        btn.disabled = false;
    }
}
