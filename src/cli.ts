#!/usr/bin/env node

async function main(): Promise<void> {
  const [command] = process.argv.slice(2);
  if (!command || command === "help" || command === "--help" || command === "-h") {
    printHelp();
    return;
  }
  process.stdout.write(`Unknown command: ${command}\n\n`);
  printHelp();
}

function printHelp(): void {
  process.stdout.write(
    [
      "mini-claude",
      "",
      "Usage:",
      "  mini-claude help"
    ].join("\n")
  );
  process.stdout.write("\n");
}

main().catch((error) => {
  process.stderr.write(`Error: ${String(error)}\n`);
  process.exit(1);
});
