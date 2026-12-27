import { mkdir, rm } from 'node:fs/promises';
import { spawn, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const APP_URL = 'http://localhost:3100';
const MCP_URL = 'http://localhost:3101/mcp';
const TEST_DB_PATH = fileURLToPath(
  new URL('./.tmp/evaluation.db', import.meta.url),
);

const TSX_CLI = path.join(
  process.cwd(),
  'node_modules',
  'tsx',
  'dist',
  'cli.mjs',
);

function runCommand(
  args: string[],
  env: NodeJS.ProcessEnv,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [TSX_CLI, ...args], {
      cwd: process.cwd(),
      env,
      stdio: ['ignore', 'ignore', 'pipe'],
    });

    let stderr = '';
    child.stderr?.on('data', (chunk: Buffer) => {
      stderr += chunk.toString();
    });
    child.once('error', reject);
    child.once('exit', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with exit code ${code}. ${stderr.trim()}`));
      }
    });
  });
}

function startServer(
  args: string[],
  env: NodeJS.ProcessEnv,
): ChildProcess {
  return spawn(process.execPath, [TSX_CLI, ...args], {
    cwd: process.cwd(),
    env,
    stdio: ['ignore', 'ignore', 'pipe'],
  });
}

async function waitForServers(): Promise<void> {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    try {
      const appResponse = await fetch(`${APP_URL}/api/health`);
      const mcpResponse = await fetch(MCP_URL, { method: 'GET' });
      if (appResponse.ok && mcpResponse.status === 405) {
        return;
      }
    } catch {
      // Servers are still starting.
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error('Isolated evaluation servers did not become ready.');
}

async function cleanupDatabase(): Promise<void> {
  await rm(`${TEST_DB_PATH}-wal`, { force: true });
  await rm(`${TEST_DB_PATH}-shm`, { force: true });
  await rm(TEST_DB_PATH, { force: true });
}

async function stopServer(server: ChildProcess): Promise<void> {
  if (server.exitCode !== null) return;
  await new Promise<void>((resolve) => {
    server.once('exit', () => resolve());
    server.kill('SIGTERM');
    setTimeout(resolve, 5_000);
  });
}

async function main() {
  await mkdir(path.dirname(TEST_DB_PATH), { recursive: true });
  await cleanupDatabase();

  const baseEnv = {
    ...process.env,
    DATABASE_PATH: TEST_DB_PATH,
  };
  const appServer = startServer(
    ['server.ts'],
    {
      ...baseEnv,
      NODE_ENV: 'production',
      PORT: '3100',
      MCP_PORT: '3101',
      MCP_URL: 'http://localhost:3101/mcp',
    },
  );
  const mcpServer = startServer(
    ['mcp/server.ts'],
    {
      ...baseEnv,
      MCP_PORT: '3101',
    },
  );

  try {
    await runCommand(
      ['src/database/seed.ts'],
      baseEnv,
    );
    await waitForServers();
    await runCommand(
      ['evaluation/run-evaluation.ts'],
      {
        ...baseEnv,
        EVALUATION_APP_URL: APP_URL,
        EVALUATION_MCP_URL: MCP_URL,
      },
    );
  } finally {
    await Promise.all([
      stopServer(appServer),
      stopServer(mcpServer),
    ]);
    await cleanupDatabase();
  }
}

void main().catch((error) => {
  console.error(
    error instanceof Error
      ? error.message
      : 'Isolated evaluation failed.',
  );
  process.exitCode = 1;
});
