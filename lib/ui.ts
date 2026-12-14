import type { Lang } from "./lang";

const es = {
  nav: [
    { label: "Sobre mí", href: "/#sobre-mi" },
    { label: "Experiencia", href: "/#experiencia" },
    { label: "Proyectos", href: "/#proyectos" },
    { label: "Stack", href: "/#stack" },
    { label: "Formación", href: "/#formacion" },
    { label: "Contacto", href: "/#contacto" },
  ],
  header: {
    role: "Full Stack Developer",
    cta: "Hablemos",
    menuOpen: "Abrir menú",
    menuClose: "Cerrar menú",
    mobileCta: "Escribirme",
    brandAria: "Ir al inicio",
  },
  theme: { toLight: "Activar tema claro", toDark: "Activar tema oscuro" },
  lang: { label: "Idioma", switchTo: "English", current: "ES" },
  footer: {
    role: "Full Stack Developer",
    about:
      "Desarrollador full stack en Puno, Perú. Construyo productos web y móviles con foco en impacto social y experiencia de usuario.",
    nav: "Navegación",
    projects: "Proyectos",
    contact: "Contacto",
    allProjects: "Todos los proyectos",
    rights: "Todos los derechos reservados.",
    built: "Diseñado y construido con Next.js en Puno, Perú.",
    socialAria: "Redes y contacto",
  },
  hero: {
    availability: "Disponible para nuevas oportunidades",
    kicker: "Hola, soy",
    role: "Desarrollador Full Stack",
    description:
      "Soy German Oliver Chura Condori, egresado de Ingeniería de Sistemas y desarrollador full stack. Construyo productos web y móviles con React, Next.js, Laravel y NestJS, con foco en impacto social, rendimiento y experiencias que la gente quiera usar.",
    ctaProjects: "Explorar proyectos",
    ctaTalk: "Hablemos",
    ctaCv: "Ver CV",
    socialAria: "Perfiles profesionales",
    perdidoApp: "Perdido App",
    noteTitle: "Producto + código",
    noteText: "De la idea al despliegue.",
    statsAria: "Logros y experiencia",
    techAria: "Tecnologías principales",
  },
  about: {
    eyebrow: "Sobre mí",
    title: "Tecnología con propósito,\nproducto a medida.",
    description:
      "Me muevo entre el producto y el código: entender el problema, diseñar una solución y construirla de punta a punta.",
    lead: "Soy German Oliver Chura Condori, egresado de Ingeniería de Sistemas de la Universidad Nacional del Altiplano. Me apasiona construir software que resuelva problemas reales y acerque oportunidades a más personas.",
    p2: "Actualmente desarrollo En Camino, un marketplace que conecta emprendedores locales de Perú con nuevos clientes. Antes trabajé en Netsolutions Peru, el Gobierno Regional de Puno y la UNAP, y lideré Perdido Tech, la app con la que llegamos al Top 30 de la Huawei Developer Competition en Latinoamérica.",
    p3: "También participé en Hack Aru, la primera hackathon de Puno, donde construimos Wawa Aru, una web de minijuegos para aprender aimara que obtuvo el segundo lugar.",
    quote:
      "“Me considero una persona entusiasta por mejorar el mundo. Sé que las bases de estas mejoras son la educación, la disciplina y el trabajo multidisciplinario.”",
    quoteFooter: "Mi perfil de LinkedIn",
    current: "Actualmente",
    currentText:
      "Desarrollo full stack en En Camino y estoy abierto a nuevas oportunidades.",
    currentLink: "Ver En Camino",
  },
  experience: {
    eyebrow: "Experiencia",
    title: "Dónde he construido",
    description:
      "Más de dos años trabajando en productos web y móviles, en equipos remotos, el sector público y proyectos propios.",
    current: "Actual",
    areasAria: "Áreas de",
  },
  projects: {
    eyebrow: "Proyectos",
    title: "Cosas que he construido",
    description:
      "Productos con impacto social, plataformas para emprendedores y sistemas que resuelven problemas concretos.",
    all: "Ver todos los proyectos",
    view: "Ver proyecto",
    techAria: "Tecnologías y categorías",
    linksAria: "Enlaces de",
  },
  stack: {
    eyebrow: "Stack",
    title: "Herramientas con las que trabajo",
    description:
      "Un stack versátil para construir productos completos, desde la interfaz hasta la base de datos.",
    techAria: "Tecnologías de",
    languagesTitle: "Idiomas",
    languagesDesc: "Español nativo, quechua básico, inglés B1 y portugués básico.",
  },
  process: {
    eyebrow: "Cómo trabajo",
    title: "De la idea al despliegue",
    description:
      "Un proceso claro para convertir problemas reales en productos que la gente quiera usar.",
    steps: [
      {
        title: "Descubrir",
        description:
          "Entiendo el problema, los usuarios y el objetivo real del producto antes de escribir código.",
      },
      {
        title: "Diseñar",
        description:
          "Defino arquitectura, modelo de datos y flujos; valido con diagramas UML y prototipos.",
      },
      {
        title: "Construir",
        description:
          "Desarrollo de punta a punta con React, Next.js, Laravel y NestJS, cuidando rendimiento y calidad.",
      },
      {
        title: "Desplegar e iterar",
        description:
          "Publico, mido y mejoro con feedback real, manteniendo el producto estable y en evolución.",
      },
    ],
  },
  education: {
    eyebrow: "Formación",
    title: "Educación y certificaciones",
    description: "Una base académica exigente y aprendizaje continuo fuera del aula.",
    certifications: "Certificaciones",
    certAria: "Ver certificado de",
    note: "También fui seleccionado entre los Top 30 de Seeds for the Future 2024 de Huawei en Perú y participé como organizador y ponente en talleres de programación lógica para niños con Code.org.",
  },
  contact: {
    eyebrow: "Contacto",
    title: "¿Construimos algo juntos?",
    description:
      "Tengo experiencia construyendo productos desde cero y colaborando con equipos remotos. Si buscas un desarrollador full stack para tu equipo o proyecto, hablemos.",
    writeMe: "Escríbeme",
    remote: "Remoto",
    form: {
      name: "Nombre",
      namePh: "Tu nombre",
      email: "Correo",
      emailPh: "tu@correo.com",
      message: "Mensaje",
      messagePh: "Cuéntame sobre tu proyecto o la oportunidad que tienes en mente.",
      send: "Enviar mensaje",
      sentNote: "Se abrió tu cliente de correo. Si no ocurre, escríbeme directamente.",
      note: "El formulario abrirá tu cliente de correo con el mensaje listo.",
      subject: "Contacto desde el portafolio",
      greeting: "Hola German,",
    },
  },
  projectsPage: {
    home: "Inicio",
    projects: "Proyectos",
    eyebrow: "Portafolio",
    title: "Proyectos con propósito",
    description:
      "Una selección de productos web y móviles en los que he trabajado: marketplaces, apps de impacto social, sistemas públicos y plataformas institucionales.",
    meta: "proyectos · Puno, Perú · Trabajo remoto",
    ctaTitle: "¿Tienes un proyecto en mente?",
    ctaText:
      "Cuéntame qué quieres construir. Puedo ayudarte con la parte web, móvil, APIs y todo lo que hay entre medio.",
    ctaWrite: "Escribirme",
    ctaContact: "Ver contacto",
  },
  projectPage: {
    home: "Inicio",
    projects: "Proyectos",
    story: "El proyecto",
    storyTitle: "Cómo nació y qué construimos",
    highlights: "Lo que destaca",
    facts: "Ficha del proyecto",
    role: "Rol",
    period: "Periodo",
    status: "Estado",
    tech: "Tecnologías y áreas",
    links: "Enlaces",
    fallback:
      "Este proyecto es parte de mi experiencia profesional. Si quieres saber más, escríbeme.",
    contactAbout: "Contactar sobre este proyecto",
    all: "Todos los proyectos",
    prev: "Proyecto anterior",
    next: "Siguiente proyecto",
    categoriesAria: "Categorías del proyecto",
    stackAria: "Tecnologías del proyecto",
  },
  notFound: {
    metaTitle: "Página no encontrada",
    title: "Esta página no existe.",
    description:
      "Puede que el enlace haya cambiado o que la página todavía no esté publicada. Vuelve al inicio o escríbeme directamente.",
    home: "Volver al inicio",
    email: "Escribirme",
  },
  cv: {
    trigger: "Ver CV",
    title: "Currículum",
    hint: "Usa los controles del visor para hacer zoom o desplazarte.",
    download: "Descargar PDF",
    openTab: "Abrir en pestaña",
    close: "Cerrar",
  },
};

export type UI = typeof es;

const en: UI = {
  nav: [
    { label: "About", href: "/#sobre-mi" },
    { label: "Experience", href: "/#experiencia" },
    { label: "Projects", href: "/#proyectos" },
    { label: "Stack", href: "/#stack" },
    { label: "Education", href: "/#formacion" },
    { label: "Contact", href: "/#contacto" },
  ],
  header: {
    role: "Full Stack Developer",
    cta: "Let's talk",
    menuOpen: "Open menu",
    menuClose: "Close menu",
    mobileCta: "Email me",
    brandAria: "Go to home",
  },
  theme: { toLight: "Switch to light theme", toDark: "Switch to dark theme" },
  lang: { label: "Language", switchTo: "Español", current: "EN" },
  footer: {
    role: "Full Stack Developer",
    about:
      "Full stack developer in Puno, Peru. I build web and mobile products focused on social impact and user experience.",
    nav: "Navigation",
    projects: "Projects",
    contact: "Contact",
    allProjects: "All projects",
    rights: "All rights reserved.",
    built: "Designed and built with Next.js in Puno, Peru.",
    socialAria: "Social and contact",
  },
  hero: {
    availability: "Available for new opportunities",
    kicker: "Hi, I'm",
    role: "Full Stack Developer",
    description:
      "I'm German Oliver Chura Condori, a Systems Engineering graduate and full stack developer. I build web and mobile products with React, Next.js, Laravel and NestJS, focused on social impact, performance and experiences people want to use.",
    ctaProjects: "Explore projects",
    ctaTalk: "Let's talk",
    ctaCv: "View CV",
    socialAria: "Professional profiles",
    perdidoApp: "Perdido App",
    noteTitle: "Product + code",
    noteText: "From idea to deployment.",
    statsAria: "Achievements and experience",
    techAria: "Main technologies",
  },
  about: {
    eyebrow: "About me",
    title: "Technology with purpose,\ntailor-made product.",
    description:
      "I work between product and code: understand the problem, design a solution and build it end to end.",
    lead: "I'm German Oliver Chura Condori, a Systems Engineering graduate from Universidad Nacional del Altiplano. I love building software that solves real problems and brings opportunities to more people.",
    p2: "I currently develop En Camino, a marketplace connecting local Peruvian entrepreneurs with new customers. Before that I worked at Netsolutions Peru, the Regional Government of Puno and UNAP, and led Perdido Tech, the app that reached the Top 30 at the Huawei Developer Competition in Latin America.",
    p3: "I also took part in Hack Aru, the first hackathon in Puno, where we built Wawa Aru, a minigame site to learn Aymara that won second place.",
    quote:
      "“I consider myself an enthusiast for making the world better. I know the foundations of those improvements are education, discipline and multidisciplinary work.”",
    quoteFooter: "My LinkedIn profile",
    current: "Currently",
    currentText:
      "Full stack development at En Camino and open to new opportunities.",
    currentLink: "Visit En Camino",
  },
  experience: {
    eyebrow: "Experience",
    title: "Where I've built",
    description:
      "More than two years working on web and mobile products, in remote teams, the public sector and my own projects.",
    current: "Current",
    areasAria: "Areas of",
  },
  projects: {
    eyebrow: "Projects",
    title: "Things I've built",
    description:
      "Products with social impact, platforms for entrepreneurs and systems that solve concrete problems.",
    all: "See all projects",
    view: "View project",
    techAria: "Technologies and categories",
    linksAria: "Links of",
  },
  stack: {
    eyebrow: "Stack",
    title: "Tools I work with",
    description:
      "A versatile stack to build complete products, from the interface to the database.",
    techAria: "Technologies of",
    languagesTitle: "Languages",
    languagesDesc: "Native Spanish, basic Quechua, English B1 and basic Portuguese.",
  },
  process: {
    eyebrow: "How I work",
    title: "From idea to deployment",
    description:
      "A clear process to turn real problems into products people want to use.",
    steps: [
      {
        title: "Discover",
        description:
          "I understand the problem, the users and the real product goal before writing code.",
      },
      {
        title: "Design",
        description:
          "I define architecture, data model and flows; I validate with UML diagrams and prototypes.",
      },
      {
        title: "Build",
        description:
          "End-to-end development with React, Next.js, Laravel and NestJS, caring about performance and quality.",
      },
      {
        title: "Deploy and iterate",
        description:
          "I ship, measure and improve with real feedback, keeping the product stable and evolving.",
      },
    ],
  },
  education: {
    eyebrow: "Education",
    title: "Education and certifications",
    description: "A demanding academic base and continuous learning outside the classroom.",
    certifications: "Certifications",
    certAria: "View certificate of",
    note: "I was also selected among the Top 30 of the Huawei Seeds for the Future 2024 in Peru and took part as organizer and speaker in logic programming workshops for kids with Code.org.",
  },
  contact: {
    eyebrow: "Contact",
    title: "Shall we build something together?",
    description:
      "I have experience building products from scratch and collaborating with remote teams. If you're looking for a full stack developer for your team or project, let's talk.",
    writeMe: "Email me",
    remote: "Remote",
    form: {
      name: "Name",
      namePh: "Your name",
      email: "Email",
      emailPh: "you@email.com",
      message: "Message",
      messagePh: "Tell me about your project or the opportunity you have in mind.",
      send: "Send message",
      sentNote: "Your email client opened. If not, email me directly.",
      note: "The form will open your email client with the message ready.",
      subject: "Contact from the portfolio",
      greeting: "Hi German,",
    },
  },
  projectsPage: {
    home: "Home",
    projects: "Projects",
    eyebrow: "Portfolio",
    title: "Projects with purpose",
    description:
      "A selection of web and mobile products I've worked on: marketplaces, social-impact apps, public systems and institutional platforms.",
    meta: "projects · Puno, Peru · Remote work",
    ctaTitle: "Have a project in mind?",
    ctaText:
      "Tell me what you want to build. I can help with the web, mobile, APIs and everything in between.",
    ctaWrite: "Email me",
    ctaContact: "See contact",
  },
  projectPage: {
    home: "Home",
    projects: "Projects",
    story: "The project",
    storyTitle: "How it started and what we built",
    highlights: "What stands out",
    facts: "Project details",
    role: "Role",
    period: "Period",
    status: "Status",
    tech: "Technologies and areas",
    links: "Links",
    fallback:
      "This project is part of my professional experience. If you want to know more, email me.",
    contactAbout: "Contact about this project",
    all: "All projects",
    prev: "Previous project",
    next: "Next project",
    categoriesAria: "Project categories",
    stackAria: "Project technologies",
  },
  notFound: {
    metaTitle: "Page not found",
    title: "This page doesn't exist.",
    description:
      "The link may have changed or the page may not be published yet. Go back home or email me directly.",
    home: "Back to home",
    email: "Email me",
  },
  cv: {
    trigger: "View CV",
    title: "Resume",
    hint: "Use the viewer controls to zoom or scroll.",
    download: "Download PDF",
    openTab: "Open in tab",
    close: "Close",
  },
};

export const ui: Record<Lang, UI> = { es, en };

export function getUi(lang: Lang): UI {
  return ui[lang];
}
