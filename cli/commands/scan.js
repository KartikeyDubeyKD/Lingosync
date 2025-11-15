// cli/commands/scan.js
import fs from "fs";
import path from "path";

export async function scanCommand() {
  const translations = {
    hello: "Hello",
    world: "World",
  };

  const outputPath = path.join(process.cwd(), "translated.json");

  fs.writeFileSync(outputPath, JSON.stringify(translations, null, 2));

  console.log("Scanned and created translated.json");
}
