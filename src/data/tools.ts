import skills from "./skills.generated.json";
import games from "./games.generated.json";

// The tools listed on the Tools page.
// Add a new skill or plugin here, and to skills.config.json if the site should pull its files.
// A game goes in games.config.json instead.
export const tools = [
  {
    name: "titus-humanizer",
    kind: "Skill",
    blurb: "Rewrites text so it reads like a careful person wrote it, and scores AI-writing patterns from 0 to 1.",
    href: "/tools/titus-humanizer/",
    version: skills["titus-humanizer"].version,
    gradient: "linear-gradient(135deg,#0071e3,#a34dff,#ff4d6d)",
    links: [
      { label: "Checker", href: "/tools/titus-humanizer/checker/" },
      { label: "Rewrite", href: "/tools/titus-humanizer/rewrite/" },
      { label: "Any chatbot", href: "/tools/titus-humanizer/any-chatbot/" },
      { label: "Install", href: "/tools/titus-humanizer/install/" },
    ],
    cta: "Try the Checker",
    more: { label: "Learn more", href: "/tools/titus-humanizer/" },
    image: {
      gif: "/media/tools/titus-humanizer.gif",
      alt: "Highlights from the titus-humanizer tour: a sentence with its AI-writing patterns marked, the AI-habit score for a sample email, a story before and after, the seven modes, a paraphrase cut to 300 characters and the install steps",
      width: 800,
      height: 450,
    },
  },
  {
    name: "titus-scraper",
    kind: "Skill",
    blurb: "Studies a hashtag, a topic or a public account across public social posts and news, and writes a news-style report with seven key figures.",
    href: "/tools/titus-scraper/",
    version: skills["titus-scraper"].version,
    gradient: "linear-gradient(135deg,#23955a,#0071e3,#a34dff)",
    links: [
      { label: "Try it", href: "/tools/titus-scraper/try/" },
      { label: "Plan a study", href: "/tools/titus-scraper/plan/" },
      { label: "Sources", href: "/tools/titus-scraper/sources/" },
      { label: "Install", href: "/tools/titus-scraper/install/" },
    ],
    cta: "Try it in your browser",
    more: { label: "Learn more", href: "/tools/titus-scraper/" },
    image: {
      gif: "/media/tools/titus-scraper-2026-12.gif",
      alt: "Highlights from the titus-scraper tour: several spellings of one hashtag merged into one topic, the report's key figures, the source registry, the steps from protocol to report, the word network and a comparison of two topics",
      width: 800,
      height: 450,
    },
  },
  {
    name: "Sankofa Snake",
    kind: "Game",
    blurb: "A snake game in kente colors. You steer a snake of woven kente blocks to collect cowrie shells, and each level adds a new world and one new rule.",
    href: "/tools/sankofa-snake/",
    version: games["sankofa-snake"].version,
    gradient: "linear-gradient(135deg,#f2b705,#1e8a3e,#c8102e)",
    links: [
      { label: "Play game", href: "/tools/sankofa-snake/play/" },
      { label: "How to play", href: "/tools/sankofa-snake/how-to-play/" },
    ],
    cta: "Play the game",
    more: { label: "See the code", href: games["sankofa-snake"].repoUrl },
    image: {
      gif: "/media/tools/sankofa-snake.gif",
      alt: "Highlights from the Sankofa Snake video: the Sankofa bird logo, a snake of kente blocks collecting cowries, the Road level with trotros and taxis, the stars for each level and the instrument for each world",
      width: 800,
      height: 450,
    },
  },
  {
    name: "Job Script Helper",
    kind: "Web app",
    blurb: "Writes Slurm, PBS and LSF job scripts for 14 clusters, explains a script line by line and warns about the mistakes that stop a job from starting. It runs in your browser.",
    href: "/tools/job-script-helper/",
    version: games["job-script-helper"].version,
    gradient: "linear-gradient(135deg,#0b3d91,#0071e3,#23955a)",
    links: [
      { label: "Write a script", href: "/tools/job-script-helper/write/" },
      { label: "Explain my script", href: "/tools/job-script-helper/explain/" },
    ],
    cta: "Write a script",
    more: { label: "Learn more", href: "/tools/job-script-helper/" },
    image: {
      gif: "/media/tools/job-script-helper.webp",
      alt: "The Write a script page: the form for the Borah cluster on the left, and on the right a Slurm script with a warning that the chosen queue has no GPUs",
      width: 800,
      height: 450,
    },
  },
];
