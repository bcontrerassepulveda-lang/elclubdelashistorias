# Cuentos Colaborativos

Aplicación web para crear cuentos, guardar archivos adjuntos, ver todos los cuentos guardados, compartir cuentos y mostrar cuántas personas están online.

## Probar

Abre `index.html` en el navegador. Sin Firebase, la app funciona en modo local con `localStorage`.

## Activar Firebase

1. Crea un proyecto en Firebase.
2. Activa Firestore Database.
3. Copia `firebase-config.example.js` como `firebase-config.js`.
4. Pega la configuración de tu app web Firebase en `firebase-config.js`.
5. Publica esta carpeta en Firebase Hosting, Netlify, Vercel o el hosting que prefieras.

## Reglas sugeridas de Firestore

```txt
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /stories/{storyId} {
      allow read, create: if true;
      allow update: if request.resource.data.diff(resource.data).affectedKeys()
        .hasOnly(['ratingSum', 'ratingCount', 'comments']);
      allow delete: if false;
    }
    match /presence/{visitorId} {
      allow read, write: if true;
    }
  }
}
```

## Google Drive

Pega el enlace de la carpeta específica en `driveFolderUrl` dentro de `firebase-config.js`.

Para subir automáticamente al Drive con el mismo clic de `Guardar archivo`, usa `drive-upload-apps-script.js` como Apps Script, publícalo como Web App y pega la URL publicada en `driveUploadEndpoint`.

Los archivos adjuntos no usan Firebase Storage, así no necesitas activar Blaze solo por archivos. La subida automática directa a una carpeta de Drive no se puede hacer solo con un enlace público de carpeta. Para eso hace falta una de estas opciones:

- Un formulario de solicitud de archivos de Google Drive.
- OAuth de Google en el navegador.
- Una función backend, por ejemplo Firebase Cloud Functions, que reciba el archivo y lo suba a Drive con la API oficial.
