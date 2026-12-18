/*
 * ÍNDICE DE CONTENIDO
 * 01 Habilidades · 02 Proyectos · 03 Documentos · 04 Experiencia
 * 05 Reconocimientos · 06 Datos de contacto y configuración auxiliar
 * Edita aquí el contenido del portfolio; la interfaz se renderiza desde main.js.
 */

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
    title: { es: "Cabras Locas", en: "Cabras Locas" },
    type: { es: "Juego de cartas", en: "Card game" },
    date: { es: "2025", en: "2025" },
    status: { es: "Prototipo jugable", en: "Playable prototype" },
    description: {
      es: "Juego de cartas rápido y caótico donde cada ronda una cabra alocada reescribe las reglas de la mesa.",
      en: "Fast, chaotic card game where a mad goat rewrites the table rules every round.",
    },
    role: { es: "Diseño de reglas y sistemas", en: "Rules and systems design" },
    tools: { es: "Cartas impresas · Figma · Miro", en: "Printed cards · Figma · Miro" },
    image: "",
    video: "",
    cardImage: "",
    cardVideo: "",
    website: { enabled: false, url: "", label: { es: "Visitar la página del juego", en: "Visit the game website" } },
    theme: {
      primary: "#3b5a3a",
      deep: "#14201a",
      accent: "#e6c86e",
      secondary: "#ff6b4a",
      glow: "rgba(230, 200, 110, 0.14)",
      grid: "rgba(247, 243, 236, 0.08)",
      radius: "20px",
    },
    team: {
      name: { es: "Equipo Cabras", en: "Goat Team" },
      members: [
        { name: { es: "Pablo Menéndez-Morán" }, role: { es: "Diseño de reglas y sistemas", en: "Rules and systems design" } },
      ],
    },
    summary: {
      paragraphs: [
        {
          es: "Cabras Locas es un juego de cartas para 2-5 jugadores en el que cada ronda se revela una carta de Cabra que altera una regla: quién roba, cuánto vale cada palo o cómo se gana la baza.",
          en: "Cabras Locas is a card game for 2-5 players where each round reveals a Goat card that changes a rule: who draws, what each suit is worth or how a trick is won.",
        },
        {
          es: "El objetivo de diseño fue que las reglas cambiantes generasen risas y conversaciones, sin que nadie necesitase más de dos minutos para entender la mesa.",
          en: "The design goal was for the shifting rules to spark laughter and conversation, without anyone needing more than two minutes to understand the table.",
        },
      ],
      details: [
        { label: { es: "Género", en: "Genre" }, value: { es: "Cartas / Party game", en: "Cards / Party game" } },
        { label: { es: "Jugadores", en: "Players" }, value: { es: "2-5 jugadores", en: "2-5 players" } },
        { label: { es: "Duración", en: "Duration" }, value: { es: "15-20 min", en: "15-20 min" } },
        { label: { es: "Estado", en: "Status" }, value: { es: "Prototipo jugable", en: "Playable prototype" } },
      ],
    },
    gallery: [],
    contributions: [
      {
        title: { es: "Sistema de reglas cambiantes", en: "Shifting rules system" },
        text: {
          es: "Diseñé el mazo de Cabras como un conjunto de modificadores combinables y comprobé en partidas rápidas que ninguna combinación rompiese el juego.",
          en: "I designed the Goat deck as a set of combinable modifiers and checked in quick games that no combination broke the game.",
        },
        image: "",
        imageAlt: { es: "Mazo de cartas de Cabra", en: "Goat card deck" },
      },
    ],
    learned: {
      text: {
        es: "Aprendí a equilibrar el caos: las reglas locas funcionan cuando la regla base es lo bastante simple como para recordarla sin mirar la carta.",
        en: "I learned to balance chaos: wild rules work when the base rule is simple enough to remember without checking the card.",
      },
      points: [
        { es: "Probar con mesas reales desde el primer prototipo en papel.", en: "Testing with real tables from the first paper prototype." },
        { es: "Reducir el texto de las cartas a una frase.", en: "Cutting card text down to one sentence." },
      ],
    },
    visual: "visual-1",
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