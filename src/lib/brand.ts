export const BRAND = {
  name: "Markrise Media",
  shortName: "Markrise",
  tagline: "Mark Your Presence. Rise Above the Noise.",
  description:
    "Performance marketing and media creation agency based in Delhi NCR, turning attention into real enquiries through performance ads, cinematic reels, and unmistakable design.",
  phoneDisplay: "+91 79833 84797",
  phoneHref: "tel:+917983384797",
  whatsappNumber: "917983384797",
  location: "Delhi NCR Based Performance Marketing and Media Creation Agency",
  colors: {
    red: "#E8272A",
    deep: "#5A1013",
    black: "#0F0E0F",
    grey: "#929292",
    white: "#FFFFFF",
  },
} as const;

export function buildWhatsAppUrl(message?: string): string {
  const defaultMsg =
    "Hi Markrise Media! I'd like a free audit of my business's digital presence—website, social media, content, and marketing—and discuss growing my brand.";
  const text = encodeURIComponent(message ?? defaultMsg);
  return `https://wa.me/${BRAND.whatsappNumber}?text=${text}`;
}

export const HERO_ROTATING_LINES = [
  "ads that convert",
  "reels that hook",
  "designs that stand out",
  "brands that rise.",
] as const;

export const MARQUEE_ITEMS_TOP = [
  "META ADS",
  "GOOGLE ADS",
  "REELS & EDITS",
  "DIGITAL DESIGNS",
  "CINEMATOGRAPHY",
  "LEAD GENERATION",
] as const;

export const MARQUEE_ITEMS_BOTTOM = [
  "MARK YOUR PRESENCE. RISE ABOVE THE NOISE.",
  "FREE DIGITAL PRESENCE AUDIT",
  "DELHI NCR",
  "BUILT FOR ENQUIRIES",
  "IN-HOUSE PRODUCTION",
] as const;

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  summary: string;
  description: string;
  deliverables: string[];
  shaderMood: "pulse" | "kinetic" | "prism" | "aperture" | "orbit" | "funnel";
  iconKey: "megaphone" | "play" | "pentool" | "camera" | "share" | "target";
}

export const SERVICES: ServiceItem[] = [
  {
    id: "ad-campaigns",
    number: "01",
    title: "Ad Campaigns",
    shortTitle: "Meta & Google Ads",
    summary:
      "Meta (Facebook & Instagram) and Google ads built around enquiries and leads—not vanity reach.",
    description:
      "We architect full-funnel paid campaigns engineered to fill your phone and WhatsApp with qualified enquiries. Every new brand receives a complimentary digital presence audit, including ad accounts, landing pages, and conversion paths.",
    deliverables: [
      "Digital Presence & Ad Account Audit",
      "Meta (FB & IG) Lead Campaigns",
      "Google Search & Local Intent Ads",
      "Weekly Creative & Conversion Optimization",
    ],
    shaderMood: "pulse",
    iconKey: "megaphone",
  },
  {
    id: "reels-video",
    number: "02",
    title: "Reels & Video Editing",
    shortTitle: "Reels & Edits",
    summary:
      "Short, colour-graded, captioned videos that hook viewers in the first seconds and keep them watching.",
    description:
      "Attention is earned in the opening frame. We cut fast-paced, rhythm-driven reels with custom motion captions, cinema-grade colour grading, and crisp sound design tailored for retention and action.",
    deliverables: [
      "Scroll-Stopping 0–3s Hooks",
      "Dynamic Animated Captions",
      "Cinema Colour Grading & Sound",
      "Batch Monthly Reel Delivery",
    ],
    shaderMood: "kinetic",
    iconKey: "play",
  },
  {
    id: "digital-designs",
    number: "03",
    title: "Digital Designs",
    shortTitle: "Visual Identity",
    summary:
      "Posts, carousels, logos and ad creatives built so your brand looks consistent and unmistakable.",
    description:
      "From high-converting ad statics to swipe-worthy carousels and bold brand marks, our design systems give your business a sharp, unified visual presence across every touchpoint.",
    deliverables: [
      "Logo & Brand Identity Systems",
      "High-Converting Ad Creatives",
      "Editorial Social Carousels",
      "Campaign & Offer Graphics",
    ],
    shaderMood: "prism",
    iconKey: "pentool",
  },
  {
    id: "cinematography",
    number: "04",
    title: "Cinematography & Shoots",
    shortTitle: "Production",
    summary:
      "Product, brand and event footage captured with a cinematic look that separates you from local competitors.",
    description:
      "We bring lights, lenses, and art direction straight to your space. Whether it's a moody café launch, showroom showcase, product table-top, or grand event coverage, we shoot in-house for maximum quality.",
    deliverables: [
      "Brand & Showroom Films",
      "Product Macro & Studio Shoots",
      "Event & Launch Coverage",
      "Multi-Format Social & Ad Deliverables",
    ],
    shaderMood: "aperture",
    iconKey: "camera",
  },
  {
    id: "social-media",
    number: "05",
    title: "Social Media Management",
    shortTitle: "Social Growth",
    summary:
      "Content calendars, consistent posting and active channel direction that keep your brand top-of-mind.",
    description:
      "A dormant page kills buyer trust. We plan your monthly narrative, coordinate shoots and design, schedule consistently, and refine what drives real DMs, saves, and profile visits.",
    deliverables: [
      "Monthly Content Calendar & Strategy",
      "Consistent Posting & Grid Curation",
      "Caption Copywriting & Hashtag Direction",
      "Monthly Performance Reviews",
    ],
    shaderMood: "orbit",
    iconKey: "share",
  },
  {
    id: "lead-generation",
    number: "06",
    title: "Lead Generation",
    shortTitle: "Local Growth",
    summary:
      "Hyper-local outreach helping Noida, Delhi & NCR businesses reach high-intent buyers ready to enquire.",
    description:
      "Built specifically for local category leaders—cafes, banquets, event managers, real estate firms, jewellers, and bankers—we combine sharp creative, radius targeting, and instant WhatsApp funnels.",
    deliverables: [
      "Hyper-Local Noida / Delhi NCR Targeting",
      "WhatsApp & Call Funnel Setup",
      "Offer Framing & Hook Testing",
      "Transparent Weekly Lead Tracking",
    ],
    shaderMood: "funnel",
    iconKey: "target",
  },
];

export const PROCESS_STEPS = [
  {
    step: "01",
    title: "Audit",
    subtitle: "Free review",
    description:
      "We review your social page and existing ad account for free, spotting wasted spend, weak hooks, and missed enquiry gaps.",
  },
  {
    step: "02",
    title: "Strategy",
    subtitle: "Clear plan",
    description:
      "We build a sharp roadmap anchored around your revenue goals, target neighbourhoods, offers, and creative angles.",
  },
  {
    step: "03",
    title: "Create",
    subtitle: "In-house studio",
    description:
      "We shoot, edit, grade, and design every reel, carousel, and ad creative in-house so quality stays razor consistent.",
  },
  {
    step: "04",
    title: "Scale",
    subtitle: "Weekly growth",
    description:
      "We launch, track real enquiries—not vanity likes—and refine budgets, hooks, and targeting every single week.",
  },
] as const;

export const LOCAL_INDUSTRIES = [
  "Cafés & Restaurants",
  "Banquets & Venues",
  "Creators & Influencers",
  "Event Managers",
  "Gyms & Boxing Clubs",
  "Real Estate Firms",
  "Jewellers",
  "Bankers & Advisors",
] as const;

export const CONTACT_SERVICE_OPTIONS = [
  "Free digital presence audit",
  "Ad campaigns",
  "Reels & video editing",
  "Digital designs",
  "Cinematography & shoots",
  "Social media management",
  "Lead generation",
] as const;

export const STUDIO_ROLES = [
  {
    role: "Performance & Growth",
    label: "PAID MEDIA DESK",
    frontNote: "Turning ad spend into measurable WhatsApp & call enquiries.",
    backDetails:
      "Reviews websites, social channels, content, and paid media, alongside Meta & Google campaign architecture and weekly conversion tuning.",
  },
  {
    role: "Film & Post-Production",
    label: "CINEMA & REELS LAB",
    frontNote: "First-second hooks, cinema lighting, and rhythm-cut edits.",
    backDetails:
      "Executes on-site product, venue, and event shoots, then colour-grades, captions, and sound-designs every reel in-house.",
  },
  {
    role: "Brand & Creative Design",
    label: "VISUAL IDENTITY STUDIO",
    frontNote: "Sharp graphics that make every scroll stop and remember.",
    backDetails:
      "Crafts unmistakable logos, carousels, static ad systems, and launch kits strictly aligned to each client's positioning.",
  },
  {
    role: "Strategy & Social",
    label: "ACCOUNT DIRECTION",
    frontNote: "Keeping content calendars disciplined, bold, and active.",
    backDetails:
      "Maps monthly content themes, aligns offers with buyer intent, and keeps every stakeholder updated with clear weekly reporting.",
  },
] as const;
