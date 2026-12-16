let cart = JSON.parse(localStorage.getItem('atelier_cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('atelier_user')) || { id: 1, username: 'Guest Creator', email: 'guest@atelier.com' };

function saveCart() {
    localStorage.setItem('atelier_cart', JSON.stringify(cart));
    updateCartUI();
}

function addToCart(id, name, price) {
    const existing = cart.find(item => item.id === id);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({ id, name, price, quantity: 1 });
    }
    saveCart();
    document.getElementById('cart-drawer')?.classList.remove('hidden');
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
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
            itemsEl.innerHTML = '<p>Your basket is empty.</p>';
        }
        cart.forEach(item => {
            total += item.price * item.quantity;
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <span>${item.name} (x${item.quantity})</span>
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
            products.forEach(item => {
                const card = document.createElement('div');
                card.className = 'card';
                card.innerHTML = `
                    <img src="${item.image_url}" alt="${item.name}">
                    <div class="card-body">
                        <span class="badge">${item.category}</span>
                        <h3>${item.name}</h3>
                        <p>${item.description}</p>
                    </div>
                    <div class="card-footer">
                        <span class="price">${item.price} KGS</span>
                        <button class="add-btn" onclick="addToCart(${item.id}, '${item.name.replace(/'/g, "\\'")}', ${item.price})">+ To Basket</button>
                    </div>
                `;
                container.appendChild(card);
            });
        });

    // Открытие / закрытие корзины и покупка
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
            document.getElementById('order-status').textContent = '✓ ' + data.message + ' View it in My Profile!';
        });
    });
}

// 2. Регистрация нового пользователя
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
            localStorage.setItem('atelier_user', JSON.stringify(currentUser));
            document.getElementById('status-message').textContent = '✓ ' + data.message + ' Go to My Profile!';
            regForm.reset();
        });
    });
}

// 3. Страница профиля и история заказов
const ordersList = document.getElementById('orders-list');
if (ordersList) {
    document.getElementById('profile-name').textContent = currentUser.username;
    document.getElementById('profile-email').textContent = currentUser.email;

    fetch(`/api/orders/${currentUser.id}`)
        .then(res => res.json())
        .then(orders => {
            if (orders.length === 0) {
                ordersList.innerHTML = '<p>No orders yet. Add some miniatures or craft supplies to your basket!</p>';
                return;
            }
            ordersList.innerHTML = '';
            orders.forEach(o => {
                const row = document.createElement('div');
                row.className = 'order-row';
                row.innerHTML = `<strong>${o.name}</strong> — ${o.quantity} pcs × ${o.price} KGS = <strong>${o.total} KGS</strong>`;
                ordersList.appendChild(row);
            });
        });
}

updateCartUI();
