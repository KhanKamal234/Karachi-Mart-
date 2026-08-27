document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('billing-form');
    const paymentDetails = document.getElementById('mobile-payment-details');
    const savedAddress = JSON.parse(localStorage.getItem('karachiMartAddress') || 'null');

    if (savedAddress) {
        document.getElementById('billing-name').value = savedAddress.name || localStorage.getItem('karachiMartUser') || '';
        document.getElementById('billing-phone').value = savedAddress.phone || '';
        document.getElementById('billing-area').value = savedAddress.area || '';
        document.getElementById('billing-address').value = savedAddress.address || '';
    }

    if (window.emailjs && window.karachiMartEmailConfig) {
        emailjs.init({ publicKey: window.karachiMartEmailConfig.publicKey });
    }

    form.querySelectorAll('input[name="payment"]').forEach(input => {
        input.addEventListener('change', () => {
            paymentDetails.hidden = !['EasyPaisa', 'JazzCash'].includes(input.value);
        });
    });

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const cart = getCart();

        if (!cart.length) return;

        const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
        const delivery = subtotal >= 2000 ? 0 : 150;
        const order = {
            id: `KM-${Date.now().toString().slice(-6)}`,
            date: new Date().toLocaleString('en-PK'),
            items: cart,
            subtotal,
            delivery,
            total: subtotal + delivery,
            customer: {
                name: document.getElementById('billing-name').value.trim(),
                phone: document.getElementById('billing-phone').value.trim(),
                area: document.getElementById('billing-area').value,
                address: document.getElementById('billing-address').value.trim()
            },
            payment: form.querySelector('input[name="payment"]:checked').value,
            status: 'Pending',
            estimatedDelivery: '30-45 minutes'
        };

        if (document.getElementById('save-address').checked) {
            localStorage.setItem('karachiMartAddress', JSON.stringify(order.customer));
        }

        const user = window.karachiMartFirebaseReady ? firebase.auth().currentUser : null;
        if (user) {
            try {
                await firebase.firestore().collection('orders').doc(order.id).set({
                    ...order,
                    userId: user.uid,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp()
                });
            } catch (error) {
                console.error('Could not save order history:', error);
            }
        }

        let emailSent = false;
        if (window.emailjs && window.karachiMartEmailConfig) {
            const orderItems = cart.map(item => `${item.name} x ${item.quantity} - Rs. ${item.price * item.quantity}`).join('\n');
            try {
                await emailjs.send(window.karachiMartEmailConfig.serviceId, window.karachiMartEmailConfig.templateId, {
                    to_email: window.karachiMartEmailConfig.recipientEmail,
                    customer_name: order.customer.name,
                    customer_phone: order.customer.phone,
                    customer_area: order.customer.area,
                    customer_address: order.customer.address,
                    order_id: order.id,
                    order_date: order.date,
                    order_items: orderItems,
                    subtotal: order.subtotal.toLocaleString(),
                    delivery: order.delivery ? order.delivery.toLocaleString() : 'Free',
                    total: order.total.toLocaleString(),
                    payment_method: order.payment
                });
                emailSent = true;
            } catch (error) {
                console.error('Order saved, but confirmation email failed:', error);
            }
        }

        localStorage.setItem('karachiMartOrder', JSON.stringify(order));
        sessionStorage.setItem('karachiMartEmailStatus', emailSent
            ? 'Order confirmation automatically sent to kamiiikhan234@gmail.com.'
            : 'Order placed. Email service could not send the confirmation yet.');
        localStorage.removeItem('karachiMartCart');
        window.location.href = 'bill.html';
    });
});