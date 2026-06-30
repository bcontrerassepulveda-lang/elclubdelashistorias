const { db, FieldValue } = require("./_firebaseAdmin");

exports.handler = async function () {
  try {
    const ref = db.doc("integrationChecks/netlify-admin-health");

    await ref.set(
      {
        ok: true,
        source: "netlify-functions",
        projectId: process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || "cuentos-b4afc",
        firestoreEmulatorHost: process.env.FIRESTORE_EMULATOR_HOST || null,
        updatedAt: FieldValue.serverTimestamp()
      },
      { merge: true }
    );

    const snap = await ref.get();

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ok: true,
        message: "Netlify Function conect? con Firestore usando Firebase Admin SDK",
        path: ref.path,
        exists: snap.exists,
        data: snap.data()
      })
    };
  } catch (error) {
    return {
      statusCode: 500,
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ok: false,
        message: error.message,
        stack: error.stack
      })
    };
  }
};
