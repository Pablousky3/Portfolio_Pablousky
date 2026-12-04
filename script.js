// 01. INICIO: decide qué vista montar y conecta controles comunes.
document.addEventListener("DOMContentLoaded", () => {
  const isProjectPage = document.body.dataset.page === "project";
  if (isProjectPage) {
    applyStaticLanguage();
    renderProjectPage();
  } else {
    renderProjects();
    renderSkills();
    renderDocuments();
    applyStaticLanguage();
    setupDocumentFilters();
    setupScrollAnimations();
        setupFloatingPhysics();
  }
  setupNavigation();
  $("#modal-close")?.addEventListener("click", closeModal);
  modalBackdrop?.addEventListener("click", (event) => {
    if (event.target === modalBackdrop) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (modalBackdrop && !modalBackdrop.hidden) {
      closeModal();
      return;
    }
    if (isProjectPage) window.location.href = "index.html#projects";
  });
});

// 02. MARCA: alterna la imagen estática y animada del personaje (cambia según el enfoque de "Sobre mí").
const MASCOTS = {
  // naranja (Narrativa): la mascota original
  narrative: {
    still: "Imagenes/personaje-estatico.png",
    idle: "Imagenes/personaje.gif",
    pawnIdle: "Imagenes/recorrido-parado.gif",
    pawnRun: "Imagenes/recorrido-correr.gif",
  },
  // verde (Sistemas)
  systems: {
    still: "Imagenes/mascota-verde-estatico.png",
    idle: "Imagenes/mascota-verde-idle.gif",
    pawnIdle: "Imagenes/mascota-verde-idle.gif",
    pawnRun: "Imagenes/mascota-verde-correr.gif",
  },
  // azul (Prototipo)
  prototype: {
    still: "Imagenes/mascota-azul-estatico.png",
    idle: "Imagenes/mascota-azul-idle.gif",
    pawnIdle: "Imagenes/mascota-azul-idle.gif",
    pawnRun: "Imagenes/mascota-azul-correr.gif",
  },
};
const FOCUS_ACCENTS = {
  narrative: "#ff6b4a",
  systems: "#b8d96b",
  prototype: "#7cc7ff",
};
let savedMascotFocus = "narrative";
try {
  savedMascotFocus = localStorage.getItem("pmm:selected-focus") || savedMascotFocus;
} catch {
  /* El navegador puede bloquear el almacenamiento en modo privado. */
}
let currentMascot = MASCOTS[savedMascotFocus] || MASCOTS.narrative;
const applyPersistedFocusTheme = (focusId = savedMascotFocus) => {
  const accent = FOCUS_ACCENTS[focusId] || FOCUS_ACCENTS.narrative;
  document.documentElement.style.setProperty("--coral", accent);
  document.documentElement.style.setProperty("--pmm-accent", accent);
};
applyPersistedFocusTheme();
window.pmmMascot = () => currentMascot;

// Precarga para que el cambio de color/hover no parpadee.
Object.values(MASCOTS).forEach((m) =>
  Object.values(m).forEach((src) => { new Image().src = src; }),
);

const character = document.querySelector(".brand-character");
let characterHovered = false;

if (character) {
  character.dataset.gif = currentMascot.idle;
  character.src = currentMascot.still;
  character.addEventListener("mouseenter", () => {
    characterHovered = true;
    character.src = currentMascot.idle;
  });
  character.addEventListener("mouseleave", () => {
    characterHovered = false;
    character.src = currentMascot.still;
  });
}

// Cambia la mascota del nav y del recorrido de niveles según el enfoque activo.
window.pmmSetMascot = (focusId) => {
  currentMascot = MASCOTS[focusId] || MASCOTS.narrative;
  applyPersistedFocusTheme(focusId);
  try {
    localStorage.setItem("pmm:selected-focus", focusId);
  } catch {
    /* La mascota sigue funcionando aunque no haya almacenamiento disponible. */
  }
  if (character) {
    character.dataset.gif = currentMascot.idle;
    character.src = characterHovered ? currentMascot.idle : currentMascot.still;
  }
  document.querySelectorAll(".pmm-pawn .pmm-idle").forEach((img) => { img.src = currentMascot.pawnIdle; });
  document.querySelectorAll(".pmm-pawn .pmm-run").forEach((img) => { img.src = currentMascot.pawnRun; });
  window.dispatchEvent(new CustomEvent("pmm:mascot-changed"));
};

// 03. UTILIDADES: normalización de listas y registro de eventos.
const arr = (value) => (Array.isArray(value) ? value : []);

const onAll = (selector, event, callback, root = document) =>
  root
    .querySelectorAll(selector)
    .forEach((element) => element.addEventListener(event, callback));

// 04. DATOS — HABILIDADES: categorías, descripciones y herramientas.
const skills = [
  {
    title: "Diseño y prototipado",
    label: "ÁREA PRINCIPAL",
    wide: true,
    tools: [
      {
        name: "Unity",
        image: "Imagenes/Habilidades/Aplicaciones/unity-logo.png",
      },
      {
        name: "Unreal",
        image: "Imagenes/Habilidades/Aplicaciones/Unreal.png",
      },
      {
        name: "Construct",
        image:
          "Imagenes/Habilidades/Aplicaciones/construct-logo-DF244B4ECA-seeklogo.com.png",
      },
      {
        name: "Figma",
        image: "Imagenes/Habilidades/Aplicaciones/Figma-logo.svg.png",
      },
      {
        name: "Miro",
        image: "Imagenes/Habilidades/Aplicaciones/Miro.png",
      },
      {
        name: "Notion",
        image: "Imagenes/Habilidades/Aplicaciones/Notion-logo.svg.png",
      },
    ],
    image: "Imagenes/Habilidades/Diseño de videojuegos.gif",
    description:
      "Me gusta pensar en las reglas como el idioma del juego: tienen que ser claras, pero también dejar espacio para que el jugador las interprete y se sorprenda.",
    items: [
      [
        "Diseño de Narrativa",
        "Me encargo de crear y estructurar la historia, personajes, universo y diálogos, integrando la narrativa con las mecánicas y la experiencia del jugador.",
      ],
      [
        "Level design",
        "Me encargo de diseñar los espacios jugables, recorridos, retos, objetivos y ritmo de los niveles para construir una experiencia equilibrada y atractiva.",
      ],
      [
        "Diseño de sistemas",
        "Me encargo de diseñar las reglas, mecánicas, progresión, recursos y relaciones entre los diferentes sistemas que conforman la experiencia de juego.",
      ],
      [
        "UX/UI",
        "Me encargo de diseñar y optimizar la experiencia del usuario, facilitando la interacción con las interfaces, sistemas y mecánicas de forma clara, intuitiva y accesible.",
      ],
      [
        "Prototipado y Testeo",
        "Me encargo de crear prototipos para probar y validar mecánicas, sistemas e ideas de diseño, detectando problemas y realizando iteraciones antes de su implementación final.",
      ],
      [
        "Documentación",
        "Me encargo de estructurar y mantener la documentación del proyecto, definiendo mecánicas, sistemas, niveles y procesos para facilitar la comunicación y el desarrollo del equipo.",
      ],
      [
        "Gamificación",
        "Me encargo de aplicar principios y mecánicas de diseño de juegos a experiencias interactivas para fomentar la participación, motivación y consecución de objetivos.",
      ],
    ],
  },
  {
    title: "Inteligencia artificial",
    label: "ÁREA COMPLEMENTARIA",
    image: "Imagenes/Habilidades/Inteligencia Artificial.png",
    tools: [
      {
        name: "Copilot",
        image: "Imagenes/Habilidades/Aplicaciones/IAs/microsoft-copilot.png",
      },
      {
        name: "ChatGPT",
        image:
          "Imagenes/Habilidades/Aplicaciones/IAs/chatgpt-logo-png_seeklogo-465219.png",
      },
      {
        name: "Claude",
        image:
          "Imagenes/Habilidades/Aplicaciones/IAs/claude-logo-png_seeklogo-554534.png",
      },
      {
        name: "Gemini",
        image: "Imagenes/Habilidades/Aplicaciones/IAs/Gemini-icon.png",
      },
    ],
    description:
      "Estoy aprendiendo a usar la IA como una herramienta de exploración, no como un sustituto de las decisiones.",
    wide: true,
    items: [
      [
        "Fundamentos de IA y Machine Learning",
        "Me encargo de comprender y aplicar conceptos fundamentales de Inteligencia Artificial y Machine Learning en diferentes contextos y procesos creativos.",
      ],
      [
        "Prompting",
        "Me encargo de diseñar y optimizar prompts para obtener resultados precisos y adaptados a diferentes necesidades creativas.",
      ],
      [
        "Soft IA",
        "Me encargo de utilizar herramientas de IA orientadas a la generación de contenido, automatización y apoyo a procesos creativos.",
      ],
      [
        "Aplicacion de IA para el analisis de datos",
        "Me encargo de aplicar herramientas de Inteligencia Artificial al análisis, interpretación y explotación de datos.",
      ],
      [
        "Aplicación de herramientas para optimización",
        "Me encargo de identificar, seleccionar y aplicar herramientas de IA según las necesidades de cada proyecto, integrándolas en diferentes fases del proceso creativo.",
      ],
    ],
  },
  {
    title: "Programación",
    label: "ÁREA COMPLEMENTARIA",
    image: "Imagenes/Habilidades/Programacion.jpg",
    tools: [
      {
        name: "C#",
        image: "Imagenes/Habilidades/Aplicaciones/Programación/c sharp.png",
      },
      {
        name: "Unreal Blueprint",
        image:
          "Imagenes/Habilidades/Aplicaciones/Programación/Unreal blueprint.png",
      },
      {
        name: "Html",
        image: "Imagenes/Habilidades/Aplicaciones/Programación/Html.png",
      },
      {
        name: "Css",
        image: "Imagenes/Habilidades/Aplicaciones/Programación/Css.png",
      },
      {
        name: "Java script",
        image: "Imagenes/Habilidades/Aplicaciones/Programación/Js.png",
      },
    ],
    description:
      "Programo lo suficiente para que una idea deje de ser una explicación y se convierta en algo que podamos jugar.",
    items: [
      [
        "C#",
        "Me encargo de programar videojuegos en Unity utilizando C#, creando mecánicas, sistemas e interacciones.",
      ],
      [
        "Blueprint unreal",
        "Me encargo de crear mecánicas y sistemas para videojuegos utilizando Blueprints en Unreal Engine.",
      ],
      [
        "Html, css y js",
        "Me encargo de crear páginas web utilizando HTML, CSS y JavaScript, trabajando tanto en el diseño como en la funcionalidad.",
      ],
      [
        "Aprendiendo C++",
        "Actualmente estoy aprendiendo C++ para ampliar mis conocimientos de programación y aplicarlos al desarrollo de videojuegos y aplicaciones.",
      ],
    ],
  },
  {
    title: "Arte",
    label: "ÁREA COMPLEMENTARIA",
    image: "Imagenes/Habilidades/Arte.gif",
    tools: [
      {
        name: "Aseprite",
        image: "Imagenes/Habilidades/Aplicaciones/Dibujo/Logo_Aseprite.svg.png",
      },
      {
        name: "Photoshop",
        image:
          "Imagenes/Habilidades/Aplicaciones/Dibujo/Adobe_Photoshop_CC_icon.svg.png",
      },
      {
        name: "Ilustrator",
        image:
          "Imagenes/Habilidades/Aplicaciones/Dibujo/Adobe_Illustrator_CC_icon.svg.png",
      },
    ],
    description:
      "El arte me ayuda a pensar con claridad y a que una idea empiece a tener una identidad propia.",
    items: [
      [
        "Pixel Art",
        "Me encargo de crear sprites, objetos y pequeños elementos visuales en pixel art para videojuegos.",
      ],
      [
        "Bocetado",
        "Utilizo bocetos sencillos para representar y desarrollar ideas antes de llevarlas a una versión más elaborada.",
      ],
      [
        "Diseño de mapas",
        "Me encargo de crear mapas y niveles cuadriculados, organizando espacios, recorridos y elementos del escenario.",
      ],
      [
        "Documentación visual",
        "Utilizo dibujos y esquemas para explicar mecánicas, diseños y conceptos de forma visual.",
      ],
    ],
  },
];

const skillItemDescriptions = {
  "Diseño de Narrativa": "I create and structure stories, characters, worlds and dialogue, integrating narrative with mechanics and the player experience.",
  "Level design": "I design playable spaces, routes, challenges, objectives and level pacing to build a balanced and engaging experience.",
  "Diseño de sistemas": "I design the rules, mechanics, progression, resources and relationships between the systems that shape the game experience.",
  "UX/UI": "I design and optimise the user experience, making interfaces, systems and mechanics clear, intuitive and accessible.",
  "Prototipado y Testeo": "I create prototypes to test and validate mechanics, systems and design ideas, identifying problems and iterating before final implementation.",
  "Documentación": "I structure and maintain project documentation, defining mechanics, systems, levels and processes to support team communication and development.",
  "Gamificación": "I apply game design principles and mechanics to interactive experiences to encourage participation, motivation and goal achievement.",
  "Fundamentos de IA y Machine Learning": "I understand and apply fundamental Artificial Intelligence and Machine Learning concepts in different creative contexts and processes.",
  "Prompting": "I design and optimise prompts to produce accurate results adapted to different creative needs.",
  "Soft IA": "I use AI tools for content generation, automation and support across creative processes.",
  "Aplicacion de IA para el analisis de datos": "I apply Artificial Intelligence tools to the analysis, interpretation and use of data.",
  "Aplicación de herramientas para optimización": "I identify, select and apply AI tools according to each project's needs, integrating them into different stages of the creative process.",
  "C#": "I program Unity video games in C#, creating mechanics, systems and interactions.",
  "Blueprint unreal": "I create mechanics and systems for video games using Blueprints in Unreal Engine.",
  "Html, css y js": "I create websites with HTML, CSS and JavaScript, working on both design and functionality.",
  "Aprendiendo C++": "I am currently learning C++ to expand my programming knowledge and apply it to video game and application development.",
  "Pixel Art": "I create sprites, objects and small visual elements in pixel art for video games.",
  "Bocetado": "I use simple sketches to represent and develop ideas before turning them into a more polished version.",
  "Diseño de mapas": "I create grid-based maps and levels, organising spaces, routes and elements of the environment.",
  "Documentación visual": "I use drawings and diagrams to explain mechanics, designs and concepts visually.",
};

// 05. DATOS — PROYECTOS: ficha bilingüe, medios, equipo y tema.
const projects = [
  {
    slug: "bugged-out",
    caseStyle: "noir",
    published: true,
    featured: true,
    title: {
      es: "Bugged Out",
      en: "Bugged Out",
    },
    type: {
      es: "Videojuego",
      en: "Video Game",
    },
    date: {
      es: "2026",
      en: "2026",
    },
    status: {
      es: "En proceso",
      en: "In progress",
    },
    description: {
      es: "Aventura narrativa en tercera persona ambientada en un mundo noir de insectos, centrada en la investigación y la toma de decisiones.",
      en: "Third-person narrative adventure set in a noir insect world, focused on investigation and decision-making.",
    },
    role: {
      es: "Diseñador de narrativa",
      en: "Narrative Designer",
    },
    tools: {
      es: "Unreal Engine",
      en: "Unreal Engine",
    },
    image: "",
    video: "Imagenes/Juegos/Bugged Out/Presentacion MIG.mp4",
    cardImage: "Imagenes/Juegos/Bugged Out/Presentacion MIG.gif",
    cardVideo: "Imagenes/Juegos/Bugged Out/Presentacion MIG.gif",
    website: {
      enabled: false,
      url: "",
      label: {
        es: "Visitar la página del juego",
        en: "Visit the game website",
      },
    },
    theme: {
      primary: "#444545",
      deep: "#0e0505",
      accent: "#f70303",
      secondary: "#8e0000",
      glow: "rgba(255, 7, 7, 0.16)",
      grid: "rgba(247, 243, 236, 0.08)",
      radius: "20px",
    },
    team: {
      name: {
        es: "Evil Duck",
        en: "Evil Duck",
      },
      members: [
        {
          name: {
            es: "Andrés Calvo",
          },
          role: {
            es: "Arte y Cinemáticas",
            en: "Art & Cinematics",
          },
        },
        {
          name: {
            es: "Lucía Pelado",
          },
          role: {
            es: "Arte",
            en: "Art",
          },
        },
        {
          name: {
            es: "Rodrigo López-Salazar",
          },
          role: {
            es: "Diseño y Level Design",
            en: "Design & Level Design",
          },
        },
        {
          name: {
            es: "Pablo Manuel Martín",
          },
          role: {
            es: "Programación",
            en: "Programming",
          },
        },
        {
          name: {
            es: "Pablo Menéndez-Morán",
          },
          role: {
            es: "Diseño de Narrativa",
            en: "Narrative Design",
          },
        },
      ],
    },
    summary: {
      paragraphs: [
        {
          es: "Bugged Out es una aventura narrativa en tercera persona que combina la estética del cine noir con un mundo de insectos antropomórficos. En una ciudad corrupta y decadente, el jugador se adentra en una investigación marcada por la intriga, los dilemas morales y una lucha constante por la supervivencia a través de la exploración y los interrogatorios.",
          en: "Bugged Out is a third-person narrative adventure blending film noir aesthetics with an anthropomorphic insect world. Set in a decaying city, players dive into an investigation defined by moral dilemmas, clues, and survival.",
        },
        {
          es: "El objetivo principal del diseño fue fusionar mecánicas de investigación clásica con un ritmo cinematográfico, asegurando que cada elección del jugador altere de forma orgánica la tensión de los diálogos y la percepción de los personajes.",
          en: "The core design goal was blending classic investigation mechanics with a cinematic pace, ensuring player choices organically shift dialogue tension and character perception.",
        },
      ],
      details: [
        {
          label: {
            es: "Género",
            en: "Genre",
          },
          value: {
            es: "Aventura Narrativa / Noir",
            en: "Narrative Adventure / Noir",
          },
        },
        {
          label: {
            es: "Motor",
            en: "Engine",
          },
          value: {
            es: "Unreal Engine 5",
            en: "Unreal Engine 5",
          },
        },
        {
          label: {
            es: "Estado",
            en: "Status",
          },
          value: {
            es: "En desarrollo activo",
            en: "In active development",
          },
        },
      ],
    },
    gallery: [
      {
        src: "Imagenes/Juegos/Bugged Out/Presentacion MIG.gif",
        caption: { es: "Presentación y atmósfera general", en: "Presentation and overall atmosphere" },
      },
      {
        src: "Imagenes/Juegos/Bugged Out/Interrogar.gif",
        caption: { es: "Mecánica de interrogatorios y pistas", en: "Interrogation and clue mechanics" },
      },
      {
        src: "Imagenes/Juegos/Bugged Out/Movimiento y ambiente.gif",
        caption: { es: "Exploración de escenarios urbanos", en: "Urban environment exploration" },
      },
      {
        src: "Imagenes/Juegos/Bugged Out/Noctrium.gif",
        caption: { es: "Diseño de iluminación y tono noir", en: "Lighting design and noir tone" },
      },
    ],
    galleryIntro: {
      es: "Escenas de la ciudad noir y del proceso de investigación: interrogatorios, exploración y decisiones visuales.",
      en: "Scenes from the noir city and investigation process: interrogations, exploration and visual decisions.",
    },
    contributions: [
      {
        title: {
          es: "Estructura de diálogos y ramas narrativas",
          en: "Dialogue tree & narrative branching",
        },
        text: {
          es: "Diseñé el árbol de decisiones de los interrogatorios para que el jugador no solo obtenga información, sino que gestione la presión emocional del sospechoso, afectando directamente al flujo de la investigación.",
          en: "Designed the interrogation choice tree so players manage the suspect's emotional pressure while gathering intel, directly impacting the investigation flow.",
        },
        image: "",
        imageAlt: {
          es: "Esquema del sistema de diálogos",
          en: "Dialogue system flowchart",
        },
      },
      {
        title: {
          es: "Integración jugable de la narrativa ambiental",
          en: "Environmental storytelling integration",
        },
        text: {
          es: "Colaboré estrechamente con el equipo de Level Design para posicionar pistas visuales y elementos estéticos que refuercen la atmósfera de corrupción sin saturar la interfaz del usuario.",
          en: "Worked closely with Level Design to place visual clues and atmospheric props reinforcing the corruption theme without cluttering the UI.",
        },
        image: "",
        imageAlt: {
          es: "Diseño de escenarios y pistas",
          en: "Level design and clues",
        },
      },
    ],
    learned: {
      text: {
        es: "Este proyecto me enseñó la importancia de validar las ramas narrativas mediante playtesting temprano. Comprendí que un guion complejo no sirve de nada si el feedback visual del jugador no es inmediato.",
        en: "This project taught me the importance of validating narrative branches through early playtesting. I learned complex writing fails if player visual feedback isn't immediate.",
      },
      points: [
        {
          es: "Equilibrar la cantidad de texto con la interactividad directa.",
          en: "Balancing text quantity with direct interactivity.",
        },
        {
          es: "Diseñar árboles de decisión legibles para el equipo de programación.",
          en: "Designing readable decision trees for programmers.",
        },
        {
          es: "Coordinar tono visual y progresión de la investigación.",
          en: "Coordinating visual tone and investigation progression.",
        },
      ],
    },
    visual: "visual-1",
  },
  {
    slug: "Videojuego ARG",
    caseStyle: "hotel",
    published: true,
    title: {
      es: "Hotel Alighieri",
      en: "Hotel Alighieri",
    },
    type: {
      es: "Videojuego con elementos ARG",
      en: "Video game with ARG elements",
    },
    date: {
      es: "2025",
      en: "2025",
    },
    status: {
      es: "Demo Publicada",
      en: "Published Demo",
    },
    description: {
      es: "Experiencia de terror psicológico y supervivencia que integra mecánicas de realidad alternativa (ARG).",
      en: "Psychological horror and survival experience integrating Alternate Reality Gaming (ARG) mechanics.",
    },
    role: {
      es: "Lead Designer & Lead Programmer",
      en: "Lead Designer & Lead Programmer",
    },
    tools: {
      es: "Unreal Engine",
      en: "Unreal Engine",
    },
    image: "",
    video: "Imagenes/Juegos/Hotel Alighieri/Presentación Hotel Alighieri.mp4",
    cardImage: "Imagenes/Juegos/Hotel Alighieri/Hotel alighieri.jpg",
    cardVideo: "Imagenes/Juegos/Hotel Alighieri/Hotel alighieri.jpg",
    website: {
      enabled: true,
      url: "https://bloodmoons-studios.itch.io/hotel-alighieri",
      label: {
        es: "Visitar la página del juego",
        en: "Visit the game website",
      },
    },
    theme: {
      primary: "#30302c",
      deep: "#0e0505",
      accent: "#c6d30f",
      secondary: "#8e0000",
      glow: "rgba(255, 7, 7, 0.16)",
      grid: "rgba(247, 247, 236, 0.08)",
      radius: "20px",
    },
    team: {
      name: {
        es: "BloodMoon Studios",
      },
      members: [
        {
          name: {
            es: "Pablo Menéndez-Morán",
          },
          role: {
            es: "Lead Design & Lead Programming",
            en: "Lead Design & Lead Programming",
          },
        },
      ],
    },
    summary: {
      paragraphs: [
        {
          es: "Hotel Alighieri propone una atmósfera opresiva donde el terror psicológico se entrelaza con enigmas externos al propio ejecutable del juego (elementos ARG). El jugador debe recopilar códigos, audios y pistas que trascienden la pantalla para avanzar en la narrativa.",
          en: "Hotel Alighieri creates an oppressive atmosphere intertwining psychological horror with puzzles extending outside the game executable (ARG elements). Players gather codes, audio logs, and clues transcending the screen.",
        },
        {
          es: "El planteamiento principal consistió en validar cómo la tensión jugable se multiplica cuando el entorno digital del jugador se convierte de forma sutil en parte del misterio.",
          en: "The core approach was validating how gameplay tension multiplies when the player's digital environment subtly becomes part of the mystery.",
        },
      ],
      details: [
        {
          label: {
            es: "Género",
            en: "Genre",
          },
          value: {
            es: "Terror psicológico / ARG",
            en: "Psychological Horror / ARG",
          },
        },
        {
          label: {
            es: "Motor",
            en: "Engine",
          },
          value: {
            es: "Unreal Engine",
            en: "Unreal Engine",
          },
        },
        {
          label: {
            es: "Estado",
            en: "Status",
          },
          value: {
            es: "Demo Pública en Itch.io",
            en: "Public Demo on Itch.io",
          },
        },
      ],
    },
    gallery: [],
    contributions: [
      {
        title: {
          es: "Diseño de sistemas de puzles cruzados",
          en: "Cross-media puzzle system design",
        },
        text: {
          es: "Programé e implementé la lógica de conexión entre los eventos dentro del juego y los archivos externos necesarios para resolver los misterios del hotel.",
          en: "Programmed and implemented the connection logic between in-game events and external files required to solve the hotel's mysteries.",
        },
        image: "",
        imageAlt: {
          es: "Arquitectura del puzle",
          en: "Puzzle architecture",
        },
      },
      {
        title: {
          es: "Dirección de ritmo y tensión atmosférica",
          en: "Pacing and atmospheric tension direction",
        },
        text: {
          es: "Ajusté los tiempos de aparición de estímulos sonoros y visuales para mantener al jugador en un estado constante de alerta sin caer en sobresaltos vacíos.",
          en: "Tuned the timing of audio and visual stimuli to keep players in constant suspense without relying on empty jump scares.",
        },
        image: "",
        imageAlt: {
          es: "Control de ritmo y terror",
          en: "Pacing and horror control",
        },
      },
    ],
    learned: {
      text: {
        es: "Aprendí a gestionar las expectativas del jugador en proyectos conceptualmente ambiciosos y la importancia de guiar sutilmente sin romper la inmersión del terror.",
        en: "I learned to manage player expectations in conceptually ambitious projects and the importance of subtle guidance without breaking horror immersion.",
      },
      points: [
        {
          es: "Diseñar pistas externas claras pero crípticas.",
          en: "Designing clear yet cryptic external clues.",
        },
        {
          es: "Programación orientada a sistemas modulares de terror en Unreal.",
          en: "Modular horror systems programming in Unreal.",
        },
        {
          es: "Análisis de telemetría de jugadores en demos públicas.",
          en: "Analyzing player telemetry in public demos.",
        },
      ],
    },
    visual: "visual-2",
  },
  {
    slug: "proyecto-colaborativo",
    caseStyle: "arena",
    published: true,
    title: {
      es: "Slap League",
      en: "Slap League",
    },
    type: {
      es: "Videojuego en equipo",
      en: "Team video game",
    },
    date: {
      es: "Añadir fecha",
      en: "Add date",
    },
    status: {
      es: "Añadir proyecto real",
      en: "Add real project",
    },
    description: {
      es: "Explica qué necesitaba el equipo y qué parte concreta asumiste para que el proyecto avanzara.",
      en: "Explain what the team needed and which specific part you took on to move the project forward.",
    },
    role: {
      es: "Añadir tu rol",
      en: "Add your role",
    },
    tools: {
      es: "Añadir motor y herramientas",
      en: "Add engine and tools",
    },
    image: "",
    video: "",
    cardImage: "",
    cardVideo: "",
    website: {
      enabled: true,
      url: "",
      label: {
        es: "Visitar la página del juego",
        en: "Visit the game website",
      },
    },
    theme: {
      primary: "#2e625b",
      deep: "#111820",
      accent: "#b8d96b",
      secondary: "#ff6b4a",
      glow: "rgba(184, 217, 107, 0.14)",
      grid: "rgba(247, 243, 236, 0.08)",
      radius: "20px",
    },
    team: {
      name: {
        es: "Añadir nombre del equipo",
        en: "Add team name",
      },
      members: [
        {
          name: {
            es: "Nombre del integrante 1",
            en: "Member name 1",
          },
          role: {
            es: "Puesto del integrante 1",
            en: "Member role 1",
          },
        },
        {
          name: {
            es: "Nombre del integrante 2",
            en: "Member name 2",
          },
          role: {
            es: "Puesto del integrante 2",
            en: "Member role 2",
          },
        },
      ],
    },
    summary: {
      paragraphs: [
        {
          es: "Presenta el equipo, el encargo y el objetivo común del proyecto.",
          en: "Introduce the team, brief and shared goal.",
        },
        {
          es: "Explica qué necesitaba la experiencia para funcionar y dónde encajaba tu responsabilidad.",
          en: "Explain what the experience needed to work and where your responsibility fitted in.",
        },
      ],
      details: [
        {
          label: {
            es: "Motor / herramientas",
            en: "Engine / tools",
          },
          value: {
            es: "Añadir herramientas",
            en: "Add tools",
          },
        },
        {
          label: {
            es: "Equipo",
            en: "Team",
          },
          value: {
            es: "Añadir equipo",
            en: "Add team",
          },
        },
        {
          label: {
            es: "Estado",
            en: "Status",
          },
          value: {
            es: "Completado",
            en: "Completed",
          },
        },
      ],
    },
  },
  {
    slug: "Juego de cartas ",
    caseStyle: "cards",
    published: true,
    title: {
      es: "Cabras Locas",
      en: "Cabras Locas",
    },
    type: {
      es: "Juego de cartas",
      en: "Card game",
    },
    date: {
      es: "Añadir fecha",
      en: "Add date",
    },
    status: {
      es: "Añadir proyecto real",
      en: "Add real project",
    },
    description: {
      es: "Explica qué necesitaba el equipo y qué parte concreta asumiste para que el proyecto avanzara.",
      en: "Explain what the team needed and which specific part you took on to move the project forward.",
    },
    role: {
      es: "Añadir tu rol",
      en: "Add your role",
    },
    tools: {
      es: "Añadir motor y herramientas",
      en: "Add engine and tools",
    },
    image: "",
    video: "",
    cardImage: "",
    cardVideo: "",
    website: {
      enabled: true,
      url: "",
      label: {
        es: "Visitar la página del juego",
        en: "Visit the game website",
      },
    },
    theme: {
      primary: "#2e625b",
      deep: "#111820",
      accent: "#b8d96b",
      secondary: "#ff6b4a",
      glow: "rgba(184, 217, 107, 0.14)",
      grid: "rgba(247, 243, 236, 0.08)",
      radius: "20px",
    },
    team: {
      name: {
        es: "Añadir nombre del equipo",
        en: "Add team name",
      },
      members: [
        {
          name: {
            es: "Nombre del integrante 1",
            en: "Member name 1",
          },
          role: {
            es: "Puesto del integrante 1",
            en: "Member role 1",
          },
        },
        {
          name: {
            es: "Nombre del integrante 2",
            en: "Member name 2",
          },
          role: {
            es: "Puesto del integrante 2",
            en: "Member role 2",
          },
        },
      ],
    },
    summary: {
      paragraphs: [
        {
          es: "Presenta el equipo, el encargo y el objetivo común del proyecto.",
          en: "Introduce the team, brief and shared goal.",
        },
        {
          es: "Explica qué necesitaba la experiencia para funcionar y dónde encajaba tu responsabilidad.",
          en: "Explain what the experience needed to work and where your responsibility fitted in.",
        },
      ],
      details: [
        {
          label: {
            es: "Motor / herramientas",
            en: "Engine / tools",
          },
          value: {
            es: "Añadir herramientas",
            en: "Add tools",
          },
        },
        {
          label: {
            es: "Equipo",
            en: "Team",
          },
          value: {
            es: "Añadir equipo",
            en: "Add team",
          },
        },
        {
          label: {
            es: "Estado",
            en: "Status",
          },
          value: {
            es: "Completado",
            en: "Completed",
          },
        },
      ],
    },
  },
];

// 06. DATOS — DOCUMENTOS: catálogo que alimenta filtros y modales.
const documents = [
  {
    title: {
      es: "GDD de diseño de juego",
      en: "Game design document",
    },
    project: {
      es: "Proyecto principal",
      en: "Main project",
    },
    category: "gameplay",
    label: {
      es: "GAMEPLAY",
      en: "GAMEPLAY",
    },
    format: "PDF",
    year: "2026",
    languages: "ES / EN",
    description: {
      es: "Documento para explicar el contexto, las reglas principales, el objetivo de diseño y las decisiones que convierten una idea en una experiencia jugable.",
      en: "A document explaining the context, core rules, design goal and decisions that turn an idea into a playable experience.",
    },
    image: "Imagenes/Habilidades/Diseño de videojuegos.gif",
    url: "",
  },
  {
    title: {
      es: "Sistema y progresión",
      en: "Systems and progression",
    },
    project: {
      es: "Sistema interactivo",
      en: "Interactive system",
    },
    category: "systems",
    label: {
      es: "SISTEMAS",
      en: "SYSTEMS",
    },
    format: "PDF / XLSX",
    year: "2026",
    languages: "ES / EN",
    description: {
      es: "Una plantilla para documentar variables, estados, recursos, progresión y relaciones entre sistemas sin perder de vista la experiencia del jugador.",
      en: "A framework for documenting variables, states, resources, progression and system relationships while keeping the player experience in focus.",
    },
    image: "Imagenes/Habilidades/Programacion.jpg",
    url: "",
  },
  {
    title: {
      es: "Flujo UX / UI",
      en: "UX / UI flow",
    },
    project: {
      es: "Interfaz en contexto",
      en: "Interface in context",
    },
    category: "ux",
    label: {
      es: "UX / UI",
      en: "UX / UI",
    },
    format: "PDF / FIGMA",
    year: "2026",
    languages: "ES / EN",
    description: {
      es: "Un documento para conectar objetivos del jugador, arquitectura de información, wireframes y decisiones visuales antes de implementar una interfaz.",
      en: "A document connecting player goals, information architecture, wireframes and visual decisions before implementing an interface.",
    },
    image: "Imagenes/Habilidades/Aplicaciones/Figma-logo.svg.png",
    url: "",
  },
  {
    title: {
      es: "Análisis y aprendizajes",
      en: "Analysis and learnings",
    },
    project: {
      es: "Investigación de diseño",
      en: "Design research",
    },
    category: "research",
    label: {
      es: "INVESTIGACIÓN",
      en: "RESEARCH",
    },
    format: "PDF",
    year: "2026",
    languages: "ES / EN",
    description: {
      es: "Análisis de referencias y pruebas para entender qué funciona, qué falla y qué decisiones merece la pena llevar a un prototipo.",
      en: "Reference analysis and testing to understand what works, what fails and which decisions are worth taking into a prototype.",
    },
    image: "Imagenes/Habilidades/Inteligencia Artificial.png",
    url: "",
  },
  {
    title: {
      es: "Movimiento y cámara",
      en: "Movement and camera",
    },
    project: {
      es: "Prototipo de mecánica",
      en: "Mechanic prototype",
    },
    category: "research",
    label: {
      es: "EXPERIMENTO",
      en: "EXPERIMENT",
    },
    format: "GIF / PROTOTIPO",
    year: "2026",
    languages: "ES / EN",
    description: {
      es: "Una prueba pequeña para estudiar cómo el ritmo del movimiento cambia la lectura de un nivel.",
      en: "A small test exploring how movement rhythm changes the way a level is read.",
    },
    image: "/manus-storage/skill-design_b9258bcc.png",
    url: "",
  },
  {
    title: {
      es: "Interfaz en contexto",
      en: "Interface in context",
    },
    project: {
      es: "Experimento UX",
      en: "UX experiment",
    },
    category: "research",
    label: {
      es: "EXPERIMENTO",
      en: "EXPERIMENT",
    },
    format: "GIF / UX",
    year: "2026",
    languages: "ES / EN",
    description: {
      es: "Una exploración de cómo presentar información sin interrumpir la atención del jugador.",
      en: "An exploration of how to present information without interrupting the player's attention.",
    },
    image: "/manus-storage/skill-art_a485fde1.png",
    url: "",
  },
  {
    title: {
      es: "Idea en 48 horas",
      en: "An idea in 48 hours",
    },
    project: {
      es: "Game jam",
      en: "Game jam",
    },
    category: "research",
    label: {
      es: "EXPERIMENTO",
      en: "EXPERIMENT",
    },
    format: "GIF / GAME JAM",
    year: "2026",
    languages: "ES / EN",
    description: {
      es: "Un experimento breve para aprender qué decisiones sobreviven cuando el tiempo obliga a priorizar.",
      en: "A short experiment to learn which decisions survive when time forces prioritisation.",
    },
    image: "/manus-storage/skill-programming_69e5ebc9.png",
    url: "",
  },
];

// 07. DATOS — EXPERIENCIA: formación, trayectoria y aprendizajes.
const experiences = [
  {
    title: {
      es: "Diseño y Desarrollo de Videojuegos y Entornos Virtuales",
      en: "Game Design and Virtual Environments",
    },
    organization: "UDIT",
    date: "2022 — 2026",
    image:
      "Imagenes/Experiencia/Diseño y desarrollo de videojuegos y entornos virtuales.jpg",
    description: {
      es: "Durante mi formación en Diseño y Desarrollo de Videojuegos en UDIT, me especializo en la rama de Diseño, aprendiendo a desarrollar videojuegos desde la conceptualización de una idea hasta su implementación. Trabajo en la creación de mecánicas, niveles, sistemas de juego y experiencias centradas en el jugador, colaborando con perfiles de programación y arte para desarrollar proyectos completos.",
      en: "During my Game Design and Development studies at UDIT, I specialise in the Design pathway, learning to develop games from the conceptualisation of an idea through to implementation. I work on mechanics, levels, game systems and player-centred experiences, collaborating with programming and art profiles to develop complete projects.",
    },
    areas: {
      es: [
        "Diseño de mecánicas y sistemas de juego.",
        "Diseño y planificación de niveles y mapas.",
        "Creación de prototipos y pruebas de gameplay.",
        "Diseño de narrativa y experiencias interactivas.",
        "Conceptualización y diseño visual de videojuegos.",
        "Diseño centrado en la experiencia del jugador.",
        "Desarrollo y documentación de ideas y conceptos.",
        "Trabajo en equipos multidisciplinares.",
        "Uso de Unity y Unreal Engine.",
        "Iteración y mejora a partir de pruebas y feedback.",
        "Desarrollo de proyectos prácticos y trabajos en equipo.",
      ],
      en: [
        "Game mechanics and systems design.",
        "Level and map design and planning.",
        "Prototype creation and gameplay testing.",
        "Narrative design and interactive experiences.",
        "Game visual conceptualisation and design.",
        "Player experience-centred design.",
        "Development and documentation of ideas and concepts.",
        "Multidisciplinary teamwork.",
        "Using Unity and Unreal Engine.",
        "Iteration and improvement through testing and feedback.",
        "Practical projects and collaborative work.",
      ],
    },
    learned: {
      es: "Esta formación me ha permitido construir una base sólida para diseñar experiencias jugables y trabajar dentro de equipos de desarrollo.",
      en: "This training has given me a strong foundation for designing playable experiences and working within development teams.",
    },
    learnedPoints: {
      es: [
        "Convertir ideas abstractas en prototipos jugables.",
        "Justificar decisiones de diseño mediante pruebas.",
        "Analizar el comportamiento y la experiencia del jugador.",
        "Colaborar con perfiles de programación y arte.",
        "Iterar y mejorar un proyecto a partir del feedback.",
      ],
      en: [
        "Turning abstract ideas into playable prototypes.",
        "Supporting design decisions through testing.",
        "Analysing player behaviour and experience.",
        "Collaborating with programming and art profiles.",
        "Iterating and improving a project through feedback.",
      ],
    },
  },
  {
    title: {
      es: "Curso básico de Inteligencia Artificial Aplicada",
      en: "Basic Applied Artificial Intelligence Course",
    },
    organization: "UDIT",
    date: "2024 — 2025",
    image: "Imagenes/Experiencia/IA basico.jpg",
    description: {
      es: "Durante este curso en UDIT me introduje en los fundamentos de la Inteligencia Artificial Aplicada y exploré cómo puede incorporarse de forma responsable a procesos creativos, de investigación y de desarrollo de proyectos.",
      en: "During this course at UDIT, I was introduced to the fundamentals of Applied Artificial Intelligence and explored how it can be responsibly integrated into creative, research and project development processes.",
    },
    areas: {
      es: [
        "Fundamentos de Inteligencia Artificial y Machine Learning.",
        "Comprensión de los principales tipos de herramientas de IA.",
        "Diseño y optimización de prompts.",
        "Generación y exploración de ideas creativas.",
        "Análisis y síntesis de información.",
        "Aplicación de IA a procesos de investigación.",
        "Automatización de tareas repetitivas.",
        "Evaluación crítica de resultados generados.",
        "Uso responsable y ético de la Inteligencia Artificial.",
        "Integración de herramientas de IA en proyectos.",
      ],
      en: [
        "Artificial Intelligence and Machine Learning fundamentals.",
        "Understanding the main types of AI tools.",
        "Prompt design and optimisation.",
        "Creative idea generation and exploration.",
        "Information analysis and synthesis.",
        "Applying AI to research processes.",
        "Automating repetitive tasks.",
        "Critical evaluation of generated results.",
        "Responsible and ethical use of AI.",
        "Integrating AI tools into projects.",
      ],
    },
    learned: {
      es: "El curso me ayudó a entender la IA como una herramienta de apoyo que necesita criterio, revisión y una intención clara.",
      en: "The course helped me understand AI as a support tool that requires judgement, review and a clear intention.",
    },
    learnedPoints: {
      es: [
        "Investigar y comparar herramientas según cada necesidad.",
        "Formular preguntas y prompts más precisos.",
        "Revisar los resultados antes de utilizarlos.",
        "Detectar limitaciones y posibles errores.",
        "Aplicar la IA de forma responsable en procesos creativos.",
      ],
      en: [
        "Researching and comparing tools according to each need.",
        "Formulating more precise questions and prompts.",
        "Reviewing results before using them.",
        "Detecting limitations and possible errors.",
        "Applying AI responsibly in creative processes.",
      ],
    },
  },
  {
    title: {
      es: "Curso intermedio de Inteligencia Artificial Aplicada",
      en: "Intermediate Applied Artificial Intelligence Course",
    },
    organization: "UDIT",
    date: "2025 — 2026",
    image: "Imagenes/Experiencia/IA intermedio.jpg",
    description: {
      es: "En el curso intermedio profundicé en el uso práctico de herramientas de Inteligencia Artificial para apoyar el análisis, la automatización y la toma de decisiones dentro de proyectos creativos y tecnológicos.",
      en: "In the intermediate course, I deepened my practical use of Artificial Intelligence tools to support analysis, automation and decision-making within creative and technological projects.",
    },
    areas: {
      es: [
        "Creación de prompts más precisos y estructurados.",
        "Diseño de flujos de trabajo asistidos por IA.",
        "Automatización y optimización de procesos.",
        "Análisis, clasificación e interpretación de datos.",
        "Comparación y selección de herramientas.",
        "Aplicación de IA a la documentación de proyectos.",
        "Apoyo a la ideación y al desarrollo de conceptos.",
        "Revisión y validación de resultados.",
        "Identificación de errores, sesgos y limitaciones.",
        "Integración de la IA manteniendo el criterio humano.",
      ],
      en: [
        "Creating more precise and structured prompts.",
        "Designing AI-assisted workflows.",
        "Process automation and optimisation.",
        "Data analysis, classification and interpretation.",
        "Comparing and selecting tools.",
        "Applying AI to project documentation.",
        "Supporting ideation and concept development.",
        "Reviewing and validating results.",
        "Identifying errors, bias and limitations.",
        "Integrating AI while keeping human judgement.",
      ],
    },
    learned: {
      es: "La experiencia me enseñó a combinar automatización y análisis sin perder la intención humana ni el control sobre las decisiones del proyecto.",
      en: "The experience taught me to combine automation and analysis without losing human intent or control over project decisions.",
    },
    learnedPoints: {
      es: [
        "Diseñar flujos de trabajo asistidos por IA.",
        "Automatizar tareas repetitivas y optimizar procesos.",
        "Analizar datos para apoyar decisiones.",
        "Validar los resultados antes de incorporarlos.",
        "Mantener el criterio humano en todo el proceso.",
      ],
      en: [
        "Designing AI-assisted workflows.",
        "Automating repetitive tasks and optimising processes.",
        "Analysing data to support decisions.",
        "Validating results before incorporating them.",
        "Keeping human judgement throughout the process.",
      ],
    },
  },
  {
    title: {
      es: "Prácticas diseñando Escape Rooms",
      en: "Escape Room Design Internship",
    },
    organization: "Icarus Escape",
    date: "2024 — 2025",
    image: "Imagenes/Experiencia/Icarus Escape.jpg",
    description: {
      es: "Durante mis prácticas en Icarus Escape participé en el diseño de experiencias de escape room, trabajando en retos, recorridos y momentos de descubrimiento pensados para grupos de jugadores reales.",
      en: "During my internship at Icarus Escape, I contributed to the design of escape room experiences, working on puzzles, flows and moments of discovery designed for real groups of players.",
    },
    areas: {
      es: [
        "Diseño de retos y puzles físicos.",
        "Creación de recorridos y secuencias de juego.",
        "Diseño de pistas y sistemas de descubrimiento.",
        "Equilibrado de dificultad y ritmo.",
        "Observación del comportamiento de los jugadores.",
        "Pruebas de juego con usuarios reales.",
        "Iteración a partir de feedback y resultados.",
        "Diseño de experiencias colaborativas.",
        "Comunicación de ideas dentro de un equipo.",
        "Adaptación de retos a distintos perfiles de jugador.",
      ],
      en: [
        "Physical puzzle and challenge design.",
        "Creating game flows and sequences.",
        "Designing clues and discovery systems.",
        "Balancing difficulty and pacing.",
        "Observing player behaviour.",
        "Playtesting with real users.",
        "Iterating from feedback and results.",
        "Designing collaborative experiences.",
        "Communicating ideas within a team.",
        "Adapting challenges to different player profiles.",
      ],
    },
    learned: {
      es: "Las prácticas me enseñaron a diseñar para personas reales, observar sus reacciones y convertir ese feedback en mejoras concretas.",
      en: "The internship taught me to design for real people, observe their reactions and turn that feedback into concrete improvements.",
    },
    learnedPoints: {
      es: [
        "Diseñar retos claros, estimulantes y colaborativos.",
        "Ajustar la dificultad y el ritmo de una experiencia.",
        "Observar cómo las personas interpretan las pistas.",
        "Detectar problemas mediante pruebas con usuarios reales.",
        "Comunicar ideas de forma clara dentro de un equipo.",
      ],
      en: [
        "Designing clear, engaging and collaborative challenges.",
        "Adjusting the difficulty and pacing of an experience.",
        "Observing how people interpret clues.",
        "Finding problems through testing with real users.",
        "Communicating ideas clearly within a team.",
      ],
    },
  },
];

// 08. TEXTOS DEL SITIO: etiquetas estáticas traducibles.
const siteCopy = {
  metaDescription: {
    es: "Portfolio de Pablo Menéndez-Morán, diseñador de videojuegos especializado en narrativa y sistemas.",
    en: "Portfolio of Pablo Menéndez-Morán, game designer focused on narrative and systems.",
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
      es: "Diseño experiencias jugables centradas en la narrativa y los sistemas. Convierto ideas en prototipos y las refino mediante pruebas y feedback.",
      en: "I design playable experiences focused on narrative and systems. I turn ideas into prototypes, test them and refine them through feedback.",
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
            es: "Diseño personajes, diálogos y reglas del mundo para que la historia explique el sistema.",
            en: "I design characters, dialogue and world rules so the story explains the system.",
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
            es: "Diseño las reglas que hacen que una decisión importe: progresión, ritmo y feedback.",
            en: "I design the rules that make a decision matter: progression, pacing and feedback.",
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
            es: "Convierto flujos e interfaces en prototipos, los pruebo con personas y los ajusto.",
            en: "I turn flows and interfaces into prototypes, test them with people and refine them.",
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

// 11. DATOS — RECONOCIMIENTOS: tarjetas y referencias externas.
const awards = [
  {
    title: "Match in Games · UDIT",
    category: "Premio de Publicación y 3º Puesto",
    image: "Imagenes/premios/Match in games.jpeg",
    description:
      "Un reto que me permitió trabajar con restricciones reales y pensar en cómo convertir una idea tecnológica en algo que una persona pueda entender y usar. Completa aquí el proyecto, tu rol y el resultado concreto.",
    url: "https://www.nintenderos.com/2026/06/match-in-games-2026-asi-fue-la-feria-de-videojuegos-de-udit/",
  },
  {
    title: "IndesIAhack · Ferrovial",
    category: "Reto de innovación",
    image: "Imagenes/premios/Diploma_ganador_Ferrovial.jpg",
    description:
      "Un reto que me permitió trabajar con restricciones reales y pensar en cómo convertir una idea tecnológica en algo que una persona pueda entender y usar. Completa aquí el proyecto, tu rol y el resultado concreto.",
    url: "https://www.indesia.org/conoce-a-los-ganadores-de-la-primera-fase-de-indesiahack/",
  },
  {
    title: "IndesIAhack · Global",
    category: "Reto de innovación",
    image: "Imagenes/premios/Indesiahack.png",
    description:
      "Un reto que me permitió trabajar con restricciones reales y pensar en cómo convertir una idea tecnológica en algo que una persona pueda entender y usar. Completa aquí el proyecto, tu rol y el resultado concreto.",
    url: "https://www.udit.es/proyectos-de-exito/cuatro-estudiantes-de-udit-triunfan-en-el-indesiahack/",
  },
  {
    title: "Hack For Good · Telefónica",
    category: "Hackathon de impacto",
    image: "Imagenes/premios/Hack_for_good.jpeg",
    description:
      "Una experiencia centrada en diseñar con impacto y escuchar bien el problema antes de lanzarse a construir una solución. Completa aquí el reto y tu aportación exacta.",
    url: "https://www.udit.es/proyectos-de-exito/tres-estudiantes-del-grado-en-diseno-y-desarrollo-de-videojuegos-ganan-el-tercer-puesto-en-la-hackaton-hackforgood-de-telefonica/",
  },
  {
    title: "HackSTEM · Barrio Sésamo India",
    category: "Primer puesto",
    image: "Imagenes/premios/HackSTEM_Certificate_First_Place.png",
    description:
      "Un proyecto que me obligó a pensar cómo hacer que una idea fuese clara, cercana y útil para su público. Añade aquí el reto, el proceso y el resultado exactos.",
    url: "https://www.udit.es/proyectos-de-exito/los-alumnos-del-grado-en-diseno-y-desarrollo-de-videojuegos-de-udit-ganadores-de-hackstem/",
  },
  {
    title: "Ideathon Amadeus",
    category: "Ideathon",
    image: "Imagenes/premios/Ideathon-Amadeus-premios-82-scaled-1.jpg",
    description:
      "Una oportunidad para convertir una intuición en una propuesta defendible en poco tiempo. Completa aquí la idea presentada y las decisiones de diseño.",
    url: "https://www.udit.es/en/amadeus-celebra-con-los-alumnos-de-esne-una-maraton-creativa-en-torno-al-metaverso/",
  },
  {
    title: "Madrid Game Jam",
    category: "Game Jam",
    image: "Imagenes/premios/Madrid_game_jam.jpg",
    description:
      "Una experiencia concentrada de diseño, decisiones rápidas y trabajo en equipo. Completa aquí el juego, la temática y tu contribución.",
    url: "https://www.udit.es/proyectos-de-exito/siete-proyectos-de-alumnos-de-udit-entre-los-ganadores-de-la-vi-edicion-de-game-jam-madrid-crea/",
  },
  {
    title: "Premio de fotografía OPPO × UDIT",
    category: "Fotografía",
    image: "Imagenes/premios/Oppo_imagine_if.jpeg",
    description:
      "Un reconocimiento que también forma parte de mi manera de observar, encuadrar y comunicar una idea con pocos elementos. Añade aquí la obra y la publicación correspondiente.",
    url: "https://www.udit.es/en/succesful-projects/siete-estudiantes-de-udit-ganadores-en-el-concurso-de-fotografia-oppo-imagine-if-photography-award-udit-edition/",
  },
];

const awardDescriptions = {
  "Match in Games · UDIT": "A challenge that allowed me to work within real constraints and explore how to turn a technological idea into something people can understand and use. The project, my role and the concrete outcome are documented in the external reference.",
  "IndesIAhack · Ferrovial": "A challenge focused on working within real constraints and turning a technological idea into something people can understand and use. The project, my role and the concrete outcome are documented in the external reference.",
  "IndesIAhack · Global": "A challenge focused on working within real constraints and turning a technological idea into something people can understand and use. The project, my role and the concrete outcome are documented in the external reference.",
  "Hack For Good · Telefónica": "An experience focused on designing for impact and understanding the problem before building a solution. The challenge and my exact contribution are documented in the external reference.",
  "HackSTEM · Barrio Sésamo India": "A project that challenged me to make an idea clear, approachable and useful for its audience. The challenge, process and exact outcome are documented in the external reference.",
  "Ideathon Amadeus": "An opportunity to turn an intuition into a defensible proposal in a short time. The presented idea and design decisions are documented in the external reference.",
  "Madrid Game Jam": "A concentrated experience of design, fast decisions and teamwork. The game, theme and my contribution are documented in the external reference.",
  "Premio de fotografía OPPO × UDIT": "A recognition that also reflects the way I observe, frame and communicate an idea with very few elements. The work and related publication are documented in the external reference.",
};

// 12. HELPERS DE PROYECTO: búsqueda y variables de tema.
const projectText = (value) => tr(value);

const projectBySlug = (slug) => {
  const normalizedSlug = String(slug || "").trim();
  return (
    projects.find(
      (project) =>
        project.published !== false && project.slug.trim() === normalizedSlug,
    ) || null
  );
};

const projectThemeStyle = (project) =>
  Object.entries(project.theme || {})
    .map(([name, value]) => `--project-${name}:${value}`)
    .join(";");

// 13. RENDER — FICHA: genera el caso de estudio solicitado en la URL.
function renderProjectPage() {
  const target = $("#project-page");
  if (!target) return;

  const params = new URLSearchParams(window.location.search);
  const project = projectBySlug(params.get("project"));
  if (!project) {
    const notFoundTitle = tr("Proyecto no encontrado");
    document.title = `${notFoundTitle} · Pablo`;
    target.innerHTML = `
      <article class="project-page-article project-case project-not-found">
        <p class="eyebrow">${tr("Caso de estudio")}</p>
        <h1>${notFoundTitle}</h1>
        <p>${tr("La ficha solicitada no está disponible. Vuelve al portfolio para explorar los casos publicados.")}</p>
        <a class="button button-primary" href="index.html#projects">${tr("Volver a proyectos")} →</a>
      </article>`;
    return;
  }

  Object.entries(project.theme || {}).forEach(([name, value]) =>
    target.style.setProperty(`--project-${name}`, value),
  );

  const title = projectText(project.title);
  const heroMedia = project.image
    ? `<img class="project-page-image" src="${project.image}" alt="${title}">`
    : project.video
      ? `<video class="project-page-video" controls autoplay muted loop playsinline src="${project.video}"></video>`
      : "";
  const heroCover = heroMedia
    ? `<div class="project-study-cover">${heroMedia}</div>`
    : "";
  const paragraphs = arr(project.summary?.paragraphs)
    .map((item) => `<p>${projectText(item)}</p>`)
    .join("");
  const teamMembers = arr(project.team?.members).filter(
    (member) => member && (member.name || member.role),
  );
  const teamDetail = project.team
    ? `<div class="project-detail-item project-team-inline">
        <span>${tr("Equipo")}</span>
        <strong>${projectText(project.team.name)}</strong>
        <div class="project-team-members">${teamMembers
          .map(
            (member) =>
              `<div class="project-team-member"><b>${projectText(member.name)}</b><span>${projectText(member.role)}</span></div>`,
          )
          .join("")}</div>
      </div>`
    : "";
  const details =
    arr(project.summary?.details)
      .filter(
        (item) =>
          !["Equipo", "Estudio / equipo", "Team", "Studio / team"].includes(
            projectText(item.label),
          ),
      )
      .map(
        (item) =>
          `<div class="project-detail-item"><span>${projectText(item.label)}</span><b>${projectText(item.value)}</b></div>`,
      )
      .join("") + teamDetail;
  const gallery = arr(project.gallery).filter(
    (item) => item && (item.src || item.image),
  );

  let nextSectionNumber = 1;
  const sectionNumber = () =>
    String(nextSectionNumber++).padStart(2, "0");
  const summaryNumber = sectionNumber();
  const galleryNumber = gallery.length ? sectionNumber() : "";
  const contributionItems = arr(project.contributions).filter(
    (item) => item && (item.title || item.text),
  );
  const contributionsNumber = contributionItems.length ? sectionNumber() : "";
  const learnedPoints = arr(project.learned?.points).filter(Boolean);
  const learnedText = projectText(project.learned?.text || "");
  const hasLearnedSection = Boolean(learnedText || learnedPoints.length);
  const learnedNumber = hasLearnedSection ? sectionNumber() : "";

  const galleryMarkup = gallery
    .map((item, index) => {
      const src = item.src || item.image;
      const alt = projectText(item.alt) || `${title} ${index + 1}`;
      const caption = projectText(item.caption || "");
      return `<figure class="project-gallery-item"><img src="${src}" alt="${alt}">${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`;
    })
    .join("");
  const galleryIntro = projectText(project.galleryIntro || "");
  const gallerySection = gallery.length
    ? `<section class="project-study-section project-gallery-section">
        <div class="project-study-heading"><span class="eyebrow">${galleryNumber}</span><div><p class="project-study-kicker">${tr("Galería")}</p><h2>${tr("Galería del proyecto")}</h2></div></div>
        ${galleryIntro ? `<p class="project-gallery-intro">${galleryIntro}</p>` : ""}
        <div class="project-gallery-grid">${galleryMarkup}</div>
      </section>`
    : "";

  const contributions = contributionItems
    .map((item, index) => {
      const media = item.image
        ? `<figure class="project-contribution-media"><img src="${item.image}" alt="${projectText(item.imageAlt) || projectText(item.title)}"></figure>`
        : "";
      const textOnlyClass = media ? "" : " is-text-only";
      return `<article class="project-contribution-block${index % 2 ? " is-reversed" : ""}${textOnlyClass}">
        <div class="project-contribution-copy">
          <span class="project-section-number">${String(index + 1).padStart(2, "0")}</span>
          <h3>${projectText(item.title)}</h3>
          <p>${projectText(item.text)}</p>
        </div>
        ${media}
      </article>`;
    })
    .join("");
  const contributionSection = contributions
    ? `<section class="project-study-section project-contributions-section">
        <div class="project-study-heading"><span class="eyebrow">${contributionsNumber}</span><div><p class="project-study-kicker">${tr("Mis contribuciones")}</p><h2>${tr("Mis contribuciones")}</h2></div></div>
        <div class="project-contributions-stack">${contributions}</div>
      </section>`
    : "";
  const learnedList = learnedPoints.length
    ? `<ul>${learnedPoints.map((point) => `<li>${projectText(point)}</li>`).join("")}</ul>`
    : "";
  const learnedSection = hasLearnedSection
    ? `<section class="project-study-section project-learned-section">
        <div class="project-study-heading"><span class="eyebrow">${learnedNumber}</span><div><p class="project-study-kicker">${tr("Lo aprendido")}</p><h2>${tr("Lo aprendido")}</h2></div></div>
        <div class="project-learned-content">${learnedText ? `<p>${learnedText}</p>` : ""}${learnedList}</div>
      </section>`
    : "";

  const websiteReady =
    project.website?.enabled !== false && project.website?.url;
  const websiteLabel = projectText(
    project.website?.label || "Visitar la página del juego",
  );
  const gamepadIcon = `<svg class="gamepad-icon" viewBox="0 0 64 48" aria-hidden="true" focusable="false"><path d="M14.5 8h35c6.2 0 10.7 4.2 12.1 10.3l2.2 9.8c1.6 7.1-2.1 11.5-6.9 11.5-3.1 0-5.5-1.8-7.8-5l-2.5-3.5H17.4l-2.5 3.5c-2.3 3.2-4.7 5-7.8 5-4.8 0-8.5-4.4-6.9-11.5l2.2-9.8C3.7 12.2 8.3 8 14.5 8Z"/><path d="M16 17v10M11 22h10M44 19h.01M51 25h.01"/></svg>`;
  const website = websiteReady
    ? `<a class="project-floating-game-link" data-game-link href="${project.website.url}" target="_blank" rel="noreferrer" aria-label="${websiteLabel}" title="${websiteLabel}">${gamepadIcon}</a>`
    : "";

  document.title = `${title} · Pablo`;
  target.innerHTML = `<article class="project-page-article project-case ${project.visual}">
    <a class="project-back" href="index.html#projects">← ${tr("Volver a proyectos")}</a>
    <header class="project-study-hero">
      <p class="eyebrow">${projectText(project.type)}</p>
      <h1>${title}</h1>
      <p class="project-page-lede">${projectText(project.description)}</p>
      <div class="project-role-tools" aria-label="${language === "en" ? "Role and tools" : "Rol y herramientas"}">
        <div class="project-role-tools-item"><span>${tr("Mi rol")}</span><strong>${projectText(project.role)}</strong></div>
        <div class="project-role-tools-item"><span>${tr("Herramientas")}</span><strong>${projectText(project.tools)}</strong></div>
      </div>
      ${heroCover}
    </header>

    <section class="project-study-section project-summary-section">
      <div class="project-study-heading"><span class="eyebrow">${summaryNumber}</span><div><p class="project-study-kicker">${tr("Resumen")}</p><h2>${tr("Resumen del juego")}</h2></div></div>
      <div class="project-summary-layout"><div class="project-summary-copy">${paragraphs}</div><aside class="project-details-card">${details}</aside></div>
    </section>

    ${gallerySection}
    ${contributionSection}
    ${learnedSection}
    ${website}
  </article>`;

  const gameLink = target.querySelector("[data-game-link]");
  if (gameLink) {
    gameLink.addEventListener("click", (event) => {
      const message =
        language === "en"
          ? "Do you want to visit the game's website?"
          : "¿Quieres visitar la página web del juego?";
      if (!window.confirm(message)) event.preventDefault();
    });
  }
}

// 14. DOCUMENTACIÓN: archivo de casos (índice de expedientes, documento abierto y ficha de análisis).
let activeDocumentFilter = "all";
let documentQuery = "";
let selectedDocumentIndex = null;
const openedDocuments = new Set();
const missingDocumentPreviews = new Set();

/* Campos de análisis opcionales: solo se muestran si existen en el dato (string o {es, en}). */
const DOCUMENT_ANALYSIS_FIELDS = ["source", "question", "method", "finding", "application"];

const documentCopy = {
  es: {
    indexTitle: "Índice de expedientes",
    indexLabel: "Lista de expedientes",
    sheetLabel: "Documento abierto",
    analysisTitle: "Ficha de análisis",
    searchLabel: "Buscar expediente",
    searchPlaceholder: "Título, proyecto, formato…",
    filterLabel: "Categoría",
    clear: "Limpiar filtros",
    toolbarLabel: "Buscar y filtrar expedientes",
    code: "Código",
    category: "Categoría",
    project: "Proyecto relacionado",
    format: "Formato",
    year: "Año",
    languages: "Idiomas",
    status: "Estado",
    linked: "Enlace disponible",
    unpublished: "Documento por publicar",
    analysis: "Análisis",
    undocumented: "No documentado",
    fields: {
      source: "Fuente",
      question: "Pregunta",
      method: "Método",
      finding: "Hallazgo",
      application: "Aplicación al diseño",
    },
    observations: "Observaciones",
    formTitle: "Formulario de expediente",
    stampLinked: "DOCUMENTO DISPONIBLE",
    stampPending: "POR PUBLICAR",
    previewMissing: "VISTA PREVIA NO DISPONIBLE",
    previewAlt: (title) => `Vista previa de ${title}`,
    viewDocument: "Ver documento",
    noResults: "Ningún expediente coincide con la búsqueda o el filtro.",
    emptySheetTitle: "Sin expediente abierto",
    emptySheet: "Ajusta la búsqueda o limpia los filtros para volver a ver los expedientes.",
    emptyAnalysis: "La ficha se completará cuando haya un expediente abierto.",
    results: (n, total) => `${n} de ${total} expedientes visibles.`,
    opened: (code, title) => `${code} abierto: ${title}.`,
  },
  en: {
    indexTitle: "Case file index",
    indexLabel: "Case file list",
    sheetLabel: "Open document",
    analysisTitle: "Analysis sheet",
    searchLabel: "Search case files",
    searchPlaceholder: "Title, project, format…",
    filterLabel: "Category",
    clear: "Clear filters",
    toolbarLabel: "Search and filter case files",
    code: "Code",
    category: "Category",
    project: "Related project",
    format: "Format",
    year: "Year",
    languages: "Languages",
    status: "Status",
    linked: "Link available",
    unpublished: "Document to be published",
    analysis: "Analysis",
    undocumented: "Not documented",
    fields: {
      source: "Source",
      question: "Question",
      method: "Method",
      finding: "Finding",
      application: "Design application",
    },
    observations: "Remarks",
    formTitle: "Case file form",
    stampLinked: "DOCUMENT AVAILABLE",
    stampPending: "TO BE PUBLISHED",
    previewMissing: "PREVIEW NOT AVAILABLE",
    previewAlt: (title) => `Preview of ${title}`,
    viewDocument: "View document",
    noResults: "No case file matches the search or the filter.",
    emptySheetTitle: "No file open",
    emptySheet: "Adjust the search or clear the filters to see the case files again.",
    emptyAnalysis: "The sheet will be filled in once a case file is open.",
    results: (n, total) => `${n} of ${total} case files visible.`,
    opened: (code, title) => `${code} opened: ${title}.`,
  },
};

const dxText = () => documentCopy[language === "en" ? "en" : "es"];
const dxPad = (value) => String(value).padStart(2, "0");
const dxCode = (index) => `EXP-${dxPad(index + 1)}`;
const dxEsc = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
const dxNormalize = (value) =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const dxValue = (value) => (value == null || value === "" ? "" : String(tr(value) ?? "").trim());

function getVisibleDocuments() {
  const words = dxNormalize(documentQuery).trim().split(/\s+/).filter(Boolean);
  return documents
    .map((item, index) => ({ item, index }))
    .filter(({ item, index }) => {
      if (activeDocumentFilter !== "all" && item.category !== activeDocumentFilter) return false;
      if (!words.length) return true;
      const haystack = dxNormalize(
        [dxCode(index), tr(item.title), tr(item.project), tr(item.label), tr(item.description), item.format, item.year, item.languages].join(" "),
      );
      return words.every((word) => haystack.includes(word));
    });
}

function announceDocuments(message) {
  const live = $("#documents-status");
  if (!live) return;
  live.textContent = "";
  window.setTimeout(() => {
    live.textContent = message;
  }, 30);
}

function updateDocumentToolbar() {
  const c = dxText();
  const label = $("#documents-search-label");
  const search = $("#documents-search");
  const filterLabel = $("#documents-filter-label");
  const clear = $("#documents-clear");
  const toolbar = $("#documents-toolbar");
  if (label) label.textContent = c.searchLabel;
  if (search) search.placeholder = c.searchPlaceholder;
  if (filterLabel) filterLabel.textContent = c.filterLabel;
  if (toolbar) toolbar.setAttribute("aria-label", c.toolbarLabel);
  if (clear) {
    clear.textContent = c.clear;
    clear.disabled = activeDocumentFilter === "all" && !documentQuery.trim();
  }
}

function renderDocuments(options = {}) {
  const target = $("#documents-grid");
  if (!target) return;
  const c = dxText();
  const visible = getVisibleDocuments();
  const count = $("#documents-count");
  if (count) count.textContent = dxPad(documents.length);

  if (!visible.some((entry) => entry.index === selectedDocumentIndex)) {
    selectedDocumentIndex = visible.length ? visible[0].index : null;
  }
  updateDocumentToolbar();

  const items = visible
    .map(({ item, index }) => {
      const selected = index === selectedDocumentIndex;
      return `<li class="dx-item${selected ? " is-active" : ""}" role="option" id="dx-option-${index}" data-dx-index="${index}" aria-selected="${selected}" tabindex="${selected ? 0 : -1}">
        <span class="dx-item-code">${dxCode(index)}</span>
        <span class="dx-item-main">
          <span class="dx-item-title">${dxEsc(tr(item.title))}</span>
          <span class="dx-item-cat">${dxEsc(tr(item.label))} · ${dxEsc(item.year)}</span>
        </span>
        <span class="dx-item-mark" aria-hidden="true">▶</span>
      </li>`;
    })
    .join("");
  const list = visible.length
    ? `<ul class="dx-list" id="dx-list" role="listbox" aria-orientation="vertical" aria-label="${dxEsc(c.indexLabel)}">${items}</ul>`
    : `<div class="dx-empty"><p>${dxEsc(c.noResults)}</p></div>`;

  target.innerHTML = `
    <div class="dx-desk">
      <section class="dx-panel dx-index" aria-labelledby="dx-index-title">
        <header class="dx-panel-head">
          <span class="dx-panel-no" aria-hidden="true">01</span>
          <h3 id="dx-index-title">${dxEsc(c.indexTitle)}</h3>
          <span class="dx-panel-meta">${dxPad(visible.length)} / ${dxPad(documents.length)}</span>
        </header>
        ${list}
      </section>
      <section class="dx-sheet" id="dx-sheet" aria-label="${dxEsc(c.sheetLabel)}"></section>
      <aside class="dx-panel dx-analysis" id="dx-analysis" aria-label="${dxEsc(c.analysisTitle)}"></aside>
    </div>`;

  renderDocumentSheet(false);
  renderDocumentAnalysis();

  const listNode = $("#dx-list");
  if (listNode) {
    listNode.addEventListener("click", (event) => {
      const option = event.target.closest(".dx-item");
      if (option) selectDocument(Number(option.dataset.dxIndex), { user: true, scroll: event.detail > 0 });
    });
    listNode.addEventListener("keydown", (event) => {
      const option = event.target.closest(".dx-item");
      if (!option) return;
      const options = [...listNode.querySelectorAll(".dx-item")];
      const position = options.indexOf(option);
      let next = null;
      if (event.key === "ArrowDown" || event.key === "ArrowRight") next = options[Math.min(options.length - 1, position + 1)];
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") next = options[Math.max(0, position - 1)];
      else if (event.key === "Home") next = options[0];
      else if (event.key === "End") next = options[options.length - 1];
      if (next) {
        event.preventDefault();
        options.forEach((node) => { node.tabIndex = node === next ? 0 : -1; });
        next.focus();
        return;
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectDocument(Number(option.dataset.dxIndex), { user: true });
      }
    });
  }

  if (options.announce) announceDocuments(c.results(visible.length, documents.length));
}

function selectDocument(index, { user = false, scroll = false } = {}) {
  if (!documents[index]) return;
  selectedDocumentIndex = index;
  document.querySelectorAll("#dx-list .dx-item").forEach((option) => {
    const active = Number(option.dataset.dxIndex) === index;
    option.setAttribute("aria-selected", String(active));
    option.classList.toggle("is-active", active);
    option.tabIndex = active ? 0 : -1;
  });
  renderDocumentSheet(user);
  renderDocumentAnalysis();
  if (!user) return;

  const c = dxText();
  announceDocuments(c.opened(dxCode(index), tr(documents[index].title)));
  claimDocumentProgress(index);
  if (scroll && window.matchMedia("(max-width: 1000px)").matches) {
    const sheet = $("#dx-sheet");
    const top = sheet ? sheet.getBoundingClientRect().top : 0;
    if (sheet && (top > window.innerHeight * 0.7 || top < 0)) {
      const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      sheet.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    }
  }
}

/* Recompensas existentes (mismas claves que el antiguo mapa): idempotentes, no se duplican al reabrir. */
function claimDocumentProgress(index) {
  const game = window.pmmGame;
  if (!game) return;
  openedDocuments.add(index);
  game.claim("room:" + index, 2);
  if (openedDocuments.size >= documents.length) {
    game.claim("map_all", 10);
    game.unlock("map");
  }
}

function renderDocumentSheet(animate) {
  const host = $("#dx-sheet");
  if (!host) return;
  const c = dxText();
  const index = selectedDocumentIndex;
  const item = documents[index];

  if (!item) {
    host.innerHTML = `<div class="dx-empty dx-empty--sheet">
      <b>${dxEsc(c.emptySheetTitle)}</b>
      <p>${dxEsc(c.emptySheet)}</p>
      <button type="button" class="dx-btn dx-btn--ink" data-dx-clear>${dxEsc(c.clear)}</button>
    </div>`;
    return;
  }

  const title = tr(item.title);
  const linked = Boolean(item.url);
  const action = linked
    ? `<a class="dx-btn dx-btn--doc" href="${dxEsc(item.url)}" target="_blank" rel="noopener noreferrer">${dxEsc(c.viewDocument)} ↗</a>`
    : `<button type="button" class="dx-btn dx-btn--doc" disabled aria-disabled="true">${dxEsc(c.viewDocument)}</button><p class="dx-pending">${dxEsc(tr("Documento por publicar"))}</p>`;
  host.innerHTML = `<article class="dx-paper${animate ? " is-opening" : ""}" aria-labelledby="dx-sheet-title">
    <header class="dx-tab"><span class="dx-tab-code">${dxCode(index)}</span><span class="dx-tab-cat">${dxEsc(tr(item.label))}</span></header>
    <span class="dx-corner" aria-hidden="true"></span>
    <span class="dx-clip" aria-hidden="true"></span>
    <div class="dx-formhead">
      <span class="dx-formtitle">${dxEsc(c.formTitle)}</span>
      <span class="dx-barcode" aria-hidden="true"></span>
      <span class="dx-formno">Nº ${dxPad(index + 1)}</span>
    </div>
    <span class="dx-stamp${linked ? "" : " is-pending"}" aria-hidden="true">${dxEsc(linked ? c.stampLinked : c.stampPending)}</span>
    <p class="dx-kicker">${dxEsc(tr(item.label))} · ${dxEsc(item.year)}</p>
    <h3 id="dx-sheet-title">${dxEsc(title)}</h3>
    <figure class="dx-photo${missingDocumentPreviews.has(index) ? " has-no-preview" : ""}">
      <img src="${dxEsc(item.image)}" alt="${dxEsc(c.previewAlt(title))}" loading="lazy" decoding="async">
      <span class="dx-photo-empty" aria-hidden="true">${dxEsc(c.previewMissing)}</span>
      <figcaption>${dxEsc(item.format)}</figcaption>
    </figure>
    <p class="dx-body">${dxEsc(tr(item.description))}</p>
    <div class="dx-actions">
      ${action}
    </div>
  </article>`;

  const image = host.querySelector(".dx-photo img");
  if (image) {
    const markMissing = () => {
      image.closest(".dx-photo")?.classList.add("has-no-preview");
      if (!missingDocumentPreviews.has(index)) {
        missingDocumentPreviews.add(index);
        if (selectedDocumentIndex === index) renderDocumentAnalysis();
      }
    };
    image.addEventListener("error", markMissing, { once: true });
    if (image.complete && !image.naturalWidth) markMissing();
  }
}

function renderDocumentAnalysis() {
  const host = $("#dx-analysis");
  if (!host) return;
  const c = dxText();
  const index = selectedDocumentIndex;
  const item = documents[index];
  const head = `<header class="dx-panel-head">
    <span class="dx-panel-no" aria-hidden="true">03</span>
    <h3>${dxEsc(c.analysisTitle)}</h3>
  </header>`;

  if (!item) {
    host.innerHTML = `${head}<div class="dx-empty dx-empty--soft"><p>${dxEsc(c.emptyAnalysis)}</p></div>`;
    return;
  }

  const row = (label, value, muted) =>
    `<div class="dx-row"><dt>${dxEsc(label)}</dt><dd${muted ? ' class="is-muted"' : ""}>${dxEsc(value || c.undocumented)}</dd></div>`;
  const status = item.url
    ? `<span class="dx-chip dx-chip--ok">↗ ${dxEsc(c.linked)}</span>`
    : `<span class="dx-chip">○ ${dxEsc(tr("Documento por publicar"))}</span>`;
  const extra = DOCUMENT_ANALYSIS_FIELDS
    .map((key) => ({ key, value: dxValue(item[key]) }))
    .filter((entry) => entry.value);
  const analysisRows = extra.length
    ? extra.map((entry) => row(c.fields[entry.key], entry.value)).join("")
    : row(c.analysis, c.undocumented, true);
  const remarks = [];

  host.innerHTML = `${head}
    <dl class="dx-rows">
      ${row(c.code, dxCode(index))}
      ${row(c.category, dxValue(item.label))}
      ${row(c.project, dxValue(item.project))}
      ${row(c.format, item.format)}
      ${row(c.year, item.year)}
      ${row(c.languages, item.languages)}
      <div class="dx-row"><dt>${dxEsc(c.status)}</dt><dd>${status}</dd></div>
    </dl>
    <p class="dx-subhead">${dxEsc(c.analysis)}</p>
    <dl class="dx-rows">${analysisRows}</dl>
    ${remarks.length ? `<div class="dx-obs"><p class="dx-obs-title">${dxEsc(c.observations)}</p><ul>${remarks.map((text) => `<li>${dxEsc(text)}</li>`).join("")}</ul></div>` : ""}`;
}

function setupDocumentFilters() {
  if (setupDocumentFilters.bound) return;
  setupDocumentFilters.bound = true;
  const filters = [...document.querySelectorAll("[data-document-filter]")];
  const search = $("#documents-search");
  const clear = $("#documents-clear");
  const archive = $("#documents-grid");

  const syncButtons = () =>
    filters.forEach((button) => {
      const active = button.dataset.documentFilter === activeDocumentFilter;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  syncButtons();

  filters.forEach((button) =>
    button.addEventListener("click", () => {
      activeDocumentFilter = button.dataset.documentFilter;
      syncButtons();
      renderDocuments({ announce: true });
    }),
  );
  search?.addEventListener("input", () => {
    documentQuery = search.value;
    renderDocuments({ announce: true });
  });
  clear?.addEventListener("click", () => {
    activeDocumentFilter = "all";
    documentQuery = "";
    if (search) search.value = "";
    syncButtons();
    renderDocuments({ announce: true });
    search?.focus();
  });
  archive?.addEventListener("click", (event) => {
    if (event.target.closest("[data-dx-clear]")) {
      clear?.click();
    }
  });
}

// 15. MOVIMIENTO AL DESPLAZAR: observadores y estadísticas.
function setupScrollAnimations() {
  setupMobileScrollHover();
  const statsTarget = $("#about-stats");
  if (statsTarget && "IntersectionObserver" in window) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateStatsCounter();
          statsObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.3 },
    );
    statsObserver.observe(statsTarget);
  } else if (statsTarget) {
    animateStatsCounter();
  }
  const aboutRevealItems = document.querySelectorAll(".cs-reveal");
  if (aboutRevealItems.length && "IntersectionObserver" in window) {
    const aboutObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.18 },
    );
    aboutRevealItems.forEach((item) => aboutObserver.observe(item));
  } else {
    aboutRevealItems.forEach((item) => item.classList.add("is-visible"));
  }

}

// 16. TARJETAS TÁCTILES: activa feedback visual en móvil.
function setupMobileScrollHover() {
  setupMobileScrollHover.observer?.disconnect();

  if (
    !window.matchMedia("(max-width: 800px)").matches ||
    !("IntersectionObserver" in window)
  ) {
    return;
  }

  const cards = document.querySelectorAll(
    ".crt-unit, .document-card",
  );
  if (!cards.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        entry.target.classList.toggle("is-scroll-active", entry.isIntersecting);
      });
    },
    {
      rootMargin: "-38% 0px -38% 0px",
      threshold: 0,
    },
  );

  cards.forEach((card) => observer.observe(card));
  setupMobileScrollHover.observer = observer;
}

// 17. SOBRE MÍ: selector de enfoque y contadores.
const aboutState = {
  focus: MASCOTS[savedMascotFocus] ? savedMascotFocus : "narrative",
  bound: false,
  statsDone: false,
};

const padAboutNumber = (value) => String(value).padStart(2, "0");

const aboutFocusIcons = {
  story: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M8 7h8M8 11h6"/></svg>`,
  systems: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><circle cx="6" cy="6" r="2.3"/><circle cx="18" cy="7" r="2.3"/><circle cx="12" cy="18" r="2.3"/><path d="M8.2 6.6 15.7 7M7.4 8l3.4 7.7M16.6 9.2l-3.3 6.5"/></svg>`,
  prototype: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><rect x="3.5" y="3.5" width="17" height="17" rx="1"/><path d="M10 8.5 16 12l-6 3.5z"/></svg>`,
};

const aboutPassiveIcons = {
  loop: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M20 11a8 8 0 0 0-13.7-5.6L4 7.6"/><path d="M4 4v4h4"/><path d="M4 13a8 8 0 0 0 13.7 5.6L20 16.4"/><path d="M20 20v-4h-4"/></svg>`,
  hybrid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" focusable="false"><circle cx="9" cy="12" r="5.2"/><circle cx="15" cy="12" r="5.2"/></svg>`,
  team: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><circle cx="9" cy="8" r="3"/><path d="M3.5 20c0-3 2.5-5.4 5.5-5.4s5.5 2.4 5.5 5.4"/><circle cx="17" cy="9" r="2.2"/><path d="M16 14.2c2.6.2 4.5 2.3 4.5 4.8"/></svg>`,
};

const aboutStatIcons = {
  projects: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M12 3 3.5 7.5 12 12l8.5-4.5z"/><path d="m3.5 12 8.5 4.5 8.5-4.5"/><path d="m3.5 16.5 8.5 4.5 8.5-4.5"/></svg>`,
  awards: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><path d="M8 3h8v6a4 4 0 0 1-8 0z"/><path d="M8 5H4v2a4 4 0 0 0 4 4M16 5h4v2a4 4 0 0 1-4 4"/><path d="M12 13v4M8 21h8M9 17h6v4H9z"/></svg>`,
  languages: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" focusable="false"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.7 3.8 9S14.5 18.5 12 21c-2.5-2.5-3.8-5.7-3.8-9S9.5 5.5 12 3z"/></svg>`,
};

function getAboutFocus(id) {
  const focuses = siteCopy.about.character.focuses;
  return focuses.find((focus) => focus.id === id) || focuses[0];
}

function renderAboutStats() {
  const target = $("#about-stats");
  if (!target) return;
  const stats = [
    { key: "projects", value: projects.filter((project) => project.published !== false).length, href: "#projects", icon: "projects" },
    { key: "awards", value: awards.length, href: "#awards", icon: "awards" },
    { key: "languages", value: "ES/EN", icon: "languages" },
  ];

  target.innerHTML = stats
    .map((stat) => {
      const copy = siteCopy.about.stats[stat.key];
      const isCount = typeof stat.value === "number";
      const finalValue = isCount ? padAboutNumber(stat.value) : stat.value;
      const displayValue = isCount && !aboutState.statsDone ? "00" : finalValue;
      const tag = stat.href ? "a" : "div";
      const href = stat.href ? ` href="${stat.href}"` : "";
      return `
        <${tag} class="cs-stat${isCount ? "" : " cs-stat--lang"}"${href}>
          <span class="cs-stat-head">
            <span class="cs-stat-icon" aria-hidden="true">${aboutStatIcons[stat.icon]}</span>
            <span class="cs-stat-label">${tr(copy.label)}</span>
            ${stat.href ? '<span class="cs-stat-arrow" aria-hidden="true">↗</span>' : ""}
          </span>
          <strong class="cs-stat-value"${isCount ? ` data-count="${stat.value}"` : ""}>${displayValue}</strong>
          <span class="cs-stat-detail">${tr(copy.detail)}</span>
        </${tag}>`;
    })
    .join("");
}

function setAboutStatsFinal() {
  document.querySelectorAll(".cs-stat-value[data-count]").forEach((node) => {
    node.textContent = padAboutNumber(Number(node.dataset.count));
  });
}

function renderAboutCharacter() {
  const focusTarget = $("#about-focus");
  const attributesTarget = $("#about-attributes");
  const passivesTarget = $("#about-passives");
  if (!focusTarget) return;
  const characterCopy = siteCopy.about.character;

  focusTarget.innerHTML = characterCopy.focuses
    .map(
      (focus) => `
        <button
          type="button"
          class="cs-focus-btn"
          role="radio"
          aria-checked="false"
          tabindex="-1"
          data-focus="${focus.id}"
          style="--focus-accent:${focus.accent};--focus-soft:${focus.soft}"
        >
          <span class="cs-focus-mascot" aria-hidden="true">
            <img src="${MASCOTS[focus.id]?.still || ""}" alt="" width="64" height="64" draggable="false" decoding="async" />
          </span>
          <span class="cs-focus-icon" aria-hidden="true">${aboutFocusIcons[focus.icon] || ""}</span>
          <span class="cs-focus-name">${tr(focus.name)}</span>
        </button>`,
    )
    .join("");

  if (attributesTarget) attributesTarget.innerHTML = characterCopy.attributes
    .map(
      (attribute) => `
        <div class="cs-attr" data-attribute="${attribute.id}">
          <div class="cs-attr-head">
            <span class="cs-attr-name">${tr(attribute.name)}</span>
            <span class="cs-attr-value"><span data-attr-value>00</span><span class="sr-only"> / 10</span></span>
          </div>
          <div class="cs-attr-pips" aria-hidden="true">
            ${Array.from({ length: 10 }, (_, index) => `<i style="--i:${index}"></i>`).join("")}
          </div>
          <span class="cs-attr-detail">${tr(attribute.detail)}</span>
        </div>`,
    )
    .join("");

  if (passivesTarget) passivesTarget.innerHTML = characterCopy.passives
    .map(
      (passive) => `
        <article class="cs-passive">
          <span class="cs-passive-icon" aria-hidden="true">${aboutPassiveIcons[passive.icon] || ""}</span>
          <div class="cs-passive-copy">
            <strong>${tr(passive.title)}</strong>
            <p>${tr(passive.text)}</p>
          </div>
        </article>`,
    )
    .join("");

  if (!aboutState.bound) setupAboutCharacter();
  setAboutFocus(aboutState.focus, { initial: true });
}

// Mascotas de las tarjetas de enfoque: la activa (o la que tiene el ratón encima) se anima; el resto queda estática.
function syncFocusMascots(hoverButton = null) {
  document.querySelectorAll(".cs-focus-btn").forEach((button) => {
    const img = button.querySelector(".cs-focus-mascot img");
    const mascot = MASCOTS[button.dataset.focus];
    if (!img || !mascot) return;
    const animated = button.getAttribute("aria-checked") === "true" || button === hoverButton;
    const wanted = animated ? mascot.idle : mascot.still;
    if (img.getAttribute("src") !== wanted) img.setAttribute("src", wanted);
  });
}

function setAboutFocus(id, options = {}) {
  const focus = getAboutFocus(id);
  aboutState.focus = focus.id;

  const section = $("#about");
  if (section) section.dataset.focus = focus.id;

  window.pmmSetMascot?.(focus.id);

  document.querySelectorAll(".cs-focus-btn").forEach((button) => {
    const isActive = button.dataset.focus === focus.id;
    button.setAttribute("aria-checked", String(isActive));
    button.tabIndex = isActive ? 0 : -1;
  });
  syncFocusMascots();

  const description = $("#about-focus-desc");
  if (description) {
    description.innerHTML = `<strong>${tr(focus.tagline)}.</strong> ${tr(focus.text)}`;
    if (!options.initial) {
      description.classList.remove("is-changing");
      void description.offsetWidth;
      description.classList.add("is-changing");
    }
  }

  document.querySelectorAll(".cs-attr").forEach((row) => {
    const attributeId = row.dataset.attribute;
    const value = focus.affinity[attributeId] ?? 0;
    const isCore = focus.core.includes(attributeId);
    row.classList.toggle("is-core", isCore);

    const valueNode = row.querySelector("[data-attr-value]");
    if (valueNode) valueNode.textContent = padAboutNumber(value);

    row.querySelectorAll(".cs-attr-pips i").forEach((pip, index) => {
      pip.classList.toggle("is-on", index < value);
    });
  });
}

function animateStatsCounter() {
  if (aboutState.statsDone) {
    setAboutStatsFinal();
    return;
  }

  const nodes = document.querySelectorAll(".cs-stat-value[data-count]");
  if (!nodes.length) return;

  if (false /* animaciones siempre activas, aunque el sistema pida reducir movimiento */) {
    setAboutStatsFinal();
    aboutState.statsDone = true;
    return;
  }

  let pending = nodes.length;
  nodes.forEach((node, index) => {
    const target = Number(node.dataset.count);
    if (!Number.isFinite(target)) {
      pending -= 1;
      return;
    }
    const duration = 1100;
    const start = performance.now() + index * 130;
    const tick = (now) => {
      const progress = Math.max(0, Math.min(1, (now - start) / duration));
      const eased = 1 - Math.pow(1 - progress, 3);
      node.textContent = padAboutNumber(Math.round(target * eased));
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        node.textContent = padAboutNumber(target);
        pending -= 1;
        if (pending <= 0) aboutState.statsDone = true;
      }
    };
    requestAnimationFrame(tick);
  });
}

function setupAboutCharacter() {
  const section = $("#about");
  const focusTarget = $("#about-focus");
  if (!section || !focusTarget) return;
  aboutState.bound = true;

  focusTarget.addEventListener("click", (event) => {
    const button = event.target.closest(".cs-focus-btn");
    if (!button) return;
    setAboutFocus(button.dataset.focus);
  });

  focusTarget.addEventListener("pointerover", (event) => {
    const button = event.target.closest(".cs-focus-btn");
    if (button) syncFocusMascots(button);
  });
  focusTarget.addEventListener("pointerleave", () => syncFocusMascots());
  focusTarget.addEventListener("focusin", (event) => {
    const button = event.target.closest(".cs-focus-btn");
    if (button) syncFocusMascots(button);
  });
  focusTarget.addEventListener("focusout", () => syncFocusMascots());

  focusTarget.addEventListener("keydown", (event) => {
    const buttons = [...focusTarget.querySelectorAll(".cs-focus-btn")];
    if (!buttons.length) return;
    const currentIndex = Math.max(
      0,
      buttons.findIndex((button) => button.dataset.focus === aboutState.focus),
    );
    let nextIndex = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % buttons.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + buttons.length) % buttons.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = buttons.length - 1;
    }
    if (nextIndex === null || !buttons[nextIndex]) return;
    event.preventDefault();
    setAboutFocus(buttons[nextIndex].dataset.focus);
    buttons[nextIndex].focus();
  });

  const portrait = $("#cs-portrait");
  const portraitImage = $(".cs-portrait-img");
  if (portrait && portraitImage) {
    const showFallback = () => portrait.classList.add("is-missing");
    const showPortrait = () => portrait.classList.remove("is-missing");
    portraitImage.addEventListener("error", showFallback);
    portraitImage.addEventListener("load", showPortrait);
    if (portraitImage.getAttribute("src")) {
      if (portraitImage.complete && portraitImage.naturalWidth === 0) showFallback();
      if (portraitImage.complete && portraitImage.naturalWidth > 0) showPortrait();
    }
  }

  const reducedMotion = false /* animaciones siempre activas, aunque el sistema pida reducir movimiento */;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  if (reducedMotion || !finePointer) return;

  let frame = 0;
  let pointerX = 0;
  let pointerY = 0;
  let spotX = 0;
  let spotY = 0;
  section.addEventListener("pointermove", (event) => {
    const rect = section.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pointerX = (event.clientX - rect.left) / rect.width - 0.5;
    pointerY = (event.clientY - rect.top) / rect.height - 0.5;
    spotX = event.clientX - rect.left;
    spotY = event.clientY - rect.top;
    if (frame) return;
    frame = window.requestAnimationFrame(() => {
      frame = 0;
      section.style.setProperty("--mx", pointerX.toFixed(3));
      section.style.setProperty("--my", pointerY.toFixed(3));
      section.style.setProperty("--spot-x", `${spotX.toFixed(0)}px`);
      section.style.setProperty("--spot-y", `${spotY.toFixed(0)}px`);
    });
  });
  section.addEventListener("pointerleave", () => {
    const rect = section.getBoundingClientRect();
    section.style.setProperty("--mx", "0");
    section.style.setProperty("--my", "0");
    section.style.setProperty("--spot-x", `${Math.round(rect.width / 2)}px`);
    section.style.setProperty("--spot-y", `${Math.round(rect.height * 0.35)}px`);
  });
}

// 18. TRADUCCIÓN: aplica textos, metadatos y atributos accesibles.
const gameCopy = {
  score: { es: "Puntos de Rebote", en: "Bounce points" },
  freeze: { es: "⏸️ Congelar física", en: "⏸️ Freeze physics" },
  resume: { es: "▶️ Reanudar física", en: "▶️ Resume physics" },
  play: { es: "🕹️ Jugar con físicas", en: "🕹️ Play with physics" },
  exit: { es: "✕ Salir", en: "✕ Exit" },
  record: { es: "Récord", en: "High score" },
  resetTitle: { es: "Reiniciar récord", en: "Reset high score" },
  resetConfirm: { es: "¿Deseas reiniciar tu récord a 0?", en: "Do you want to reset your high score to 0?" },
};

function updatePhysicsLanguage() {
  const english = language === "en";
  const scoreLabel = document.querySelector(".score-label");
  const freeze = document.querySelector("#physics-freeze-btn");
  const arcade = document.querySelector("#arcade-toggle-btn");
  const close = document.querySelector("#arcade-close-btn");
  const highScore = document.querySelector("#physics-highscore-wrapper");
  const resetRecord = document.querySelector("#reset-record-btn");
  const multiplier = document.querySelector("#physics-multiplier-badge");
  if (scoreLabel) scoreLabel.textContent = gameCopy.score[language];
  if (freeze) freeze.textContent = freeze.classList.contains("is-frozen") ? gameCopy.resume[language] : gameCopy.freeze[language];
  if (arcade) arcade.textContent = gameCopy.play[language];
  if (close) close.textContent = gameCopy.exit[language];
  if (resetRecord) resetRecord.title = gameCopy.resetTitle[language];
  if (multiplier) multiplier.textContent = english ? "x2 ACTIVE" : "x2 ACTIVO";
  if (highScore) {
    highScore.firstChild.textContent = `${gameCopy.record[language]}: `;
    const valueElement = document.querySelector("#high-score-display");
    if (valueElement) valueElement.title = english ? "Double-click to reset the high score" : "Haz doble clic para reiniciar el récord";
  }
}

function applyStaticLanguage() {
  const set = (selector, value) => {
    const node = $(selector);
    if (node && value != null) node.innerHTML = tr(value);
  };
  const c = siteCopy;
  const english = language === "en";
  updatePhysicsLanguage();
  document.documentElement.lang = language;
  document.title = "Pablo · Game Design / Dev";
  const description = document.querySelector('meta[name="description"]');
  if (description) description.setAttribute("content", tr(c.metaDescription));
  set('.main-nav a[href$="#about"]', c.nav.about);
  set('.main-nav a[href$="#skills"]', c.nav.skills);
  set('.main-nav a[href$="#projects"]', c.nav.projects);
  set('.main-nav a[href$="#documents"]', c.nav.documents);
  set('.main-nav a[href$="#awards"]', c.nav.awards);
  set('.main-nav a[href$="#experience"]', c.nav.experience);
  set('.main-nav a[href$="#contact"]', c.nav.contact);
  set(".hero-section .eyebrow", c.hero.eyebrow);
  set(".hero-section h1", c.hero.title);
  set(".hero-lede", c.hero.lede);
  set(".hero-copy .button", c.hero.button);
  set("#about .eyebrow", c.about.eyebrow);
  set(".cs-quote", c.about.title);
  set(".about-status-copy", c.about.character.status);
  set(".about-character-role-copy", c.about.character.role);
  const aboutBio = document.querySelectorAll(".about-bio-copy");
  if (aboutBio[0]) aboutBio[0].innerHTML = tr(c.about.character.profile);
  if (aboutBio[1]) aboutBio[1].innerHTML = tr(c.about.character.profileTwo);
  set(".cs-focus-head .cs-label", c.about.character.focusLabel);
  set(".about-attributes-label", c.about.character.attributesLabel);
  set(".about-passives-label", c.about.character.passivesLabel);
  renderAboutCharacter();
  renderAboutStats();
  $("#about-focus")?.setAttribute(
    "aria-label",
    english ? "Design focus" : "Enfoque de diseño",
  );
  $("#about-attributes")?.setAttribute(
    "aria-label",
    english ? "Core attributes" : "Atributos principales",
  );
  set("#skills .eyebrow", c.skills.eyebrow);
  set("#skills h2", c.skills.title);
  set("#skills .section-intro", c.skills.intro);
  set("#projects .eyebrow", c.projects.eyebrow);
  set("#projects h2", c.projects.title);
  set("#projects .section-intro", c.projects.intro);
  set("#documents .eyebrow", c.documents.eyebrow);
  set("#documents h2", c.documents.title);
  set("#documents .section-intro > p", c.documents.intro);
  set(".documents-definition", c.documents.definition);
  document.querySelectorAll("[data-document-filter]").forEach((button) => {
    const key = button.dataset.documentFilter;
    if (c.documents.filters[key])
      button.textContent = tr(c.documents.filters[key]);
  });
  set("#awards .eyebrow", c.awards.eyebrow);
  set("#awards h2", c.awards.title);
  set("#awards .section-intro", c.awards.intro);
  set("#experience .eyebrow", c.experience.eyebrow);
  set("#experience h2", c.experience.title);
  set("#experience .section-intro", c.experience.intro);
  set("#contact .eyebrow", c.contact.eyebrow);
  set("#contact h2", c.contact.title);
  set("#contact p:not(.eyebrow)", c.contact.body);
  set("#contact .button", c.contact.button);
  set(".contact-links a", "✉ Email");
  set(".contact-links .contact-pending:nth-child(2)", c.contact.github);
  set(".contact-links .contact-pending:nth-child(3)", c.contact.cv);
  set(".footer span:nth-child(2)", c.footer.description);
  set(".footer a", c.footer.back);
  $(".brand")?.setAttribute("aria-label", english ? "Go to home" : "Ir al inicio");
  $(".language-switcher")?.setAttribute("aria-label", english ? "Change language" : "Cambiar idioma");
  $(".main-nav")?.setAttribute("aria-label", english ? "Main navigation" : "Navegación principal");
  $(".hero-visual")?.setAttribute("aria-label", english ? "Dark grid of a video game level" : "Cuadrícula oscura de un nivel de videojuego");
  $(".physics-freeze-btn")?.setAttribute("aria-label", english ? "Freeze floating cards" : "Pausar movimiento de recuadros");
  $(".cs-portrait-img")?.setAttribute(
    "alt",
    english ? "Portrait of Pablo Menéndez-Morán" : "Retrato de Pablo Menéndez-Morán",
  );
  $(".brand-character")?.setAttribute("alt", english ? "Pablo's character" : "Personaje de Pablo");
  const physicsAlt = english
    ? ["Programming", "Design", "Experience", "Video games", "Bonus star"]
    : ["Programación", "Diseño", "Experiencia", "Videojuegos", "Estrella Bonus"];
  document.querySelectorAll(".physics-item").forEach((item, index) => {
    if (physicsAlt[index]) item.setAttribute("alt", physicsAlt[index]);
  });
  $(".documents-stats")?.setAttribute("aria-label", english ? "Archive summary" : "Resumen del archivo");
  $(".documents-stats span:nth-child(1) small")?.replaceChildren(document.createTextNode(english ? "files" : "expedientes"));
  $(".documents-stats span:nth-child(2) small")?.replaceChildren(document.createTextNode(english ? "archive" : "archivo"));
  $(".documents-stats span:nth-child(3) small")?.replaceChildren(document.createTextNode(english ? "languages" : "idiomas"));
  const closeButton = $("#modal-close");
  if (closeButton)
    closeButton.setAttribute(
      "aria-label",
      english ? "Close window" : "Cerrar ventana",
    );
  const mobileToggle = $(".mobile-toggle");
  if (mobileToggle)
    mobileToggle.setAttribute(
      "aria-label",
      english ? "Open navigation" : "Abrir navegación",
    );
}

// 19. MODALES: selectores compartidos y apertura/cierre.
const $ = (selector) => document.querySelector(selector);

const modalBackdrop = $("#modal-backdrop");

const modalContent = $("#modal-content");

let modalScrollLockState = null;

function lockPageScrollForModal() {
  if (modalScrollLockState) return;

  const root = document.documentElement;
  const body = document.body;
  const scrollY = window.scrollY;
  const scrollbarWidth = window.innerWidth - root.clientWidth;
  const currentPaddingRight =
    Number.parseFloat(window.getComputedStyle(body).paddingRight) || 0;

  modalScrollLockState = {
    scrollY,
    rootOverflow: root.style.overflow,
    bodyOverflow: body.style.overflow,
    bodyPosition: body.style.position,
    bodyTop: body.style.top,
    bodyLeft: body.style.left,
    bodyRight: body.style.right,
    bodyWidth: body.style.width,
    bodyPaddingRight: body.style.paddingRight,
  };

  root.style.overflow = "hidden";
  body.style.overflow = "hidden";
  body.style.position = "fixed";
  body.style.top = `-${scrollY}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  if (scrollbarWidth > 0) {
    body.style.paddingRight = `${currentPaddingRight + scrollbarWidth}px`;
  }
}

function unlockPageScrollForModal() {
  if (!modalScrollLockState) return;

  const state = modalScrollLockState;
  modalScrollLockState = null;

  const root = document.documentElement;
  const body = document.body;
  root.style.overflow = state.rootOverflow;
  body.style.overflow = state.bodyOverflow;
  body.style.position = state.bodyPosition;
  body.style.top = state.bodyTop;
  body.style.left = state.bodyLeft;
  body.style.right = state.bodyRight;
  body.style.width = state.bodyWidth;
  body.style.paddingRight = state.bodyPaddingRight;
  window.scrollTo(0, state.scrollY);
}

function closeModal() {
  if (!modalBackdrop || !modalContent) return;
  modalBackdrop.hidden = true;
  modalContent.innerHTML = "";
  unlockPageScrollForModal();
}

function openModal(content) {
  if (!modalBackdrop || !modalContent) return;
  modalContent.innerHTML = content;
  modalBackdrop.hidden = false;
  lockPageScrollForModal();
  $("#modal-close").focus();
}

// 20. RENDER — HABILIDADES: alforja de equipo con pestañas, loadouts, ranuras e inspector.
const SKILL_BUILDS = [
  {
    id: "prototype", icon: "⚡",
    title: { es: "Prototipo jugable en horas", en: "Playable prototype in hours" },
    text: { es: "Empiezo por las reglas mínimas y el greybox para probar el game feel en pantalla antes de invertir tiempo en arte final.", en: "I start with the minimum rules and a greybox to test game feel on screen before investing time in final art." },
    skills: ["0-2", "0-4", "2-0", "2-1"], tools: ["unity", "unreal", "c", "unreal-blueprint"], chipTools: ["Unity", "Unreal"],
  },
  {
    id: "narrative", icon: "📖",
    title: { es: "Narrativa interactiva y atmósfera", en: "Interactive narrative and atmosphere" },
    text: { es: "Conecto estructura de decisiones, tensión espacial y dirección visual para que el escenario comunique tanto como el texto.", en: "I connect decision structures, spatial tension and visual direction so the setting communicates as much as the text." },
    skills: ["0-0", "0-1", "3-0", "3-1"], tools: ["figma", "aseprite", "photoshop"], chipTools: ["Twine", "Ink", "Figma"],
  },
  {
    id: "research", icon: "🔍",
    title: { es: "Diseño basado en datos e investigación", en: "Data-informed design and research" },
    text: { es: "Cruzo observación directa en playtests con métricas y prototipos rápidos de interfaz para eliminar fricciones sin perder profundidad.", en: "I combine direct playtest observation with metrics and quick interface prototypes to remove friction without losing depth." },
    skills: ["0-3", "0-4", "1-0", "1-1"], tools: ["figma", "chatgpt", "gemini"], chipTools: ["Figma", "Excel", "Python"],
  },
  {
    id: "physical", icon: "🎲",
    title: { es: "Experiencia física / Escape Room", en: "Physical experience / Escape Room" },
    text: { es: "Diseño cadenas de puzles táctiles y pistas diegéticas donde el espacio físico guía al jugador sin necesidad de tutoriales.", en: "I design tactile puzzle chains and diegetic clues where physical space guides players without tutorials." },
    skills: ["0-0", "0-2", "0-4", "3-0"], tools: ["aseprite", "photoshop", "miro"], chipTools: ["Fabricación", "Guionización"],
  },
];

const skillBuildToolId = (name) => String(name).trim().toLowerCase().replace(/[^a-z0-9]+/gi, "-");

/* Interfaz de la alforja (ES / EN) */
const BAG_UI = {
  es: {
    hudTitle: "Alforja de equipo",
    hudSub: "El diseño como base; IA, programación y arte como equipo combinable.",
    all: "Todo", core: "BASE",
    kindCore: "Rama principal", kindSupport: "Rama complementaria", kindTool: "Herramienta",
    loadouts: "LOADOUTS", clear: "Limpiar todo", prev: "Conjuntos equipados",
    skillsWord: "habilidades", toolsWord: "herramientas", equipped: "Equipado", total: "Total",
    toolsLabel: "BOLSILLO · HERRAMIENTAS", level: "Nivel",
    example: "Cómo lo aplico", related: "Herramientas de la rama", removeCard: "Quitar ficha", showEquipped: "Mostrar todo lo equipado",
    empty: "Selecciona una habilidad o una herramienta para ver su ficha.",
    toolText: (b) => `Herramienta de apoyo de la rama «${b}». La uso para pasar de la idea a algo que se pueda probar.`,
    inBuilds: "Aparece en estos loadouts", close: "Limpiar ventana",
    levels: ["", "Iniciación", "Aprendiz", "Competente", "Avanzado", "Dominio"],
    hint: "Elige un conjunto · E muestra su equipo y otra vez limpia las fichas · Esc limpia la ventana activa.",
    tabs: "Categorías de la alforja", slots: "Habilidades",
  },
  en: {
    hudTitle: "Equipment pouch",
    hudSub: "Design as the base; AI, programming and art as combinable gear.",
    all: "All", core: "CORE",
    kindCore: "Core branch", kindSupport: "Supporting branch", kindTool: "Tool",
    loadouts: "LOADOUTS", clear: "Clear all", prev: "Equipped sets",
    skillsWord: "skills", toolsWord: "tools", equipped: "Equipped", total: "Total",
    toolsLabel: "POUCH · TOOLS", level: "Level",
    example: "How I apply it", related: "Branch tools", removeCard: "Remove card", showEquipped: "Show all equipped items",
    empty: "Select a skill or a tool to read its card.",
    toolText: (b) => `Support tool from the “${b}” branch. I use it to turn an idea into something testable.`,
    inBuilds: "Appears in these loadouts", close: "Clear window",
    levels: ["", "Novice", "Apprentice", "Competent", "Advanced", "Mastery"],
    hint: "Choose a loadout · E shows its gear; press it again to clear the cards · Esc clears the active window.",
    tabs: "Pouch categories", slots: "Skills",
  },
};

const BAG_LEVELS = [[5, 5, 5, 5, 5, 4, 4], [3, 4, 3, 3, 2], [4, 3, 3, 1], [4, 3, 3, 3]];
const BAG_ACCENTS = ["#ff6b4a", "#b8d96b", "#7cc7ff", "#c9a8ff"];

/* Ejemplo práctico por habilidad [es, en], en el mismo orden que `skills[c].items`. */
const BAG_EXAMPLES = [
  [
    ["En Bugged Out estructuré los interrogatorios como un árbol de decisiones: cada respuesta cambia la presión sobre el sospechoso.", "In Bugged Out I structured interrogations as a decision tree: each answer shifts the pressure on the suspect."],
    ["Dibujo el recorrido en un mapa cuadriculado, marco dónde empieza, descansa y se pone a prueba el jugador, y lo valido con un greybox.", "I sketch the route on a grid map, mark where the player starts, rests and is tested, and validate it with a greybox."],
    ["Defino variables, estados y recursos en un esquema y compruebo la progresión con un prototipo antes de tocar el arte.", "I define variables, states and resources in a diagram and check the progression with a prototype before touching art."],
    ["Diseño flujos de interfaz en Figma y los pruebo con alguien nuevo para ver en qué punto duda.", "I design interface flows in Figma and test them with someone new to see where they hesitate."],
    ["Monto un greybox con las reglas mínimas en Unity o Unreal, lo hago probar y ajusto un valor cada vez.", "I build a greybox with the minimum rules in Unity or Unreal, get it tested and adjust one value at a time."],
    ["Mantengo el GDD y los esquemas de sistemas para que programación y arte trabajen sobre la misma idea.", "I maintain the GDD and system diagrams so programming and art work from the same idea."],
    ["Aplico objetivos, recompensas y progresión a experiencias que no son un juego, como los retos de un escape room.", "I apply goals, rewards and progression to experiences that are not games, such as escape room challenges."],
  ],
  [
    ["Repaso con el equipo qué es una herramienta de IA y qué no, antes de meterla en una fase del proceso.", "I review with the team what an AI tool is and is not before bringing it into a stage of the process."],
    ["Escribo prompts con contexto, formato y criterios de revisión para obtener resultados utilizables a la primera.", "I write prompts with context, format and review criteria to get usable results on the first try."],
    ["Uso IA generativa para explorar variaciones y automatizar tareas repetitivas, siempre revisando el resultado.", "I use generative AI to explore variations and automate repetitive tasks, always reviewing the output."],
    ["Clasifico y resumo resultados de playtests con IA y contrasto los patrones con lo que observé en directo.", "I classify and summarise playtest results with AI and cross-check the patterns with what I saw live."],
    ["Comparo herramientas según la necesidad del proyecto y elijo la que encaja, no la más de moda.", "I compare tools against a project's needs and pick the one that fits, not the trendiest."],
  ],
  [
    ["Programé en C# mecánicas y sistemas en Unity para convertir una regla del GDD en algo jugable.", "I program mechanics and systems in C# in Unity to turn a GDD rule into something playable."],
    ["En Hotel Alighieri implementé con Blueprints la lógica de puzles y eventos de terror en Unreal.", "In Hotel Alighieri I implemented puzzle and horror event logic with Blueprints in Unreal."],
    ["Este mismo portfolio está hecho con HTML, CSS y JavaScript: diseño y funcionalidad a la vez.", "This portfolio is built with HTML, CSS and JavaScript: design and functionality together."],
    ["Estoy aprendiendo C++ con pequeños ejercicios para entender mejor cómo funciona el motor por dentro.", "I am learning C++ through small exercises to better understand how the engine works inside."],
  ],
  [
    ["Hago sprites y pequeños objetos en Aseprite para dar identidad a un prototipo desde el primer día.", "I make sprites and small objects in Aseprite to give a prototype an identity from day one."],
    ["Bocetos rápidos a lápiz para discutir una idea antes de llevarla a una versión limpia.", "Quick pencil sketches to discuss an idea before taking it to a clean version."],
    ["Diseño mapas y niveles cuadriculados para organizar espacios, recorridos y elementos del escenario.", "I design grid-based maps and levels to organise spaces, routes and set elements."],
    ["Dibujo esquemas y diagramas para explicar una mecánica al equipo sin escribir un párrafo.", "I draw diagrams to explain a mechanic to the team without writing a paragraph."],
  ],
];

/* Iconos pixel de cada habilidad (mismo mapa que la versión anterior) */
const BAG_PIXEL_ICONS = {
  book: [".######.", "#..#..##", "#..#..##", "#..#..##", "#..#..##", "#..#..##", "########", ".######."],
  map: ["#######.", "#.#.#.#.", "#.#.#.#.", "#.#.#.#.", "#.#.#.#.", "#.#.#.#.", "#######.", "........"],
  gear: ["..#..#..", ".######.", "########", "##....##", "##....##", "########", ".######.", "..#..#.."],
  window: ["########", "#......#", "########", "#.#....#", "#.#.##.#", "#....#.#", "#......#", "########"],
  flask: ["..####..", "...##...", "...##...", "..####..", ".######.", "########", "########", ".######."],
  page: [".#####..", ".#...##.", ".#....#.", ".#.##.#.", ".#....#.", ".#.##.#.", ".#....#.", ".######."],
  dice: ["########", "#......#", "#.#..#.#", "#......#", "#..##..#", "#......#", "#.#..#.#", "########"],
  brain: [".##..##.", "#.####.#", "########", "#.#..#.#", "########", "#.####.#", ".#.##.#.", "..#..#.."],
  chat: ["########", "#......#", "#.#.#.##", "#......#", "########", "..#.....", "...#....", "........"],
  wand: ["......##", "....####", "...###.#", "..##..#.", ".##.....", "##......", "#.......", "........"],
  chart: ["#.......", "#.....#.", "#...#.#.", "#.#.#.#.", "#.#.#.#.", "#.#.#.#.", "########", "........"],
  bolt: ["....###.", "...###..", "..###...", "#######.", "..###...", ".###....", ".##.....", "#......."],
  code: ["...#.#..", "..#...#.", ".#.....#", "#.......", "#.......", ".#.....#", "..#...#.", "...#.#.."],
  sprout: ["...##...", "..####..", "#..##..#", "###.##.#", ".##.###.", "..####..", "...##...", "...##..."],
  grid: ["##..##..", "##..##..", "..##..##", "..##..##", "##..##..", "##..##..", "..##..##", "..##..##"],
  pencil: ["......##", ".....###", "....###.", "...###..", "..###...", ".###....", "##......", "#......."],
  eye: ["........", ".######.", "##....##", "#..##..#", "#..##..#", "##....##", ".######.", "........"],
};
const BAG_ICON_MAP = [
  ["book", "map", "gear", "window", "flask", "page", "dice"],
  ["brain", "chat", "wand", "chart", "bolt"],
  ["code", "gear", "window", "sprout"],
  ["grid", "pencil", "map", "eye"],
];
const bagPixel = (name) => {
  let d = "";
  BAG_PIXEL_ICONS[name].forEach((row, y) => [...row].forEach((ch, x) => { if (ch === "#") d += `M${x} ${y}h1v1h-1z`; }));
  return `<svg viewBox="0 0 8 8" shape-rendering="crispEdges" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>`;
};

/* Iconos de categoría (línea fina, estilo glifo Sheikah) */
const BAG_CAT_ICONS = [
  `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.6"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>`,
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 16.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>`,
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14"/></svg>`,
  `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20c4 0 5-2 5-4l8.5-8.5a2.1 2.1 0 00-3-3L6 13c-2 0-2 3-2 7z"/><path d="M13.5 6.5l3 3"/></svg>`,
];

const BAG_ALL_ICON = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5"/><rect x="13.5" y="4" width="6.5" height="6.5"/><rect x="4" y="13.5" width="6.5" height="6.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5"/></svg>`;

/* Estado de la alforja (sobrevive al cambio de idioma) */
const bagState = { tab: "all", build: "", hover: "", selections: {}, showingEquipped: false, bound: false };
const bagMQ = window.matchMedia("(max-width: 900px)");

function bagSkill(c, k) {
  const skill = skills[c];
  const item = skill.items[k];
  const en = language === "en";
  return {
    c, k, skill, key: `${c}-${k}`,
    name: tr(item[0]),
    level: BAG_LEVELS[c][k],
    desc: en ? (skillItemDescriptions[item[0]] || item[1]) : item[1],
    example: BAG_EXAMPLES[c]?.[k]?.[en ? 1 : 0] || "",
  };
}

/* HABILIDADES · versión simple con estética de mazmorras y dragones.
   Cuatro "clases" (tarjetas). Cada habilidad es un desplegable con su nivel (gemas) y una línea de explicación. */
const DQ_COPY = {
  es: {
    sheet: "Hoja de personaje", legend: "Nivel de dominio", hint: "Pulsa una habilidad para ver qué significa.",
    tools: "Herramientas",
    tag: ["Clase principal · Maestro de mazmorra", "Clase secundaria · Hechicero", "Clase secundaria · Artífice", "Clase secundaria · Cartógrafo"],
    tagline: [
      "Las reglas son el idioma del juego.",
      "Una herramienta para explorar, no para decidir por mí.",
      "Lo justo para que una idea se pueda jugar.",
      "Pensar con claridad y dar identidad a las ideas.",
    ],
  },
  en: {
    sheet: "Character sheet", legend: "Mastery level", hint: "Tap a skill to see what it means.",
    tools: "Tools",
    tag: ["Main class · Dungeon Master", "Subclass · Sorcerer", "Subclass · Artificer", "Subclass · Cartographer"],
    tagline: [
      "Rules are the language of the game.",
      "A tool for exploring, not for deciding for me.",
      "Just enough to make an idea playable.",
      "Thinking clearly and giving ideas an identity.",
    ],
  },
};

/* [nombre ES, nombre EN, explicación ES, explicación EN] en el mismo orden que skills[c].items */
const DQ_SKILLS = [
  [
    ["Narrativa", "Narrative", "Historia, personajes y diálogos que encajan con las mecánicas.", "Story, characters and dialogue that fit the mechanics."],
    ["Level design", "Level design", "Espacios, recorridos y ritmo para que cada nivel enseñe y rete.", "Spaces, routes and pacing so each level teaches and challenges."],
    ["Sistemas", "Systems", "Reglas, progresión y recursos que se equilibran entre sí.", "Rules, progression and resources that balance each other."],
    ["UX/UI", "UX/UI", "Interfaces claras e intuitivas para el jugador.", "Clear, intuitive interfaces for the player."],
    ["Prototipado y testeo", "Prototyping & testing", "Prototipos rápidos para probar ideas y corregirlas pronto.", "Quick prototypes to test ideas and fix them early."],
    ["Documentación", "Documentation", "Documentos claros para que todo el equipo vaya a una.", "Clear documents so the whole team stays aligned."],
    ["Gamificación", "Gamification", "Mecánicas de juego aplicadas a experiencias que no son juegos.", "Game mechanics applied to experiences that are not games."],
  ],
  [
    ["Fundamentos de IA", "AI fundamentals", "Base de conceptos de IA y Machine Learning.", "Core AI and Machine Learning concepts."],
    ["Prompting", "Prompting", "Prompts precisos para obtener buenos resultados.", "Precise prompts for reliable results."],
    ["Herramientas de IA", "AI tools", "IA para generar contenido y automatizar tareas.", "AI for generating content and automating tasks."],
    ["Análisis de datos", "Data analysis", "IA para analizar e interpretar datos.", "AI to analyse and interpret data."],
    ["Optimización", "Optimisation", "Elegir la herramienta de IA adecuada para cada proyecto.", "Choosing the right AI tool for each project."],
  ],
  [
    ["C# (Unity)", "C# (Unity)", "Mecánicas y sistemas en Unity con C#.", "Mechanics and systems in Unity with C#."],
    ["Blueprints (Unreal)", "Blueprints (Unreal)", "Mecánicas y sistemas en Unreal con Blueprints.", "Mechanics and systems in Unreal with Blueprints."],
    ["HTML, CSS y JS", "HTML, CSS & JS", "Páginas web con diseño y funcionalidad.", "Websites with design and functionality."],
    ["C++ (aprendiendo)", "C++ (learning)", "Aprendiendo C++ para ampliar mi base.", "Learning C++ to widen my foundation."],
  ],
  [
    ["Pixel art", "Pixel art", "Sprites y pequeños elementos visuales en pixel art.", "Sprites and small visual elements in pixel art."],
    ["Bocetado", "Sketching", "Bocetos rápidos para desarrollar ideas.", "Quick sketches to develop ideas."],
    ["Diseño de mapas", "Map design", "Mapas y niveles en cuadrícula.", "Grid-based maps and levels."],
    ["Documentación visual", "Visual documentation", "Dibujos y esquemas para explicar mecánicas.", "Drawings and diagrams to explain mechanics."],
  ],
];

function renderSkills() {
  const target = $("#skills-list");
  if (!target) return;
  const L = language === "en" ? 1 : 0;
  const U = DQ_COPY[L ? "en" : "es"];
  const gems = (n) => [1, 2, 3, 4, 5].map((g) => `<i${g <= n ? ' class="on"' : ""}></i>`).join("");

  const cards = skills.map((skill, c) => {
    const rows = skill.items.map((_, k) => {
      const d = DQ_SKILLS[c][k];
      const level = BAG_LEVELS[c][k];
      return `
        <li>
          <details class="dq-skill" name="dq-${c}">
            <summary>
              <span class="dq-skill-name">${d[L]}</span>
              <span class="dq-gems" role="img" aria-label="${U.legend} ${level}/5">${gems(level)}</span>
            </summary>
            <p>${d[2 + L]}</p>
          </details>
        </li>`;
    }).join("");

    const tools = skill.tools.map((tool) => `
      <span class="dq-tool" title="${tool.name}"><img src="${tool.image}" alt="${tool.name}" loading="lazy"></span>`).join("");

    return `
      <article class="dq-card${c === 0 ? " is-main" : ""}" style="--dq-c:${["#e8541f", "#8b6bd6", "#d9a441", "#3fae8a"][c]}">
        <header class="dq-card-head">
          <span class="dq-icon">${BAG_CAT_ICONS[c]}</span>
          <div>
            <p class="dq-tag">${U.tag[c]}</p>
            <h3>${tr(skill.title)}</h3>
          </div>
        </header>
        <p class="dq-tagline">${U.tagline[c]}</p>
        <ul class="dq-skills">${rows}</ul>
        <div class="dq-tools"><span class="dq-tools-label">${U.tools}</span><div class="dq-tool-row">${tools}</div></div>
      </article>`;
  }).join("");

  target.innerHTML = `
    <div class="dq">
      <div class="dq-bar">
        <b>${U.sheet}</b>
        <span class="dq-legend">${U.legend} <span class="dq-gems" aria-hidden="true">${gems(5)}</span></span>
      </div>
      <div class="dq-grid">${cards}</div>
      <p class="dq-hint">${U.hint}</p>
    </div>`;

  /* Si falla el logo de una herramienta, se muestran sus iniciales */
  target.querySelectorAll(".dq-tool img").forEach((img) => {
    const fallback = () => {
      const slot = img.closest(".dq-tool");
      if (!slot || slot.dataset.missing) return;
      slot.dataset.missing = "1";
      img.remove();
      slot.append((slot.title || "APP").replace(/[^a-z0-9]/gi, "").slice(0, 3).toUpperCase());
    };
    img.addEventListener("error", fallback, { once: true });
    if (img.complete && !img.naturalWidth) fallback();
  });
}

/* ---------- Pintado ---------- */
function bagEffectiveBuild() {
  const id = bagState.hover || bagState.build;
  return SKILL_BUILDS.find((b) => b.id === id) || null;
}

function bagBuildBranches(build) {
  const branches = new Set();
  build.skills.forEach((key) => branches.add(Number(key.split("-")[0])));
  skills.forEach((skill, branch) => {
    if (skill.tools.some((tool) => build.tools.includes(skillBuildToolId(tool.name)))) branches.add(branch);
  });
  return branches;
}

function bagPaintTabs(root) {
  const activeBuild = SKILL_BUILDS.find((build) => build.id === bagState.build) || null;
  const availableBranches = activeBuild ? bagBuildBranches(activeBuild) : null;
  root.querySelectorAll(".bp-tab").forEach((tab) => {
    const isAll = tab.dataset.tab === "all";
    const on = tab.dataset.tab === bagState.tab;
    const available = isAll || !availableBranches || availableBranches.has(Number(tab.dataset.tab));
    tab.disabled = !available;
    tab.setAttribute("aria-disabled", String(!available));
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = available && on ? 0 : -1;
  });
  root.querySelectorAll(".bp-branch").forEach((branch) => {
    const inLoadout = !availableBranches || availableBranches.has(Number(branch.dataset.branch));
    const inTab = bagState.tab === "all" || branch.dataset.branch === bagState.tab;
    branch.hidden = !inLoadout || !inTab;
  });
  root.querySelector(".bp-branches")?.classList.toggle("is-single", bagState.tab !== "all" || Boolean(availableBranches && availableBranches.size === 1));
  bagPaintClearButton(root);
}

function bagSetTab(root, tab) {
  const activeBuild = SKILL_BUILDS.find((build) => build.id === bagState.build) || null;
  const availableBranches = activeBuild ? bagBuildBranches(activeBuild) : null;
  const valid = tab === "all" || (Number.isInteger(Number(tab)) && Number(tab) >= 0 && Number(tab) < skills.length);
  if (!valid || (availableBranches && tab !== "all" && !availableBranches.has(Number(tab)))) return;
  bagState.tab = String(tab);
  bagPaintTabs(root);
  bagInitRoving(root);
}

function bagPaintEquip(root) {
  const U = BAG_UI[language === "en" ? "en" : "es"];
  const build = bagEffectiveBuild();
  const active = SKILL_BUILDS.find((b) => b.id === bagState.build) || null;

  root.querySelectorAll("[data-skill], [data-tool]").forEach((el) => {
    const isSkill = el.dataset.skill != null;
    const key = isSkill ? el.dataset.skill : el.dataset.tool;
    const list = build ? (isSkill ? build.skills : build.tools) : [];
    const idx = list.indexOf(key);
    const included = idx >= 0;
    el.classList.toggle("is-equipped", included);
    el.classList.toggle("is-dimmed", Boolean(build) && !included);
    const reveal = el.parentElement?.querySelector(".bp-equipped-reveal");
    if (reveal) reveal.hidden = !included || !active || build.id !== active.id;
    if (included) el.style.setProperty("--build-index", isSkill ? idx : idx + build.skills.length);
    else el.style.removeProperty("--build-index");
  });

  root.querySelectorAll(".bp-loadout").forEach((btn) =>
    btn.setAttribute("aria-pressed", String(btn.dataset.build === bagState.build)));
  bagPaintClearButton(root);

  const count = root.querySelector(".bp-hud-count");
  if (count) {
    const s = build ? build.skills.length : totalOf("skills");
    const t = build ? build.tools.length : totalOf("tools");
    count.classList.toggle("is-equipped", Boolean(build));
    count.innerHTML = `${build ? U.equipped : U.total}: <b>${s}</b> ${U.skillsWord} · <b>${t}</b> ${U.toolsWord}`;
  }

  const summary = root.querySelector(".bp-summary");
  if (summary) {
    const shown = build || active;
    if (!shown) { summary.hidden = true; summary.innerHTML = ""; return; }
    const chips = [
      ...shown.skills.map((key) => root.querySelector(`[data-skill="${key}"] .bp-slot-name`)?.firstChild?.textContent?.trim()),
      ...(shown.chipTools || []),
    ].filter(Boolean);
    summary.hidden = false;
    summary.innerHTML = `<strong>${shown.icon} ${tr(shown.title)}</strong><p>${tr(shown.text)}</p><div class="bp-summary-chips">${chips.map((c) => `<span>${c}</span>`).join("")}</div>`;
  }

  function totalOf(kind) {
    return skills.reduce((n, s) => n + (kind === "skills" ? s.items.length : s.tools.length), 0);
  }
}

function bagHasSelections() {
  return Object.values(bagState.selections).some((items) => items.length);
}

function bagPaintClearButton(root) {
  const clear = root.querySelector(".bp-clear");
  if (clear) clear.disabled = !bagState.build && !bagHasSelections() && bagState.tab === "all";
}

function bagPaintSelection(root) {
  root.querySelectorAll("[data-skill]").forEach((el) => {
    const branch = el.dataset.skill.split("-")[0];
    const selected = (bagState.selections[branch] || []).some((item) => item.type === "skill" && item.key === el.dataset.skill);
    el.setAttribute("aria-pressed", String(selected));
  });
  root.querySelectorAll("[data-tool]").forEach((el) => {
    const selected = (bagState.selections[el.dataset.branch] || []).some((item) => item.type === "tool" && item.id === el.dataset.tool);
    el.setAttribute("aria-pressed", String(selected));
  });
  bagPaintClearButton(root);
}

function bagPaintInspector(root) {
  const U = BAG_UI[language === "en" ? "en" : "es"];
  root.querySelectorAll(".bp-inspector").forEach((panel) => {
    const branch = Number(panel.dataset.branch);
    const box = panel.querySelector(".bp-inspector-body");
    const selections = bagState.selections[branch] || [];
    if (!box) return;
    if (!selections.length) {
      box.innerHTML = `<p class="bp-empty">${U.empty}</p>`;
      panel.style.removeProperty("--c");
      return;
    }

    const skill = skills[branch];
    panel.style.setProperty("--c", BAG_ACCENTS[branch]);
    const divider = `<div class="bp-divider" aria-hidden="true"><i></i></div>`;
    const relatedTools = skill.tools.map((tool) =>
      `<button type="button" class="bp-chip" data-pick-tool="${skillBuildToolId(tool.name)}" data-branch="${branch}">${tr(tool.name)}</button>`).join("");
    const cards = selections.map((selection) => {
      if (selection.type === "skill") {
        const k = Number(selection.key.split("-")[1]);
        const item = bagSkill(branch, k);
        const diamonds = [1, 2, 3, 4, 5].map((n) => `<i${n <= item.level ? ' class="on"' : ""}></i>`).join("");
        return `
          <article class="bp-i-card">
            <button type="button" class="bp-i-remove" data-remove-type="skill" data-remove-key="${item.key}" aria-label="${U.removeCard}: ${item.name}">×</button>
            <div class="bp-i-icon">${bagPixel(BAG_ICON_MAP[branch][k])}</div>
            <p class="bp-i-kind">${branch === 0 ? U.kindCore : U.kindSupport} · ${tr(skill.title)}</p>
            <h3 class="bp-i-title">${item.name}</h3>
            ${divider}
            <div class="bp-i-level"><span class="bp-level" aria-hidden="true">${diamonds}</span><span>${U.level} ${item.level}/5 · ${U.levels[item.level]}</span></div>
            <p class="bp-i-text">${item.desc}</p>
            ${item.example ? `<p class="bp-i-h">${U.example}</p><p class="bp-i-example">${item.example}</p>` : ""}
            <p class="bp-i-h">${U.related}</p>
            <div class="bp-chips">${relatedTools}</div>
          </article>`;
      }
      const tool = skill.tools.find((item) => skillBuildToolId(item.name) === selection.id);
      const inBuilds = SKILL_BUILDS.filter((build) => build.tools.includes(selection.id));
      return `
        <article class="bp-i-card">
          <button type="button" class="bp-i-remove" data-remove-type="tool" data-remove-key="${selection.id}" aria-label="${U.removeCard}: ${tool ? tr(tool.name) : selection.id}">×</button>
          <div class="bp-i-icon">${tool ? `<img src="${tool.image}" alt="">` : ""}</div>
          <p class="bp-i-kind">${U.kindTool} · ${tr(skill.title)}</p>
          <h3 class="bp-i-title">${tool ? tr(tool.name) : selection.id}</h3>
          ${divider}
          <p class="bp-i-text">${U.toolText(tr(skill.title))}</p>
          ${inBuilds.length ? `<p class="bp-i-h">${U.inBuilds}</p><div class="bp-chips">${inBuilds.map((build) => `<button type="button" class="bp-chip" data-pick-build="${build.id}">${build.icon} ${tr(build.title)}</button>`).join("")}</div>` : ""}
          <p class="bp-i-h">${U.related}</p>
          <div class="bp-chips">${relatedTools}</div>
        </article>`;
    }).join("");
    box.innerHTML = `<div class="bp-i-stack">${cards}</div>`;
  });
}

/* ---------- Selección, filtros y teclado ---------- */
function bagAddSelection(root, selection) {
  const branch = selection.type === "skill" ? selection.key.split("-")[0] : String(selection.branch);
  const list = bagState.selections[branch] || (bagState.selections[branch] = []);
  const exists = list.some((item) => item.type === selection.type && (item.type === "skill" ? item.key === selection.key : item.id === selection.id));
  if (!exists) list.push(selection);
}

function bagSelect(root, selection) {
  bagState.showingEquipped = false;
  const branch = selection.type === "skill" ? selection.key.split("-")[0] : String(selection.branch);
  const list = bagState.selections[branch] || (bagState.selections[branch] = []);
  const index = list.findIndex((item) => item.type === selection.type && (item.type === "skill" ? item.key === selection.key : item.id === selection.id));
  if (index >= 0) list.splice(index, 1);
  else list.push(selection);
  if (!list.length) delete bagState.selections[branch];
  bagPaintSelection(root);
  bagPaintInspector(root);
}

function bagRemoveSelection(root, panel, type, key, restoreFocus = true) {
  bagState.showingEquipped = false;
  const branch = panel.dataset.branch;
  const list = bagState.selections[branch] || [];
  const index = list.findIndex((item) => item.type === type && (type === "skill" ? item.key === key : item.id === key));
  if (index < 0) return false;
  const [selection] = list.splice(index, 1);
  if (!list.length) delete bagState.selections[branch];
  bagPaintSelection(root);
  bagPaintInspector(root);
  if (restoreFocus) {
    const trigger = selection.type === "skill"
      ? root.querySelector(`[data-skill="${selection.key}"]`)
      : [...root.querySelectorAll("[data-tool]")].find((el) => el.dataset.tool === selection.id && el.dataset.branch === branch);
    trigger?.focus();
  }
  return true;
}

function bagCloseInspector(root, panel, restoreFocus = true) {
  bagState.showingEquipped = false;
  const branch = panel?.dataset.branch;
  const list = bagState.selections[branch] || [];
  if (!list.length) return false;
  const selection = list[list.length - 1];
  delete bagState.selections[branch];
  bagPaintSelection(root);
  bagPaintInspector(root);
  if (restoreFocus) {
    const trigger = selection.type === "skill"
      ? root.querySelector(`[data-skill="${selection.key}"]`)
      : [...root.querySelectorAll("[data-tool]")].find((el) => el.dataset.tool === selection.id && el.dataset.branch === branch);
    trigger?.focus();
  }
  return true;
}

function bagClearAll(root) {
  bagState.build = "";
  bagState.hover = "";
  bagState.selections = {};
  bagState.showingEquipped = false;
  bagState.tab = "all";
  bagPaintTabs(root);
  bagPaintEquip(root);
  bagPaintSelection(root);
  bagPaintInspector(root);
  bagInitRoving(root);
}

function bagToggleEquipped(root) {
  if (bagState.showingEquipped) {
    bagClearAll(root);
    return;
  }
  bagShowEquipped(root);
}

function bagShowEquipped(root) {
  const build = SKILL_BUILDS.find((item) => item.id === bagState.build) || null;
  if (!build) return;
  bagState.selections = {};
  bagState.showingEquipped = true;
  bagState.tab = "all";
  bagPaintTabs(root);
  skills.forEach((skill, branch) => {
    skill.items.forEach((_, index) => {
      const key = `${branch}-${index}`;
      if (build.skills.includes(key)) bagAddSelection(root, { type: "skill", key });
    });
    skill.tools.forEach((tool) => {
      const id = skillBuildToolId(tool.name);
      if (build.tools.includes(id)) bagAddSelection(root, { type: "tool", id, branch: String(branch) });
    });
  });
  bagPaintSelection(root);
  bagPaintInspector(root);
}

function bagVisibleSlots(root) {
  return [...root.querySelectorAll(".bp-slot")].filter((el) => !el.closest("[hidden]"));
}

function bagInitRoving(root) {
  const slots = bagVisibleSlots(root);
  slots.forEach((el, i) => { el.tabIndex = i === 0 ? 0 : -1; });
}

function bagMoveFocus(root, current, key) {
  const slots = bagVisibleSlots(root);
  const i = slots.indexOf(current);
  if (i < 0) return;
  let next = null;
  if (key === "ArrowRight") next = slots[Math.min(slots.length - 1, i + 1)];
  else if (key === "ArrowLeft") next = slots[Math.max(0, i - 1)];
  else if (key === "Home") next = slots[0];
  else if (key === "End") next = slots[slots.length - 1];
  else {
    /* Arriba/abajo: la ranura más cercana en la fila siguiente o anterior */
    const r = current.getBoundingClientRect();
    const cx = r.left + r.width / 2;
    const dir = key === "ArrowDown" ? 1 : -1;
    let best = Infinity;
    slots.forEach((el) => {
      const b = el.getBoundingClientRect();
      const dy = (b.top - r.top) * dir;
      if (dy < r.height * 0.5) return;
      const score = dy * 4 + Math.abs(b.left + b.width / 2 - cx);
      if (score < best) { best = score; next = el; }
    });
  }
  if (!next || next === current) return;
  slots.forEach((el) => { el.tabIndex = -1; });
  next.tabIndex = 0;
  next.focus();
}

function bagBind(root) {
  const U = () => BAG_UI[language === "en" ? "en" : "es"];

  /* Pestañas: clic y flechas */
  const tabList = root.querySelector(".bp-tabs");
  tabList.addEventListener("click", (e) => {
    const tab = e.target.closest(".bp-tab");
    if (!tab || !tabList.contains(tab)) return;
    bagSetTab(root, tab.dataset.tab);
  });
  tabList.addEventListener("keydown", (e) => {
    const tabs = [...tabList.querySelectorAll(".bp-tab")].filter((tab) => !tab.disabled);
    const i = tabs.indexOf(document.activeElement);
    if (i < 0 || !["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) return;
    e.preventDefault();
    const n = e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : (i + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
    tabs[n].focus();
    tabs[n].click();
  });

  /* Los conjuntos se seleccionan por clic; puntero y foco solo los previsualizan. */
  const loadoutList = root.querySelector(".bp-loadout-list");
  loadoutList.addEventListener("click", (e) => {
    const btn = e.target.closest(".bp-loadout");
    if (!btn || !loadoutList.contains(btn)) return;
    bagState.build = bagState.build === btn.dataset.build ? "" : btn.dataset.build;
    bagState.hover = "";
    bagState.showingEquipped = false;
    bagState.tab = "all";
    bagPaintTabs(root);
    bagPaintEquip(root);
  });
  root.querySelectorAll(".bp-loadout").forEach((btn) => {
    const preview = () => { bagState.hover = btn.dataset.build; bagPaintEquip(root); };
    const unpreview = () => { bagState.hover = ""; bagPaintEquip(root); };
    btn.addEventListener("mouseenter", preview);
    btn.addEventListener("mouseleave", unpreview);
    btn.addEventListener("focus", preview);
    btn.addEventListener("blur", unpreview);
  });
  root.querySelector(".bp-clear").addEventListener("click", () => bagClearAll(root));

  /* Ranuras y herramientas: seleccionar / inspeccionar */
  root.querySelector(".bp-branches").addEventListener("click", (e) => {
    const slot = e.target.closest(".bp-slot");
    if (slot) { bagSelect(root, { type: "skill", key: slot.dataset.skill }); return; }
    const tool = e.target.closest(".bp-tool");
    if (tool) bagSelect(root, { type: "tool", id: tool.dataset.tool, branch: tool.dataset.branch });
  });
  root.querySelector(".bp-branches").addEventListener("keydown", (e) => {
    const slot = e.target.closest(".bp-slot");
    if (slot && ["ArrowRight", "ArrowLeft", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) {
      e.preventDefault();
      bagMoveFocus(root, slot, e.key);
    }
  });
  root.querySelector(".bp-branches").addEventListener("focusin", (e) => {
    const slot = e.target.closest(".bp-slot");
    if (!slot) return;
    bagVisibleSlots(root).forEach((el) => { el.tabIndex = el === slot ? 0 : -1; });
  });

  /* Acciones de las fichas independientes por categoría */
  root.querySelector(".bp-branches").addEventListener("click", (e) => {
    const showEquipped = e.target.closest("[data-show-equipped]");
    if (showEquipped) { bagShowEquipped(root); return; }
    const panel = e.target.closest(".bp-inspector");
    if (!panel) return;
    const remove = e.target.closest("[data-remove-type]");
    if (remove) { bagRemoveSelection(root, panel, remove.dataset.removeType, remove.dataset.removeKey); return; }
    const tool = e.target.closest("[data-pick-tool]");
    if (tool) { bagSelect(root, { type: "tool", id: tool.dataset.pickTool, branch: tool.dataset.branch }); return; }
    const build = e.target.closest("[data-pick-build]");
    if (build) {
      bagState.build = build.dataset.pickBuild;
      bagState.showingEquipped = false;
      bagState.tab = "all";
      bagPaintTabs(root);
      bagPaintEquip(root);
      return;
    }
    if (e.target.closest(".bp-inspector-close")) bagCloseInspector(root, panel);
  });

  /* Escape limpia la ficha enfocada sin cerrar las demás */
  if (!bagState.bound) {
    bagState.bound = true;
    document.addEventListener("keydown", (e) => {
      if (typeof modalBackdrop !== "undefined" && modalBackdrop && !modalBackdrop.hidden) return;
      const live = $("#skills-list");
      const root = live?.querySelector(".bp");
      if (!root || !root.contains(e.target)) return;
      if (e.key.toLowerCase() === "e" && !e.altKey && !e.ctrlKey && !e.metaKey && !e.repeat) {
        const editing = e.target.closest("input, textarea, select, [contenteditable]:not([contenteditable='false'])");
        if (editing) return;
        e.preventDefault();
        e.stopPropagation();
        bagToggleEquipped(root);
        return;
      }
      if (e.key !== "Escape") return;
      const branch = document.activeElement?.closest(".bp-branch");
      const panel = branch?.querySelector(".bp-inspector");
      if (panel && bagCloseInspector(live, panel)) e.stopPropagation();
    });
  }
}

// Masonry responsive para mantener las tarjetas pegadas sin huecos entre filas.
let projectMasonryObserver = null;
let projectMasonryFrame = 0;

function layoutProjectMasonry() {
  const list = $("#projects-list");
  if (!list) return;

  /* casilleros vacíos para completar la última fila de la estantería */
  list.querySelectorAll(".gbc-empty").forEach((e) => e.remove());
  const shelfCols = window.matchMedia("(min-width: 801px)").matches ? 3 : 1;
  const shelfCount = list.querySelectorAll(".game-box-card").length;
  for (let i = 0; shelfCount && i < (shelfCols - (shelfCount % shelfCols)) % shelfCols; i++) {
    const slot = document.createElement("div");
    slot.className = "gbc-empty"; slot.setAttribute("aria-hidden", "true");
    slot.dataset.label = language === "en" ? "COMING SOON" : "PRÓXIMAMENTE";
    slot.innerHTML = '<span class="gbc-plank"></span>';
    list.appendChild(slot);
  }
  const cards = [...list.querySelectorAll(".game-box-card")];
  const listStyles = getComputedStyle(list);
  const useMasonry = window.matchMedia("(min-width: 801px)").matches && listStyles.display === "grid";

  cards.forEach((card) => card.style.removeProperty("grid-row-end"));
  if (!useMasonry) return;

  const rowHeight = Number.parseFloat(listStyles.gridAutoRows) || 1;
  const spans = cards.map((card) => {
    const marginBottom = Number.parseFloat(getComputedStyle(card).marginBottom) || 0;
    return Math.max(
      1,
      Math.ceil((card.getBoundingClientRect().height + marginBottom) / rowHeight),
    );
  });

  cards.forEach((card, index) => {
    card.style.gridRowEnd = `span ${spans[index]}`;
  });
}

function scheduleProjectMasonry() {
  if (projectMasonryFrame) cancelAnimationFrame(projectMasonryFrame);
  projectMasonryFrame = requestAnimationFrame(() => {
    projectMasonryFrame = 0;
    layoutProjectMasonry();
  });
}

window.addEventListener("resize", scheduleProjectMasonry, { passive: true });

// 21. RENDER — PROYECTOS: cartuchos retro que se insertan en una mini consola.
function renderProjects() {
  const target = $("#projects-list");
  if (!target) return;
  target.classList.remove("projects-list");
  target.classList.add("crt-shelf");

  const L = (es, en) => (language === "en" ? en : es);
  const esc = (value) =>
    String(value ?? "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const isPlaceholder = (value) =>
    /^(añadir|add |explica |explain |presenta |introduce |contenido por completar|content to complete)/i.test(
      (value || "").trim(),
    );
  const isTouch = window.matchMedia("(hover: none)").matches;
  const hint = `<p class="crt-hint">${
    isTouch
      ? L("Desliza: el cartucho que queda en el centro se inserta solo.", "Scroll: the cartridge in the middle slots in by itself.")
      : L("Pasa el cursor por un cartucho para insertarlo en la consola.", "Hover a cartridge to slot it into the console.")
  }</p>`;

  const visibleProjects = projects.filter((project) => project.published !== false);

  const cartridges = visibleProjects
    .map((project) => {
      const title = projectText(project.title);
      const type = projectText(project.type);
      const cardImage = project.cardImage || project.image;
      const requestedPreview = project.cardVideo || project.video;
      const isVideo = (value) => /\.(mp4|webm|ogg|mov)(?:[?#]|$)/i.test(value || "");
      const isGif = (value) => /\.gif(?:[?#]|$)/i.test(value || "");
      const videoPreview = isVideo(requestedPreview) ? requestedPreview : isVideo(project.video) ? project.video : "";
      const gifPreview = isGif(requestedPreview) ? requestedPreview : isGif(cardImage) ? cardImage : "";
      const media = gifPreview
        ? `<img class="crt-media" src="${gifPreview}" alt="" decoding="async">`
        : videoPreview
          ? `<video class="crt-media" src="${videoPreview}" ${cardImage ? `poster="${cardImage}"` : ""} muted loop autoplay playsinline aria-hidden="true"></video>`
          : cardImage
            ? `<img class="crt-media" src="${cardImage}" alt="" decoding="async">`
            : "";

      const statusText = projectText(project.status);
      const roleText = projectText(project.role);
      const role = roleText && !isPlaceholder(roleText)
        ? `<p class="crt-s-role">${tr("Mi rol")}: ${roleText}</p>`
        : "";
      const descriptionText = projectText(project.description);
      const description = descriptionText && !isPlaceholder(descriptionText)
        ? `<p class="crt-s-desc">${descriptionText}</p>`
        : "";
      const genreDetail = (project.summary?.details || []).find((detail) =>
        /^(género|genre)$/i.test(projectText(detail.label)),
      );
      const facts = [
        ["Estado", statusText],
        ["Año", projectText(project.date)],
        ["Herramientas", projectText(project.tools)],
        ["Género", projectText(genreDetail?.value)],
        ["Equipo", projectText(project.team?.name)],
      ]
        .filter(([, value]) => value && !isPlaceholder(value))
        .slice(0, 3)
        .map(([label, value]) => `<li><i>${tr(label)}</i><b>${value}</b></li>`)
        .join("");

      const mark = title
        .split(/[\s-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((word) => word.charAt(0))
        .join("")
        .toUpperCase();
      const seal = project.featured
        ? `<span class="crt-seal" title="${esc(tr("Caso destacado"))}" aria-hidden="true">★</span>`
        : "";

      return `
        <a class="crt-unit case-${project.caseStyle || "generic"}${project.featured ? " is-featured" : ""}" style="${projectThemeStyle(project)}" href="project.html?project=${encodeURIComponent(project.slug.trim())}" aria-label="${esc(tr("Ver proyecto"))}: ${esc(title)}">
          <span class="crt-cart-wrap" aria-hidden="true">
            <span class="crt-cart">
              <span class="crt-shell">
                <span class="crt-grip"></span>
                <span class="crt-label">
                  <span class="crt-label-name">${title}</span>
                  <span class="crt-label-art">
                    <span class="crt-label-fallback"><b>${mark}</b></span>
                    ${media}
                  </span>
                </span>
                <span class="crt-pins"></span>
              </span>
              ${seal}
            </span>
          </span>
          <span class="crt-console">
            <span class="crt-slot" aria-hidden="true"></span>
            <span class="crt-bezel">
              <span class="crt-bezel-top" aria-hidden="true"><i class="crt-led"></i><em>${L("Batería", "Battery")}</em><em class="crt-bezel-type">${type}</em></span>
              <span class="crt-screen">
                <span class="crt-screen-idle" aria-hidden="true">${L("INSERTA", "INSERT")}<br>${L("CARTUCHO", "CARTRIDGE")}<br>▾</span>
                <span class="crt-screen-on">
                  <span class="crt-s-type">${type}</span>
                  <strong class="crt-s-title">${title}</strong>
                  ${role}
                  ${facts ? `<ul class="crt-s-facts">${facts}</ul>` : ""}
                  ${description}
                </span>
              </span>
            </span>
            <span class="crt-controls" aria-hidden="true">
              <i class="crt-dpad"></i>
              <b class="crt-start">START</b>
              <i class="crt-ab"><u></u><u></u></i>
            </span>
          </span>
        </a>`;
    })
    .join("");

  target.innerHTML = hint + cartridges;

  /* si una portada no carga, se queda la inicial del proyecto en la etiqueta */
  target.querySelectorAll(".crt-media").forEach((media) => {
    const drop = () => media.remove();
    media.addEventListener("error", drop, { once: true });
    if (media instanceof HTMLImageElement && media.complete && !media.naturalWidth) drop();
  });

  /* el cartucho se adapta a la proporción real de la imagen para que encaje perfecto */
  target.querySelectorAll(".crt-unit").forEach((unit) => {
    const media = unit.querySelector(".crt-media");
    if (!media) return;
    const fit = () => {
      const w = media.naturalWidth || media.videoWidth;
      const h = media.naturalHeight || media.videoHeight;
      if (!w || !h) return;
      const ratio = Math.min(2.2, Math.max(0.7, w / h));
      unit.style.setProperty("--art-ar", ratio.toFixed(4));
    };
    if (media instanceof HTMLVideoElement) media.addEventListener("loadedmetadata", fit, { once: true });
    else media.addEventListener("load", fit, { once: true });
    fit();
  });

  /* distancia de bajada = hueco real hasta la consola + 42 % de la altura del cartucho (lo que se mete) */
  const setDrop = (unit) => {
    const wrap = unit.querySelector(".crt-cart-wrap");
    const cart = unit.querySelector(".crt-cart");
    const consoleEl = unit.querySelector(".crt-console");
    if (!wrap || !cart || !consoleEl) return;
    const gap = Math.max(0, consoleEl.offsetTop - (wrap.offsetTop + wrap.offsetHeight));
    unit.style.setProperty("--drop", `${Math.round(gap + cart.offsetHeight * 0.42)}px`);
  };
  const dropObserver = "ResizeObserver" in window ? new ResizeObserver((entries) => entries.forEach((e) => setDrop(e.target))) : null;
  target.querySelectorAll(".crt-unit").forEach((unit) => {
    setDrop(unit);
    if (dropObserver) dropObserver.observe(unit);
  });
  window.addEventListener("load", () => target.querySelectorAll(".crt-unit").forEach(setDrop));
}

// 22. NAVEGACIÓN: anclas, sección activa, menú móvil y progreso.
function setupNavigation() {
  const navLinks = [...document.querySelectorAll('.main-nav a[href^="#"]')];
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);
  const setActiveSection = (id) => {
    navLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", isActive);
      if (isActive) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  if ("IntersectionObserver" in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActiveSection(visible.target.id);
      },
      {
        rootMargin: "-30% 0px -55% 0px",
        threshold: [0, 0.2, 0.5, 1],
      },
    );
    sections.forEach((section) => sectionObserver.observe(section));
  }
  const mainNav = $(".main-nav");
  const mobileToggle = $(".mobile-toggle");
  onAll('a[href^="#"]', "click", (event) => {
    const link = event.currentTarget;
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    if (link.closest(".main-nav")) setActiveSection(target.id);
    target.scrollIntoView({
      behavior: "auto",
      block: "start",
    });
    mainNav?.classList.remove("is-open");
    mobileToggle?.setAttribute("aria-expanded", "false");
  });
  mobileToggle?.addEventListener("click", () => {
    const nav = mainNav;
    if (!nav) return;
    const isOpen = nav.classList.toggle("is-open");
    mobileToggle.setAttribute("aria-expanded", String(isOpen));
    mobileToggle.setAttribute(
      "aria-label",
      isOpen ? tr("Cerrar navegación") : tr("Abrir navegación"),
    );
  });
  const ctaButton = document.querySelector(".main-nav .nav-cta");
  if (ctaButton) {
    ctaButton.addEventListener("mousemove", (e) => {
      const rect = ctaButton.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const x = (e.clientX - centerX) * 0.35;
      const y = (e.clientY - centerY) * 0.35;
      ctaButton.style.transition = "none";
      ctaButton.style.transform = `translate(${x}px, ${y}px) scale(1.06)`;
    });
    ctaButton.addEventListener("mouseleave", () => {
      ctaButton.style.transition =
        "transform 400ms cubic-bezier(0.175, 0.885, 0.32, 1.275)";
      ctaButton.style.transform = "translate(0px, 0px) scale(1)";
    });
  }
}

// 23. SELECTOR DE IDIOMA: actualiza y vuelve a renderizar la vista.
onAll("[data-language]", "click", (event) => {
  const button = event.currentTarget;
  language = button.dataset.language;
  document
    .querySelectorAll("[data-language]")
    .forEach((item) =>
      item.classList.toggle("is-active", item.dataset.language === language),
    );
  if (document.body.dataset.page === "project") {
    applyStaticLanguage();
    renderProjectPage();
  } else {
    renderProjects();
    renderSkills();
    renderDocuments();
    applyStaticLanguage();
    setupScrollAnimations();
      }
});

// 24. MINIJUEGO FÍSICO: pausa, arcade, colisiones y puntuación.
function setupFloatingPhysics() {
  const container = document.getElementById("floating-physics-container");
  if (!container) return;
  const items = container.querySelectorAll(".physics-item:not(.star-bonus-item)");
  const starEl = container.querySelector(".star-bonus-item");
  if (!items.length || !starEl) return;

  let starInnerEl = starEl.querySelector(".star-inner");
  if (!starInnerEl) {
    starInnerEl = document.createElement("div");
    starInnerEl.className = "star-inner";
    starInnerEl.innerHTML = starEl.innerHTML;
    starEl.innerHTML = "";
    starEl.appendChild(starInnerEl);
  }

  const arcadeToggleBtn = document.getElementById("arcade-toggle-btn");
  const arcadeCloseBtn = document.getElementById("arcade-close-btn");
  const freezeBtn = document.getElementById("physics-freeze-btn");
  const scoreDisplay = document.getElementById("score-display");
  const scoreCounterWrapper = document.getElementById("physics-score-counter");

  let highScoreDisplay = document.getElementById("high-score-display");
  let highScoreWrapper = document.getElementById("physics-highscore-wrapper");

  if (!highScoreDisplay && scoreCounterWrapper) {
    highScoreWrapper = document.createElement("div");
    highScoreWrapper.id = "physics-highscore-wrapper";
    highScoreWrapper.className = "physics-highscore-wrapper";
    highScoreWrapper.style.cssText = "font-size: 0.75rem; opacity: 0.9; margin-top: 3px; font-family: var(--mono); color: #e2e8f0; display: flex; align-items: center; justify-content: center; gap: 6px; pointer-events: auto;";
    highScoreWrapper.innerHTML = `${gameCopy.record[language]}: <span id="high-score-display" style="color: #ffcc00; font-weight: bold; text-shadow: 0 0 8px rgba(255, 204, 0, 0.6); cursor: pointer; pointer-events: auto;" title="${gameCopy.resetTitle[language]}">0</span>`;
    scoreCounterWrapper.appendChild(highScoreWrapper);
    highScoreDisplay = document.getElementById("high-score-display");
  }

  let highScore = parseInt(localStorage.getItem("physics_arcade_highscore")) || 0;
  if (highScoreDisplay) {
    highScoreDisplay.textContent = highScore;
  }

  if (highScoreDisplay && !highScoreDisplay.dataset.resetInitialized) {
    highScoreDisplay.dataset.resetInitialized = "true";
    highScoreDisplay.addEventListener("dblclick", () => {
      if (confirm(gameCopy.resetConfirm[language])) {
        highScore = 0;
        localStorage.removeItem("physics_arcade_highscore");
        highScoreDisplay.textContent = highScore;
        highScoreDisplay.classList.remove("is-record-glowing-loop");
      }
    });
  }

  let resetRecordBtn = document.getElementById("reset-record-btn");
  if (!resetRecordBtn && highScoreWrapper) {
    resetRecordBtn = document.createElement("button");
    resetRecordBtn.id = "reset-record-btn";
    resetRecordBtn.textContent = "🔄";
    resetRecordBtn.title = gameCopy.resetTitle[language];
    resetRecordBtn.style.cssText = "background: none; border: none; cursor: pointer; font-size: 0.7rem; padding: 0; pointer-events: auto;";
    resetRecordBtn.addEventListener("click", () => {
      if (confirm(gameCopy.resetConfirm[language])) {
        highScore = 0;
        localStorage.removeItem("physics_arcade_highscore");
        if (highScoreDisplay) {
          highScoreDisplay.textContent = highScore;
          highScoreDisplay.classList.remove("is-record-glowing-loop");
        }
      }
    });
    highScoreWrapper.appendChild(resetRecordBtn);
  }

  let multiplierBadge = document.getElementById("physics-multiplier-badge");
  if (!multiplierBadge && scoreCounterWrapper) {
    multiplierBadge = document.createElement("div");
    multiplierBadge.id = "physics-multiplier-badge";
    multiplierBadge.className = "physics-multiplier-badge";
    multiplierBadge.textContent = language === "en" ? "x2 ACTIVE" : "x2 ACTIVO";
    scoreCounterWrapper.appendChild(multiplierBadge);
  }

  let totalScore = 0;
  let newRecordCelebrated = false;
  let comboTimer = null;
  let warningTimer = null;
  let multiplierActive = false;
  let multiplierTimer = null;
  let multiplierBlinkTimer = null;
  let lastStarHitTime = 0;
  let isFrozen = false;

  const bodies = [];
  let isArcadeActive = false;

  const unfreezePhysics = () => {
    isFrozen = false;
    if (freezeBtn) {
      freezeBtn.classList.remove("is-frozen");
      freezeBtn.textContent = gameCopy.freeze[language];
    }
    bodies.forEach((b) => {
      if (b.isStar) return;
      b.vx = (Math.random() - 0.5) * 3;
      b.vy = (Math.random() - 0.5) * 3;
      b.el.classList.remove("is-static-column");
    });
  };

  if (arcadeToggleBtn && arcadeCloseBtn) {
    const launchArcade = (e) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      isArcadeActive = true;
      container.classList.add("is-arcade-active");
      arcadeCloseBtn.hidden = false;
      arcadeToggleBtn.style.display = "none";

      document.body.style.overflow = "hidden";
      document.body.style.position = "fixed";
      document.body.style.width = "100%";
      document.body.style.height = "100%";

      if (isFrozen) { unfreezePhysics(); }
    };

    const closeArcade = (e) => {
      if (e) { e.preventDefault(); e.stopPropagation(); }
      isArcadeActive = false;
      container.classList.remove("is-arcade-active");
      arcadeCloseBtn.hidden = true;
      arcadeToggleBtn.style.display = "";

      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.width = "";
      document.body.style.height = "";
    };

    arcadeToggleBtn.addEventListener("click", launchArcade);
    arcadeToggleBtn.addEventListener("touchstart", launchArcade, { passive: false });
    arcadeCloseBtn.addEventListener("click", closeArcade);
    arcadeCloseBtn.addEventListener("touchstart", closeArcade, { passive: false });
  }

  if (freezeBtn) {
    freezeBtn.addEventListener("click", () => {
      isFrozen = !isFrozen;
      freezeBtn.classList.toggle("is-frozen", isFrozen);
      freezeBtn.textContent = isFrozen ? gameCopy.resume[language] : gameCopy.freeze[language];

      if (isFrozen) {
        if (starBody.active) deactivateStar();

        const cRect = container.getBoundingClientRect();
        const isMobile = window.innerWidth <= 800;
        const boundW = isArcadeActive && isMobile ? window.innerWidth : (cRect.width || container.offsetWidth || 800);
        const startX = boundW - 140;
        const startY = 140;
        const gapY = 120;

        let currentItemIndex = 0;
        bodies.forEach((b) => {
          if (b.isStar) return;
          b.vx = 0;
          b.vy = 0;
          b.x = startX;
          b.y = startY + (currentItemIndex * gapY);
          b.scale = 1;
          currentItemIndex++;
          b.el.classList.add("is-static-column");
        });
      } else {
        unfreezePhysics();
      }
    });
  }

  items.forEach((el) => {
    const size = el.offsetWidth || 100;
    const cRect = container.getBoundingClientRect();
    const initialWidth = window.innerWidth <= 800 ? window.innerWidth : (cRect.width || container.offsetWidth || 800);
    const initialHeight = window.innerWidth <= 800 ? window.innerHeight : (cRect.height || container.offsetHeight || 600);

    const minX = initialWidth * 0.45;
    const x = minX + Math.random() * (initialWidth - minX - size - 50);
    const y = Math.random() * (initialHeight - size - 100) + 50;

    bodies.push({
      el,
      x,
      y,
      vx: (Math.random() - 0.5) * 3.5,
      vy: (Math.random() - 0.5) * 3.5,
      radius: size / 2,
      isDragging: false,
      scale: 1,
      isStar: false
    });
  });

  const starSize = starEl.offsetWidth || 75;
  const starBody = {
    el: starEl,
    x: 0,
    y: 0,
    vx: 2,
    vy: 2,
    radius: starSize / 2,
    isDragging: false,
    scale: 1,
    isStar: true,
    active: false,
    hits: 0,
    timer: null,
    warningTimer: null
  };
  bodies.push(starBody);

  let activeBody = null;
  let mouseX = 0;
  let mouseY = 0;
  let lastMouseX = 0;
  let lastMouseY = 0;
  let mouseVx = 0;
  let mouseVy = 0;
  let totalReboundsCount = 0;

  const spawnPopupText = (text, x, y, color = "#b8d96b") => {
    const popup = document.createElement("div");
    popup.className = "physics-popup-text";
    popup.textContent = text;
    popup.style.left = `${x}px`;
    popup.style.top = `${y}px`;
    popup.style.color = color;
    container.appendChild(popup);
    setTimeout(() => popup.remove(), 700);
  };

  const triggerScreenShake = (intensity = 1) => {
    if (!multiplierActive) return;

    const shakeX = Math.min(10, Math.max(3, intensity * 2.5));
    const shakeY = Math.min(8, Math.max(2, intensity * 2));

    container.style.setProperty("--shake-x", `${shakeX}px`);
    container.style.setProperty("--shake-y", `${shakeY}px`);

    container.classList.remove("is-shaking");
    void container.offsetWidth;
    container.classList.add("is-shaking");

    setTimeout(() => container.classList.remove("is-shaking"), 180);
  };

  const spawnFairyDust = (centerX, centerY) => {
    for (let i = 0; i < 12; i++) {
      const dust = document.createElement("div");
      dust.className = "fairy-dust-particle";
      dust.style.left = `${centerX}px`;
      dust.style.top = `${centerY}px`;

      const angle = Math.random() * Math.PI * 2;
      const distance = 25 + Math.random() * 55;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;

      dust.style.setProperty("--tx", `${tx}px`);
      dust.style.setProperty("--ty", `${ty}px`);
      dust.style.animationDelay = `${Math.random() * 0.05}s`;

      container.appendChild(dust);
      setTimeout(() => dust.remove(), 650);
    }
  };

  const showCenterRecordBanner = (scoreValue) => {
    const banner = document.createElement("div");
    banner.className = "physics-center-banner";
    banner.innerHTML = `<h2>NEW RECORD!</h2><p>${gameCopy.score[language].replace("Bounce points", "Score").replace("Puntos de Rebote", "Puntuación")}: ${scoreValue}</p>`;
    container.appendChild(banner);
    setTimeout(() => banner.remove(), 1600);
  };

  const triggerStarExplosion = (centerX, centerY) => {
    for (let i = 0; i < 16; i++) {
      const particle = document.createElement("div");
      particle.className = "star-explosion-particle";
      particle.style.left = `${centerX}px`;
      particle.style.top = `${centerY}px`;

      const angle = (Math.PI * 2 / 16) * i;
      const distance = 80 + Math.random() * 70;
      const tx = Math.cos(angle) * distance;
      const ty = Math.sin(angle) * distance;

      particle.style.setProperty("--tx", `${tx}px`);
      particle.style.setProperty("--ty", `${ty}px`);

      container.appendChild(particle);
      setTimeout(() => particle.remove(), 600);
    }
  };

  const resetCombo = () => {
    totalScore = 0;
    newRecordCelebrated = false;
    if (scoreDisplay) scoreDisplay.textContent = totalScore;

    if (highScoreDisplay) {
      highScoreDisplay.classList.remove("is-record-glowing-loop");
    }

    container.classList.remove("is-urgent-warning");
    if (scoreCounterWrapper) {
      scoreCounterWrapper.classList.remove("is-urgent");
      scoreCounterWrapper.style.opacity = "0.4";
      setTimeout(() => { if (scoreCounterWrapper) scoreCounterWrapper.style.opacity = "1"; }, 300);
    }
  };

  const addScore = (points, x, y, color) => {
    const finalPoints = multiplierActive ? points * 2 : points;
    totalScore += finalPoints;
    totalReboundsCount++;
    if (scoreDisplay) scoreDisplay.textContent = totalScore;

    if (totalScore > highScore) {
      highScore = totalScore;
      localStorage.setItem("physics_arcade_highscore", highScore);
      if (highScoreDisplay) {
        highScoreDisplay.textContent = highScore;
        highScoreDisplay.classList.add("is-record-glowing-loop");
      }

      if (!newRecordCelebrated) {
        newRecordCelebrated = true;
        showCenterRecordBanner(highScore);
      }
    }

    if (scoreCounterWrapper) {
      scoreCounterWrapper.classList.remove("is-urgent");
      container.classList.remove("is-urgent-warning");
      scoreCounterWrapper.classList.add("is-bump");
      setTimeout(() => scoreCounterWrapper.classList.remove("is-bump"), 150);
    }

    spawnPopupText(multiplierActive ? `+${finalPoints} (x2)` : `+${finalPoints}`, x, y, color);

    if (comboTimer) clearTimeout(comboTimer);
    if (warningTimer) clearTimeout(warningTimer);

    warningTimer = setTimeout(() => {
      if (scoreCounterWrapper && totalScore > 0) {
        scoreCounterWrapper.classList.add("is-urgent");
        container.classList.add("is-urgent-warning");
      }
    }, 1500);

    comboTimer = setTimeout(resetCombo, 3000);

    if (!starBody.active && totalReboundsCount > 4 && Math.random() < 0.15) {
      activateStar();
    }
  };

  const activateMultiplierX2 = () => {
    multiplierActive = true;
    container.classList.add("is-multiplier-active");
    container.classList.remove("is-multiplier-ending");

    if (multiplierBadge) {
      multiplierBadge.classList.add("is-active");
      multiplierBadge.classList.remove("is-blinking");
    }

    if (multiplierTimer) clearTimeout(multiplierTimer);
    if (multiplierBlinkTimer) clearTimeout(multiplierBlinkTimer);

    multiplierBlinkTimer = setTimeout(() => {
      if (multiplierActive) {
        container.classList.add("is-multiplier-ending");
        if (multiplierBadge) multiplierBadge.classList.add("is-blinking");
      }
    }, 4500);

    multiplierTimer = setTimeout(() => {
      multiplierActive = false;
      container.classList.remove("is-multiplier-active", "is-multiplier-ending");
      if (multiplierBadge) {
        multiplierBadge.classList.remove("is-active", "is-blinking");
      }
    }, 6500);
  };

  const activateStar = () => {
    starBody.active = true;
    starBody.hits = 0;
    starBody.scale = 1;
    starEl.classList.remove("hit-level-1", "hit-level-2", "hit-level-3", "hit-level-4");
    if (starInnerEl) starInnerEl.style.transform = `scale(1)`;
    lastStarHitTime = 0;

    const cRect = container.getBoundingClientRect();
    const isMobile = window.innerWidth <= 800;
    const boundW = isMobile ? window.innerWidth : (cRect.width || container.offsetWidth || 800);
    const boundH = isMobile ? window.innerHeight : (cRect.height || container.offsetHeight || 600);

    starBody.x = (boundW * 0.45) + Math.random() * (boundW * 0.5 - starSize);
    starBody.y = Math.random() * (boundH - starSize - 100) + 50;
    starBody.vx = (Math.random() - 0.5) * 4.5;
    starBody.vy = (Math.random() - 0.5) * 4.5;
    starEl.style.display = "block";
    starEl.classList.add("star-spawning");
    starEl.classList.remove("is-disappearing");

    if (starBody.timer) clearTimeout(starBody.timer);
    if (starBody.warningTimer) clearTimeout(starBody.warningTimer);

    starBody.warningTimer = setTimeout(() => {
      if (starBody.active) {
        starEl.classList.add("is-disappearing");
      }
    }, 8500);

    starBody.timer = setTimeout(() => { deactivateStar(); }, 12000);
  };

  const deactivateStar = () => {
    starBody.active = false;
    starEl.style.display = "none";
    starEl.classList.remove("is-disappearing", "hit-level-1", "hit-level-2", "hit-level-3", "hit-level-4");
    if (starBody.timer) clearTimeout(starBody.timer);
    if (starBody.warningTimer) clearTimeout(starBody.warningTimer);
  };

  bodies.forEach((body) => {
    const onStart = (clientX, clientY) => {
      if (isFrozen) return;
      const isMobile = window.innerWidth <= 800;
      if (isMobile && !isArcadeActive) return;

      body.isDragging = true;
      activeBody = body;
      body.el.classList.add("is-dragging");
      const cRect = container.getBoundingClientRect();
      mouseX = isArcadeActive && isMobile ? clientX : clientX - cRect.left;
      mouseY = isArcadeActive && isMobile ? clientY : clientY - cRect.top;
      lastMouseX = mouseX;
      lastMouseY = mouseY;
    };

    body.el.addEventListener("mousedown", (e) => {
      e.preventDefault();
      onStart(e.clientX, e.clientY);
    });
    body.el.addEventListener("touchstart", (e) => {
      if (e.touches.length > 0) onStart(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
  });

  const onMove = (clientX, clientY) => {
    if (!activeBody || isFrozen) return;
    const isMobile = window.innerWidth <= 800;
    const cRect = container.getBoundingClientRect();
    const newX = isArcadeActive && isMobile ? clientX : clientX - cRect.left;
    const newY = isArcadeActive && isMobile ? clientY : clientY - cRect.top;

    mouseVx = newX - lastMouseX;
    mouseVy = newY - lastMouseY;
    lastMouseX = newX;
    lastMouseY = newY;
    mouseX = newX;
    mouseY = newY;
  };

  window.addEventListener("mousemove", (e) => onMove(e.clientX, e.clientY));
  window.addEventListener("touchmove", (e) => {
    if (e.touches.length > 0) onMove(e.touches[0].clientX, e.touches[0].clientY);
  }, { passive: true });

  const onEnd = () => {
    if (activeBody) {
      activeBody.isDragging = false;
      activeBody.vx = mouseVx * 0.8;
      activeBody.vy = mouseVy * 0.8;
      activeBody.el.classList.remove("is-dragging");
      activeBody = null;
    }
  };

  window.addEventListener("mouseup", onEnd);
  window.addEventListener("touchend", onEnd);

  const updatePhysics = () => {
    const isMobile = window.innerWidth <= 800;
    if (isMobile && !isArcadeActive) {
      requestAnimationFrame(updatePhysics);
      return;
    }

    if (isFrozen) {
      bodies.forEach((b) => {
        if (!b.isStar) {
          b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0px) scale(1)`;
        } else {
          b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0px)`;
        }
      });
      requestAnimationFrame(updatePhysics);
      return;
    }

    const cRect = container.getBoundingClientRect();
    const width = isArcadeActive && isMobile ? window.innerWidth : (cRect.width || container.offsetWidth || 800);
    const height = isArcadeActive && isMobile ? window.innerHeight : (cRect.height || container.offsetHeight || 600);

    let obstacleBoxes = [];
    if (!isMobile || !isArcadeActive) {
      const copyElements = document.querySelectorAll(
        ".hero-copy h1, .hero-copy .hero-lede, .hero-copy .eyebrow, .hero-copy .button",
      );
      if (copyElements.length > 0) {
        let minLeft = Infinity, minTop = Infinity, maxRight = -Infinity, maxBottom = -Infinity;
        copyElements.forEach(el => {
          const eRect = el.getBoundingClientRect();
          minLeft = Math.min(minLeft, eRect.left - cRect.left - 10);
          minTop = Math.min(minTop, eRect.top - cRect.top - 10);
          maxRight = Math.max(maxRight, eRect.right - cRect.left + 10);
          maxBottom = Math.max(maxBottom, eRect.bottom - cRect.top + 10);
        });
        obstacleBoxes.push({ left: minLeft, right: maxRight, top: minTop, bottom: maxBottom });
      }
    }

    for (let i = 0; i < bodies.length; i++) {
      let b = bodies[i];
      if (b.isStar && !b.active) continue;

      let diameter = b.radius * 2;

      if (!b.isStar) {
        b.scale += (1 - b.scale) * 0.1;
      }

      if (b === activeBody) {
        const targetX = mouseX - b.radius;
        const targetY = mouseY - b.radius;
        b.vx = (targetX - b.x) * 0.3;
        b.vy = (targetY - b.y) * 0.3;
        b.x += b.vx;
        b.y += b.vy;
      } else {
        b.x += b.vx;
        b.y += b.vy;
        b.vx *= 0.99;
        b.vy *= 0.99;
        b.vx += (Math.random() - 0.5) * 0.05;
        b.vy += (Math.random() - 0.5) * 0.05;

        let hitWall = false;
        if (b.x < 0) { b.x = 0; b.vx *= -0.8; hitWall = true; }
        if (b.x > width - diameter) { b.x = width - diameter; b.vx *= -0.8; hitWall = true; }
        if (b.y < 0) { b.y = 0; b.vy *= -0.8; hitWall = true; }
        if (b.y > height - diameter) { b.y = height - diameter; b.vy *= -0.8; hitWall = true; }

        if (hitWall && (Math.abs(b.vx) > 1.5 || Math.abs(b.vy) > 1.5) && !b.isStar) {
          const impactSpeed = Math.hypot(b.vx, b.vy);
          if (impactSpeed > 2.8) {
            triggerScreenShake(impactSpeed * 0.6);
          }
          if (b !== activeBody) { addScore(10, b.x + b.radius, b.y, "#ff6b4a"); }
          b.scale = 1.15;
          b.el.classList.add("is-impacted");
          setTimeout(() => b.el.classList.remove("is-impacted"), 150);
        }
      }

      obstacleBoxes.forEach(box => {
        let bCenterX = b.x + b.radius;
        let bCenterY = b.y + b.radius;

        if (bCenterX > box.left && bCenterX < box.right && bCenterY > box.top && bCenterY < box.bottom) {
          let dLeft = Math.abs(bCenterX - box.left);
          let dRight = Math.abs(box.right - bCenterX);
          let dTop = Math.abs(bCenterY - box.top);
          let dBottom = Math.abs(box.bottom - bCenterY);
          let minD = Math.min(dLeft, dRight, dTop, dBottom);

          if (minD === dLeft) { b.x = box.left - diameter; b.vx *= -0.8; }
          else if (minD === dRight) { b.x = box.right; b.vx *= -0.8; }
          else if (minD === dTop) { b.y = box.top - diameter; b.vy *= -0.8; }
          else if (minD === dBottom) { b.y = box.bottom; b.vy *= -0.8; }

          if (!b.isStar && b !== activeBody) {
            const impactSpeed = Math.hypot(b.vx, b.vy);
            if (impactSpeed > 2.8) {
              triggerScreenShake(impactSpeed * 0.6);
            }
            addScore(15, bCenterX, bCenterY, "#ff6b4a");
            b.scale = 1.2;
            b.el.classList.add("is-impacted");
            setTimeout(() => b.el.classList.remove("is-impacted"), 150);
          }
        }
      });

      for (let j = i + 1; j < bodies.length; j++) {
        let b2 = bodies[j];
        if (b2.isStar && !b2.active) continue;

        let dx = (b2.x + b2.radius) - (b.x + b.radius);
        let dy = (b2.y + b2.radius) - (b.y + b.radius);
        let dist = Math.sqrt(dx * dx + dy * dy);
        let minDist = b.radius + b2.radius;

        if (dist < minDist) {
          let overlap = minDist - dist;
          let nx = dx / (dist || 1);
          let ny = dy / (dist || 1);

          if (b !== activeBody && b2 !== activeBody) {
            b.x -= nx * overlap * 0.5;
            b.y -= ny * overlap * 0.5;
            b2.x += nx * overlap * 0.5;
            b2.y += ny * overlap * 0.5;
          } else if (b === activeBody) {
            b2.x += nx * overlap;
            b2.y += ny * overlap;
          } else {
            b.x -= nx * overlap;
            b.y -= ny * overlap;
          }

          let kx = b.vx - b2.vx;
          let ky = b.vy - b2.vy;
          let p = (2 * (nx * kx + ny * ky)) / 2;

          let impactSpeed = Math.abs(p);
          if (impactSpeed > 0.8) {
            let midX = (b.x + b2.x) / 2 + b.radius;
            let midY = (b.y + b2.y) / 2 + b.radius;

            if (b.isStar || b2.isStar) {
              let starObj = b.isStar ? b : b2;

              const now = Date.now();
              if (!starObj.isDragging && now - lastStarHitTime > 350) {
                lastStarHitTime = now;
                starObj.hits++;

                starObj.scale = 1 + (starObj.hits * 0.4);

                if (starObj.hits > 0 && starObj.hits < 5) {
                  starEl.classList.add(`hit-level-${starObj.hits}`);
                }

                spawnFairyDust(midX, midY);

                starEl.classList.add("star-hit-glow");
                setTimeout(() => starEl.classList.remove("star-hit-glow"), 180);

                addScore(50, midX, midY, "#ffcc00");
                spawnPopupText(`${language === "en" ? "STAR HIT" : "¡HIT ESTRELLA!"} (${starObj.hits}/5)`, midX, midY, "#ffcc00");

                if (starObj.hits >= 5) {
                  triggerStarExplosion(starObj.x + starObj.radius, starObj.y + starObj.radius);
                  activateMultiplierX2();
                  spawnPopupText(language === "en" ? "STAR BURST x2!" : "¡EXPLOSIÓN ESTELAR x2!", midX, midY - 20, "#ffcc00");
                  deactivateStar();
                }
              }
            } else if (b !== activeBody && b2 !== activeBody) {
              if (impactSpeed > 2.2) {
                triggerScreenShake(impactSpeed);
              }
              let pointsEarned = Math.round(impactSpeed * 25) + 25;
              addScore(pointsEarned, midX, midY, "#b8d96b");
              b.scale = 1.25;
              b2.scale = 1.25;
              b.el.classList.add("is-impacted");
              b2.el.classList.add("is-impacted");
              setTimeout(() => {
                b.el.classList.remove("is-impacted");
                b2.el.classList.remove("is-impacted");
              }, 150);
            }
          }

          if (b !== activeBody) { b.vx -= p * nx * 0.8; b.vy -= p * ny * 0.8; }
          if (b2 !== activeBody) { b2.vx += p * nx * 0.8; b2.vy += p * ny * 0.8; }
        }
      }

      if (b.isStar) {
        b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0px)`;
        if (starInnerEl) {
          starInnerEl.style.transform = `scale(${b.scale})`;
        }
      } else {
        b.el.style.transform = `translate3d(${b.x}px, ${b.y}px, 0px) scale(${b.scale})`;
      }
    }

    requestAnimationFrame(updatePhysics);
  };

  requestAnimationFrame(updatePhysics);
}

// 25. MONEDAS, TROFEOS Y CONFETI: HUD, desbloqueos y efectos de celebración.

/* Mantiene el HUD de monedas/trofeos, el retrato interactivo, el código Konami
   y el trofeo por superar el récord tres veces. */
(() => {
  "use strict";
  if (document.body.dataset.page === "project") return;

  const L = () => (typeof language !== "undefined" ? language : "es");
  const t = (es, en) => (L() === "en" ? en : es);
  const q = (s, r = document) => r.querySelector(s);
  const rnd = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;

  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem("pmm:" + k);
        return v === null ? d : JSON.parse(v);
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem("pmm:" + k, JSON.stringify(v));
      } catch {
        /* sin almacenamiento */
      }
    },
  };

  /* El progreso visual de la partida vive solo durante la visita actual.
     Si la página se recarga, las banderas vuelven a estar sin plantar; al
     navegar a una ficha y regresar, se conservan en el mismo contexto. */
  const sessionStore = {
    get(k, d) {
      try {
        const v = sessionStorage.getItem("pmm:session:" + k);
        return v === null ? d : JSON.parse(v);
      } catch {
        return d;
      }
    },
    set(k, v) {
      try {
        sessionStorage.setItem("pmm:session:" + k, JSON.stringify(v));
      } catch {
        /* sin almacenamiento de sesión */
      }
    },
    remove(k) {
      try {
        sessionStorage.removeItem("pmm:session:" + k);
      } catch {
        /* sin almacenamiento de sesión */
      }
    },
  };

  try {
    const navigation = performance.getEntriesByType?.("navigation")[0];
    if (navigation?.type === "reload") sessionStore.remove("experience-flags");
  } catch {
    /* Si no hay Navigation Timing, no se borra el estado entre páginas. */
  }

  /* ---------- Estado global: monedas y 3 trofeos ---------- */
  const TROPHIES = {
    pet: ["Mejor amigo del retrato", "Portrait's best friend"],
    konami: ["Código secreto", "Secret code"],
    record3: ["Cazarrécords x3", "Record breaker x3"],
    map: ["Cartógrafo", "Cartographer"],
    goal: ["Meta alcanzada", "Finish line"],
    tower: ["Torre de la fama", "Tower of fame"],
  };

  let coins = store.get("coins", 0);
  let won = store.get("trophies", {});
  let recordBeats = store.get("physics_record_beats", 0);
  const hudListeners = [];
  let earnedRevealTimer = 0;
  const earnedTypes = new Set();

  // Limpia trofeos antiguos que ya no existan en TROPHIES
  const validKeys = Object.keys(TROPHIES);
  const cleanedWon = Object.fromEntries(
    Object.entries(won).filter(([k, val]) => val && validKeys.includes(k))
  );
  if (Object.keys(cleanedWon).length !== Object.keys(won).length) {
    won = cleanedWon;
    store.set("trophies", won);
  }

  const allTrophiesUnlocked = () => {
    const keys = Object.keys(TROPHIES);
    return keys.length > 0 && keys.every((k) => Boolean(won[k]));
  };

  const hud = document.createElement("aside");
  hud.className = "pmm-hud";
  hud.setAttribute("aria-label", "Progreso");
  document.body.appendChild(hud);

    /* ---------- Pistas del siguiente trofeo ---------- */
  const TROPHY_ORDER = ["record3", "pet", "map", "tower", "goal", "konami"];
  const trophyHint = () => {
    const next = TROPHY_ORDER.find((k) => !won[k]);
    if (!next) return "";
    const docsTotal = typeof documents !== "undefined" ? documents.length : 7;
    const docsSeen = typeof openedDocuments !== "undefined" ? openedDocuments.size : 0;
    const hints = {
      record3: t(
        `Portada: pulsa «Jugar con físicas» y supera tu récord haciendo chocar los recuadros (${recordBeats}/3).`,
        `Cover: tap “Play with physics” and beat your high score by bouncing the cards (${recordBeats}/3).`
      ),
      pet: t(
        `Sobre mí: toca el retrato de Pablo hasta golpearlo 10 veces (${Math.min(pokes, 10)}/10).`,
        `About me: tap Pablo's portrait 10 times (${Math.min(pokes, 10)}/10).`
      ),
      map: t(
        `Investigación: abre todos los expedientes del archivo (${docsSeen}/${docsTotal}).`,
        `Research: open every case file in the archive (${docsSeen}/${docsTotal}).`
      ),
      tower: t(
        "Reconocimientos: mueve los premios hasta copiar la figura de la torre.",
        "Recognition: move the awards until the tower copies the figure."
      ),
      goal: t(
        "Experiencia: baja por el mapa hasta la meta y recoge la moneda final.",
        "Experience: scroll the map down to the finish line and collect the final coin."
      ),
      konami: t(
        "Un código clásico de teclado: ↑ ↑ ↓ ↓ ← → ← → B A.",
        "A classic keyboard code: ↑ ↑ ↓ ↓ ← → ← → B A."
      ),
    };
    return `🏆 ${t("Siguiente trofeo", "Next trophy")} · ${TROPHIES[next][L() === "en" ? 1 : 0]}: ${hints[next]}`;
  };

  const drawHud = (bump, earned = false) => {
    queueMicrotask(() => hudListeners.forEach((fn) => fn()));
    const total = Object.keys(TROPHIES).length;
    const n = Object.keys(won).length;
    const unlockedNames =
      Object.keys(TROPHIES)
        .filter((k) => won[k])
        .map((k) => TROPHIES[k][L() === "en" ? 1 : 0])
        .join(", ") || t("Aún sin trofeos", "No trophies yet");
    const complete = allTrophiesUnlocked();

    if (earned && (bump === "c" || bump === "t")) earnedTypes.add(bump);
    const shopExpanded = q("#pmm-shop-panel")?.hidden === false;
    const shopClasses = ["pmm-chip", "pmm-shop-toggle", bump === "c" ? "is-bump" : "", earnedTypes.has("c") ? "is-earned" : ""].filter(Boolean).join(" ");
    const trophyClasses = ["pmm-chip", "pmm-trophy-btn", complete ? "is-complete" : "", bump === "t" ? "is-bump" : "", earnedTypes.has("t") ? "is-earned" : ""].filter(Boolean).join(" ");
    /* El botón existe siempre, pero el CSS solo lo muestra en móvil. */
    const trophyMarkup = `<button type="button" class="${trophyClasses}" aria-label="${
      complete
        ? t(`Trofeos: ${n} de ${total}. Pulsa para celebrar.`, `Trophies: ${n} of ${total}. Activate to celebrate.`)
        : t(`Trofeos: ${n} de ${total}. Pulsa para ver una pista.`, `Trophies: ${n} of ${total}. Activate for a hint.`)
    }" title="${unlockedNames}">🏆 ${n}/${total}</button>`;

    hud.innerHTML =
      `<button type="button" id="pmm-shop-toggle" class="${shopClasses}" title="${t("Abrir tienda", "Open shop")}" aria-label="${t("Abrir tienda. Monedas:", "Open shop. Coins:")} ${coins}" aria-controls="pmm-shop-panel" aria-expanded="${shopExpanded}"><svg class="pmm-shop-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v10h16V10M3 10l2-6h14l2 6M3 10c0 1.4 1 2.5 2.2 2.5S7.5 11.4 7.5 10c0-1.4.9-2.5 2.25-2.5S12 11.4 12 10c0 1.4.9 2.5 2.25 2.5S16.5 11.4 16.5 10c0 1.4.9 2.5 2.2-2.5S21 11.4 21 10M8 20v-5h5v5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg><span class="pmm-coins-value" aria-live="polite">${coins}</span></button>` +
      trophyMarkup +
      `<button type="button" class="pmm-secret-reset" id="pmm-secret-reset" hidden aria-label="${t("Reiniciar progreso", "Reset progress")}" title="${t("Reiniciar trofeos, monedas y cursores", "Reset trophies, coins and cursors")}">↺</button>`;

    q(".pmm-shop-toggle", hud)?.addEventListener("click", () => {
      window.dispatchEvent(new Event("pmm:open-shop"));
    });
    const trophyButton = q(".pmm-trophy-btn", hud);
    const secretReset = q("#pmm-secret-reset", hud);
    trophyButton?.addEventListener("click", () => {
      if (allTrophiesUnlocked()) {
        confetti(45); /* confeti solo con los 6 trofeos */
        toast(t("🎉 ¡Todos los trofeos desbloqueados!", "🎉 All trophies unlocked!"));
      } else {
        toast(trophyHint());
      }
    });
    trophyButton?.addEventListener("dblclick", () => {
      if (!secretReset) return;
      secretReset.hidden = !secretReset.hidden;
      toast(secretReset.hidden
        ? t("Reinicio secreto oculto.", "Secret reset hidden.")
        : t("Reinicio secreto desbloqueado.", "Secret reset unlocked."));
      if (!secretReset.hidden) secretReset.focus();
    });
    secretReset?.addEventListener("click", () => {
      const ok = window.confirm(t(
        "¿Reiniciar trofeos, monedas y cursores comprados? Esta acción no se puede deshacer.",
        "Reset trophies, coins and purchased cursors? This cannot be undone."
      ));
      if (!ok) return;
      ["coins", "trophies", "claimed", "cur_owned", "cur_eq", "pokes", "physics_record_beats", "physics_tracked_best", "played"].forEach((key) => {
        try { localStorage.removeItem("pmm:" + key); } catch { /* almacenamiento bloqueado */ }
      });
      try { sessionStorage.removeItem("pmm:session:experience-flags"); } catch { /* almacenamiento bloqueado */ }
      coins = 0;
      won = {};
      Object.keys(claimed).forEach((key) => delete claimed[key]);
      recordBeats = 0;
      pokes = 0;
      trackedBest = null;
      beatInCurrentRun = false;
      secretReset.hidden = true;
      drawHud();
      window.dispatchEvent(new Event("pmm:progress-reset"));
      toast(t("Progreso reiniciado a 0.", "Progress reset to 0."));
    });

    if (earned) {
      clearTimeout(earnedRevealTimer);
      earnedRevealTimer = window.setTimeout(() => {
        earnedTypes.clear();
        hud.querySelectorAll(".is-earned").forEach((chip) => chip.classList.remove("is-earned"));
      }, 2600);
    }
  };

  /* Monedas estilo Super Mario que saltan desde el botón de la tienda */
  const coinPop = (amount) => {
    const btn = q("#pmm-shop-toggle");
    if (!btn) return;
    const r = btn.getBoundingClientRect();
    const count = Math.min(amount, 4);
    for (let i = 0; i < count; i++) {
      const coin = document.createElement("span");
      coin.className = "pmm-coin-pop";
      coin.style.left = `${r.left + r.width / 2 + (i - (count - 1) / 2) * 16}px`;
      coin.style.top = `${r.top + 4}px`;
      coin.style.animationDelay = `${i * 90}ms`;
      coin.innerHTML = "<i></i>" + (i === 0 ? `<b>+${amount}</b>` : "");
      document.body.appendChild(coin);
      setTimeout(() => coin.remove(), 900 + i * 90);
    }
  };

  const toast = (msg) => {
    q(".pmm-toast")?.remove();
    const el = document.createElement("div");
    el.className = "pmm-toast";
    el.setAttribute("role", "status");
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 3300);
  };

    const addCoins = (n) => {
    if (n <= 0) return;
    coins += n;
    store.set("coins", coins);
    drawHud("c", true);
    coinPop(n);
  };

  const unlock = (id) => {
    if (!TROPHIES[id] || won[id]) return;
    won[id] = true;
    store.set("trophies", won);
    drawHud("t", true);
    toast(`🏆 ${t("Trofeo", "Trophy")}: ${TROPHIES[id][L() === "en" ? 1 : 0]}`);
    confetti(24);
  };

  function confetti(n = 40) {
    if (!allTrophiesUnlocked()) return;
    const bag = ["⭐", "🎉", "🪙", "✨", "🎈"];
    const reducedMotion = false /* animaciones siempre activas, aunque el sistema pida reducir movimiento */;
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "pmm-conf";
      s.textContent = bag[rnd(0, bag.length - 1)];
      s.style.left = rnd(0, 96) + "vw";
      const duration = reducedMotion ? 0.9 : rnd(16, 30) / 10;
      const delay = reducedMotion ? 0 : rnd(0, 6) / 10;
      s.style.animationDuration = `${duration}s`;
      s.style.animationDelay = `${delay}s`;
      document.body.appendChild(s);
      setTimeout(() => s.remove(), (duration + delay + 0.2) * 1000);
    }
  }

  window.pmmConfetti = confetti;

  /* ---------- Recompensas de un solo uso (persisten al recargar) ---------- */
  const claimed = store.get("claimed", {});
  const claim = (key, n, msg) => {
    if (claimed[key]) return false;
    claimed[key] = true;
    store.set("claimed", claimed);
    addCoins(n);
    if (msg) toast(msg);
    return true;
  };
  const spend = (n) => {
    if (n < 0 || coins < n) return false;
    coins -= n;
    store.set("coins", coins);
    drawHud("c");
    return true;
  };
  window.pmmGame = {
    claim,
    spend,
    addCoins,
    unlock,
    toast,
    confetti,
    store,
    t,
    L,
    has: (key) => Boolean(claimed[key]),
    getCoins: () => coins,
    onHud: (fn) => hudListeners.push(fn),
    resetProgress: () => q("#pmm-secret-reset")?.click(),
  };


  /* ---------- Trofeo por superar el récord en el juego de físicas 3 veces ---------- */
  // Guarda el primer récord detectado como base inicial si aún no existe uno propio
  let trackedBest = store.get("physics_tracked_best", null);
  let lastSeenScore = 0;
  let beatInCurrentRun = false;

  const parseScore = (el) => {
    if (!el) return null;
    const raw = (el.textContent || "").replace(/[^\d.-]/g, "");
    const num = Number(raw);
    return Number.isFinite(num) ? num : null;
  };

  const registerRecordBeat = () => {
    if (beatInCurrentRun) return;
    beatInCurrentRun = true;
    recordBeats++;
    store.set("physics_record_beats", recordBeats);
    addCoins(10);

    if (recordBeats >= 3) {
      unlock("record3");
    } else {
      toast(
        t(
          `⚡ ¡Récord superado! (${recordBeats}/3 para trofeo)`,
          `⚡ Record beaten! (${recordBeats}/3 for trophy)`
        )
      );
    }
  };

  const syncPhysicsScore = () => {
    const scoreEl = q("#score-display");
    const current = parseScore(scoreEl);
    if (current === null) return;

    // Al empezar una nueva partida (el marcador vuelve a 0 tras haber tenido puntos)
    if (current === 0 && lastSeenScore > 0) {
      beatInCurrentRun = false;
    }

    if (trackedBest === null) {
      if (current > 0) {
        trackedBest = current;
        store.set("physics_tracked_best", trackedBest);
      }
    } else if (current > trackedBest) {
      trackedBest = current;
      store.set("physics_tracked_best", trackedBest);
      registerRecordBeat();
    }

    lastSeenScore = current;
  };

  const scoreTarget = q("#score-display");
  if (scoreTarget) {
    const observer = new MutationObserver(syncPhysicsScore);
    observer.observe(scoreTarget, { childList: true, characterData: true, subtree: true });
    syncPhysicsScore();
  }

  /* ---------- Retrato interactivo ---------- */
  let pokes = store.get("pokes", 0);
  let bubbleTimer = 0;
  const lines = [
    ["¡Hadouken! Ese golpe tenía buen game feel.", "Hadouken! That hit had great game feel."],
    ["Cada golpe necesita su feedback.", "Every hit needs its feedback."],
    ["¿Y si probamos con 3 frames menos de recovery?", "What if we try 3 fewer frames of recovery?"],
    ["Un buen combo se diseña, no se improvisa.", "A good combo is designed, not improvised."],
    ["Playtest, playtest, playtest.", "Playtest, playtest, playtest."],
    ["Hitbox generosa, dificultad justa.", "Generous hitbox, fair difficulty."],
    ["Shoryuken… y a iterar.", "Shoryuken… and iterate."],
    ["Parche de balance: tu último golpe ha sido nerfeado.", "Balance patch: your last hit got nerfed."],
  ];

  document.addEventListener("click", (e) => {
    const p = e.target.closest?.(".cs-portrait");
    if (!p) return;
    pokes++;
    store.set("pokes", pokes);
    if (pokes <= 10) addCoins(1);
    if (pokes === 10) unlock("pet");
    p.classList.remove("is-poked");
    void p.offsetWidth;
    p.classList.add("is-poked");
    // La frase sale FUERA del retrato (al lado en escritorio, debajo en móvil)
    // para no tapar la animación del personaje.
    const stage = p.closest(".cs-stage") || p.parentElement;
    const col = p.closest(".cs-portrait-col") || p;
    stage.querySelector(".pmm-bubble")?.remove();
    clearTimeout(bubbleTimer);
    const b = document.createElement("span");
    b.className = "pmm-bubble pmm-bubble--out";
    b.textContent = lines[rnd(0, lines.length - 1)][L() === "en" ? 1 : 0];
    stage.appendChild(b);
    const sr = stage.getBoundingClientRect();
    const cr = col.getBoundingClientRect();
    const dossier = stage.querySelector(".cs-dossier");
    const sideBySide = dossier ? dossier.getBoundingClientRect().left >= cr.right - 4 : false;
    if (sideBySide) {
      // Junto al personaje, a la derecha del marco
      b.dataset.side = "right";
      b.style.left = `${Math.round(cr.right - sr.left + 18)}px`;
      b.style.top = `${Math.round(cr.top - sr.top + Math.min(120, cr.height * 0.18))}px`;
    } else {
      // Apilado (móvil/tablet): debajo del marco del retrato
      b.dataset.side = "below";
      const w = b.offsetWidth;
      const left = Math.max(8, Math.min(sr.width - w - 8, cr.left - sr.left + (cr.width - w) / 2));
      b.style.left = `${Math.round(left)}px`;
      b.style.top = `${Math.round(cr.bottom - sr.top + 16)}px`;
    }
    bubbleTimer = setTimeout(() => b.remove(), 2000);
  });

  /* ---------- Código Konami ---------- */
  const code = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let ki = 0;
  document.addEventListener("keydown", (e) => {
    ki = e.key === code[ki] || e.key.toLowerCase() === code[ki] ? ki + 1 : 0;
    if (ki === code.length) {
      ki = 0;
      claim("konami", 100);
      confetti(60);
      unlock("konami");
    }
  });

  /* ---------- Arranque y cambio de idioma ---------- */
  drawHud();
  document.querySelectorAll("[data-language]").forEach((b) =>
    b.addEventListener("click", () =>
      setTimeout(drawHud, 60)
    )
  );
})();

// 26. EXTRAS DE JUEGO: acento por enfoque, cartuchos, mapa con peón, banderas y tienda de punteros.

/* Usa la API window.pmmGame del bloque 29 (HUD).
   Cada recompensa se cobra una sola vez y queda guardada, así que recargar no da monedas de nuevo. */
(() => {
  "use strict";
  const G = window.pmmGame;
  if (!G) return;
  const { claim, unlock, toast, confetti, t, store } = G;
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => [...r.querySelectorAll(s)];
  const reduce = () => false /* animaciones siempre activas, aunque el sistema pida reducir movimiento */;

  /* ================= SOBRE MÍ: el enfoque tiñe la web ================= */
  function initAbout() {
    const about = q("#about");
    if (!about) return;
    const root = document.documentElement;
    const bounce = () => qa(".cs-attr", about).forEach((row, i) => {
      row.style.setProperty("--d", i * 90 + "ms");
      row.classList.remove("pmm-bounce");
      void row.offsetWidth;
      row.classList.add("pmm-bounce");
    });
    const apply = (replay) => {
      const btn = q('.cs-focus-btn[aria-checked="true"]', about);
      const accent = btn && getComputedStyle(btn).getPropertyValue("--focus-accent").trim();
      if (accent) {
        root.style.setProperty("--coral", accent);
        root.style.setProperty("--pmm-accent", accent);
      }
      if (replay) bounce();
    };
    new MutationObserver(() => apply(true)).observe(about, { attributes: true, attributeFilter: ["data-focus"] });
    const bars = q("#about-attributes");
    if (bars && "IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((e) => e.isIntersecting)) { bounce(); io.disconnect(); }
      }, { threshold: 0.4 });
      io.observe(bars);
    }
    apply(false);
  }

  /* ================= PROYECTOS: cartucho y sello "jugado" ================= */
  function initProjects() {
    const list = q("#projects-list");
    if (!list) return;
    const slugOf = (a) => new URL(a.href, location.href).searchParams.get("project") || "";
    const played = () => store.get("played", []);
    /* Proyecto ya visitado: la pantalla de la consola, en reposo, muestra una corona en 8 bits */
    const CROWN = ["#....#....#", "##..###..##", "###.###.###", "###########", "##.##.##.##", "###########"];
    const crownSvg = () => {
      let d = "";
      CROWN.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === "#") d += `M${x} ${y}h1v1h-1z`; }));
      return `<svg class="crt-crown" viewBox="0 0 11 6" shape-rendering="crispEdges" aria-hidden="true" focusable="false"><path d="${d}" fill="currentColor"/></svg>`;
    };
    const stamp = () => {
      const p = played();
      qa(".crt-unit", list).forEach((a) => {
        if (!p.includes(slugOf(a))) return;
        a.classList.add("is-played");
        const idle = q(".crt-screen-idle", a);
        if (idle && !q(".crt-crown", idle)) idle.insertAdjacentHTML("beforeend", crownSvg());
      });
    };
    new MutationObserver(stamp).observe(list, { childList: true });
    stamp();
    list.addEventListener("click", (e) => {
      const a = e.target.closest(".crt-unit");
      if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (a.classList.contains("is-inserting")) { e.preventDefault(); return; }
      const slug = slugOf(a), p = played();
      if (!p.includes(slug)) { store.set("played", [...p, slug]); claim("proj:" + slug, 2); }
      if (reduce()) return;
      e.preventDefault();
      a.classList.add("is-inserting");
      setTimeout(() => { location.href = a.href; }, 800);
    });
  }

  /* ================= CONTACTO: tienda de punteros ================= */
  const INK = "#12062e";
  const SKINS = [
    { id: "classic", price: 0, name: ["Clásico", "Classic"], hot: [0, 0], inner: `<path d="M5 3v21l6-5 4 9 4-2-4-9h8z" fill="#fff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` },
    { id: "arrow", price: 15, name: ["Flecha cartoon", "Cartoon arrow"], hot: [4, 3], inner: `<path d="M4 3v21l6-5 4 9 4-2-4-9h8z" fill="#ff6b4a" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` },
    { id: "wand", price: 30, name: ["Varita estelar", "Star wand"], hot: [22, 9], inner: `<path d="M5 28L19 14" stroke="${INK}" stroke-width="6" stroke-linecap="round"/><path d="M5 28L19 14" stroke="#c98a4b" stroke-width="2.4" stroke-linecap="round"/><path d="M22 3l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L14.8 8.3l5-.7z" fill="#ffd23f" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` },
    { id: "glove", price: 45, name: ["Manita guante", "Glove hand"], hot: [14, 3], inner: `<path d="M11 15V6a3 3 0 016 0v8l2-.6a2.8 2.8 0 013.4 2.2l.4 2.4 1-.2a2.6 2.6 0 013 2.6V23c0 4-3 6.5-7 6.5h-3c-3 0-4.6-1.6-6-4l-3-5a2.4 2.4 0 013.6-3z" fill="#fff" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` },
    { id: "sword", price: 60, name: ["Espada pixel", "Pixel sword"], hot: [6, 6], inner: `<g transform="rotate(-45 16 16)"><path d="M16 1l3.2 4v15h-6.4V5z" fill="#dfe8f2" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><rect x="8.5" y="20" width="15" height="3.4" rx="1.4" fill="#ffd23f" stroke="${INK}" stroke-width="2"/><rect x="13.5" y="23.4" width="5" height="5" fill="#a0522d" stroke="${INK}" stroke-width="2"/></g>` },
  ];
  const svg = (s, pointer) => `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32">${s.inner}${pointer ? `<circle cx="27" cy="27" r="4" fill="#b8d96b" stroke="${INK}" stroke-width="2"/>` : ""}</svg>`;
  const cursorCss = () => `@media (hover:hover){html.pmm-cursor-ready,html.pmm-cursor-ready *{cursor:none!important}}`;
  function initShop() {
    const style = document.createElement("style");
    style.id = "pmm-cursor";
    document.head.appendChild(style);
    const fxLayer = document.createElement("div");
    fxLayer.className = "pmm-cursor-fx-layer";
    fxLayer.setAttribute("aria-hidden", "true");
    const cursorLive = document.createElement("div");
    cursorLive.className = "pmm-cursor-live";
    fxLayer.appendChild(cursorLive);
    document.body.appendChild(fxLayer);

    let activeCursor = SKINS[0], lastPointer = null, lastMove = null, lastTrailAt = 0;
    let touchHoverNodes = [], touchHoverTimer = 0;
    const positionCursor = (x, y, tilt = 0, scale = 1) => {
      cursorLive.style.left = `${x - activeCursor.hot[0]}px`;
      cursorLive.style.top = `${y - activeCursor.hot[1]}px`;
      cursorLive.style.setProperty("--cursor-hot-x", `${activeCursor.hot[0]}px`);
      cursorLive.style.setProperty("--cursor-hot-y", `${activeCursor.hot[1]}px`);
      cursorLive.style.setProperty("--cursor-tilt", `${tilt.toFixed(1)}deg`);
      cursorLive.style.setProperty("--cursor-scale", scale.toFixed(3));
      cursorLive.style.opacity = "1";
      document.documentElement.classList.add("pmm-cursor-ready");
    };
    const emitParticle = (x, y, tier, burst = false) => {
      const particle = document.createElement("span");
      particle.className = "pmm-cursor-particle";
      particle.dataset.tier = String(tier);
      const angle = Math.random() * Math.PI * 2;
      const distance = burst ? 12 + Math.random() * 16 : 5 + Math.random() * 7;
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      particle.style.setProperty("--particle-x", `${Math.cos(angle) * distance}px`);
      particle.style.setProperty("--particle-y", `${Math.sin(angle) * distance}px`);
      fxLayer.appendChild(particle);
      window.setTimeout(() => particle.remove(), burst ? 560 : 420);
    };
    const emitClick = (event) => {
      if (activeCursor.id === "classic") return;
      const tier = Math.floor(activeCursor.price / 15);
      const pulse = document.createElement("span");
      pulse.className = "pmm-cursor-pulse";
      pulse.dataset.tier = String(tier);
      pulse.style.left = `${event.clientX}px`;
      pulse.style.top = `${event.clientY}px`;
      fxLayer.appendChild(pulse);
      window.setTimeout(() => pulse.remove(), 440);
      const count = Math.min(5, Math.max(2, tier + 1));
      for (let i = 0; i < count; i++) emitParticle(event.clientX, event.clientY, tier, true);
      cursorLive.classList.remove("is-clicking");
      void cursorLive.offsetWidth;
      cursorLive.classList.add("is-clicking");
      window.setTimeout(() => cursorLive.classList.remove("is-clicking"), 220);
    };
    const installTouchHoverStyles = () => {
      const mirroredRules = [];
      const visit = (rules, wrappers = []) => {
        for (const rule of rules) {
          if (rule.selectorText && rule.style && /:hover\b/.test(rule.selectorText)) {
            const selector = rule.selectorText.replace(/:hover\b/g, ".is-touch-hover");
            mirroredRules.push(`${wrappers.map((wrapper) => `${wrapper}{`).join("")}${selector}{${rule.style.cssText}}${"}".repeat(wrappers.length)}`);
          } else if (rule.cssRules && rule.cssText.startsWith("@") && !/^@(?:-webkit-)?keyframes\b/i.test(rule.cssText)) {
            const brace = rule.cssText.indexOf("{");
            if (brace > 0) visit(rule.cssRules, [...wrappers, rule.cssText.slice(0, brace).trim()]);
          }
        }
      };
      for (const sheet of document.styleSheets) {
        try { visit(sheet.cssRules); } catch { /* Omitimos hojas externas sin acceso CSSOM. */ }
      }
      if (!mirroredRules.length) return;
      const touchStyles = document.createElement("style");
      touchStyles.id = "pmm-touch-hover-styles";
      touchStyles.textContent = mirroredRules.join("\n");
      document.head.appendChild(touchStyles);
    };
    const setTouchHoverPath = (target) => {
      const next = [];
      for (let node = target; node && node !== document.body; node = node.parentElement) next.push(node);
      touchHoverNodes.forEach((node) => { if (!next.includes(node)) node.classList.remove("is-touch-hover"); });
      next.forEach((node) => node.classList.add("is-touch-hover"));
      touchHoverNodes = next;
    };
    const clearTouchHover = () => {
      clearTimeout(touchHoverTimer);
      touchHoverNodes.forEach((node) => node.classList.remove("is-touch-hover"));
      touchHoverNodes = [];
    };
    installTouchHoverStyles();

    document.addEventListener("pointermove", (event) => {
      if (event.pointerType === "touch") {
        if (event.buttons) setTouchHoverPath(event.target);
        return;
      }
      const now = performance.now();
      const previous = lastMove;
      const dx = previous ? event.clientX - previous.x : 0;
      const dy = previous ? event.clientY - previous.y : 0;
      const dt = previous ? Math.max(8, now - previous.time) : 16;
      const speed = Math.hypot(dx, dy) / dt;
      lastMove = { x: event.clientX, y: event.clientY, time: now };
      lastPointer = { x: event.clientX, y: event.clientY, pointerType: event.pointerType };
      if (activeCursor.id === "classic") return;
      const tilt = Math.max(-14, Math.min(14, (dx / dt) * 8));
      positionCursor(event.clientX, event.clientY, tilt, 1 + Math.min(0.055, speed * 0.035));
      if (speed > 0.72 && now - lastTrailAt > 90) {
        lastTrailAt = now;
        emitParticle(event.clientX - activeCursor.hot[0] + 16, event.clientY - activeCursor.hot[1] + 16, Math.floor(activeCursor.price / 15));
      }
    }, { capture: true, passive: true });
    document.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "touch" && event.isPrimary) {
        clearTimeout(touchHoverTimer);
        setTouchHoverPath(event.target);
      }
      if (event.isPrimary) emitClick(event);
    }, { capture: true, passive: true });
    const endTouch = (event, delay) => {
      if (event.pointerType !== "touch") return;
      clearTimeout(touchHoverTimer);
      touchHoverTimer = window.setTimeout(clearTouchHover, delay);
    };
    document.addEventListener("pointerup", (event) => endTouch(event, 720), true);
    document.addEventListener("pointercancel", (event) => endTouch(event, 180), true);
    const hideCursor = () => { cursorLive.style.opacity = "0"; lastMove = null; document.documentElement.classList.remove("pmm-cursor-ready"); };
    document.addEventListener("mouseleave", hideCursor);
    window.addEventListener("blur", hideCursor);

    const apply = (id) => {
      const s = SKINS.find((x) => x.id === id) || SKINS[0];
      activeCursor = s;
      document.documentElement.classList.toggle("pmm-cur", s.id !== "classic");
      style.textContent = s.id === "classic" ? "" : cursorCss();
      cursorLive.innerHTML = s.id === "classic" ? "" : svg(s, false);
      cursorLive.style.transformOrigin = `${s.hot[0]}px ${s.hot[1]}px`;
      if (s.id !== "classic" && lastPointer && lastPointer.pointerType !== "touch") positionCursor(lastPointer.x, lastPointer.y);
      else { cursorLive.style.opacity = "0"; document.documentElement.classList.remove("pmm-cursor-ready"); }
    };
    const backdrop = document.createElement("button");
    backdrop.type = "button";
    backdrop.id = "pmm-shop-backdrop";
    backdrop.className = "pmm-shop-backdrop";
    backdrop.hidden = true;
    backdrop.setAttribute("aria-label", t("Cerrar tienda", "Close shop"));
    const panel = document.createElement("aside");
    panel.id = "pmm-shop-panel";
    panel.className = "pmm-shop-panel";
    panel.hidden = true;
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "pmm-shop-title");
    panel.setAttribute("tabindex", "-1");
    panel.innerHTML = `<div class="pmm-shop-panel-head"><span class="pmm-shop-panel-kicker">${t("MONEDAS · TIENDA", "COINS · SHOP")}</span><button type="button" class="pmm-shop-close" aria-label="${t("Cerrar tienda", "Close shop")}">×</button></div>`;
    const host = document.createElement("div");
    host.className = "pmm-shop";
    panel.appendChild(host);
    document.body.append(backdrop, panel);

    let closeTimer = 0;
    const shopToggle = () => q("#pmm-shop-toggle");
    const closePanel = () => {
      if (panel.hidden) return;
      panel.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      clearTimeout(closeTimer);
      closeTimer = window.setTimeout(() => {
        panel.hidden = true;
        backdrop.hidden = true;
        document.body.classList.remove("pmm-shop-open");
        shopToggle()?.setAttribute("aria-expanded", "false");
        shopToggle()?.focus();
      }, 240);
    };
    const openPanel = () => {
      clearTimeout(closeTimer);
      panel.hidden = false;
      backdrop.hidden = false;
      document.body.classList.add("pmm-shop-open");
      shopToggle()?.setAttribute("aria-expanded", "true");
      requestAnimationFrame(() => {
        panel.classList.add("is-open");
        backdrop.classList.add("is-open");
      });
      panel.querySelector(".pmm-shop-close")?.focus();
    };
    panel.querySelector(".pmm-shop-close")?.addEventListener("click", closePanel);
    backdrop.addEventListener("click", closePanel);
    window.addEventListener("pmm:open-shop", openPanel);
    document.addEventListener("click", (event) => {
      if (event.target.closest("#pmm-shop-toggle")) openPanel();
    });
    document.addEventListener("keydown", (event) => {
      if (panel.hidden) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closePanel();
        return;
      }
      if (event.key !== "Tab") return;
      const focusable = [...panel.querySelectorAll('button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      if (!focusable.length) {
        event.preventDefault();
        panel.focus();
      } else if (event.shiftKey && document.activeElement === focusable[0]) {
        event.preventDefault();
        focusable[focusable.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
        event.preventDefault();
        focusable[0].focus();
      }
    });

    const render = () => {
      const owned = store.get("cur_owned", ["classic"]), eq = store.get("cur_eq", "classic"), coins = G.getCoins();
      panel.querySelector(".pmm-shop-panel-kicker").textContent = t("MONEDAS · TIENDA", "COINS · SHOP");
      panel.querySelector(".pmm-shop-close").setAttribute("aria-label", t("Cerrar tienda", "Close shop"));
      backdrop.setAttribute("aria-label", t("Cerrar tienda", "Close shop"));
      host.innerHTML = `<h3 id="pmm-shop-title">${t("Tienda de punteros", "Cursor shop")}</h3><p>${t("Gasta tus monedas en un puntero nuevo.", "Spend your coins on a new cursor.")}</p><div class="pmm-skins">` +
        SKINS.map((s) => {
          const has = owned.includes(s.id);
          const status = eq === s.id ? t("Equipado", "Equipped") : has ? t("Equipar", "Equip") : `🪙 ${s.price}`;
          return `<button type="button" class="pmm-skin${eq === s.id ? " is-equipped" : ""}${!has && coins < s.price ? " is-locked" : ""}" data-skin="${s.id}" data-tier="${Math.floor(s.price / 15)}" aria-pressed="${eq === s.id}"><span class="pmm-skin-prev">${svg(s, false)}</span><b>${s.name[G.L() === "en" ? 1 : 0]}</b><small>${status}</small></button>`;
        }).join("") + "</div>";
    };
    host.addEventListener("click", (e) => {
      const b = e.target.closest(".pmm-skin");
      if (!b) return;
      const s = SKINS.find((x) => x.id === b.dataset.skin), owned = store.get("cur_owned", ["classic"]);
      if (!owned.includes(s.id)) {
        if (!G.spend(s.price)) {
          const miss = s.price - G.getCoins();
          toast(t(`Te faltan ${miss} 🪙`, `You need ${miss} more 🪙`));
          return;
        }
        owned.push(s.id); store.set("cur_owned", owned);
        toast(t(`¡Comprado: ${s.name[0]}!`, `Bought: ${s.name[1]}!`));
      }
      store.set("cur_eq", s.id); apply(s.id); render();
      requestAnimationFrame(() => {
        const equippedButton = [...host.querySelectorAll(".pmm-skin")].find((item) => item.dataset.skin === s.id);
        if (!equippedButton) return;
        equippedButton.focus({ preventScroll: true });
        equippedButton.classList.add("is-activating");
        window.setTimeout(() => equippedButton.classList.remove("is-activating"), 850);
      });
    });
    G.onHud(render);
    window.addEventListener("pmm:progress-reset", () => {
      apply("classic");
      render();
    });
    apply(store.get("cur_eq", "classic"));
    render();
  }

  const run = () => {
    [initAbout, initProjects, initShop].forEach((initializer) => {
      try { initializer(); } catch (error) { console.error("Portfolio interaction failed:", error); }
    });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();

/* TEMA EDITOR: menú de jerarquía (móvil), barra de XP en la cabecera y textos ES/EN de la sección Proceso. */
(function () {
  var onProject = document.body.getAttribute("data-page") === "project";
  var base = onProject ? "index.html" : "";
  var T = {
    es: {
      root: "▾ Portfolio", hier: "JERARQUÍA", nav: "Jerarquía del portfolio",
      items: { top: "Portada", about: "Sobre mí", process: "Proceso", projects: "Proyectos", skills: "Habilidades", documents: "Investigación", awards: "Reconocimientos", experience: "Experiencia", contact: "Contacto" },
      eyebrow: "Proceso", title: "Cómo diseño,<br /><em>paso a paso.</em>",
      intro: "Cada cámara de pruebas muestra una parte de mi proceso con una animación simple. Son esquemas ilustrativos, no un proyecto concreto.",
      w1: "1 · Pregunta", w1tag: "hipótesis", w1d: "Empiezo por una pregunta concreta: qué quiero que haga o sienta el jugador.", w1Alt: "Animación: se escribe una pregunta y aparecen posibles respuestas",
      w2: "2 · Prototipo", w2tag: "cámara de pruebas", w2d: "Construyo lo mínimo para poder tocar la idea: bloques grises y reglas básicas.", w2Alt: "Animación: aparecen paneles grises y un Cubo de Compañía los cruza saltando",
      w3: "3 · Playtest", w3tag: "sujeto de pruebas", w3d: "Lo prueba otra persona y observo dónde se atasca, sin explicarle nada.", w3Alt: "Animación: un cubo recorre el nivel y se atasca en un obstáculo mientras alguien observa",
      w4: "4 · Ajuste", w4tag: "calibración", w4d: "Cambio un valor según lo observado y vuelvo a probar.", w4Alt: "Animación: un control deslizante estrecha el hueco entre dos plataformas",
      w5: "Diseño de niveles", w5tag: "plano", w5d: "Primero el espacio y el ritmo, sin arte: dónde empieza el jugador, dónde descansa y dónde se pone a prueba (la curva de abajo).", w5Alt: "Plano de un nivel que se traza de inicio a torreta con su curva de ritmo",
      w6: "Narrativa", w6tag: "ramas", w6d: "Cada decisión abre ramas con consecuencias: lo escribo como grafo antes de escribir una sola línea.", w6Alt: "Grafo de diálogo que se ilumina de la decisión a los dos finales",
      start: "Inicio", check: "Checkpoint", key: "Llave", boss: "Torreta",
      n0: "Inicio", n1: "¿Confiar en él?", n2: "Sí", n3: "No", n4: "Final A", n5: "Final B"
    },
    en: {
      root: "▾ Portfolio", hier: "HIERARCHY", nav: "Portfolio hierarchy",
      items: { top: "Cover", about: "About me", process: "Process", projects: "Projects", skills: "Skills", documents: "Research", awards: "Recognition", experience: "Experience", contact: "Contact" },
      eyebrow: "Process", title: "How I design,<br /><em>step by step.</em>",
      intro: "Each test chamber shows one part of my process with a simple animation. They are illustrative diagrams, not a specific project.",
      w1: "1 · Question", w1tag: "hypothesis", w1d: "I start with a concrete question: what do I want the player to do or feel.", w1Alt: "Animation: a question is typed and possible answers appear",
      w2: "2 · Prototype", w2tag: "test chamber", w2d: "I build the minimum to touch the idea: grey panels and basic rules.", w2Alt: "Animation: grey panels appear and a Companion Cube hops across them",
      w3: "3 · Playtest", w3tag: "test subject", w3d: "Someone else plays it and I watch where they get stuck, without explaining anything.", w3Alt: "Animation: a cube runs the level and gets stuck at an obstacle while someone watches",
      w4: "4 · Adjust", w4tag: "calibration", w4d: "I change one value based on what I saw and test again.", w4Alt: "Animation: a slider narrows the gap between two platforms",
      w5: "Level design", w5tag: "blueprint", w5d: "Space and pacing first, no art: where the player starts, rests and gets tested (the curve below).", w5Alt: "Level blueprint traced from start to turret with its pacing curve",
      w6: "Narrative", w6tag: "branches", w6d: "Each choice opens branches with consequences: I write it as a graph before writing a single line.", w6Alt: "Dialogue graph lighting up from the decision to both endings",
      start: "Start", check: "Checkpoint", key: "Key", boss: "Turret",
      n0: "Start", n1: "Trust him?", n2: "Yes", n3: "No", n4: "Ending A", n5: "Ending B"
    }
  };
  var ids = ["top", "about", "process", "projects", "skills", "documents", "awards", "experience", "contact"];
  function L() { return document.documentElement.lang === "en" ? T.en : T.es; }
  function $(s, r) { return (r || document).querySelector(s); }
  var shell = $(".site-shell");

  /* Jerarquía = menú desplegable del móvil */
  var nav = document.createElement("nav");
  nav.className = "ed-hierarchy"; nav.id = "ed-hierarchy";
  nav.innerHTML = '<h2></h2><div class="ed-root"></div><ul></ul>';
  var ul = $("ul", nav);
  ids.forEach(function (id, i) {
    var li = document.createElement("li"), a = document.createElement("a");
    li.style.setProperty("--i", i);
    a.href = base + "#" + id; a.setAttribute("data-ed", id);
    li.appendChild(a); ul.appendChild(li);
  });
  shell.appendChild(nav);
  var toggle = $(".mobile-toggle"), mainNav = $(".main-nav");
  if (toggle) toggle.setAttribute("aria-controls", "ed-hierarchy");
  function sync() {
    var open = !!(mainNav && mainNav.classList.contains("is-open"));
    nav.classList.toggle("is-open", open);
    if (toggle) toggle.textContent = open ? "✕" : "☰";
  }
  function closeMenu() {
    if (mainNav) mainNav.classList.remove("is-open");
    if (toggle) toggle.setAttribute("aria-expanded", "false");
    sync();
  }
  if (mainNav) new MutationObserver(sync).observe(mainNav, { attributes: true, attributeFilter: ["class"] });
  nav.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-ed]");
    if (!a) return;
    if (!onProject) {
      var el = document.getElementById(a.getAttribute("data-ed"));
      if (el) { e.preventDefault(); el.scrollIntoView({ behavior: "auto", block: "start" }); }
    }
    closeMenu();
  });
  document.addEventListener("click", function (e) {
    if (nav.classList.contains("is-open") && !nav.contains(e.target) && !(toggle && toggle.contains(e.target))) closeMenu();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { closeMenu(); if (toggle) toggle.focus(); }
  });

  /* Barra de XP en la cabecera */
  var xp = document.createElement("div");
  xp.className = "ed-xp"; xp.setAttribute("aria-hidden", "true");
  xp.innerHTML = '<b>XP</b><span class="ed-xp-track"><i></i></span><span class="ed-xp-pct">0%</span>';
  var brand = $(".topbar .brand");
  if (brand) brand.insertAdjacentElement("afterend", xp);

  function render() {
    var t = L();
    $("h2", nav).textContent = t.hier;
    $(".ed-root", nav).textContent = t.root;
    nav.setAttribute("aria-label", t.nav);
    nav.querySelectorAll("a[data-ed]").forEach(function (a) { a.textContent = t.items[a.getAttribute("data-ed")]; });
    var p = $("#process");
    if (p) {
      p.querySelectorAll("[data-t]").forEach(function (n) {
        var v = t[n.getAttribute("data-t")];
        if (v == null) return;
        if (n instanceof SVGElement) n.textContent = v; else n.innerHTML = v;
      });
      p.querySelectorAll("[data-alt]").forEach(function (n) { n.setAttribute("aria-label", t[n.getAttribute("data-alt") + "Alt"]); });
    }
  }

  function update() {
    var y = window.scrollY + window.innerHeight * 0.35, cur = "top";
    ids.forEach(function (id) {
      var el = id === "top" ? $(".hero-section") : document.getElementById(id);
      if (el && el.getBoundingClientRect().top + window.scrollY <= y) cur = id;
    });
    nav.querySelectorAll("a[data-ed]").forEach(function (a) {
      if (a.getAttribute("data-ed") === cur) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0;
    $(".ed-xp-track i", xp).style.width = pct + "%";
    $(".ed-xp-pct", xp).textContent = pct + "%";
  }
  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () { ticking = false; update(); });
  }, { passive: true });
  window.addEventListener("resize", update);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  render(); update();
})();


/* PROCESO · guiño al editor de niveles.
   Cada ventana tiene ▶/⏸ (pausar la animación) y ↻ (reiniciar). El "modo edición" (interruptor o tecla E)
   congela las animaciones y activa una mini interacción por ventana. Al salir, los cambios se restablecen. */
(function () {
  var section = document.getElementById("process");
  if (!section) return;
  var NS = "http://www.w3.org/2000/svg", CELL = 20;
  var TXT = {
    es: {
      mode: "Modo edición", modeTitle: "Activar o desactivar el modo edición (tecla E)",
      pause: "Pausar animación", play: "Reproducir animación", restart: "Reiniciar animación",
      reset: "Restablecer los cambios de esta ventana", lockedPlay: "Sal del modo edición para reproducir la animación",
      hints: [
        "Haz clic en una respuesta para elegirla.",
        "Clic para colocar o borrar paneles (también en el suelo). El cubo lo prueba solo.",
        "Observa al cubo y anota dónde se atasca; luego arréglalo y vuelve a probar.",
        "Arrastra el deslizador: ¿llega el cubo a saltar el hueco?",
        "Elige una pieza y haz clic en el plano. Arrastra para moverla; clic sobre una pieza para borrarla.",
        "Haz clic en «Sí» o «No» para seguir esa rama."
      ],
      pieces: { start: "Inicio", check: "Checkpoint", boss: "Torreta" },
      p3: {
        find: "Observa al cubo: va a atascarse con algo del nivel.",
        stuck: "¡Atascado! Haz clic en el muro naranja para anotar el problema.",
        wait: "Espera un momento: el cubo todavía está corriendo.",
        miss: "Haz clic sobre el muro naranja, que es lo que lo bloquea.",
        found: "Anotado. Ahora haz clic otra vez en el muro para bajarlo.",
        foundHint: "Haz clic en el muro naranja para bajarlo y poder saltarlo.",
        retest: "Arreglado. Vuelve a probar…",
        fixed: "¡Funciona! Nueva cámara, nueva prueba.",
        complete: "¡Playtest completo! Has encontrado y arreglado todos los atascos.",
        score: "Arreglados",
        reward: "Playtest superado: +3 monedas",
        names: { wall: "Muro", gap: "Salto", boss: "Torreta" },
        gap: {
          find: "Observa al cubo: va a intentar saltar un hueco.",
          stuck: "¡Se cae! El salto no llega. Haz clic en el hueco para anotar el problema.",
          miss: "Haz clic sobre el hueco, ahí es donde cae.",
          found: "Anotado. Ahora haz clic otra vez en el hueco para estrecharlo.",
          foundHint: "Haz clic en el hueco para estrecharlo y que el salto llegue.",
          retest: "Arreglado. Vuelve a probar…"
        },
        boss: {
          find: "Observa al cubo: va a cruzar el campo de visión de una torreta.",
          stuck: "¡La torreta lo abate! Haz clic en la torreta para anotar el problema.",
          miss: "Haz clic sobre la torreta, es lo que lo abate.",
          found: "Anotado. Haz clic otra vez en la torreta para reducirle la vida y frenar su cadencia.",
          foundHint: "Haz clic en la torreta para reducirle la vida y frenar su cadencia.",
          retest: "Torreta ajustada. Vuelve a probar…"
        }
      },
      p5: {
        tension: "TENSIÓN →", clear: "Limpiar",
        empty: "Coloca primero el Inicio del nivel.",
        noStart: "Falta el Inicio: marca dónde empieza el jugador.",
        noBoss: "Falta la Torreta: es el final del recorrido.",
        order: "La Torreta debe ir a la derecha del Inicio.",
        ok: "¡Nivel listo! Añade Checkpoints y mira cómo cambia la curva."
      }
    },
    en: {
      mode: "Edit mode", modeTitle: "Turn edit mode on or off (E key)",
      pause: "Pause animation", play: "Play animation", restart: "Restart animation",
      reset: "Reset this window's changes", lockedPlay: "Leave edit mode to play the animation",
      hints: [
        "Click an answer to pick it.",
        "Click to place or erase panels (ground too). The cube tests it on its own.",
        "Watch the cube and note where it gets stuck; then fix it and retest.",
        "Drag the slider: can the cube clear the gap?",
        "Pick a piece and click the plan. Drag to move it; click a piece to delete it.",
        "Click “Yes” or “No” to follow that branch."
      ],
      pieces: { start: "Start", check: "Checkpoint", boss: "Turret" },
      p3: {
        find: "Watch the cube: it's going to get stuck on something.",
        stuck: "Stuck! Click the orange wall to note the problem.",
        wait: "Hold on: the cube is still running.",
        miss: "Click the orange wall, that's what blocks it.",
        found: "Noted. Now click the wall again to lower it.",
        foundHint: "Click the orange wall to lower it so it can be jumped.",
        retest: "Fixed. Retesting…",
        fixed: "It works! New chamber, new test.",
        complete: "Playtest complete! You found and fixed every blocker.",
        score: "Fixed",
        reward: "Playtest cleared: +3 coins",
        names: { wall: "Wall", gap: "Jump", boss: "Turret" },
        gap: {
          find: "Watch the cube: it's going to try to jump a gap.",
          stuck: "It falls! The jump doesn't reach. Click the gap to note the problem.",
          miss: "Click the gap, that's where it falls.",
          found: "Noted. Now click the gap again to narrow it.",
          foundHint: "Click the gap to narrow it so the jump reaches.",
          retest: "Fixed. Retesting…"
        },
        boss: {
          find: "Watch the cube: it's about to cross a turret's line of sight.",
          stuck: "The turret shoots it down! Click the turret to note the problem.",
          miss: "Click the turret, that's what shoots it down.",
          found: "Noted. Click the turret again to lower its health and slow its fire rate.",
          foundHint: "Click the turret to lower its health and slow its fire rate.",
          retest: "Turret tuned. Retesting…"
        }
      },
      p5: {
        tension: "TENSION →", clear: "Clear",
        empty: "Place the level Start first.",
        noStart: "Start is missing: mark where the player begins.",
        noBoss: "Turret is missing: it's the end of the route.",
        order: "The Turret must be to the right of the Start.",
        ok: "Level ready! Add Checkpoints and watch the curve change."
      }
    }
  };
  function T() { return TXT[document.documentElement.lang === "en" ? "en" : "es"]; }
  function el(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function ptOf(svg, ev) {
    var p = svg.createSVGPoint(); p.x = ev.clientX; p.y = ev.clientY;
    var m = svg.getScreenCTM();
    return m ? p.matrixTransform(m.inverse()) : { x: 0, y: 0 };
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function box(n) { return { x: +n.getAttribute("x"), y: +n.getAttribute("y"), w: +n.getAttribute("width"), h: +n.getAttribute("height") }; }
  function inBox(p, b) { return p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h; }
  var MONO = "IBM Plex Mono, monospace";

  var wins = [].slice.call(section.querySelectorAll(".ed-win"));
  var editing = false, mods = [], hintEls = [];

  /* sello CLEAR / FAIL */
  function makeStamp(svg, x, y) {
    var g = el("g", { class: "ed-stamp", transform: "translate(" + x + "," + y + ") rotate(-6)" }, svg);
    var inner = el("g", { class: "ed-keep ed-stamp-in" }, g);
    var r = el("rect", { x: -30, y: -12, width: 60, height: 17, rx: 2, fill: "#111820", "fill-opacity": ".88", "stroke-width": "1.5" }, inner);
    var t = el("text", { "text-anchor": "middle", y: 1, "font-size": 11, "font-weight": 700, "font-family": MONO, "letter-spacing": 1 }, inner);
    g.style.display = "none";
    return {
      node: g,
      show: function (ok) {
        var c = ok ? "#b8d96b" : "#ff6b4a";
        t.textContent = ok ? "PASSED" : "FAILED"; t.setAttribute("fill", c); r.setAttribute("stroke", c);
        g.style.display = "";
        inner.style.animation = "none"; void inner.getBoundingClientRect(); inner.style.animation = "";
      },
      hide: function () { g.style.display = "none"; }
    };
  }

  /* mini simulación: un cubo que corre, salta huecos y paredes bajas, y reaparece */
  function makeSim(o) {
    var S = 16, SPEED = 70, G = 600, JV = -190;
    var cube = el("rect", { class: "ed-cube", width: S, height: S, fill: o.color, stroke: "#111820", "stroke-width": 1 }, o.svg);
    var st = { x: 0, y: 0, vy: 0, ground: false, maxX: 0, stuck: 0, wait: 0, run: false };
    function hit(x, y, list) {
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (x < s.x + s.w && x + S > s.x && y < s.y + s.h && y + S > s.y + 0.001) return s;
      }
      return null;
    }
    function solidAt(px, py, list) {
      for (var i = 0; i < list.length; i++) {
        var s = list[i];
        if (px >= s.x && px < s.x + s.w && py >= s.y && py < s.y + s.h) return true;
      }
      return false;
    }
    function draw() { cube.setAttribute("x", st.x.toFixed(2)); cube.setAttribute("y", st.y.toFixed(2)); }
    function finish(ok) { st.run = false; st.wait = 1.1; o.onEnd(ok); }
    var api = {
      node: cube,
      reset: function () {
        st.x = o.spawn.x; st.y = o.spawn.y; st.vy = 0; st.ground = false; st.maxX = st.x; st.stuck = 0; st.run = true;
        cube.style.display = ""; draw(); o.onStart();
      },
      step: function (dt) {
        if (!st.run) { if (o.hold && o.hold()) return; st.wait -= dt; if (st.wait <= 0) api.reset(); return; }
        var list = o.getSolids(), blocked = false;
        var nx = st.x + SPEED * dt;
        if (hit(nx, st.y, list)) blocked = true; else st.x = nx;
        if (st.ground && (blocked || !solidAt(st.x + S + 2, st.y + S + 2, list))) { st.vy = JV; st.ground = false; }
        st.vy += G * dt;
        var ny = st.y + st.vy * dt, s = hit(st.x, ny, list);
        if (s) {
          if (st.vy > 0) { st.y = s.y - S; st.ground = true; } else { st.y = s.y + s.h; st.ground = false; }
          st.vy = 0;
        } else { st.y = ny; st.ground = false; }
        if (st.x > st.maxX + 0.5) { st.maxX = st.x; st.stuck = 0; } else st.stuck += dt;
        draw();
        if (st.y > o.vbH + 12 || st.stuck > 1.6) return finish(false);
        if (st.ground && st.x >= o.goalX) return finish(true);
      }
    };
    return api;
  }

  /* 1 · Pregunta: elegir una respuesta */
  function mod1(win, svg) {
    var chips = [].slice.call(svg.querySelectorAll(".q-chip")), qmark = svg.querySelector(".q-mark");
    var orig = chips.map(function (c) { return { fill: c.getAttribute("fill"), stroke: c.getAttribute("stroke") }; });
    var sel = -1, mark = null;
    function paint() {
      chips.forEach(function (c, i) {
        var on = i === sel;
        c.setAttribute("fill", on ? "rgba(184,217,107,.22)" : orig[i].fill);
        c.setAttribute("stroke", on ? "#b8d96b" : orig[i].stroke);
      });
      if (mark) { mark.remove(); mark = null; }
      if (sel >= 0) {
        var b = box(chips[sel]);
        mark = el("text", { class: "ed-keep ed-pop", x: b.x + b.w / 2, y: b.y + 18, "text-anchor": "middle", "font-size": 14, "font-weight": 700, fill: "#b8d96b", "font-family": MONO }, svg);
        mark.textContent = "✓";
      }
      if (qmark) { qmark.textContent = sel >= 0 ? "✓" : "?"; qmark.setAttribute("fill", sel >= 0 ? "#b8d96b" : "#ff6b4a"); }
    }
    svg.addEventListener("click", function (e) {
      if (!editing) return;
      var p = ptOf(svg, e), i = -1;
      chips.forEach(function (c, k) { if (inBox(p, box(c))) i = k; });
      if (i < 0) return;
      sel = sel === i ? -1 : i; paint();
    });
    function reset() { sel = -1; paint(); }
    return { enter: reset, exit: reset, reset: reset };
  }

  /* 2 · Prototipo: bloques y suelo editables; el cubo los prueba */
  function mod2(win, svg) {
    var OY = 8, COLS = 15, GROUND = 5, PROT = 3;
    var cells = {}, ghost = null, stamp = null, sim = null;
    var start = [1, 2, 3, 4, 5, 7, 8, 9, 11, 12, 13];
    function solids() {
      var out = [];
      for (var k in cells) out.push({ x: cells[k].cx * CELL, y: OY + cells[k].cy * CELL, w: CELL, h: CELL });
      return out;
    }
    function put(cx, cy, pop) {
      var r = el("rect", { class: "ed-keep p-floor" + (pop ? " ed-pop" : ""), x: cx * CELL + 0.5, y: OY + cy * CELL + 0.5, width: CELL - 1, height: CELL - 1, fill: "#f7f8f4", stroke: "#111820", "stroke-width": 1 });
      svg.insertBefore(r, ghost);
      cells[cx + "," + cy] = { cx: cx, cy: cy, el: r };
    }
    function clearCells() { for (var k in cells) cells[k].el.remove(); cells = {}; }
    function build() { clearCells(); start.forEach(function (cx) { put(cx, GROUND, false); }); }
    function cellOf(e) {
      var p = ptOf(svg, e), cx = Math.floor(p.x / CELL), cy = Math.floor((p.y - OY) / CELL);
      if (cx < PROT || cx >= COLS || cy < 0 || cy > GROUND) return null;
      return { cx: cx, cy: cy };
    }
    svg.addEventListener("pointermove", function (e) {
      if (!editing || !ghost) return;
      var c = cellOf(e);
      if (!c) { ghost.style.display = "none"; return; }
      ghost.setAttribute("x", c.cx * CELL + 0.5); ghost.setAttribute("y", OY + c.cy * CELL + 0.5);
      ghost.style.display = "";
    });
    svg.addEventListener("pointerleave", function () { if (ghost) ghost.style.display = "none"; });
    svg.addEventListener("click", function (e) {
      if (!editing || !sim) return;
      var c = cellOf(e); if (!c) return;
      var k = c.cx + "," + c.cy;
      if (cells[k]) { cells[k].el.remove(); delete cells[k]; } else put(c.cx, c.cy, true);
      sim.reset();
    });
    return {
      enter: function () {
        ghost = el("rect", { class: "ed-ghost", width: CELL - 1, height: CELL - 1, fill: "none", stroke: "#b8d96b", "stroke-dasharray": "3 2" }, svg);
        ghost.style.display = "none";
        stamp = makeStamp(svg, 150, 28);
        sim = makeSim({ svg: svg, color: "#ff6b4a", spawn: { x: 26, y: 92 }, goalX: 248, vbH: 150, getSolids: solids,
          onStart: function () { stamp.hide(); }, onEnd: function (ok) { stamp.show(ok); } });
        build(); sim.reset();
      },
      exit: function () {
        clearCells();
        [ghost, stamp && stamp.node, sim && sim.node].forEach(function (n) { if (n) n.remove(); });
        ghost = stamp = sim = null;
      },
      reset: function () { build(); if (sim) sim.reset(); },
      tick: function (dt) { if (sim) sim.step(dt); }
    };
  }

  /* 3 · Playtest: tres situaciones (muro, salto que no llega, jefe difícil). El cubo falla, tú lo anotas, lo arreglas y repites la prueba */
  function mod3(win, svg, inEl) {
    var GY = 108, WW = 18, GOAL = 250, NEED = 3, SCENES = ["wall", "gap", "boss"], HEARTS = 3;
    var wallEl = null, gA = null, gB = null, bossEl = null, bossBg = null, bossFill = null, hearts = [], parts = [];
    var stamp = null, sim = null, simOpts = null, pupil = null, status = null, pin = null;
    var hidden = [], state = "run", msg = "find", fixedCount = 0, rewarded = false, scene = "wall";
    var wallX = 150, wallH = 40, gapX = 120, gapW = 60;
    var bossX = 236, bossS = 34, bossMax = 100, bossHp = 100, bossCd = 0.9, fight = null, shots = [];
    function put(n, x, y, w, h) { n.setAttribute("x", x); n.setAttribute("y", y); n.setAttribute("width", w); n.setAttribute("height", h); }
    function showN(n, on) { n.style.display = on ? "" : "none"; }
    function mk(attrs) { var n = el("rect", attrs, svg); n.classList.add("ed-keep"); parts.push(n); return n; }
    function solids() {
      if (scene === "gap") return [{ x: 20, y: GY, w: gapX - 20, h: 22 }, { x: gapX + gapW, y: GY, w: 280 - gapX - gapW, h: 22 }];
      var l = [{ x: 20, y: GY, w: 260, h: 22 }];
      if (scene === "wall") l.push({ x: wallX, y: GY - wallH, w: WW, h: wallH });
      return l;
    }
    function drawScene() {
      var gap = scene === "gap", boss = scene === "boss";
      if (gap) { put(gA, 20, GY, gapX - 20, 22); put(gB, gapX + gapW, GY, 280 - gapX - gapW, 22); } else put(gA, 20, GY, 260, 22);
      showN(gB, gap); showN(wallEl, scene === "wall");
      if (scene === "wall") put(wallEl, wallX, GY - wallH, WW, wallH);
      showN(bossEl, boss); showN(bossBg, boss); showN(bossFill, boss);
      if (boss) {
        put(bossEl, bossX, GY - bossS, bossS, bossS);
        put(bossBg, bossX, GY - bossS - 10, bossS, 4);
        put(bossFill, bossX, GY - bossS - 10, bossS * Math.max(bossHp, 0) / bossMax, 4);
      }
      hearts.forEach(function (h, i) { showN(h, boss); h.setAttribute("fill", fight && i >= fight.hp ? "#33414d" : "#b8d96b"); });
    }
    function pinXY() {
      if (scene === "gap") return [gapX + gapW / 2, GY - 24];
      if (scene === "boss") return [bossX - 14, GY - bossS + 2];
      return [wallX + WW / 2, GY - wallH - 22];
    }
    function near(p, m) {
      var b = scene === "gap" ? { x: gapX, y: GY - 18, w: gapW, h: 40 } : scene === "boss" ? { x: bossX, y: GY - bossS, w: bossS, h: bossS } : { x: wallX, y: GY - wallH, w: WW, h: wallH };
      return p.x >= b.x - m && p.x <= b.x + b.w + m && p.y >= b.y - m - 12 && p.y <= b.y + b.h + 4;
    }
    function clearPin() { if (pin) { pin.remove(); pin = null; } }
    function addPin() {
      clearPin();
      var xy = pinXY();
      pin = el("g", { class: "ed-pin is-hit", transform: "translate(" + xy[0] + "," + xy[1] + ")" }, svg);
      var i = el("g", { class: "ed-keep ed-pop" }, pin);
      el("circle", { class: "ed-heat", r: 19, fill: "#b8d96b", "fill-opacity": ".16" }, i);
      el("circle", { class: "ed-core", r: 7, fill: "#b8d96b", stroke: "#111820", "stroke-width": 1.5 }, i);
      var t = el("text", { y: 3.5, "text-anchor": "middle", "font-size": 10, "font-weight": 700, fill: "#111820", "font-family": "Space Grotesk, sans-serif" }, i);
      t.textContent = "!";
    }
    /* jefe: combate sencillo (el cubo dispara, el jefe dispara) */
    function endFight() { shots.forEach(function (q) { q.n.remove(); }); shots = []; fight = null; }
    function startFight() { endFight(); fight = { hp: HEARTS, pT: 0, bT: 0, done: false }; bossHp = bossMax; drawScene(); }
    function spawn(x0, x1, y, color, atBoss) {
      var n = el("rect", { class: "ed-keep", x: x0, y: y, width: 6, height: 6, fill: color }, svg);
      shots.push({ n: n, x: x0, to: x1, dir: x1 > x0 ? 1 : -1, boss: atBoss });
    }
    function stepFight(dt) {
      var cx = +sim.node.getAttribute("x") || 176;
      fight.pT += dt; fight.bT += dt;
      if (fight.pT >= 0.6) { fight.pT -= 0.6; spawn(cx + 16, bossX, GY - 12, "#b8d96b", true); }
      if (fight.bT >= bossCd) { fight.bT -= bossCd; spawn(bossX - 6, cx + 16, GY - 8, "#ff6b4a", false); }
      for (var i = shots.length - 1; i >= 0; i--) {
        var q = shots[i]; q.x += q.dir * 170 * dt; q.n.setAttribute("x", q.x.toFixed(1));
        if ((q.dir > 0 && q.x >= q.to) || (q.dir < 0 && q.x <= q.to)) {
          q.n.remove(); shots.splice(i, 1);
          if (q.boss) bossHp -= 10; else fight.hp--;
        }
      }
      drawScene();
      if (bossHp <= 0 || fight.hp <= 0) {
        var win = bossHp <= 0;
        shots.forEach(function (q) { q.n.remove(); }); shots = []; fight.done = true;
        settle(win);
      }
    }
    function applyFix() {
      if (scene === "gap") gapW = 26;
      else if (scene === "boss") { bossS = 26; bossMax = 60; bossHp = 60; bossCd = 2.0; }
      else wallH = 20;
      drawScene();
    }
    function newLevel() {
      scene = SCENES[fixedCount % SCENES.length];
      wallX = 100 + Math.round(Math.random() * 89); wallH = 38 + Math.round(Math.random() * 9);
      gapX = 110 + Math.round(Math.random() * 30); gapW = 56 + Math.round(Math.random() * 10);
      bossS = 34; bossMax = 100; bossHp = 100; bossCd = 0.9;
      if (simOpts) simOpts.goalX = scene === "boss" ? 176 : GOAL;
      endFight(); drawScene(); clearPin(); state = "run"; msg = "find";
    }
    function render() {
      if (!status) return;
      var t = T(), p = t.p3, own = p[scene] || {};
      var line = own[msg] != null ? own[msg] : p[msg];
      status.textContent = p.names[scene] + ": " + line + " · " + p.score + " " + fixedCount + "/" + NEED;
      status.classList.toggle("is-ok", msg === "fixed" || msg === "complete");
    }
    function reward() {
      if (rewarded) return;
      rewarded = true;
      if (window.pmmGame) {
        window.pmmGame.claim("playtest", 3, T().p3.reward);
        if (window.pmmGame.confetti) window.pmmGame.confetti(24);
      }
    }
    function settle(ok) {
      if (!ok) {
        if (state === "run") { state = "stuck"; msg = "stuck"; }
        else if (state === "fixed") { state = "found"; msg = "foundHint"; }
        stamp.show(false);
      } else if (state === "fixed") {
        state = "done"; fixedCount++; stamp.show(true);
        msg = fixedCount >= NEED ? "complete" : "fixed";
        if (fixedCount >= NEED) reward();
      } else stamp.show(true);
      render();
    }
    svg.addEventListener("click", function (e) {
      if (!editing || !sim) return;
      var p = ptOf(svg, e);
      if (state === "run" || state === "fixed") { msg = state === "run" ? "wait" : "retest"; return render(); }
      if (state === "stuck") {
        if (near(p, 30)) { addPin(); state = "found"; msg = "found"; } else msg = "miss";
        render();
      } else if (state === "found") {
        if (near(p, 16)) { applyFix(); clearPin(); state = "fixed"; msg = "retest"; render(); sim.reset(); }
        else { msg = "foundHint"; render(); }
      }
    });
    return {
      enter: function () {
        [].forEach.call(svg.querySelectorAll('rect[x="190"][y="84"], rect[x="20"][y="108"][width="260"], .t-run, .t-warn'), function (n) {
          hidden.push({ n: n, d: n.style.display }); n.style.display = "none";
        });
        pupil = svg.querySelector(".t-pupil");
        parts = []; hearts = [];
        gA = mk({ class: "p-floor", fill: "#f7f8f4", stroke: "#111820", "stroke-width": 1 }); gB = mk({ class: "p-floor", fill: "#f7f8f4", stroke: "#111820", "stroke-width": 1 });
        wallEl = mk({ fill: "#ff6b4a" });
        bossEl = mk({ class: "pt-turret", fill: "#ff6b4a" });
        bossBg = mk({ fill: "#33414d" }); bossFill = mk({ fill: "#ff6b4a" });
        for (var h = 0; h < HEARTS; h++) hearts.push(mk({ x: 26 + h * 14, y: 66, width: 10, height: 6, fill: "#b8d96b" }));
        stamp = makeStamp(svg, 150, 64);
        status = document.createElement("p"); status.className = "ed-status"; inEl.appendChild(status);
        fixedCount = 0; rewarded = false;
        simOpts = { svg: svg, color: "#b8d96b", spawn: { x: 26, y: 92 }, goalX: GOAL, vbH: 150, getSolids: solids,
          hold: function () { return state === "stuck" || state === "found" || !!(fight && !fight.done); },
          onStart: function () {
            stamp.hide(); endFight(); bossHp = bossMax; drawScene();
            if (state === "done") { newLevel(); render(); }
          },
          onEnd: function (ok) {
            if (ok && scene === "boss") { startFight(); return; }
            settle(ok);
          } };
        newLevel();
        sim = makeSim(simOpts);
        render(); sim.reset();
      },
      exit: function () {
        hidden.forEach(function (h) { h.n.style.display = h.d; }); hidden = [];
        endFight(); clearPin();
        parts.forEach(function (n) { n.remove(); }); parts = []; hearts = [];
        [stamp && stamp.node, sim && sim.node, status].forEach(function (n) { if (n) n.remove(); });
        if (pupil) pupil.setAttribute("cx", 50);
        wallEl = gA = gB = bossEl = bossBg = bossFill = stamp = sim = simOpts = status = pupil = null;
      },
      reset: function () {
        if (!sim) return;
        fixedCount = 0; newLevel(); render(); sim.reset();
      },
      tick: function (dt) {
        if (!sim) return;
        sim.step(dt);
        if (fight && !fight.done) stepFight(dt);
        if (pupil) {
          var cx = +sim.node.getAttribute("x") || 26;
          pupil.setAttribute("cx", (50 + clamp((cx - 150) / 150, -1, 1) * 9).toFixed(1));
        }
      },
      relabel: render
    };
  }

  /* 4 · Ajuste: arrastrar el deslizador cambia el hueco; el cubo lo prueba y sella CLEAR / FAIL */
  function mod4(win, svg) {
    var knob = svg.querySelector(".a-knob"), right = svg.querySelector(".a-right");
    var cubeOrig = svg.querySelector('rect[x="40"][y="88"]');
    if (cubeOrig) cubeOrig.classList.add("ed-orig-cube");
    var o = { cx: knob.getAttribute("cx"), x: right.getAttribute("x"), w: right.getAttribute("width") };
    var sim = null, stamp = null, label = null, rx = 170, dragging = false, T0 = 0.78;
    function setT(t) {
      t = clamp(t, 0, 1);
      var gap = 100 - 90 * t; rx = 130 + gap;
      knob.setAttribute("cx", 50 + 200 * t);
      right.setAttribute("x", rx); right.setAttribute("width", 280 - rx);
      if (label) label.textContent = "gap " + Math.round(gap);
      if (sim) sim.reset();
    }
    svg.addEventListener("pointerdown", function (e) {
      if (!editing) return;
      var p = ptOf(svg, e);
      if (p.y > 64) return;
      dragging = true; svg.setPointerCapture(e.pointerId);
      setT((p.x - 50) / 200);
    });
    svg.addEventListener("pointermove", function (e) { if (dragging) setT((ptOf(svg, e).x - 50) / 200); });
    function stop() { dragging = false; }
    svg.addEventListener("pointerup", stop); svg.addEventListener("pointercancel", stop);
    return {
      enter: function () {
        label = el("text", { x: 260, y: 62, "text-anchor": "end", "font-size": 9, fill: "#b8d96b", "font-family": MONO }, svg);
        stamp = makeStamp(svg, 232, 84);
        sim = makeSim({ svg: svg, color: "#b8d96b", spawn: { x: 40, y: 88 }, goalX: 250, vbH: 150,
          getSolids: function () { return [{ x: 20, y: 104, w: 110, h: 22 }, { x: rx, y: 104, w: 280 - rx, h: 22 }]; },
          onStart: function () { stamp.hide(); }, onEnd: function (ok) { stamp.show(ok); } });
        setT(T0);
      },
      exit: function () {
        dragging = false;
        [label, stamp && stamp.node, sim && sim.node].forEach(function (n) { if (n) n.remove(); });
        label = stamp = sim = null;
        knob.setAttribute("cx", o.cx); right.setAttribute("x", o.x); right.setAttribute("width", o.w);
      },
      reset: function () { setT(T0); },
      tick: function (dt) { if (sim) sim.step(dt); }
    };
  }

  /* 5 · Diseño de niveles: blockout sencillo (inicio, checkpoint, jefe); la curva de ritmo reacciona */
  function mod5(win, svg, inEl) {
    var curve = svg.querySelector("polyline.draw");
    var origPts = curve.getAttribute("points");
    var base = origPts.trim().split(/\s+/).map(function (s) { var a = s.split(","); return [+a[0], +a[1]]; });
    var xs = []; for (var x = 10; x <= 370; x += 10) xs.push(x);
    var KINDS = ["start", "check", "boss"];
    var AMP = { start: 8, check: 14, boss: -34 };
    var LIMIT = { start: 1, check: 3, boss: 2 };
    var items = [], piece = "start", tween = 0, drag = null, route = null, axis = null, statusKey = "empty";
    function baseY(x) {
      for (var i = 0; i < base.length - 1; i++) {
        if (x >= base[i][0] && x <= base[i + 1][0]) return base[i][1] + (base[i + 1][1] - base[i][1]) * (x - base[i][0]) / (base[i + 1][0] - base[i][0]);
      }
      return base[base.length - 1][1];
    }
    function target() {
      return xs.map(function (x) {
        var y = baseY(x);
        items.forEach(function (it) { var d = (x - it.x) / 26; y += AMP[it.kind] * Math.exp(-d * d); });
        return clamp(y, 172, 226);
      });
    }
    var cur = xs.map(baseY);
    var grad = svg.querySelector("#ed-diff-grad");
    function setHeat(a) { /* verde -> rojo según la altura de la curva: la zona pico se vuelve roja */
      if (!grad) return;
      var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a), rg = Math.max(hi - lo, 12), out = "";
      a.forEach(function (y, i) {
        var k = clamp(1 - (y - lo) / rg / 0.4, 0, 1); k = k * k * (3 - 2 * k);
        var c = [0, 1, 2].map(function (j) { var g = [255, 226, 122][j], r = [247, 3, 3][j]; return Math.round(g + (r - g) * k); });
        out += '<stop offset="' + ((xs[i] - 10) / 360).toFixed(4) + '" stop-color="rgb(' + c.join(",") + ')"/>';
      });
      grad.innerHTML = out;
    }
    setHeat(cur);
    function write(a) { setHeat(a); curve.setAttribute("points", xs.map(function (x, i) { return x + "," + a[i].toFixed(1); }).join(" ")); }
    function animate() {
      cancelAnimationFrame(tween);
      var from = cur.slice(), to = target(), t0 = null;
      function f(ts) {
        if (t0 === null) t0 = ts;
        var k = clamp((ts - t0) / 280, 0, 1); k = 1 - Math.pow(1 - k, 3);
        cur = from.map(function (v, i) { return v + (to[i] - v) * k; }); write(cur);
        if (k < 1) tween = requestAnimationFrame(f);
      }
      tween = requestAnimationFrame(f);
    }

    var pal = document.createElement("div");
    pal.className = "ed-palette"; pal.setAttribute("role", "group");
    pal.innerHTML = KINDS.map(function (k) {
      return '<button type="button" class="ed-piece" data-piece="' + k + '" aria-pressed="' + (k === piece) + '"><i></i><span></span></button>';
    }).join("") + '<button type="button" class="ed-piece ed-action" data-action="clear"><span></span></button>';
    var status = document.createElement("p"); status.className = "ed-status";
    inEl.appendChild(pal); inEl.appendChild(status);
    pal.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.getAttribute("data-action") === "clear") { wipe(); animate(); refresh(); return; }
      piece = b.getAttribute("data-piece");
      [].forEach.call(pal.querySelectorAll("[data-piece]"), function (n) { n.setAttribute("aria-pressed", String(n === b)); });
    });

    function xOf(k) { for (var i = 0; i < items.length; i++) if (items[i].kind === k) return items[i].x; return null; }
    function analyse() {
      if (!items.length) return "empty";
      var s = xOf("start"), b = xOf("boss");
      if (s === null) return "noStart";
      if (b === null) return "noBoss";
      if (b <= s) return "order";
      return "ok";
    }
    function labelsNow() {
      var t = T();
      [].forEach.call(inEl.querySelectorAll("[data-action]"), function (b) { b.querySelector("span").textContent = t.p5[b.getAttribute("data-action")]; });
      items.forEach(function (it) { it.label.textContent = t.pieces[it.kind]; });
      if (axis) axis.textContent = t.p5.tension;
      status.textContent = t.p5[statusKey];
    }
    function drawRoute() {
      if (route) { route.remove(); route = null; }
      var pts = items.slice().sort(function (a, b) { return a.x - b.x; });
      if (pts.length < 2) return;
      route = el("polyline", { class: "ed-keep", points: pts.map(function (it) { return it.x + "," + it.y; }).join(" "), fill: "none", stroke: "#f7f3ec", "stroke-width": 1.2, "stroke-dasharray": "4 3", "stroke-opacity": ".7" }, svg);
      svg.insertBefore(route, svg.querySelector(".ed-pc"));
    }
    function refresh() {
      statusKey = analyse();
      status.classList.toggle("is-ok", statusKey === "ok");
      drawRoute(); labelsNow();
    }
    function draw(kind, x, y) {
      var g = el("g", { class: "ed-pc", transform: "translate(" + x + "," + y + ")" }, svg);
      var i = el("g", { class: "ed-keep ed-pop" }, g);
      var lab = el("text", { y: -12, "text-anchor": "middle", "font-size": 8, "font-family": MONO, fill: "#f7f3ec" }, i);
      if (kind === "boss") el("rect", { class: "pt-turret", x: -8, y: -8, width: 16, height: 16, fill: "#ff6b4a" }, i);
      else el("circle", { r: 7, fill: kind === "start" ? "#b8d96b" : "#ff6b4a", stroke: kind === "start" ? "#f7f3ec" : "#b8d96b", "stroke-width": 1.5 }, i);
      return { g: g, label: lab };
    }
    function place(kind, x, y) {
      var n = 0, pc = draw(kind, x, y);
      items.push({ kind: kind, x: x, y: y, g: pc.g, label: pc.label });
      items.forEach(function (it) { if (it.kind === kind) n++; });
      if (n > LIMIT[kind]) {
        for (var i = 0; i < items.length; i++) if (items[i].kind === kind) { items.splice(i, 1)[0].g.remove(); break; }
      }
      animate(); refresh();
    }
    function wipe() { items.forEach(function (it) { it.g.remove(); }); items = []; }
    function hitItem(p) {
      for (var i = 0; i < items.length; i++) {
        if (Math.sqrt(Math.pow(p.x - items[i].x, 2) + Math.pow(p.y - items[i].y, 2)) < 12) return items[i];
      }
      return null;
    }
    function snap(p) { return { x: clamp(Math.round(p.x / 10) * 10, 10, 370), y: clamp(Math.round(p.y / 10) * 10, 14, 170) }; }

    svg.addEventListener("pointerdown", function (e) {
      if (!editing) return;
      var p = ptOf(svg, e), it = hitItem(p);
      if (it) { drag = { it: it, sx: p.x, sy: p.y, moved: false }; try { svg.setPointerCapture(e.pointerId); } catch (x) {} return; }
      if (p.y < 8 || p.y > 172) return;
      var s = snap(p); place(piece, s.x, s.y);
    });
    svg.addEventListener("pointermove", function (e) {
      if (!editing || !drag) return;
      var p = ptOf(svg, e);
      if (!drag.moved && Math.sqrt(Math.pow(p.x - drag.sx, 2) + Math.pow(p.y - drag.sy, 2)) < 4) return;
      drag.moved = true;
      var s = snap(p); drag.it.x = s.x; drag.it.y = s.y;
      drag.it.g.setAttribute("transform", "translate(" + s.x + "," + s.y + ")");
      cancelAnimationFrame(tween); cur = target(); write(cur); drawRoute();
    });
    svg.addEventListener("pointerup", function () {
      if (!editing || !drag) return;
      var d = drag; drag = null;
      if (!d.moved) { var i = items.indexOf(d.it); if (i >= 0) items.splice(i, 1)[0].g.remove(); animate(); }
      refresh();
    });
    svg.addEventListener("pointercancel", function () { drag = null; });

    function restore() { cancelAnimationFrame(tween); cur = xs.map(baseY); curve.setAttribute("points", origPts); setHeat(cur); }
    return {
      enter: function () {
        axis = el("text", { class: "ed-keep", x: 10, y: 184, "font-size": 8, "font-family": MONO, fill: "#b9b8b3" }, svg);
        wipe(); restore(); refresh();
      },
      exit: function () {
        wipe(); drag = null; restore();
        if (route) { route.remove(); route = null; }
        if (axis) { axis.remove(); axis = null; }
        statusKey = "empty"; refresh();
      },
      reset: function () { wipe(); animate(); refresh(); },
      relabel: labelsNow
    };
  }

  /* 6 · Narrativa: elegir una rama ilumina su camino */
  function mod6(win, svg) {
    var rects = [].slice.call(svg.querySelectorAll("rect.g-node"));
    var texts = rects.map(function (r) { return r.nextElementSibling; });
    /* cada rama es una cadena: bloque -> tramo -> bloque ... (índices de rects y trazo de cada tramo) */
    var CHAIN = {
      yes: { nodes: [0, 1, 2, 4], links: ["M190 40V70", "M190 100L95 135", "M95 165V200"], off: [3, 5] },
      no: { nodes: [0, 1, 3, 5], links: ["M190 40V70", "M190 100L285 135", "M285 165V200"], off: [2, 4] }
    };
    var choice = null, extras = [];
    var NODE_MS = 420, LINK_MS = 300;
    function clearExtras() { extras.forEach(function (n) { n.remove(); }); extras = []; }
    function paint() {
      clearExtras();
      rects.forEach(function (r, i) { r.classList.remove("ed-node-on", "ed-node-dim"); if (texts[i]) texts[i].classList.remove("ed-node-dim"); });
      if (!choice) return;
      var c = CHAIN[choice], t = 0;
      c.off.forEach(function (i) { rects[i].classList.add("ed-node-dim"); if (texts[i]) texts[i].classList.add("ed-node-dim"); });
      c.nodes.forEach(function (ni, k) {
        var b = box(rects[ni]);
        var ov = el("rect", { class: "ed-keep ed-node-fill", x: b.x + 1, y: b.y + 1, width: b.w - 2, height: b.h - 2, rx: 3, fill: "#34502a" });
        ov.style.animationDelay = t + "ms";
        rects[ni].parentNode.insertBefore(ov, rects[ni].nextSibling); /* justo debajo del texto del bloque */
        extras.push(ov); t += NODE_MS;
        if (k < c.links.length) {
          var ln = el("path", { class: "ed-keep ed-route", d: c.links[k], pathLength: 1, fill: "none", stroke: "#b8d96b", "stroke-width": 2.5, "stroke-linecap": "round" }, svg);
          ln.style.animationDuration = LINK_MS + "ms"; ln.style.animationDelay = t + "ms"; ln.style.animationFillMode = "both";
          extras.push(ln); t += LINK_MS;
        }
      });
    }
    svg.addEventListener("click", function (e) {
      if (!editing) return;
      var p = ptOf(svg, e), pick = null;
      if (inBox(p, box(rects[2])) || inBox(p, box(rects[4]))) pick = "yes";
      else if (inBox(p, box(rects[3])) || inBox(p, box(rects[5]))) pick = "no";
      if (!pick) return;
      choice = choice === pick ? null : pick; paint();
    });
    function reset() { choice = null; paint(); }
    return { enter: reset, exit: reset, reset: reset };
  }

  /* interruptor del modo edición (junto al título) */
  var toggle = document.createElement("button");
  toggle.type = "button"; toggle.className = "ed-edit-toggle";
  toggle.setAttribute("role", "switch"); toggle.setAttribute("aria-checked", "false");
  toggle.innerHTML = '<span class="ed-sw" aria-hidden="true"><i></i></span><span class="ed-edit-label"></span><kbd aria-hidden="true">E</kbd>';
  (section.querySelector(".section-heading > div") || section).appendChild(toggle);

  function restart(win) { win.classList.add("is-restarting"); void win.offsetWidth; win.classList.remove("is-restarting"); }

  function syncTools() {
    var t = T();
    wins.forEach(function (w) {
      var b = w.querySelector('[data-act="toggle"]'), r = w.querySelector('[data-act="restart"]');
      if (!b || !r) return;
      var paused = w.classList.contains("is-paused");
      b.setAttribute("data-state", paused ? "play" : "pause"); b.disabled = editing;
      var lab = editing ? t.lockedPlay : (paused ? t.play : t.pause);
      b.title = lab; b.setAttribute("aria-label", lab);
      var rl = editing ? t.reset : t.restart;
      r.title = rl; r.setAttribute("aria-label", rl);
    });
  }
  function labels() {
    var t = T();
    toggle.querySelector(".ed-edit-label").textContent = t.mode; toggle.title = t.modeTitle;
    hintEls.forEach(function (h, i) { h.textContent = t.hints[i] || ""; });
    [].forEach.call(section.querySelectorAll(".ed-piece[data-piece]"), function (b) { b.querySelector("span").textContent = t.pieces[b.getAttribute("data-piece")]; });
    mods.forEach(function (m) { if (m && m.relabel) m.relabel(); });
    syncTools();
  }

  var factories = [mod1, mod2, mod3, mod4, mod5, mod6];
  wins.forEach(function (win, n) {
    var svg = win.querySelector(".ed-win-body svg"), bar = win.querySelector(".ed-win-bar");
    if (!svg || !bar) return;
    win.setAttribute("data-ed", n + 1);
    var vb = svg.viewBox.baseVal, oy = n === 1 ? 8 : 0;

    /* cuadrícula de tiles */
    var pid = "ed-grid-" + n;
    var defs = el("defs", {});
    var pat = el("pattern", { id: pid, width: CELL, height: CELL, y: oy, patternUnits: "userSpaceOnUse" }, defs);
    el("path", { d: "M" + CELL + " 0H0V" + CELL, fill: "none", stroke: "#b8d96b", "stroke-width": "1" }, pat);
    svg.insertBefore(el("rect", { class: "ed-grid", x: vb.x, y: vb.y, width: vb.width, height: vb.height, fill: "url(#" + pid + ")" }), svg.firstChild);
    svg.insertBefore(defs, svg.firstChild);

    /* botones ▶/⏸ y ↻ (sustituyen a los puntos de la barra) */
    var tools = document.createElement("span");
    tools.className = "ed-tools";
    tools.innerHTML = '<button type="button" class="ed-tool" data-act="toggle" data-state="pause"></button><button type="button" class="ed-tool" data-act="restart"></button>';
    var dots = win.querySelector(".ed-dots");
    if (dots) dots.replaceWith(tools); else bar.insertBefore(tools, bar.firstChild);

    /* fila de ayuda que solo aparece en modo edición */
    var row = document.createElement("div");
    row.className = "ed-edit-row";
    row.innerHTML = '<div class="ed-edit-clip"><div class="ed-edit-in"><span class="ed-hint"></span></div></div>';
    svg.insertAdjacentElement("afterend", row);
    hintEls[n] = row.querySelector(".ed-hint");

    var mod = factories[n] ? factories[n](win, svg, row.querySelector(".ed-edit-in")) : null;
    mods[n] = mod;

    tools.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-act]");
      if (!b || b.disabled) return;
      if (b.getAttribute("data-act") === "toggle") win.classList.toggle("is-paused");
      else if (editing) { if (mod) mod.reset(); }
      else { win.classList.remove("is-paused"); restart(win); }
      syncTools();
    });
  });

  /* bucle de la simulación (solo en modo edición y con la ventana visible) */
  var raf = 0, last = 0;
  function loop(ts) {
    var dt = Math.min(0.05, (ts - (last || ts)) / 1000); last = ts;
    mods.forEach(function (m, i) {
      if (!m || !m.tick) return;
      var r = wins[i].getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      m.tick(dt);
    });
    raf = requestAnimationFrame(loop);
  }

  function setEditing(on) {
    if (on === editing) return;
    editing = on;
    section.classList.toggle("is-editing", on);
    toggle.setAttribute("aria-checked", String(on));
    wins.forEach(function (w) { if (on) w.classList.remove("is-paused"); });
    mods.forEach(function (m) { if (m) (on ? m.enter : m.exit)(); });
    cancelAnimationFrame(raf); last = 0;
    if (on) raf = requestAnimationFrame(loop);
    syncTools();
  }
  toggle.addEventListener("click", function () { setEditing(!editing); });

  /* selección de ventana al estilo editor */
  function clearSel() { var any = false; wins.forEach(function (w) { if (w.classList.contains("is-selected")) any = true; w.classList.remove("is-selected"); }); return any; }
  section.addEventListener("click", function (e) {
    var win = e.target.closest(".ed-win");
    if (!win || e.target.closest("button")) return;
    if (editing && e.target.closest("svg")) return;
    var was = win.classList.contains("is-selected");
    clearSel();
    if (!was) win.classList.add("is-selected");
  });
  document.addEventListener("click", function (e) { if (!e.target.closest("#process .ed-win")) clearSel(); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { if (!clearSel() && editing) setEditing(false); return; }
    if ((e.key === "e" || e.key === "E") && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var t = e.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      var r = section.getBoundingClientRect();
      if (r.bottom < 80 || r.top > window.innerHeight - 80) return;
      setEditing(!editing);
    }
  });

  new MutationObserver(labels).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  labels();
})();


// 31. RECONOCIMIENTOS · Torre de premios (columnas con gravedad; ratón, dedo y teclado).
/* Reto: cada partida muestra una silueta por columnas. Los 8 premios se distribuyen
   en columnas; arrastra cualquiera a cualquier otra columna y los premios superiores
   bajan por gravedad. Sin física imprecisa: es jugable con el dedo en móvil. */

(() => {
  "use strict";

  if (typeof awards === "undefined") return;

  const COUNT = Math.min(8, awards.length);
  const columnsForViewport = () => window.matchMedia("(max-width: 760px)").matches ? 4 : 10;
  let COLS = columnsForViewport(); // 10 columnas en escritorio; 4 en móvil
  const ROWS = 5;      // filas visibles del tablero
  const MAXH = ROWS;   // una columna puede llenarse hasta el borde superior
  const FLOOR = 18;    // grosor del suelo
  const DRAG_PX = 6;   // umbral clic / arrastre

  /* Siluetas = altura de cada columna (suman 8, sin voladizos). */
  const SHAPES = [
    { id: "stairs", name: { es: "Escalera", en: "Staircase" }, h: [3, 2, 2, 1] },
    { id: "pyramid", name: { es: "Pirámide", en: "Pyramid" }, h: [1, 2, 3, 2] },
    { id: "towers", name: { es: "Dos torres", en: "Two towers" }, h: [3, 1, 1, 3] },
    { id: "pagoda", name: { es: "Pagoda", en: "Pagoda" }, h: [1, 3, 3, 1] },
    { id: "wall", name: { es: "Muro", en: "Wall" }, h: [2, 2, 2, 2] },
    { id: "tower", name: { es: "Torre", en: "Tower" }, h: [0, 4, 4, 0] },
    { id: "ramp", name: { es: "Rampa", en: "Ramp" }, h: [4, 2, 1, 1] },
  ];

  const COPY = {
    es: {
      title: "Torre<br><em>de premios.</em>",
      intro: "Cada partida te propone una figura: mira la silueta del fondo y mueve los 8 premios entre columnas hasta que la pila la copie. Pulsa un premio para ver su ficha.",
      hintMouse: "Arrastra un premio a cualquier columna: se apila encima · pulsa sin arrastrar para ver su ficha",
      hintTouch: "Arrastra un premio con el dedo a cualquier columna · toca sin arrastrar para ver su ficha",
      hintKey: "Teclado: flechas eligen el premio más próximo · Enter abre la ficha · Espacio agarra/suelta; al agarrar, ← → cambian de columna · Esc cancela",
      floors: "Cubos en su sitio", reset: "Nueva partida",
      kicker: "Reconocimiento", link: "Visitar página externa", close: "Cerrar ficha",
      stage: "Zona de juego: mueve los premios a cualquier columna para copiar la figura",
      done: "¡FIGURA COMPLETA!",
      reward: "🏗️ Figura completa: +10 monedas",
      faceLabel: (t) => `${t}. Pulsa para ver la ficha; arrastra a cualquier columna; Espacio para agarrarlo con el teclado.`,
      floorsMsg: (n) => `Figura «${shapeName()}»: ${n} de ${goal()} cubos en su sitio.`,
      grabbed: (t) => `${t} agarrado. Flechas ← → para elegir columna, Espacio para soltar.`,
      dropped: (t) => `${t} soltado.`,
      restarted: () => `Nueva figura: «${shapeName()}».`,
    },
    en: {
      title: "Tower<br><em>of awards.</em>",
      intro: "Each round gives you a figure: check the silhouette in the background and move the 8 awards between columns until the stack copies it. Click an award to read its card.",
      hintMouse: "Drag an award to any column: it stacks on top · click without dragging to see its card",
      hintTouch: "Drag an award with your finger to any column · tap without dragging to see its card",
      hintKey: "Keyboard: arrows select the nearest award in that direction · Enter opens its card · Space grabs/drops; while held, ← → change columns · Esc cancels",
      floors: "Blocks in place", reset: "New game",
      kicker: "Recognition", link: "Visit external page", close: "Close card",
      stage: "Play area: move awards to any column to copy the figure",
      done: "FIGURE COMPLETE!",
      reward: "🏗️ Figure complete: +10 coins",
      faceLabel: (t) => `${t}. Press to see the card; drag to any column; Space to grab it with the keyboard.`,
      floorsMsg: (n) => `Figure “${shapeName()}”: ${n} of ${goal()} blocks in place.`,
      grabbed: (t) => `${t} grabbed. Use ← → to pick a column, Space to drop.`,
      dropped: (t) => `${t} dropped.`,
      restarted: () => `New figure: “${shapeName()}”.`,
    },
  };

  const byId = (id) => document.getElementById(id);
  const root = byId("awards");
  const stage = byId("shelf-stage");
  const resetBtn = byId("shelf-reset");
  const countEl = byId("tw-count");
  const pipsEl = byId("tw-pips");
  const msgEl = byId("tw-msg");
  const cabinet = byId("shelf-cabinet");
  if (!root || !stage || !resetBtn || !countEl || !pipsEl || !msgEl || !cabinet) return;

  const lang = () => (document.documentElement.lang === "en" ? "en" : "es");
  const C = () => COPY[lang()];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const T = (text) => (lang() === "en" ? (translations[text] || text) : text);
  const descOf = (a) => (lang() === "en" ? (awardDescriptions[a.title] || a.description) : a.description);
  const mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  const reduced = () => !!(mq && mq.matches);
  const mk = (tag, cls) => { const n = document.createElement(tag); if (cls) n.className = cls; return n; };
  const game = () => window.pmmGame;

  /* ---------- Estado ---------- */
  let shape = null, target = Array(COLS).fill(0);
  let blocks = [];
  let stacks = Array.from({ length: COLS }, () => []);
  let colEls = [];
  let floorEl = null, ghost = null, detail = null;
  let openIdx = -1;
  let W = 0, H = 0, S = 0, x0 = 0, floorY = 0;
  let ready = false, won = false, zTop = 10;
  let drag = null, kb = null;

  const goal = () => target.reduce((a, b) => a + b, 0);
  const shapeName = () => (shape ? shape.name[lang()] : "");

  /* ---------- DOM ---------- */
  function buildDom() {
    floorEl = mk("div", "tw-floor");
    floorEl.setAttribute("aria-hidden", "true");
    ghost = mk("div", "tw-ghost");
    ghost.setAttribute("role", "img");
    colEls = Array.from({ length: COLS }, () => {
      const col = mk("div", "tw-col");
      col.setAttribute("aria-hidden", "true");
      return col;
    });
    blocks = awards.slice(0, COUNT).map((data, i) => {
      const el = mk("button", "tw-block");
      el.type = "button";
      el.dataset.i = String(i);
      el.dataset.tone = String(i % 8);
      el.innerHTML =
        `<span class="tw-inner">` +
          `<span class="tw-pic"><img src="${esc(data.image)}" alt="" draggable="false" decoding="async"></span>` +
          `<span class="tw-cap"><span class="tw-title"></span></span>` +
        `</span>`;
      return {
        i, el, data,
        titleEl: el.querySelector(".tw-title"),
        x: 0, y: -999, col: 0, row: 0, origCol: 0, dragging: false,
      };
    });
    stage.replaceChildren(floorEl, ...colEls, ghost, ...blocks.map((b) => b.el));

    detail = byId("tw-detail");
    if (!detail) {
      detail = mk("section", "tw-detail");
      detail.id = "tw-detail";
      cabinet.insertAdjacentElement("afterend", detail);
    }
    detail.hidden = true;
    detail.tabIndex = -1;
    detail.setAttribute("aria-live", "polite");
  }

  function paintBlock(b) {
    const c = C(), t = T(b.data.title);
    b.titleEl.textContent = t;
    b.el.setAttribute("aria-label", c.faceLabel(t));
  }

  /* ---------- Geometría ---------- */
  function measure() {
    const w = stage.clientWidth;
    if (!w) return false;
    const vh = window.innerHeight || 800;
    S = clamp(Math.min(Math.floor(w / COLS), Math.floor((vh * 0.96 - FLOOR) / ROWS)), 62, 220);
    W = w;
    x0 = Math.round((w - COLS * S) / 2);
    floorY = ROWS * S;
    H = floorY + FLOOR;
    stage.style.setProperty("--S", S + "px");
    stage.style.setProperty("--gx", x0 + "px");
    stage.style.setProperty("--gy", "0px");
    stage.style.height = H + "px";
    colEls.forEach((col, i) => {
      col.style.left = x0 + i * S + "px";
      col.style.width = S + "px";
      col.style.height = floorY + "px";
    });
    renderGhost();
    return true;
  }

  function renderGhost() {
    if (!ghost) return;
    ghost.replaceChildren();
    target.forEach((h, c) => {
      for (let r = 0; r < h; r++) {
        const d = mk("i");
        d.dataset.c = String(c);
        d.dataset.r = String(r);
        d.style.cssText = `left:${x0 + c * S}px;top:${floorY - (r + 1) * S}px;width:${S}px;height:${S}px`;
        ghost.appendChild(d);
      }
    });
    ghost.setAttribute("aria-label", (lang() === "en" ? "Target figure: " : "Figura objetivo: ") + shapeName());
    paintGhost();
  }

  function paintGhost() {
    ghost.querySelectorAll("i").forEach((d) => {
      const c = Number(d.dataset.c), r = Number(d.dataset.r);
      d.classList.toggle("is-ok", r < stacks[c].length);
    });
  }

  function setPos(b, x, y) {
    b.x = x; b.y = y;
    b.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
  }

  function layout() {
    stacks.forEach((stack, c) => stack.forEach((b, r) => {
      b.col = c; b.row = r;
      if (b.dragging) return;
      setPos(b, x0 + c * S, floorY - (r + 1) * S);
    }));
  }

  function layoutInstant() {
    stage.classList.add("is-instant");
    layout();
    void stage.offsetWidth;
    stage.classList.remove("is-instant");
  }

  /* ---------- Reglas ---------- */
  const filled = () => target.reduce((n, height, col) => n + Math.min(height, stacks[col].length), 0);
  const isSolved = () => target.every((height, col) => stacks[col].length === height);

  function pickShape() {
    const pool = SHAPES.filter((s) => !shape || s.id !== shape.id);
    shape = pool[Math.floor(Math.random() * pool.length)];
    const flip = Math.random() < 0.5;
    const heights = flip ? [...shape.h].reverse() : [...shape.h];
    target = Array(COLS).fill(0);
    const start = Math.floor((COLS - heights.length) / 2);
    heights.forEach((height, i) => { target[start + i] = height; });
  }

  function distribute() {
    do {
      stacks = Array.from({ length: COLS }, () => []);
      const order = [...blocks].sort(() => Math.random() - 0.5);
      order.forEach((b) => {
        const free = stacks.map((stack, col) => (stack.length < MAXH ? col : -1)).filter((col) => col >= 0);
        stacks[free[Math.floor(Math.random() * free.length)]].push(b);
      });
    } while (isSolved());
  }

  function spawn() {
    closeDetail({ back: false });
    pickShape();
    distribute();
    measure();
    won = false;
    root.classList.remove("is-complete");
    stage.classList.remove("is-complete");
    blocks.forEach((b) => { b.dragging = false; b.el.classList.remove("is-dragging", "is-grabbed"); });
    drag = null; kb = null;
    clearTargets();

    /* caen desde arriba, escalonados */
    stage.classList.add("is-instant");
    stacks.forEach((stack, col) => stack.forEach((b) => setPos(b, x0 + col * S, -S * (1.5 + b.i * 0.5))));
    void stage.offsetWidth;
    stage.classList.remove("is-instant");
    blocks.forEach((b) => { b.el.style.transitionDelay = reduced() ? "0ms" : b.i * 70 + "ms"; });
    layout();
    setTimeout(() => blocks.forEach((b) => { b.el.style.transitionDelay = ""; }), 1100);

    updateHud();
    msgEl.textContent = C().floorsMsg(filled());
  }

  function updateHud() {
    const f = filled();
    countEl.textContent = String(f);
    [...pipsEl.children].forEach((p, k) => p.classList.toggle("is-on", k < f));
    paintGhost();
    if (won && f < goal()) {
      won = false;
      root.classList.remove("is-complete");
      stage.classList.remove("is-complete");
    }
    return f;
  }

  function win() {
    won = true;
    const c = C();
    root.classList.add("is-complete");
    stage.classList.add("is-complete");
    msgEl.textContent = c.done;
    const G = game();
    if (G) {
      if (G.claim("tower", 10, c.reward)) G.confetti(40);
      G.unlock("tower");
    }
  }

  function afterMove() {
    const f = updateHud();
    if (f >= goal() && !won) win();
    else if (!won) msgEl.textContent = C().floorsMsg(f);
  }

  /* ---------- Acciones: coger y soltar ---------- */
  function clearTargets() { colEls.forEach((col) => col.classList.remove("is-target")); }
  function markTarget(col) { colEls.forEach((element, i) => element.classList.toggle("is-target", i === col)); }
  const colFromX = (cx) => clamp(Math.floor((cx - x0) / S), 0, COLS - 1);

  function lift(b) {
    b.origCol = b.col;
    stacks[b.col] = stacks[b.col].filter((item) => item !== b);
    b.dragging = true;
    b.el.style.zIndex = String(++zTop);
    layout(); // gravity pulls down the blocks above
  }

  function dropAt(b, col) {
    let dest = clamp(col, 0, COLS - 1);
    if (stacks[dest].length >= MAXH) {
      for (let distance = 1; distance < COLS; distance++) {
        if (dest - distance >= 0 && stacks[dest - distance].length < MAXH) { dest -= distance; break; }
        if (dest + distance < COLS && stacks[dest + distance].length < MAXH) { dest += distance; break; }
      }
    }
    b.dragging = false;
    stacks[dest].push(b);
    b.el.classList.remove("is-dragging", "is-grabbed");
    clearTargets();
    layout();
    msgEl.textContent = C().dropped(T(b.data.title));
    afterMove();
  }

  /* ---------- Ficha debajo del juego ---------- */
  function renderDetail(b) {
    const a = b.data, c = C();
    detail.innerHTML =
      `<button type="button" class="tw-detail-close" aria-label="${esc(c.close)}">×</button>` +
      `<div class="tw-detail-pic" data-tone="${b.i % 8}"><img src="${esc(a.image)}" alt=""></div>` +
      `<div class="tw-detail-copy">` +
        `<p class="tw-detail-kicker">${esc(c.kicker)} · ${String(b.i + 1).padStart(2, "0")}/${String(COUNT).padStart(2, "0")}</p>` +
        `<h3 class="tw-detail-title">${esc(T(a.title))}</h3>` +
        `<p class="tw-detail-cat">${esc(T(a.category))}</p>` +
        `<p class="tw-detail-desc">${esc(descOf(a))}</p>` +
        `<a class="button button-primary" href="${esc(a.url)}" target="_blank" rel="noreferrer">${esc(c.link)} ↗</a>` +
      `</div>`;
  }

  function openAward(b, { scroll = true } = {}) {
    if (!detail) return;
    openIdx = b.i;
    renderDetail(b);
    detail.hidden = false;
    detail.classList.remove("is-in");
    void detail.offsetWidth;
    detail.classList.add("is-in");
    blocks.forEach((x) => x.el.classList.toggle("is-selected", x === b));
    if (scroll) {
      requestAnimationFrame(() => {
        detail.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "start" });
      });
    }
  }

  function closeDetail({ back = true } = {}) {
    if (!detail || detail.hidden) return;
    const b = blocks[openIdx];
    detail.hidden = true;
    openIdx = -1;
    blocks.forEach((x) => x.el.classList.remove("is-selected"));
    if (back) {
      cabinet.scrollIntoView({ behavior: reduced() ? "auto" : "smooth", block: "end" });
      if (b) b.el.focus({ preventScroll: true });
    }
  }

  document.addEventListener("click", (e) => {
    if (detail && e.target.closest(".tw-detail-close") && detail.contains(e.target)) closeDetail();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && detail && !detail.hidden && !kb) closeDetail();
  });

  /* ---------- Puntero (ratón y táctil) ---------- */
  const local = (e) => {
    const r = stage.getBoundingClientRect();
    return { x: e.clientX - r.left - stage.clientLeft, y: e.clientY - r.top - stage.clientTop };
  };

  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const el = e.target.closest(".tw-block");
    if (!el || drag || kb) return;
    const b = blocks[Number(el.dataset.i)];
    const p = local(e);
    drag = { b, id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: p.x - b.x, oy: p.y - b.y, started: false };
    try { stage.setPointerCapture(e.pointerId); } catch { /* sin captura */ }
  });

  stage.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.started) {
      if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < DRAG_PX) return;
      drag.started = true;
      lift(drag.b);
      drag.b.el.classList.add("is-dragging");
      stage.classList.add("is-dragging");
    }
    const p = local(e), b = drag.b;
    const nx = clamp(p.x - drag.ox, 0, W - S);
    const ny = clamp(p.y - drag.oy, 0, floorY - S);
    setPos(b, nx, ny);
    markTarget(colFromX(nx + S / 2));
  });

  function endPress(e, cancelled) {
    if (!drag || e.pointerId !== drag.id) return;
    try { stage.releasePointerCapture(e.pointerId); } catch { /* sin captura */ }
    const d = drag;
    drag = null;
    stage.classList.remove("is-dragging");
    if (d.started) {
      dropAt(d.b, cancelled ? d.b.origCol : colFromX(d.b.x + S / 2));
    } else if (!cancelled && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < DRAG_PX) {
      openAward(d.b);
    }
  }
  stage.addEventListener("pointerup", (e) => endPress(e, false));
  stage.addEventListener("pointercancel", (e) => endPress(e, true));
  stage.addEventListener("contextmenu", (e) => { if (e.target.closest(".tw-block")) e.preventDefault(); });

  /* ---------- Teclado ---------- */
  function kbPlace() {
    setPos(kb.b, x0 + kb.col * S, 0);
    markTarget(kb.col);
  }
  function kbDrop(cancel) {
    if (!kb) return;
    const b = kb.b, col = cancel ? b.origCol : kb.col;
    kb = null;
    dropAt(b, col);
  }

  function focusNearestBlock(b, key) {
    const direction = {
      ArrowLeft: { x: -1, y: 0 },
      ArrowRight: { x: 1, y: 0 },
      ArrowUp: { x: 0, y: 1 },
      ArrowDown: { x: 0, y: -1 },
    }[key];
    if (!direction) return;

    const candidates = blocks.map((candidate) => {
      const dx = candidate.col - b.col;
      const dy = candidate.row - b.row;
      const forward = dx * direction.x + dy * direction.y;
      const lateral = Math.abs(dx * direction.y - dy * direction.x);
      return { candidate, forward, score: forward + lateral * 1.5 + lateral * lateral / (forward + 0.25) };
    }).filter((item) => item.candidate !== b && item.forward > 0)
      .sort((a, b2) => a.score - b2.score);

    if (candidates[0]) candidates[0].candidate.el.focus();
  }

  stage.addEventListener("keydown", (e) => {
    const el = e.target.closest(".tw-block");
    if (!el) return;
    const b = blocks[Number(el.dataset.i)];
    if (e.key === "Enter") {
      e.preventDefault();
      if (kb) kbDrop(false); else openAward(b);
    } else if (e.key === " ") {
      e.preventDefault();
      if (kb) kbDrop(false);
      else if (!drag) {
        kb = { b, col: b.col };
        lift(b);
        b.el.classList.add("is-grabbed");
        kbPlace();
        msgEl.textContent = C().grabbed(T(b.data.title));
      }
    } else if (e.key === "Escape" && kb) {
      e.preventDefault();
      e.stopPropagation();
      kbDrop(true);
    } else if (e.key.startsWith("Arrow")) {
      e.preventDefault();
      if (kb && kb.b === b) {
        if (e.key === "ArrowLeft") kb.col = clamp(kb.col - 1, 0, COLS - 1);
        else if (e.key === "ArrowRight") kb.col = clamp(kb.col + 1, 0, COLS - 1);
        kbPlace();
      } else if (!kb) {
        focusNearestBlock(b, e.key);
      }
    }
  });
  stage.addEventListener("keyup", (e) => { if (e.key === " ") e.preventDefault(); });

  /* ---------- Textos ---------- */
  function applyCopy() {
    const c = C();
    const h2 = root.querySelector("h2");
    const intro = root.querySelector(".section-intro");
    if (h2) h2.innerHTML = c.title;
    if (intro) intro.textContent = c.intro;
    const hm = root.querySelector(".shelf-hint-mouse");
    const ht = root.querySelector(".shelf-hint-touch");
    const hk = root.querySelector(".tw-hint-key");
    if (hm) hm.textContent = c.hintMouse;
    if (ht) ht.textContent = c.hintTouch;
    if (hk) hk.textContent = c.hintKey;
    root.querySelectorAll("[data-tw]").forEach((n) => { n.textContent = c[n.dataset.tw] || n.textContent; });
    resetBtn.textContent = c.reset;
    stage.setAttribute("aria-label", c.stage);
    if (ghost) ghost.setAttribute("aria-label", (lang() === "en" ? "Target figure: " : "Figura objetivo: ") + shapeName());
    blocks.forEach(paintBlock);
    if (openIdx >= 0 && blocks[openIdx]) renderDetail(blocks[openIdx]);
    if (ready) msgEl.textContent = won ? c.done : c.floorsMsg(filled());
  }

  function onResize() {
    const w = stage.clientWidth;
    if (!w) return;
    const nextCols = columnsForViewport();
    if (ready && nextCols !== COLS) {
      if (drag) { drag.b.dragging = false; drag = null; }
      if (kb) { kb.b.dragging = false; kb = null; }
      stage.classList.remove("is-dragging");
      COLS = nextCols;
      stacks = Array.from({ length: COLS }, () => []);
      colEls = Array.from({ length: COLS }, () => {
        const col = mk("div", "tw-col");
        col.setAttribute("aria-hidden", "true");
        return col;
      });
      stage.replaceChildren(floorEl, ...colEls, ghost, ...blocks.map((b) => b.el));
      shape = null;
      spawn();
      return;
    }
    if (ready && w === W) return;
    if (!ready) {
      ready = true;
      spawn();
      return;
    }
    if (drag && drag.started) { dropAt(drag.b, drag.b.origCol); drag = null; stage.classList.remove("is-dragging"); }
    if (kb) kbDrop(true);
    measure();
    layoutInstant();
  }

  function init() {
    buildDom();
    applyCopy();
    updateHud();

    resetBtn.addEventListener("click", () => {
      if (!ready) return;
      spawn();
      msgEl.textContent = C().restarted();
    });

    if ("ResizeObserver" in window) new ResizeObserver(onResize).observe(stage);
    window.addEventListener("resize", onResize);
    onResize();

    new MutationObserver(applyCopy).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();

/* EXPERIENCIA · Overworld con progreso de scroll y sellos "Stage Clear!". */
(() => {
  "use strict";
  const root = document.getElementById("experience-map");
  if (!root) return;

  /* Los informes recuperan los datos completos del bloque experiences. */
  const STAGES = [
    {
      act: "ACT I",
      status: "done",
      experience: experiences[0],
      kind: "course",
      lede: {
        es: "Estudios en Diseño y Desarrollo de Videojuegos con especialización en la rama de Diseño: de la idea inicial al proyecto completo y jugable.",
        en: "Game Design and Development studies specialising in the Design pathway: from the first idea to a complete, playable project.",
      },
      type: { es: "Formación", en: "Education" },
      flow: {
        es: ["Idea", "Prototipo", "Prueba", "Iteración"],
        en: ["Idea", "Prototype", "Playtest", "Iterate"],
      },
      example: {
        es: "Una mecánica de salto se monta primero con bloques grises. Si los testers fallan siempre el mismo hueco, se ajusta la distancia o el margen de error y se vuelve a probar antes de pensar en el arte.",
        en: "A jump mechanic is first built with grey blocks. If testers keep failing the same gap, the distance or the margin for error is adjusted and tested again before any art is considered.",
      },
      role: { es: "Diseño y Desarrollo de Videojuegos y Entornos Virtuales", en: "Game Design and Virtual Environments" },
      org: "UDIT",
      dates: "2022 — 2026",
      points: {
        es: [
          "Diseño de mecánicas, sistemas y niveles.",
          "Prototipos y pruebas de gameplay con Unity y Unreal.",
          "Proyectos completos en equipos multidisciplinares.",
        ],
        en: [
          "Mechanics, systems and level design.",
          "Prototypes and gameplay tests with Unity and Unreal.",
          "Full projects in multidisciplinary teams.",
        ],
      },
      challenge: {
        es: "Convertir ideas abstractas en prototipos jugables y justificar cada decisión de diseño con pruebas.",
        en: "Turning abstract ideas into playable prototypes and supporting each design decision with testing.",
      },
      result: {
        es: "Una base sólida para diseñar experiencias jugables y trabajar con perfiles de programación y arte.",
        en: "A strong foundation for designing playable experiences and working with programming and art profiles.",
      },
    },
    {
      act: "ACT II",
      status: "done",
      experience: experiences[3],
      kind: "work",
      lede: {
        es: "Prácticas diseñando escape rooms para grupos de jugadores reales: retos, recorridos, pistas y pruebas con público.",
        en: "Internship designing escape rooms for real groups of players: challenges, flows, clues and playtests with an audience.",
      },
      type: { es: "Prácticas", en: "Internship" },
      flow: {
        es: ["Reto", "Prueba con un grupo", "Observación", "Ajuste"],
        en: ["Challenge", "Group playtest", "Observation", "Adjustment"],
      },
      example: {
        es: "Si un grupo tarda demasiado en encontrar una pista, no se le explica nada: se observa por dónde busca, se cambia la pista de sitio o se hace más visible, y se prueba con el siguiente grupo.",
        en: "If a group takes too long to find a clue, nothing is explained to them: you watch where they search, move the clue or make it more visible, and test it with the next group.",
      },
      role: { es: "Prácticas diseñando Escape Rooms", en: "Escape Room Design Internship" },
      org: "Icarus Escape",
      dates: "2024 — 2025",
      points: {
        es: [
          "Diseño de retos, puzles físicos y recorridos.",
          "Pistas y sistemas de descubrimiento.",
          "Pruebas con grupos de jugadores reales.",
        ],
        en: [
          "Challenge, physical puzzle and flow design.",
          "Clues and discovery systems.",
          "Playtesting with real groups of players.",
        ],
      },
      challenge: {
        es: "Equilibrar dificultad y ritmo para grupos muy distintos, sin explicar nada a los jugadores.",
        en: "Balancing difficulty and pacing for very different groups, without explaining anything to players.",
      },
      result: {
        es: "Aprendí a observar cómo interpretan las pistas y a convertir ese feedback en mejoras concretas.",
        en: "I learned to observe how people read clues and to turn that feedback into concrete improvements.",
      },
    },
    {
      act: "ACT III",
      status: "done",
      experience: experiences[1],
      kind: "course",
      lede: {
        es: "Primer contacto con la IA aplicada: qué puede y qué no puede hacer cada herramienta, y cómo usarla con criterio en procesos creativos.",
        en: "First contact with applied AI: what each tool can and cannot do, and how to use it with judgement in creative processes.",
      },
      type: { es: "Curso", en: "Course" },
      flow: {
        es: ["Pregunta", "Prompt", "Respuesta", "Revisión"],
        en: ["Question", "Prompt", "Answer", "Review"],
      },
      example: {
        es: "Un buen prompt aporta contexto, límites y formato, y la respuesta siempre se revisa antes de usarla.",
        en: "A good prompt provides context, limits and format, and the answer is always reviewed before it is used.",
      },
      compare: {
        bad: { es: "Dame ideas para un juego.", en: "Give me ideas for a game." },
        good: {
          es: "Propón 5 mecánicas de puzle cooperativo para 2 jugadores, partidas de 10 minutos y sin texto en pantalla. Resume cada una en dos líneas.",
          en: "Suggest 5 co-op puzzle mechanics for 2 players, 10-minute sessions and no on-screen text. Summarise each in two lines.",
        },
      },
      role: { es: "Curso básico de IA Aplicada", en: "Basic Applied AI Course" },
      org: "UDIT",
      dates: "2024 — 2025",
      points: {
        es: [
          "Fundamentos de IA y Machine Learning.",
          "Diseño y optimización de prompts.",
          "Uso responsable y evaluación crítica de resultados.",
        ],
        en: [
          "AI and Machine Learning fundamentals.",
          "Prompt design and optimisation.",
          "Responsible use and critical evaluation of results.",
        ],
      },
      challenge: {
        es: "Entender qué puede y qué no puede hacer cada herramienta antes de integrarla en un proceso creativo.",
        en: "Understanding what each tool can and cannot do before bringing it into a creative process.",
      },
      result: {
        es: "La IA como herramienta de apoyo que necesita criterio, revisión y una intención clara.",
        en: "AI as a support tool that needs judgement, review and a clear intention.",
      },
    },
    {
      act: "ACT IV",
      status: "done",
      experience: experiences[2],
      kind: "course",
      lede: {
        es: "Uso práctico de la IA para analizar información, automatizar tareas y apoyar decisiones sin perder el control humano del proyecto.",
        en: "Practical use of AI to analyse information, automate tasks and support decisions without losing human control of the project.",
      },
      type: { es: "Curso", en: "Course" },
      flow: {
        es: ["Tarea repetitiva", "Automatizar", "Validar", "Decidir"],
        en: ["Repetitive task", "Automate", "Validate", "Decide"],
      },
      example: {
        es: "Clasificar con ayuda de IA los comentarios de unos playtests por tema (controles, dificultad, claridad). Antes de usar las conclusiones se revisa a mano una muestra, y la decisión final la toma la persona.",
        en: "Using AI to sort playtest comments by topic (controls, difficulty, clarity). Before using the conclusions, a sample is checked by hand, and the final decision is made by a person.",
      },
      role: { es: "Curso intermedio de IA Aplicada", en: "Intermediate Applied AI Course" },
      org: "UDIT",
      dates: "2025 — 2026",
      points: {
        es: [
          "Flujos de trabajo asistidos por IA.",
          "Automatización y análisis de datos.",
          "Detección de errores, sesgos y limitaciones.",
        ],
        en: [
          "AI-assisted workflows.",
          "Automation and data analysis.",
          "Spotting errors, bias and limitations.",
        ],
      },
      challenge: {
        es: "Automatizar y analizar sin perder la intención humana ni el control de las decisiones del proyecto.",
        en: "Automating and analysing without losing human intent or control over project decisions.",
      },
      result: {
        es: "Combinar automatización y análisis validando siempre los resultados antes de incorporarlos.",
        en: "Combining automation and analysis while always validating results before using them.",
      },
    },
  ];

  const TX = {
    es: { clear: "STAGE CLEAR!", goal: "Meta",
          contentCourse: "Contenido", contentWork: "Qué hice",
          descTitle: "Descripción", areasSub: "Qué se trabaja", doTitle: "Tareas en detalle", howTitle: "Cómo lo hice",
          challenge: "Reto principal", result: "Resultado",
          crTitle: "Reto y resultado", example: "Ejemplo práctico", flowLabel: "Cómo se trabaja",
          exampleNote: "Ejemplo ilustrativo del tipo de trabajo realizado en esta etapa.",
          bad: "Antes · prompt vago", good: "Después · prompt preciso",
          learned: "Lo que aprendí",
          imageMissing: "Imagen no disponible",
          goalHint: "Recorre todas las etapas para activar la moneda", goalDone: "Nivel completado",
          coin: "Recoger la moneda de meta", label: "Mapa de experiencia" },
    en: { clear: "STAGE CLEAR!", goal: "Finish line",
          contentCourse: "Content", contentWork: "What I did",
          descTitle: "Description", areasSub: "What is covered", doTitle: "Tasks in detail", howTitle: "How I did it",
          challenge: "Main challenge", result: "Result",
          crTitle: "Challenge and result", example: "Practical example", flowLabel: "How the work flows",
          exampleNote: "Illustrative example of the kind of work done in this stage.",
          bad: "Before · vague prompt", good: "After · precise prompt",
          learned: "What I learned",
          imageMissing: "Image unavailable",
          goalHint: "Explore every stage to activate the coin", goalDone: "Level complete",
          coin: "Collect the finish coin", label: "Experience map" },
  };

  /* Desplegable de la ficha (cerrado por defecto; recuerda si el usuario lo abrió). */
  const fold = (i, key, label, inner) =>
    `<details class="ov-fold ov-fold--${key}" data-fold="${i}:${key}"${opened.has(i + ":" + key) ? " open" : ""}>
       <summary><span class="ov-fold-title">${label}</span><i aria-hidden="true"></i></summary>
       <div class="ov-fold-body">${inner}</div>
     </details>`;

  const lang = () => (document.documentElement.lang === "en" ? "en" : "es");
  const pick = (v) => (v && typeof v === "object" ? (v[lang()] ?? v.es) : v);
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const mascotSrc = (moving = false) => {
    const mascot = window.pmmMascot?.();
    if (!mascot) return "";
    if (reducedMotion?.matches) return mascot.still;
    return moving ? mascot.pawnRun : mascot.pawnIdle;
  };

  const reached = new Set();
  const opened = new Set();
  let ov, fill, line, pawn, pawnImg, goalEl, goalCoin, nodes = [], stageEls = [], ys = [], ro = null;
  let lastPawnY = null, moving = false, stopTimer = 0;

  function syncMascot() {
    if (!pawnImg) return;
    const src = mascotSrc(moving);
    if (src && pawnImg.getAttribute("src") !== src) pawnImg.src = src;
    pawn.dataset.motion = moving ? "running" : "idle";
  }

  function setMoving(value) {
    moving = value;
    syncMascot();
  }

  function render() {
    const t = TX[lang()];
    const G = window.pmmGame;
    const goalDone = !!(G && G.has("goal"));

    const stages = STAGES.map((s, i) => {
      const experience = s.experience;
      const cls = ["ov-stage", reached.has(i) ? "is-cleared is-instant" : ""].join(" ").trim();
      const title = pick(experience.title);
      const li = (arr) => (arr || []).map((p) => `<li>${esc(p)}</li>`).join("");
      const points = li(pick(s.points));
      const learnedPoints = li(pick(experience.learnedPoints));
      const flow = (pick(s.flow) || []).map((p, k) => `<li><b>${k + 1}</b><span>${esc(p)}</span></li>`).join("");
      const compare = s.compare
        ? `<div class="ov-compare">
             <div class="ov-compare-item ov-compare-item--bad"><span>${t.bad}</span><p>${esc(pick(s.compare.bad))}</p></div>
             <div class="ov-compare-item ov-compare-item--good"><span>${t.good}</span><p>${esc(pick(s.compare.good))}</p></div>
           </div>`
        : "";

      const areas = li(pick(experience.areas).map((p) => String(p).replace(/\.$/, "")));
      const isWork = s.kind === "work";
      const exampleInner = `
          ${isWork ? "" : `<p class="ov-flow-label">${t.flowLabel}</p>`}
          <ol class="ov-flow">${flow}</ol>
          <p>${esc(pick(s.example))}</p>
          ${compare}
          <p class="ov-note">${t.exampleNote}</p>`;
      const crInner = `
          <div class="ov-duo">
            <div class="ov-mini ov-mini--challenge"><h5>${t.challenge}</h5><p>${esc(pick(s.challenge))}</p></div>
            <div class="ov-mini ov-mini--result"><h5>${t.result}</h5><p>${esc(pick(s.result))}</p></div>
          </div>`;
      const learnedInner = `<p>${esc(pick(experience.learned))}</p><ul class="ov-items ov-checks">${learnedPoints}</ul>`;

      /* Prácticas / trabajo: qué hice y cómo. Cursos y formación: descripción y lo aprendido. */
      const folds = (isWork
        ? [
            fold(i, "do", t.doTitle, `<ul class="ov-items">${areas}</ul>`),
            fold(i, "how", t.howTitle, exampleInner),
            fold(i, "cr", t.crTitle, crInner),
            fold(i, "le", t.learned, learnedInner),
          ]
        : [
            fold(i, "de", t.descTitle, `<p>${esc(pick(experience.description))}</p><p class="ov-sub">${t.areasSub}</p><ul class="ov-items">${areas}</ul>`),
            fold(i, "le", t.learned, learnedInner),
            fold(i, "ex", t.example, exampleInner),
          ]
      ).join("");

      return `
        <li class="${cls}" data-stage="${i}" data-kind="${isWork ? "work" : "course"}">
          <span class="ov-node" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
          <article class="ov-card">
            <header class="ov-card-head">
              <span class="ov-act">${esc(s.act)}</span>
              <span class="ov-type">${esc(pick(s.type))}</span>
              <span class="ov-stamp">${t.clear}</span>
            </header>
            <div class="ov-top">
              <figure class="ov-cover">
                <img src="${esc(experience.image)}" alt="${esc(title)}" loading="lazy" decoding="async">
                <span class="ov-cover-fallback" hidden>${t.imageMissing}</span>
              </figure>
              <div class="ov-top-info">
                <h3 class="ov-role">${esc(title)}</h3>
                <p class="ov-meta"><span class="ov-org">${esc(experience.organization)}</span><time>${esc(experience.date)}</time></p>
                <p class="ov-lede">${esc(pick(s.lede))}</p>
                <p class="ov-kicker">${isWork ? t.contentWork : t.contentCourse}</p>
                <ul class="ov-points">${points}</ul>
              </div>
            </div>
            <div class="ov-folds">${folds}</div>
          </article>
        </li>`;
    }).join("");

    root.innerHTML = `
      <div class="ov" role="group" aria-label="${esc(t.label)}">
        <div class="ov-track" aria-hidden="true">
          <span class="ov-line"></span><span class="ov-fill"></span>
          <span class="ov-pawn"><img alt="" src="${esc(mascotSrc())}"></span>
        </div>
        <ol class="ov-list">
          ${stages}
          <li class="ov-goal">
            <span class="ov-node" aria-hidden="true">🏁</span>
            <div class="ov-goal-box">
              <div><b>${t.goal}</b><small>${goalDone ? t.goalDone : t.goalHint}</small></div>
              <button type="button" class="ov-goal-coin" disabled aria-label="${esc(t.coin)}">🪙</button>
            </div>
          </li>
        </ol>
      </div>`;

    ov = root.querySelector(".ov");
    line = ov.querySelector(".ov-line");
    fill = ov.querySelector(".ov-fill");
    pawn = ov.querySelector(".ov-pawn");
    pawnImg = pawn.querySelector("img");
    goalEl = ov.querySelector(".ov-goal");
    goalCoin = ov.querySelector(".ov-goal-coin");
    nodes = [...ov.querySelectorAll(".ov-node")];
    stageEls = [...ov.querySelectorAll(".ov-stage")];
    clearTimeout(stopTimer);
    lastPawnY = null;
    const currentPawn = pawn;
    const currentPawnImg = pawnImg;
    currentPawnImg.addEventListener("error", () => {
      currentPawnImg.hidden = true;
      currentPawn.classList.add("is-missing");
    });
    currentPawnImg.addEventListener("load", () => {
      currentPawnImg.hidden = false;
      currentPawn.classList.remove("is-missing");
    });
    setMoving(false);
    ov.querySelectorAll(".ov-cover img").forEach((img) => {
      img.addEventListener("error", () => {
        img.hidden = true;
        img.nextElementSibling.hidden = false;
      }, { once: true });
    });

    ro?.disconnect();
    if ("ResizeObserver" in window) {
      ro = new ResizeObserver(() => { measure(); schedule(); });
      ro.observe(ov);
    }
    measure();
    update(true);
  }

  /* Posición vertical de cada nodo (centro) respecto al contenedor */
  function measure() {
    if (!ov) return;
    const r = ov.getBoundingClientRect();
    ys = nodes.map((n) => {
      const b = n.getBoundingClientRect();
      return b.top - r.top + b.height / 2;
    });
    const y0 = ys[0], yN = ys[ys.length - 1];
    line.style.top = y0 + "px";
    line.style.height = yN - y0 + "px";
    fill.style.top = y0 + "px";
  }

  /* El relleno y el peón siguen el scroll; nodos y sellos se "ganan" una vez */
  function update(instant = false) {
    if (!ov || !ys.length) return;
    const r = ov.getBoundingClientRect();
    const lineY = window.innerHeight * 0.62 - r.top;
    const y0 = ys[0], yN = ys[ys.length - 1];
    const f = clamp(lineY - y0, 0, yN - y0);

    fill.style.height = f + "px";
    const nextPawnY = y0 + f;
    pawn.style.top = nextPawnY + "px";
    if (!instant && lastPawnY !== null && Math.abs(nextPawnY - lastPawnY) > 0.5) {
      setMoving(true);
      clearTimeout(stopTimer);
      stopTimer = setTimeout(() => setMoving(false), reducedMotion?.matches ? 0 : 280);
    }
    lastPawnY = nextPawnY;

    stageEls.forEach((li, i) => {
      if (reached.has(i) || lineY < ys[i]) return;
      reached.add(i);
      if (instant) li.classList.add("is-instant");
      li.classList.add("is-cleared");
      window.pmmGame?.claim("flag:" + i, 2);
    });

    const ready = lineY >= yN && reached.size === STAGES.length;
    goalEl.classList.toggle("is-ready", ready);
    goalCoin.disabled = !ready || !!window.pmmGame?.has("goal");
    goalEl.classList.toggle("is-collected", !!window.pmmGame?.has("goal"));

    syncMascot();
  }

  let frame = 0;
  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => { frame = 0; update(); });
  }

  /* Moneda de meta (delegación: sobrevive a los re-render) */
  root.addEventListener("click", (e) => {
    if (e.target.closest(".ov-goal-coin")) {
      const G = window.pmmGame;
      if (!G || G.has("goal") || !goalEl.classList.contains("is-ready")) return;
      G.claim("goal", 10);
      G.unlock("goal");
      G.confetti(40);
      render();
    }
  });

  /* Recordar qué desplegables están abiertos (sobreviven al cambio de idioma) */
  root.addEventListener("toggle", (e) => {
    const d = e.target;
    if (!d.matches || !d.matches("details.ov-fold")) return;
    if (d.open) opened.add(d.dataset.fold); else opened.delete(d.dataset.fold);
    measure(); schedule();
  }, true);

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", () => { measure(); schedule(); });
  window.addEventListener("load", () => { measure(); update(); });
  window.addEventListener("pmm:mascot-changed", syncMascot);
  reducedMotion?.addEventListener?.("change", syncMascot);
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  render();
})();


/* CONTACTO · HOGUERA (formulario seguro, sin almacenar datos personales) */
(() => {
  'use strict';
  const section = document.getElementById('contact');
  if (!section || !section.classList.contains('savepoint')) return;

  /* ===== CONFIGURACIÓN ===== */
  // El correo se monta en JS para que los scrapers simples no lo lean del HTML.
  const EMAIL = ['p.menendezmoran', 'gmail.com'].join('@');
  // FormSubmit: tras la activación, sustituye EMAIL por el alias aleatorio que te den.
  const ENDPOINT = 'https://formsubmit.co/ajax/' + EMAIL;
  const LIMITS = {
    cooldownMs: 10 * 60 * 1000,   // mínimo entre dos envíos
    maxPerDay: 3,                 // máximo en 24 h
    windowMs: 24 * 60 * 60 * 1000,
    minFillMs: 3000,              // tiempo mínimo desde que se toca el formulario
    timeoutMs: 12000,
    maxLinks: 2,
  };
  const STORE_KEY = 'pmm:sp-sends'; // solo marcas de tiempo, nunca nombre, correo ni mensaje

  const COPY = {
    es: {
      tag: 'HOGUERA', bannerWide: 'Hoguera encendida',
      lead: 'Has llegado a la última hoguera del recorrido. Si tienes una idea, un prototipo a medias o un problema de diseño, acércate al fuego y empecemos una nueva misión en cooperativo.',
      mailLabel: 'Correo directo', copied: '✓ ¡Correo copiado!',
      linksLabel: 'Otros caminos', pending: 'pendiente',
      formTitle: 'Deja tu mensaje junto al fuego', fName: 'Nombre', fEmail: 'Correo', fMessage: 'Mensaje',
      submit: 'Descansar en la hoguera', sending: 'Guardando partida…',
      sIdle: 'Las brasas aguardan', sActive: 'Preparando conexión...',
      sSending: 'Guardando partida...', sSaved: 'Hoguera encendida', sError: 'Señal perdida. Inténtalo de nuevo.',
      privacy: 'Esta web no guarda tu mensaje: viaja por HTTPS directo a mi correo y el formulario se vacía al terminar.',
      errName: 'Escribe tu nombre (mínimo 2 caracteres).',
      errEmail: 'Revisa el correo: no parece válido.',
      errMsg: 'El mensaje es demasiado corto (mínimo 10 caracteres).',
      errLinks: 'Demasiados enlaces en el mensaje. Deja como máximo 2.',
      errWait: 'Espera unos segundos y vuelve a pulsar.',
      rateWait: (m) => `Ya enviaste un mensaje hace poco. Podrás enviar otro en ${m} min.`,
      rateDay: 'Has alcanzado el límite de mensajes de hoy. Inténtalo mañana o escribe directamente al correo.',
      errNetwork: (e) => `No se pudo enviar. Prueba de nuevo o escríbeme a ${e}.`,
      cvPrompt: 'El CV se abrirá en otra pestaña. ¿Quieres continuar?',
      doneTitle: 'Partida guardada', doneSub: 'Hoguera encendida',
      doneText: 'Mensaje enviado. Te responderé lo antes posible.',
      doneAgain: 'Escribir otro mensaje',
    },
    en: {
      tag: 'BONFIRE', bannerWide: 'Bonfire lit',
      lead: 'You have reached the last bonfire of the route. If you have an idea, a half-finished prototype or a design problem, come closer to the fire and let us start a new co-op quest.',
      mailLabel: 'Direct email', copied: '✓ Email copied!',
      linksLabel: 'Other paths', pending: 'pending',
      formTitle: 'Leave your message by the fire', fName: 'Name', fEmail: 'Email', fMessage: 'Message',
      submit: 'Rest at the bonfire', sending: 'Saving game…',
      sIdle: 'The embers wait', sActive: 'Preparing connection...',
      sSending: 'Saving game...', sSaved: 'Bonfire lit', sError: 'Signal lost. Please try again.',
      privacy: 'This site does not store your message: it travels over HTTPS straight to my inbox and the form is cleared afterwards.',
      errName: 'Enter your name (at least 2 characters).',
      errEmail: 'Check the email: it does not look valid.',
      errMsg: 'The message is too short (at least 10 characters).',
      errLinks: 'Too many links in the message. Keep it to 2 at most.',
      errWait: 'Wait a few seconds and press again.',
      rateWait: (m) => `You sent a message recently. You can send another in ${m} min.`,
      rateDay: 'You have reached the daily message limit. Try again tomorrow or write to the email directly.',
      errNetwork: (e) => `Could not send. Try again or write to me at ${e}.`,
      cvPrompt: 'The CV will open in another tab. Do you want to continue?',
      doneTitle: 'Game saved', doneSub: 'Bonfire lit',
      doneText: 'Message sent. I will get back to you as soon as I can.',
      doneAgain: 'Write another message',
    },
  };

  const q = (s) => section.querySelector(s);
  const form = q('#sp-form'), done = q('#sp-done'), errorBox = q('#sp-error');
  const submitBtn = q('#sp-submit'), statusText = q('#sp-status-text');
  const copyFeedback = q('#sp-copy-feedback');
  const mailLink = q('#sp-mail-addr'), cvLink = q('[data-cv-link]'), wideBanner = q('#sp-banner-wide');
  const fName = q('#sp-name'), fEmail = q('#sp-email'), fMsg = q('#sp-message'), fHoney = q('.sp-hp');

  const STATE_KEY = { idle: 'sIdle', active: 'sActive', sending: 'sSending', saved: 'sSaved', error: 'sError' };
  let state = 'idle', copied = false, sending = false, copyTimer = 0, bannerTimer = 0, startedAt = 0;
  let err = null; // { key, arg }
  const memorySends = [];

  const lang = () => (document.documentElement.lang === 'en' ? 'en' : 'es');
  const t = () => COPY[lang()];
  const pickText = (v, arg) => (typeof v === 'function' ? v(arg) : v);

  /* ===== Textos (siempre con textContent: nada del usuario entra como HTML) ===== */
  function render() {
    const c = t();
    section.querySelectorAll('[data-i18n]').forEach((n) => { if (c[n.dataset.i18n] != null) n.textContent = c[n.dataset.i18n]; });
    statusText.textContent = c[STATE_KEY[state]];
    copyFeedback.textContent = copied ? c.copied : '';
    submitBtn.textContent = sending ? c.sending : c.submit;
    if (err) errorBox.textContent = pickText(c[err.key], err.arg);
  }
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  function setState(next) {
    state = next;
    section.dataset.state = next;
    statusText.textContent = t()[STATE_KEY[next]];
  }
  function showError(key, arg, field) {
    err = { key, arg };
    errorBox.hidden = false;
    errorBox.textContent = pickText(t()[key], arg);
    [fName, fEmail, fMsg].forEach((f) => f.removeAttribute('aria-invalid'));
    if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); }
  }
  function clearError() {
    err = null;
    errorBox.hidden = true;
    [fName, fEmail, fMsg].forEach((f) => f.removeAttribute('aria-invalid'));
  }

  /* ===== Correo visible y copiar ===== */
  mailLink.href = 'mailto:' + EMAIL;
  mailLink.textContent = EMAIL;

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(EMAIL);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = EMAIL;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch { /* sin portapapeles */ }
      ta.remove();
    }
    copied = true;
    copyFeedback.classList.add('is-visible');
    render();
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => { copied = false; copyFeedback.classList.remove('is-visible'); render(); }, 2000);
  }
  mailLink.addEventListener('click', (event) => {
    event.preventDefault();
    copyEmail();
  });

  cvLink?.addEventListener('click', (event) => {
    if (!window.confirm(t().cvPrompt)) event.preventDefault();
  });

  section.querySelectorAll('.sp-links a[aria-disabled="true"]').forEach((a) =>
    a.addEventListener('click', (e) => e.preventDefault())
  );

  /* ===== Límite de envíos (solo marcas de tiempo, sin datos personales) ===== */
  function readSends() {
    const now = Date.now();
    let stored = [];
    try {
      const raw = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
      if (Array.isArray(raw)) stored = raw;
    } catch { /* almacenamiento bloqueado o corrupto */ }
    return [...stored, ...memorySends]
      .filter((n) => Number.isFinite(n) && n > now - LIMITS.windowMs && n <= now + 60000)
      .slice(-20);
  }
  function recordSend() {
    const now = Date.now();
    memorySends.push(now);
    try { localStorage.setItem(STORE_KEY, JSON.stringify([...readSends(), now].slice(-20))); } catch { /* ok */ }
  }
  function checkRate() {
    const sends = readSends();
    if (!sends.length) return null;
    const wait = Math.max(...sends) + LIMITS.cooldownMs - Date.now();
    if (wait > 0) return { key: 'rateWait', arg: Math.ceil(wait / 60000) };
    if (sends.length >= LIMITS.maxPerDay) return { key: 'rateDay' };
    return null;
  }

  /* ===== La hoguera reacciona al escribir ===== */
  form.addEventListener('focusin', () => {
    if (!startedAt) startedAt = Date.now();
    if (state === 'idle' || state === 'error') setState('active');
  });
  form.addEventListener('focusout', (e) => {
    if (form.contains(e.relatedTarget)) return;
    if (state === 'active') setState('idle');
  });

  /* ===== Saneado y validación ===== */
  const clean = (s) => String(s)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F\u200B-\u200F\u202A-\u202E\u2066-\u2069]/g, '')
    .trim();
  const EMAIL_RE = /^[^\s@<>()[\]\\,;:]{1,64}@[^\s@<>()[\]\\,;:]{1,190}\.[^\s@<>()[\]\\,;:]{2,}$/;

  function validate() {
    const name = clean(fName.value).replace(/[\r\n]+/g, ' ').slice(0, 80);
    const email = clean(fEmail.value).slice(0, 120);
    const message = clean(fMsg.value).slice(0, 2000);
    if (name.length < 2) return { error: ['errName', null, fName] };
    if (!EMAIL_RE.test(email)) return { error: ['errEmail', null, fEmail] };
    if (message.length < 10) return { error: ['errMsg', null, fMsg] };
    if ((message.match(/https?:\/\/|www\./gi) || []).length > LIMITS.maxLinks) return { error: ['errLinks', null, fMsg] };
    return { name, email, message };
  }

  /* ===== Envío ===== */
  function showDone() {
    form.hidden = true;
    done.hidden = false;
    setState('saved');
    render();
    // Banner grande sobre la sección
    wideBanner.classList.remove('is-on');
    void wideBanner.offsetWidth;
    wideBanner.classList.add('is-on');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => wideBanner.classList.remove('is-on'), 4400);
    q('#sp-done-title').focus({ preventScroll: true });
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (sending) return;

    // Trampa anti-bots: aparenta éxito pero no envía nada.
    if (fHoney.value) { form.reset(); showDone(); return; }

    // Un humano tarda más de unos segundos en rellenar el formulario.
    if (!startedAt || Date.now() - startedAt < LIMITS.minFillMs) { showError('errWait'); return; }

    const rate = checkRate();
    if (rate) { showError(rate.key, rate.arg); return; }

    const v = validate();
    if (v.error) { showError(...v.error); return; }

    clearError();
    sending = true;
    submitBtn.disabled = true;
    submitBtn.setAttribute('aria-busy', 'true');
    setState('sending');
    render();

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), LIMITS.timeoutMs);
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: v.name,
          email: v.email,
          message: v.message,
          _subject: 'Portfolio · ' + v.name.slice(0, 40),
          _template: 'box',
          _captcha: 'false',
          _honey: '',
        }),
        credentials: 'omit',
        referrerPolicy: 'strict-origin-when-cross-origin', // FormSubmit necesita el Referer
        cache: 'no-store',
        signal: controller.signal,
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data || String(data.success) !== 'true') throw new Error('send-failed');

      recordSend();
      form.reset();          // el formulario se vacía: no queda nada en pantalla
      startedAt = 0;
      showDone();
    } catch {
      showError('errNetwork', EMAIL);
      setState('error');
    } finally {
      clearTimeout(timer);
      sending = false;
      submitBtn.disabled = false;
      submitBtn.removeAttribute('aria-busy');
      render();
    }
  });

  /* ===== Escribir otro mensaje ===== */
  q('#sp-again').addEventListener('click', () => {
    form.reset();
    clearError();
    startedAt = 0;
    done.hidden = true;
    form.hidden = false;
    setState('idle');
    fName.focus();
  });

  render();
})();

/* Ajustes de idioma y fallback del retrato. */
(function () {
  "use strict";

  /* 1) Idioma */
  function applyLang() {
    var en = (document.documentElement.lang || "es").toLowerCase().indexOf("en") === 0;
    document.querySelectorAll("[data-es][data-en]").forEach(function (el) {
      var text = en ? el.getAttribute("data-en") : el.getAttribute("data-es");
      if (el.textContent !== text) el.textContent = text;
    });
  }
  applyLang();
  window.addEventListener("load", applyLang);
  new MutationObserver(function () { setTimeout(applyLang, 150); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  /* 2) Retrato */
  var img = document.querySelector(".cs-portrait-img");
  if (img && !img.getAttribute("src")) {
    var candidates = ["Imagenes/retrato.jpg", "Imagenes/retrato.webp", "Imagenes/retrato.png"];
    (function tryNext(i) {
      if (i >= candidates.length) return;
      var probe = new Image();
      probe.onload = function () { img.src = candidates[i]; }; // script.js quita "is-missing" al cargar
      probe.onerror = function () { tryNext(i + 1); };
      probe.src = candidates[i];
    })(0);
  }
})();

/* SOBRE MÍ · STREET FIGHTER: selector de enfoque y contador de golpes. */
(() => {
  "use strict";

  const section = document.getElementById("about");
  if (!section || !section.classList.contains("vs-select")) return;

  const q = (selector, root = section) => root.querySelector(selector);
  const qa = (selector, root = section) => [...root.querySelectorAll(selector)];
  const lang = () => (document.documentElement.lang === "en" ? "en" : "es");
  const pick = (items) => items[Math.floor(Math.random() * items.length)];

  const COPY = {
    es: {
      headline: "Diseño juegos donde la <em>historia</em> y las <em>reglas</em> se explican entre sí.",
      bio: "Me muevo entre {diseño}, {arte} y {código}: una buena idea no se entiende hasta que se puede tocar. Construyo algo pequeño, lo {pruebo} y lo ajusto con {feedback}.",
      meta: "1P START · 3 estilos",
      p1: "P1 · Pablo",
      hits: "GOLPES",
    },
    en: {
      headline: "I design games where <em>story</em> and <em>rules</em> explain each other.",
      bio: "I move between {design}, {art} and {code}: a good idea isn't understood until it can be touched. I build something small, {test} it and refine it with {feedback}.",
      meta: "1P START · 3 styles",
      p1: "P1 · Pablo",
      hits: "HITS",
    },
  };

  const HIT_WORDS = ["HIT!", "GREAT!", "COMBO!", "PERFECT!"];
  const highlight = (text) => text.replace(/\{(.+?)\}/g, '<mark class="vs-key">$1</mark>');

  /* ---------- Contador de golpes (se inyecta en el retrato) ---------- */
  const portrait = q("#cs-portrait");
  if (portrait && !q(".sf-combo", portrait)) {
    const badge = document.createElement("span");
    badge.className = "sf-combo";
    badge.setAttribute("aria-hidden", "true");
    portrait.appendChild(badge);
  }

  /* ---------- Textos ES/EN ---------- */
  function renderText() {
    const c = COPY[lang()];
    qa("[data-vs]").forEach((node) => {
      const value = c[node.dataset.vs];
      if (value == null) return;
      if (node.dataset.vs === "bio") node.innerHTML = highlight(value);
      else if (node.dataset.vs === "headline") node.innerHTML = value;
      else node.textContent = value;
    });
    const p1 = q(".vs-flash-p1");
    if (p1) p1.textContent = c.p1;
  }

  /* ---------- Cursor 1P sobre el estilo activo ---------- */
  const roster = q(".vs-roster");
  const cursor = q(".vs-cursor");
  const list = q("#about-focus");

  function placeCursor() {
    if (!roster || !cursor || !list) return;
    const active = list.querySelector('.cs-focus-btn[aria-checked="true"]');
    if (!active || !roster.offsetWidth || !active.offsetWidth) {
      cursor.classList.remove("is-ready");
      return;
    }
    const pad = 4;
    cursor.style.setProperty("--x", `${active.offsetLeft - pad}px`);
    cursor.style.setProperty("--y", `${active.offsetTop - pad}px`);
    cursor.style.setProperty("--w", `${active.offsetWidth + pad * 2}px`);
    cursor.style.setProperty("--h", `${active.offsetHeight + pad * 2}px`);
    if (!cursor.classList.contains("is-ready")) {
      cursor.style.transition = "none";
      void cursor.offsetWidth;
      cursor.classList.add("is-ready");
      requestAnimationFrame(() => { cursor.style.transition = ""; });
    }
  }

  if (list) {
    new MutationObserver(placeCursor).observe(list, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["aria-checked"],
    });
  }
  if (roster && "ResizeObserver" in window) new ResizeObserver(placeCursor).observe(roster);
  window.addEventListener("resize", placeCursor, { passive: true });
  window.addEventListener("load", placeCursor);
  if (document.fonts?.ready) document.fonts.ready.then(placeCursor);

  /* ---------- Aviso al cambiar de estilo ---------- */
  const flash = q(".vs-flash");
  const flashName = q(".vs-flash-name");
  const portraitCol = q(".cs-portrait-col");
  let lastFocus = section.dataset.focus;
  let flashTimer = 0;

  function playFlash() {
    if (!flash || !flashName) return;
    const active = list?.querySelector('.cs-focus-btn[aria-checked="true"] .cs-focus-name');
    flashName.textContent = active ? active.textContent.trim() : section.dataset.focus;
    flash.classList.remove("is-on");
    void flash.offsetWidth;
    flash.classList.add("is-on");
    if (portraitCol) {
      portraitCol.classList.remove("sf-struck");
      void portraitCol.offsetWidth;
      portraitCol.classList.add("sf-struck");
    }
    clearTimeout(flashTimer);
    flashTimer = setTimeout(() => {
      flash.classList.remove("is-on");
      portraitCol?.classList.remove("sf-struck");
    }, 1200);
  }

  new MutationObserver(() => {
    if (section.dataset.focus === lastFocus) return;
    lastFocus = section.dataset.focus;
    playFlash();
  }).observe(section, { attributes: true, attributeFilter: ["data-focus"] });

  /* ---------- Barra de vida, temporizador y golpes ---------- */
  const hud = portrait ? q(".sf-hud", portrait) : null;
  const timerEl = hud ? q(".sf-hud-timer", hud) : null;
  let hp = 100;
  let busy = false;
  let secs = 99;
  let tickId = 0;
  let combo = 0;
  let comboTimer = 0;
  let hitTimer = 0;

  const setHp = (value) => {
    hp = Math.max(0, Math.min(100, value));
    hud?.style.setProperty("--hpn", (hp / 100).toFixed(3));
  };
  const drawTimer = () => {
    if (timerEl) timerEl.textContent = String(secs).padStart(2, "0");
  };
  const startTimer = () => {
    if (tickId || !timerEl) return;
    tickId = setInterval(() => {
      secs = secs <= 0 ? 99 : secs - 1;
      drawTimer();
    }, 1000);
  };
  const stopTimer = () => {
    clearInterval(tickId);
    tickId = 0;
  };
  if (portrait && timerEl) {
    if ("IntersectionObserver" in window) {
      new IntersectionObserver((entries) =>
        entries.forEach((entry) => (entry.isIntersecting ? startTimer() : stopTimer())),
      ).observe(portrait);
    } else startTimer();
  }

  /* K.O.: la barra llega a 0 y se rellena con animación */
  function knockOut(target) {
    busy = true;
    const ko = document.createElement("span");
    ko.className = "sf-ko";
    ko.setAttribute("aria-hidden", "true");
    ko.textContent = "K.O.";
    target.appendChild(ko);
    target.classList.add("is-ko");
    setTimeout(() => {
      ko.remove();
      target.classList.remove("is-ko");
      hud?.classList.add("is-refilling");
      setHp(100);
      secs = 99;
      drawTimer();
      setTimeout(() => {
        hud?.classList.remove("is-refilling");
        busy = false;
        combo = 0;
      }, 1500);
    }, 1500);
  }

  document.addEventListener("click", (event) => {
    const target = event.target.closest?.(".cs-portrait");
    if (!target || !section.contains(target) || busy) return;

    const rect = target.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    combo += 1;
    const badge = q(".sf-combo", target);
    clearTimeout(comboTimer);
    comboTimer = setTimeout(() => {
      combo = 0;
      badge?.classList.remove("is-on");
    }, 1300);

    setHp(hp - (8 + Math.floor(Math.random() * 7)));
    const dead = hp <= 0;

    const fx = document.createElement("span");
    fx.className = "sf-hit";
    fx.style.setProperty("--x", `${x}px`);
    fx.style.setProperty("--y", `${y}px`);
    fx.textContent = dead ? "K.O.!" : pick(HIT_WORDS);
    target.appendChild(fx);
    setTimeout(() => fx.remove(), 600);

    target.classList.add("sf-hitflash");
    clearTimeout(hitTimer);
    hitTimer = setTimeout(() => target.classList.remove("sf-hitflash"), 110);

    if (badge && combo >= 2) {
      badge.textContent = `${combo} ${COPY[lang()].hits}`;
      badge.classList.add("is-on");
    }
    if (dead) knockOut(target);
  });

  /* ---------- Atajos 1 / 2 / 3 (solo con la sección en pantalla) ---------- */
  document.addEventListener("keydown", (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (!/^[1-3]$/.test(event.key)) return;
    const target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    const rect = section.getBoundingClientRect();
    if (rect.bottom < 120 || rect.top > window.innerHeight - 120) return;
    const button = qa(".cs-focus-btn", list)[Number(event.key) - 1];
    if (button) button.click();
  });

  /* ---------- Arranque y cambio de idioma ---------- */
  const init = () => {
    lastFocus = section.dataset.focus;
    renderText();
    placeCursor();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  new MutationObserver(() => {
    renderText();
    placeCursor();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();

/* ============================================================================
   RETRATO ANIMADO · SOBRE MÍ  (versión corregida)
   Correcciones respecto a la versión anterior:
     1. Ya no depende de "prefers-reduced-motion": el resto de la web fuerza las
        animaciones siempre activas y este bloque las dejaba congeladas.
     2. Cada frame se convierte a una celda lógica de 72x128 y se dibuja con
        escala entera: los píxeles quedan nítidos y todos del mismo tamaño.
     3. El centrado ya no usa la caja completa de la pose (eso desplazaba el
        cuerpo hacia el lado contrario al golpe): se ancla a los pies y se limita.
     4. El lienzo tiene margen lateral, así los brazos extendidos no se recortan.
     5. Si el navegador bloquea getImageData (abriendo la web con file://), la
        animación sigue funcionando en lugar de caer al marcador de posición.
   ============================================================================ */
(() => {
  "use strict";

  const section = document.getElementById("about");
  const portrait = document.getElementById("cs-portrait");
  const canvas = portrait?.querySelector(".cs-sprite");
  if (!section || !portrait || !canvas) return;
  const ctx = canvas.getContext("2d");

  /* ---------- Datos de las hojas ---------- */
  const CELL_W = 72;
  const CELL_H = 128;
  const COLS = 4;
  const MAX_FRAMES = 12;
  const PAD = 16;          // margen lateral lógico para brazos/golpes
  const BASE = 127;        // línea de suelo
  const SHEETS = {
    idle: { src: "Imagenes/sprites/idle.png", frames: null },
    hit: { src: "Imagenes/sprites/hit.png", frames: null },
    hit2: { src: "Imagenes/sprites/Hit 2.png", frames: null },
    hit3: { src: "Imagenes/sprites/Hit 3.png", frames: null },
    defeat: { src: "Imagenes/sprites/defeat.png", frames: null },
  };

  /* ---------- Secuencias: [hoja, frame, milisegundos] ---------- */
  const seq = (sheet, ms) => ms.map((t, i) => [sheet, i, t]);
  const IDLE = seq("idle", [110, 110, 120, 120, 130, 130, 120, 120, 130, 130, 120, 120]);
  const HIT_TIMINGS = [70, 70, 80, 80, 85, 85, 90, 90, 90, 90, 100, 110];
  const HIT_SHEETS = ["hit", "hit2", "hit3"];
  const hitSequence = (sheet) => seq(sheet, HIT_TIMINGS);

  let hitBag = [];
  let lastHitSheet = "";
  const refillHitBag = () => {
    hitBag = [...HIT_SHEETS];
    for (let i = hitBag.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [hitBag[i], hitBag[j]] = [hitBag[j], hitBag[i]];
    }
    if (hitBag.length > 1 && hitBag[0] === lastHitSheet) {
      [hitBag[0], hitBag[1]] = [hitBag[1], hitBag[0]];
    }
  };
  const nextHitSheet = () => {
    if (!hitBag.length) refillHitBag();
    lastHitSheet = hitBag.shift();
    return lastHitSheet;
  };

  const DEFEAT = seq("defeat", [80, 85, 90, 95, 100, 105, 105, 105, 105, 105, 110, 130]);
  const BREATH = [["defeat", 10, 380], ["defeat", 11, 380]];
  const RISE = [11, 10, 9, 8, 7, 6, 5, 4, 3, 2, 1, 0].map((i) => ["defeat", i, 80]);

  /* El resto de la web fuerza las animaciones siempre activas. */
  const isReduced = () => false;

  /* ---------- Reproductor ---------- */
  let mode = "idle";   // idle | hit | defeat | rise
  let steps = IDLE;
  let loop = true;
  let step = 0;
  let elapsed = 0;
  let last = 0;
  let rafId = 0;
  let scale = 3;
  let ready = false;

  function play(nextMode, nextSteps, { loopIt = false, from = 0 } = {}) {
    mode = nextMode;
    steps = nextSteps;
    loop = loopIt;
    step = from;
    elapsed = 0;
    draw();
    kick();
  }

  function goIdle() {
    play("idle", IDLE, { loopIt: true });
  }

  function advance() {
    step += 1;
    if (step < steps.length) return;
    if (mode === "hit" || mode === "rise") return goIdle();
    if (mode === "defeat") return play("defeat", BREATH, { loopIt: true });
    step = 0; // idle / respiración: bucle
  }

  function frame(now) {
    rafId = 0;
    if (document.hidden) { last = 0; return; }
    if (!last) last = now;
    elapsed += Math.min(now - last, 100);
    last = now;
    let guard = 0;
    while (elapsed >= steps[step][2] && guard++ < 8) {
      elapsed -= steps[step][2];
      advance();
    }
    draw();
    kick();
  }

  function kick() {
    if (!rafId && ready && !document.hidden) rafId = requestAnimationFrame(frame);
  }

  /* ---------- Dibujo ---------- */
  function draw() {
    if (!ready) return;
    const [sheetName, index] = steps[Math.min(step, steps.length - 1)];
    const f = SHEETS[sheetName]?.frames?.[index];
    if (!f) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Sombra en el suelo, en píxeles lógicos.
    ctx.fillStyle = "rgba(0, 0, 0, 0.38)";
    const cx = PAD + CELL_W / 2;
    [[-26, 52], [-31, 62], [-26, 52]].forEach(([dx, w], i) => {
      ctx.fillRect((cx + dx) * scale, (BASE - 1 + i) * scale, w * scale, scale);
    });

    // Se dibuja desde la resolución original de la hoja (sin reducirla antes).
    // Con ratio entero (p. ej. 1:1) no se suaviza; si no, se suaviza para no
    // generar píxeles desiguales.
    const ratio = (CELL_W * scale) / f.canvas.width;
    ctx.imageSmoothingEnabled = !Number.isInteger(Math.round(ratio * 1000) / 1000);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      f.canvas,
      0, 0, f.canvas.width, f.canvas.height,
      PAD * scale, 0, CELL_W * scale, CELL_H * scale,
    );
  }

  /* ---------- Tamaño: escala entera ---------- */
  const caption = portrait.querySelector(".cs-id");

  function resize() {
    const box = portrait.getBoundingClientRect();
    if (!box.height) return;
    const capH = caption ? caption.getBoundingClientRect().height : 0;
    const bottom = Math.round(capH * 0.5);
    const room = box.height - bottom - 8;
    const next = Math.max(
      2,
      Math.min(6, Math.floor(room / CELL_H), Math.floor(box.width / (CELL_W + PAD * 2))),
    );
    portrait.style.setProperty("--sprite-bottom", `${bottom}px`);
    const w = (CELL_W + PAD * 2) * next;
    const h = CELL_H * next;
    if (next !== scale || canvas.width !== w || canvas.height !== h) {
      scale = next;
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    }
    draw();
  }

  /* ---------- Carga y preparación de frames ---------- */
  const loadImage = (src) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    });

  function buildFrames(img) {
    // Detecta el factor de exportación real (3x, 1x…) de la hoja.
    const ss = img.naturalWidth / (COLS * CELL_W);
    const cw = Math.round(CELL_W * ss);
    const ch = Math.round(CELL_H * ss);
    const rows = Math.max(1, Math.floor(img.naturalHeight / ch));
    const total = Math.min(MAX_FRAMES, rows * COLS);
    const out = [];
    for (let i = 0; i < total; i += 1) {
      const c = document.createElement("canvas");
      c.width = cw;
      c.height = ch;
      const x = c.getContext("2d");
      x.imageSmoothingEnabled = false;
      x.drawImage(img, (i % COLS) * cw, Math.floor(i / COLS) * ch, cw, ch, 0, 0, cw, ch);
      out.push({ canvas: c });
    }
    return out;
  }

  Promise.all(
    Object.values(SHEETS).map((s) =>
      loadImage(s.src).then((img) => { s.frames = buildFrames(img); }),
    ),
  )
    .then(() => {
      ready = true;
      portrait.classList.remove("is-missing");
      portrait.classList.add("has-sprite");
      portrait.closest(".cs-portrait-col")?.classList.add("is-visible");
      resize();
      goIdle();
    })
    .catch(() => {
      portrait.classList.add("is-missing");
      canvas.hidden = true;
    });

  /* ---------- Reacciones ---------- */
  document.addEventListener("click", (event) => {
    const target = event.target.closest?.(".cs-portrait");
    if (target !== portrait || !ready) return;
    if (mode === "defeat" || mode === "rise") return;
    if (portrait.classList.contains("is-ko")) return;
    const hitSheet = nextHitSheet();
    // En cadena: salta la guardia inicial para que el combo se sienta seguido.
    play("hit", hitSequence(hitSheet), { from: mode === "hit" ? 1 : 0 });
  });

  // K.O.: script.js añade .is-ko al llegar la vida a 0 y lo quita al terminar.
  new MutationObserver(() => {
    const ko = portrait.classList.contains("is-ko");
    if (!ready) return;
    if (ko && mode !== "defeat") play("defeat", DEFEAT);
    else if (!ko && mode === "defeat") play("rise", RISE);
  }).observe(portrait, { attributes: true, attributeFilter: ["class"] });

  /* ---------- Rendimiento y accesibilidad ---------- */
  document.addEventListener("visibilitychange", () => { last = 0; kick(); });
  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(resize);
    ro.observe(portrait);
    if (caption) ro.observe(caption);
  } else window.addEventListener("resize", resize);

  const setLabel = () =>
    canvas.setAttribute(
      "aria-label",
      document.documentElement.lang === "en"
        ? "Animated pixel-art portrait of Pablo. Click it to hit him."
        : "Retrato animado en pixel art de Pablo. Haz clic para golpearlo.",
    );
  setLabel();
  new MutationObserver(setLabel).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();


/* INVESTIGACIÓN · PUESTO DE INSPECCIÓN (guiño a Paper, Please)
   Observa el DOM que genera renderDocuments() y le añade cartel de cabina,
   sellos APROBADO / DENEGADO, citaciones y el botón ¡Siguiente!. */
(() => {
  "use strict";

  const section = document.getElementById("documents");
  const grid = document.getElementById("documents-grid");
  const toolbar = document.getElementById("documents-toolbar");
  if (!section || !grid || !toolbar) return;

  const lang = () => (document.documentElement.lang === "en" ? "en" : "es");

  const COPY = {
    es: {
      sign: "DOCUMENTOS, POR FAVOR",
      sub: "Puesto de inspección · Investigación",
      date: "23.11.1982",
      day: "DÍA 1",
      reviewed: "REVISADOS",
      citations: "CITACIONES",
      ruleTag: "NORMA DEL DÍA",
      ruleText: (r) => `Sella <span class="pp-ok">APROBADO</span> si <strong>${r}</strong>; <span class="pp-no">DENEGADO</span> si no.`,
      ruleReminder: "NORMA",
      flag: "REVISAR",
      winTitle: "★ ¡JORNADA COMPLETADA! ★",
      winText: "Todos los expedientes sellados sin una sola citación. Buen trabajo, inspector. ¡Gloria a Pablousky!",
      warnTitle: "JORNADA TERMINADA CON CITACIONES",
      warnText: (n) => `Has revisado todos los expedientes, pero ${n === 1 ? "hay 1 sello incorrecto" : `hay ${n} sellos incorrectos`}. Revisa tus sellos y vuelve a sellar los que no cumplan la norma del día.`,
      next: "¡SIGUIENTE!",
      done: "FIN DE LA JORNADA · GLORIA A PABLOUSKY",
      stampLabel: "SELLAR EXPEDIENTE",
      ok: "APROBADO",
      no: "DENEGADO",
      markSub: "ADMISIÓN · 23.11.82",
      coins: "🛂 Jornada completada: +5 monedas",
    },
    en: {
      sign: "DOCUMENTS, PLEASE",
      sub: "Inspection booth · Research",
      date: "23.11.1982",
      day: "DAY 1",
      reviewed: "REVIEWED",
      citations: "CITATIONS",
      ruleTag: "RULE OF THE DAY",
      ruleText: (r) => `Stamp <span class="pp-ok">APPROVED</span> if <strong>${r}</strong>; <span class="pp-no">DENIED</span> if not.`,
      ruleReminder: "RULE",
      flag: "CHECK",
      winTitle: "★ SHIFT COMPLETE! ★",
      winText: "Every file stamped without a single citation. Great work, inspector. Glory to Pablousky!",
      warnTitle: "SHIFT ENDED WITH CITATIONS",
      warnText: (n) => `You have reviewed every file, but ${n === 1 ? "1 stamp is wrong" : `${n} stamps are wrong`}. Check your stamps and stamp again the files that do not meet the rule of the day.`,
      next: "NEXT!",
      done: "END OF SHIFT · GLORY TO PABLOUSKY",
      stampLabel: "STAMP FILE",
      ok: "APPROVED",
      no: "DENIED",
      markSub: "ADMISSIONS · 23.11.82",
      coins: "🛂 Shift complete: +5 coins",
    },
  };
  const t = () => COPY[lang()];

  const marks = new Map(); // índice de expediente -> { v, x, y, r, ok }
  const rand = (a, b) => a + Math.random() * (b - a);
  const total = () => parseInt(document.getElementById("documents-count")?.textContent, 10) || 7;

  /* Sonido breve de sello (solo tras un clic del usuario) */
  let audio = null;
  function thunk() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const now = audio.currentTime;
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(120, now);
      osc.frequency.exponentialRampToValueAtTime(40, now + 0.12);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain).connect(audio.destination);
      osc.start(now);
      osc.stop(now + 0.16);
    } catch {
      /* sin audio */
    }
  }

  /* Campanilla de ventanilla para ¡Siguiente! */
  function bell() {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      const now = audio.currentTime;
      [[1318.5, 0.13], [1975.5, 0.07]].forEach(([freq, vol], i) => {
        const osc = audio.createOscillator();
        const gain = audio.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(vol, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5 + i * 0.12);
        osc.connect(gain).connect(audio.destination);
        osc.start(now);
        osc.stop(now + 0.7);
      });
    } catch {
      /* sin audio */
    }
  }

  /* NORMA DEL DÍA: se elige al azar al cargar la página entre las normas que dejan
     al menos un expediente aprobado y otro denegado con los datos actuales. */
  const RULES = [
    { id: "pdf", field: "format", test: (d) => /pdf/i.test(d.format || ""),
      es: "el formato incluye PDF", en: "the format includes PDF" },
    { id: "nopdf", field: "format", test: (d) => !/pdf/i.test(d.format || ""),
      es: "el formato NO incluye PDF", en: "the format does NOT include PDF" },
    { id: "gif", field: "format", test: (d) => /gif/i.test(d.format || ""),
      es: "el formato incluye GIF", en: "the format includes GIF" },
    { id: "multi", field: "format", test: (d) => String(d.format || "").includes("/"),
      es: "combina dos formatos (el formato contiene «/»)", en: "combines two formats (the format contains “/”)" },
    { id: "single", field: "format", test: (d) => !String(d.format || "").includes("/"),
      es: "usa un único formato (el formato no contiene «/»)", en: "uses a single format (the format has no “/”)" },
    { id: "research", field: "category", test: (d) => d.category === "research",
      es: "su categoría es Experimentos", en: "its category is Experiments" },
    { id: "noresearch", field: "category", test: (d) => d.category !== "research",
      es: "su categoría NO es Experimentos", en: "its category is NOT Experiments" },
    { id: "design", field: "category", test: (d) => d.category === "gameplay" || d.category === "systems",
      es: "su categoría es Gameplay o Sistemas", en: "its category is Gameplay or Systems" },
    { id: "even", field: "code", test: (d, i) => (i + 1) % 2 === 0,
      es: "su código es PAR", en: "its code is EVEN" },
    { id: "odd", field: "code", test: (d, i) => (i + 1) % 2 === 1,
      es: "su código es IMPAR", en: "its code is ODD" },
  ];

  function pickRule() {
    const n = typeof documents !== "undefined" ? documents.length : 0;
    const usable = RULES.filter((r) => {
      const pass = documents.filter((d, i) => r.test(d, i)).length;
      return pass >= 1 && pass < n;
    });
    const pool = usable.length ? usable : RULES;
    let last = "";
    try { last = sessionStorage.getItem("pp-last-rule") || ""; } catch { /* sin almacenamiento */ }
    const fresh = pool.filter((r) => r.id !== last);
    const chosen = (fresh.length ? fresh : pool)[Math.floor(Math.random() * (fresh.length ? fresh.length : pool.length))];
    try { sessionStorage.setItem("pp-last-rule", chosen.id); } catch { /* sin almacenamiento */ }
    return chosen;
  }
  const rule = pickRule();
  const meets = (idx) => Boolean(documents[idx] && rule.test(documents[idx], idx));

  /* Cartel de la cabina */
  const booth = document.createElement("div");
  booth.className = "pp-booth";
  booth.setAttribute("role", "region");
  toolbar.insertAdjacentElement("beforebegin", booth);

  const EMBLEM = `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M32 4 56 14v18c0 14-10 24-24 28C18 56 8 46 8 32V14z" fill="#b3261e" stroke="#14150f" stroke-width="3"/><path d="M32 4 56 14v18c0 14-10 24-24 28z" fill="#2f7d3a" opacity=".55"/><path d="m32 18 4.4 9 9.9 1.4-7.2 7 1.7 9.8L32 40.5l-8.8 4.7 1.7-9.8-7.2-7 9.9-1.4z" fill="#c9a84a" stroke="#14150f" stroke-width="2" stroke-linejoin="round"/></svg>`;

  function renderBooth() {
    const c = t();
    booth.setAttribute("aria-label", c.sign);
    booth.innerHTML =
      `<div class="pp-emblem">${EMBLEM}</div>` +
      `<div class="pp-sign"><b>${c.sign}</b><span>${c.sub}</span></div>` +
      `<div class="pp-stats" aria-live="polite">` +
        `<span>${c.date}</span><span>${c.day}</span>` +
        `<span>${c.reviewed} <b class="pp-rev">0/0</b></span>` +
        `<span class="pp-cit">${c.citations} <b class="pp-citn">0</b></span>` +
      `</div>` +
      `<div class="pp-rule" role="note">` +
        `<span class="pp-rule-tag">${c.ruleTag}</span>` +
        `<p class="pp-rule-text">${c.ruleText(rule[lang()])}</p>` +
      `</div>`;
    updateBooth();
  }

  let rewarded = false;
  function updateBooth() {
    const c = t();
    const done = marks.size;
    const cit = [...marks.values()].filter((m) => !m.ok).length;
    const tot = total();
    const rev = booth.querySelector(".pp-rev");
    const citn = booth.querySelector(".pp-citn");
    if (rev && rev.textContent !== `${done}/${tot}`) rev.textContent = `${done}/${tot}`;
    if (citn && citn.textContent !== String(cit)) citn.textContent = String(cit);
    const finished = done >= tot && tot > 0;
    booth.classList.toggle("is-done", finished);

    /* Mensaje de fin de jornada, justo encima del botón ¡Siguiente! */
    const note = grid.querySelector(".pp-nextbar .pp-done");
    if (note) {
      const state = !finished ? "" : cit === 0 ? "win" : "warn";
      const key = `${state}|${cit}|${lang()}`;
      if (note.dataset.key !== key) {
        note.dataset.key = key;
        note.className = "pp-done" + (state ? ` pp-done--${state}` : "");
        note.hidden = !state;
        note.innerHTML =
          state === "win" ? `<b>${c.winTitle}</b><span>${c.winText}</span>`
          : state === "warn" ? `<b>${c.warnTitle}</b><span>${c.warnText(cit)}</span>`
          : "";
      }
    }
    const signB = booth.querySelector(".pp-sign b");
    const want = finished ? c.done : c.sign;
    if (signB && signB.textContent !== want) signB.textContent = want;
    if (finished && !rewarded) {
      rewarded = true;
      window.pmmGame?.claim?.("pp_day", 5, c.coins);
    }
  }

  /* Expediente abierto: barra de sellos y marca */
  function currentIndex(paper) {
    const code = paper.querySelector(".dx-tab-code")?.textContent || "";
    const n = parseInt(code.replace(/\D/g, ""), 10);
    return Number.isFinite(n) ? n - 1 : -1;
  }

  function buildMark(m) {
    const c = t();
    const el = document.createElement("div");
    el.className = `pp-mark pp-mark--${m.v}`;
    el.dataset.v = m.v;
    el.setAttribute("aria-hidden", "true");
    el.style.setProperty("--x", `${m.x}%`);
    el.style.setProperty("--y", `${m.y}%`);
    el.style.setProperty("--r", `${m.r}deg`);
    el.innerHTML = `<b>${m.v === "ok" ? c.ok : c.no}</b><small>${c.markSub}</small>`;
    return el;
  }

  function enhanceSheet() {
    const paper = grid.querySelector("#dx-sheet .dx-paper");
    if (!paper) return;
    const idx = currentIndex(paper);
    if (idx < 0) return;
    const c = t();

    /* ¡Siguiente!: justo debajo del documento que está abierto */
    const host = paper.parentElement;
    let nextbar = host.querySelector(".pp-nextbar");
    if (!nextbar) {
      nextbar = document.createElement("div");
      nextbar.className = "pp-nextbar";
      nextbar.innerHTML = `<p class="pp-done" role="status" hidden></p><button type="button" class="pp-next" data-pp-next></button>`;
      paper.insertAdjacentElement("afterend", nextbar);
    }
    const nextBtn = nextbar.querySelector(".pp-next");
    if (nextBtn.textContent !== c.next) nextBtn.textContent = c.next;

    if (!paper.querySelector(".pp-stampbar")) {
      const bar = document.createElement("div");
      bar.className = "pp-stampbar";
      bar.innerHTML =
        `<p class="pp-stampbar-rule"><b>${c.ruleReminder}:</b> ${c.ruleText(rule[lang()])}</p>` +
        `<span class="pp-stampbar-label">${c.stampLabel}</span>` +
        `<button type="button" class="pp-stamp-btn" data-v="ok">${c.ok}</button>` +
        `<button type="button" class="pp-stamp-btn" data-v="no">${c.no}</button>`;
      paper.appendChild(bar);
    }

    const m = marks.get(idx);
    const existing = paper.querySelector(".pp-mark");
    if (!m) {
      existing?.remove();
      return;
    }
    if (!existing || existing.dataset.v !== m.v) {
      existing?.remove();
      paper.appendChild(buildMark(m));
    }
  }

  function tagItems() {
    const c = t();
    /* Con todos los expedientes sellados, se marca en el índice cuáles tienen el sello erróneo */
    const finished = marks.size >= total() && total() > 0;
    grid.querySelectorAll(".dx-item").forEach((item) => {
      const idx = Number(item.dataset.dxIndex);
      const m = marks.get(idx);
      const mark = item.querySelector(".dx-item-mark");
      const want = m ? m.v : "";
      if ((item.dataset.pp || "") !== want) {
        if (want) item.dataset.pp = want;
        else delete item.dataset.pp;
      }
      if (mark) {
        const sym = m ? (m.v === "ok" ? "✔" : "✖") : "▶";
        if (mark.textContent !== sym) mark.textContent = sym;
      }

      const wrong = Boolean(finished && m && !m.ok);
      let flag = item.querySelector(".pp-flag");
      if (wrong) {
        if (!flag) {
          flag = document.createElement("span");
          flag.className = "pp-flag";
          item.appendChild(flag);
        }
        if (flag.textContent !== c.flag) flag.textContent = c.flag;
        if (item.dataset.ppWrong !== "1") item.dataset.ppWrong = "1";
      } else {
        flag?.remove();
        if (item.dataset.ppWrong) delete item.dataset.ppWrong;
      }
    });
  }

  let queued = false;
  function refresh() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      enhanceSheet();
      tagItems();
      updateBooth();
    });
  }

  /* Sellar */
  grid.addEventListener("click", (event) => {
    const btn = event.target.closest(".pp-stamp-btn");
    if (!btn) return;
    const paper = btn.closest(".dx-paper");
    if (!paper) return;
    const idx = currentIndex(paper);
    if (idx < 0) return;
    const v = btn.dataset.v;
    marks.set(idx, {
      v,
      x: rand(6, 34),
      y: rand(32, 58),
      r: rand(-14, 12).toFixed(1),
      ok: (v === "ok") === meets(idx),
    });
    paper.querySelector(".pp-mark")?.remove();
    enhanceSheet();
    paper.querySelector(".pp-mark")?.classList.add("is-fresh");
    paper.classList.remove("pp-shake");
    void paper.offsetWidth;
    paper.classList.add("pp-shake");
    setTimeout(() => paper.classList.remove("pp-shake"), 240);
    thunk();
    tagItems();
    updateBooth();
  });

  /* ¡Siguiente! (el botón vive debajo del documento abierto) */
  grid.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-pp-next]");
    if (!btn) return;
    bell();
    const hadFocus = document.activeElement === btn;
    const items = [...grid.querySelectorAll(".dx-item")];
    if (items.length) {
      const current = items.findIndex((i) => i.getAttribute("aria-selected") === "true");
      const ordered = [...items.slice(current + 1), ...items.slice(0, current + 1)];
      const target = ordered.find((i) => !i.dataset.pp) || ordered[0];
      if (target && target !== items[current]) {
        target.click();
        enhanceSheet(); /* el documento se repinta: reponemos el botón */
        updateBooth();
      }
    }
    /* El botón nuevo es otro elemento: la campanada se anima sobre él */
    const fresh = grid.querySelector("[data-pp-next]") || btn;
    fresh.classList.remove("is-ringing");
    void fresh.offsetWidth;
    fresh.classList.add("is-ringing");
    if (hadFocus) fresh.focus({ preventScroll: true });
  });

  /* Observadores */
  new MutationObserver(refresh).observe(grid, { childList: true, subtree: true });

  new MutationObserver(() => {
    renderBooth();
    grid.querySelectorAll(".pp-stampbar, .pp-mark, .pp-nextbar").forEach((n) => n.remove());
    refresh();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  renderBooth();
  refresh();
})();


/* IDIOMA · desplegable con banderas (la lógica de cambio de idioma sigue en la sección 23) */
(() => {
  "use strict";
  const box = document.querySelector(".lang-dropdown");
  if (!box) return;
  const cur = box.querySelector(".lang-current");
  const menu = box.querySelector(".lang-menu");
  const flag = cur.querySelector(".lang-flag");
  const NAMES = { es: "Español", en: "English" };

  const setOpen = (open, focusBack) => {
    menu.hidden = !open;
    cur.setAttribute("aria-expanded", String(open));
    if (open) (menu.querySelector(".is-active") || menu.querySelector("button"))?.focus();
    else if (focusBack) cur.focus();
  };
  const sync = (code) => {
    flag.className = "lang-flag lang-flag--" + code;
    cur.setAttribute("aria-label", (code === "en" ? "Language: " : "Idioma: ") + NAMES[code]);
    menu.querySelectorAll("[data-language]").forEach((b) =>
      b.setAttribute("aria-pressed", String(b.dataset.language === code)));
  };

  cur.addEventListener("click", () => setOpen(menu.hidden));
  menu.addEventListener("click", (e) => {
    const b = e.target.closest("[data-language]");
    if (!b) return;
    sync(b.dataset.language);
    setOpen(false, true);
  });
  menu.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const items = [...menu.querySelectorAll("button")];
    const i = items.indexOf(document.activeElement);
    e.preventDefault();
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length].focus();
  });
  document.addEventListener("click", (e) => { if (!menu.hidden && !box.contains(e.target)) setOpen(false); });
  /* En captura para que Escape no dispare además la salida de la ficha de proyecto */
  window.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || menu.hidden) return;
    e.preventDefault();
    e.stopPropagation();
    setOpen(false, true);
  }, true);
  sync(document.documentElement.lang === "en" ? "en" : "es");
})();

/* NAVEGACIÓN · transición estilo RPG/Pokémon (3 variantes que rotan en cada clic)
   Solo en el índice: en las fichas los enlaces cargan index.html, así que navegan normal. */
(() => {
  "use strict";
  if (document.body.dataset.page === "project") return;

  const FX = ["bars", "iris", "pixels"];
  const COVER = 330, HOLD = 170, REVEAL = 330;
  let step = 0, busy = false, root = null, kicker = null, nameEl = null;

  function build() {
    root = document.createElement("div");
    root.className = "rpg-trans";
    root.setAttribute("aria-hidden", "true");
    let bars = "", cells = "";
    for (let i = 0; i < 8; i++) bars += `<i style="--i:${i}"></i>`;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 12; c++) cells += `<i style="--d:${(r + c) * 9}ms"></i>`;
    root.innerHTML =
      `<div class="rpg-fx rpg-bars">${bars}</div>` +
      `<div class="rpg-fx rpg-iris"><i></i></div>` +
      `<div class="rpg-fx rpg-pixels">${cells}</div>` +
      `<div class="rpg-label"><span class="rpg-kicker"></span><b class="rpg-name"></b></div>`;
    document.body.appendChild(root);
    kicker = root.querySelector(".rpg-kicker");
    nameEl = root.querySelector(".rpg-name");
  }

  function jump(link, target) {
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto"; /* salto instantáneo aunque el CSS tenga scroll suave */
    target.scrollIntoView({ block: "start" });
    html.style.scrollBehavior = prev;
    const href = link.getAttribute("href");
    document.querySelectorAll('.main-nav a[href^="#"]').forEach((l) => {
      const on = l.getAttribute("href") === href;
      l.classList.toggle("is-active", on);
      if (on) l.setAttribute("aria-current", "location"); else l.removeAttribute("aria-current");
    });
  }

  function go(link, target) {
    busy = true;
    if (!root) build();
    const en = document.documentElement.lang === "en";
    kicker.textContent = en ? "NEW AREA" : "NUEVA ZONA";
    nameEl.textContent = link.textContent.replace(/[↗→▸]/g, "").replace(/\s+/g, " ").trim();
    root.dataset.fx = FX[step++ % FX.length];

    /* cierra el menú móvil / jerarquía */
    document.querySelector(".main-nav")?.classList.remove("is-open");
    document.querySelector(".mobile-toggle")?.setAttribute("aria-expanded", "false");

    root.classList.remove("is-out", "is-label");
    root.classList.add("is-active");
    void root.offsetWidth;
    root.classList.add("is-in");

    setTimeout(() => { jump(link, target); root.classList.add("is-label"); }, COVER);
    setTimeout(() => {
      root.classList.remove("is-label", "is-in");
      root.classList.add("is-out");
    }, COVER + HOLD);
    setTimeout(() => {
      root.classList.remove("is-active", "is-out");
      busy = false;
    }, COVER + HOLD + REVEAL + 40);
  }

  /* En captura: sustituye al scroll directo de los manejadores anteriores */
  document.addEventListener("click", (e) => {
    const link = e.target.closest('.main-nav a[href^="#"], .ed-hierarchy a[href^="#"]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const target = document.querySelector(link.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    if (!busy) go(link, target);
  }, true);
})();

/* =====================================================================
   unify.js · BARRAS DE NIVEL
   - Inserta una barra de nivel antes de cada sección (mismo componente),
     con una franja que representa la estética de esa sección.
   - Actualiza el color del "mundo" actual según el scroll.
   Los colores viven en la capa unify (--w-*); aquí solo se referencian.
   ===================================================================== */
(() => {
  "use strict";
  if (document.body.dataset.page === "project") return;
  const main = document.querySelector("main");
  if (!main) return;

  /* Orden real de la página (el mismo que el menú). */
  const WORLDS = [
    { id: "projects",   name: { es: "Proyectos",       en: "Projects" },    cart: { es: "Sala retro",            en: "Retro arcade" } },
    { id: "about",      name: { es: "Sobre mí",        en: "About me" },    cart: { es: "Arcade de lucha",       en: "Fighting arcade" } },
    { id: "process",    name: { es: "Proceso",         en: "Process" },     cart: { es: "Cámara de pruebas",     en: "Test chamber" } },
    { id: "skills",     name: { es: "Habilidades",     en: "Skills" },      cart: { es: "Santuario",             en: "Shrine" } },
    { id: "documents",  name: { es: "Investigación",   en: "Research" },    cart: { es: "Ventanilla de admisión", en: "Admissions booth" } },
    { id: "awards",     name: { es: "Reconocimientos", en: "Recognition" }, cart: { es: "Bloques que caen",      en: "Falling blocks" } },
    { id: "experience", name: { es: "Experiencia",     en: "Experience" },  cart: { es: "Mundo 1-1",             en: "World 1-1" } },
    { id: "contact",    name: { es: "Contacto",        en: "Contact" },     cart: { es: "Hoguera",               en: "Bonfire" } },
  ];
  const HERO = { id: "hero", name: { es: "Inicio", en: "Start" } };
  const TX = {
    es: { level: "Nivel", cart: "Cartucho" },
    en: { level: "Level", cart: "Cartridge" },
  };

  const lang = () => (document.documentElement.lang === "en" ? "en" : "es");
  const pad = (n) => String(n).padStart(2, "0");

  /* ---------- Barras de nivel ---------- */
  const bars = [];
  WORLDS.forEach((world, index) => {
    const section = document.getElementById(world.id);
    if (!section || !section.parentNode) return;

    const prev = index === 0 ? HERO.id : WORLDS[index - 1].id;
    const bar = document.createElement("div");
    bar.className = "uw-bar";
    bar.setAttribute("aria-hidden", "true");
    bar.dataset.world = world.id;
    bar.style.setProperty("--from", `var(--w-${prev})`);
    bar.style.setProperty("--to", `var(--w-${world.id})`);

    const pips = WORLDS.map((_, j) => `<i class="${j < index ? "is-done" : j === index ? "is-now" : ""}"></i>`).join("");
    bar.innerHTML =
      '<div class="uw-bar-in">' +
        '<span class="uw-chip"></span>' +
        '<b class="uw-name"></b>' +
        '<span class="uw-cart"></span>' +
        `<span class="uw-pips">${pips}</span>` +
      "</div>" +
      '<div class="uw-art"></div>';

    section.parentNode.insertBefore(bar, section);
    bars.push({ bar, world, index, section });
  });

  /* Zonas que se vigilan: portada + cada sección (empieza en su barra) */
  const tracked = [];
  const hero = document.querySelector(".hero-section");
  if (hero) tracked.push({ id: HERO.id, start: hero });
  bars.forEach(({ bar, world }) => tracked.push({ id: world.id, start: bar }));

  let current = "";

  function paintBars() {
    const t = TX[lang()];
    bars.forEach(({ bar, world, index }) => {
      bar.querySelector(".uw-chip").textContent = `${t.level} ${pad(index + 1)}`;
      bar.querySelector(".uw-name").textContent = world.name[lang()];
      bar.querySelector(".uw-cart").textContent = `${t.cart} · ${world.cart[lang()]}`;
    });
  }

  function update() {
    if (!tracked.length) return;
    const line = window.innerHeight * 0.4;
    let active = tracked[0];
    for (const entry of tracked) {
      if (entry.start.getBoundingClientRect().top <= line) active = entry;
    }
    if (active.id === current) return;
    current = active.id;
    document.documentElement.dataset.world = current;
  }

  let ticking = false;
  const schedule = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      update();
    });
  };

  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  new MutationObserver(paintBars).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  paintBars();
  update();
})();

/* =====================================================================
   separadores.js · integrado en script.js
   Separador de Experiencia: ladrillos destruibles y reaparición.
   ===================================================================== */
(() => {
  "use strict";
  if (document.body.dataset.page === "project") return;

  const art = document.querySelector('.uw-bar[data-world="experience"] .uw-art');
  if (!art) return;

  const SIZE = 30;
  const RESPAWN_MS = 8000;
  const reduce = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

  function fill() {
    const width = art.getBoundingClientRect().width || window.innerWidth;
    const count = Math.ceil(width / SIZE) + 1;
    art.replaceChildren();
    for (let i = 0; i < count; i++) {
      const brick = document.createElement("span");
      brick.className = "uw-brick";
      art.appendChild(brick);
    }
  }

  function breakBrick(brick) {
    if (!brick || brick.classList.contains("is-broken")) return;
    brick.classList.add("is-broken");
    brick.classList.remove("is-back");

    if (!reduce()) {
      [[-14, -26, -120], [14, -34, 140], [-8, -16, -60], [8, -20, 90]].forEach(([dx, up, r], i) => {
        const frag = document.createElement("i");
        frag.className = "uw-frag";
        frag.style.setProperty("--dx", `${dx + (i % 2 ? 6 : -6)}px`);
        frag.style.setProperty("--up", `${up}px`);
        frag.style.setProperty("--r", `${r}deg`);
        frag.style.left = i < 2 ? "3px" : "17px";
        frag.style.top = i % 2 ? "17px" : "3px";
        brick.appendChild(frag);
        setTimeout(() => frag.remove(), 800);
      });
    }

    setTimeout(() => {
      brick.classList.remove("is-broken");
      brick.classList.add("is-back");
      setTimeout(() => brick.classList.remove("is-back"), 400);
    }, RESPAWN_MS);
  }

  art.addEventListener("pointerdown", (event) => {
    const brick = event.target.closest(".uw-brick");
    if (brick) breakBrick(brick);
  });

  /* Arrastrar con el botón o el dedo pulsado rompe varios seguidos */
  art.addEventListener("pointermove", (event) => {
    if (!event.buttons) return;
    const el = document.elementFromPoint(event.clientX, event.clientY);
    const brick = el && el.closest ? el.closest(".uw-brick") : null;
    if (brick && art.contains(brick)) breakBrick(brick);
  });

  let lastWidth = 0;
  const refill = () => {
    const w = Math.round(art.getBoundingClientRect().width);
    if (w === lastWidth) return;
    lastWidth = w;
    fill();
  };
  window.addEventListener("resize", refill, { passive: true });
  window.addEventListener("load", refill);
  refill();
})();

/* ============================================================================
   RETRATO · FOTO REAL  (selector de personaje: pixel art <-> foto)
   - Busca la foto en Imagenes/ (foto-pablo.jpg / .jpeg / .webp / .png; también
     acepta retrato.jpg / .webp / .png). Si no existe, el botón no se muestra.
   - En modo foto se oculta el sprite y los clics en el retrato no golpean.
   - Al recargar la página siempre vuelve a pixel art (no se guarda la elección).
   ============================================================================ */
(() => {
  "use strict";

  const portrait = document.getElementById("cs-portrait");
  const photo = portrait?.querySelector(".cs-photo");
  const button = portrait?.querySelector(".cs-photo-toggle");
  if (!portrait || !photo || !button) return;

  const CANDIDATES = [
    "Imagenes/foto-pablo.jpg",
    "Imagenes/foto-pablo.jpeg",
    "Imagenes/foto-pablo.webp",
    "Imagenes/foto-pablo.png",
    "Imagenes/retrato.jpg",
    "Imagenes/retrato.webp",
    "Imagenes/retrato.png",
  ];

  const isEn = () => document.documentElement.lang === "en";
  const LABELS = {
    es: { toPhoto: "Foto real", toPixel: "Pixel art", alt: "Foto de Pablo" },
    en: { toPhoto: "Real photo", toPixel: "Pixel art", alt: "Photo of Pablo" },
  };

  let found = false;
  let swapTimer = 0;

  // La foto vive en un hueco propio: debajo del botón/rótulos y encima de la placa del nombre.
  const caption = portrait.querySelector(".cs-id");
  function layout() {
    if (!portrait.getBoundingClientRect().height) return;
    const top = (button.offsetTop || 64) + (button.offsetHeight || 28) + 12;
    const bottom = (caption ? caption.getBoundingClientRect().height : 0) + 12;
    portrait.style.setProperty("--photo-top", `${Math.round(top)}px`);
    portrait.style.setProperty("--photo-bottom", `${Math.round(bottom)}px`);
  }

  function paint() {
    const on = portrait.classList.contains("is-photo");
    const copy = LABELS[isEn() ? "en" : "es"];
    const text = button.querySelector(".cs-photo-toggle-text");
    if (text) text.textContent = on ? copy.toPixel : copy.toPhoto;
    button.setAttribute("aria-pressed", String(on));
    button.setAttribute(
      "aria-label",
      isEn()
        ? (on ? "Switch portrait to pixel art" : "Switch portrait to real photo")
        : (on ? "Cambiar el retrato a pixel art" : "Cambiar el retrato a foto real"),
    );
    photo.alt = copy.alt;
    photo.hidden = !on;
    layout();
  }

  function setMode(on, { save = true, animate = true } = {}) {
    if (on && !found) return;
    portrait.classList.toggle("is-photo", on);
    if (animate) {
      portrait.classList.remove("is-swapping");
      void portrait.offsetWidth;
      portrait.classList.add("is-swapping");
      clearTimeout(swapTimer);
      swapTimer = setTimeout(() => portrait.classList.remove("is-swapping"), 520);
    }
    paint();
  }

  button.addEventListener("click", (event) => {
    event.stopPropagation(); // no cuenta como golpe al personaje
    if (portrait.classList.contains("is-ko")) return;
    setMode(!portrait.classList.contains("is-photo"));
  });

  // En modo foto, el retrato no recibe golpes (frena el clic antes de los manejadores del documento).
  portrait.addEventListener("click", (event) => {
    if (portrait.classList.contains("is-photo")) event.stopPropagation();
  });

  new MutationObserver(paint).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });

  if ("ResizeObserver" in window) {
    const ro = new ResizeObserver(layout);
    ro.observe(portrait);
    if (caption) ro.observe(caption);
  } else {
    window.addEventListener("resize", layout);
  }
  if (document.fonts?.ready) document.fonts.ready.then(layout);

  // Busca la foto; solo entonces aparece el botón.
  (function tryNext(i) {
    if (i >= CANDIDATES.length) return;
    const probe = new Image();
    probe.onload = () => {
      found = true;
      photo.src = CANDIDATES[i];
      button.hidden = false;
      paint(); // siempre arranca en pixel art
    };
    probe.onerror = () => tryNext(i + 1);
    probe.src = CANDIDATES[i];
  })(0);

  paint();
})();

/* ===== Grimorio de habilidades integrado desde el código adjunto ===== */
// 20. HABILIDADES · Grimorio de campaña (D&D): datos únicos, render e interacción.
const skT = (value) => (Array.isArray(value) ? value[language === "en" ? 1 : 0] : value);
const skS = (id, branch, level, name, what, how, when) => ({ id, branch, level, name, what, how, when });
const skB = (id, icon, name, what, how, when, skills, tools) => ({ id, icon, name, what, how, when, skills, tools });
const SK_IMG = "Imagenes/Habilidades/Aplicaciones/";

const SK_ICONS = {
  design: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 20.5 7.2v9.6L12 21.5 3.5 16.8V7.2z"/><path d="M12 2.5v19M3.5 7.2l17 9.6M20.5 7.2l-17 9.6"/></svg>`,
  ai: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 16.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>`,
  code: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14"/></svg>`,
  art: `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20c4 0 5-2 5-4l8.5-8.5a2.1 2.1 0 00-3-3L6 13c-2 0-2 3-2 7z"/><path d="M13.5 6.5l3 3"/></svg>`,
};

const SK = {
  ui: {
    es: {
      title: "Grimorio de habilidades",
      sub: "Diseño como rama troncal; IA, programación y arte como ramas que se combinan.",
      branches: "Ramas", all: "Todas",
      builds: "Builds · conjuntos preparados", clear: "Limpiar todo",
      hint: "Elige una build para resaltar lo que combina. Pulsa una habilidad o herramienta para abrir su ficha. Esc cierra la ficha.",
      empty: "Selecciona una habilidad o una herramienta para abrir su ficha.",
      skillsW: "habilidades", toolsW: "herramientas", rankW: "Rango",
      skill: "Habilidad", tool: "Herramienta", branch: "Rama", trunk: "Rama troncal",
      what: "Qué aporta", how: "Cómo lo aplico", when: "Cuándo conviene", whenBuild: "Cuándo combinarlas",
      branchTools: "Herramientas de la rama", branchSkills: "Habilidades de la rama",
      inBuilds: "Aparece en estas builds", close: "Cerrar ficha", inspector: "Ficha de detalle",
      pickedSkills: "Habilidades", pickedTools: "Herramientas", noDoc: "No documentado",
      buildOn: (n, s, t) => `Build «${n}» activada: ${s} habilidades y ${t} herramientas resaltadas.`,
      buildOff: "Build desactivada.", cleared: "Filtros, build y ficha limpiados.",
      filter: (n) => `Filtro de rama: ${n}.`, opened: (n) => `Ficha abierta: ${n}.`, closed: "Ficha cerrada.",
    },
    en: {
      title: "Skill grimoire",
      sub: "Design as the trunk branch; AI, programming and art as combinable branches.",
      branches: "Branches", all: "All",
      builds: "Builds · prepared loadouts", clear: "Clear all",
      hint: "Pick a build to highlight what it combines. Select a skill or tool to open its sheet. Esc closes the sheet.",
      empty: "Select a skill or a tool to open its sheet.",
      skillsW: "skills", toolsW: "tools", rankW: "Rank",
      skill: "Skill", tool: "Tool", branch: "Branch", trunk: "Trunk branch",
      what: "What it brings", how: "How I apply it", when: "When to use it", whenBuild: "When to combine them",
      branchTools: "Branch tools", branchSkills: "Branch skills",
      inBuilds: "Appears in these builds", close: "Close sheet", inspector: "Detail sheet",
      pickedSkills: "Skills", pickedTools: "Tools", noDoc: "Not documented",
      buildOn: (n, s, t) => `Build “${n}” on: ${s} skills and ${t} tools highlighted.`,
      buildOff: "Build off.", cleared: "Filters, build and sheet cleared.",
      filter: (n) => `Branch filter: ${n}.`, opened: (n) => `Sheet opened: ${n}.`, closed: "Sheet closed.",
    },
  },
  ranks: [
    ["", "Novato", "Aprendiz", "Competente", "Avanzado", "Maestría"],
    ["", "Novice", "Apprentice", "Competent", "Advanced", "Mastery"],
  ],
  branches: [
    { id: "design", main: true, color: "#e0a63a", icon: "design",
      name: ["Diseño y prototipado", "Design and prototyping"],
      cls: ["Rama troncal · Maestro de mazmorra", "Trunk branch · Dungeon Master"],
      text: ["Me gusta pensar en las reglas como el idioma del juego: tienen que ser claras, pero también dejar espacio para que el jugador las interprete y se sorprenda.",
             "I like to think of rules as the language of a game: they have to be clear, while still leaving room for the player to interpret them and be surprised."] },
    { id: "ai", color: "#a98bff", icon: "ai",
      name: ["Inteligencia artificial", "Artificial intelligence"],
      cls: ["Rama complementaria · Hechicero", "Supporting branch · Sorcerer"],
      text: ["Estoy aprendiendo a usar la IA como una herramienta de exploración, no como un sustituto de las decisiones.",
             "I am learning to use AI as a tool for exploration, not as a substitute for decision-making."] },
    { id: "code", color: "#ee6a3c", icon: "code",
      name: ["Programación", "Programming"],
      cls: ["Rama complementaria · Artífice", "Supporting branch · Artificer"],
      text: ["Programo lo suficiente para que una idea deje de ser una explicación y se convierta en algo que podamos jugar.",
             "I code enough for an idea to stop being an explanation and become something we can play."] },
    { id: "art", color: "#3fae8a", icon: "art",
      name: ["Arte", "Art"],
      cls: ["Rama complementaria · Cartógrafo", "Supporting branch · Cartographer"],
      text: ["El arte me ayuda a pensar con claridad y a que una idea empiece a tener una identidad propia.",
             "Art helps me think clearly and gives an idea the beginnings of its own identity."] },
  ],
  tools: [
    ["unity", "design", "Unity", SK_IMG + "unity-logo.png"],
    ["unreal", "design", "Unreal", SK_IMG + "Unreal.png"],
    ["construct", "design", "Construct", SK_IMG + "construct-logo-DF244B4ECA-seeklogo.com.png"],
    ["figma", "design", "Figma", SK_IMG + "Figma-logo.svg.png"],
    ["miro", "design", "Miro", SK_IMG + "Miro.png"],
    ["notion", "design", "Notion", SK_IMG + "Notion-logo.svg.png"],
    ["copilot", "ai", "Copilot", SK_IMG + "IAs/microsoft-copilot.png"],
    ["chatgpt", "ai", "ChatGPT", SK_IMG + "IAs/chatgpt-logo-png_seeklogo-465219.png"],
    ["claude", "ai", "Claude", SK_IMG + "IAs/claude-logo-png_seeklogo-554534.png"],
    ["gemini", "ai", "Gemini", SK_IMG + "IAs/Gemini-icon.png"],
    ["csharp", "code", "C#", SK_IMG + "Programación/c sharp.png"],
    ["blueprint", "code", "Unreal Blueprint", SK_IMG + "Programación/Unreal blueprint.png"],
    ["html", "code", "HTML", SK_IMG + "Programación/Html.png"],
    ["css", "code", "CSS", SK_IMG + "Programación/Css.png"],
    ["js", "code", "JavaScript", SK_IMG + "Programación/Js.png"],
    ["aseprite", "art", "Aseprite", SK_IMG + "Dibujo/Logo_Aseprite.svg.png"],
    ["photoshop", "art", "Photoshop", SK_IMG + "Dibujo/Adobe_Photoshop_CC_icon.svg.png"],
    ["illustrator", "art", "Illustrator", SK_IMG + "Dibujo/Adobe_Illustrator_CC_icon.svg.png"],
  ].map(([id, branch, name, img]) => ({ id, branch, name, img })),
  skills: [
    skS("narrative", "design", 5, ["Diseño de narrativa", "Narrative design"],
      ["Creo y estructuro historia, personajes, universo y diálogos integrados con las mecánicas y la experiencia del jugador.", "I create and structure story, characters, world and dialogue, integrated with the mechanics and the player experience."],
      ["En Bugged Out estructuré los interrogatorios como un árbol de decisiones: cada respuesta cambia la presión sobre el sospechoso.", "In Bugged Out I structured interrogations as a decision tree: each answer shifts the pressure on the suspect."],
      ["Cuando las decisiones del jugador deben tener consecuencias o el mundo tiene que explicar las reglas.", "When player choices must carry consequences or the world has to explain the rules."]),
    skS("level", "design", 5, ["Level design", "Level design"],
      ["Diseño espacios jugables, recorridos, retos, objetivos y ritmo para un nivel equilibrado y atractivo.", "I design playable spaces, routes, challenges, objectives and pacing for a balanced, engaging level."],
      ["Dibujo el recorrido en un mapa cuadriculado, marco dónde empieza, descansa y se pone a prueba el jugador, y lo valido con un greybox.", "I sketch the route on a grid map, mark where the player starts, rests and is tested, and validate it with a greybox."],
      ["Al enseñar una mecánica nueva o al dosificar tensión y descanso.", "When teaching a new mechanic or pacing tension and rest."]),
    skS("systems", "design", 5, ["Diseño de sistemas", "Systems design"],
      ["Diseño reglas, mecánicas, progresión y recursos, y cómo se relacionan entre sí.", "I design rules, mechanics, progression and resources, and how they relate to each other."],
      ["Defino variables, estados y recursos en un esquema y compruebo la progresión con un prototipo antes de tocar el arte.", "I define variables, states and resources in a diagram and check progression with a prototype before touching art."],
      ["Cuando varias mecánicas deben equilibrarse o hay progresión y recursos de por medio.", "When several mechanics must be balanced or progression and resources are involved."]),
    skS("ux", "design", 5, ["UX/UI", "UX/UI"],
      ["Diseño y optimizo la interacción para que interfaces, sistemas y mecánicas sean claras, intuitivas y accesibles.", "I design and optimise interaction so interfaces, systems and mechanics are clear, intuitive and accessible."],
      ["Diseño flujos de interfaz en Figma y los pruebo con alguien nuevo para ver en qué punto duda.", "I design interface flows in Figma and test them with someone new to see where they hesitate."],
      ["Cuando el jugador se pierde, no lee la información clave o hay que comunicar un sistema sin tutoriales largos.", "When the player gets lost, misses key information or a system must be communicated without long tutorials."]),
    skS("proto", "design", 5, ["Prototipado y testeo", "Prototyping and testing"],
      ["Creo prototipos para validar mecánicas, sistemas e ideas, detectando problemas antes de la implementación final.", "I build prototypes to validate mechanics, systems and ideas, spotting problems before final implementation."],
      ["Monto un greybox con las reglas mínimas en Unity o Unreal, lo hago probar y ajusto un valor cada vez.", "I build a greybox with the minimum rules in Unity or Unreal, get it tested and adjust one value at a time."],
      ["Al empezar una idea o ante una decisión discutible: probar antes que debatir.", "When starting an idea or facing a debatable decision: test before debating."]),
    skS("docs", "design", 4, ["Documentación", "Documentation"],
      ["Estructuro y mantengo la documentación de mecánicas, sistemas, niveles y procesos para facilitar la comunicación del equipo.", "I structure and maintain documentation of mechanics, systems, levels and processes to support team communication."],
      ["Mantengo el GDD y los esquemas de sistemas para que programación y arte trabajen sobre la misma idea.", "I maintain the GDD and system diagrams so programming and art work from the same idea."],
      ["En equipos multidisciplinares o cuando una decisión debe sobrevivir al paso del tiempo.", "In multidisciplinary teams or when a decision has to outlast the moment."]),
    skS("gamif", "design", 4, ["Gamificación", "Gamification"],
      ["Aplico principios y mecánicas de juego a experiencias interactivas para fomentar participación, motivación y logro de objetivos.", "I apply game design principles and mechanics to interactive experiences to encourage participation, motivation and goal achievement."],
      ["Aplico objetivos, recompensas y progresión a experiencias que no son un juego, como los retos de un escape room.", "I apply goals, rewards and progression to experiences that are not games, such as escape room challenges."],
      ["Cuando el objetivo es motivar o guiar a las personas fuera de un videojuego.", "When the goal is to motivate or guide people outside a video game."]),
    skS("ai-fund", "ai", 3, ["Fundamentos de IA y ML", "AI and ML fundamentals"],
      ["Comprendo y aplico conceptos básicos de Inteligencia Artificial y Machine Learning en procesos creativos.", "I understand and apply core Artificial Intelligence and Machine Learning concepts in creative processes."],
      ["Repaso con el equipo qué es una herramienta de IA y qué no antes de incorporarla a una fase del proceso.", "I review with the team what an AI tool is and is not before bringing it into a stage of the process."],
      ["Antes de introducir IA en un proyecto, para fijar expectativas y límites.", "Before bringing AI into a project, to set expectations and limits."]),
    skS("prompting", "ai", 4, ["Prompting", "Prompting"],
      ["Diseño y optimizo prompts para obtener resultados precisos y adaptados a cada necesidad creativa.", "I design and optimise prompts to get accurate results adapted to each creative need."],
      ["Escribo prompts con contexto, formato y criterios de revisión para obtener resultados utilizables a la primera.", "I write prompts with context, format and review criteria to get usable results on the first try."],
      ["Cuando una respuesta genérica no sirve y necesitas resultados repetibles.", "When a generic answer is not enough and you need repeatable results."]),
    skS("ai-soft", "ai", 3, ["Herramientas de IA", "AI tools"],
      ["Uso herramientas de IA para generar contenido, automatizar y apoyar procesos creativos.", "I use AI tools to generate content, automate tasks and support creative processes."],
      ["Uso IA generativa para explorar variaciones y automatizar tareas repetitivas, siempre revisando el resultado.", "I use generative AI to explore variations and automate repetitive tasks, always reviewing the output."],
      ["En ideación y tareas repetitivas, nunca para decidir por mí.", "In ideation and repetitive tasks, never to decide for me."]),
    skS("ai-data", "ai", 3, ["Análisis de datos con IA", "Data analysis with AI"],
      ["Aplico IA al análisis, interpretación y explotación de datos.", "I apply AI to the analysis, interpretation and use of data."],
      ["Clasifico y resumo resultados de playtests con IA y contrasto los patrones con lo que observé en directo.", "I classify and summarise playtest results with AI and cross-check the patterns with what I saw live."],
      ["Cuando hay mucho feedback cualitativo que ordenar con rapidez.", "When there is a lot of qualitative feedback to sort quickly."]),
    skS("ai-opt", "ai", 2, ["Selección de herramientas", "Tool selection"],
      ["Identifico, selecciono y aplico herramientas de IA según las necesidades de cada proyecto.", "I identify, select and apply AI tools according to each project's needs."],
      ["Comparo herramientas según la necesidad del proyecto y elijo la que encaja, no la más de moda.", "I compare tools against a project's needs and pick the one that fits, not the trendiest."],
      ["Al montar un flujo de trabajo o cuando una herramienta nueva promete resolverlo todo.", "When setting up a workflow or when a new tool promises to solve everything."]),
    skS("csharp", "code", 4, ["C# (Unity)", "C# (Unity)"],
      ["Programo mecánicas, sistemas e interacciones en Unity con C#.", "I program mechanics, systems and interactions in Unity with C#."],
      ["Convierto una regla del GDD en algo jugable programando mecánicas y sistemas en Unity.", "I turn a GDD rule into something playable by programming mechanics and systems in Unity."],
      ["Cuando una regla ya definida necesita comprobarse jugando.", "When an already defined rule needs to be checked by playing."]),
    skS("blueprint", "code", 3, ["Blueprints (Unreal)", "Blueprints (Unreal)"],
      ["Creo mecánicas y sistemas para videojuegos con Blueprints en Unreal Engine.", "I create game mechanics and systems with Blueprints in Unreal Engine."],
      ["En Hotel Alighieri implementé con Blueprints la lógica de puzles y eventos de terror.", "In Hotel Alighieri I implemented puzzle and horror event logic with Blueprints."],
      ["Para prototipar lógica de puzles y eventos con rapidez en Unreal.", "To prototype puzzle and event logic quickly in Unreal."]),
    skS("web", "code", 3, ["HTML, CSS y JS", "HTML, CSS and JS"],
      ["Creo páginas web con HTML, CSS y JavaScript, trabajando diseño y funcionalidad.", "I build websites with HTML, CSS and JavaScript, working on both design and functionality."],
      ["Este mismo portfolio está hecho con HTML, CSS y JavaScript: diseño y funcionalidad a la vez.", "This portfolio is built with HTML, CSS and JavaScript: design and functionality together."],
      ["Para portfolios, herramientas web y prototipos de interfaz.", "For portfolios, web tools and interface prototypes."]),
    skS("cpp", "code", 1, ["C++ (aprendiendo)", "C++ (learning)"],
      ["Estoy aprendiendo C++ para ampliar mi base de programación.", "I am learning C++ to widen my programming foundation."],
      ["Ejercicios pequeños para entender mejor cómo funciona un motor por dentro.", "Small exercises to better understand how an engine works inside."],
      ["En aprendizaje; aún sin proyectos documentados.", "In progress; no documented projects yet."]),
    skS("pixel", "art", 4, ["Pixel art", "Pixel art"],
      ["Creo sprites, objetos y pequeños elementos visuales en pixel art para videojuegos.", "I create sprites, objects and small visual elements in pixel art for video games."],
      ["Hago sprites y pequeños objetos en Aseprite para dar identidad a un prototipo desde el primer día.", "I make sprites and small objects in Aseprite to give a prototype an identity from day one."],
      ["Cuando un prototipo necesita identidad visual rápida y barata.", "When a prototype needs a quick, cheap visual identity."]),
    skS("sketch", "art", 3, ["Bocetado", "Sketching"],
      ["Uso bocetos sencillos para representar y desarrollar ideas antes de llevarlas a una versión más elaborada.", "I use simple sketches to represent and develop ideas before turning them into a more polished version."],
      ["Bocetos rápidos a lápiz para discutir una idea antes de llevarla a una versión limpia.", "Quick pencil sketches to discuss an idea before taking it to a clean version."],
      ["Al explorar ideas o alinear al equipo antes de producir.", "When exploring ideas or aligning the team before producing."]),
    skS("maps", "art", 3, ["Diseño de mapas", "Map design"],
      ["Creo mapas y niveles cuadriculados organizando espacios, recorridos y elementos del escenario.", "I create grid-based maps and levels, organising spaces, routes and set elements."],
      ["Diseño mapas y niveles cuadriculados para organizar espacios, recorridos y elementos del escenario.", "I design grid-based maps and levels to organise spaces, routes and set elements."],
      ["Al planificar un nivel antes de construirlo en el motor.", "When planning a level before building it in the engine."]),
    skS("visdoc", "art", 3, ["Documentación visual", "Visual documentation"],
      ["Uso dibujos y esquemas para explicar mecánicas, diseños y conceptos de forma visual.", "I use drawings and diagrams to explain mechanics, designs and concepts visually."],
      ["Dibujo esquemas y diagramas para explicar una mecánica al equipo sin escribir un párrafo.", "I draw diagrams to explain a mechanic to the team without writing a paragraph."],
      ["Cuando un texto largo no comunica una mecánica con claridad.", "When a long text does not communicate a mechanic clearly."]),
  ],
  builds: [
    skB("prototype", "⚡", ["Prototipo jugable en horas", "Playable prototype in hours"],
      ["Empiezo por las reglas mínimas y un greybox para probar el game feel en pantalla antes de invertir tiempo en arte final.", "I start with the minimum rules and a greybox to test game feel on screen before investing time in final art."],
      ["Defino las variables en un esquema, programo el greybox en Unity o Unreal, lo pruebo y ajusto un valor cada vez.", "I define the variables in a diagram, program the greybox in Unity or Unreal, test it and adjust one value at a time."],
      ["Al validar una mecánica nueva con poco tiempo o cuando el equipo discute una idea.", "When validating a new mechanic on a short timeline or when the team debates an idea."],
      ["systems", "proto", "csharp", "blueprint"], ["unity", "unreal", "csharp", "blueprint"]),
    skB("narrative", "📖", ["Narrativa interactiva y atmósfera", "Interactive narrative and atmosphere"],
      ["Conecto estructura de decisiones, tensión espacial y dirección visual para que el escenario comunique tanto como el texto.", "I connect decision structures, spatial tension and visual direction so the setting communicates as much as the text."],
      ["Escribo el árbol de decisiones, planifico el recorrido en un mapa y bocetoyo o hago sprites que refuercen el tono.", "I write the decision tree, plan the route on a map and sketch or make sprites that reinforce the tone."],
      ["En aventuras narrativas o proyectos donde la atmósfera y la historia son el núcleo.", "In narrative adventures or projects where atmosphere and story are the core."],
      ["narrative", "level", "pixel", "sketch"], ["figma", "aseprite", "photoshop"]),
    skB("research", "🔍", ["Diseño basado en datos e investigación", "Data-informed design and research"],
      ["Cruzo observación directa en playtests con prototipos de interfaz y apoyo de IA para eliminar fricciones sin perder profundidad.", "I combine direct playtest observation with interface prototypes and AI support to remove friction without losing depth."],
      ["Prototipo la interfaz en Figma, observo la prueba, clasifico el feedback con IA y contrasto con lo que vi en directo.", "I prototype the interface in Figma, observe the test, classify the feedback with AI and cross-check with what I saw live."],
      ["Tras un playtest con mucho feedback o al pulir una interfaz.", "After a playtest with a lot of feedback or when polishing an interface."],
      ["ux", "proto", "ai-fund", "ai-data"], ["figma", "chatgpt", "gemini"]),
    skB("physical", "🎲", ["Experiencia física / Escape room", "Physical experience / Escape room"],
      ["Diseño cadenas de retos y pistas donde el espacio guía al jugador sin necesidad de tutoriales.", "I design chains of challenges and clues where space guides players without tutorials."],
      ["Planteo el recorrido en un esquema, pruebo con grupos reales, observo dónde buscan y recoloco las pistas.", "I lay out the route in a diagram, test with real groups, watch where they search and reposition the clues."],
      ["En experiencias presenciales o cuando las pistas deben ser parte del propio espacio.", "In in-person experiences or when clues must be part of the space itself."],
      ["narrative", "level", "proto", "docs"], ["miro", "notion"]),
  ],
};

const SK_MAP = {
  skill: new Map(SK.skills.map((item) => [item.id, item])),
  tool: new Map(SK.tools.map((item) => [item.id, item])),
  branch: new Map(SK.branches.map((item) => [item.id, item])),
};
const skSel = { branch: "all", build: "", pick: null, bound: false };
const skU = () => SK.ui[language === "en" ? "en" : "es"];
const skBuild = () => SK.builds.find((item) => item.id === skSel.build) || null;
const skPips = (n) => `<span class="sk-pips" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</span>`;
const skChip = (attr, id, label) => `<button type="button" class="sk-chip" ${attr}="${id}">${label}</button>`;
const skBranchOfPick = (pick) => (pick.type === "skill" ? SK_MAP.skill.get(pick.id).branch : SK_MAP.tool.get(pick.id).branch);

function skFixImages(scope) {
  scope.querySelectorAll("img[data-sk-img]").forEach((img) => {
    const fallback = () => {
      const mark = document.createElement("span");
      mark.className = "sk-initials";
      mark.textContent = (img.dataset.skImg || "").replace(/[^a-z0-9#+]/gi, "").slice(0, 2).toUpperCase();
      img.replaceWith(mark);
    };
    img.addEventListener("error", fallback, { once: true });
    if (img.complete && !img.naturalWidth) fallback();
  });
}

function skInspectorHtml(U) {
  const pick = skSel.pick;
  if (!pick) return `<p class="sk-empty">${U.empty}</p>`;
  const buildsOf = (type, id) => SK.builds.filter((item) => (type === "skill" ? item.skills : item.tools).includes(id));
  const buildChips = (list) => (list.length
    ? `<h4>${U.inBuilds}</h4><div class="sk-chips">${list.map((item) => skChip("data-pick-build", item.id, `${item.icon} ${skT(item.name)}`)).join("")}</div>`
    : "");
  if (pick.type === "skill") {
    const skill = SK_MAP.skill.get(pick.id);
    const branch = SK_MAP.branch.get(skill.branch);
    const tools = SK.tools.filter((tool) => tool.branch === skill.branch);
    return `
      <p class="sk-i-kind">${U.skill} · ${skT(branch.name)}${branch.main ? ` · ${U.trunk}` : ""}</p>
      <h3 class="sk-i-title" tabindex="-1">${skT(skill.name)}</h3>
      <p class="sk-i-rank">${skPips(skill.level)}<span>${U.rankW} ${skill.level}/5 · ${SK.ranks[language === "en" ? 1 : 0][skill.level]}</span></p>
      <h4>${U.what}</h4><p>${skT(skill.what)}</p>
      <h4>${U.how}</h4><p>${skT(skill.how)}</p>
      <h4>${U.when}</h4><p>${skT(skill.when)}</p>
      <h4>${U.branchTools}</h4><div class="sk-chips">${tools.map((tool) => skChip("data-pick-tool", tool.id, tool.name)).join("")}</div>
      ${buildChips(buildsOf("skill", skill.id))}`;
  }
  const tool = SK_MAP.tool.get(pick.id);
  const branch = SK_MAP.branch.get(tool.branch);
  const related = SK.skills.filter((skill) => skill.branch === tool.branch);
  return `
    <p class="sk-i-kind">${U.tool} · ${skT(branch.name)}</p>
    <div class="sk-i-tool"><span class="sk-i-logo"><img src="${tool.img}" alt="" data-sk-img="${tool.name}"></span><h3 class="sk-i-title" tabindex="-1">${tool.name}</h3></div>
    <h4>${U.branch}</h4><p>${skT(branch.name)} — ${skT(branch.text)}</p>
    <h4>${U.branchSkills}</h4><div class="sk-chips">${related.map((skill) => skChip("data-pick-skill", skill.id, skT(skill.name))).join("")}</div>
    ${buildChips(buildsOf("tool", tool.id))}`;
}

function skPaint(root) {
  const U = skU();
  const build = skBuild();
  const pick = skSel.pick;

  root.querySelectorAll(".sk-filter").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.branch === skSel.branch)));
  root.querySelectorAll(".sk-branch").forEach((el) => { el.hidden = skSel.branch !== "all" && el.dataset.branch !== skSel.branch; });
  root.querySelectorAll(".sk-build").forEach((el) => el.setAttribute("aria-pressed", String(el.dataset.build === skSel.build)));
  root.querySelectorAll("[data-skill], [data-tool]").forEach((el) => {
    const isSkill = el.dataset.skill != null;
    const id = isSkill ? el.dataset.skill : el.dataset.tool;
    const inBuild = Boolean(build) && (isSkill ? build.skills : build.tools).includes(id);
    el.classList.toggle("is-in-build", inBuild);
    el.classList.toggle("is-dimmed", Boolean(build) && !inBuild);
    el.setAttribute("aria-pressed", String(Boolean(pick) && pick.type === (isSkill ? "skill" : "tool") && pick.id === id));
  });

  const panel = root.querySelector(".sk-build-panel");
  if (!build) {
    panel.hidden = true;
    panel.innerHTML = "";
  } else {
    panel.hidden = false;
    panel.innerHTML = `
      <h3>${build.icon} ${skT(build.name)}</h3>
      <p>${skT(build.what)}</p>
      <dl>
        <div><dt>${U.how}</dt><dd>${skT(build.how)}</dd></div>
        <div><dt>${U.whenBuild}</dt><dd>${skT(build.when)}</dd></div>
      </dl>
      <p class="sk-panel-label">${U.pickedSkills}</p>
      <div class="sk-chips">${build.skills.map((id) => skChip("data-pick-skill", id, skT(SK_MAP.skill.get(id).name))).join("")}</div>
      <p class="sk-panel-label">${U.pickedTools}</p>
      <div class="sk-chips">${build.tools.map((id) => skChip("data-pick-tool", id, SK_MAP.tool.get(id).name)).join("")}</div>`;
  }

  const inspector = root.querySelector(".sk-inspector");
  const body = inspector.querySelector(".sk-i-body");
  body.innerHTML = skInspectorHtml(U);
  skFixImages(body);
  const color = pick ? SK_MAP.branch.get(skBranchOfPick(pick)).color : "#d9a441";
  inspector.style.setProperty("--c", color);
  inspector.classList.toggle("is-open", Boolean(pick));
  root.classList.toggle("is-sheet", Boolean(pick));

  root.querySelector(".sk-clear").disabled = !build && !pick && skSel.branch === "all";
}

function skBind(root) {
  const status = root.querySelector(".sk-status");
  const say = (message) => {
    status.textContent = "";
    window.setTimeout(() => { status.textContent = message; }, 30);
  };
  const focusSheet = () => root.querySelector(".sk-i-title, .sk-empty")?.focus({ preventScroll: true });
  const pickName = (pick) => (pick.type === "skill" ? skT(SK_MAP.skill.get(pick.id).name) : SK_MAP.tool.get(pick.id).name);

  const setBuild = (id, force) => {
    skSel.build = !force && skSel.build === id ? "" : id;
    const build = skBuild();
    if (build) {
      window.pmmGame?.claim?.("skills:build:" + build.id, 1);
      say(skU().buildOn(skT(build.name), build.skills.length, build.tools.length));
    } else say(skU().buildOff);
    skPaint(root);
  };
  const setPick = (type, id, force) => {
    const same = skSel.pick && skSel.pick.type === type && skSel.pick.id === id;
    skSel.pick = same && !force ? null : { type, id };
    if (skSel.pick) {
      const branch = skBranchOfPick(skSel.pick);
      if (skSel.branch !== "all" && skSel.branch !== branch) skSel.branch = "all";
      window.pmmGame?.claim?.("skills:inspect", 1);
      say(skU().opened(pickName(skSel.pick)));
    } else say(skU().closed);
    skPaint(root);
  };

  root.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button || !root.contains(button)) return;
    const d = button.dataset;
    if (d.branch) {
      skSel.branch = d.branch;
      if (skSel.pick && d.branch !== "all" && skBranchOfPick(skSel.pick) !== d.branch) skSel.pick = null;
      skPaint(root);
      say(skU().filter(d.branch === "all" ? skU().all : skT(SK_MAP.branch.get(d.branch).name)));
    } else if (d.build) setBuild(d.build, false);
    else if (button.classList.contains("sk-clear")) {
      skSel.branch = "all"; skSel.build = ""; skSel.pick = null;
      skPaint(root);
      say(skU().cleared);
    } else if (button.classList.contains("sk-close")) {
      const last = skSel.pick;
      skSel.pick = null;
      skPaint(root);
      say(skU().closed);
      if (last) root.querySelector(last.type === "skill" ? `[data-skill="${last.id}"]` : `[data-tool="${last.id}"]`)?.focus();
    } else if (d.skill) setPick("skill", d.skill, false);
    else if (d.tool) setPick("tool", d.tool, false);
    else if (d.pickSkill) { setPick("skill", d.pickSkill, true); focusSheet(); }
    else if (d.pickTool) { setPick("tool", d.pickTool, true); focusSheet(); }
    else if (d.pickBuild) { setBuild(d.pickBuild, true); focusSheet(); }
  });

  if (!skSel.bound) {
    skSel.bound = true;
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || !skSel.pick) return;
      if (typeof modalBackdrop !== "undefined" && modalBackdrop && !modalBackdrop.hidden) return;
      const live = document.querySelector("#skills-list .sk");
      if (!live || !live.contains(document.activeElement)) return;
      const last = skSel.pick;
      skSel.pick = null;
      skPaint(live);
      live.querySelector(last.type === "skill" ? `[data-skill="${last.id}"]` : `[data-tool="${last.id}"]`)?.focus();
    });
    document.addEventListener("click", (event) => {
      if (!window.matchMedia("(max-width: 900px)").matches || !skSel.pick) return;
      if (typeof modalBackdrop !== "undefined" && modalBackdrop && !modalBackdrop.hidden) return;
      const live = document.querySelector("#skills-list .sk");
      const inspector = live?.querySelector(".sk-inspector.is-open");
      if (!live || !inspector || inspector.contains(event.target)) return;
      if (event.target.closest?.("#skills-list .sk [data-skill], #skills-list .sk [data-tool]")) return;
      skSel.pick = null;
      skPaint(live);
      const liveStatus = live.querySelector(".sk-status");
      if (liveStatus) {
        liveStatus.textContent = "";
        window.setTimeout(() => { if (liveStatus.isConnected) liveStatus.textContent = skU().closed; }, 30);
      }
    });
  }
}

function renderSkills() {
  const target = $("#skills-list");
  if (!target) return;
  const U = skU();

  const filters = [["all", U.all], ...SK.branches.map((b) => [b.id, skT(b.name)])]
    .map(([id, label]) => `<button type="button" class="sk-filter" data-branch="${id}" aria-pressed="false">${label}</button>`).join("");

  const builds = SK.builds.map((b) => `
    <button type="button" class="sk-build" data-build="${b.id}" aria-pressed="false">
      <span class="sk-build-ico" aria-hidden="true">${b.icon}</span>
      <span class="sk-build-name">${skT(b.name)}</span>
      <span class="sk-build-meta">${b.skills.length} ${U.skillsW} · ${b.tools.length} ${U.toolsW}</span>
    </button>`).join("");

  const branches = SK.branches.map((b) => {
    const skills = SK.skills.filter((s) => s.branch === b.id).map((s) => `
      <li><button type="button" class="sk-skill" data-skill="${s.id}" aria-pressed="false">
        <span class="sk-skill-name">${skT(s.name)}</span>
        <span class="sk-skill-rank"><b>${U.rankW} ${s.level}</b>${skPips(s.level)}</span>
      </button></li>`).join("");
    const tools = SK.tools.filter((t) => t.branch === b.id).map((t) => `
      <li><button type="button" class="sk-tool" data-tool="${t.id}" aria-pressed="false" aria-label="${t.name}">
        <img src="${t.img}" alt="" data-sk-img="${t.name}"><span class="sk-tool-name">${t.name}</span>
      </button></li>`).join("");
    return `
      <article class="sk-branch${b.main ? " is-main" : ""}" data-branch="${b.id}" style="--c:${b.color}">
        <header class="sk-branch-head">
          <span class="sk-ico">${SK_ICONS[b.icon]}</span>
          <div><p class="sk-tag">${skT(b.cls)}</p><h3>${skT(b.name)}</h3></div>
          <span class="sk-count">${SK.skills.filter((s) => s.branch === b.id).length} ${U.skillsW}</span>
        </header>
        <p class="sk-branch-text">${skT(b.text)}</p>
        <ul class="sk-skills">${skills}</ul>
        <div class="sk-tools-wrap"><p class="sk-panel-label">${U.branchTools}</p><ul class="sk-tools">${tools}</ul></div>
      </article>`;
  }).join("");

  target.innerHTML = `
    <div class="sk">
      <div class="sk-hud">
        <div><b>${U.title}</b><span>${U.sub}</span></div>
        <button type="button" class="sk-clear">${U.clear}</button>
      </div>
      <div class="sk-controls">
        <div class="sk-row" role="group" aria-label="${U.branches}"><span class="sk-label">${U.branches}</span><div class="sk-filters">${filters}</div></div>
        <div class="sk-row" role="group" aria-label="${U.builds}"><span class="sk-label">${U.builds}</span><div class="sk-builds">${builds}</div></div>
        <div class="sk-build-panel" hidden></div>
      </div>
      <div class="sk-layout">
        <div class="sk-branches">${branches}</div>
        <aside class="sk-inspector" id="sk-inspector" aria-label="${U.inspector}">
          <button type="button" class="sk-close" aria-label="${U.close}">×</button>
          <div class="sk-i-body"></div>
        </aside>
      </div>
      <p class="sk-hint">${U.hint}</p>
      <p class="sk-status sr-only" role="status" aria-live="polite"></p>
    </div>`;

  const root = target.querySelector(".sk");
  skFixImages(root);
  skBind(root);
  skPaint(root);
}

// Sustituye el renderizador antiguo antes de DOMContentLoaded.
window.renderSkills = renderSkills;

/* ==========================================================================
   HABILIDADES (GX) · integración en script.js
   La implementación sustituye window.renderSkills y conserva el cambio ES/EN.
   ========================================================================== */
(() => {
  "use strict";

  const IMG = "Imagenes/Habilidades/Aplicaciones/";

  /* ---------- Textos de interfaz ---------- */
  const UI = {
    es: {
      title: "Mapa de habilidades",
      sub: "Diseño es mi rama principal. IA, programación y arte la complementan para que pueda probar, explicar y construir mis ideas.",
      branches: "Ramas", skills: "habilidades", tools: "herramientas", branch: "rama", branchesW: "ramas",
      main: "Rama principal", support: "Rama complementaria",
      legend: "Nivel de dominio",
      levels: ["", "Aprendiendo", "Básico", "Intermedio", "Avanzado", "Experto"],
      avg: "Nivel medio",
      skillsTitle: "Habilidades", toolsTitle: "Herramientas de la rama",
      what: "Qué es", how: "Cómo la aplico", withTools: "Herramientas",
      expand: "Expandir todo", collapse: "Contraer todo",
      hint: "Pulsa una habilidad para ver el detalle. Usa las flechas ← → para cambiar de rama.",
      usedIn: "Usada en",
    },
    en: {
      title: "Skill map",
      sub: "Design is my main branch. AI, programming and art complement it so I can test, explain and build my ideas.",
      branches: "Branches", skills: "skills", tools: "tools", branch: "branch", branchesW: "branches",
      main: "Core branch", support: "Supporting branch",
      legend: "Mastery level",
      levels: ["", "Learning", "Basic", "Intermediate", "Advanced", "Expert"],
      avg: "Average level",
      skillsTitle: "Skills", toolsTitle: "Branch tools",
      what: "What it is", how: "How I apply it", withTools: "Tools",
      expand: "Expand all", collapse: "Collapse all",
      hint: "Tap a skill to see the details. Use the ← → arrow keys to switch branch.",
      usedIn: "Used in",
    },
  };

  /* ---------- Datos ----------
     n: nombre · l: nivel 1-5 · d: qué es · h: cómo la aplico · t: herramientas (nombres de la rama) */
  const BRANCHES = [
    {
      id: "design", color: "#e0a63a", main: true,
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 20.5 7.2v9.6L12 21.5 3.5 16.8V7.2z"/><path d="M12 2.5v19M3.5 7.2l17 9.6M20.5 7.2l-17 9.6"/></svg>',
      name: ["Diseño y prototipado", "Design and prototyping"],
      text: [
        "Mi base. Pienso las reglas como el idioma del juego: tienen que ser claras, pero dejar espacio para que el jugador las interprete y se sorprenda.",
        "My foundation. I see rules as the language of the game: they must be clear, yet leave room for the player to interpret them and be surprised.",
      ],
      skills: [
        { n: ["Diseño de narrativa", "Narrative design"], l: 5,
          d: ["Crear y estructurar historia, personajes, universo y diálogos, integrándolos con las mecánicas y la experiencia del jugador.", "Creating and structuring story, characters, world and dialogue, woven into the mechanics and the player experience."],
          h: ["Parto de la mecánica central y construyo la historia alrededor para que ambas se refuercen, no que compitan.", "I start from the core mechanic and build the story around it so both reinforce each other instead of competing."],
          t: ["Notion", "Miro"] },
        { n: ["Level design", "Level design"], l: 5,
          d: ["Diseñar espacios jugables, recorridos, retos, objetivos y ritmo para una experiencia equilibrada y atractiva.", "Designing playable spaces, routes, challenges, goals and pacing for a balanced, engaging experience."],
          h: ["Esbozo el recorrido, marco los picos de dificultad y de calma, y lo pruebo en graybox antes de pulir.", "I sketch the route, mark the peaks of challenge and calm, and test it in graybox before polishing."],
          t: ["Unity", "Unreal", "Miro"] },
        { n: ["Diseño de sistemas", "Systems design"], l: 5,
          d: ["Definir reglas, mecánicas, progresión, recursos y las relaciones entre los sistemas que forman el juego.", "Defining rules, mechanics, progression, resources and how the systems of a game relate to each other."],
          h: ["Modelo los bucles de juego, equilibro números en hojas y valido con prototipos jugables.", "I model the game loops, balance numbers in sheets and validate with playable prototypes."],
          t: ["Notion", "Miro", "Construct"] },
        { n: ["UX/UI", "UX/UI"], l: 5,
          d: ["Diseñar y optimizar la experiencia de usuario para que interfaces, sistemas y mecánicas sean claros, intuitivos y accesibles.", "Designing and optimizing the user experience so interfaces, systems and mechanics are clear, intuitive and accessible."],
          h: ["Hago wireframes y prototipos navegables, los pruebo con personas reales y simplifico lo que genera dudas.", "I build wireframes and clickable prototypes, test them with real people and simplify whatever causes doubt."],
          t: ["Figma", "Miro"] },
        { n: ["Prototipado y testeo", "Prototyping and testing"], l: 5,
          d: ["Crear prototipos para validar mecánicas, sistemas e ideas, detectar problemas e iterar antes de la implementación final.", "Building prototypes to validate mechanics, systems and ideas, spot problems and iterate before final implementation."],
          h: ["Prototipo lo mínimo para responder una pregunta concreta, observo cómo se juega y ajusto en ciclos cortos.", "I prototype the minimum needed to answer one specific question, watch how it is played and adjust in short cycles."],
          t: ["Unity", "Unreal", "Construct", "Figma"] },
        { n: ["Documentación", "Documentation"], l: 4,
          d: ["Estructurar y mantener la documentación del proyecto: mecánicas, sistemas, niveles y procesos.", "Structuring and maintaining project documentation: mechanics, systems, levels and processes."],
          h: ["Redacto GDD y esquemas vivos, cortos y fáciles de consultar para que todo el equipo vaya a una.", "I write living GDDs and diagrams, short and easy to consult, so the whole team stays aligned."],
          t: ["Notion", "Miro"] },
        { n: ["Gamificación", "Gamification"], l: 4,
          d: ["Aplicar principios y mecánicas de diseño de juegos a experiencias que no son juegos para fomentar participación y motivación.", "Applying game design principles and mechanics to non-game experiences to foster participation and motivation."],
          h: ["Identifico el objetivo real de la persona y diseño recompensas y progreso que lo apoyen sin forzarlo.", "I identify the person's real goal and design rewards and progress that support it without forcing it."],
          t: ["Figma", "Notion"] },
      ],
      tools: [
        ["Unity", IMG + "unity-logo.png"],
        ["Unreal", IMG + "Unreal.png"],
        ["Construct", IMG + "construct-logo-DF244B4ECA-seeklogo.com.png"],
        ["Figma", IMG + "Figma-logo.svg.png"],
        ["Miro", IMG + "Miro.png"],
        ["Notion", IMG + "Notion-logo.svg.png"],
      ],
    },
    {
      id: "ai", color: "#a98bff",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M18.5 16.5l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg>',
      name: ["Inteligencia artificial", "Artificial intelligence"],
      text: [
        "La uso para explorar y automatizar, nunca para decidir por mí. Siempre reviso y adapto el resultado.",
        "I use it to explore and automate, never to decide for me. I always review and adapt the output.",
      ],
      skills: [
        { n: ["Fundamentos de IA y ML", "AI and ML fundamentals"], l: 3,
          d: ["Conceptos base de inteligencia artificial y Machine Learning.", "Core concepts of artificial intelligence and Machine Learning."],
          h: ["Los uso para entender qué puede y qué no puede hacer una herramienta antes de integrarla en un proceso.", "I use them to understand what a tool can and cannot do before integrating it into a process."],
          t: ["ChatGPT", "Claude"] },
        { n: ["Prompting", "Prompting"], l: 4,
          d: ["Redactar instrucciones precisas para obtener resultados útiles a la primera.", "Writing precise instructions to get useful results first time."],
          h: ["Doy contexto, formato esperado y ejemplos, e itero el prompt igual que itero un prototipo.", "I give context, expected format and examples, and iterate the prompt the way I iterate a prototype."],
          t: ["ChatGPT", "Claude", "Gemini", "Copilot"] },
        { n: ["Herramientas de IA", "AI tools"], l: 3,
          d: ["Generar contenido y automatizar tareas repetitivas.", "Generating content and automating repetitive tasks."],
          h: ["Las uso para borradores, ideas y tareas de apoyo; el criterio final y la revisión son siempre míos.", "I use them for drafts, ideas and support tasks; final judgement and review are always mine."],
          t: ["Copilot", "ChatGPT", "Claude", "Gemini"] },
        { n: ["Análisis de datos", "Data analysis"], l: 3,
          d: ["Ordenar e interpretar feedback y datos de pruebas con ayuda de IA.", "Sorting and interpreting feedback and playtest data with AI support."],
          h: ["Agrupo comentarios de testeo por temas y busco patrones, contrastándolos después con lo observado.", "I group playtest comments by theme and look for patterns, then check them against what I observed."],
          t: ["ChatGPT", "Claude", "Gemini"] },
        { n: ["Selección de herramientas", "Tool selection"], l: 2,
          d: ["Elegir la herramienta que encaja con cada proyecto y necesidad.", "Choosing the tool that fits each project and need."],
          h: ["Comparo opciones según el objetivo, el coste y lo que aportan al flujo de trabajo real.", "I compare options by goal, cost and what they add to the real workflow."],
          t: ["Copilot", "ChatGPT", "Claude", "Gemini"] },
      ],
      tools: [
        ["Copilot", IMG + "IAs/microsoft-copilot.png"],
        ["ChatGPT", IMG + "IAs/chatgpt-logo-png_seeklogo-465219.png"],
        ["Claude", IMG + "IAs/claude-logo-png_seeklogo-554534.png"],
        ["Gemini", IMG + "IAs/Gemini-icon.png"],
      ],
    },
    {
      id: "code", color: "#ee6a3c",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14"/></svg>',
      name: ["Programación", "Programming"],
      text: [
        "Lo justo para que una idea se pueda jugar: prototipar mecánicas y comunicarme bien con el equipo técnico.",
        "Just enough to make an idea playable: prototyping mechanics and communicating well with the technical team.",
      ],
      skills: [
        { n: ["C# (Unity)", "C# (Unity)"], l: 4,
          d: ["Programar mecánicas, sistemas e interacciones en Unity.", "Programming mechanics, systems and interactions in Unity."],
          h: ["Implemento prototipos jugables de mecánicas y sistemas para probarlos cuanto antes.", "I implement playable prototypes of mechanics and systems to test them as early as possible."],
          t: ["C#"] },
        { n: ["Blueprints (Unreal)", "Blueprints (Unreal)"], l: 3,
          d: ["Lógica de puzles, eventos e interacciones con scripting visual en Unreal Engine.", "Puzzle, event and interaction logic with visual scripting in Unreal Engine."],
          h: ["Monto la lógica de un nivel o puzle sin escribir código para validar el diseño rápidamente.", "I wire up the logic of a level or puzzle without writing code to validate the design quickly."],
          t: ["Unreal Blueprint"] },
        { n: ["HTML, CSS y JS", "HTML, CSS and JS"], l: 3,
          d: ["Crear páginas web con diseño y funcionalidad.", "Building web pages with design and functionality."],
          h: ["Construyo mi portfolio y pequeñas herramientas interactivas, cuidando la accesibilidad y la claridad.", "I build my portfolio and small interactive tools, taking care of accessibility and clarity."],
          t: ["HTML", "CSS", "JavaScript"] },
        { n: ["C++ (aprendiendo)", "C++ (learning)"], l: 1,
          d: ["Lenguaje base de Unreal Engine, en aprendizaje.", "Core language of Unreal Engine, currently learning."],
          h: ["Lo estudio para ampliar mi base técnica y entender mejor cómo funciona un motor por dentro.", "I study it to widen my technical base and better understand how an engine works inside."],
          t: [] },
      ],
      tools: [
        ["C#", IMG + "Programación/c sharp.png"],
        ["Unreal Blueprint", IMG + "Programación/Unreal blueprint.png"],
        ["HTML", IMG + "Programación/Html.png"],
        ["CSS", IMG + "Programación/Css.png"],
        ["JavaScript", IMG + "Programación/Js.png"],
      ],
    },
    {
      id: "art", color: "#3fae8a",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20c4 0 5-2 5-4l8.5-8.5a2.1 2.1 0 00-3-3L6 13c-2 0-2 3-2 7z"/><path d="M13.5 6.5l3 3"/></svg>',
      name: ["Arte", "Art"],
      text: [
        "Me ayuda a pensar con claridad y a dar identidad propia a una idea, sin depender de nadie para enseñarla.",
        "It helps me think clearly and give an idea its own identity, without depending on anyone to show it.",
      ],
      skills: [
        { n: ["Pixel art", "Pixel art"], l: 4,
          d: ["Crear sprites y pequeños elementos visuales con una paleta limitada.", "Creating sprites and small visual elements with a limited palette."],
          h: ["Doy aspecto a prototipos con sprites propios para que la idea se entienda de un vistazo.", "I give prototypes a look with my own sprites so the idea is understood at a glance."],
          t: ["Aseprite", "Photoshop"] },
        { n: ["Bocetado", "Sketching"], l: 3,
          d: ["Hacer bocetos rápidos para desarrollar y comunicar ideas.", "Making quick sketches to develop and communicate ideas."],
          h: ["Dibujo antes de construir: personajes, pantallas y espacios en pocos trazos.", "I draw before building: characters, screens and spaces in a few strokes."],
          t: ["Photoshop", "Illustrator"] },
        { n: ["Diseño de mapas", "Map design"], l: 3,
          d: ["Diseñar mapas y niveles sobre cuadrícula.", "Designing grid-based maps and levels."],
          h: ["Planteo el flujo de un nivel en mapa antes de llevarlo al motor.", "I lay out a level's flow on a map before taking it to the engine."],
          t: ["Aseprite", "Illustrator"] },
        { n: ["Documentación visual", "Visual documentation"], l: 3,
          d: ["Crear esquemas y dibujos que expliquen mecánicas y sistemas.", "Creating diagrams and drawings that explain mechanics and systems."],
          h: ["Acompaño los documentos con esquemas claros para que se entiendan sin leer páginas.", "I accompany documents with clear diagrams so they can be understood without reading pages."],
          t: ["Illustrator", "Photoshop"] },
      ],
      tools: [
        ["Aseprite", IMG + "Dibujo/Logo_Aseprite.svg.png"],
        ["Photoshop", IMG + "Dibujo/Adobe_Photoshop_CC_icon.svg.png"],
        ["Illustrator", IMG + "Dibujo/Adobe_Illustrator_CC_icon.svg.png"],
      ],
    },
  ];

  /* ---------- Utilidades ---------- */
  let active = 0;
  const openSkills = new Set(); // claves "rama:índice" desplegadas

  const lang = () => (typeof language !== "undefined" && language === "en" ? 1 : 0);
  const tr = (a) => a[lang()];
  const esc = (v) =>
    String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const avg = (b) => b.skills.reduce((s, k) => s + k.l, 0) / b.skills.length;

  const meter = (n) =>
    `<span class="gx-meter" aria-hidden="true">${[1, 2, 3, 4, 5].map((i) => `<i${i <= n ? ' class="on"' : ""}></i>`).join("")}</span>`;

  function toolImg(branch, name) {
    const found = branch.tools.find((t) => t[0] === name);
    if (!found) return `<b class="gx-initials" aria-hidden="true">${esc(name.slice(0, 2).toUpperCase())}</b>`;
    return `<img src="${esc(found[1])}" alt="" loading="lazy" data-gx-name="${esc(name)}">`;
  }

  function fixImages(scope) {
    scope.querySelectorAll("img[data-gx-name]").forEach((img) => {
      const fallback = () => {
        const b = document.createElement("b");
        b.className = "gx-initials";
        b.setAttribute("aria-hidden", "true");
        b.textContent = img.dataset.gxName.replace(/[^a-z0-9#+]/gi, "").slice(0, 2).toUpperCase();
        img.replaceWith(b);
      };
      img.addEventListener("error", fallback, { once: true });
      if (img.complete && !img.naturalWidth) fallback();
    });
  }

  /* ---------- Plantillas ---------- */
  function statsHTML(u) {
    const totalSkills = BRANCHES.reduce((s, b) => s + b.skills.length, 0);
    const totalTools = BRANCHES.reduce((s, b) => s + b.tools.length, 0);
    const items = [
      [BRANCHES.length, u.branchesW],
      [totalSkills, u.skills],
      [totalTools, u.tools],
    ];
    return items.map(([n, w]) => `<li><b>${n}</b><span>${w}</span></li>`).join("");
  }

  function tabsHTML(u) {
    return BRANCHES.map((b, idx) => {
      const on = idx === active;
      return `
        <button type="button" role="tab" class="gx-tab" id="gx-tab-${idx}" aria-controls="gx-panel"
          aria-selected="${on}" tabindex="${on ? 0 : -1}" style="--c:${b.color}">
          <span class="gx-tab-ico" aria-hidden="true">${b.icon}</span>
          <span class="gx-tab-txt">
            <span class="gx-tab-name">${esc(tr(b.name))}</span>
            <span class="gx-tab-meta">${b.skills.length} ${u.skills} · ${b.tools.length} ${u.tools}</span>
          </span>
          ${b.main ? `<span class="gx-tab-star" title="${esc(u.main)}" aria-label="${esc(u.main)}">★</span>` : ""}
        </button>`;
    }).join("");
  }

  function skillHTML(b, s, idx, u) {
    const key = `${b.id}:${idx}`;
    const open = openSkills.has(key);
    const levelName = u.levels[s.l];
    const tools = s.t.length
      ? `<div class="gx-detail-block"><h5>${u.withTools}</h5>
           <ul class="gx-chips">${s.t.map((n) => `<li class="gx-chip">${toolImg(b, n)}<span>${esc(n)}</span></li>`).join("")}</ul>
         </div>`
      : "";
    return `
      <li class="gx-skill${open ? " is-open" : ""}" data-level="${s.l}">
        <h4 class="gx-skill-h">
          <button type="button" class="gx-skill-btn" id="gx-sb-${b.id}-${idx}" aria-expanded="${open}"
            aria-controls="gx-sd-${b.id}-${idx}" data-key="${key}">
            <span class="gx-skill-main">
              <span class="gx-skill-name">${esc(tr(s.n))}</span>
              <span class="gx-skill-short">${esc(tr(s.d))}</span>
            </span>
            <span class="gx-skill-level">
              ${meter(s.l)}
              <span class="gx-level-name">${esc(levelName)}</span>
            </span>
            <span class="gx-chev" aria-hidden="true"></span>
          </button>
        </h4>
        <div class="gx-skill-detail" id="gx-sd-${b.id}-${idx}" role="region" aria-labelledby="gx-sb-${b.id}-${idx}"${open ? "" : " hidden"}>
          <div class="gx-detail-block"><h5>${u.what}</h5><p>${esc(tr(s.d))}</p></div>
          <div class="gx-detail-block"><h5>${u.how}</h5><p>${esc(tr(s.h))}</p></div>
          ${tools}
        </div>
      </li>`;
  }

  function panelHTML(u) {
    const b = BRANCHES[active];
    const a = avg(b);
    const best = u.levels[Math.round(a)];
    const allOpen = b.skills.every((_, i) => openSkills.has(`${b.id}:${i}`));
    return `
      <aside class="gx-side">
        <p class="gx-kind">${b.main ? u.main : u.support}</p>
        <h3>${esc(tr(b.name))}</h3>
        <p class="gx-text">${esc(tr(b.text))}</p>
        <div class="gx-avg">
          <span class="gx-avg-label">${u.avg}</span>
          <span class="gx-avg-bar" role="img" aria-label="${a.toFixed(1)}/5"><i style="width:${(a / 5) * 100}%"></i></span>
          <span class="gx-avg-val">${best} · ${a.toFixed(1)}/5</span>
        </div>
        <h4 class="gx-block-title">${u.toolsTitle}</h4>
        <ul class="gx-tools">
          ${b.tools.map(([name, img]) => `<li class="gx-tool"><img src="${esc(img)}" alt="" loading="lazy" data-gx-name="${esc(name)}"><span>${esc(name)}</span></li>`).join("")}
        </ul>
      </aside>
      <div class="gx-main">
        <div class="gx-main-head">
          <h4 class="gx-block-title">${u.skillsTitle} <span>(${b.skills.length})</span></h4>
          <button type="button" class="gx-toggle-all" data-all="${allOpen ? "close" : "open"}">${allOpen ? u.collapse : u.expand}</button>
        </div>
        <ul class="gx-skills">${b.skills.map((s, i) => skillHTML(b, s, i, u)).join("")}</ul>
      </div>`;
  }

  /* ---------- Pintado y eventos ---------- */
  function paintPanel(root) {
    const u = UI[lang() ? "en" : "es"];
    const b = BRANCHES[active];
    root.querySelectorAll(".gx-tab").forEach((tab, idx) => {
      const on = idx === active;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
    });
    const panel = root.querySelector(".gx-panel");
    panel.setAttribute("aria-labelledby", `gx-tab-${active}`);
    panel.style.setProperty("--c", b.color);
    panel.innerHTML = panelHTML(u);
    fixImages(panel);
  }

  function selectBranch(root, idx, focus) {
    active = (idx + BRANCHES.length) % BRANCHES.length;
    paintPanel(root);
    const tab = root.querySelector(`#gx-tab-${active}`);
    if (focus) tab?.focus();
    // En móvil, mantiene visible la pestaña elegida dentro de la tira desplazable.
    tab?.scrollIntoView?.({ block: "nearest", inline: "center", behavior: "smooth" });
  }

  function bind(target) {
    if (target.dataset.gxBound) return;
    target.dataset.gxBound = "1";

    target.addEventListener("click", (e) => {
      const root = target.querySelector(".gx");
      if (!root) return;

      const tab = e.target.closest(".gx-tab");
      if (tab) {
        selectBranch(root, Number(tab.id.replace("gx-tab-", "")), false);
        return;
      }

      const btn = e.target.closest(".gx-skill-btn");
      if (btn) {
        const key = btn.dataset.key;
        const open = btn.getAttribute("aria-expanded") !== "true";
        if (open) openSkills.add(key); else openSkills.delete(key);
        btn.setAttribute("aria-expanded", String(open));
        const item = btn.closest(".gx-skill");
        item.classList.toggle("is-open", open);
        item.querySelector(".gx-skill-detail").hidden = !open;
        // Actualiza el texto del botón "expandir/contraer todo"
        const b = BRANCHES[active];
        const u = UI[lang() ? "en" : "es"];
        const all = b.skills.every((_, i) => openSkills.has(`${b.id}:${i}`));
        const tog = root.querySelector(".gx-toggle-all");
        if (tog) { tog.dataset.all = all ? "close" : "open"; tog.textContent = all ? u.collapse : u.expand; }
        return;
      }

      const toggle = e.target.closest(".gx-toggle-all");
      if (toggle) {
        const b = BRANCHES[active];
        const open = toggle.dataset.all === "open";
        b.skills.forEach((_, i) => (open ? openSkills.add(`${b.id}:${i}`) : openSkills.delete(`${b.id}:${i}`)));
        paintPanel(root);
      }
    });

    target.addEventListener("keydown", (e) => {
      const tab = e.target.closest(".gx-tab");
      if (!tab) return;
      const cur = Number(tab.id.replace("gx-tab-", ""));
      let next = null;
      if (e.key === "ArrowRight" || e.key === "ArrowDown") next = cur + 1;
      else if (e.key === "ArrowLeft" || e.key === "ArrowUp") next = cur - 1;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = BRANCHES.length - 1;
      if (next === null) return;
      e.preventDefault();
      selectBranch(target.querySelector(".gx"), next, true);
    });
  }

  function renderSkills() {
    const target = document.querySelector("#skills-list");
    if (!target) return;
    const u = UI[lang() ? "en" : "es"];

    target.innerHTML = `
      <div class="gx">
        <div class="gx-head">
          <div class="gx-head-copy">
            <h3>${u.title}</h3>
            <p>${u.sub}</p>
          </div>
          <ul class="gx-stats">${statsHTML(u)}</ul>
        </div>

        <div class="gx-legend" aria-label="${u.legend}">
          <span class="gx-legend-title">${u.legend}</span>
          <ul>
            ${[1, 2, 3, 4, 5].map((n) => `<li>${meter(n)}<span>${u.levels[n]}</span></li>`).join("")}
          </ul>
        </div>

        <div class="gx-tabs" role="tablist" aria-label="${u.branches}">${tabsHTML(u)}</div>
        <section class="gx-panel" id="gx-panel" role="tabpanel" tabindex="0"></section>
        <p class="gx-hint">${u.hint}</p>
      </div>`;

    paintPanel(target.querySelector(".gx"));
    bind(target);
  }

  window.renderSkills = renderSkills;
  // Si el DOM ya estaba listo (o script.js ya pintó la versión anterior), vuelve a pintar con este diseño.
  if (document.readyState !== "loading") renderSkills();
})();
