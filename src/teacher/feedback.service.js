export function buildTeacherReview(feedback = {}) {
  return [
    feedback.feedbackStrengths && `Fortalezas: ${feedback.feedbackStrengths}`,
    feedback.feedbackToImprove && `Aspectos por mejorar: ${feedback.feedbackToImprove}`,
    feedback.feedbackSuggestions && `Sugerencias: ${feedback.feedbackSuggestions}`,
    feedback.feedbackGeneral && `Comentario final: ${feedback.feedbackGeneral}`
  ].filter(Boolean).join("\n\n");
}

export function normalizeFeedbackInput(input = {}, { teacherId = "", teacherName = "Docente", now = new Date().toISOString() } = {}) {
  const feedback = {
    feedbackStrengths: String(input.feedbackStrengths || "").trim(),
    feedbackToImprove: String(input.feedbackToImprove || "").trim(),
    feedbackSuggestions: String(input.feedbackSuggestions || "").trim(),
    feedbackGeneral: String(input.feedbackGeneral || "").trim()
  };

  return {
    ...feedback,
    teacherReview: buildTeacherReview(feedback),
    feedbackBy: teacherId,
    feedbackByName: teacherName,
    feedbackAt: now,
    updatedAt: now,
    updatedBy: teacherId,
    updatedByName: teacherName
  };
}

export function buildParagraphComment({ fragment = "", comment = "" } = {}) {
  const cleanFragment = String(fragment || "").trim();
  const cleanComment = String(comment || "").trim();
  return cleanFragment
    ? `Comentario sobre fragmento: "${cleanFragment}"\n\n${cleanComment}`
    : cleanComment;
}
