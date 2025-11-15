// cli/commands/pull.js
import fs from "fs";
import path from "path";

export async function pullCommand() {
  const cloudDataPath = path.join(process.cwd(), "translated.json");

  if (!fs.existsSync(cloudDataPath)) {
    console.error("No translations found in cloud (simulated). Run push first.");
    process.exit(1);
  }

  const data = JSON.parse(fs.readFileSync(cloudDataPath, "utf-8"));

  const outputPath = path.join(process.cwd(), "locales.json");
  fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));

  console.log("Pulled translations into locales.json");
}
