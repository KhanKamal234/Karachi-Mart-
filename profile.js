document.addEventListener('DOMContentLoaded', () => {
    const name = localStorage.getItem('karachiMartUser');
    const email = localStorage.getItem('karachiMartEmail');
    if (!name) {
        window.location.href = 'login.html';
        return;
    }
    document.getElementById('profile-name').textContent = name;
    document.getElementById('profile-email').textContent = email || 'Karachi Mart customer';
    setProfileAvatar(name, localStorage.getItem('karachiMartPhoto'));
    setupPhotoPreview();
    document.getElementById('profile-date').textContent = localStorage.getItem('karachiMartJoinDate') || 'Karachi Mart member';
    if (window.karachiMartFirebaseReady) {
        document.getElementById('photo-status').textContent = 'Checking your secure account...';
        firebase.auth().onAuthStateChanged(user => {
            if (user) {
                loadUserProfile(name, user);
                loadPurchaseHistory(user);
                setupPhotoControls(name, user);
            } else {
                document.getElementById('photo-status').textContent = 'Please log in again to manage your profile photo.';
                loadPurchaseHistory(null);
            }
        });
    } else {
        loadPurchaseHistory(null);
        document.getElementById('photo-status').textContent = 'Firebase setup is incomplete.';
    }
    document.getElementById('profile-logout').addEventListener('click', async () => {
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
});

function loadUserProfile(name, user) {
    if (!user) return;
    try {
            firebase.firestore().collection('users').doc(user.uid).onSnapshot(profile => {
            if (!profile.exists) return;
            const data = profile.data();
            document.getElementById('profile-name').textContent = data.name || name;
            document.getElementById('profile-email').textContent = data.email || localStorage.getItem('karachiMartEmail') || 'Karachi Mart customer';
            if (data.photoUrl) {
                localStorage.setItem('karachiMartPhoto', data.photoUrl);
                setProfileAvatar(data.name || name, data.photoUrl);
            } else {
                localStorage.removeItem('karachiMartPhoto');
                setProfileAvatar(data.name || name, null);
            }
        }, () => console.error('Could not load profile data in real time.'));
    } catch (error) {
        console.error('Could not load profile photo:', error);
    }
}

function setProfileAvatar(name, photoUrl) {
    const avatar = document.getElementById('profile-avatar');
    if (photoUrl) {
        avatar.textContent = '';
        avatar.style.backgroundImage = `url("${photoUrl}")`;
        avatar.classList.add('has-photo');
    } else {
        avatar.textContent = name.slice(0, 2).toUpperCase();
        avatar.style.backgroundImage = '';
        avatar.classList.remove('has-photo');
    }
}

function setupPhotoControls(name, user) {
    const input = document.getElementById('profile-photo');
    const status = document.getElementById('photo-status');
    input.addEventListener('change', async () => {
        const file = input.files[0];
        if (!file) return;
        if (!user || typeof firebase.storage !== 'function') {
            status.textContent = 'Please enable Firebase Storage and sign in again.';
            input.value = '';
            return;
        }
        if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) {
            status.textContent = 'Choose a JPG, PNG or WebP image up to 5 MB.';
            input.value = '';
            return;
        }
        status.textContent = 'Uploading photo...';
        try {
            const photoRef = firebase.storage().ref(`users/${user.uid}/profile`);
            await photoRef.put(file, { contentType: file.type });
            const photoUrl = await photoRef.getDownloadURL();
            await firebase.firestore().collection('users').doc(user.uid).set({ photoUrl }, { merge: true });
            localStorage.setItem('karachiMartPhoto', photoUrl);
            setProfileAvatar(name, photoUrl);
            status.textContent = 'Profile photo updated successfully.';
        } catch (error) {
            status.textContent = 'Photo upload failed. Check Firebase Storage setup.';
        }
        input.value = '';
    });

    document.getElementById('remove-photo').addEventListener('click', async () => {
        if (!user) return;
        try {
            await firebase.storage().ref(`users/${user.uid}/profile`).delete();
        } catch (error) {
            if (error.code !== 'storage/object-not-found') return;
        }
        await firebase.firestore().collection('users').doc(user.uid).set({ photoUrl: null }, { merge: true });
        localStorage.removeItem('karachiMartPhoto');
        setProfileAvatar(name, null);
        status.textContent = 'Profile photo removed.';
    });
}

async function loadPurchaseHistory(user) {
    const historyList = document.getElementById('order-history-list');
    const localOrder = JSON.parse(localStorage.getItem('karachiMartOrder') || 'null');
    let orders = localOrder ? [localOrder] : [];
    if (user) {
        try {
            firebase.firestore().collection('orders').where('userId', '==', user.uid).onSnapshot(snapshot => {
                orders = snapshot.docs.map(doc => doc.data());
                orders.sort((first, second) => second.id.localeCompare(first.id));
                renderPurchaseHistory(orders, historyList);
            }, () => {
                historyList.innerHTML = '<p class="history-loading">Purchase history is temporarily unavailable.</p>';
            });
            return;
        } catch (error) {
            historyList.innerHTML = '<p class="history-loading">Purchase history is temporarily unavailable.</p>';
        }
    }

    renderPurchaseHistory(orders, historyList);
}

function renderPurchaseHistory(orders, historyList) {
    const total = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    document.getElementById('total-orders').textContent = orders.length;
    document.getElementById('total-purchases').textContent = `Rs. ${total.toLocaleString()}`;
    historyList.innerHTML = orders.length ? orders.map(order => `
        <div class="history-row">
            <div><strong>${escapeHtml(order.id)}</strong><span>${escapeHtml(order.date)}</span><span class="status-badge status-${(order.status || 'Pending').toLowerCase().replaceAll(' ', '-')}" >${escapeHtml(order.status || 'Pending')}</span></div>
            <div><span>${order.items.reduce((sum, item) => sum + item.quantity, 0)} items</span><strong>Rs. ${Number(order.total).toLocaleString()}</strong><span>${order.estimatedDelivery || 'Delivery update soon'}</span></div>
        </div>`).join('') : '<p class="history-loading">No purchases yet. Your completed orders will appear here.</p>';
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>'"]/g, character => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;'
    }[character]));
}

function setupPhotoPreview() {
    const avatar = document.getElementById('profile-avatar');
    const input = document.getElementById('profile-photo');
    const modal = document.getElementById('photo-modal');
    const preview = document.getElementById('photo-preview');
    const closeButton = document.getElementById('close-photo-modal');

    avatar.addEventListener('click', () => {
        const photoUrl = localStorage.getItem('karachiMartPhoto');
        if (!photoUrl) {
            input.click();
            return;
        }
        preview.src = photoUrl;
        modal.hidden = false;
    });

    const closeModal = () => {
        modal.hidden = true;
        preview.removeAttribute('src');
    };

    closeButton.addEventListener('click', closeModal);
    modal.addEventListener('click', event => {
        if (event.target === modal) closeModal();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !modal.hidden) closeModal();
    });
}
