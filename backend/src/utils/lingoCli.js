import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

export function runLingo(cmd = 'run') {
  return new Promise((resolve, reject) => {
    // compute backend directory relative to this file
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    // __dirname === .../backend/src/utils
    // go up two levels to reach the backend folder (.../backend)
    const backendDir = path.resolve(__dirname, '../..');

    // i18n.json backup path
    const i18nPath = path.resolve(backendDir, 'i18n.json');
    let i18nBackup = null;
    try {
      if (fs.existsSync(i18nPath)) i18nBackup = fs.readFileSync(i18nPath, 'utf8');
    } catch (_) { /* ignore */ }

    // Use the project's CLI (cli/index.js) to avoid running the external lingo.dev tool
    const action = cmd === 'run' ? 'push' : cmd;
    const nodeCmd = process.execPath; // path to node executable
    const cliScript = path.resolve(backendDir, '..', 'cli', 'index.js');
    const cliDir = path.dirname(cliScript);
    const args = [cliScript, action];

    let triedShell = false;
    let out = '', err = '';

    function safeRestoreIfBucketsLost() {
      if (!i18nBackup) return;
      try {
        const curr = fs.existsSync(i18nPath) ? JSON.parse(fs.readFileSync(i18nPath, 'utf8')) : {};
        const buckets = curr && curr.buckets;
        const lost = !buckets || (typeof buckets === 'object' && Object.keys(buckets).length === 0);
        if (lost) {
          fs.writeFileSync(i18nPath, i18nBackup, 'utf8');
        }
      } catch (e) {
        try { fs.writeFileSync(i18nPath, i18nBackup, 'utf8'); } catch (_) {}
      }
    }

    function attachHandlers(child) {
      child.stdout.on('data', d => out += d.toString());
      child.stderr.on('data', d => err += d.toString());

      child.on('error', (errObj) => {
        if (!triedShell) {
          triedShell = true;
          trySpawnWithShell(nodeCmd, args);
          return;
        }
        safeRestoreIfBucketsLost();
        reject(errObj);
      });

      child.on('close', code => {
        safeRestoreIfBucketsLost();
        if (code === 0) resolve(out || 'OK');
        else reject(new Error(`Lingo failed (${code}): ${err || out}`));
      });
    }

    function runNodeOnce(runArgs, cwd) {
      return new Promise((res, rej) => {
        const child = spawn(nodeCmd, runArgs, { cwd });
        let o = '', e = '';
        child.stdout.on('data', d => o += d.toString());
        child.stderr.on('data', d => e += d.toString());
        child.on('error', rej);
        child.on('close', code => {
          if (code === 0) res(o || 'OK');
          else rej(new Error(e || `Exit ${code}`));
        });
      });
    }

    function trySpawnDirect() {
      try {
        const child = spawn(nodeCmd, args, { cwd: cliDir }); // run CLI inside cli folder
        attachHandlers(child);
      } catch (e) {
        triedShell = true;
        trySpawnWithShell(nodeCmd, args);
      }
    }

    function trySpawnWithShell(nodeExe, nodeArgs) {
      const shellPath = process.platform === 'win32' ? (process.env.ComSpec || 'cmd.exe') : '/bin/sh';
      const cmdString = `${nodeExe} ${nodeArgs.map(a => `"${a}"`).join(' ')}`;
      const shellArgs = process.platform === 'win32' ? ['/d','/s','/c', cmdString] : ['-c', cmdString];
      try {
        const child = spawn(shellPath, shellArgs, { cwd: cliDir });
        attachHandlers(child);
      } catch (e) {
        safeRestoreIfBucketsLost();
        reject(e);
      }
    }

    // If asking to push and translated.json is missing, run scan first inside cli folder
    function start() {
      if (action === 'push' && !fs.existsSync(path.join(cliDir, 'translated.json'))) {
        runNodeOnce([cliScript, 'scan'], cliDir)
          .then(() => trySpawnDirect())
          .catch(err => {
            safeRestoreIfBucketsLost();
            reject(err);
          });
      } else {
        trySpawnDirect();
      }
    }

    // start
    start();
  });
}
