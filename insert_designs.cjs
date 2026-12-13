const fs = require("fs");
let content = fs.readFileSync("src/lib/templates/catalog.ts", "utf8");

// Find the position of "/** Custom Event (3) */" marker
const marker = "/** Custom Event (3) */";
const pos = content.indexOf(marker);

if (pos === -1) {
  console.log("ERROR: Marker not found");
  process.exit(1);
}

// Video wedding designs code to insert
const videoWeddingCode = `
/** Video Wedding designs - 7 phone-based designs */
const videoWedding: { namePrefix: string; designs: TemplateSeed[] } = {
  namePrefix: "Video Wedding",
  designs: [
    {
      id: "video-wedding-01",
      name: "Swann Garden",
      category: "nikoh",
      layout: "floral-arch",
      palette: "swanGarden",
      font: "cormorant",
      photo: "cover",
      description: "Marosim oziga toliq qo"yilgan, yilbord, gulli bezaklari bilan nafas maraqlilik, oltin shaffoq va rabbatli halqalar",
      traits: ["Video", "Swann", "Gullar", "Ravoq"],
      threeD: "envelope",
    },
    {
      id: "video-wedding-02",
      name: "Starry Night",
      category: "nikoh",
      layout: "night-gold",
      palette: "starryNight",
      font: "cormorant",
      photo: "cover",
      description: "Qorong"i fon, yulduzlar va molalanishi chimen oblaklar -- premium kechi atmo sfair",
      traits: ["Video", "Starry", "Night", "Qorong"r"],
      threeD: "book",
    },
    {
      id: "video-wedding-03",
      name: "Ivory Botanical",
      category: "nikoh",
      layout: "floral-arch",
      palette: "ivoryBotanical",
      font: "cormorant",
      photo: "secondary",
      description: "Fil suvgi fon, watercolor gullar va botaniq yashillar -- tiyn dezayni zhurnallar uslubi",
      traits: ["Video", "Ivory", "Botanical", "Tabiiy"],
      threeD: "none",
    },
    {
      id: "video-wedding-04",
      name: "Blush Envelope",
      category: "fotiha",
      layout: "classic-frame",
      palette: "blushEnvelope",
      font: "cormorant",
      photo: "secondary",
      description: "Peach-pink, shampanski va krem ranglar -- nafas resmi otma uslubi va qulbon elementlar",
      traits: ["Video", "Blush", "Envelope", "Rahmat"],
      threeD: "envelope",
    },
    {
      id: "video-wedding-05",
      name: "Floral Birds",
      category: "nikoh",
      layout: "mosaic-collage",
      palette: "floralBirds",
      font: "cormorant",
      photo: "secondary",
      description: "Oq siyah andlish, zargon gullar va tushilar -- nafas ravoblk va tabiiy tikinalar",
      traits: ["Video", "Floral", "Birds", "Toshqiz"],
      threeD: "none",
    },
    {
      id: "video-wedding-06",
      name: "Pink Oval",
      category: "nikoh",
      layout: "editorial-split",
      palette: "pinkOval",
      font: "cormorant",
      photo: "cover",
      description: "Yoq bolgan oval tarkibi, yumshoq Gul Bezaklari va markazdagi tilli sarlavha",
      traits: ["Video", "Pink", "Oval", "Gullar"],
      threeD: "book",
    },
    {
      id: "video-wedding-07",
      name: "Ivory Arch",
      category: "nikoh",
      layout: "floral-arch",
      palette: "ivoryArch",
      font: "cormorant",
      photo: "cover",
      description: "Sofrang ivory, kuchki mimodiy arcoq va qisman naf"s ritmlar -- minimumk, maxsus loyiha",
      traits: ["Video", "Ivory", "Arch", "Minimal"],
      threeD: "envelope",
    },
  ],
};

/* Keep existing templates that don't overlap with new designs
 * These are the original templates that maintain backward compatibility
 */`;

const newContent = content.slice(0, pos) + videoWeddingCode + content.slice(pos);
fs.writeFileSync("src/lib/templates/catalog.ts", newContent);
console.log("Successfully inserted videoWedding designs");
console.log(`File now has ${newContent.length} characters`);