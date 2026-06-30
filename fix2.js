const fs = require('fs');
let lines = fs.readFileSync('index.html', 'utf8').split(/\r?\n/);

let startIndex = -1;
let endIndex = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('<div class="story-score-row">') && lines[i+1].includes('stars-display') && lines[i+2].includes('rating-summary') && lines[i+3].includes('delete-story-button')) {
    startIndex = i;
    endIndex = i + 4;
    break;
  }
}

if (startIndex !== -1) {
  const replacement = `        <div class="story-score-row">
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
        </div>`.split('\n');
  
  lines.splice(startIndex, endIndex - startIndex + 1, ...replacement);
  fs.writeFileSync('index.html', lines.join('\n'), 'utf8');
  console.log('Fixed index.html!');
} else {
  console.log('Target not found in index.html');
}

let appLines = fs.readFileSync('app.js', 'utf8').split(/\r?\n/);
startIndex = -1;
endIndex = -1;
for (let i = 0; i < appLines.length; i++) {
  if (appLines[i].includes('const readBtn = node.querySelector(".read-story-button");') && appLines[i+1].includes('readBtn.addEventListener("click"')) {
    startIndex = i;
    endIndex = i + 4;
    break;
  }
}

if (startIndex !== -1) {
  const replaceApp = `    const readBtn = node.querySelector(".read-story-button");
    readBtn.addEventListener("click", event => {
      event.stopPropagation();
      openStoryDialog(story.id);
    });

    const magicBtn = node.querySelector(".read-magic-book-button");
    if (magicBtn) {
      magicBtn.addEventListener("click", event => {
        event.stopPropagation();
        openMagicBook(story.id);
      });
    }`.split('\n');
  
  appLines.splice(startIndex, endIndex - startIndex + 1, ...replaceApp);
  fs.writeFileSync('app.js', appLines.join('\n'), 'utf8');
  console.log('Updated app.js');
} else {
  console.log('Target not found in app.js');
}
