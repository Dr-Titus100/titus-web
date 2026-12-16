import type { APIRoute } from "astro";
import { feed } from "../lib/feed";

// The blog's English RSS feed. See src/lib/feed.ts.
export const GET: APIRoute = ({ site }) => feed("en", site);
