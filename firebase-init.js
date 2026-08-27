(function () {
    const config = window.karachiMartFirebaseConfig;
    const configured = config && !Object.values(config).some(value => value.includes('PASTE_YOUR'));
    if (configured) {
        firebase.initializeApp(config);
        window.karachiMartFirebaseReady = true;
    } else {
        window.karachiMartFirebaseReady = false;
    }
})();