import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';

const appDir = process.cwd();
const envDir = path.resolve(appDir, '../apr-env');
const envFile = path.join(envDir, '.env');
const triggerFile = path.join(envDir, '.deploy-trigger');
const serverEntry = path.join(appDir, 'server.js');

let child = null;
let lastTrigger = '';
let intentionalStop = false;
let shuttingDown = false;

function readTrigger() {
  try {
    if (!fs.existsSync(triggerFile)) return '';
    const stat = fs.statSync(triggerFile);
    const val = fs.readFileSync(triggerFile, 'utf8').trim();
    return `${stat.mtimeMs}:${val}`;
  } catch {
    return '';
  }
}

function startApp() {
  if (shuttingDown) return;
  const args = [];
  if (fs.existsSync(envFile)) {
    args.push(`--env-file=${envFile}`);
  }
  args.push(serverEntry);

  lastTrigger = readTrigger();
  console.log(`[enhance-worker] Starting Next.js standalone (${new Date().toISOString()}) trigger=${lastTrigger || 'none'}`);

  child = spawn(process.execPath, args, {
    cwd: appDir,
    stdio: 'inherit',
    env: {
      ...process.env,
      NODE_ENV: 'production',
      HOSTNAME: process.env.HOSTNAME || '0.0.0.0',
      PORT: process.env.PORT || '3000',
    },
  });

  child.on('exit', (code, signal) => {
    const wasIntentional = intentionalStop;
    intentionalStop = false;
    child = null;
    if (shuttingDown) return;
    console.log(`[enhance-worker] Child exited code=${code} signal=${signal} intentional=${wasIntentional}`);
    setTimeout(startApp, wasIntentional ? 300 : 2000);
  });
}

function restartApp() {
  if (!child) {
    startApp();
    return;
  }
  console.log('[enhance-worker] Deploy trigger detected; gracefully restarting Next.js worker...');
  intentionalStop = true;
  const target = child;
  target.kill('SIGTERM');
  setTimeout(() => {
    if (child === target) {
      console.log('[enhance-worker] Child did not exit in 5s; forcing SIGKILL');
      target.kill('SIGKILL');
    }
  }, 5000);
}

setInterval(() => {
  if (shuttingDown) return;
  const current = readTrigger();
  if (current && current !== lastTrigger) {
    restartApp();
  }
}, 2500);

process.on('SIGTERM', () => {
  shuttingDown = true;
  if (child) child.kill('SIGTERM');
  setTimeout(() => process.exit(0), 2000);
});

process.on('SIGINT', () => {
  shuttingDown = true;
  if (child) child.kill('SIGTERM');
  setTimeout(() => process.exit(0), 2000);
});

startApp();
