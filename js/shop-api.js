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

    const productsContainer = document.getElementById('products-container');
    const modal = document.getElementById('product-modal');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartCountEl = document.getElementById('cart-count');
    const cartItemsEl = document.getElementById('cart-items');
    const cartTotalEl = document.getElementById('cart-total-price');

    function updateCartUI() {
        if (cartCountEl) {
            cartCountEl.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
        }
        if (cartItemsEl && cartTotalEl) {
            if (!cart.length) {
                cartItemsEl.innerHTML = '<p style="color:#777; padding:15px;">Your cart is empty.</p>';
                cartTotalEl.textContent = '0';
            } else {
                let total = 0;
                cartItemsEl.innerHTML = cart.map((item, idx) => {
                    total += item.price * item.quantity;
                    return '<div style="display:flex; justify-content:space-between; padding:10px 0; border-bottom:1px solid #eee;">' +
                        '<div><strong>' + item.name + '</strong><br><small>' + item.price + ' KGS x ' + item.quantity + '</small></div>' +
                        '<button onclick="removeFromCart(' + idx + ')" style="border:none; background:none; color:#801b29; cursor:pointer;">✕</button>' +
                        '</div>';
                }).join('');
                cartTotalEl.textContent = total;
            }
        }
        localStorage.setItem('artshop_cart', JSON.stringify(cart));
    }

    window.addToCart = (id) => {
        const p = allProducts.find(x => x.id === id);
        if (!p) return;
        const ex = cart.find(x => x.id === id);
        if (ex) {
            ex.quantity += 1;
        } else {
            cart.push({ id: p.id, name: p.name, price: p.price, quantity: 1 });
        }
        updateCartUI();
    };

    window.removeFromCart = (idx) => {
        cart.splice(idx, 1);
        updateCartUI();
    };

    window.openProductModal = (id) => {
        const p = allProducts.find(x => x.id === id);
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
        const closeBtn = document.getElementById('close-modal-btn');
        if (closeBtn) closeBtn.onclick = () => modal.classList.add('hidden');
    }

    if (cartDrawer) {
        const toggleBtn = document.getElementById('cart-toggle-btn');
        const closeCart = document.getElementById('close-cart-btn');
        const checkoutBtn = document.getElementById('checkout-btn');
        const orderStatus = document.getElementById('order-status');

        if (toggleBtn) toggleBtn.onclick = () => cartDrawer.classList.toggle('hidden');
        if (closeCart) closeCart.onclick = () => cartDrawer.classList.add('hidden');
        if (checkoutBtn) {
            checkoutBtn.onclick = async () => {
                if (!cart.length) return;
                const res = await fetch('/api/orders', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ user_id: currentUser.id || 1, items: cart })
                });
                const data = await res.json();
                if (res.ok) {
                    cart = [];
                    updateCartUI();
                    if (orderStatus) {
                        orderStatus.style.color = 'green';
                        orderStatus.textContent = data.message;
                    }
                }
            };
        }
    }

    if (productsContainer) {
        fetch('/api/products')
            .then(r => r.json())
            .then(products => {
                allProducts = products;
                productsContainer.innerHTML = products.map(p =>
                    '<div class="product-card">' +
                        '<img src="' + (p.image_url || '') + '" alt="' + p.name + '" onclick="openProductModal(' + p.id + ')" style="cursor:pointer;">' +
                        '<span class="badge">' + (p.category || '') + '</span>' +
                        '<h3>' + p.name + '</h3>' +
                        '<p>' + (p.description || '') + '</p>' +
                        '<p class="price">' + p.price + ' KGS</p>' +
                        '<div style="display:flex; gap:8px; margin-top:10px;">' +
                            '<button class="burgundy-btn" onclick="addToCart(' + p.id + ')">Add to Cart</button>' +
                            '<button onclick="openProductModal(' + p.id + ')" style="padding:8px 12px; border:1px solid #ccc; background:#fff; border-radius:6px; cursor:pointer;">View</button>' +
                        '</div>' +
                    '</div>'
                ).join('');
            });
    }

    updateCartUI();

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

        function renderProfile(u) {
            headerName.textContent = u.username || 'Guest User';
            nameInput.value = u.username === 'Guest User' ? '' : (u.username || '');
            emailInput.value = u.email || '';
            phoneInput.value = u.phone || '';
            addressInput.value = u.address || '';

            if (u.avatar) {
                avatarPreview.innerHTML = '<img src="' + u.avatar + '" alt="Avatar">';
            } else {
                avatarPreview.textContent = (u.username || 'G').charAt(0).toUpperCase();
            }

            accountBadge.textContent = u.id ? ('Account ID #' + u.id) : 'Guest Mode (edit freely)';
            accountBadge.style.color = u.id ? 'green' : '#777';
        }

        renderProfile(currentUser);

        avatarInput.onchange = (e) => {
            const file = e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                currentUser.avatar = reader.result;
                renderProfile(currentUser);
            };
            reader.readAsDataURL(file);
        };

        profileForm.onsubmit = async (e) => {
            e.preventDefault();
            currentUser.username = nameInput.value.trim();
            currentUser.email = emailInput.value.trim();
            currentUser.phone = phoneInput.value.trim();
            currentUser.address = addressInput.value.trim();

            if (currentUser.id) {
                const res = await fetch('/api/user/' + currentUser.id, {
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
                statusMsg.textContent = 'Profile saved!';
            }
        };

        document.getElementById('create-account-btn').onclick = async () => {
            const username = nameInput.value.trim();
            const email = emailInput.value.trim();
            if (!username || !email) {
                statusMsg.style.color = 'red';
                statusMsg.textContent = 'Fill Name and Email first';
                return;
            }
            const res = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    username: username,
                    email: email,
                    phone: phoneInput.value.trim(),
                    address: addressInput.value.trim(),
                    avatar: currentUser.avatar || ''
                })
            });
            const data = await res.json();if (res.ok) {
currentUser = data.user;
localStorage.setItem('artshop_user', JSON.stringify(currentUser));
renderProfile(currentUser);
statusMsg.style.color = 'green';
statusMsg.textContent = data.message;
} else {
statusMsg.style.color = 'red';
statusMsg.textContent = data.error;
}
};
const loginBox = document.getElementById('login-box');
document.getElementById('show-login-btn').onclick = () => {
loginBox.style.display = loginBox.style.display === 'block' ? 'none' : 'block';
};
document.getElementById('do-login-btn').onclick = async () => {
const email = document.getElementById('login-email').value.trim();
const res = await fetch('/api/login', {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ email: email })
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
};
document.getElementById('exit-btn').onclick = () => {
localStorage.removeItem('artshop_user');
currentUser = { ...defaultGuest };
renderProfile(currentUser);
document.getElementById('orders-list').innerHTML = 'No orders yet.';
statusMsg.style.color = '#333';
statusMsg.textContent = 'Logged out (Guest Mode).';
};
function loadOrders(uid) {
fetch('/api/orders/' + (uid || 1))
.then(r => r.json())
.then(orders => {
const list = document.getElementById('orders-list');
if (!orders.length) {
list.innerHTML = 'No orders yet.';
return;
}
list.innerHTML = orders.map(o =>
'' + o.name + ' — ' + o.quantity + ' pcs | ' + o.total + ' KGS'
).join('');
});
}
loadOrders(currentUser.id);
}
});
