const fs = require("fs");
let content = fs.readFileSync("src/lib/templates/catalog.ts", "utf8");

// Fix the broken id line
const oldText = "id: ,";
const newText = "id: `video-wedding-${i + 1}`";

let newContent = content.replace(oldText, newText);
fs.writeFileSync("src/lib/templates/catalog.ts", newContent);
console.log("Fixed id line");