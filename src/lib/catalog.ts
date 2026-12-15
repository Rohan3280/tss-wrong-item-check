export type Item = { id: string; name: string; licence: string; fit: string; colour: string; price: number };

// A tiny slice of the public catalogue, used only for this demo.
export const CATALOG: Item[] = [
  { id: "doctor-doom-zombie-oversized", name: "Doctor Doom: Zombie Oversized T-Shirt", licence: "Marvel", fit: "Oversized", colour: "Navy", price: 1199 },
  { id: "doctor-doom-doomsday-oversized", name: "Doctor Doom: Doomsday Oversized T-Shirt", licence: "Marvel", fit: "Oversized", colour: "Black/Grey", price: 1199 },
  { id: "doctor-doom-overlord-oversized", name: "Doctor Doom: Overlord Oversized T-Shirt", licence: "Marvel", fit: "Oversized", colour: "Off-white", price: 1499 },
  { id: "spiderman-rise-of-the-spider-oversized", name: "Spider-Man: Rise Of The Spider Oversized T-Shirt", licence: "Marvel", fit: "Oversized", colour: "Red/Navy", price: 1199 },
  { id: "spiderman-spider-surge-oversized", name: "Spider-Man: Spider Surge Oversized T-Shirt", licence: "Marvel", fit: "Oversized", colour: "Black", price: 1199 },
  { id: "dbz-kaio-ken-x3-super-oversized", name: "Dragon Ball Z: Kaio-Ken X3 Super Oversized T-Shirt", licence: "Dragon Ball Z", fit: "Super Oversized", colour: "Red", price: 1299 },
  { id: "tom-and-jerry-catnap-oversized", name: "Tom & Jerry: Catnap Oversized T-Shirt", licence: "Warner Bros", fit: "Oversized", colour: "Cream", price: 1199 },
  { id: "peanuts-be-scary-classic", name: "Peanuts: Be Scary Classic Fit T-Shirt", licence: "Peanuts", fit: "Classic", colour: "Black", price: 899 },
  { id: "harry-potter-crest-polo", name: "Harry Potter: The Crest Textured Polo", licence: "Harry Potter", fit: "Oversized", colour: "Cream", price: 1499 },
];

export const byId = (id: string) => CATALOG.find((i) => i.id === id);

export type Scenario = { key: string; title: string; orderedId: string; orderedSize: string; photo: string; tag?: string; note: string };

// Demo orders. Photos are SIMULATED customer uploads made from catalogue images.
export const SCENARIOS: Scenario[] = [
  { key: "wrong-design", title: "Wrong design (lookalike)", orderedId: "doctor-doom-zombie-oversized", orderedSize: "L",
    photo: "/samples/photo-wrong-doomsday.jpg", tag: "/samples/tag-L.jpg", note: "Ordered Doom: Zombie, received Doom: Doomsday. Same character, different design." },
  { key: "wrong-size", title: "Right tee, wrong size", orderedId: "spiderman-rise-of-the-spider-oversized", orderedSize: "M",
    photo: "/samples/photo-spiderman-rise.jpg", tag: "/samples/tag-XL.jpg", note: "Ordered M, the tag says XL." },
  { key: "missing", title: "Item missing", orderedId: "tom-and-jerry-catnap-oversized", orderedSize: "M",
    photo: "/samples/photo-empty-pouch.jpg", note: "Opened pouch, nothing inside." },
  { key: "all-good", title: "Correct item (claim not supported)", orderedId: "doctor-doom-zombie-oversized", orderedSize: "L",
    photo: "/samples/photo-correct-zombie.jpg", tag: "/samples/tag-L.jpg", note: "The photo matches the order. The system should say so, politely, and offer a human." },
];
