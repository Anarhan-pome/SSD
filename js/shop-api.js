    // --- 2. ПРОФИЛЬ, РЕДАКТИРОВАНИЕ И ЗАКАЗЫ (profile.html) ---
    const profileBox = document.getElementById('profile-info');
    const editForm = document.getElementById('edit-profile-form');
    const ordersList = document.getElementById('orders-list');

    if (profileBox) {
        if (!currentUser) {
            profileBox.innerHTML = '<p>Вы не вошли в аккаунт. <a href="register.html">Зарегистрироваться</a></p>';
        } else {
            profileBox.innerHTML = `
                <p><strong>Name:</strong> <span id="display-name">${currentUser.username}</span></p>
                <p><strong>Email:</strong> <span id="display-email">${currentUser.email}</span></p>
                <button id="logout-btn" class="burgundy-btn">Log Out</button>
            `;

            document.getElementById('logout-btn').addEventListener('click', () => {
                localStorage.removeItem('artshop_user');
                window.location.href = 'register.html';
            });

            // Показываем форму редактирования и подставляем текущие значения
            if (editForm) {
                editForm.style.display = 'block';
                document.getElementById('edit-username').value = currentUser.username;
                document.getElementById('edit-email').value = currentUser.email;

                editForm.addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const newUsername = document.getElementById('edit-username').value;
                    const newEmail = document.getElementById('edit-email').value;
                    const editStatus = document.getElementById('edit-status');

                    try {
                        const res = await fetch(`/api/user/${currentUser.user_id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ username: newUsername, email: newEmail })
                        });
                        const data = await res.json();

                        if (res.ok) {
                            // Обновляем данные в браузере и на странице
                            localStorage.setItem('artshop_user', JSON.stringify({
                                user_id: data.user_id,
                                username: data.username,
                                email: data.email
                            }));
                            document.getElementById('display-name').textContent = data.username;
                            document.getElementById('display-email').textContent = data.email;
                            editStatus.style.color = 'green';
                            editStatus.textContent = data.message;
                        } else {
                            editStatus.style.color = 'red';
                            editStatus.textContent = data.error || 'Ошибка обновления';
                        }
                    } catch (err) {
                        editStatus.style.color = 'red';
                        editStatus.textContent = 'Ошибка соединения с сервером';
                    }
                });
            }

            // Загружаем заказы пользователя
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
