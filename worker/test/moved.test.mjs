// The old Sankofa Snake addresses redirect to /tools/sankofa-snake/ in every language, and the
// game's own files under /games/sankofa-snake/ are still served as they are.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker from "../index.js";
import { movedTo, movedPages, movedRoutes } from "../moved.js";

const env = { ASSETS: { fetch: async (req) => new Response(`asset ${new URL(req.url).pathname}`) } };
const get = (path) => worker.fetch(new Request(`https://titusnyarkonde.com${path}`), env, {});

test("each old page redirects permanently to its new address, keeping the query", async () => {
  for (const [from, to] of [
    ["/games/sankofa-snake/", "/tools/sankofa-snake/"],
    ["/games/sankofa-snake", "/tools/sankofa-snake/"],
    ["/games/sankofa-snake/play/?seed=11", "/tools/sankofa-snake/play/?seed=11"],
    ["/games/sankofa-snake/how-to-play/", "/tools/sankofa-snake/how-to-play/"],
    ["/es/games/sankofa-snake/teaching/", "/es/tools/sankofa-snake/teaching/"],
    ["/fr/games/sankofa-snake/play", "/fr/tools/sankofa-snake/play/"],
  ]) {
    const res = await get(from);
    assert.equal(res.status, 301, from);
    assert.equal(res.headers.get("location"), `https://titusnyarkonde.com${to}`, from);
  }
});

test("the game's files and other pages are served as before", async () => {
  for (const path of ["/games/sankofa-snake/sankofa-snake.js", "/games/sankofa-snake/sankofa-logo.svg", "/tools/sankofa-snake/play/", "/about/"]) {
    const res = await get(path);
    assert.equal(res.status, 200, path);
    assert.equal(await res.text(), `asset ${path}`);
  }
  assert.equal(movedTo("/games/sankofa-snake/levels/"), null);
});

test("all 12 old pages are listed, and wrangler.jsonc sends their addresses to the Worker", () => {
  assert.equal(movedPages().length, 12);
  const config = readFileSync(new URL("../../wrangler.jsonc", import.meta.url), "utf8");
  const routes = JSON.parse(config.match(/"run_worker_first":\s*(\[[^\]]*\])/)[1]);
  for (const r of movedRoutes()) assert.ok(routes.includes(r), `run_worker_first is missing ${r}`);
});
