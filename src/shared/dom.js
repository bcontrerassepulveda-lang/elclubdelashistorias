export function el(tagName, options = {}, ...children) {
  const node = document.createElement(tagName);
  const {
    className,
    text,
    attrs = {},
    dataset = {},
    props = {}
  } = options;

  if (className) node.className = className;
  if (text != null) node.textContent = String(text);
  Object.entries(attrs).forEach(([name, value]) => {
    if (value != null) node.setAttribute(name, String(value));
  });
  Object.entries(dataset).forEach(([name, value]) => {
    if (value != null) node.dataset[name] = String(value);
  });
  Object.assign(node, props);

  children.flat().forEach(child => {
    if (child == null) return;
    node.append(child.nodeType ? child : document.createTextNode(String(child)));
  });

  return node;
}

export function replaceChildrenSafe(parent, children = []) {
  if (!parent) return;
  parent.replaceChildren(...children.filter(Boolean));
}

export function qs(selector, root = document) {
  return root?.querySelector?.(selector) || null;
}

export function qsa(selector, root = document) {
  return Array.from(root?.querySelectorAll?.(selector) || []);
}

export function clearNode(node) {
  if (!node) return;
  node.replaceChildren();
}

export function createTextElement(tagName, text = "", options = {}) {
  return el(tagName, { ...options, text });
}

export function setHidden(element, hidden = true) {
  if (!element) return;
  element.hidden = Boolean(hidden);
}

export function bindClick(element, handler, options) {
  if (!element || typeof handler !== "function") return () => {};
  element.addEventListener("click", handler, options);
  return () => element.removeEventListener("click", handler, options);
}
