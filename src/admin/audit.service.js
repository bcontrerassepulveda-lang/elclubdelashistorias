export function createAuditTimestamp() {
  return new Date().toISOString();
}

export function createAuditPayload({ story = {}, action = "", reason = "", actor = {}, averageRating = 0, now = createAuditTimestamp() } = {}) {
  return {
    storyId: story.id,
    storyTitle: story.title || "Sin título",
    originalAuthorId: story.authorId || story.authorEmail || "",
    originalAuthorName: story.author || "Anónimo",
    courseId: story.course || story.curso || "",
    previousStatus: story.status || "published",
    action,
    performedByRole: actor.role || "teacher",
    performedByName: actor.name || "Docente",
    performedById: actor.id || "",
    performedAt: now,
    reason: reason || "Sin motivo indicado",
    votesCount: Number(story.ratingCount || 0),
    averageRating: Number(averageRating || 0)
  };
}
