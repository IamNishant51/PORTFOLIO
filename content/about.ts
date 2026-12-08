// content/about.ts — Verified factual dossier and biography for Nishant Unavane
// Strict adherence to real metrics, verified links, and editorial guidelines.

export interface AboutPlate {
  id: string;
  plate: string;
  title: string;
  subtitle: string;
  medium: string;
  year: string;
  src: string;
  aspect: string;
  description: string;
  tags: string[];
}

export interface AboutData {
  name: string;
  dob: string;
  dobFormatted: string;
  age: number; // 21 in 2027 edition
  location: string;
  coordinates: string;
  role: string;
  status: string;
  emails: {
    primary: string;
    secondary: string;
  };
  socials: {
    github: string;
    devto: string;
    linkedin: string;
    portfolio: string;
  };
  bioLead: string;
  bioParagraphs: string[];
  metrics: {
    value: string;
    label: string;
    detail: string;
  }[];
  principles: {
    index: string;
    title: string;
    statement: string;
  }[];
  plates: AboutPlate[];
}

export const aboutData: AboutData = {
  name: "Nishant Unavane",
  dob: "2006-01-03",
  dobFormatted: "January 3, 2006",
  age: 21,
  location: "Pune, Maharashtra, India",
  coordinates: "18°31'12\" N · 73°51'22\" E",
  role: "Full-Stack Developer & Agentic AI Systems Engineer",
  status: "Open to full-stack and creative-engineering roles. Based in Pune, working remotely.",
  emails: {
    primary: "nishantunawne0007@gmail.com",
    secondary: "anonymouslucifer400@gmail.com",
  },
  socials: {
    github: "https://github.com/IamNishant51",
    devto: "https://dev.to/iamnishant51",
    linkedin: "https://www.linkedin.com/in/nishant-unavane-008291275/",
    portfolio: "https://nishantunavane.qzz.io",
  },
  bioLead:
    "I build local-first coding agents, VS Code tools, and editorial interfaces.",
  bioParagraphs: [
    "Born in Pune in 2006, I build autonomous coding agents, VS Code context engines, and fast React interfaces.",
    "Tools like Carto, Ollama Agent, and Atlas MCP Server have crossed 10,340 downloads from developers who keep their workflow on disk.",
  ],
  metrics: [
    {
      value: "10,340+",
      label: "Community downloads",
      detail: "VS Code Marketplace & npm",
    },
    {
      value: "4+",
      label: "Published extensions",
      detail: "Carto, Ollama Agent, Custom-PI",
    },
    {
      value: "15+",
      label: "Shipped projects",
      detail: "Web apps, agents, MCP servers",
    },
    {
      value: "21",
      label: "Born Jan 3, 2006",
      detail: "Pune, India",
    },
  ],
  principles: [
    {
      index: "01",
      title: "Local-first cognition",
      statement:
        "Inference, indexing, and state run directly on your machine.",
    },
    {
      index: "02",
      title: "Working memory",
      statement:
        "Cognitive graphs resolve conflicts and track state across runs.",
    },
    {
      index: "03",
      title: "Editorial restraint",
      statement:
        "Clear type and responsive physics do more than chrome.",
    },
  ],
  plates: [
    {
      id: "plate-01",
      plate: "PLATE I",
      title: "Be Humble",
      subtitle: "Ochre screenprint and folded paper",
      medium: "Vintage ochre screenprint, folded stock texture & graphic overlay",
      year: "2027",
      src: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-01-be-humble.webp",
      aspect: "aspect-[3/4]",
      description:
        "A reminder that true strength lies in humility. Profile study featuring bold condensed typography 'BE HUMBLE', archival paper fold textures, and graphic star eyewear.",
      tags: ["Typography", "Paper Fold", "Screenprint", "Profile"],
    },
    {
      id: "plate-02",
      plate: "PLATE II",
      title: "Alternate",
      subtitle: "Crimson wash with flared serif",
      medium: "Crimson wash, custom flared display typography & halo vignette",
      year: "2027",
      src: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-02-alternate.webp",
      aspect: "aspect-[3/4]",
      description:
        "Neoclassical editorial study with flared organic serif typography 'ALTERNATE' towering over a poised standing portrait in earth tones.",
      tags: ["Serif Display", "Crimson", "Editorial", "Portrait"],
    },
    {
      id: "plate-03",
      plate: "PLATE III",
      title: "The Developer",
      subtitle: "Lilac botanical study and visor",
      medium: "Monochrome silver-gelatin portrait, lilac field & botanical lily collage",
      year: "2027",
      src: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-03-the-developer.webp",
      aspect: "aspect-[3/4]",
      description:
        "High-contrast monochrome mirror study in biker leather, accented with an authoritative crimson visor bar, botanical lily crown, and dynamic typographic angles.",
      tags: ["Botanical", "Visor Bar", "Mirror Study", "Lilac"],
    },
    {
      id: "plate-04",
      plate: "PLATE IV",
      title: "Visual Study 2025",
      subtitle: "Modular type grid and register",
      medium: "Modular typeface grid mask, barcode register mark & studio portrait",
      year: "2027",
      src: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-05-visual-study.webp",
      aspect: "aspect-[3/4]",
      description:
        "Geometric typographic overlay study. The face of the developer fragmented through towering black and crimson 'NSHNT' letterforms with technical barcode alignment.",
      tags: ["Modular Type", "Grid Mask", "Barcode", "Graphic Design"],
    },
    {
      id: "plate-05",
      plate: "PLATE V",
      title: "Optical Monolith",
      subtitle: "Monochrome portrait with ocular slit",
      medium: "Silver-gelatin 35mm monochrome & luminous horizontal slit projection",
      year: "2027",
      src: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-06-monochrome-glare.webp",
      aspect: "aspect-[3/4]",
      description:
        "Surrealist monochrome apparatus. Studio portrait in heavy knitwear bisected by a floating rectangular luminous window exposing an inverted ocular gesture.",
      tags: ["Monochrome", "Surrealist", "Ocular Bar", "Studio"],
    },
    {
      id: "plate-06",
      plate: "PLATE VI",
      title: "New Arrivals",
      subtitle: "Sage contours and outline type",
      medium: "Forest green botanical color fields, outline lettering & side profile",
      year: "2027",
      src: "https://ik.imagekit.io/9pfz6g8ri/portfolio-images-for-imagekit/assets/about/plate-07-new-arrivals.webp",
      aspect: "aspect-[3/4]",
      description:
        "Fluid organic landscape study. Side profile with wireframe eyewear emerging through undulating sage and forest green curved shapes with layered 'NEW ARRIVALS' typography.",
      tags: ["Organic Shapes", "Sage & Forest", "Outline Type", "Profile"],
    },
  ],
};

export interface PlateThemePalette {
  bg: string;
  edge: string;
  soft: string;
  deep: string;
  ink: string;
  inkSoft: string;
  body: string;
  muted: string;
  isDark: boolean;
}

export const defaultPaperTheme: PlateThemePalette = {
  bg: "#FEFEF9",
  soft: "#FEFEF9",
  deep: "#F6F5EE",
  edge: "#EEECE4",
  ink: "#1B1916",
  inkSoft: "#38342E",
  body: "#4C473F",
  muted: "#6B6459",
  isDark: false,
};

export const plateThemePalettes: PlateThemePalette[] = [
  // Plate I — Be Humble (Golden Ochre, sampled #F8A808)
  {
    bg: "#F8A907",
    soft: "#FBB82D",
    deep: "#EE9E00",
    edge: "#E29500",
    ink: "#1B1916",
    inkSoft: "#2E281C",
    body: "#3A3222",
    muted: "#574B32",
    isDark: false,
  },
  // Plate II — Alternate (Crimson Red, sampled #D22010)
  {
    bg: "#CA1E0F",
    soft: "#DA3222",
    deep: "#B5190B",
    edge: "#A81609",
    ink: "#FFFBF4",
    inkSoft: "#F7EAE0",
    body: "#F5E6D8",
    muted: "#E8C9BE",
    isDark: true,
  },
  // Plate III — The Developer (Dreamy Lilac, sampled #D3BEF9)
  {
    bg: "#D3BEF9",
    soft: "#E0D1FC",
    deep: "#C6AEF7",
    edge: "#C0A4F4",
    ink: "#1B1916",
    inkSoft: "#2E2740",
    body: "#3B3252",
    muted: "#564A73",
    isDark: false,
  },
  // Plate IV — Visual Study 2025 (Deep Oxblood Burgundy, sampled #64070B)
  {
    bg: "#5E0A0E",
    soft: "#731318",
    deep: "#50080B",
    edge: "#470609",
    ink: "#FBF8F2",
    inkSoft: "#EFE4DE",
    body: "#E6D5CE",
    muted: "#CBB0A8",
    isDark: true,
  },
  // Plate V — Optical Monolith (Studio Charcoal Obsidian, matches #1E1D1B)
  {
    bg: "#1E1D1B",
    soft: "#2C2A27",
    deep: "#252321",
    edge: "#2B2926",
    ink: "#F6F3EC",
    inkSoft: "#E6E1D6",
    body: "#D6D0C4",
    muted: "#A8A296",
    isDark: true,
  },
  // Plate VI — New Arrivals (Botanical Forest Sage, sampled #597E51 -> #4A6B43)
  {
    bg: "#4A6B43",
    soft: "#597E51",
    deep: "#415F3B",
    edge: "#3B5735",
    ink: "#FAF7F0",
    inkSoft: "#ECF0E6",
    body: "#E2E8DA",
    muted: "#C4D1BA",
    isDark: true,
  },
];

export const lanyardTheme = {
  cardColor: "#E5DDD0",
  strapColor: "#24201C",
} as const;
