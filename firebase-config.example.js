// Copia este archivo como firebase-config.js y pega tu configuración real.
// En Firebase Console: Configuración del proyecto > Tus apps > SDK setup.
export const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_PROYECTO.firebaseapp.com",
  projectId: "TU_PROYECTO",
  storageBucket: "TU_PROYECTO.appspot.com",
  messagingSenderId: "000000000000",
  appId: "1:000000000000:web:0000000000000000000000"
};

// Pega aquí el enlace de la carpeta específica de Google Drive.
// La app mostrará el botón "Abrir Drive". La subida automática a Drive
// requiere OAuth o un backend/API intermedia de Google.
export const driveFolderUrl = "";

// Para subir automáticamente al Drive con el mismo clic de "Guardar archivo",
// pega aquí la URL de una API propia, Apps Script Web App o Firebase Function
// que reciba un FormData y suba el archivo/cuento a Google Drive.
export const driveUploadEndpoint = "";
