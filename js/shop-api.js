document.addEventListener('DOMContentLoaded', () => {
    const currentUser = JSON.parse(localStorage.getItem('artshop_user'));

   
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const statusMsg = document.getElementById('status-message');

            try {
                const response = await fetch('/api/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email })
                });
                const result = await response.json();

                if (response.ok) {
                    localStorage.setItem('artshop_user', JSON.stringify({
                        user_id: result.user_id,
                        username: result.username,
                        email: result.email
                    }));
                    statusMsg.style.color = 'green';
                    statusMsg.textContent = result.message;
                    setTimeout(() => {
                        window.location.href = 'profile.html';
                    }, 800);
                } else {
                    statusMsg.style.color = 'red';
                    statusMsg.textContent = result.error || 'Registration error';
                }
            } catch (err) {
                statusMsg.style.color = 'red';
                statusMsg.textContent = 'Server connection error';
            }
        });
    }

   
    const profileName = document.getElementById('profile-username');
    const profileEmail = document.getElementById('profile-email');
    const profileBox = document.getElementById('profile-info');
    const ordersList = document.getElementById('orders-list');

    if (profileBox || ordersList || profileName) {
        if (!currentUser) {
            if (profileBox) {
                profileBox.innerHTML = '<p>You are not logged in. <a href="register.html">Register here</a></p>';
            }
        } else {
            if (profileName) profileName.textContent = currentUser.username;
            if (profileEmail) profileEmail.textContent = currentUser.email;
            if (profileBox) {
                profileBox.innerHTML = `
                    <p><strong>Name:</strong> ${currentUser.username}</p>
                    <p><strong>Email:</strong> ${currentUser.email}</p>
                    <button id="logout-btn" class="burgundy-btn">Log Out</button>
                `;
                document.getElementById('logout-btn').addEventListener('click', () => {
                    localStorage.removeItem('artshop_user');
                    window.location.href = 'register.html';
                });
            }

            if (ordersList) {
                fetch(`/api/orders/${currentUser.user_id}`)
                    .then(res => res.json())
                    .then(orders => {
                        if (!orders.length) {
                            ordersList.innerHTML = '<p>No orders yet.</p>';
                            return;
                        }
                        ordersList.innerHTML = orders.map(item => `
                            <div class="order-card" style="padding:10px; border-bottom:1px solid #ccc;">
                                <strong>${item.name}</strong> — Qty: ${item.quantity} | Total: ${item.total}
                            </div>
                        `).join('');
                    });
            }
        }
    }

  
    const productsContainer = document.getElementById('products-container') || document.querySelector('.products-grid');
    if (productsContainer) {
        fetch('/api/products')
            .then(res => res.json())
            .then(products => {
                productsContainer.innerHTML = products.map(p => `
                    <div class="product-card">
                        ${p.image_url ? `<img src="${p.image_url}" alt="${p.name}">` : ''}
                        <h3>${p.name}</h3>
                        <p>${p.description || ''}</p>
                        <p class="price">${p.price}</p>
                        <button class="burgundy-btn" onclick="orderProduct(${p.id})">Buy Now</button>
                    </div>
                `).join('');
            });
    }
});


async function orderProduct(productId) {
    const user = JSON.parse(localStorage.getItem('artshop_user'));
    if (!user) {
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

