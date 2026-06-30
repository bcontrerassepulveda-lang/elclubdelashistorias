export const GAMES_CATALOG = Object.freeze([
  {
    id: "telegraph-connectors",
    title: "El Telégrafo de los Conectores",
    description: "Acopla ideas con el conector correcto y construye el tren más largo antes de que termine el tiempo.",
    skill: "Conectores",
    secondarySkill: "Nuevo",
    src: "el_telegrafo_de_los_conectores.html",
    cover: "assets/game-telegraph-cover.png",
    artClass: "game-art-telegraph",
    reward: 20,
    duration: "2 min",
    active: true
  },
  {
    id: "story-builder",
    title: "Constructor de cuentos",
    description: "Elige las palabras correctas y construye una historia única paso a paso.",
    skill: "Creatividad",
    secondarySkill: "Ortografía",
    src: "constructor_de_cuentos.html",
    cover: "assets/game-builder-cover.png",
    artClass: "game-art-builder",
    reward: 40,
    duration: "8-12 min",
    active: true
  },
  {
    id: "story-whisper",
    title: "El Susurro de las Historias",
    description: "Escucha y reconstruye cuentos fragmento por fragmento.",
    skill: "Lectura",
    secondarySkill: "Ortografía",
    src: "el_susurro_de_las_historias.html",
    cover: "assets/game-whisper-cover.png",
    artClass: "game-art-whisper",
    reward: 50,
    duration: "20-30 min",
    active: true
  },
  {
    id: "error-hunters",
    title: "Cazadores de errores",
    description: "Atrapa las palabras bien escritas y deja escapar los errores ortográficos.",
    skill: "Ortografía",
    secondarySkill: "Atención",
    src: "aplastatopos_de_escritura (4).html",
    cover: "assets/game-moles-cover.png",
    artClass: "game-art-moles",
    reward: 15,
    duration: "1-3 min",
    active: true
  },
  {
    id: "spelling-duel",
    title: "Duelo de Ortografía",
    description: "Tira de la cuerda escribiendo correctamente las palabras en este emocionante duelo.",
    skill: "Ortografía",
    secondarySkill: "Competencia",
    src: "duelo_de_ortografia_tirar_la_cuerda.html",
    cover: "assets/game-duelo-cover.jpg",
    reward: 25,
    duration: "5 min",
    active: true
  },
  {
    id: "spelling-goal",
    title: "Goleada de Ortografía",
    description: "Anota goles eligiendo la palabra correcta para tu equipo en la cancha.",
    skill: "Ortografía",
    secondarySkill: "Deportes",
    src: "goleada_de_ortografia_para_ninos.html",
    cover: "assets/game-goleada-cover.jpg",
    reward: 20,
    duration: "3 min",
    active: true
  },
  {
    id: "spelling-meteorites",
    title: "Meteoritos Ortográficos",
    description: "Destruye meteoritos escribiendo las palabras correctamente antes de que impacten.",
    skill: "Ortografía",
    secondarySkill: "Velocidad",
    src: "meteoritos_ortograficos.html",
    cover: "assets/game-meteoritos-cover.jpg",
    reward: 25,
    duration: "2-4 min",
    active: true
  },
  {
    id: "spelling-rescue",
    title: "Ortografía al Rescate",
    description: "Completa misiones de rescate respondiendo correctamente a los desafíos ortográficos.",
    skill: "Ortografía",
    secondarySkill: "Atención",
    src: "ortografia_al_rescate.html",
    cover: "assets/game-rescate-cover.jpg",
    reward: 25,
    duration: "5 min",
    active: true
  },
  {
    id: "accent-pendulum",
    title: "El Péndulo Mágico",
    description: "Suelta la tilde en el momento exacto para acentuar correctamente las palabras.",
    skill: "Ortografía",
    secondarySkill: "Tildes",
    src: "el_pendulo_magico_de_las_tildes.html",
    cover: "assets/game-pendulo-cover.jpg",
    reward: 25,
    duration: "3-5 min",
    active: true
  },
  {
    id: "spelling-gunslinger",
    title: "El Pistolero de la Ortografía",
    description: "Dispara a las palabras mal escritas antes de que lleguen al suelo.",
    skill: "Ortografía",
    secondarySkill: "Acción",
    src: "el_pistolero_de_la_ortograf_a (2).html",
    cover: "assets/game-pistolero-cover.jpg",
    reward: 25,
    duration: "3-5 min",
    active: true
  },
  {
    id: "spelling-cowboy",
    title: "El Vaquero de la Ortografía",
    description: "Recoge las letras correctas para completar palabras antes de que se acabe el tiempo.",
    skill: "Ortografía",
    secondarySkill: "Aventura",
    src: "el_vaquero_de_la_ortograf_a (1).html",
    cover: "assets/game-vaquero-cover.jpg",
    reward: 30,
    duration: "4-6 min",
    active: true
  },
  {
    id: "spelling-ninja",
    title: "Ortografía Ninja",
    description: "Corta los errores ortográficos con precisión y velocidad.",
    skill: "Ortografía",
    secondarySkill: "Ninja",
    src: "ortograf_a_ninja.html",
    cover: "assets/game-ninja-cover.jpg",
    reward: 25,
    duration: "3-5 min",
    active: true
  }
]);

export function getActiveGames() {
  return GAMES_CATALOG.filter(game => game.active);
}
