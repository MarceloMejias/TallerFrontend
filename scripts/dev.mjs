import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const services = [
  { name: 'BFF', directory: 'bff-service', script: 'start:dev' },
  { name: 'Frontend', directory: 'frontend-client', script: 'dev' },
];

const children = [];
const exited = new Set();
let stopping = false;
let exitCode = 0;

function stop(code) {
  if (stopping) return;

  stopping = true;
  exitCode = code;
  children.forEach((child) => {
    if (exited.has(child) || child.pid === undefined) return;

    try {
      if (process.platform === 'win32') {
        child.kill('SIGTERM');
      } else {
        process.kill(-child.pid, 'SIGTERM');
      }
    } catch (error) {
      if (error.code !== 'ESRCH') throw error;
    }
  });
}

for (const service of services) {
  const child = spawn('npm', ['run', service.script], {
    cwd: resolve(root, service.directory),
    detached: process.platform !== 'win32',
    stdio: 'inherit',
  });
  children.push(child);

  child.on('error', (error) => {
    console.error(`Could not start ${service.name}:`, error.message);
    stop(1);
  });

  child.on('close', (code) => {
    exited.add(child);
    if (!stopping) {
      console.error(`${service.name} stopped unexpectedly.`);
      stop(1);
    }
    if (exited.size === children.length) process.exitCode = exitCode;
  });
}

process.on('SIGINT', () => stop(130));
process.on('SIGTERM', () => stop(143));
