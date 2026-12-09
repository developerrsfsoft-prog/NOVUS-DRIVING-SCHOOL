import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

console.log('Starting Novus Driving School Full-Stack Dev Environment...');
console.log('  Backend API : http://localhost:5000');
console.log('  Frontend UI : http://localhost:5173');
console.log('  Admin CMS   : http://localhost:5173/admin/login\n');

const backend = spawn(npmCmd, ['--prefix', 'backend', 'run', 'dev'], { cwd: ROOT, stdio: 'inherit', shell: isWin });
const frontend = spawn(npmCmd, ['--prefix', 'frontend', 'run', 'dev'], { cwd: ROOT, stdio: 'inherit', shell: isWin });

function shutdown() {
  backend.kill();
  frontend.kill();
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
