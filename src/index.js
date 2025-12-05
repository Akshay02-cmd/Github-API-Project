#!/usr/bin/env node

import readline from 'readline';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const prompt = (ques) =>{
    return new Promise((resolve) => {
        rl.question(ques, (answer) => {
            resolve(answer.trim());
        });
    });
}

const main = async () => {
  console.clear();
  console.log('╔═════════════════════════════════════════════════════════╗');
  console.log('║       GitHub API Integration - GLOBAL TREND           ║');
  console.log('╚═════════════════════════════════════════════════════════╝');
  console.log('');
  console.log('Choose a mode:');
  console.log('  1. CLI Mode (Command-line interface)');
  console.log('  2. Server Mode (REST API)');
  console.log('  3. Exit');
  console.log('');

  const choice = await prompt('Enter your choice (1, 2, or 3): ');
  rl.close();

  switch (choice) {
    case '1':
        console.log('Starting CLI Mode...\n');
        const cliPath = join(__dirname, 'cli.js');
        spawn('node', [cliPath], { stdio: 'inherit' });
        break;

    case '2':
        console.log('Starting Server Mode...\n');
        const serverPath = join(__dirname, 'server.js');
        spawn('node', [serverPath], { stdio: 'inherit' });
        break;
    case '3':
        console.log('byeeeee👋');
        process.exit(0);
        break;
    default:
        break;
  }
}
main().catch((err) => {
  console.error('Error:', err);
  process.exit(1);
});
