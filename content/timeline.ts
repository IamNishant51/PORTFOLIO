// content/timeline.ts — Timeline entries strictly from CONTENT.md §7

export interface TimelineEntry {
  years: string;
  title: string;
  body: string;
}

export const timeline: TimelineEntry[] = [
  {
    years: "2024 — Present",
    title: "Full-Stack Developer",
    body: "Shipping Next.js and TypeScript web applications, VS Code extensions, and local-first AI coding agents.",
  },
  {
    years: "2023",
    title: "Frontend Developer",
    body: "Built open-source UI libraries and developer tools in React and TypeScript.",
  },
  {
    years: "2022",
    title: "Learning journey",
    body: "Learned JavaScript and React by building and shipping small web applications from scratch.",
  },
];
