import * as constants from "../shared/constants.js";
import * as permissions from "../auth/permissions.js";
import { GAMES_CATALOG } from "../games/games.catalog.js";
import { renderGamesCatalog } from "../games/games.ui.js";

window.StoryClubModules = {
  constants,
  permissions,
  games: {
    catalog: GAMES_CATALOG,
    renderGamesCatalog
  }
};
