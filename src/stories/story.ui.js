export function createStoryInfoRow(label, value) {
  const item = document.createElement("div");
  const term = document.createElement("dt");
  const description = document.createElement("dd");
  term.textContent = label;
  description.textContent = value || "-";
  item.append(term, description);
  return item;
}

export function renderStoryInfoContent(container, infoRows = [], teacherReview = "") {
  if (!container) return;
  const infoList = document.createElement("dl");
  infoList.className = "story-info-list";
  infoRows.forEach(([label, value]) => {
    infoList.append(createStoryInfoRow(label, value || "-"));
  });

  const reviewBox = document.createElement("section");
  reviewBox.className = "teacher-review-box";
  const reviewTitle = document.createElement("h3");
  reviewTitle.textContent = "Comentario del Docente administrador";
  const reviewText = document.createElement("p");
  reviewText.textContent = teacherReview || "Aún no hay comentario docente registrado para este cuento.";
  reviewBox.append(reviewTitle, reviewText);
  container.replaceChildren(infoList, reviewBox);
}
