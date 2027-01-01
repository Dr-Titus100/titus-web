// Reviews on a game or a tool: which post keys are allowed, where each one's reviews show, and that the
// favorites the Worker accepts match the choices the page offers.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { validPost, pagePath, FAVORITES } from "../index.js";

test("game and tool post keys are valid, and other paths are not", () => {
  for (const post of ["games/sankofa-snake", "tools/job-script-helper", "a-blog-post"]) assert.ok(validPost(post), post);
  for (const post of ["tools/", "tools/Job", "other/job-script-helper", "tools/a/b", "../x"]) assert.ok(!validPost(post), post);
});

test("each post's reviews link to the page they show on", () => {
  assert.equal(pagePath("games/sankofa-snake"), "/tools/sankofa-snake/play/");
  assert.equal(pagePath("tools/job-script-helper"), "/tools/job-script-helper/write/");
  assert.equal(pagePath("a-blog-post"), "/blog/a-blog-post/");
});

test("the Job Script Helper favorites match the clusters on the site", () => {
  const data = readFileSync(new URL("../../src/data/job-script-helper.ts", import.meta.url), "utf8");
  const clusters = data.slice(data.indexOf("export const clusters"));
  const ids = [...clusters.matchAll(/^\s+id: "([a-z0-9-]+)"/gm)].map((m) => m[1]).filter((id) => id !== "generic");
  assert.deepEqual(FAVORITES["tools/job-script-helper"], [...ids, "other"]);
});
