export function toSafeText(value = "") {
  return String(value ?? "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function cleanUserText(value = "", { maxLength = 5000, preserveLineBreaks = true } = {}) {
  let text = String(value ?? "")
    .replace(/\u0000/g, "")
    .replace(/[\u0001-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, " ");
  if (!preserveLineBreaks) text = text.replace(/\s+/g, " ");
  text = text.trim();
  return maxLength > 0 ? text.slice(0, maxLength) : text;
}

export function cleanName(value = "") {
  return cleanUserText(value, { maxLength: 120, preserveLineBreaks: false });
}

export function cleanTitle(value = "") {
  return cleanUserText(value, { maxLength: 120, preserveLineBreaks: false });
}

export function setSafeText(element, value = "") {
  if (!element) return;
  element.textContent = toSafeText(value);
}

export function escapeHtml(value = "") {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
