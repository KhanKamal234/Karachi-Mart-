const signupForm = document.querySelector('.login-form');
const passwordInput = document.getElementById('signup-password');
const confirmPasswordInput = document.getElementById('confirm-password');

signupForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!window.karachiMartFirebaseReady) {
        alert('Firebase setup is incomplete. Add your Firebase config in firebase-config.js.');
        return;
    }
    if (passwordInput.value.length < 6) {
        alert('Password must be at least 6 characters long.');
        return;
    }
    if (passwordInput.value !== confirmPasswordInput.value) {
        alert('Passwords do not match.');
        return;
    }

    const button = signupForm.querySelector('button');
    button.disabled = true;
    try {
        const name = document.getElementById('fullname').value.trim();
        const email = document.getElementById('signup-email').value.trim().toLowerCase();
        const result = await firebase.auth().createUserWithEmailAndPassword(email, passwordInput.value);
        await firebase.firestore().collection('users').doc(result.user.uid).set({
            uid: result.user.uid,
            name,
            email,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        localStorage.setItem('karachiMartUser', name);
        localStorage.setItem('karachiMartEmail', email);
        localStorage.setItem('karachiMartJoinDate', new Date().toLocaleDateString('en-PK'));
        window.location.href = 'index.html';
    } catch (error) {
        alert(error.code === 'auth/email-already-in-use' ? 'This email already has an account.' : error.message);
        button.disabled = false;
    }
});