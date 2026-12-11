const es = {
  meta: {
    title: 'Victor Villazón · Senior Frontend Developer · Fullstack con Next.js',
    description: 'Victor Villazón, Senior Frontend Developer que construye productos completos con Next.js. SaaS y fintech con Vue.js, React, TypeScript, Node.js y bases de datos SQL.',
    ogTitle: 'Productos SaaS y fintech de punta a punta, con código que dura'
  },
  nav: {
    home: 'Inicio - Victor Villazón',
    main: 'Principal',
    skills: 'Habilidades',
    projects: 'Proyectos',
    contact: 'Contacto',
    blog: 'Blog',
    language: 'Idioma'
  },
  hero: {
    location: 'Remoto · Chiclayo, Perú (UTC-5)',
    greeting: 'Hola, soy Victor Villazón · Senior Frontend Developer · Fullstack con Next.js',
    titleStart: 'Productos SaaS y fintech de punta a punta, con interfaces claras y ',
    titleHighlight: 'código que dura.',
    intro: 'Llevo +10 años creando productos para equipos en EE. UU., Latinoamérica y Europa. He liderado arquitecturas frontend desde cero, migraciones a microfrontends y equipos de hasta 6 desarrolladores. En mis propios productos hago todo el ciclo: planificación, modelo de datos, APIs, autenticación y deploy con Next.js, Drizzle y Turso. También formo desarrolladores: +500 alumnos.',
    cta: 'Ver proyectos',
    photoAlt: 'Foto de Victor Villazón'
  },
  skills: {
    label: '01 / HABILIDADES',
    title: 'Habilidades clave',
    english: 'Inglés B2 / profesional.',
    areas: {
      frontend: 'Frontend',
      backend: 'Backend y datos',
      architecture: 'Arquitectura',
      quality: 'Calidad y testing',
      performance: 'Rendimiento y UX',
      devops: 'Cloud y DevOps',
      ai: 'Desarrollo asistido por IA'
    }
  },
  projects: {
    label: '02 / PORTAFOLIO',
    title: 'Proyectos seleccionados',
    subtitle: 'Productos en producción, proyectos propios y retos técnicos.',
    filterLabel: 'Filtrar proyectos',
    all: 'Todos'
  },
  card: {
    project: 'Proyecto',
    featured: 'Destacado',
    live: 'En producción',
    professional: 'Proyecto profesional',
    role: 'Mi rol: ',
    collaborators: 'Colaboradores: ',
    screenshotOf: 'Captura de',
    technologies: 'Tecnologías',
    demo: 'Demo',
    code: 'Código'
  },
  contact: {
    title: '¿Construimos algo juntos?',
    subtitle: 'Escríbeme por LinkedIn o revisa mi código en GitHub.'
  },
  blog: {
    metaTitle: 'Blog de desarrollo web: HTML, CSS y JavaScript · Victor Villazón',
    metaDescription: 'Aprende HTML, CSS y JavaScript con ejemplos reales: artículos para programadores trainee y junior.',
    label: 'BLOG',
    title: 'Aprende desarrollo web con ejemplos reales',
    subtitle: 'Busca un tema o sigue el índice: cada serie va de lo más básico a lo más avanzado.',
    filterLabel: 'Filtrar por serie',
    all: 'Todas',
    levels: {
      basic: 'Básico',
      intermediate: 'Intermedio',
      advanced: 'Avanzado'
    },
    indexLabel: 'Índice del blog',
    indexTitle: 'ÍNDICE',
    moduleLabel: 'Módulo',
    otherModule: 'Más artículos',
    seriesDescriptions: {
      html: 'Etiquetas con significado, formularios, componentes nativos y una web que carga rápido.',
      css: 'Del modelo de caja a Grid: cómo se aplican los estilos, cómo se colocan las cosas y cómo se adaptan.',
      javascript: 'Desde let y const hasta las novedades del lenguaje que ya se usan en el trabajo.',
      ejercicios: 'Practica lo aprendido con ejercicios y pruebas técnicas reales. La solución siempre está oculta.',
      frameworks: 'Las herramientas que se usan en los proyectos reales, explicadas desde lo que ya sabes de HTML, CSS y JavaScript.',
      backend: 'JavaScript fuera del navegador: Node.js, Express, bases de datos y tus propias APIs.',
      typescript: 'JavaScript con tipos: detecta errores antes de ejecutar y valida datos de verdad con Zod.',
      python: 'El lenguaje más popular para empezar: de las variables a la POO, los decoradores, asyncio y tu propia API con FastAPI.',
      seguridad: 'Cifrado, ataques web y cómo defender tu frontend y tus integraciones, explicado sin miedo.',
      testing: 'Pruebas automáticas con Vitest y Testing Library, y cómo trabajar con TDD.',
      devops: 'Del "en mi máquina funciona" a internet: contenedores con Docker, la nube de AWS y la entrega continua.',
      ingenieria: 'Principios y arquitectura para escribir software que dure: SOLID, patrones, deuda técnica y DDD.',
      ia: 'Cómo funcionan los LLM, cómo usarlos bien y cómo construir tus propias funciones con IA sin perder el criterio.',
      carrera: 'Herramientas del día a día, habilidades blandas, entrevistas (también en inglés) y cómo conseguir y mantener tu primer trabajo.'
    },
    series: {
      html: 'HTML',
      css: 'CSS',
      javascript: 'JavaScript',
      ejercicios: 'Ejercicios',
      frameworks: 'Frameworks',
      backend: 'Backend',
      typescript: 'TypeScript',
      python: 'Python',
      seguridad: 'Seguridad',
      testing: 'Testing',
      devops: 'DevOps',
      ingenieria: 'Ingeniería de software',
      ia: 'IA para developers',
      carrera: 'Carrera'
    },
    empty: 'Todavía no hay artículos en esta serie.',
    searchLabel: 'Buscar artículos',
    searchPlaceholder: 'Busca un tema: grid, fetch, formularios…',
    searchShortcut: 'Pulsa / para buscar',
    clearSearch: 'Borrar búsqueda',
    statusAll: 'Todos los artículos, en orden de lectura.',
    statusQuery: (query) => `Resultados para «${query}».`,
    statusFiltered: 'Artículos filtrados por serie.',
    noResults: (query) => `No encontré artículos sobre «${query}».`,
    noResultsHint: 'Prueba con otra palabra o revisa las otras series.',
    spanishOnly: null,
    aiDisclaimer: 'La IA escribe el primer borrador; yo hago el code review. Nada se publica sin mi aprobado, para que cada explicación sea clara y correcta.',
    minRead: 'min de lectura',
    draft: 'Borrador',
    new: 'Nuevo',
    back: 'Volver al blog',
    backToTop: 'Volver arriba',
    video: 'Mira la versión en video',
    ctaTitle: '¿Te sirvió este artículo?',
    ctaText: 'Cuéntame qué tema quieres que trate después o escríbeme si estás construyendo algo.',
    ctaButton: 'Escríbeme por LinkedIn',
    dateLocale: 'es-PE'
  }
}

export default es
