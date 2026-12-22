document.addEventListener('DOMContentLoaded', () => {
    const defaultGuest = {
        id: null,
        username: 'Guest User',
        email: '',
        phone: '',
        address: '',
        avatar: ''
    };

    let currentUser = JSON.parse(localStorage.getItem('artshop_user')) || defaultGuest;

    // ==========================================
    // 1. ТОВАРЫ НА ГЛАВНОЙ СТРАНИЦЕ (index.html)
    // ==========================================
    const productsContainer =
        document.getElementById('products-grid') ||
        document.getElementById('products-container') ||
        document.getElementById('product-list') ||
        document.querySelector('.products-grid, .products');

    if (productsContainer) {
        fetch('/api/products')
            .then(res => res.json())
            .then(products => {
                if (!products.length) {
                    productsContainer.innerHTML = '<p>No products found in database.</p>';
                    return;
                }
                productsContainer.innerHTML = products.map(p => `
                    <div class="product-card">
                        ${p.image_url ? `<img src="${p.image_url}" alt="${p.name}">` : ''}
                        <h3>${p.name}</h3>
                        <p>${p.description || ''}</p>
                        <p class="price">${p.price} KGS</p>
                        <button class="burgundy-btn" onclick="orderProduct(${p.id})">Buy Now</button>
                    </div>
                `).join('');
            })
            .catch(() => {
                productsContainer.innerHTML = '<p>Error loading products.</p>';
            });
    }

    // ==========================================
    // 2. ПРОФИЛЬ И РЕДАКТИРОВАНИЕ (profile.html)
    // ==========================================
    const profileForm = document.getElementById('profile-form');
    if (profileForm) {
        const avatarPreview = document.getElementById('avatar-preview');
        const avatarInput = document.getElementById('avatar-input');
        const headerName = document.getElementById('header-username');
        const accountBadge = document.getElementById('account-badge');
        const nameInput = document.getElementById('prof-username');
        const emailInput = document.getElementById('prof-email');
        const phoneInput = document.getElementById('prof-phone');
        const addressInput = document.getElementById('prof-address');
        const statusMsg = document.getElementById('status-message');

        function renderProfile(user) {
            headerName.textContent = user.username || 'Guest User';
            nameInput.value = user.username === 'Guest User' ? '' : (user.username || '');
            emailInput.value = user.email || '';
            phoneInput.value = user.phone || '';
            addressInput.value = user.address || '';

            if (user.avatar) {
                avatarPreview.innerHTML = `<img src="${user.avatar}" alt="Avatar">`;
            } else {
                const letter = (user.username || 'G').charAt(0).toUpperCase();
                avatarPreview.textContent = letter;
            }

            if (user.id) {
                accountBadge.textContent = `Account ID #${user.id} (Saved in Database)`;
                accountBadge.style.color = 'green';
            } else {
                accountBadge.textContent = 'Guest Mode (можно редактировать без входа)';
                accountBadge.style.color = '#777';
            }
        }

        renderProfile(currentUser);

        avatarInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                currentUser.avatar = reader.result;
                renderProfile(currentUser);
            };
            reader.readAsDataURL(file);
        });

        profileForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            currentUser.username = nameInput.value.trim();
            currentUser.email = emailInput.value.trim();
            currentUser.phone = phoneInput.value.trim();
            currentUser.address = addressInput.value.trim();

            if (currentUser.id) {
                const res = await fetch(`/api/user/${currentUser.id}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(currentUser)
                });
                const data = await res.json();
                if (res.ok) {
                    currentUser = data.user;
                    localStorage.setItem('artshop_user', JSON.stringify(currentUser));
                    renderProfile(currentUser);
                    statusMsg.style.color = 'green';
                    statusMsg.textContent = data.message;
                } else {
                    statusMsg.style.color = 'red';
                    statusMsg.textContent = data.error;
                }
            } else {
                localStorage.setItem('artshop_user', JSON.stringify(currentUser));
                renderProfile(currentUser);
                statusMsg.style.color = 'green';
                statusMsg.textContent = 'Профиль сохранен!';
            }
        });

        document.getElementById('create-account-btn').addEventListener('click', async () => {
            const username = nameInput.value.trim();
            const email = emailInput.value.trim();
            if (!username || !email) {
                statusMsg.style.color = 'red';
                statusMsg.textContent = 'Заполните Имя и Email ниже, затем нажмите Create Account';
                return;
            }

            const res = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username,
                    email,
                    phone: phoneInput.value.trim(),
                    address: addressInput.value.trim(),
                    avatar: currentUser.avatar || ''
                })
            });
            const data = await res.json();
            if (res.ok) {
                currentUser = data.user;
                localStorage.setItem('artshop_user', JSON.stringify(currentUser));
                renderProfile(currentUser);
                statusMsg.style.color = 'green';
                statusMsg.textContent = data.message;
            } else {
                statusMsg.style.color = 'red';
                statusMsg.textContent = data.error;
            }
        });

        const loginBox = document.getElementById('login-box');
        document.getElementById('show-login-btn').addEventListener('click', () => {
            loginBox.style.display = loginBox.style.display === 'block' ? 'none' : 'block';
        });

        document.getElementById('do-login-btn').addEventListener('click', async () => {
            const email = document.getElementById('login-email').value.trim();
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            const data = await res.json();
            if (res.ok) {
                currentUser = data.user;
                localStorage.setItem('artshop_user', JSON.stringify(currentUser));
                renderProfile(currentUser);
                loginBox.style.display = 'none';
                statusMsg.style.color = 'green';
                statusMsg.textContent = data.message;
                loadOrders(currentUser.id);
            } else {
                statusMsg.style.color = 'red';
                statusMsg.textContent = data.error;
            }
        });

        document.getElementById('exit-btn').addEventListener('click', () => {
            localStorage.removeItem('artshop_user');
            currentUser = { ...defaultGuest };
            renderProfile(currentUser);
            document.getElementById('orders-list').innerHTML = '<p style="color:#777;">No orders yet.</p>';
            statusMsg.style.color = '#333';
            statusMsg.textContent = 'Вы вышли из аккаунта (режим гостя).';
        });

        function loadOrders(userId) {
            if (!userId) return;
            fetch(`/api/orders/${userId}`)
                .then(res => res.json())
                .then(orders => {
                    const list = document.getElementById('orders-list');
                    if (!orders.length) {
                        list.innerHTML = '<p style="color:#777;">No orders yet.</p>';
                        return;
                    }
                    list.innerHTML = orders.map(o => `
                        <div style="padding:8px 0; border-bottom:1px solid #eee;">
                            <strong>${o.name}</strong> — ${o.quantity} шт. | ${o.total} KGS
                        </div>
                    `).join('');
                });
        }

        if (currentUser.id) loadOrders(currentUser.id);
    }
});

async function orderProduct(productId) {
    const user = JSON.parse(localStorage.getItem('artshop_user'));
    const userId = (user && user.id) ? user.id : 1;

    const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            user_id: userId,
            items: [{ id: productId, quantity: 1 }]
        })
    });
    const data = await res.json();
    alert(data.message || data.error);
}
