#!/usr/bin/env node
import { Command } from 'commander';
import { scanCommand } from "./commands/scan.js";
import { pushCommand } from "./commands/push.js";
import { pullCommand } from "./commands/pull.js";

const program = new Command();

program
  .name("lingosync")
  .description("AI-powered localization CLI")
  .version("1.0.0");

program
  .command("scan")
  .description("Scan source files and extract text")
  .action(scanCommand);

program
  .command("push")
  .description("Push translations to the cloud (simulated)")
  .action(pushCommand);

program
  .command("pull")
  .description("Pull translations from the cloud (simulated)")
  .action(pullCommand);

program.parse();
