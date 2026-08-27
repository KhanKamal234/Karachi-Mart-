const loginForm = document.querySelector('.login-form');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const emailError = document.getElementById('email-error');
const passwordError = document.getElementById('password-error');
const forgotPasswordLink = document.getElementById('forgot-password');

loginForm.addEventListener('submit', async function (event) {
	event.preventDefault();
	emailError.textContent = '';
	passwordError.textContent = '';

	if (!emailInput.value.trim()) {
		emailError.textContent = 'Please enter your email.';
		return;
	}

	if (passwordInput.value.length < 6) {
		passwordError.textContent = 'Password must be at least 6 characters.';
		return;
	}

	if (!window.karachiMartFirebaseReady) {
		alert('Firebase setup is incomplete. Add your Firebase config in firebase-config.js.');
		return;
	}

	const button = loginForm.querySelector('button');
	button.disabled = true;
	try {
		const result = await firebase.auth().signInWithEmailAndPassword(emailInput.value.trim().toLowerCase(), passwordInput.value);

		// Authentication is enough to sign in. A missing or unavailable Firestore
		// profile must not turn a successful login into a failed one.
		localStorage.setItem('karachiMartUser', result.user.email);
		localStorage.setItem('karachiMartEmail', result.user.email);
		window.location.href = 'index.html';
	} catch (error) {
		const messages = {
			'auth/invalid-credential': 'Email or password is incorrect.',
			'auth/user-not-found': 'No account exists with this email.',
			'auth/wrong-password': 'Email or password is incorrect.',
			'auth/invalid-email': 'Enter a valid email address.',
			'auth/user-disabled': 'This account has been disabled.',
			'auth/too-many-requests': 'Too many attempts. Please try again later.'
		};
		passwordError.textContent = messages[error.code] || 'Login failed. Check your internet connection and try again.';
		button.disabled = false;
	}
});

forgotPasswordLink.addEventListener('click', async event => {
	event.preventDefault();
	emailError.textContent = '';
	const email = emailInput.value.trim().toLowerCase();
	if (!email) {
		emailError.textContent = 'Enter your email first to reset your password.';
		emailInput.focus();
		return;
	}
	if (!emailInput.checkValidity()) {
		emailError.textContent = 'Enter a valid email address.';
		emailInput.focus();
		return;
	}
	if (!window.karachiMartFirebaseReady) {
		alert('Firebase setup is incomplete. Add your Firebase config in firebase-config.js.');
		return;
	}
	forgotPasswordLink.style.pointerEvents = 'none';
	forgotPasswordLink.textContent = 'Sending reset link...';
	try {
		await firebase.auth().sendPasswordResetEmail(email);
		emailError.textContent = 'Reset link sent. Check your inbox and spam folder.';
	} catch (error) {
		const messages = {
			'auth/user-not-found': 'No account exists with this email. Please sign up first.',
			'auth/invalid-email': 'Enter a valid email address.',
			'auth/operation-not-allowed': 'Enable Email/Password sign-in in Firebase Authentication.',
			'auth/too-many-requests': 'Too many attempts. Please try again later.'
		};
		emailError.textContent = messages[error.code] || 'Reset link could not be sent. Check Firebase settings.';
	}
	forgotPasswordLink.style.pointerEvents = '';
	forgotPasswordLink.textContent = 'Forgot Password?';
});
