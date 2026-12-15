// Builds small catalogue thumbnails and SIMULATED customer photos for the demo.
// Simulated photos = catalogue image cropped to the garment, tilted, re-lit and placed on a bedsheet texture,
// then saved as a low-quality JPEG like a phone upload. Size tags are drawn as SVG. All clearly labelled "simulated".
import sharp from "sharp";
import { mkdir } from "node:fs/promises";

const CAT = "public/catalog";
const OUT = "public/samples";
await mkdir(`${CAT}/thumbs`, { recursive: true });
await mkdir(OUT, { recursive: true });

const ids = [
  "dbz-kaio-ken-x3-super-oversized", "doctor-doom-doomsday-oversized", "doctor-doom-overlord-oversized",
  "doctor-doom-zombie-oversized", "harry-potter-crest-polo", "peanuts-be-scary-classic",
  "spiderman-rise-of-the-spider-oversized", "spiderman-spider-surge-oversized", "tom-and-jerry-catnap-oversized",
];
for (const id of ids) {
  await sharp(`${CAT}/${id}.jpg`).resize(384).jpeg({ quality: 80 }).toFile(`${CAT}/thumbs/${id}.jpg`);
}

// bedsheet-like background: soft noise + faint stripes
const W = 900, H = 1200;
const noise = Buffer.alloc(W * H * 3);
for (let i = 0; i < W * H; i++) {
  const y = Math.floor(i / W);
  const base = 205 + (Math.sin(y / 9) * 6) + (Math.random() * 18 - 9);
  noise[i * 3] = base; noise[i * 3 + 1] = base - 8; noise[i * 3 + 2] = base - 22;
}
const sheet = () => sharp(noise, { raw: { width: W, height: H, channels: 3 } });

async function phonePhoto(id, out, angle) {
  // crop the torso/garment area of the catalogue shot (centre-ish), tilt it, drop on the sheet
  const meta = await sharp(`${CAT}/${id}.jpg`).metadata();
  const cw = Math.round(meta.width * 0.72), ch = Math.round(meta.height * 0.55);
  const garment = await sharp(`${CAT}/${id}.jpg`)
    .extract({ left: Math.round((meta.width - cw) / 2), top: Math.round(meta.height * 0.28), width: cw, height: ch })
    .resize(640).rotate(angle, { background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .modulate({ brightness: 0.92, saturation: 0.9 }).png().toBuffer();
  await sheet()
    .composite([{ input: garment, gravity: "centre" }])
    .blur(0.6).jpeg({ quality: 62 }).toFile(`${OUT}/${out}`);
}

async function sizeTag(size, out) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="700" height="520">
    <rect width="700" height="520" fill="#7b7466"/>
    <g transform="rotate(-6 350 260)">
      <rect x="170" y="90" width="360" height="330" rx="10" fill="#111"/>
      <text x="350" y="170" font-family="Arial" font-size="34" fill="#eee" text-anchor="middle">THE SOULED STORE</text>
      <text x="350" y="300" font-family="Arial Black,Arial" font-weight="900" font-size="120" fill="#fff" text-anchor="middle">${size}</text>
      <text x="350" y="370" font-family="Arial" font-size="26" fill="#bbb" text-anchor="middle">100% COTTON · OVERSIZED</text>
    </g></svg>`;
  await sharp(Buffer.from(svg)).blur(0.8).jpeg({ quality: 60 }).toFile(`${OUT}/${out}`);
}

async function emptyPouch(out) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200">
    <rect width="900" height="1200" fill="#cfc6b6"/>
    <g transform="rotate(-8 450 600)">
      <path d="M180 260 L720 230 L760 980 L200 1010 Z" fill="#2b2b2e"/>
      <path d="M180 260 L720 230 L700 330 L195 350 Z" fill="#1c1c1e"/>
      <rect x="300" y="470" width="300" height="190" fill="#f4f4f4"/>
      <text x="450" y="525" font-family="Arial" font-size="26" fill="#333" text-anchor="middle">SHIP TO: R. S****</text>
      <text x="450" y="570" font-family="Arial" font-size="22" fill="#333" text-anchor="middle">ORDER #TSS-DEMO-1042</text>
      <rect x="330" y="595" width="240" height="40" fill="#333"/>
      <text x="450" y="760" font-family="Arial" font-size="30" fill="#888" text-anchor="middle">(opened, nothing inside)</text>
    </g></svg>`;
  await sharp(Buffer.from(svg)).blur(0.7).jpeg({ quality: 62 }).toFile(`${OUT}/${out}`);
}

await phonePhoto("doctor-doom-zombie-oversized", "photo-correct-zombie.jpg", 4);
await phonePhoto("doctor-doom-doomsday-oversized", "photo-wrong-doomsday.jpg", -5);
await phonePhoto("spiderman-rise-of-the-spider-oversized", "photo-spiderman-rise.jpg", 3);
await sizeTag("L", "tag-L.jpg");
await sizeTag("XL", "tag-XL.jpg");
await emptyPouch("photo-empty-pouch.jpg");
console.log("samples written");
