export interface SeedProductInput {
  name: string;
  description: string;
  price: number;
  stock: number;
  categoryName: string;
}

export const SEED_CATEGORIES = [
  "Kitchen & Dining",
  "Home & Electronics",
  "Daily Needs",
  "Personal Care",
  "Stationery & Office",
] as const;

export const SEED_PRODUCTS: readonly SeedProductInput[] = [
  {
    name: "Handcrafted Ceramic Kettle",
    description:
      "1.2 L matte-glazed ceramic kettle for daily chai and filter coffee.",
    price: 1499,
    stock: 24,
    categoryName: "Kitchen & Dining",
  },
  {
    name: "Stainless Steel Masala Dabba",
    description:
      "7 airtight stainless steel spice containers with a see-through lid.",
    price: 899,
    stock: 40,
    categoryName: "Kitchen & Dining",
  },
  {
    name: "Copper Hammered Tumbler (Set of 2)",
    description:
      "Pure copper 300 ml drinking glasses with traditional hammered finish.",
    price: 1099,
    stock: 20,
    categoryName: "Kitchen & Dining",
  },
  {
    name: "Cast Iron Tawa (28 cm)",
    description:
      "Pre-seasoned heavy-gauge cast iron tawa for rotis, dosas, and parathas.",
    price: 1199,
    stock: 15,
    categoryName: "Kitchen & Dining",
  },
  {
    name: "Insulated Steel Water Bottle",
    description:
      "1000 ml double-wall vacuum insulated stainless steel flask, keeps drinks cold 24h.",
    price: 649,
    stock: 55,
    categoryName: "Daily Needs",
  },
  {
    name: "Airtight Glass Storage Jars (Set of 3)",
    description:
      "Borosilicate 750 ml pantry jars with bamboo lids for pulses, tea, and snacks.",
    price: 749,
    stock: 32,
    categoryName: "Daily Needs",
  },
  {
    name: "Reusable Canvas Grocery Tote",
    description:
      "Heavy 12 oz cotton canvas tote bag with reinforced handles and inner pocket.",
    price: 299,
    stock: 75,
    categoryName: "Daily Needs",
  },
  {
    name: "LED Desk Study Lamp",
    description:
      "Rechargeable 3-mode warm/cool LED desk lamp with flexible neck and touch dimmer.",
    price: 1299,
    stock: 18,
    categoryName: "Home & Electronics",
  },
  {
    name: "Cotton Handloom Cushion Covers (Set of 4)",
    description:
      "Breathable 16x16 inch woven cotton cushion covers with concealed zipper.",
    price: 799,
    stock: 30,
    categoryName: "Home & Electronics",
  },
  {
    name: "Smart Surge Protector Power Strip",
    description:
      "4 Indian 6A sockets with 2 USB-A ports, master switch, and 2m heavy-duty cord.",
    price: 999,
    stock: 35,
    categoryName: "Home & Electronics",
  },
  {
    name: "Cold-Pressed Neem & Tulsi Soap (Pack of 4)",
    description:
      "Gentle herbal bathing bars crafted for everyday skin care without sulfates.",
    price: 349,
    stock: 60,
    categoryName: "Personal Care",
  },
  {
    name: "Bamboo Toothbrush Family Pack (4 pcs)",
    description:
      "Biodegradable moso bamboo handles with soft charcoal-infused bristles.",
    price: 249,
    stock: 80,
    categoryName: "Personal Care",
  },
  {
    name: "Dotted Hardcover Notebook (A5)",
    description:
      "192 pages of 100 GSM acid-free cream paper with lay-flat binding.",
    price: 399,
    stock: 45,
    categoryName: "Stationery & Office",
  },
  {
    name: "Matte Black Gel Pens (Box of 10)",
    description:
      "0.5 mm quick-dry smooth gel ink pens for everyday notes and sketching.",
    price: 279,
    stock: 90,
    categoryName: "Stationery & Office",
  },
];
