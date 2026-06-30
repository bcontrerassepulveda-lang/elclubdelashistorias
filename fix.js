const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const brokenHtml = '<div class="story-score-row">\n          <div class="stars-display" aria-label="Votos del cuento"></div>\n          <span class="rating-summary"></span>\n          <button class="delete-story-button delete-button danger-btn" type="button" hidden>Eliminar cuento</button>\n        </div>';
const fixedHtml = `        <div class="story-score-row">
          <div class="stars-display" aria-label="Votos del cuento"></div>
          <span class="rating-summary"></span>
          <div class="rating-question">
            <p>&iquest;Cu&aacute;ntas estrellas le das a este cuento?</p>
            <div class="rating-options" aria-label="Puntuar cuento"></div>
          </div>
        </div>
        <div class="card-actions-row">
          <button class="read-story-button" type="button">Leer cuento</button>
          <button class="read-magic-book-button" type="button" data-open-magic="">Leer en libro m&aacute;gico</button>
          <button class="info-story-button secondary-button compact-button" type="button" hidden>Ver detalles</button>
          <button class="feedback-story-button secondary-button compact-button" type="button" hidden>Agregar retroalimentaci&oacute;n</button>
          <button class="report-story-button secondary-button compact-button" type="button" hidden>Reportar a administrador</button>
          <button class="delete-story-button delete-button danger-btn" type="button" hidden>Eliminar cuento</button>
        </div>`;

if (html.includes(brokenHtml)) {
  html = html.replace(brokenHtml, fixedHtml);
  fs.writeFileSync('index.html', html, 'utf8');
  console.log('Fixed index.html');
} else {
  console.log('Broken HTML not found in index.html, maybe already fixed?');
}

let appJs = fs.readFileSync('app.js', 'utf8');
const searchAppJs = `    const readBtn = node.querySelector(".read-story-button");
    readBtn.addEventListener("click", event => {
      event.stopPropagation();
      openStoryDialog(story.id);
    });`;

const replaceAppJs = searchAppJs + `
    
    const magicBtn = node.querySelector(".read-magic-book-button");
    if (magicBtn) {
      magicBtn.addEventListener("click", event => {
        event.stopPropagation();
        openMagicBook(story.id);
      });
    }`;

if (appJs.includes(searchAppJs) && !appJs.includes('const magicBtn = node.querySelector(".read-magic-book-button");')) {
  appJs = appJs.replace(searchAppJs, replaceAppJs);
  fs.writeFileSync('app.js', appJs, 'utf8');
  console.log('Updated app.js');
} else {
  console.log('Could not find target in app.js or already updated');
}
