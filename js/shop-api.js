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
document.getElementById('orders-list').innerHTML = 'No orders yet.';
statusMsg.style.color = '#333';
statusMsg.textContent = 'Вы вышли из аккаунта (режим гостя).';
});
function loadOrders(userId) {
const targetId = userId || 1;
fetch(/api/orders/${targetId})
.then(res => res.json())
.then(orders => {
const list = document.getElementById('orders-list');
if (!orders.length) {
list.innerHTML = 'No orders yet.';
return;
}
list.innerHTML = orders.map(o => <div style="padding:8px 0; border-bottom:1px solid #eee;"> <strong>${o.name}</strong> — ${o.quantity} шт. | ${o.total} KGS </div>).join('');
});
}
loadOrders(currentUser.id);
}
});
