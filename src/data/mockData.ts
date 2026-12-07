import { Plant, Mission, UserProgress, MapPin } from "@/types";

export const HUANCAYO_CENTER = {
  lat: -12.0651,
  lng: -75.2049,
};

export const MOCK_USER: UserProgress = {
  name: "Geraldine",
  avatarUrl: "/assets/avatar-geraldine.png",
  level: 1,
  levelName: "Explorador Novato",
  currentPoints: 0,
  nextLevelPoints: 250,
  knownPlantsCount: 0,
  totalMissionsCompleted: 0,
  badges: [
    {
      id: "badge-leaf",
      title: "Guardián de Hojas",
      icon: "leaf",
      unlocked: false,
      colorScheme: "locked",
      description: "Identifica tus primeras plantas nativas en el valle.",
    },
    {
      id: "badge-tree",
      title: "Protector de Bosques",
      icon: "tree",
      unlocked: false,
      colorScheme: "locked",
      description: "Ubica especies arbóreas nativas como el Quinual.",
    },
    {
      id: "badge-flower",
      title: "Flor Sagrada Inca",
      icon: "flower",
      unlocked: false,
      colorScheme: "locked",
      description: "Encuentra y escanea la flor nacional Cantuta.",
    },
    {
      id: "badge-locked-1",
      title: "Maestro Botánico Wanka",
      icon: "lock",
      unlocked: false,
      colorScheme: "locked",
      description: "Alcanza 200 puntos y descubre 5 plantas nativas.",
    },
  ],
};

export const NATIVE_PLANTS: Plant[] = [
  {
    id: "quinual",
    name: "Quinual",
    scientificName: "Polylepis racemosa",
    description: "Árbol andino milenario de corteza rojiza laminada, vital para la captación de agua en las alturas del Valle del Mantaro.",
    imageUrl: "/assets/quinual.jpg",
    category: "Árbol Nativo",
    rarity: "emblemática",
    locationHuancayo: "Torre Torre & Alturas de Ocopilla",
    pointsReward: 35,
    altitudeRange: "3,400 – 4,500 m s.n.m.",
    huancayoImpact:
      "Actúa como esponja hídrica natural en las microcuencas del Shullcas y Huaytapallana, captando neblina y protegiendo laderas contra deslizamientos.",
    history:
      "Considerado árbol sagrado en los Andes centrales; la cultura Wanka y el Tahuantinsuyo conservaron bosques de queñua para asegurar agua limpia todo el año.",
    careTips:
      "Prefiere suelos bien drenados, riego moderado cada 3–4 días en plantones y cobertura de ichu contra heladas.",
  },
  {
    id: "quishuar",
    name: "Quishuar",
    scientificName: "Buddleja coriacea",
    description: "Árbol sagrado de madera incorruptible usado desde tiempos incaicos, con flores anaranjadas brillantes que atraen colibríes.",
    imageUrl: "/assets/quishuar.jpg",
    category: "Árbol Andino",
    rarity: "nativa",
    locationHuancayo: "Parque Huamanmarca & Cajas Chico",
    pointsReward: 30,
    altitudeRange: "3,100 – 3,900 m s.n.m.",
    huancayoImpact:
      "Sus flores alimentan colibríes andinos y abejas nativas en parques urbanos de Huancayo, además de estabilizar riberas y linderos agrícolas.",
    history:
      "En época incaica su madera incorruptible se tallaba para figuras ceremoniales y herramientas agrícolas del Valle del Mantaro.",
    careTips:
      "Resiste frío y viento; requiere poda ligera después de la floración y luz solar directa.",
  },
  {
    id: "cantuta",
    name: "Cantuta",
    scientificName: "Cantua buxifolia",
    description: "Flor nacional del Perú y flor sagrada de los Incas. Sus campanas rojizas y rosadas decoran los quebradas de Huancayo.",
    imageUrl: "/assets/cantuta.jpg",
    category: "Arbusto Floral",
    rarity: "emblemática",
    locationHuancayo: "Parque de la Identidad Huanca & Cerrito de la Libertad",
    pointsReward: 20,
    altitudeRange: "2,800 – 3,800 m s.n.m.",
    huancayoImpact:
      "Embellece corredores ecológicos urbanos y sostiene poblaciones de polinizadores locales como el picaflor gigante en el Cerrito de la Libertad.",
    history:
      "Flor sagrada de los Incas y Flor Nacional del Perú; en Huancayo adorna festividades tradicionales y simboliza identidad andina.",
    careTips:
      "Riego cada 2–3 días en verano seco, suelo fértil con compost y exposición solar parcial o plena.",
    videoUrl: "https://www.youtube.com/embed/ZaYo5tR4Tns",
  },
  {
    id: "colli",
    name: "Colli",
    scientificName: "Buddleja incana",
    description: "Árbol resistente a heladas y vientos andinos, de hojas plateadas por el envés, esencial para reforestar laderas.",
    imageUrl: "/assets/colli.jpg",
    category: "Árbol Protector",
    rarity: "nativa",
    locationHuancayo: "Quebrada Las Trancas & Palián",
    pointsReward: 25,
    altitudeRange: "3,000 – 3,800 m s.n.m.",
    huancayoImpact:
      "Principal aliado en la reforestación de las riberas del río Shullcas: frena la erosión y forma cortinas rompevientos naturales.",
    history:
      "Utilizado históricamente por agricultores del Mantaro como cerco vivo protector de cultivos frente a las heladas nocturnas.",
    careTips:
      "Muy resistente a sequías una vez establecido; regar en la base durante el primer año.",
  },
  {
    id: "muna",
    name: "Muña",
    scientificName: "Minthostachys mollis",
    description: "Hierba aromática andina famosa por sus propiedades digestivas y su fragancia fresca, abundante en los cerros de Huancayo.",
    imageUrl: "/assets/muna.jpg",
    category: "Hierba Aromática",
    rarity: "común",
    locationHuancayo: "Cerrito de la Libertad & Huari",
    pointsReward: 15,
    altitudeRange: "2,700 – 3,600 m s.n.m.",
    huancayoImpact:
      "Cubre suelos degradados protegiéndolos de la lluvia intensa y funciona como repelente natural de plagas en biohuertos escolares.",
    history:
      "Planta medicinal ancestral del Valle del Mantaro usada desde tiempos prehispánicos para aliviar el soroche, digestión y conservar tubérculos.",
    careTips:
      "Crece rápido con luz solar y riego ligero cada 3 días; evita encharcamientos.",
  },
];

export const MAP_PINS: MapPin[] = [
  {
    id: "pin-player",
    title: "Geraldine",
    subtitle: "¡Nueva misión disponible!",
    type: "player",
    lat: -12.0651,
    lng: -75.2049,
    color: "#3E7E36",
    data: { role: "Exploradora Activa" },
  },
  {
    id: "pin-cantuta-cerrito",
    title: "Cantuta Sagrada",
    subtitle: "Cerrito de la Libertad",
    type: "plant",
    lat: -12.063,
    lng: -75.215,
    color: "#52A447",
    data: { plantId: "cantuta", points: 20 },
  },
  {
    id: "pin-quinual-torre",
    title: "Quinual Centenario",
    subtitle: "Senda a Torre Torre",
    type: "plant",
    lat: -12.055,
    lng: -75.195,
    color: "#52A447",
    data: { plantId: "quinual", points: 35 },
  },
  {
    id: "pin-quishuar-identidad",
    title: "Bosquete de Quishuar",
    subtitle: "Parque Identidad Wanka",
    type: "plant",
    lat: -12.074,
    lng: -75.201,
    color: "#52A447",
    data: { plantId: "quishuar", points: 30 },
  },
  {
    id: "pin-challenge-mantaro",
    title: "Gran Reto de Reforestación",
    subtitle: "Plaza Constitución - Desafío Semanal",
    type: "challenge",
    lat: -12.068,
    lng: -75.211,
    color: "#865DFF",
    data: { reward: "Copa Huanca +50 pts" },
  },
  {
    id: "pin-mystery-shullcas",
    title: "Misterio del Río Shullcas",
    subtitle: "¿Qué especie secreta crece aquí?",
    type: "mystery",
    lat: -12.072,
    lng: -75.191,
    color: "#E6A728",
    data: { reward: "Insignia Secreta" },
  },
];

export const CURRENT_MISSION: Mission = {
  id: "mission-cantuta-qr",
  title: "Encuentra una Cantuta",
  description: "Busca esta planta en tu entorno y escanea el código QR o ingresa su código botánico.",
  points: 20,
  iconName: "qr-code",
  category: "escaneo",
  plantTarget: "cantuta",
  imageUrl: "/assets/cantuta-mission.jpg",
  badgeReward: "Flor Sagrada Inca",
};

export const INTERACTIVE_MISSIONS: Mission[] = [
  {
    id: "m-1",
    title: "Encuentra plantas nativas",
    description: "Localiza y fotografía especies autóctonas en Huancayo.",
    points: 20,
    iconName: "search",
    category: "identificacion",
  },
  {
    id: "m-2",
    title: "Responde cuestionarios",
    description: "Demuestra tus conocimientos sobre flora andina.",
    points: 30,
    iconName: "clipboard-list",
    category: "trivia",
  },
  {
    id: "m-3",
    title: "Siembra y aporta",
    description: "Participa en jornadas de reforestación escolar.",
    points: 50,
    iconName: "sprout",
    category: "siembra",
  },
  {
    id: "m-4",
    title: "Escanea y aprende",
    description: "Lee los códigos QR en parques de Huancayo.",
    points: 25,
    iconName: "camera",
    category: "escaneo",
  },
];
