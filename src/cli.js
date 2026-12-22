#!/usr/bin/env node
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanProject, initProject, validateEnvironment, writeDocs } from './index.js';

const args = process.argv.slice(2);
const command = args[0] ?? 'help';
const rootArg = args.find(arg => !arg.startsWith('-') && arg !== command) ?? '.';
const root = path.resolve(rootArg);
const optional = args.filter(arg => arg.startsWith('--optional=')).flatMap(arg => arg.slice(11).split(',')).filter(Boolean);
const help = `EnvSync — environment variable discovery and validation\n\nUsage:\n  envsync scan [directory]       Find environment variable references\n  envsync init [directory]       Create/update .env.example safely\n  envsync check [directory]      Validate required variables in process.env\n  envsync docs [directory]       Generate ENVIRONMENT.md\n  envsync help                   Show this help\n\nOptions:\n  --optional=A,B                 Treat listed variables as optional during check\n\nNotes:\n  .env files, dependencies, build output, and symlinks are excluded from scanning.\n  EnvSync never prints environment variable values.\n`;

try {
  if (command === 'help' || command === '--help' || command === '-h') {
    console.log(help);
  } else if (command === 'scan') {
    const entries = scanProject(root);
    if (!entries.length) console.log('No statically detectable environment variables found.');
    for (const item of entries) console.log(`${item.name}  ${item.references.map(ref => `${ref.file}:${ref.line}`).join(', ')}`);
    console.log(`\nFound ${entries.length} variable(s).`);
  } else if (command === 'init') {
    const result = initProject(root);
    console.log(`Updated ${path.relative(process.cwd(), result.file) || '.env.example'} (${result.entries.length} detected variable(s)).`);
  } else if (command === 'docs') {
    const result = writeDocs(root);
    console.log(`Generated ${path.relative(process.cwd(), result.file)} (${result.entries.length} variable(s)).`);
  } else if (command === 'check') {
    const entries = scanProject(root);
    const result = validateEnvironment(entries, process.env, { optional });
    if (result.missing.length) {
      console.error(`Missing required environment variables: ${result.missing.join(', ')}`);
      console.error('Set them in the process environment before running EnvSync. EnvSync does not load .env files.');
      process.exitCode = 1;
    } else {
      console.log(`Environment check passed (${result.checked} detected variable(s)).`);
    }
  } else {
    console.error(`Unknown command: ${command}\n\n${help}`);
    process.exitCode = 2;
  }
} catch (error) {
  console.error(`EnvSync error: ${error.message}`);
  process.exitCode = 2;
}
