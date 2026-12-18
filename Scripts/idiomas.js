// 08. TEXTOS DEL SITIO: etiquetas estáticas traducibles.
const siteCopy = {
  metaDescription: {
    es: "Portfolio jugable de Pablo Menéndez-Morán, diseñador de videojuegos especializado en narrativa, sistemas y prototipos.",
    en: "Playable portfolio of Pablo Menéndez-Morán, game designer focused on narrative, systems and prototypes.",
  },
  nav: {
    about: {
      es: "Sobre mí",
      en: "About me",
    },
    skills: {
      es: "Habilidades",
      en: "Skills",
    },
    projects: {
      es: "Proyectos",
      en: "Projects",
    },
    documents: {
      es: "Investigación",
      en: "Research",
    },
    awards: {
      es: "Reconocimientos",
      en: "Recognition",
    },
    experience: {
      es: "Experiencia",
      en: "Experience",
    },
    contact: {
      es: "Contacto ↗",
      en: "Contact ↗",
    },
  },
  hero: {
    eyebrow: {
      es: "Diseñador de videojuegos · narrativa y sistemas",
      en: "Game designer · narrative and systems",
    },
    title: {
      es: "Diseñar es<br><em>entender más allá</em><br>de lo que se ve.",
      en: "To design is<br><em>to understand beyond</em><br> what is visible.",
    },
    lede: {
      es: "Bienvenido a mi portfolio jugable: un recorrido inspirado en algunos de los juegos que me gustan y que han cambiado la industria. Aquí puedes explorar cómo diseño narrativa, sistemas y prototipos, y cómo convierto una idea en algo que se puede jugar.",
      en: "Welcome to my playable portfolio: a journey inspired by some of the games I love and the titles that changed the industry. Explore how I design narrative, systems and prototypes, and how I turn an idea into something you can play.",
    },
    button: {
      es: "Ver proyectos →",
      en: "View projects →",
    },
  },
  about: {
    eyebrow: {
      es: "Sobre mí",
      en: "About me",
    },
    title: {
      es: "Diseñar es <br><em>hacer preguntas.</em>",
      en: "Design is <br><em>asking questions.</em>",
    },
    stats: {
      projects: {
        label: { es: "Proyectos", en: "Projects" },
        detail: { es: "Publicados y jugables", en: "Published and playable" },
      },
      awards: {
        label: { es: "Reconocimientos", en: "Awards" },
        detail: { es: "Premios y menciones", en: "Awards and mentions" },
      },
      languages: {
        label: { es: "Idiomas", en: "Languages" },
        detail: { es: "Español nativo · Inglés C1", en: "Native Spanish · English C1" },
      },
    },
    character: {
      status: {
        es: "ONLINE · DISPONIBLE PARA PROYECTOS",
        en: "ONLINE · AVAILABLE FOR PROJECTS",
      },
      role: {
        es: "Diseñador de videojuegos · narrativa y sistemas",
        en: "Game designer · narrative and systems",
      },
      profile: {
        es: "Me muevo entre el diseño, el arte y el código porque muchas veces una buena idea no se entiende hasta que se puede tocar. Ahí es donde más disfruto: convirtiendo preguntas en prototipos.",
        en: "I work between design, art, and code because a good idea is often not understood until it can be touched. That is where I find the most enjoyment: turning questions into prototypes.",
      },
      profileTwo: {
        es: "Mi forma de trabajar es empezar por una pregunta, construir algo pequeño, probarlo con alguien y ajustar según el feedback. Me gusta colaborar con equipos que quieran hacer juegos con una voz propia.",
        en: "My way of working is to start with a question, build something small, put it in someone’s hands and refine it through feedback. I enjoy collaborating with teams who want to make games with a voice of their own.",
      },
      focusLabel: { es: "Elige tu enfoque", en: "Choose your focus" },
      attributesLabel: { es: "Afinidad", en: "Affinity" },
      passivesLabel: { es: "Habilidades pasivas", en: "Passive abilities" },
      focuses: [
        {
          id: "narrative",
          icon: "story",
          accent: "#ff6b4a",
          soft: "rgba(255, 107, 74, 0.12)",
          name: { es: "Narrativa", en: "Narrative" },
          tagline: { es: "Historia y mundo", en: "Story and world" },
          text: {
            es: "Me interesa que la historia no sea solo algo que se cuenta, sino algo que el jugador descubre mientras juega. Trabajo con personajes, diálogos y reglas del mundo para que cada decisión tenga sentido y la narrativa se apoye en las mecánicas.",
            en: "I want story to be more than something the player is told: it should be something they discover while playing. I work with characters, dialogue and world rules so each decision feels meaningful and the narrative supports the mechanics.",
          },
          core: ["narrative", "visual"],
          affinity: { narrative: 10, systems: 7, prototyping: 7, ux: 8, programming: 5, visual: 9 },
        },
        {
          id: "systems",
          icon: "systems",
          accent: "#b8d96b",
          soft: "rgba(184, 217, 107, 0.12)",
          name: { es: "Sistemas", en: "Systems" },
          tagline: { es: "Reglas y ritmo", en: "Rules and pacing" },
          text: {
            es: "Pienso en las reglas que hacen que una decisión importe y en cómo se relacionan entre sí. Diseño bucles de juego, progresión, ritmo y feedback, y los pruebo pronto para encontrar qué funciona y qué necesita cambiar.",
            en: "I think about the rules that make a decision matter and how they relate to each other. I design gameplay loops, progression, pacing and feedback, then test them early to find what works and what needs to change.",
          },
          core: ["systems", "prototyping"],
          affinity: { narrative: 7, systems: 10, prototyping: 9, ux: 8, programming: 7, visual: 6 },
        },
        {
          id: "prototype",
          icon: "prototype",
          accent: "#7cc7ff",
          soft: "rgba(124, 199, 255, 0.12)",
          name: { es: "Prototipo", en: "Prototype" },
          tagline: { es: "Prototipado, UX/UI y pruebas", en: "Prototyping, UX/UI and testing" },
          text: {
            es: "Convierto ideas, flujos e interfaces en prototipos que se pueden probar cuanto antes. Observo dónde aparecen las dudas, escucho a las personas que los usan y ajusto la experiencia hasta que resulta más clara, cómoda y fácil de entender.",
            en: "I turn ideas, flows and interfaces into prototypes that can be tested early. I look for where people get stuck, listen to their feedback and refine the experience until it feels clearer, more comfortable and easier to understand.",
          },
          core: ["prototyping", "ux", "programming"],
          affinity: { narrative: 6, systems: 8, prototyping: 10, ux: 8, programming: 8, visual: 6 },
        },
      ],
      attributes: [
        { id: "narrative", name: { es: "Diseño narrativo", en: "Narrative design" }, detail: { es: "Historias · diálogos · mundos", en: "Stories · dialogue · worlds" } },
        { id: "systems", name: { es: "Diseño de sistemas", en: "Systems design" }, detail: { es: "Reglas · progresión · ritmo", en: "Rules · progression · pacing" } },
        { id: "prototyping", name: { es: "Prototipado", en: "Prototyping" }, detail: { es: "Probar · iterar · validar", en: "Test · iterate · validate" } },
        { id: "ux", name: { es: "UX / UI", en: "UX / UI" }, detail: { es: "Claridad · flujo · accesibilidad", en: "Clarity · flow · accessibility" } },
        { id: "programming", name: { es: "Programación", en: "Programming" }, detail: { es: "C# · Blueprint · web", en: "C# · Blueprint · web" } },
        { id: "visual", name: { es: "Dirección visual", en: "Visual direction" }, detail: { es: "Arte · mapas · identidad", en: "Art · maps · identity" } },
      ],
      passives: [
        { icon: "loop", title: { es: "Iteración constante", en: "Constant iteration" }, text: { es: "Construyo algo pequeño, lo pruebo y escucho lo que devuelve el juego.", en: "I build something small, test it, and listen to what the game gives back." } },
        { icon: "hybrid", title: { es: "Pensamiento híbrido", en: "Hybrid thinking" }, text: { es: "Conecto diseño, código y arte para que las ideas puedan tocarse.", en: "I connect design, code, and art so ideas can be felt and played." } },
        { icon: "team", title: { es: "Trabajo en equipo", en: "Team player" }, text: { es: "Comunico decisiones con claridad y dejo espacio para otras voces.", en: "I communicate decisions clearly and leave room for other voices." } },
      ],
    },
  },
  skills: {
    eyebrow: {
      es: "Habilidades",
      en: "Skills",
    },
    title: {
      es: "Lo que sé<br><em>hacer.</em>",
      en: "What I<br><em>do.</em>",
    },
    intro: {
      es: "No separo estas áreas como conocimientos individuales. Diseño es mi punto de partida; el resto me ayudan a probar, comunicar y entender mejor las ideas.",
      en: "I do not separate these areas as isolated bodies of knowledge. Design is my starting point; the others help me test, communicate, and better understand ideas.",
    },
  },
  projects: {
    eyebrow: {
      es: "Proyectos",
      en: "Projects",
    },
    title: {
      es: "Ideas hechas<br><em>jugables.</em>",
      en: "Ideas made<br><em>playable.</em>",
    },
    intro: {
      es: "Estos casos muestran cómo convierto ideas en experiencias jugables: el contexto, las decisiones de diseño y mi aportación en cada proyecto.",
      en: "These case studies show how I turn ideas into playable experiences: the context, design decisions and my contribution to each project.",
    },
  },
  documents: {
    eyebrow: {
      es: "Investigación",
      en: "Research",
    },
    title: {
      es: "Experimentos<br><em>y documentos.</em>",
      en: "Experiments<br><em>and documents.</em>",
    },
    intro: {
      es: "Un archivo de casos: cada expediente reúne documentos, experimentos y pruebas de diseño con su ficha de datos.",
      en: "A case archive: each file brings documents, experiments and design tests together with its data sheet.",
    },
    archive: {
      es: "Filtrar expedientes",
      en: "Filter case files",
    },
    definition: {
      es: "<strong>Archivo:</strong> elige un expediente del índice para abrirlo; su documento y su ficha de análisis aparecen a su lado.",
      en: "<strong>Archive:</strong> pick a file from the index to open it; its document and analysis sheet appear next to it.",
    },
    filters: {
      all: {
        es: "Todo",
        en: "All",
      },
      gameplay: {
        es: "Gameplay",
        en: "Gameplay",
      },
      systems: {
        es: "Sistemas",
        en: "Systems",
      },
      ux: {
        es: "UX / UI",
        en: "UX / UI",
      },
      research: {
        es: "Experimentos",
        en: "Experiments",
      },
    },
  },
  awards: {
    eyebrow: {
      es: "Reconocimientos",
      en: "Recognition",
    },
    title: {
      es: "Trabajo que<br><em>deja señal.</em>",
      en: "Work that<br><em>leaves a mark.</em>",
    },
    intro: {
      es: "Son momentos y proyectos que me han dado una excusa para seguir haciendo cosas. Pulsa una tarjeta para conocer el contexto y ver la referencia externa.",
      en: "These are moments and projects that gave me another reason to keep making things. Open a card to see the context and the external reference.",
    },
  },
  experience: {
    eyebrow: {
      es: "Experiencia",
      en: "Experience",
    },
    title: {
      es: "Aprender<br><em>haciendo.</em>",
      en: "Learning<br><em>by doing.</em>",
    },
    intro: {
      es: "No es una lista de puestos perfectos: son los lugares y aprendizajes que han ido dando forma a mi manera de diseñar.",
      en: "This is not a list of perfect job titles: it is a record of the places and lessons that have shaped the way I design.",
    },
  },
  contact: {
    eyebrow: {
      es: "Contacto",
      en: "Contact",
    },
    title: {
      es: "¿Hablamos de<br><em>un juego?</em>",
      en: "Shall we talk about<br><em>a game?</em>",
    },
    body: {
      es: "Si tienes una idea, un prototipo a medias o un problema de diseño que quieras mirar desde otro ángulo, escríbeme. Me gusta hablar de juegos antes de que estén resueltos.",
      en: "If you have an idea, a half-finished prototype or a design problem you want to look at from another angle, write to me. I like talking about games before they are solved.",
    },
    button: {
      es: "Escribir un mensaje →",
      en: "Write a message →",
    },
    github: {
      es: "GitHub <small>pendiente</small>",
      en: "GitHub <small>pending</small>",
    },
    cv: {
      es: "CV <small>pendiente</small>",
      en: "CV <small>pending</small>",
    },
  },
  footer: {
    description: {
      es: "Diseñado, desarrollado y revisado muchas veces con curiosidad.",
      en: "Designed, developed and revised many times with curiosity.",
    },
    back: {
      es: "Volver arriba ↑",
      en: "Back to top ↑",
    },
  },
};

// 09. DICCIONARIO: equivalencias para el contenido breve y dinámico.
const translations = {
  "Sobre mí": "About me",
  Habilidades: "Skills",
  Proyectos: "Projects",
  Laboratorio: "Lab",
  Reconocimientos: "Recognition",
  Experiencia: "Experience",
  Contacto: "Contact",
  Documentación: "Documentation",
  "Ideas convertidas": "Ideas turned",
  "Explorar archivo": "Explore archive",
  Todo: "All",
  Sistemas: "Systems",
  Investigación: "Research",
  Piezas: "Pieces",
  "Archivo vivo": "Living archive",
  "Abrir documento": "Open document",
  "Documento por publicar": "Document to publish",
  "Proyecto relacionado": "Related project",
  Formato: "Format",
  Idiomas: "Languages",
  Año: "Year",
  "Pequeñas pruebas": "Small experiments",
  "Abrir experimento": "Open experiment",
  "Ver mis proyectos": "View my projects",
  "Ver ficha completa": "View full case study",
  "Ver página del proyecto": "View project page",
  "Volver a proyectos": "Back to projects",
  Proceso: "Process",
  Resultado: "Result",
  "Ver experiencia": "View experience",
  "Qué hice": "What I did",
  "Principales áreas trabajadas": "Main areas covered",
  "Qué aprendí": "What I learned",
  "Ver reconocimiento": "View recognition",
  "Escribir un mensaje": "Write a message",
  "Volver arriba": "Back to top",
  "ÁREA PRINCIPAL": "CORE AREA",
  "ÁREA COMPLEMENTARIA": "SUPPORTING AREA",
  "Diseño de videojuegos": "Game design",
  "Diseño y prototipado": "Design and prototyping",
  "Inteligencia artificial": "Artificial intelligence",
  Arte: "Art",
  Programación: "Programming",
  "Me gusta pensar en las reglas como el idioma del juego: tienen que ser claras, pero también dejar espacio para que el jugador las interprete y se sorprenda.":
    "I like to think of rules as the language of a game: they have to be clear, while still leaving room for the player to interpret them and be surprised.",
  "Estoy aprendiendo a usar la IA como una herramienta de exploración, no como un sustituto de las decisiones.":
    "I am learning to use AI as a tool for exploration, not as a substitute for decision-making.",
  "Programo lo suficiente para que una idea deje de ser una explicación y se convierta en algo que podamos jugar.":
    "I code enough for an idea to stop being an explanation and become something we can play.",
  "El arte me ayuda a pensar con claridad y a que una idea empiece a tener una identidad propia.":
    "Art helps me think clearly and gives an idea the beginnings of its own identity.",
  "Diseño de Narrativa": "Narrative design",
  "Diseño de sistemas": "Systems design",
  "UX/UI": "UX/UI",
  "Prototipado y Testeo": "Prototyping and testing",
  Gamificación: "Gamification",
  "Fundamentos de IA y Machine Learning":
    "AI and machine learning fundamentals",
  Prompting: "Prompting",
  "Soft IA": "Soft AI",
  "Aplicacion de IA para el analisis de datos": "AI for data analysis",
  "Aplicación de herramientas para optimización": "Tools for optimisation",
  "Blueprint unreal": "Unreal Blueprints",
  "Html, css y js": "HTML, CSS and JS",
  "Aprendiendo C++": "Learning C++",
  "Pixel Art": "Pixel art",
  "Diseño de mapas": "Map design",
  "Documentación visual": "Visual documentation",
  "Premio de Publicación y 3º Puesto": "Publication Award and 3rd place",
  "Añadir motor y herramientas": "Add engine and tools",
  "Añadir tu rol": "Add your role",
  "Añadir fecha": "Add date",
  "Contenido por completar": "Content to complete",
  "Añadir proyecto real": "Add real project",
  "Caso destacado": "Featured case",
  "Proyecto no encontrado": "Project not found",
  "La ficha solicitada no está disponible. Vuelve al portfolio para explorar los casos publicados.":
    "This case study is not available. Return to the portfolio to explore the published work.",
  "Diseño de mecánicas": "Mechanics design",
  "UX y documentación": "UX and documentation",
  Ideación: "Ideation",
  "Prototipado visual": "Visual prototyping",
  "Criterio y revisión": "Judgement and review",
  "Dirección visual": "Visual direction",
  Bocetado: "Sketching",
  "Pixel art": "Pixel art",
  Composición: "Composition",
  Prototipado: "Prototyping",
  "C#": "C#",
  "Unreal y Construct": "Unreal and Construct",
  "Desarrollo web": "Web development",
  Herramientas: "Tools",
  Reconocimiento: "Recognition",
  "Visitar página externa": "Visit external page",
  "Abrir enlace externo": "Open external link",
  "Ficha de proyecto": "Project case study",
  Resumen: "Overview",
  "Mis contribuciones": "My contributions",
  "Detalles del proyecto": "Project details",
  Galería: "Gallery",
  "Abrir demo": "Open demo",
  "Fecha de creación": "Created",
  "Mi rol": "My role",
  "Año": "Year",
  "Formato": "Format",
  "Género": "Genre",
  "Estado": "Status",
  "Datos del proyecto": "Project details",
  "Ver proyecto": "View project",
  Descripción: "Description",
  "Lo aprendido": "What I learned",
  "Resumen del juego": "Game overview",
  "Galería del proyecto": "Project gallery",
  "Visitar la página del juego": "Visit the game website",
  "Equipo": "Team",
  "Cerrar navegación": "Close navigation",
  "Abrir navegación": "Open navigation",
  "Rol y herramientas": "Role and tools",
  "Puntos de Rebote": "Bounce points",
  "Congelar física": "Freeze physics",
  "Reanudar física": "Resume physics",
  "Jugar con físicas": "Play with physics",
  "Salir": "Exit",
  "Récord": "High score",
  "Haz doble clic para reiniciar el récord": "Double-click to reset the high score",
  "Reiniciar récord": "Reset high score",
  "¿Deseas reiniciar tu récord a 0?": "Do you want to reset your high score to 0?",
  "Puntuación": "Score",
  "HIT ESTRELLA": "STAR HIT",
  "¡EXPLOSIÓN ESTELAR x2!": "STAR BURST x2!",
  "Caso de estudio": "Case study",
  "Experimento jugable": "Playable experiment",
  "Trabajo en equipo": "Team project",
  "Reto de innovación": "Innovation challenge",
  "Hackathon de impacto": "Impact hackathon",
  "Primer puesto": "First place",
  Fotografía: "Photography",
  Ideathon: "Ideathon",
  "Game Jam": "Game Jam",
  "Movimiento y cámara": "Movement and camera",
  "Interfaz en contexto": "Interface in context",
  "Idea en 48 horas": "An idea in 48 hours",
  "Prototipo de mecánica": "Mechanic prototype",
  "Experimento UX": "UX experiment",
  "Una prueba pequeña para estudiar cómo el ritmo del movimiento cambia la lectura de un nivel.":
    "A small test exploring how movement rhythm changes the way a level is read.",
  "Una exploración de cómo presentar información sin interrumpir la atención del jugador.":
    "An exploration of how to present information without interrupting the player's attention.",
  "Un experimento breve para aprender qué decisiones sobreviven cuando el tiempo obliga a priorizar.":
    "A short experiment to learn which decisions survive when time forces prioritisation.",
  "Match in Games · UDIT": "Match in Games · UDIT",
  "IndesIAhack · Ferrovial": "IndesIAhack · Ferrovial",
  "IndesIAhack · Global": "IndesIAhack · Global",
  "Hack For Good · Telefónica": "Hack For Good · Telefónica",
  "HackSTEM · Barrio Sésamo India": "HackSTEM · Sesame Street India",
  "Ideathon Amadeus": "Amadeus Ideathon",
  "Madrid Game Jam": "Madrid Game Jam",
  "Premio de fotografía OPPO × UDIT": "OPPO × UDIT Photography Award",
};

// 10. IDIOMA: resolución de textos según la selección actual.
let language = "es";

const tr = (text) => {
  if (text && typeof text === "object") return text[language] || text.es || "";
  return language === "en" ? translations[text] || text : text;
};