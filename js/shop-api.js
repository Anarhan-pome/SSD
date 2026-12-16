let cart = JSON.parse(localStorage.getItem('artshop_cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('artshop_user')) || {
    id: 1,
    username: 'Guest Creator',
    email: 'guest@artshop.com'
};
let allProducts = [];

function saveCart() {
    localStorage.setItem('artshop_cart', JSON.stringify(cart));
    updateCartUI();
}

function addToCart(id) {
    const product = allProducts.find(p => p.id === id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ id: product.id, name: product.name, price: product.price, quantity: 1 });
    }
    saveCart();
    document.getElementById('cart-drawer')?.classList.remove('hidden');
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
}

function openProductModal(id) {
    const product = allProducts.find(p => p.id === id);
    if (!product) return;

    document.getElementById('modal-img').src = product.image_url;
    document.getElementById('modal-category').textContent = product.category;
    document.getElementById('modal-title').textContent = product.name;
    document.getElementById('modal-desc').textContent = product.description;
    document.getElementById('modal-price').textContent = product.price;

    const addBtn = document.getElementById('modal-add-btn');
    addBtn.onclick = () => {
        addToCart(product.id);
        document.getElementById('product-modal').classList.add('hidden');
    };

    document.getElementById('product-modal').classList.remove('hidden');
}

function updateCartUI() {
    const countEl = document.getElementById('cart-count');
    const itemsEl = document.getElementById('cart-items');
    const totalEl = document.getElementById('cart-total-price');

    if (countEl) {
        countEl.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    }
    if (itemsEl && totalEl) {
        itemsEl.innerHTML = '';
        let total = 0;
        if (cart.length === 0) {
            itemsEl.innerHTML = '<p class="muted-text">Your ArtShop cart is empty.</p>';
        }
        cart.forEach(item => {
            total += item.price * item.quantity;
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <span><strong>${item.name}</strong> × ${item.quantity}</span>
                <span>${item.price * item.quantity} KGS <button class="remove-item" onclick="removeFromCart(${item.id})">✕</button></span>
            `;
            itemsEl.appendChild(div);
        });
        totalEl.textContent = total;
    }
}

// 1. Загрузка товаров на главной странице
const container = document.getElementById('products-container');
if (container) {
    fetch('/api/products')
        .then(res => res.json())
        .then(products => {
            allProducts = products;
            products.forEach(item => {
                const card = document.createElement('div');
                card.className = 'card';
                card.innerHTML = `
                    <div>
                        <img src="${item.image_url}" alt="${item.name}">
                        <div class="card-body">
                            <span class="badge">${item.category}</span>
                            <h3>${item.name}</h3>
                            <p>${item.description}</p>
                        </div>
                    </div>
                    <div class="card-bottom">
                        <span class="price">${item.price} KGS</span>
                        <div class="card-actions">
                            <button class="outline-btn" onclick="openProductModal(${item.id})">View</button>
                            <button class="burgundy-btn" onclick="addToCart(${item.id})">+ Add to Cart</button>
                        </div>
                    </div>
                `;
                container.appendChild(card);
            });
        });

    document.getElementById('close-modal-btn')?.addEventListener('click', () => {
        document.getElementById('product-modal').classList.add('hidden');
    });

    document.getElementById('cart-toggle-btn')?.addEventListener('click', () => {
        document.getElementById('cart-drawer').classList.toggle('hidden');
    });

    document.getElementById('close-cart-btn')?.addEventListener('click', () => {
        document.getElementById('cart-drawer').classList.add('hidden');
    });

    document.getElementById('checkout-btn')?.addEventListener('click', () => {
        if (cart.length === 0) return;
        fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ user_id: currentUser.id, items: cart })
        })
        .then(res => res.json())
        .then(data => {
            cart = [];
            saveCart();
            document.getElementById('order-status').textContent = '✓ ' + data.message;
        });
    });
}

// 2. Регистрация пользователя
const regForm = document.getElementById('register-form');
if (regForm) {
    regForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;

        fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email })
        })
        .then(res => res.json())
        .then(data => {
            currentUser = { id: data.user_id, username: data.username, email: data.email };
            localStorage.setItem('artshop_user', JSON.stringify(currentUser));
            document.getElementById('status-message').textContent = '✓ ' + data.message;
            regForm.reset();
        });
    });
}

// 3. Отдельная страница профиля и заказов
const ordersList = document.getElementById('orders-list');
if (ordersList) {
    document.getElementById('profile-name').textContent = currentUser.username;
    document.getElementById('profile-email').textContent = currentUser.email;
    document.getElementById('avatar-letter').textContent = currentUser.username.charAt(0).toUpperCase();

    fetch(`/api/orders/${currentUser.id}`)
        .then(res => res.json())
        .then(orders => {
            if (orders.length === 0) {
                ordersList.innerHTML = '<p class="muted-text">No purchases yet. Return to Home to explore handmade models & supplies!</p>';
                return;
            }
            ordersList.innerHTML = '';
            orders.forEach(o => {
                const row = document.createElement('div');
                row.className = 'order-row';
                row.innerHTML = `
                    <img src="${o.image_url}" alt="${o.name}">
                    <div>
                        <strong>${o.name}</strong><br>
                        <span class="muted-text">Quantity: ${o.quantity} × ${o.price} KGS = <strong>${o.total} KGS</strong></span>
                    </div>
                `;
                ordersList.appendChild(row);
            });
        });
}

updateCartUI();
