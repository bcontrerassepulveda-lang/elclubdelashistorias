const fs = require('fs');

let appJs = fs.readFileSync('app.js', 'utf8');

const codeToInject = `

function closeMagicBook() {
  if (!els.magicBookDialog?.open) return;
  els.magicBookDialog.close();
  if (els.magicBookFrame) els.magicBookFrame.srcdoc = "";
}

els.closeMagicBookBtn?.addEventListener("click", closeMagicBook);
els.magicBookDialog?.addEventListener("close", () => {
  if (els.magicBookFrame) els.magicBookFrame.srcdoc = "";
  document.body.classList.remove("tool-modal-open");
});

async function openMagicBook(storyId) {
  const story = state.stories.find(s => s.id === storyId);
  if (!story) return;

  const stats = normalizeStudentStats(state.studentStats || getEmptyStudentStats());
  const equippedBookId = stats.equippedMagicBook || "libro_historico_sepia";
  const reward = CLUB_STORE_REWARDS.find(r => r.id === equippedBookId) || CLUB_STORE_REWARDS.find(r => r.id === "libro_historico_sepia");
  const assetUrl = reward ? reward.asset : "assets/libros-3d/libro_historico_sepia.html";

  try {
    const response = await fetch(assetUrl);
    if (!response.ok) throw new Error("No se pudo cargar la plantilla del libro mágico");
    let templateHtml = await response.text();

    const title = cleanDisplayText(story.title || "Sin título");
    const author = cleanDisplayText(story.author || "Anónimo");

    // Reemplazar título
    templateHtml = templateHtml.replace(/\\{\\{TITULO\\}\\}/g, escapeHtml(title));
    templateHtml = templateHtml.replace(/\\{\\{SUBTITULO\\}\\}/g, escapeHtml("Por " + author));
    templateHtml = templateHtml.replace(/\\{\\{INSTRUCCION\\}\\}/g, "Usa los botones para leer la historia");

    // Dividir texto en 10 partes
    const words = (cleanDisplayText(story.body || "")).split(/\\s+/);
    const wordsPerPage = Math.ceil(words.length / 10);
    
    for (let i = 1; i <= 10; i++) {
      const start = (i - 1) * wordsPerPage;
      const end = start + wordsPerPage;
      const pageWords = words.slice(start, end);
      const pageText = pageWords.length > 0 ? pageWords.join(" ") : "...";
      
      const regexTitulo = new RegExp(\`\\\\{\\\\{TITULO_PAGINA_\${i}\\\\}\\\\}\`, "g");
      const regexInfo = new RegExp(\`\\\\{\\\\{INFO_PAGINA_\${i}\\\\}\\\\}\`, "g");
      
      templateHtml = templateHtml.replace(regexTitulo, escapeHtml(\`Página \${i}\`));
      templateHtml = templateHtml.replace(regexInfo, escapeHtml(pageText));
    }

    if (els.magicBookDialogTitle) els.magicBookDialogTitle.textContent = reward ? reward.name : "Libro Mágico";
    if (els.magicBookFrame) els.magicBookFrame.srcdoc = templateHtml;
    
    document.body.classList.add("tool-modal-open");
    if (els.magicBookDialog) els.magicBookDialog.showModal();

  } catch (error) {
    console.error("Error abriendo libro mágico", error);
    showPergaminToast("No se pudo cargar el libro mágico.");
  }
}
`;

if (!appJs.includes('function closeMagicBook()')) {
  appJs += codeToInject;
  fs.writeFileSync('app.js', appJs, 'utf8');
  console.log('openMagicBook appended to app.js');
} else {
  console.log('openMagicBook already exists.');
}
