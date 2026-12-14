import type { Certification, Education, Experience, Project, SkillGroup } from "./data";
import { siteConfig } from "./site";

export const stats = [
  { value: "2+", label: "years of experience" },
  { value: "60+", label: "public repositories" },
  { value: "Top 30", label: "Huawei Developer Competition · LatAm" },
  { value: "Top 30", label: "Huawei Seeds for the Future · Peru" },
  { value: "Scholar", label: "PRONABEC Permanencia" },
  { value: "2nd", label: "place Hack Aru 2025" },
] as const;

export const values = [
  {
    title: "Impact first",
    description:
      "I care about building products with a reason to exist and a community that actually uses them.",
  },
  {
    title: "Truly full stack",
    description:
      "From UI design to APIs, the database and deployment. I like to understand the whole product.",
  },
  {
    title: "Constant learning",
    description:
      "Hackathons, certifications and new stacks. Learning and sharing what I learn is part of the job.",
  },
] as const;

export const experience: Experience[] = [
  {
    role: "Full Stack Developer",
    company: "En Camino",
    period: "2025 — Present",
    location: "Puno, Peru · Remote",
    description:
      "Building a local commerce platform that brings together entrepreneurs, stores and products from Peru. Catalog, store map, cart and registration flows for deliveries and corner stores.",
    tags: ["Marketplace", "E-commerce", "Maps", "Product"],
    current: true,
    href: siteConfig.links.encamino,
  },
  {
    role: "Software Developer",
    company: "Netsolutions Peru SAC",
    period: "Feb 2025 — Nov 2026",
    location: "Remote",
    description:
      "Building client websites with React, Laravel, Angular and CodeIgniter. Working by tasks, MVC methodologies and remote coordination with the team.",
    tags: ["React", "Laravel", "Angular", "CodeIgniter"],
    current: false,
    href: siteConfig.links.netsolutions,
  },
  {
    role: "Project Lead",
    company: "Perdido Tech",
    period: "Jan 2024 — Dec 2024",
    location: "Puno, Peru",
    description:
      "Led the development of Perdido, an Android app to report lost pets, objects and people. Community, geolocated notifications, chat and advanced filters. Top 30 best projects at the Huawei Developer Competition across LatAm.",
    tags: ["Android", "Firebase", "Geolocation", "Leadership"],
    href: siteConfig.links.perdido,
  },
  {
    role: "Software Development Intern",
    company: "Regional Government of Puno",
    period: "Sep 2024 — Dec 2024",
    location: "Puno, Peru",
    description:
      "Built MARI, the leave-permit system of the Regional Government of Puno, with digital signatures to virtualize the process. I also built other web systems and maintained platforms in production.",
    tags: ["Web systems", "Public sector", "Digital signature", "Maintenance"],
    href: siteConfig.links.regionPunoMari,
  },
  {
    role: "Software Development Intern",
    company: "Universidad Nacional del Altiplano",
    period: "Feb 2024 — May 2024",
    location: "Puno, Peru",
    description:
      "Built group-targeted announcements and notices within the university, using React on the frontend and Node.js with Express on the backend.",
    tags: ["React", "Node.js", "Express"],
  },
];

export const projects: Project[] = [
  {
    slug: "en-camino",
    name: "En Camino",
    tagline: "Marketplace for local entrepreneurs",
    summary:
      "Local commerce platform connecting Peruvian entrepreneurs and stores with new customers.",
    description: [
      "En Camino is a Peruvian marketplace that connects local entrepreneurs with customers. It brings products from stores in Puno and other regions into a single catalog, aiming to give visibility to businesses that usually compete on social media.",
      "The platform includes a category catalog, store map, cart, user accounts and tools for businesses to publish their offering. It also adds spaces for deliveries, corner stores and ads within the ecosystem.",
      "I currently work on product development and on evolving its purchase, registration and local discovery flows.",
    ],
    period: "Present",
    role: "Full stack development",
    status: "Active product",
    categories: ["Marketplace", "E-commerce", "Local impact"],
    stack: ["Marketplace", "E-commerce", "Maps", "Puno"],
    highlights: [
      "Product and store catalog",
      "Map of local businesses",
      "Cart and user accounts",
      "Delivery and corner-store registration",
    ],
    accent: "teal",
    icon: "store",
    image: {
      src: "/proyectos/en-camino.jpg",
      alt: "Reference capture of the En Camino catalog",
      label: "Reference view · encamino.lat",
    },
    featured: true,
    links: [
      { label: "Visit En Camino", href: siteConfig.links.encamino, primary: true },
      { label: "En Camino on TikTok", href: siteConfig.links.encaminoTiktok },
      { label: "Watch video on TikTok", href: siteConfig.links.tiktokVideo },
    ],
  },
  {
    slug: "perdido",
    name: "Perdido",
    tagline: "App to reunite lost pets, objects and people",
    summary:
      "Android app to recover lost pets, objects and people. Presented at Emprendelaria Puno and Top 30 at the Huawei Developer Competition LatAm.",
    description: [
      "Perdido is an Android app that helps recover lost pets, objects and people. Users post reports with photos, description and approximate location, and the community can search by type, area and date.",
      "The app includes direct chat to coordinate recovery, advanced filters and geolocated notifications to alert people who could help. The idea was born in Puno with a supportive community at its center.",
      "I led the project during 2024. We presented it at Emprendelaria, the entrepreneurship fair in Puno, and with this project we reached the Top 30 best projects at the Huawei Developer Competition across Latin America.",
    ],
    period: "2024",
    role: "Project lead",
    status: "Published on Google Play",
    categories: ["Mobile app", "Community", "Social impact"],
    stack: ["Android", "Firebase", "Geolocation", "Chat"],
    highlights: [
      "Presented at Emprendelaria Puno",
      "Reports with photos and location",
      "Geolocated notifications",
      "Chat integrated with the community",
      "Top 30 · Huawei Developer Competition LatAm",
    ],
    accent: "amber",
    icon: "paw",
    image: {
      src: "/proyectos/perdido.jpg",
      alt: "Reference capture of Perdido on Google Play",
      label: "Reference view · Google Play",
    },
    featured: true,
    links: [
      { label: "Download on Google Play", href: siteConfig.links.perdido, primary: true },
      { label: "Perdido on TikTok", href: siteConfig.links.perdidoTiktok },
      { label: "View store on En Camino", href: "https://encamino.lat/tienda/perdido" },
    ],
  },
  {
    slug: "wawa-aru",
    name: "Wawa Aru",
    tagline: "Minigames to learn Aymara",
    summary:
      "Website with minigames so children learn Aymara and get closer to their culture. Second place at Hack Aru 2025.",
    description: [
      "Wawa Aru is a website with a series of minigames designed for children to learn Aymara. The project was created during Hack Aru, the first hackathon held in Puno, with the mission of revitalizing an indigenous language that is used less and less.",
      "With my team we worked for 48 hours after several days of bootcamps on product design, cultural relevance and Aymara education. The result combines play and learning so the language is also understood as a way of seeing the world.",
      "The project won second place among the solutions presented. The experience reinforced my interest in technology, culture and social impact.",
    ],
    period: "2025",
    role: "Developer · Wawa Aru team",
    status: "2nd place · Hack Aru 2025",
    categories: ["Education", "Culture", "Hackathon"],
    stack: ["Aymara", "Minigames", "Education", "48 hours"],
    highlights: [
      "2nd place at Hack Aru 2025",
      "Minigames to learn Aymara",
      "Design centered on children and culture",
      "Product built in 48 hours",
    ],
    accent: "violet",
    icon: "language",
    image: {
      src: "/proyectos/wawa-aru.jpg",
      alt: "Wawa Aru team at Hack Aru 2025",
      label: "Hack Aru 2025",
    },
    featured: true,
    links: [
      {
        label: "View post on LinkedIn",
        href: siteConfig.links.wawaAru,
        primary: true,
      },
    ],
  },
  {
    slug: "gobierno-regional-puno",
    name: "MARI · Leave-permit system",
    tagline: "Leave permits with digital signature",
    summary:
      "Web leave-permit system for workers of the Regional Government of Puno, with digital signatures to virtualize the process.",
    description: [
      "MARI is the leave-permit system of the Regional Government of Puno. The permits are forms workers use to leave the office during working hours and justify the actions they are going to perform.",
      "In its first version —the one developed while I was at the institution— the system allowed registering and managing those permits with digital signatures, so the whole process could be done virtually.",
      "I also created and maintained other web systems for the regional government, caring about the stability of platforms already in production.",
    ],
    period: "Sep — Dec 2024",
    role: "Development intern",
    status: "System in production",
    categories: ["Web systems", "Public sector", "Digital signature"],
    stack: ["Web systems", "Digital signature", "Public management", "Permits"],
    highlights: [
      "100% virtual leave permits",
      "Digital signature to validate each request",
      "Registration and tracking of requests",
      "System deployed for the public sector",
    ],
    accent: "sky",
    icon: "building",
    image: {
      src: "/proyectos/mari.jpg",
      alt: "Reference capture of the MARI system of the Regional Government of Puno",
      label: "Reference view · sistemas.regionpuno.gob.pe",
    },
    featured: false,
    links: [
      { label: "View MARI system", href: siteConfig.links.regionPunoMari, primary: true },
    ],
  },
  {
    slug: "anuncios-unap",
    name: "Segmented announcements UNAP",
    tagline: "Internal communication for the university",
    summary:
      "System to publish announcements and notices segmented by groups within Universidad Nacional del Altiplano.",
    description: [
      "Project developed during my internship at Universidad Nacional del Altiplano to manage announcements and notices aimed at specific groups within the university.",
      "We used React on the frontend and Node.js with Express on the backend. The goal was for information to reach the right people without relying on scattered channels.",
    ],
    period: "Feb — May 2024",
    role: "Development intern",
    status: "Institutional project",
    categories: ["Web application", "Communication"],
    stack: ["React", "Node.js", "Express", "Communication"],
    highlights: [
      "Announcements segmented by groups",
      "React frontend",
      "Node.js and Express backend",
    ],
    accent: "rose",
    icon: "megaphone",
    image: {
      src: "/proyectos/anuncios-unap.jpg",
      alt: "Reference portal of Universidad Nacional del Altiplano",
      label: "Reference view · portal.unap.edu.pe",
    },
    featured: false,
    links: [],
  },
];

export const skillGroups: SkillGroup[] = [
  {
    title: "Frontend",
    description: "Fast, accessible interfaces crafted with care.",
    icon: "code",
    items: ["React", "Next.js", "TypeScript", "JavaScript", "Angular", "HTML5", "CSS3"],
  },
  {
    title: "Backend",
    description: "APIs, business logic and MVC architectures.",
    icon: "server",
    items: ["Laravel", "NestJS", "Node.js", "Express", "PHP", "CodeIgniter"],
  },
  {
    title: "Mobile & data",
    description: "Mobile products and data ready to grow.",
    icon: "phone",
    items: ["React Native", "Firebase", "SQL", "MySQL", "REST APIs"],
  },
  {
    title: "Tools",
    description: "What you need to build, collaborate and deploy.",
    icon: "tools",
    items: ["Git", "GitHub", "MVC", "Agile methodologies", "Product"],
  },
];

export const education: Education[] = [
  {
    institution: "Universidad Nacional del Altiplano",
    degree: "Systems Engineering",
    period: "2020 — 2025",
    location: "Puno, Peru",
    description:
      "Training in software development, databases, systems architecture and project management.",
  },
  {
    institution: "COAR Puno",
    degree: "International Baccalaureate · Sciences (Physics and Chemistry)",
    period: "2017 — 2019",
    location: "Puno, Peru",
    description:
      "High-performance school in Puno. Demanding academic training with an international focus, research and multidisciplinary work.",
  },
  {
    institution: "Huawei Latin America",
    degree: "Seeds for the Future 2024",
    period: "2024",
    location: "Regional program",
    description:
      "Selected among the Top 30 of the Seeds for the Future program in Peru, as part of Huawei's 2024 generation.",
  },
];

export const certifications: Certification[] = [
  {
    name: "English Academy",
    issuer: "Platzi",
    year: "2023",
  },
  {
    name: "Intermediate English Course B1",
    issuer: "Platzi",
    year: "2022",
  },
  {
    name: "Logic Programming for Kids with Code.org",
    issuer: "Colegio de Ingenieros del Perú · Organizer and speaker",
    year: "2022",
    href: "https://cippuno-certificados.web.app/verificar/codeorg/CO3604-PON",
  },
];

export const languages = [
  { name: "Spanish", level: "Native" },
  { name: "Quechua", level: "Basic" },
  { name: "English", level: "B1" },
  { name: "Portuguese", level: "Basic" },
] as const;

export const featuredProjects = projects.filter((project) => project.featured);

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
