document.addEventListener('DOMContentLoaded', () => {
    const order = JSON.parse(localStorage.getItem('karachiMartOrder') || 'null');

    if (!order) {
        document.getElementById('invoice').innerHTML = `
            <div class="empty-cart">
                <h2>No recent order found</h2>
                <a class="shop-btn" href="index.html">Go to shop</a>
            </div>`;
        return;
    }

    document.getElementById('order-id').textContent = order.id;
    document.getElementById('order-date').textContent = order.date;
    document.getElementById('customer-details').innerHTML = `
        <div>
            <strong>Deliver to</strong>
            <span>${escapeHtml(order.customer.name)}</span>
            <span>${escapeHtml(order.customer.phone)}</span>
            <span>${escapeHtml(order.customer.address)}, ${escapeHtml(order.customer.area)}</span>
        </div>
        <div>
            <strong>Payment</strong>
            <span>${escapeHtml(order.payment)}</span>
            ${['EasyPaisa', 'JazzCash'].includes(order.payment) ? '<span>Account: 0349-5809136</span>' : ''}
        </div>`;
    document.getElementById('invoice-items').innerHTML = `
        <div class="invoice-row invoice-labels"><span>Item</span><span>Qty</span><span>Amount</span></div>
        ${order.items.map(item => `
            <div class="invoice-row">
                <span>${escapeHtml(item.name)}</span>
                <span>${Number(item.quantity)}</span>
                <span>Rs. ${(item.price * item.quantity).toLocaleString()}</span>
            </div>`).join('')}`;
    document.getElementById('invoice-total').innerHTML = `
        <div><span>Subtotal</span><strong>Rs. ${order.subtotal.toLocaleString()}</strong></div>
        <div><span>Delivery</span><strong>${order.delivery ? `Rs. ${order.delivery}` : 'Free'}</strong></div>
        <div class="total-row"><span>Total</span><strong>Rs. ${order.total.toLocaleString()}</strong></div>`;

    document.getElementById('print-bill').addEventListener('click', () => window.print());
    document.getElementById('email-status').textContent = sessionStorage.getItem('karachiMartEmailStatus') || 'Your order confirmation is sent automatically after checkout.';
    sessionStorage.removeItem('karachiMartEmailStatus');
});

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>'"]/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[character]));
}