# Firebase setup

1. Open [Firebase Console](https://console.firebase.google.com/) and create a project for Karachi Mart.
2. Add a Web app and copy its configuration into `firebase-config.js`.
3. In Authentication, enable **Email/Password** sign-in.
4. Create a Firestore database in production mode.
5. Publish the rules from `firestore.rules`.
6. In Storage, click **Get started**, then publish the rules from `storage.rules`.

After setup, every signup creates a secure Firebase Auth account and saves the user's name, email, UID, and creation date in Firestore under `users`. View the data in Firebase Console. Passwords are managed by Firebase and are never stored in this project or emailed.