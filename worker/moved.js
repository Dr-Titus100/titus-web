// Pages that moved to a new address. Sankofa Snake's pages moved from /games/sankofa-snake/ to
// /tools/sankofa-snake/ in English, Spanish and French. The Worker answers each old address with a
// permanent redirect (301) to the new one, keeping any ?query, and the browser keeps any #section.
// scripts/make-forwarders.mjs reads the same list for the old github.io address.
//
// The game's files (sankofa-snake.js, .css and the logo) stay under /games/sankofa-snake/, and its
// reviews and leaderboard stay filed under the post key "games/sankofa-snake".
export const MOVED = [
  { from: "/games/sankofa-snake/", to: "/tools/sankofa-snake/" },
];
// The pages under each moved folder that moved with it.
const SUBPAGES = ["", "play/", "how-to-play/", "teaching/"];
const LANGS = ["", "/es", "/fr"];

// Every old page address and where it now lives, such as /fr/games/sankofa-snake/play/ to
// /fr/tools/sankofa-snake/play/.
export const movedPages = () =>
  MOVED.flatMap(({ from, to }) => LANGS.flatMap((l) => SUBPAGES.map((p) => ({ from: l + from + p, to: l + to + p }))));

const table = new Map(movedPages().map(({ from, to }) => [from, to]));

// The new address for an old page, with or without its trailing slash, or null.
export function movedTo(pathname) {
  const path = pathname.endsWith("/") ? pathname : pathname + "/";
  return table.get(path) ?? null;
}

// The patterns wrangler.jsonc's run_worker_first needs, so these requests reach the Worker.
export const movedRoutes = () => MOVED.flatMap(({ from }) => LANGS.flatMap((l) => [l + from.replace(/\/$/, ""), l + from + "*"]));
