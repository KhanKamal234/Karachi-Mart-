const products = [
    { id: 1, name: 'Chakki Atta (5kg)', category: 'Ration', price: 550, image: 'images/images.jfif' },
    { id: 2, name: 'Milan Basmati Rice (1kg)', category: 'Ration', price: 400, image: 'images/Rice.jfif' },
    { id: 3, name: 'Sufi Canola Cooking Oil (1L)', category: 'Oil & Ghee', price: 550, image: 'images/Cooking oil.jfif' },
    { id: 4, name: 'Olper\'s Milk (1L)', category: 'Dairy & Eggs', price: 300, image: 'images/milk.jpg' },
    { id: 5, name: 'Tapal Danedar Tea (900g)', category: 'Beverages', price: 700, image: 'images/Tapal pic.jpg' },
    { id: 6, name: 'Surf Excel Powder (1kg)', category: 'Cleaning', price: 600, image: 'images/surf.jfif' }
];

const promotions = [
    { id: 101, name: 'Tapal Danedar Tea - Buy 1 Get 1 Free', category: 'Special Offer', price: 700, image: 'images/Tapal pic.jpg', offerLabel: 'Includes 2 packs' },
    { id: 102, name: 'Monthly Rashan Bundle', category: 'Bundle Deal', price: 1899, image: 'images/images.jfif', offerLabel: 'Atta + Rice + Oil + Tea' }
];

const cartKey = 'karachiMartCart';
const getCart = () => JSON.parse(localStorage.getItem(cartKey) || '[]').filter(item => products.some(product => product.id === item.id) || promotions.some(promotion => promotion.id === item.id));
const saveCart = cart => localStorage.setItem(cartKey, JSON.stringify(cart));

function updateCartCount() {
    const count = getCart().reduce((total, item) => total + item.quantity, 0);
    document.querySelectorAll('.cart-count').forEach(element => element.textContent = count);
}

function setAvatar(element, name, photoUrl) {
    if (!element) return;
    if (photoUrl) {
        element.textContent = '';
        element.style.backgroundImage = `url("${photoUrl}")`;
        element.classList.add('has-photo');
    } else {
        element.textContent = name.slice(0, 2).toUpperCase();
        element.style.backgroundImage = '';
        element.classList.remove('has-photo');
    }
}

function addToCart(productId) {
    const product = products.find(item => item.id === productId);
    const cart = getCart();
    const existing = cart.find(item => item.id === productId);
    if (existing) existing.quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    saveCart(cart);
    updateCartCount();
    const button = document.querySelector(`[data-product-id="${productId}"]`);
    if (button) {
        button.textContent = 'Added';
        setTimeout(() => button.textContent = 'Add to Cart', 700);
    }
}

function addPromotionToCart(promotionId) {
    const promotion = promotions.find(item => item.id === promotionId);
    const cart = getCart();
    const existing = cart.find(item => item.id === promotionId);
    if (existing) existing.quantity += 1;
    else cart.push({ ...promotion, quantity: 1 });
    saveCart(cart);
    updateCartCount();
    const button = document.querySelector(`[data-promotion-id="${promotionId}"]`);
    if (button) {
        button.innerHTML = 'Added to Cart <i class="fa-solid fa-check"></i>';
        setTimeout(() => button.innerHTML = promotionId === 101 ? 'Claim Offer - Rs. 700 <i class="fa-solid fa-gift"></i>' : 'Add Bundle - Rs. 1,899 <i class="fa-solid fa-basket-shopping"></i>', 900);
    }
}

function renderProducts(list = products) {
    const container = document.getElementById('product-container');
    if (!container) return;
    container.innerHTML = list.length ? list.map(product => `
        <article class="product-card">
            <div class="product-img-container"><img src="${product.image}" alt="${product.name}" class="product-img"></div>
            <h3>${product.name}</h3>
            <p class="product-category">${product.category}</p>
            <p class="price">Rs. ${product.price.toLocaleString()}</p>
            <button class="add-btn" data-product-id="${product.id}" type="button">Add to Cart</button>
        </article>`).join('') : '<p class="empty-message">No products found. Try another search.</p>';
    container.querySelectorAll('.add-btn').forEach(button => button.addEventListener('click', () => addToCart(Number(button.dataset.productId))));
}

function normalizeSearchText(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartCount();
    const loginLink = document.querySelector('.login-link');
    const savedUser = localStorage.getItem('karachiMartUser');
    const profileMenu = document.getElementById('profile-menu');
    const menuOverlay = document.getElementById('menu-overlay');
    const openProfileMenu = () => {
        if (!savedUser) {
            window.location.href = 'login.html';
            return;
        }
        profileMenu.classList.add('is-open');
        menuOverlay.classList.add('is-visible');
        profileMenu.setAttribute('aria-hidden', 'false');
    };
    loginLink?.addEventListener('click', openProfileMenu);
    if (loginLink && savedUser) {
        loginLink.textContent = `Hi, ${savedUser.split('@')[0]}`;
        document.getElementById('menu-name').textContent = savedUser;
        document.getElementById('menu-email').textContent = localStorage.getItem('karachiMartEmail') || 'Karachi Mart customer';
        setAvatar(document.getElementById('menu-avatar'), savedUser, localStorage.getItem('karachiMartPhoto'));
    }
    document.getElementById('menu-close')?.addEventListener('click', () => {
        profileMenu.classList.remove('is-open');
        menuOverlay.classList.remove('is-visible');
        profileMenu.setAttribute('aria-hidden', 'true');
    });
    menuOverlay?.addEventListener('click', () => document.getElementById('menu-close')?.click());
    document.getElementById('menu-logout')?.addEventListener('click', async () => {
        try {
            if (window.karachiMartFirebaseReady) await firebase.auth().signOut();
        } finally {
            localStorage.removeItem('karachiMartUser');
            localStorage.removeItem('karachiMartEmail');
            localStorage.removeItem('karachiMartJoinDate');
            localStorage.removeItem('karachiMartPhoto');
        }
        window.location.href = 'index.html';
    });
    const search = document.getElementById('product-search');
    const searchForm = document.getElementById('product-search-form');
    const filter = () => {
        const queryWords = normalizeSearchText(search.value).split(' ').filter(Boolean);
        renderProducts(products.filter(product => {
            const productText = normalizeSearchText(`${product.name} ${product.category}`);
            return queryWords.every(word => productText.includes(word));
        }));
    };
    if (search) {
        search.addEventListener('input', filter);
        search.addEventListener('keydown', event => {
            if (event.key === 'Enter') {
                event.preventDefault();
                searchForm?.requestSubmit();
            }
        });
    }
    searchForm?.addEventListener('submit', event => {
        event.preventDefault();
        filter();
        document.querySelector('.products')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    document.querySelector('.shop-btn')?.addEventListener('click', () => {
        document.querySelector('.products')?.scrollIntoView({ behavior: 'smooth' });
    });
    document.querySelectorAll('.promo-btn[data-promotion-id]').forEach(button => {
        button.addEventListener('click', () => addPromotionToCart(Number(button.dataset.promotionId)));
    });
    document.querySelectorAll('.area-btn').forEach(button => button.addEventListener('click', () => {
        document.querySelectorAll('.area-btn').forEach(area => area.classList.remove('active'));
        button.classList.add('active');
        const dropdown = document.querySelector('.area-dropdown');
        if (dropdown && button.textContent.trim() !== 'All areas') {
            const areaName = button.textContent.trim().toLowerCase();
            const option = [...dropdown.options].find(item => item.textContent.toLowerCase().includes(areaName));
            if (option) dropdown.value = option.value;
        }
    }));
    document.querySelectorAll('.category-card').forEach(card => {
        card.addEventListener('click', () => {
            const label = card.querySelector('h3').textContent.trim();
            const category = label === 'Pulses & Rice'
                ? 'Ration'
                : label.replace(/\s*&\s*/g, ' & ').trim();

            if (search) search.value = category;
            renderProducts(products.filter(product => product.category === category));
        });
    });
});
