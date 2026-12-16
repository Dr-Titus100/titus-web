// The words of the Teaching labs in each language. The page's <html lang> picks the set. The
// state readouts and the code in the remainder table stay as the game's code writes them.
type Dir = "up" | "down" | "left" | "right";
type Lang = "en" | "es" | "fr";

const lang = ((): Lang => {
  const l = typeof document === "undefined" ? "en" : document.documentElement.lang.slice(0, 2);
  return l === "es" || l === "fr" ? l : "en";
})();

// Decimal numbers in sentences use a comma in Spanish and French.
const dec = (s: string) => (lang === "en" ? s : s.replace(".", ","));
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const thousands = (n: number) => n.toLocaleString({ en: "en-US", es: "es-ES", fr: "fr-FR" }[lang]).replace(/\u202f|\u00a0/g, " ");

export interface Daily { world: string; walls: boolean; pace: number; powerUps: boolean; traffic: boolean }

const en = {
  dir: { up: "up", down: "down", left: "left", right: "right" } as Record<Dir, string>,
  neck: (d: string) => `Turning ${d} would put the head on the neck, so turn returns the same state and nothing changes.`,
  queued: (d: string) => `Queued a turn ${d}. Press Step to move.`,
  waiting: "Press a direction first. The snake waits until the player picks one.",
  step: (head: string, d: string, vec: string, raw: string) => `Head ${head} plus ${d} ${vec} gives ${raw}.`,
  wall: " That cell is off the board and the edges are walls, so the run ends.",
  wraps: (c: string) => ` The remainder wraps it to ${c}.`,
  self: " The snake's body is there, so the run ends.",
  eats: " The head lands on the cowrie, so the tail stays and the snake grows by one.",
  tail: " The tail moves on.",
  grew: " grow was more than 0, so the tail stayed put and the snake grew.",
  run: "Run",
  pause: "Pause",
  start: "Press a direction to start.",
  grow: "grow is now one more, so the tail will stay put on the next move.",
  tsGame: "TypeScript game",
  keepOpen: (x: number, y: number) => `(${x}, ${y}) is part of the starting snake, so it has to stay open.`,
  cell: (x: number, y: number, what: "snake" | "stall" | "open") => `Cell ${x}, ${y}: ${{ snake: "the snake", stall: "stall", open: "open" }[what]}`,
  counts: (walls: number, open: number) => `${walls} stall cells and ${open} open cells. Run the flood fill to check that every open cell can be reached.`,
  fillAll: (open: number) => `The fill reached all ${open} open cells, so all_open_connected returns True in Python, TRUE in R and allOpenConnected returns true in TypeScript.`,
  fillSome: (seen: number, open: number) => `The fill reached ${seen} of ${open} open cells. The cells in red can't be reached, so all_open_connected returns False in Python, FALSE in R and allOpenConnected returns false in TypeScript.`,
  filling: (n: number) => `The fill has reached ${n} cells so far.`,
  seed: (s: number) => `The seed is ${s}.`,
  seedText: (raw: string, s: number) => `seedFrom("${raw}") turns the text into the seed ${s}.`,
  bar: (a: string, b: string, c: number) => `${a} to ${b}: ${c}`,
  chi: (x2: string, high: boolean) =>
    `Each tenth should hold about 1,000 numbers. The chi-square value is ${x2} with 9 degrees of freedom. ${
      high ? "That is above 16.92, which happens about one time in twenty even for a fair generator. Try another seed." : "That is below 16.92, so these numbers look fair at the 5% level."
    }`,
  worlds: ["Farm", "Park", "Market", "City", "Road", "Lab", "Maze", "Ocean", "Weaving village"],
  paces: ["steady", "brisk", "fast"],
  challenge: (d: Daily, paces: string[]) => {
    const parts = [d.walls ? "solid walls" : "wrap-around edges", `a ${paces[d.pace]} pace`];
    if (d.powerUps) parts.push("power-ups");
    if (d.traffic) parts.push("road traffic");
    const last = parts.pop();
    return `The ${d.world}, with ${parts.join(", ")} and ${last}.`;
  },
  draws: ["1st number", "2nd number", "3rd number", "4th number"],
  labels: { world: "world ", edges: "edges ", pace: "pace  ", power: "power-ups" },
  worldIs: (w: string) => `the ${w}`,
  edgesIs: (walls: boolean) => (walls ? "below 0.5, so walls" : "0.5 or more, so wrap"),
  powerIs: (yes: boolean) => (yes ? "below 0.5, so yes" : "0.5 or more, so no"),
  alwaysPower: (w: string) => `The ${w} always has power-ups, so no 4th number is needed.`,
  loop: (frameMs: string, moveMs: string, moves: number, fps: number) => `A frame takes ${frameMs} ms and a move takes ${moveMs} ms. In one second the snake made ${moves} moves over ${fps} frames.`,
  noLoss: " Here every move fits a whole number of frames, so no time was lost. Try 50 frames a second.",
  lost: (kept: number) => ` Keeping the leftover gives ${kept}, so throwing it away makes the snake slower on this screen than on others.`,
};

type Msgs = typeof en;

const es: Msgs = {
  dir: { up: "arriba", down: "abajo", left: "a la izquierda", right: "a la derecha" },
  neck: (d) => `Girar ${d} pondría la cabeza sobre el cuello, así que turn devuelve el mismo estado y nada cambia.`,
  queued: (d) => `Giro ${d} en la cola. Pulsa Paso para moverte.`,
  waiting: "Pulsa primero una dirección. La serpiente espera hasta que el jugador elige una.",
  step: (head, d, vec, raw) => `La cabeza ${head} más el paso "${d}" ${vec} da ${raw}.`,
  wall: " Esa celda está fuera del tablero y los bordes son paredes, así que la partida termina.",
  wraps: (c) => ` El resto la lleva al otro lado, a ${c}.`,
  self: " Ahí está el cuerpo de la serpiente, así que la partida termina.",
  eats: " La cabeza cae sobre el cauri, así que la cola se queda y la serpiente crece una celda.",
  tail: " La cola avanza.",
  grew: " grow era mayor que 0, así que la cola se quedó quieta y la serpiente creció.",
  run: "Ejecutar",
  pause: "Pausa",
  start: "Pulsa una dirección para empezar.",
  grow: "grow tiene ahora uno más, así que la cola se quedará quieta en el siguiente movimiento.",
  tsGame: "Juego en TypeScript",
  keepOpen: (x, y) => `(${x}, ${y}) es parte de la serpiente inicial, así que tiene que quedar libre.`,
  cell: (x, y, what) => `Celda ${x}, ${y}: ${{ snake: "la serpiente", stall: "puesto", open: "libre" }[what]}`,
  counts: (walls, open) => `${walls} celdas de puestos y ${open} celdas libres. Ejecuta el relleno por inundación para comprobar que se puede llegar a cada celda libre.`,
  fillAll: (open) => `El relleno llegó a las ${open} celdas libres, así que all_open_connected devuelve True en Python, TRUE en R, y allOpenConnected devuelve true en TypeScript.`,
  fillSome: (seen, open) => `El relleno llegó a ${seen} de ${open} celdas libres. No se puede llegar a las celdas en rojo, así que all_open_connected devuelve False en Python, FALSE en R, y allOpenConnected devuelve false en TypeScript.`,
  filling: (n) => `Por ahora el relleno ha llegado a ${n} celdas.`,
  seed: (s) => `La semilla es ${s}.`,
  seedText: (raw, s) => `seedFrom("${raw}") convierte el texto en la semilla ${s}.`,
  bar: (a, b, c) => `De ${a} a ${b}: ${c}`,
  chi: (x2, high) =>
    `Cada décimo debería tener unos ${thousands(1000)} números. El valor de chi cuadrado es ${dec(x2)} con 9 grados de libertad. ${
      high ? "Está por encima de 16,92, lo que pasa más o menos una vez de cada veinte incluso con un generador justo. Prueba otra semilla." : "Está por debajo de 16,92, así que estos números parecen justos al nivel del 5 %."
    }`,
  worlds: ["la Granja", "el Parque", "el Mercado", "la Ciudad", "la Carretera", "el Laboratorio", "el Laberinto", "el Océano", "la Aldea de tejedores"],
  paces: ["tranquilo", "vivo", "rápido"],
  challenge: (d, paces) => {
    const parts = [d.walls ? "paredes sólidas" : "bordes que dan la vuelta", `un ritmo ${paces[d.pace]}`];
    if (d.powerUps) parts.push("potenciadores");
    if (d.traffic) parts.push("tráfico en la carretera");
    const last = parts.pop();
    return `${cap(d.world)}, con ${parts.join(", ")} y ${last}.`;
  },
  draws: ["1.er número", "2.º número", "3.er número", "4.º número"],
  labels: { world: "mundo ", edges: "bordes", pace: "ritmo ", power: "potenciadores" },
  worldIs: (w) => w,
  edgesIs: (walls) => (walls ? "menor que 0,5, así que paredes" : "0,5 o más, así que dar la vuelta"),
  powerIs: (yes) => (yes ? "menor que 0,5, así que sí" : "0,5 o más, así que no"),
  alwaysPower: (w) => `${cap(w)} siempre tiene potenciadores, así que no hace falta un 4.º número.`,
  loop: (frameMs, moveMs, moves, fps) => `Un fotograma dura ${dec(frameMs)} ms y un movimiento dura ${dec(moveMs)} ms. En un segundo la serpiente hizo ${moves} movimientos en ${fps} fotogramas.`,
  noLoss: " Aquí cada movimiento ocupa un número entero de fotogramas, así que no se perdió tiempo. Prueba con 50 fotogramas por segundo.",
  lost: (kept) => ` Si se guarda el tiempo sobrante salen ${kept}, así que tirarlo hace que la serpiente vaya más lenta en esta pantalla que en otras.`,
};

const fr: Msgs = {
  dir: { up: "vers le haut", down: "vers le bas", left: "à gauche", right: "à droite" },
  neck: (d) => `Tourner ${d} mettrait la tête sur le cou, donc turn renvoie le même état et rien ne change.`,
  queued: (d) => `Virage ${d} mis en file. Appuyez sur Pas pour avancer.`,
  waiting: "Choisissez d'abord une direction. Le serpent attend que le joueur en choisisse une.",
  step: (head, d, vec, raw) => `La tête ${head} plus le pas "${d}" ${vec} donne ${raw}.`,
  wall: " Cette case est hors du plateau et les bords sont des murs, donc la partie se termine.",
  wraps: (c) => ` Le reste la fait passer de l'autre côté, en ${c}.`,
  self: " Le corps du serpent est là, donc la partie se termine.",
  eats: " La tête arrive sur le cauri, donc la queue reste et le serpent grandit d'une case.",
  tail: " La queue avance.",
  grew: " grow était supérieur à 0, donc la queue est restée en place et le serpent a grandi.",
  run: "Lancer",
  pause: "Pause",
  start: "Choisissez une direction pour commencer.",
  grow: "grow a maintenant un de plus, donc la queue restera en place au prochain déplacement.",
  tsGame: "Jeu en TypeScript",
  keepOpen: (x, y) => `(${x}, ${y}) fait partie du serpent de départ, donc cette case doit rester libre.`,
  cell: (x, y, what) => `Case ${x}, ${y} : ${{ snake: "le serpent", stall: "étal", open: "libre" }[what]}`,
  counts: (walls, open) => `${walls} cases d'étals et ${open} cases libres. Lancez le remplissage par diffusion pour vérifier que chaque case libre est accessible.`,
  fillAll: (open) => `Le remplissage a atteint les ${open} cases libres, donc all_open_connected renvoie True en Python, TRUE en R, et allOpenConnected renvoie true en TypeScript.`,
  fillSome: (seen, open) => `Le remplissage a atteint ${seen} des ${open} cases libres. Les cases en rouge sont inaccessibles, donc all_open_connected renvoie False en Python, FALSE en R, et allOpenConnected renvoie false en TypeScript.`,
  filling: (n) => `Le remplissage a atteint ${n} cases pour l'instant.`,
  seed: (s) => `La graine est ${s}.`,
  seedText: (raw, s) => `seedFrom("${raw}") transforme le texte en graine ${s}.`,
  bar: (a, b, c) => `De ${a} à ${b} : ${c}`,
  chi: (x2, high) =>
    `Chaque dixième devrait contenir environ ${thousands(1000)} nombres. La valeur du khi deux est ${dec(x2)} avec 9 degrés de liberté. ${
      high ? "C'est au-dessus de 16,92, ce qui arrive environ une fois sur vingt même avec un générateur équitable. Essayez une autre graine." : "C'est en dessous de 16,92, donc ces nombres semblent équitables au seuil de 5 %."
    }`,
  worlds: ["la Ferme", "le Parc", "le Marché", "la Ville", "la Route", "le Laboratoire", "le Labyrinthe", "l'Océan", "le Village des tisserands"],
  paces: ["régulier", "soutenu", "rapide"],
  challenge: (d, paces) => {
    const parts = [d.walls ? "des murs pleins" : "des bords qui font passer de l'autre côté", `un rythme ${paces[d.pace]}`];
    if (d.powerUps) parts.push("des bonus");
    if (d.traffic) parts.push("de la circulation");
    const last = parts.pop();
    return `${cap(d.world)}, avec ${parts.join(", ")} et ${last}.`;
  },
  draws: ["1er nombre", "2e nombre ", "3e nombre ", "4e nombre "],
  labels: { world: "monde ", edges: "bords ", pace: "rythme", power: "bonus" },
  worldIs: (w) => w,
  edgesIs: (walls) => (walls ? "inférieur à 0,5, donc des murs" : "0,5 ou plus, donc passage de l'autre côté"),
  powerIs: (yes) => (yes ? "inférieur à 0,5, donc oui" : "0,5 ou plus, donc non"),
  alwaysPower: (w) => `${cap(w)} a toujours des bonus, donc pas besoin d'un 4e nombre.`,
  loop: (frameMs, moveMs, moves, fps) => `Une image dure ${dec(frameMs)} ms et un déplacement ${dec(moveMs)} ms. En une seconde, le serpent a fait ${moves} déplacements en ${fps} images.`,
  noLoss: " Ici chaque déplacement tient dans un nombre entier d'images, donc aucun temps n'est perdu. Essayez 50 images par seconde.",
  lost: (kept) => ` En gardant le temps restant, on obtient ${kept}, donc le jeter rend le serpent plus lent sur cet écran que sur d'autres.`,
};

export const L: Msgs = { en, es, fr }[lang];
export const labLang = lang;
export { dec };
