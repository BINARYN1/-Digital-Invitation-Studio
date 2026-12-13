const fs = require("fs");
let content = fs.readFileSync("src/lib/templates/catalog.ts", "utf8");

// Insert after the videoWedding const closes
const insertionPoint = "};\n\n/* Keep existing templates";
const replacement = "};\n\n  // Add video wedding designs to allSeeds\n  allSeeds.push(\n    ...videoWedding.designs.map((d, i) => (\n      id: `video-wedding-${i + 1}`,\n      name: d.name,\n      category: d.category,\n      layout: d.layout,\n      palette: d.palette,\n      font: d.font,\n      photo: d.photo,\n      description: d.description,\n      traits: d.traits,\n      threeD: d.threeD,\n    ))\n  );\n\n/* Keep existing templates";

let newContent = content.replace(insertionPoint, replacement);
fs.writeFileSync("src/lib/templates/catalog.ts", newContent);
console.log("Done");