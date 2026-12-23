// Technology ecosystem on the home page. Notes come from lib/cv.ts and the
// case studies, so keep them in sync with those.

type Localized = Record<"en" | "es", string>

export interface Tech {
  id: string
  name: string | Localized
  note: Localized
  /** Leads its group: set larger and focused when the group scrolls into view. */
  lead?: boolean
  /** Distance from the focal plane, 0 to 2. Farther items start blurrier. */
  depth: 0 | 1 | 2
  seen?: { label: Localized; href: string }
}

export interface TechGroup {
  id: string
  title: Localized
  body: Localized
  items: Tech[]
}

const LEGACY = { label: { en: "Digital Legacy Platform", es: "Plataforma de legado digital" }, href: "/work/digital-legacy-platform" }
const MATE = { label: { en: "Wellbeinn Mate App", es: "Wellbeinn Mate App" }, href: "/work/wellbeinn-mate-app" }
const SUPPLY = { label: { en: "Supply Chain Dashboard", es: "Supply Chain Dashboard" }, href: "/work/supply-chain-dashboard" }
const LAB = { label: { en: "AI Lab", es: "AI Lab" }, href: "/lab" }
const SYSTEM = { label: { en: "This portfolio's system", es: "El sistema de este portfolio" }, href: "/system" }

export const ECOSYSTEM: TechGroup[] = [
  {
    id: "design",
    title: { en: "Product Design", es: "Diseño de producto" },
    body: { en: "Where the problem gets a shape.", es: "Donde el problema toma forma." },
    items: [
      {
        id: "uxui", name: "UX/UI", lead: true, depth: 0, seen: MATE,
        note: {
          en: "Research, flows and interfaces for web and mobile. I lead UX/UI at Wellbeinn, across app, web and wearable.",
          es: "Research, flujos e interfaces para web y mobile. Lidero el UX/UI de Wellbeinn, en app, web y wearable.",
        },
      },
      {
        id: "figma", name: "Figma", depth: 1, seen: MATE,
        note: {
          en: "From wireframes to high-fidelity UI and shared libraries, structured to match the code that follows.",
          es: "De wireframes a UI de alta fidelidad y librerías compartidas, con la misma estructura que después tiene el código.",
        },
      },
      {
        id: "prototyping", name: { en: "Prototyping", es: "Prototipado" }, depth: 2, seen: MATE,
        note: {
          en: "Interactive prototypes in HTML, CSS and JavaScript, to test the experience before it is built.",
          es: "Prototipos interactivos en HTML, CSS y JavaScript, para probar la experiencia antes de construirla.",
        },
      },
    ],
  },
  {
    id: "systems",
    title: { en: "Design Systems", es: "Design Systems" },
    body: { en: "The language design and code share.", es: "El idioma que comparten diseño y código." },
    items: [
      {
        id: "ds", name: "Design Systems", lead: true, depth: 0, seen: { label: { en: "Aura Design System", es: "Aura Design System" }, href: "/design-system" },
        note: {
          en: "Component libraries adopted across squads: 30+ components, 35% less duplicated code and 30% fewer UI defects.",
          es: "Librerías de componentes adoptadas entre squads: más de 30 componentes, 35% menos código duplicado y 30% menos defectos de UI.",
        },
      },
      {
        id: "tokens", name: "Design Tokens", depth: 1, seen: LAB,
        note: {
          en: "One source of truth for colour, type and spacing, built out to CSS, Swift and Kotlin.",
          es: "Una única fuente de verdad para color, tipografía y espaciado, que se genera para CSS, Swift y Kotlin.",
        },
      },
      {
        id: "a11y", name: { en: "Accessibility", es: "Accesibilidad" }, depth: 2, seen: LAB,
        note: {
          en: "Audited and fixed a production product, taking WCAG compliance from 30% to 95%.",
          es: "Audité y corregí un producto en producción, llevando el cumplimiento WCAG del 30% al 95%.",
        },
      },
    ],
  },
  {
    id: "frontend",
    title: { en: "Frontend Engineering", es: "Ingeniería frontend" },
    body: { en: "Where it becomes a product.", es: "Donde se convierte en producto." },
    items: [
      {
        id: "react", name: "React", lead: true, depth: 0, seen: SUPPLY,
        note: {
          en: "Data-heavy product features and typed component libraries with variants and versioning.",
          es: "Funcionalidades de producto con mucha data y librerías de componentes tipadas, con variantes y versionado.",
        },
      },
      {
        id: "angular", name: "Angular", lead: true, depth: 0, seen: LEGACY,
        note: {
          en: "Production platforms end to end: complex forms, app-wide validation and shared stores.",
          es: "Plataformas en producción de punta a punta: formularios complejos, validación en toda la app y stores compartidos.",
        },
      },
      {
        id: "ts", name: "TypeScript", depth: 1, seen: LEGACY,
        note: {
          en: "The contract between design decisions and code: variants, props and data that can't drift apart.",
          es: "El contrato entre las decisiones de diseño y el código: variantes, props y datos que no se desalinean.",
        },
      },
      {
        id: "next", name: "Next.js", depth: 1, seen: SYSTEM,
        note: {
          en: "Fast, search-friendly sites with static rendering. This portfolio runs on it.",
          es: "Sitios rápidos y amigables con los buscadores gracias al renderizado estático. Este portfolio corre sobre Next.js.",
        },
      },
      {
        id: "tailwind", name: "Tailwind CSS", depth: 1, seen: LEGACY,
        note: {
          en: "Token-based styling that keeps a 30+ component library consistent.",
          es: "Estilos basados en tokens que mantienen consistente una librería de más de 30 componentes.",
        },
      },
      {
        id: "js", name: "JavaScript", depth: 2, seen: { label: { en: "Experience", es: "Experiencia" }, href: "/cv" },
        note: {
          en: "The base under everything else, from production SPAs to browser prototypes.",
          es: "La base de todo lo demás, desde SPAs en producción hasta prototipos en el navegador.",
        },
      },
      {
        id: "scss", name: "SCSS", depth: 2, seen: { label: { en: "Experience", es: "Experiencia" }, href: "/cv" },
        note: {
          en: "Structured styles for Angular products, often while modernising legacy UI.",
          es: "Estilos bien estructurados para productos en Angular, muchas veces modernizando UI legacy.",
        },
      },
    ],
  },
  {
    id: "ai",
    title: { en: "AI & Development", es: "IA y desarrollo" },
    body: { en: "How the distance gets shorter.", es: "Cómo se acorta la distancia." },
    items: [
      {
        id: "ai-dev", name: { en: "AI-assisted development", es: "Desarrollo asistido por IA" }, lead: true, depth: 0, seen: LAB,
        note: {
          en: "Design systems that people and AI agents can both read. Architecture, accessibility and final review stay with me.",
          es: "Design systems que pueden leer tanto las personas como los agentes de IA. La arquitectura, la accesibilidad y la revisión final quedan en mis manos.",
        },
      },
      {
        id: "claude", name: "Claude Code", depth: 1, seen: MATE,
        note: {
          en: "Prototyping in the browser and validating design decisions before they reach the backlog.",
          es: "Para prototipar en el navegador y validar decisiones de diseño antes de que lleguen al backlog.",
        },
      },
      {
        id: "cursor", name: "Cursor", depth: 2, seen: { label: { en: "Experience", es: "Experiencia" }, href: "/cv" },
        note: {
          en: "Refactoring legacy UI into components, faster and in smaller steps.",
          es: "Para refactorizar UI legacy en componentes, más rápido y en pasos más chicos.",
        },
      },
    ],
  },
  {
    // Described as a way of working, not as shipped apps: only Swift has public
    // evidence (the AI Lab templates). Add a "seen" link when there is a project.
    id: "native",
    title: { en: "Cross-platform with AI", es: "Multiplataforma con IA" },
    body: { en: "One design language, spoken natively.", es: "Un mismo lenguaje de diseño, en cada plataforma." },
    items: [
      {
        id: "rn", name: "React Native", lead: true, depth: 0,
        note: {
          en: "The React and TypeScript I already work in, taken to iOS and Android. AI speeds up the platform details; I direct the design and review the code.",
          es: "El React y el TypeScript que ya uso, llevados a iOS y Android. La IA acelera los detalles de cada plataforma; yo dirijo el diseño y reviso el código.",
        },
      },
      {
        id: "flutter", name: "Flutter", depth: 1,
        note: {
          en: "The same tokens, states and behaviour expressed as widgets, with AI translating my component specs into Dart.",
          es: "Los mismos tokens, estados y comportamientos expresados como widgets, con IA que traduce mis specs de componentes a Dart.",
        },
      },
      {
        id: "swift", name: "Swift · iOS", depth: 1, seen: LAB,
        note: {
          en: "SwiftUI components built from the same tokens and specs as the web, following iOS touch targets.",
          es: "Componentes en SwiftUI a partir de los mismos tokens y specs que la web, con las áreas táctiles de iOS.",
        },
      },
    ],
  },
]

// Undirected: each pair works together.
const LINKS: [string, string][] = [
  ["uxui", "figma"], ["uxui", "prototyping"], ["uxui", "a11y"], ["uxui", "ds"],
  ["figma", "ds"], ["figma", "tokens"], ["figma", "prototyping"],
  ["prototyping", "js"], ["prototyping", "claude"],
  ["ds", "tokens"], ["ds", "a11y"], ["ds", "react"], ["ds", "angular"], ["ds", "ai-dev"],
  ["tokens", "tailwind"], ["tokens", "ai-dev"], ["tokens", "ts"],
  ["react", "ts"], ["react", "next"], ["react", "tailwind"],
  ["angular", "ts"], ["angular", "scss"], ["angular", "tailwind"],
  ["ts", "js"], ["next", "ts"], ["next", "tailwind"],
  ["ai-dev", "claude"], ["ai-dev", "cursor"], ["claude", "cursor"], ["claude", "react"], ["cursor", "angular"],
  ["rn", "react"], ["rn", "ts"], ["rn", "tokens"], ["rn", "ai-dev"], ["rn", "claude"],
  ["flutter", "tokens"], ["flutter", "ds"], ["flutter", "ai-dev"], ["flutter", "claude"],
  ["swift", "tokens"], ["swift", "ds"], ["swift", "a11y"], ["swift", "ai-dev"],
]

export const TECHS = ECOSYSTEM.flatMap((g) => g.items)

export function relatedTo(id: string): string[] {
  return LINKS.flatMap(([a, b]) => (a === id ? [b] : b === id ? [a] : []))
}
