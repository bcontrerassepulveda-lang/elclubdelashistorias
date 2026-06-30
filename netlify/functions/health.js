exports.handler = async function () {
  return {
    statusCode: 200,
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      ok: true,
      service: "netlify-functions",
      message: "Netlify Functions funcionando correctamente",
      timestamp: new Date().toISOString()
    })
  };
};
