import { getActiveGames } from "./games.catalog.js";

function createMeta(game) {
  const meta = document.createElement("div");
  meta.className = "platform-game-meta";
  const labels = game.secondarySkill === "Nuevo"
    ? [game.secondarySkill, game.skill]
    : [game.skill, game.secondarySkill];
  labels.filter(Boolean).forEach(label => {
    const item = document.createElement("span");
    item.textContent = label;
    meta.append(item);
  });
  const duration = document.createElement("small");
  duration.textContent = game.duration || "";
  meta.append(duration);
  return meta;
}

export function createGameCard(game) {
  const card = document.createElement("article");
  card.className = "platform-game-item";
  card.dataset.gameId = game.id;
  card.dataset.gameSrc = game.src;
  card.dataset.gameTitle = game.title;
  card.setAttribute("role", "button");
  card.setAttribute("tabindex", "0");
  card.setAttribute("aria-label", `Jugar ${game.title}`);

  const art = document.createElement("div");
  art.className = ["platform-game-art", game.artClass].filter(Boolean).join(" ");
  const image = document.createElement("img");
  image.src = game.cover;
  image.alt = `Portada de ${game.title}`;
  image.loading = "lazy";
  const hover = document.createElement("span");
  hover.className = "platform-game-hover";
  hover.textContent = "Jugar";
  art.append(image, hover);

  const info = document.createElement("div");
  info.className = "platform-game-info";
  const title = document.createElement("h2");
  title.textContent = game.title;
  const description = document.createElement("p");
  description.textContent = game.description;
  info.append(createMeta(game), title, description);

  card.append(art, info);
  return card;
}

export function renderGamesCatalog(container) {
  if (!container) return [];
  const games = getActiveGames();
  container.replaceChildren(...games.map(createGameCard));
  return games;
}
