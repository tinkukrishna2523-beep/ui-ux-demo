export const site = {
  name: "Nocturne",
  tagline: "Film & Motion Studio",
  description:
    "Nocturne is an independent film and motion studio in Paris and New York, making cinematic brand films, campaigns and music films for brands that would rather be felt than forgotten.",
  email: "hello@nocturne.studio",
  pressEmail: "press@nocturne.studio",
  socials: [
    { label: "Instagram", href: "https://www.instagram.com/" },
    { label: "Vimeo", href: "https://vimeo.com/" },
    { label: "LinkedIn", href: "https://www.linkedin.com/" },
    { label: "Behance", href: "https://www.behance.net/" },
  ],
};

export const projects = [
  {
    slug: "the-quiet-hours",
    title: "The Quiet Hours",
    client: "Maison Élan",
    category: "Brand Film",
    year: "2025",
    location: "Paris, France",
    featured: true,
    summary:
      "A movement-led film for Maison Élan's debut fragrance — where fabric, skin and silence do the talking.",
    lede: "A fragrance doesn't announce itself. It lingers. For Maison Élan's first scent, we made a film that moves the same way.",
    approachTitle: "Make the invisible feel physical.",
    approach: [
      "The brief was simple and terrifying: launch a fragrance without ever showing the bottle. So we built the film around sensation instead — the weight of fabric, the pull of breath, the half-second before a movement begins.",
      "Working with choreographer Inès Moreau and a single practical light source, we shot in a disused Paris theatre over three nights. No dialogue. No product shot. Just a body, a dress and the dark.",
    ],
    services: ["Direction", "Choreography", "Production", "Color", "Original Score"],
    cardImage: "/images/work-quiet-hours.webp",
    cardAlt: "Black and white portrait of a woman with her eyes closed, head tilted upward against darkness",
    heroImage: "/images/hero-dancer.webp",
    heroAlt: "A dancer in a flowing white dress suspended mid-movement against a black stage",
    heroLayout: "portrait",
    gallery: [
      {
        src: "/images/work-quiet-hours.webp",
        alt: "Black and white close portrait of a dancer, eyes closed, face lifted toward the light",
        caption: "Still 01 — The turn, 00:42",
      },
      {
        src: "/images/work-quiet-still-2.webp",
        alt: "Two women in red sequin dresses standing close together, faces out of frame",
        caption: "Campaign portrait — L'Écho, spring issue",
      },
    ],
    stats: [
      { value: "+312%", label: "Brand search lift in the first 30 days" },
      { value: "41M", label: "Organic views across film and cutdowns" },
      { value: "4", label: "International film festival selections" },
    ],
    quote: {
      text: "Nocturne didn't make us an ad. They made us a feeling people wanted to live inside.",
      author: "Camille Laurent",
      role: "Global Creative Director, Maison Élan",
    },
  },
  {
    slug: "salt-and-silence",
    title: "Salt & Silence",
    client: "Aurelia",
    category: "Campaign Film",
    year: "2025",
    location: "Ericeira, Portugal",
    featured: true,
    summary:
      "A salt-air campaign shot at first light along the Atlantic, where the water does all the talking.",
    lede: "For Aurelia's mineral skincare line, we went where the product begins — into cold water, early light and the quiet rituals of the shore.",
    approachTitle: "Less copy. More weather.",
    approach: [
      "Most beauty campaigns try to fill every frame. We did the opposite. The film moves at the pace of a tide, letting horizon, foam and skin carry the story.",
      "Shot practically over five dawns in Ericeira, every texture in the campaign is real — real salt, real wind, real goosebumps. The only thing added in post was the score.",
    ],
    services: ["Creative Direction", "Production", "Underwater Photography", "Color Grade", "Sound Design"],
    cardImage: "/images/work-salt-silence.webp",
    cardAlt: "Dark teal ocean swell rolling beneath a soft pastel dawn sky",
    heroImage: "/images/work-salt-silence.webp",
    heroAlt: "Dark teal ocean swell rolling beneath a soft pastel dawn sky",
    heroLayout: "wide",
    gallery: [
      {
        src: "/images/work-salt-still-1.webp",
        alt: "Aerial view of turquoise waves folding onto a pale sand beach",
        caption: "Still 01 — Where the water pulls back",
      },
      {
        src: "/images/work-salt-still-2.webp",
        alt: "Golden evening light catching a breaking wave along a dark shore",
        caption: "Still 02 — Last light, Ericeira",
      },
    ],
    stats: [
      { value: "+68%", label: "Add-to-cart rate during launch week" },
      { value: "12", label: "Markets rolled out from one master film" },
      { value: "2.4M", label: "Earned views before paid media began" },
    ],
    quote: {
      text: "It felt less like a campaign and more like a memory of the sea.",
      author: "Sofia Almeida",
      role: "Brand Director, Aurelia",
    },
  },
  {
    slug: "afterglow",
    title: "Afterglow",
    client: "KIN",
    category: "Music Film",
    year: "2024",
    location: "New York, USA",
    featured: true,
    summary:
      "A nocturne for KIN's Afterglow — one long night, one city, and the heat that lingers after the lights go out.",
    lede: "Afterglow is a song about the hour after everything ends. We gave it a city with no one left in it.",
    approachTitle: "Shoot the silence after the chorus.",
    approach: [
      "Instead of cutting to the beat, we let the camera drift. Rain-slick streets, sodium light and a steadicam move turn three city blocks into a single exhale.",
      "The performance footage was captured live at KIN's sold-out Bowery show and projected behind her throughout the film — a feedback loop between the crowd and the screen.",
    ],
    services: ["Direction", "Cinematography", "Live Production", "VFX", "Edit"],
    cardImage: "/images/work-afterglow.webp",
    cardAlt: "Empty city street at night washed in neon magenta and deep blue light",
    heroImage: "/images/work-afterglow.webp",
    heroAlt: "Empty city street at night washed in neon magenta and deep blue light",
    heroLayout: "wide",
    gallery: [
      {
        src: "/images/work-afterglow-still-1.webp",
        alt: "Rainy New York avenue at dusk, headlights reflecting on wet asphalt between tall buildings",
        caption: "Still 01 — 3:14 a.m., Broadway",
      },
      {
        src: "/images/work-afterglow-still-2.webp",
        alt: "Warm amber stage lights cutting through haze over a silhouetted concert crowd",
        caption: "Still 02 — The Bowery, live",
      },
    ],
    stats: [
      { value: "18M", label: "Views in the first two weeks" },
      { value: "#3", label: "Trending music video, US" },
      { value: "1", label: "Continuous city shot, no cuts" },
    ],
    quote: {
      text: "The video made me hear my own song differently. That never happens.",
      author: "KIN",
      role: "Artist",
    },
  },
  {
    slug: "chrome-meridian",
    title: "Chrome Meridian",
    client: "Aether Motors",
    category: "Automotive Film",
    year: "2024",
    location: "Estoril & Alentejo",
    featured: true,
    summary:
      "A visceral launch film for Aether's first electric grand tourer — machine and landscape, reduced to light and motion.",
    lede: "An electric car should feel alive. For the Meridian launch, we traded spec sheets for sensation.",
    approachTitle: "Design a sound you can see.",
    approach: [
      "We wanted the film to feel like the car: precise, quiet, then suddenly immense. A forest at dawn, a tunnel, a stretch of empty coast road — each location chosen for how it would fold light across the bodywork.",
      "Every note in the film is a composition. The score was built from the car's own motor frequencies, pitch-shifted and arranged for strings.",
    ],
    services: ["Concept", "Direction", "Production", "CG Enhancement", "Sound Design"],
    cardImage: "/images/work-chrome.webp",
    cardAlt: "Orange sports car parked head-on in a dark forest clearing",
    heroImage: "/images/work-chrome-hero.webp",
    heroAlt: "Silver sports coupe parked inside a dark concrete garage, lit from above",
    heroLayout: "wide",
    gallery: [
      {
        src: "/images/work-chrome-still-1.webp",
        alt: "Silver coupe parked on a coastal road at dusk with misty mountains beyond",
        caption: "Still 01 — First light, Estoril coast",
      },
      {
        src: "/images/work-chrome-still-2.webp",
        alt: "Wide red desert valley with sandstone buttes under a pale sky",
        caption: "Treatment plate — The long road, Alentejo",
      },
    ],
    stats: [
      { value: "5.1M", label: "Reservations page visits in 48 hours" },
      { value: "+43%", label: "Search interest for Aether Motors" },
      { value: "6", label: "Craft awards across film and sound" },
    ],
    quote: {
      text: "They understood that selling a car is really about selling the road ahead.",
      author: "Tomás Varela",
      role: "Chief Marketing Officer, Aether Motors",
    },
  },
  {
    slug: "north-of-nowhere",
    title: "North of Nowhere",
    client: "Fjord & Co",
    category: "Travel Film",
    year: "2023",
    location: "Senja, Norway",
    featured: true,
    summary:
      "A featurette for Fjord & Co — three hundred miles north of the last signal, where the landscape sets the pace.",
    lede: "Some places don't fit in a brochure. We spent eleven days above the Arctic Circle to make one that does.",
    approachTitle: "Let the landscape lead.",
    approach: [
      "We stripped the crew to six people and carried everything we needed in two vans. No generators, no cranes — just a camera, the weather and the patience to wait for the light to change its mind.",
      "The resulting film unfolds like a short piece of cinema: a traveller, a vast silence and the slow reveal that being small is the whole point.",
    ],
    services: ["Direction", "Documentary Cinematography", "Edit", "Grade", "Sound"],
    cardImage: "/images/work-north.webp",
    cardAlt: "Snow-covered mountain peaks beneath the Milky Way and a shooting star",
    heroImage: "/images/work-north.webp",
    heroAlt: "Snow-covered mountain peaks beneath the Milky Way and a shooting star",
    heroLayout: "wide",
    gallery: [
      {
        src: "/images/work-north-still-1.webp",
        alt: "Layered mountain ridges fading into warm peach haze at dusk",
        caption: "Still 01 — Layers, Senja",
      },
      {
        src: "/images/work-north-still-2.webp",
        alt: "A photographer on a rocky peak above a sea of clouds at dawn",
        caption: "Still 02 — Above the cloud line",
      },
    ],
    stats: [
      { value: "9", label: "Film festival selections worldwide" },
      { value: "+37%", label: "Direct bookings for winter expeditions" },
      { value: "11", label: "Days on location with a six-person crew" },
    ],
    quote: {
      text: "Every frame looked like somewhere you'd already been homesick for.",
      author: "Ingrid Halvorsen",
      role: "Founder, Fjord & Co",
    },
  },
  {
    slug: "weight-of-light",
    title: "Weight of Light",
    client: "Atelier 9",
    category: "Architecture Film",
    year: "2023",
    location: "Copenhagen, Denmark",
    featured: false,
    summary:
      "An installation film for Atelier 9 — how shadow moves through stone, steel and glass over the course of a single day.",
    lede: "Architecture is usually photographed as a finished object. We wanted to film it as an event — the day moving across a building.",
    approachTitle: "Time-lapse, slowed to a breath.",
    approach: [
      "Using fixed camera positions and a fourteen-hour shooting window, we captured the same six frames from dawn to dusk. What changes is never the building — it's the light, and what the light makes you feel.",
      "The film premiered as a four-storey projection inside Atelier 9's Copenhagen studio, with the score performed live by a string quartet as the sun went down.",
    ],
    services: ["Direction", "Motion Control", "Time-lapse", "CG Overlay", "Sound"],
    cardImage: "/images/work-light.webp",
    cardAlt: "Sculptural orange building curves rising against a clear blue sky",
    heroImage: "/images/work-light-hero.webp",
    heroAlt: "Black and white view looking up between glass skyscrapers under heavy clouds",
    heroLayout: "wide",
    gallery: [
      {
        src: "/images/work-light-still-1.webp",
        alt: "Angular white contemporary building with faceted glass facade against bright sky",
        caption: "Still 01 — North elevation, 07:14",
      },
      {
        src: "/images/work-light.webp",
        alt: "Sculptural orange building curves rising against a clear blue sky",
        caption: "Still 02 — Curved façade study",
      },
    ],
    stats: [
      { value: "3", label: "Design awards for spatial film" },
      { value: "14 hrs", label: "Continuous capture, dawn to dusk" },
      { value: "1", label: "Building, six perspectives" },
    ],
    quote: {
      text: "Nocturne found a way to make time visible.",
      author: "Jonas Reuter",
      role: "Principal, Atelier 9",
    },
  },
];

export const services = [
  {
    num: "01",
    title: "Brand Films",
    description: "Cinematic stories that make a brand mean something.",
    tags: "Strategy · Script · Direction · Production",
    preview: "/images/work-quiet-hours.webp",
    previewAlt: "Moody black and white portrait from a Nocturne brand film",
  },
  {
    num: "02",
    title: "Campaigns",
    description: "Worlds that hold together across every frame and feed.",
    tags: "Art Direction · Stills · Editorial · Social Cuts",
    preview: "/images/work-chrome.webp",
    previewAlt: "Orange sports car photographed in a dark forest for a campaign",
  },
  {
    num: "03",
    title: "Motion & VFX",
    description: "Design, animation and finish that reward a second look.",
    tags: "CGI · 2D/3D Motion · Compositing · Grade",
    preview: "/images/work-light.webp",
    previewAlt: "Sculptural orange architecture against a blue sky",
  },
  {
    num: "04",
    title: "Music & Sound",
    description: "Scores and sound design that stay long after the picture fades.",
    tags: "Original Score · Sound Design · Mix",
    preview: "/images/service-sound.webp",
    previewAlt: "Studio microphone lit by warm amber light in darkness",
  },
];

export const processSteps = [
  {
    index: "01",
    label: "Listen",
    title: "Find the pulse.",
    body: "Before a single frame, we find the heartbeat of your story — the tension, the want, the thing left unsaid. Strategy lives here, but so does instinct.",
    tags: "Discovery · Research · Narrative",
    image: "/images/work-quiet-hours.webp",
    alt: "Black and white portrait of a woman with closed eyes, face lifted into the light",
    caption: "Discovery — Paris, France",
  },
  {
    index: "02",
    label: "Build",
    title: "Make the world.",
    body: "Direction, design, motion and sound move as one crew. Every frame earns its place. Nothing is decorative; everything is there to make you feel something.",
    tags: "Direction · Production · Design · Motion",
    image: "/images/process-build.webp",
    alt: "Vintage film projector casting a bright beam of light through smoke in a dark room",
    caption: "Production — Light through smoke",
  },
  {
    index: "03",
    label: "Release",
    title: "Cut to the feeling.",
    body: "In the edit, we find the rhythm. The look, the score, the silence — tuned frame by frame until the film stays with you long after the screen goes dark.",
    tags: "Edit · Color · Sound · Delivery",
    image: "/images/process-cut.webp",
    alt: "Rows of empty dark cinema seats facing a softly glowing blank screen",
    caption: "The edit — Theatre 04, 02:10",
  },
];

export const team = [
  {
    name: "Adrian Vale",
    role: "Founder & Director",
    image: "/images/studio-team-1.webp",
    alt: "Black and white portrait of Adrian Vale in a thick knit sweater against a dark background",
    bio: "A cinematographer by trade, Adrian started Nocturne with one camera and a stubborn belief that brands can be cinema.",
  },
  {
    name: "Clara Lindqvist",
    role: "Creative Director",
    image: "/images/studio-team-2.webp",
    alt: "Portrait of Clara Lindqvist in a sheer black top against a charcoal backdrop",
    bio: "Clara leads the idea, the script and the edit — turning strategy into stories people actually remember.",
  },
  {
    name: "Maya Chen",
    role: "Head of Motion",
    image: "/images/studio-team-3.webp",
    alt: "Portrait of Maya Chen lit by cool blue light against a violet background",
    bio: "Maya builds the worlds between live action and design: titles, CG and the invisible details that make a frame feel alive.",
  },
];

export const awards = [
  { year: "2025", name: "Cannes Lions", detail: "Gold — Film Craft, Brand Film" },
  { year: "2025", name: "D&AD", detail: "Yellow Pencil — Direction" },
  { year: "2024", name: "Clio Awards", detail: "Grand Clio — Sound Design" },
  { year: "2024", name: "One Show", detail: "Best in Discipline — Moving Image" },
  { year: "2023", name: "ADC Awards", detail: "Gold — Cinematography" },
];

export const clients = [
  "Maison Élan",
  "Aurelia",
  "KIN",
  "Aether Motors",
  "Fjord & Co",
  "Atelier 9",
  "Nordisk",
  "Serein",
];

export function getProject(slug) {
  return projects.find((project) => project.slug === slug);
}

export function getNextProject(slug) {
  const index = projects.findIndex((project) => project.slug === slug);
  return projects[(index + 1) % projects.length];
}
