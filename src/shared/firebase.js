export const FIREBASE_SDK_VERSION = "10.12.5";

export async function loadFirebaseSdk() {
  const [app, firestore, auth] = await Promise.all([
    import(`https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-app.js`),
    import(`https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-firestore.js`),
    import(`https://www.gstatic.com/firebasejs/${FIREBASE_SDK_VERSION}/firebase-auth.js`)
  ]);
  return { app, firestore, auth };
}

function shouldUseLocalEmulators(configModule = {}) {
  if (configModule.useProductionFirebaseOnLocalhost === true) return false;
  if (typeof window === "undefined") return false;
  return ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
}

export async function createFirebaseContext(configModule) {
  const { app: appSdk, firestore, auth: authModule } = await loadFirebaseSdk();
  const app = appSdk.initializeApp(configModule.firebaseConfig);
  const auth = authModule.getAuth(app);
  if (shouldUseLocalEmulators(configModule)) {
    firestore.connectFirestoreEmulator(firestore.getFirestore(app), "127.0.0.1", 8080);
    authModule.connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  }
  await authModule.setPersistence(auth, authModule.browserSessionPersistence);
  return { app, firestore, auth, authModule };
}
