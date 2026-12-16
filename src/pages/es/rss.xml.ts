import type { APIRoute } from "astro";
import { feed } from "../../lib/feed";

// The blog's RSS feed for the posts that have a version in this language. See src/lib/feed.ts.
export const GET: APIRoute = ({ site }) => feed("es", site);
