const fs = require("fs");
let content = fs.readFileSync("src/lib/templates/catalog.ts", "utf8");

// The insertion point: after the custom.designs.push closes (line 1553)
// Insert the videoWedding const and push before the "/* Keep existing templates" comment

// First, add the videoWedding const definition before the existingTemplates marker
const videoWeddingConst = `
/** Video Wedding designs - 7 phone-based designs */
const videoWedding = {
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
      description: "Qorong'i fon, yulduzlar va molalanishi chimen oblaklar -- premium kechi atmo sfair",
      traits: ["Video", "Starry", "Night", "Qorong'r"],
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
      description: "Fil suvgi fon, watercolor gullar va botaniq yashillar -- tiy dezayni zhurnallar uslubi",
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
      description: "Peach-pink, shampanski va krem ranglar -- nafas rasmi otma uslubi va qulbon elementlar",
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
      description: "Sofrang ivory, kuchki mimodiy arcoq va qisman naf's ritmlar -- minimumk, maxsus loyiha",
      traits: ["Video", "Ivory", "Arch", "Minimal"],
      threeD: "envelope",
    },
  ],
};`;

// Find the position of the "/* Keep existing templates" marker
const marker = "/* Keep existing templates that don't overlap";
pos = content.indexOf(marker);
if (pos === -1) {
  console.log("ERROR: Could not find marker");
  process.exit(1);
}

// Insert the videoWedding const before the marker
let newContent = content.slice(0, pos) + videoWeddingConst + content.slice(pos);

// Now add the allSeeds.push for videoWedding after the custom.push
// Find the position after "allSeeds.push(...custom.designs.map" 
// The custom push ends with "threeD: d.threeD,\n  }))\n)"
// I need to insert after that and before the "/* Keep existing templates" marker

const customPushEnd = "  })))\n/* Keep existing templates";
const customPos = newContent.indexOf(customPushEnd);
if (customPos === -1) {
  console.log("ERROR: Could not find custom push end");
  process.exit(1);
}

// Insert the allSeeds.push for videoWedding
const videoWeddingPush = `
  // Add video wedding designs to allSeeds
  allSeeds.push(
    ...videoWedding.designs.map((d, i) => ({
      id: `video-wedding-${i + 1}`,
      name: d.name,
      category: d.category,
      layout: d.layout,
      palette: d.palette,
      font: d.font,
      photo: d.photo,
      description: d.description,
      traits: d.traits,
      threeD: d.threeD,
    }))
  );`;

newContent = newContent.slice(0, customPos) + videoWeddingPush + newContent.slice(customPos);

fs.writeFileSync("src/lib/templates/catalog.ts", newContent);
console.log("Successfully added video wedding designs");