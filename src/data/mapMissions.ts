export type MissionCategory = "exploracion" | "riego" | "mapeo" | "seguimiento";

export interface PlantMarkerData {
  id: string;
  name: string;
  scientificName: string;
  category: string;
  missionCategory: MissionCategory;
  description: string;
  location: string;
  lat: number;
  lng: number;
  type: "player" | "plant" | "challenge" | "mystery";
  points: number;
  imageUrl: string;
  plantId?: string;
  expectedCode?: string;
  curationStatus?: "pending" | "assigned" | "official" | "rejected";
  discoveredBy?: string;
  discoveredByInstitution?: string;
  botanicalFamily?: string;
  assignedInspector?: string;
  urgentBadge?: {
    label: string;
    tone: "orange" | "emerald" | "blue" | "purple";
  };
  question?: {
    q: string;
    options: string[];
    correct: number;
  };
}

export interface CategoryGuideInfo {
  id: MissionCategory;
  tabLabel: string;
  emoji: string;
  title: string;
  whatIsIt: string;
  steps: [string, string, string];
  rewardText: string;
  accentBg: string;
  accentText: string;
  accentBorder: string;
}

export const CATEGORY_GUIDES: Record<MissionCategory, CategoryGuideInfo> = {
  exploracion: {
    id: "exploracion",
    tabLabel: "Exploración",
    emoji: "🔍",
    title: "Exploración de Flora Nativa",
    whatIsIt:
      "Descubre y registra especies nativas clave de Huancayo para documentar la biodiversidad del Valle del Mantaro.",
    steps: [
      "1. Selecciona un pin verde en el mapa o pulsa 'Ir a misión'",
      "2. Toma una foto real o escanea la placa QR (código BIOWANKA)",
      "3. Desbloquea la especie en Mi Jardín y suma EcoPuntos",
    ],
    rewardText: "+15 a +35 EcoPuntos · Insignia Guardián de Hojas",
    accentBg: "bg-[#E7F4E4]",
    accentText: "text-[#1D5B34]",
    accentBorder: "border-emerald-200",
  },
  riego: {
    id: "riego",
    tabLabel: "Riego +7d",
    emoji: "💧",
    title: "Riego Urgente (+7 días sin agua)",
    whatIsIt:
      "Auxilia plantones jóvenes que llevan más de 1 semana sin riego registrado frente al clima seco andino.",
    steps: [
      "1. Ubica los pines naranja con gota de alerta (⚠️)",
      "2. Riega suavemente en la base del tallo temprano o al atardecer",
      "3. Sube tu foto de evidencia para reiniciar el contador de riego",
    ],
    rewardText: "+40 EcoPuntos · Insignia Protector Hídrico",
    accentBg: "bg-amber-50",
    accentText: "text-amber-800",
    accentBorder: "border-amber-200",
  },
  mapeo: {
    id: "mapeo",
    tabLabel: "Nuevo Mapeo",
    emoji: "🌱",
    title: "Nuevo Mapeo Ciudadano",
    whatIsIt:
      "Registra ejemplares nativos que aún no figuran en el mapa satelital usando tu GPS en vivo (funciona incluso offline).",
    steps: [
      "1. Acércate al ejemplar o toca su ubicación exacta en el mapa",
      "2. Pulsa '+ Registrar Planta' y completa su nombre y zona",
      "3. Valida el avistamiento para compartirlo con toda la comunidad",
    ],
    rewardText: "+25 a +40 EcoPuntos · Insignia Cartógrafo Wanka",
    accentBg: "bg-purple-50",
    accentText: "text-purple-800",
    accentBorder: "border-purple-200",
  },
  seguimiento: {
    id: "seguimiento",
    tabLabel: "Seguimiento",
    emoji: "📏",
    title: "Seguimiento Mensual de Crecimiento",
    whatIsIt:
      "Monitorea la altura, brotes nuevos y salud de los árboles nativos adoptados para asegurar su supervivencia.",
    steps: [
      "1. Visita una planta adoptada en tu parque o quebrada",
      "2. Registra su estado actual con fotografía o trivia de chequeo",
      "3. Mantén vivo tu bosque y haz crecer tu Árbol de la Sabiduría",
    ],
    rewardText: "+30 EcoPuntos · Insignia Maestro Botánico",
    accentBg: "bg-sky-50",
    accentText: "text-sky-800",
    accentBorder: "border-sky-200",
  },
};

export const HUANCAYO_MISSIONS: PlantMarkerData[] = [
  {
    id: "geraldine-player",
    name: "Geraldine (Tú)",
    scientificName: "Exploradora Activa",
    category: "Jugador",
    missionCategory: "exploracion",
    description: "¡Estás lista para explorar y proteger la flora del Valle del Mantaro!",
    location: "Calle Real / Huancayo Centro",
    lat: -12.0651,
    lng: -75.2049,
    type: "player",
    points: 0,
    imageUrl: "/assets/avatar-geraldine.png",
  },
  // --- EXPLORACIÓN ---
  {
    id: "cantuta-cerrito",
    name: "Cantuta Flor Sagrada",
    scientificName: "Cantua buxifolia",
    category: "Flor Nacional",
    missionCategory: "exploracion",
    description:
      "Crece en las laderas rocosas del Cerrito de la Libertad con flores acampanadas rojizas y púrpuras.",
    location: "Cerrito de la Libertad, Huancayo",
    lat: -12.0618,
    lng: -75.2005,
    type: "plant",
    points: 20,
    imageUrl: "/assets/cantuta.jpg",
    plantId: "cantuta",
    expectedCode: "BIOWANKA",
    urgentBadge: {
      label: "✨ Especie nueva para tu jardín",
      tone: "emerald",
    },
    question: {
      q: "¿De qué forma son las flores características de la Cantuta en el Cerrito de la Libertad?",
      options: [
        "Campanas tubulares colgantes de color rojizo/morado",
        "Pequeñas espinas secas",
        "Margaritas amarillas gigantes",
      ],
      correct: 0,
    },
  },
  {
    id: "quinual-torre",
    name: "Quinual Centenario",
    scientificName: "Polylepis racemosa",
    category: "Árbol Nativo",
    missionCategory: "exploracion",
    description:
      "Árbol de corteza milenaria en láminas de color rojizo. Atrapa la niebla andina y nutre los manantiales.",
    location: "Torre Torre · Formaciones geológicas",
    lat: -12.0535,
    lng: -75.1902,
    type: "plant",
    points: 35,
    imageUrl: "/assets/quinual.jpg",
    plantId: "quinual",
    expectedCode: "BIOWANKA",
    urgentBadge: {
      label: "✨ Especie emblemática (+35 pts)",
      tone: "emerald",
    },
    question: {
      q: "¿Por qué se desprenden láminas del tronco del Quinual?",
      options: [
        "Aislamiento térmico natural contra heladas nocturnas",
        "Por plagas de insectos",
        "Por falta de abono químico",
      ],
      correct: 0,
    },
  },
  {
    id: "muna-san-carlos",
    name: "Muña Silvestre",
    scientificName: "Minthostachys mollis",
    category: "Hierba Aromática",
    missionCategory: "exploracion",
    description:
      "Hierba silvestre de aroma mentolado fresco que crece en colinas andinas y bordes de chacras.",
    location: "Colinas de San Carlos y Cerrito",
    lat: -12.0592,
    lng: -75.214,
    type: "plant",
    points: 15,
    imageUrl: "/assets/muna.jpg",
    plantId: "muna",
    expectedCode: "BIOWANKA",
    urgentBadge: {
      label: "✨ Especie nueva para tu jardín",
      tone: "emerald",
    },
    question: {
      q: "¿Para qué se utiliza tradicionalmente la infusión de Muña en Huancayo?",
      options: [
        "Alivio estomacal y mal de altura (soroche)",
        "Para teñir lana de negro",
        "Como combustible de lámpara",
      ],
      correct: 0,
    },
  },
  {
    id: "quishuar-identidad",
    name: "Quishuar Sagrado",
    scientificName: "Buddleja coriacea",
    category: "Árbol Andino",
    missionCategory: "exploracion",
    description:
      "Árbol de madera noble y flores anaranjadas brillantes que atraen colibríes en el Parque de la Identidad Wanka.",
    location: "Parque de la Identidad Wanka, Huancayo",
    lat: -12.0695,
    lng: -75.2115,
    type: "plant",
    points: 30,
    imageUrl: "/assets/quishuar.jpg",
    plantId: "quishuar",
    expectedCode: "BIOWANKA",
    urgentBadge: {
      label: "✨ Especie nueva para tu jardín",
      tone: "emerald",
    },
    question: {
      q: "¿Qué fauna nativa poliniza principalmente las flores anaranjadas del Quishuar?",
      options: [
        "Colibríes andinos y abejas nativas",
        "Peces del río Mantaro",
        "Reptiles marinos",
      ],
      correct: 0,
    },
  },
  {
    id: "colli-shullcas",
    name: "Colli Andino del Shullcas",
    scientificName: "Buddleja incana",
    category: "Árbol Protector",
    missionCategory: "exploracion",
    description:
      "Árbol resistente a heladas y vientos de quebrada que protege los suelos ribereños del río Shullcas.",
    location: "Ribera del Río Shullcas, Huancayo",
    lat: -12.0575,
    lng: -75.2072,
    type: "plant",
    points: 25,
    imageUrl: "/assets/colli.jpg",
    plantId: "colli",
    expectedCode: "BIOWANKA",
    urgentBadge: {
      label: "✨ Especie nueva para tu jardín",
      tone: "emerald",
    },
    question: {
      q: "¿Qué función ecológica cumple el Colli en las riberas del río Shullcas?",
      options: [
        "Frena la erosión del suelo y resiste heladas andinas",
        "Consume todo el agua subterránea",
        "Impide el crecimiento de otras plantas",
      ],
      correct: 0,
    },
  },
  // --- RIEGO URGENTE (+7 DÍAS) ---
  {
    id: "riego-quinual-torre",
    name: "Quinual Joven en Estrés",
    scientificName: "Polylepis racemosa",
    category: "Alerta de Riego",
    missionCategory: "riego",
    description:
      "Plantón trasplantado hace 3 semanas en ladera expuesta al viento seco. Requiere riego de apoyo urgente.",
    location: "Torre Torre · Sector Mirador",
    lat: -12.0558,
    lng: -75.1935,
    type: "plant",
    points: 40,
    imageUrl: "/assets/quinual.jpg",
    plantId: "quinual",
    expectedCode: "BIOWANKA",
    urgentBadge: {
      label: "⚠️ Sin riego hace 9 días",
      tone: "orange",
    },
    question: {
      q: "¿En qué horario debes regar este Quinual joven en Huancayo?",
      options: [
        "Temprano en la mañana o al atardecer en la base del tallo",
        "Al mediodía bajo el sol directo sobre las hojas",
        "Con agua jabonosa reciclada",
      ],
      correct: 0,
    },
  },
  {
    id: "riego-colli-shullcas",
    name: "Colli Protector de Ribera",
    scientificName: "Buddleja incana",
    category: "Alerta de Riego",
    missionCategory: "riego",
    description:
      "Ejemplar joven en zona alta de Palián sin lluvias recientes. Necesita hidratación en poza de tierra.",
    location: "Quebrada Palián / Río Shullcas",
    lat: -12.0465,
    lng: -75.183,
    type: "plant",
    points: 40,
    imageUrl: "/assets/colli.jpg",
    plantId: "colli",
    expectedCode: "BIOWANKA",
    urgentBadge: {
      label: "⚠️ Sin riego hace 11 días",
      tone: "orange",
    },
    question: {
      q: "¿Qué ayuda a retener la humedad después de regar el Colli?",
      options: [
        "Colocar mulch de hojarasca o paja ichu alrededor de la base",
        "Dejar las raíces descubiertas al aire",
        "Compactar cemento alrededor del tronco",
      ],
      correct: 0,
    },
  },
  // --- NUEVO MAPEO ---
  {
    id: "mystery-shullcas",
    name: "Especie sin Catalogar · Shullcas",
    scientificName: "Mapeo Pendiente de Ribera",
    category: "Nuevo Mapeo",
    missionCategory: "mapeo",
    description:
      "Se reportó un arbusto nativo cerca del Río Shullcas aún sin ficha fotográfica ni coordenadas exactas.",
    location: "Ribera del Río Shullcas, El Tambo",
    lat: -12.0498,
    lng: -75.2195,
    type: "mystery",
    points: 40,
    imageUrl: "/assets/quishuar.jpg",
    expectedCode: "BIOWANKA",
    urgentBadge: {
      label: "🌱 Falta georreferenciar",
      tone: "purple",
    },
    question: {
      q: "¿Por qué es crucial mapear vegetación nativa en las riberas del Río Shullcas?",
      options: [
        "Prevenir la erosión de laderas y proteger la cuenca",
        "Para bloquear el curso del río",
        "Para reducir la sombra",
      ],
      correct: 0,
    },
  },
  // --- SEGUIMIENTO ---
  {
    id: "quishuar-identidad",
    name: "Quishuar Adoptado",
    scientificName: "Buddleja coriacea",
    category: "Seguimiento Mensual",
    missionCategory: "seguimiento",
    description:
      "Árbol sagrado en el Parque de la Identidad Wanka. Verifica su crecimiento mensual y presencia de colibríes.",
    location: "Parque de la Identidad Wanka",
    lat: -12.0548,
    lng: -75.2065,
    type: "challenge",
    points: 30,
    imageUrl: "/assets/quishuar.jpg",
    plantId: "quishuar",
    expectedCode: "BIOWANKA",
    urgentBadge: {
      label: "📏 Chequeo mensual activo",
      tone: "blue",
    },
    question: {
      q: "¿Qué polinizador andino visita constantemente las flores anaranjadas del Quishuar?",
      options: [
        "Colibríes andinos",
        "Pelícanos costeros",
        "Peces de río",
      ],
      correct: 0,
    },
  },
  {
    id: "seguimiento-cantuta-plaza",
    name: "Cantuta Juvenil · Constitución",
    scientificName: "Cantua buxifolia",
    category: "Seguimiento Mensual",
    missionCategory: "seguimiento",
    description:
      "Planta adoptada por brigadas escolares en Huancayo. Confirma que sus brotes estén sanos y sin plagas.",
    location: "Plaza Constitución, Huancayo",
    lat: -12.0682,
    lng: -75.21,
    type: "challenge",
    points: 30,
    imageUrl: "/assets/cantuta.jpg",
    plantId: "cantuta",
    expectedCode: "BIOWANKA",
    urgentBadge: {
      label: "📏 Monitoreo escolar",
      tone: "blue",
    },
    question: {
      q: "¿Qué indica que una Cantuta joven está creciendo saludable?",
      options: [
        "Hojas verdes firmes y nuevos brotes terminales",
        "Tallo completamente seco y quebradizo",
        "Ausencia total de raíces",
      ],
      correct: 0,
    },
  },
];
