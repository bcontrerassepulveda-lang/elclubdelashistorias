const { auth } = require("./_firebaseAdmin");

exports.handler = async function (event) {
  try {
    if (event.httpMethod !== "POST") {
      return {
        statusCode: 405,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ok: false, message: "Metodo no permitido" })
      };
    }

    const header = event.headers.authorization || event.headers.Authorization || "";

    if (!header.startsWith("Bearer ")) {
      return {
        statusCode: 401,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ok: false, message: "Falta Authorization Bearer token" })
      };
    }

    const token = header.slice("Bearer ".length);
    const decoded = await auth.verifyIdToken(token);

    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ok: true,
        uid: decoded.uid,
        email: decoded.email || null,
        name: decoded.name || null,
        auth_time: decoded.auth_time || null
      })
    };
  } catch (error) {
    return {
      statusCode: 401,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ok: false,
        message: error.message
      })
    };
  }
};
