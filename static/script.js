fetch('/api/products')
    .then(response => response.json())
    .then(products => {
        const container = document.getElementById('products-container');
        products.forEach(item => {
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div class="placeholder-img">Фото</div>
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <strong>${item.price} ₽</strong>
            `;
            container.appendChild(card);
        });
    });
