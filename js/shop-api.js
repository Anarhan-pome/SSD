// Load products if we are on index.html
const container = document.getElementById('products-container');
if (container) {
    fetch('/api/products')
        .then(response => response.json())
        .then(products => {
            products.forEach(item => {
                const card = document.createElement('div');
                card.className = 'card';
                card.innerHTML = `
                    <h3>${item.name}</h3>
                    <p>${item.description}</p>
                    <p class="price">${item.price} KGS</p>
                `;
                container.appendChild(card);
            });
        });
}

// Handle registration if we are on register.html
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
        .then(response => response.json())
        .then(data => {
            document.getElementById('status-message').textContent = data.message;
            regForm.reset();
        });
    });
}
