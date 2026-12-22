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
    let cart = JSON.parse(localStorage.getItem('artshop_cart')) || [];
    let allProducts = [];

    // ==========================================
    // 1. ТОВАРЫ, QUICK VIEW И КОРЗИНА (index.html)
    // ==========================================
    const productsContainer = document.getElementById('products-container');
    const modal = document.getElementById('product-modal');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartCountEl = document.getElementById('cart-count');
    const cartItemsEl = document.getElementById('cart-items');
    const cartTotalEl = document.getElementById('cart-total-price');

    function updateCartUI() {
        if (cartCountEl) {
            const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
            cartCountEl.textContent = totalQty;
        }
        if (cartItemsEl && cartTotalEl) {
            if (!cart.length) {
                cartItemsEl.innerHTML = '<p style="color:#777; padding:15px;">Your cart is empty.</p>';
                cartTotalEl.textContent = '0';
                return;
            }
            let totalSum = 0;
            cartItemsEl.innerHTML = cart.map((item, idx) => {
                totalSum += item.price * item.quantity;
                return `
                    <div class="cart-item" style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px solid #eee;">
                        <div>
                            <strong>${item.name}</strong><br>
                            <small>${item.price} KGS × ${item.quantity}</small>
                        </div>
                        <button onclick="removeFromCart(${idx})" style="border:none; background:none; color:#801b29; cursor:pointer; font-weight:bold;">✕</button>
                    </div>
                `;
            }).join('');
            cartTotalEl.textContent = totalSum;
        }
        localStorage.setItem('artshop_cart', JSON.stringify(cart));
    }

    window.addToCart = function(productId) {
        const product = allProducts.find(p => p.id === productId);
        if (!product) return;
        const existing = cart.find(item => item.id === productId);
        if (existing) {
            existing.quantity += 1;
        } else {
            cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
        }
        updateCartUI();
    };

    window.removeFromCart = function(index) {
        cart.splice(index, 1);
        updateCartUI();
    };

    window.openProductModal = function(productId) {
        const p = allProducts.find(item => item.id === productId);
        if (!p || !modal) return;
        document.getElementById('modal-img').src = p.image_url || '';
        document.getElementById('modal-category').textContent = p.category || '';
        document.getElementById('modal-title').textContent = p.name;
        document.getElementById('modal-desc').textContent = p.description || '';
        document.getElementById('modal-price').textContent = p.price;
        document.getElementById('modal-add-btn').onclick = () => {
            addToCart(p.id);
            modal.classList.add('hidden');
            if (cartDrawer) cartDrawer.classList.remove('hidden');
        };
        modal.classList.remove('hidden');
    };

    if (modal) {
        const closeModalBtn = document.getElementById('close-modal-btn');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => modal.classList.add('hidden'));
        }
    }

    if (cartDrawer) {
        const toggleBtn = document.getElementById('cart-toggle-btn');
        const closeCartBtn = document.getElementById('close-cart-btn');
        const checkoutBtn = document.getElementById('checkout-btn');
        const orderStatus = document.getElementById('order-status');

        if (toggleBtn) toggleBtn.addEventListener('click', () => cartDrawer.classList.toggle('hidden'));
        if (closeCartBtn) closeCartBtn.addEventListener('click', () => cartDrawer.classList.add('hidden'));

        if (checkoutBtn) {
            checkoutBtn.addEventListener('click', async () => {
                if (!cart.length) {
                    if (orderStatus) orderStatus.textContent = 'Your cart is empty!';
                    return;
                }
                const userId = currentUser.id || 1;
                const res = await fetch('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ user_id: userId, items: cart })
                });
                const data = await res.json();
                if (res.ok) {
                    cart = [];
                    updateCartUI();
                    if (orderStatus) {
                        orderStatus.style.color = 'green';
                        orderStatus.textContent = data.message;
                    }
                } else if (orderStatus) {
                    orderStatus.style.color = 'red';
                    orderStatus.textContent = data.error;
                }
            });
        }
    }

    if (productsContainer) {
        fetch('/api/products')
            .then(res => res.json())
            .then(products => {
                allProducts = products;
                if (!products.length) {
                    productsContainer.innerHTML = '<p>No products found in database.</p>';
                    return;
                }
                productsContainer.innerHTML = products.map(p => `
                    <div class="product-card">
                        <img src="${p.image_url}" alt="${p.name}" onclick="openProductModal(${p.id})" style="cursor:pointer;">
                        <span class="badge">${p.category || ''}</span>
                        <h3>${p.name}</h3>
                        <p>${p.description || ''}</p>
                        <p class="price">${p.price} KGS</p>
                        <div style="display:flex; gap:8px; margin-top:10px;">
                            <button class="burgundy-btn" onclick="addToCart(${p.id})">Add to Cart</button>
                            <button onclick="openProductModal(${p.id})" style="padding:8px 12px; border:1px solid #ccc; background:#fff; border-radius:6px; cursor:pointer;">View</button>
                        </div>
                    </div>
                `).join('');
            })
            .catch(err => {
                console.error(err);
                productsContainer.innerHTML = '<p>Error loading products.</p>';
            });
    }

    updateCartUI();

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
