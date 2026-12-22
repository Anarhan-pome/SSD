document.addEventListener('DOMContentLoaded', () => {
    const savedUser = JSON.parse(localStorage.getItem('artshop_user'));

    // ==========================================
    // 1. REGISTER / EDIT PAGE (register.html)
    // ==========================================
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        const usernameInput = document.getElementById('username');
        const emailInput = document.getElementById('email');
        const statusMsg = document.getElementById('status-message');
        const submitBtn = registerForm.querySelector('button[type="submit"]');
        const heading = document.querySelector('h2');

        // If user is already logged in, switch the form to "Edit Profile" mode
        if (savedUser && savedUser.user_id) {
            if (heading) heading.textContent = 'Edit Your Profile';
            if (submitBtn) submitBtn.textContent = 'Save Changes';
            if (usernameInput) usernameInput.value = savedUser.username || '';
            if (emailInput) emailInput.value = savedUser.email || '';
        }

        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = usernameInput.value.trim();
            const email = emailInput.value.trim();

            const isEditing = Boolean(savedUser && savedUser.user_id);
            const url = isEditing ? `/api/user/${savedUser.user_id}` : '/api/register';
            const method = isEditing ? 'PUT' : 'POST';

            try {
                const res = await fetch(url, {
                    method: method,
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email })
                });
                const data = await res.json();

                if (res.ok) {
                    localStorage.setItem('artshop_user', JSON.stringify({
                        user_id: data.user_id,
                        username: data.username,
                        email: data.email
                    }));
                    if (statusMsg) {
                        statusMsg.style.color = 'green';
                        statusMsg.textContent = data.message || 'Saved!';
                    }
                    setTimeout(() => {
                        window.location.href = 'profile.html';
                    }, 600);
                } else {
                    if (statusMsg) {
                        statusMsg.style.color = 'red';
                        statusMsg.textContent = data.error || 'Error saving profile';
                    }
                }
            } catch (err) {
                if (statusMsg) {
                    statusMsg.style.color = 'red';
                    statusMsg.textContent = 'Server connection error';
                }
            }
        });
    }

    // ==========================================
    // 2. PROFILE PAGE (profile.html)
    // ==========================================
    // Supports common IDs from your template
    const avatarLetter = document.getElementById('avatar-letter') || document.querySelector('.avatar, .profile-avatar');
    const nameEl = document.getElementById('profile-name') || document.getElementById('username') || document.querySelector('.profile-card h2, main h2');
    const emailEl = document.getElementById('profile-email') || document.getElementById('email') || document.querySelector('.profile-card p, .muted-text');
    const ordersList = document.getElementById('orders-list');

    if (window.location.pathname.includes('profile')) {
        if (savedUser && savedUser.username) {
            if (avatarLetter && avatarLetter.textContent.trim().length <= 2) {
                avatarLetter.textContent = savedUser.username.charAt(0).toUpperCase();
            }
            if (nameEl) nameEl.textContent = savedUser.username;
            if (emailEl) emailEl.textContent = savedUser.email;

            if (ordersList && savedUser.user_id) {
                fetch(`/api/orders/${savedUser.user_id}`)
                    .then(res => res.json())
                    .then(orders => {
                        if (!orders.length) {
                            ordersList.innerHTML = '<p>No orders yet.</p>';
                            return;
                        }
                        ordersList.innerHTML = orders.map(o => `
                            <div class="order-item">
                                <strong>${o.name}</strong> — Qty: ${o.quantity} | Total: $${o.total}
                            </div>
                        `).join('');
                    });
            }
        }
    }

    // ==========================================
    // 3. SHOP PRODUCTS (index.html)
    // ==========================================
    const productsGrid = document.getElementById('products-grid') || document.getElementById('products-container') || document.querySelector('.products-grid');
    if (productsGrid) {
        fetch('/api/products')
            .then(res => res.json())
            .then(products => {
                productsGrid.innerHTML = products.map(p => `
                    <div class="product-card">
                        ${p.image_url ? `<img src="${p.image_url}" alt="${p.name}">` : ''}
                        <h3>${p.name}</h3>
                        <p>${p.description || ''}</p>
                        <p class="price">$${p.price}</p>
                        <button class="burgundy-btn" onclick="orderProduct(${p.id})">Buy Now</button>
                    </div>
                `).join('');
            });
    }
});

async function orderProduct(productId) {
    const user = JSON.parse(localStorage.getItem('artshop_user'));
    if (!user || !user.user_id) {
        alert('Please register first!');
        window.location.href = 'register.html';
        return;
    }

    const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            user_id: user.user_id,
            items: [{ id: productId, quantity: 1 }]
        })
    });
    const data = await res.json();
    alert(data.message || data.error);
}
