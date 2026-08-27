document.addEventListener('DOMContentLoaded', () => {
    const itemsContainer = document.getElementById('cart-items');
    const summary = document.getElementById('cart-summary');

    const render = () => {
        const cart = getCart();

        if (!cart.length) {
            itemsContainer.innerHTML = `
                <div class="empty-cart">
                    <i class="fa-solid fa-basket-shopping"></i>
                    <h2>Your cart is empty</h2>
                    <p>Add your daily groceries to get started.</p>
                    <a class="shop-btn" href="index.html">Browse products</a>
                </div>`;
            summary.innerHTML = '';
            return;
        }

        itemsContainer.innerHTML = cart.map(item => `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}">
                <div class="cart-item-info">
                    <h3>${item.name}</h3>
                    ${item.offerLabel ? `<span class="cart-offer">${item.offerLabel}</span>` : ''}
                    <p>Rs. ${item.price.toLocaleString()} each</p>
                </div>
                <div class="quantity-controls">
                    <button data-action="decrease" data-id="${item.id}" type="button">-</button>
                    <strong>${item.quantity}</strong>
                    <button data-action="increase" data-id="${item.id}" type="button">+</button>
                </div>
                <strong class="item-total">Rs. ${(item.price * item.quantity).toLocaleString()}</strong>
                <button class="remove-item" data-action="remove" data-id="${item.id}" type="button" aria-label="Remove ${item.name}">
                    <i class="fa-solid fa-trash"></i>
                </button>
            </div>`).join('');

        const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
        const delivery = subtotal >= 2000 ? 0 : 150;

        summary.innerHTML = `
            <div>
                <span>Subtotal</span>
                <strong>Rs. ${subtotal.toLocaleString()}</strong>
            </div>
            <div>
                <span>Delivery</span>
                <strong>${delivery ? `Rs. ${delivery}` : 'Free'}</strong>
            </div>
            <div class="total-row">
                <span>Total</span>
                <strong>Rs. ${(subtotal + delivery).toLocaleString()}</strong>
            </div>
            <a class="checkout-btn" href="checkout.html">
                Proceed to Billing <i class="fa-solid fa-arrow-right"></i>
            </a>`;

        itemsContainer.querySelectorAll('[data-action]').forEach(button => button.addEventListener('click', () => {
            const id = Number(button.dataset.id);
            const updated = getCart();
            const item = updated.find(entry => entry.id === id);

            if (button.dataset.action === 'remove') {
                saveCart(updated.filter(entry => entry.id !== id));
                render();
                updateCartCount();
                return;
            }
            if (button.dataset.action === 'increase') item.quantity += 1;
            if (button.dataset.action === 'decrease') item.quantity -= 1;

            saveCart(updated.filter(entry => entry.quantity > 0));
            render();
            updateCartCount();
        }));
    };

    render();
    updateCartCount();
});