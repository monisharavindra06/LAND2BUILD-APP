export type LandListing = {
  id: string;
  title: string;
  price: number;
  size: number;
  sizeUnit: "sqft" | "acres" | "sqm";
  location: string;
  city: string;
  type: "residential" | "commercial" | "agricultural" | "industrial";
  status: "for_sale" | "sold" | "pending";
  description: string;
  images: string[];
  ownerName: string;
  ownerPhone: string;
  rating: number;
  verified: boolean;
  savedAt?: number;
  listedAt: number;
  lat?: number;
  lng?: number;
  createdBy: string;
  isSold: boolean;
  createdAt: number;
};

export type Worker = {
  id: string;
  name: string;
  category: "contractor" | "labor" | "supplier";
  specialty: string;
  rating: number;
  reviews: number;
  location: string;
  distance: number;
  phone: string;
  experience: number;
  available: boolean;
  priceRange: string;
  lat?: number;
  lng?: number;
};

export const SAMPLE_LISTINGS: LandListing[] = [
  {
    id: "1",
    title: "Prime Residential Plot - Green Valley",
    price: 12500000,
    size: 4500,
    sizeUnit: "sqft",
    location: "Green Valley, Sector 12",
    city: "Bangalore",
    type: "residential",
    status: "for_sale",
    description:
      "Well-located residential plot in a developing area with all utilities available. Close to schools and hospitals. Clear title documents.",
    images: [
      "https://picsum.photos/seed/plot1a/800/500",
      "https://picsum.photos/seed/plot1b/800/500",
      "https://picsum.photos/seed/plot1c/800/500",
    ],
    ownerName: "Rajesh Kumar",
    ownerPhone: "+91 98765 43210",
    rating: 4.5,
    verified: true,
    listedAt: Date.now() - 86400000 * 3,
    lat: 12.9791,
    lng: 77.5991,
    createdBy: "admin",
    isSold: false,
    createdAt: Date.now(),
  },
  {
    id: "2",
    title: "Agricultural Land with Water Source",
    price: 850000,
    size: 2.5,
    sizeUnit: "acres",
    location: "Nandi Hills Road",
    city: "Bangalore",
    type: "agricultural",
    status: "for_sale",
    description:
      "Fertile agricultural land with a natural water stream. Ideal for farming or farmhouse development. Easy road access.",
    images: [
      "https://picsum.photos/seed/agri2a/800/500",
      "https://picsum.photos/seed/agri2b/800/500",
    ],
    ownerName: "Suresh Gowda",
    ownerPhone: "+91 87654 32109",
    rating: 4.2,
    verified: true,
    listedAt: Date.now() - 86400000 * 7,
    lat: 13.3702,
    lng: 77.6835,
    createdBy: "admin",
    isSold: false,
    createdAt: Date.now(),
  },
  {
    id: "3",
    title: "Commercial Corner Plot - Main Road",
    price: 3200000,
    size: 2800,
    sizeUnit: "sqft",
    location: "MG Road, Commercial Zone",
    city: "Bangalore",
    type: "commercial",
    status: "for_sale",
    description:
      "High-visibility corner plot on the main commercial road. Perfect for retail or office development. High foot traffic area.",
    images: [
      "https://picsum.photos/seed/comm3a/800/500",
      "https://picsum.photos/seed/comm3b/800/500",
      "https://picsum.photos/seed/comm3c/800/500",
    ],
    ownerName: "Priya Ventures",
    ownerPhone: "+91 76543 21098",
    rating: 4.8,
    verified: false,
    listedAt: Date.now() - 86400000 * 1,
    lat: 12.9753,
    lng: 77.6082,
    createdBy: "admin",
    isSold: false,
    createdAt: Date.now(),
  },
  {
    id: "4",
    title: "Gated Community Plot - Lake View",
    price: 1800000,
    size: 3200,
    sizeUnit: "sqft",
    location: "Whitefield, Lake Front",
    city: "Bangalore",
    type: "residential",
    status: "for_sale",
    description:
      "Beautiful plot in a gated community with lake view. 24/7 security, clubhouse, and maintained roads. Ready to build.",
    images: [
      "https://picsum.photos/seed/lake4a/800/500",
      "https://picsum.photos/seed/lake4b/800/500",
      "https://picsum.photos/seed/lake4c/800/500",
    ],
    ownerName: "Amit Sharma",
    ownerPhone: "+91 65432 10987",
    rating: 4.7,
    verified: true,
    listedAt: Date.now() - 86400000 * 5,
    lat: 12.9698,
    lng: 77.75,
    createdBy: "admin",
    isSold: false,
    createdAt: Date.now(),
  },
  {
    id: "5",
    title: "Industrial Land Near Highway",
    price: 5600000,
    size: 8000,
    sizeUnit: "sqft",
    location: "Industrial Area, NH-48",
    city: "Hosur",
    type: "industrial",
    status: "for_sale",
    description:
      "Large industrial plot adjacent to NH-48. Ideal for warehouse or factory setup. Railway siding proximity.",
    images: [
      "https://picsum.photos/seed/ind5a/800/500",
      "https://picsum.photos/seed/ind5b/800/500",
    ],
    ownerName: "TechLand Developers",
    ownerPhone: "+91 54321 09876",
    rating: 4.1,
    verified: true,
    listedAt: Date.now() - 86400000 * 12,
    lat: 12.7409,
    lng: 77.8253,
    createdBy: "admin",
    isSold: false,
    createdAt: Date.now(),
  },
];

export const SAMPLE_WORKERS: Worker[] = [
  {
    id: "w1",
    name: "BuildMaster Contractors",
    category: "contractor",
    specialty: "Residential Construction",
    rating: 4.8,
    reviews: 124,
    location: "Koramangala",
    distance: 1.2,
    phone: "+91 98111 22333",
    experience: 15,
    available: true,
    priceRange: "₹800-1200/sqft",
    lat: 12.9352,
    lng: 77.6245,
  },
  {
    id: "w2",
    name: "Ravi Civil Works",
    category: "contractor",
    specialty: "Foundation & Structure",
    rating: 4.5,
    reviews: 89,
    location: "HSR Layout",
    distance: 2.5,
    phone: "+91 97222 33444",
    experience: 10,
    available: true,
    priceRange: "₹650-900/sqft",
    lat: 12.9116,
    lng: 77.637,
  },
  {
    id: "w3",
    name: "Skilled Mason Team",
    category: "labor",
    specialty: "Masonry & Brickwork",
    rating: 4.6,
    reviews: 67,
    location: "Jayanagar",
    distance: 3.1,
    phone: "+91 96333 44555",
    experience: 8,
    available: false,
    priceRange: "₹600-800/day",
    lat: 12.9308,
    lng: 77.5835,
  },
  {
    id: "w4",
    name: "SteelMax Suppliers",
    category: "supplier",
    specialty: "TMT Steel & Rebar",
    rating: 4.3,
    reviews: 201,
    location: "Peenya Industrial Area",
    distance: 5.4,
    phone: "+91 95444 55666",
    experience: 20,
    available: true,
    priceRange: "₹65,000-75,000/ton",
    lat: 13.0286,
    lng: 77.5185,
  },
  {
    id: "w5",
    name: "ConcretePro Ready Mix",
    category: "supplier",
    specialty: "Ready Mix Concrete",
    rating: 4.7,
    reviews: 156,
    location: "Whitefield",
    distance: 6.8,
    phone: "+91 94555 66777",
    experience: 12,
    available: true,
    priceRange: "₹4,500-5,500/m³",
    lat: 12.9698,
    lng: 77.75,
  },
  {
    id: "w6",
    name: "Elite Electricals",
    category: "labor",
    specialty: "Electrical Wiring",
    rating: 4.4,
    reviews: 43,
    location: "Indiranagar",
    distance: 4.2,
    phone: "+91 93666 77888",
    experience: 7,
    available: true,
    priceRange: "₹800-1000/day",
    lat: 12.9784,
    lng: 77.6408,
  },
];

export const MATERIAL_CATEGORIES = [
  {
    key: "bricks",
    label: "Bricks",
    options: [
      { key: "clay", label: "Clay Bricks", unitCost: 8, unit: "brick" },
      { key: "fly_ash", label: "Fly Ash Bricks", unitCost: 6, unit: "brick" },
      {
        key: "hollow",
        label: "Hollow Blocks",
        unitCost: 35,
        unit: "block",
      },
    ],
  },
  {
    key: "cement",
    label: "Cement",
    options: [
      { key: "opc43", label: "OPC 43 Grade", unitCost: 380, unit: "bag" },
      { key: "opc53", label: "OPC 53 Grade", unitCost: 420, unit: "bag" },
      { key: "ppc", label: "Portland Pozzolana", unitCost: 360, unit: "bag" },
    ],
  },
  {
    key: "steel",
    label: "Steel",
    options: [
      { key: "fe415", label: "Fe-415 Grade", unitCost: 62000, unit: "ton" },
      { key: "fe500", label: "Fe-500 Grade", unitCost: 68000, unit: "ton" },
      {
        key: "fe550",
        label: "Fe-550D Grade",
        unitCost: 74000,
        unit: "ton",
      },
    ],
  },
  {
    key: "sand",
    label: "Sand",
    options: [
      { key: "river", label: "River Sand", unitCost: 1800, unit: "cft" },
      {
        key: "msand",
        label: "M-Sand (Manufactured)",
        unitCost: 1400,
        unit: "cft",
      },
      { key: "plaster", label: "Plaster Sand", unitCost: 1600, unit: "cft" },
    ],
  },
  {
    key: "flooring",
    label: "Flooring",
    options: [
      {
        key: "vitrified",
        label: "Vitrified Tiles",
        unitCost: 65,
        unit: "sqft",
      },
      {
        key: "granite",
        label: "Granite Flooring",
        unitCost: 120,
        unit: "sqft",
      },
      { key: "marble", label: "Marble Flooring", unitCost: 180, unit: "sqft" },
    ],
  },
  {
    key: "roofing",
    label: "Roofing",
    options: [
      { key: "rcc", label: "RCC Slab", unitCost: 280, unit: "sqft" },
      {
        key: "puf",
        label: "PUF Panel",
        unitCost: 320,
        unit: "sqft",
      },
      {
        key: "clay_tile",
        label: "Clay Roof Tiles",
        unitCost: 85,
        unit: "sqft",
      },
    ],
  },
];
