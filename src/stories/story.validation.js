export function hasStoryMinimumContent({ title = "", body = "" } = {}) {
  return String(title).trim().length > 0 && String(body).trim().length >= 20;
}

export function validateStoryDraft({ title = "", body = "", status = "published" } = {}, options = {}) {
  const minTitleLength = Number(options.minTitleLength || 1);
  const minBodyLength = Number(options.minBodyLength || 1);
  const maxTitleLength = Number(options.maxTitleLength || 90);
  const allowedStatuses = options.allowedStatuses || ["draft", "published", "approved", "pending_review", "returned", "hidden", "deleted"];
  const errors = [];
  const cleanTitle = String(title || "").trim();
  const cleanBody = String(body || "").trim();

  if (cleanTitle.length < minTitleLength) errors.push("El título del cuento es obligatorio.");
  if (cleanTitle.length > maxTitleLength) errors.push(`El título no puede superar ${maxTitleLength} caracteres.`);
  if (cleanBody.length < minBodyLength) errors.push(`El cuento debe tener al menos ${minBodyLength} caracteres.`);
  if (!allowedStatuses.includes(status || "published")) errors.push("El estado del cuento no es válido.");

  return {
    ok: errors.length === 0,
    errors,
    firstError: errors[0] || "",
    value: {
      title: cleanTitle,
      body: cleanBody,
      status: status || "published"
    }
  };
}
