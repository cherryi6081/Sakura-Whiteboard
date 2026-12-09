#!/usr/bin/env node
/**
 * 一键启动本地开发环境（Windows 可直接运行）：
 *   1. 检查 PostgreSQL 5432 / Redis 6379，不在则拉起（优先 docker compose，Docker 不可用时用 %TEMP% 下的嵌入式实例）
 *   2. 跑数据库迁移检查
 *   3. 用 scripts/dev.mjs 启动 web(5173) + API(8080)
 *   4. 等待就绪后打印访问地址与 /api/health
 *
 * 幂等：端口已在监听时不会重复启动；再次执行只做检查与状态输出。
 * Ctrl+C 停止 web/API；PostgreSQL / Redis 保持后台运行，下次直接复用。
 */
import { spawn, spawnSync } from "node:child_process";
import net from "node:net";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

const PG_PORT = 5432;
const REDIS_PORT = 6379;
const API_PORT = 8080;
const WEB_PORT = 5173;

const tmp = os.tmpdir();
const PG_BIN = path.join(tmp, "wb-db", "node_modules", "@embedded-postgres", "windows-x64", "native", "bin");
const PG_CTL = path.join(PG_BIN, "pg_ctl.exe");
const PG_DATA = path.join(tmp, "wb-pgdata");
const PG_LOG = path.join(tmp, "wb-pg.log");
const REDIS_DIR = path.join(tmp, "wb-redis");
const REDIS_EXE = path.join(REDIS_DIR, "redis-server.exe");
const REDIS_CONF = path.join(REDIS_DIR, "redis.conf");

const READY_TIMEOUT_MS = 180_000;
const DEP_START_TIMEOUT_MS = 60_000;

function log(msg) {
  console.log(`\x1b[36m[dev-up]\x1b[0m ${msg}`);
}
function warn(msg) {
  console.warn(`\x1b[33m[dev-up] ${msg}\x1b[0m`);
}
function fail(msg) {
  console.error(`\x1b[31m[dev-up] 失败：${msg}\x1b[0m`);
}
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function checkPort(port, timeout = 800) {
  return new Promise((resolve) => {
    const socket = net.connect({ port, host: "127.0.0.1" });
    const finish = (value) => {
      socket.destroy();
      resolve(value);
    };
    socket.setTimeout(timeout);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
  });
}

async function waitForPort(port, timeoutMs, label, hint) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await checkPort(port)) return true;
    await sleep(500);
  }
  fail(`${label} 端口 ${port} 在 ${Math.round(timeoutMs / 1000)}s 内未进入监听状态。${hint ? `\n${hint}` : ""}`);
  return false;
}

function tailFile(file, lines = 15) {
  try {
    const content = fs.readFileSync(file, "utf8").trimEnd().split("\n");
    return content.slice(-lines).join("\n");
  } catch {
    return "";
  }
}

function dockerAvailable() {
  const res = spawnSync("docker", ["info", "--format", "{{.ServerVersion}}"], {
    encoding: "utf8",
    timeout: 8000,
    windowsHide: true,
  });
  return res.status === 0 && String(res.stdout || "").trim().length > 0;
}

function startWithDocker() {
  log("Docker 可用，使用 docker compose 启动 postgres / redis …");
  const res = spawnSync(
    "docker",
    ["compose", "-f", path.join(root, "deploy", "docker-compose.yml"), "up", "-d", "postgres", "redis"],
    { cwd: root, encoding: "utf8", timeout: 180_000, windowsHide: true },
  );
  if (res.status !== 0) {
    warn(`docker compose 启动失败（exit=${res.status}），将回退到 %TEMP% 嵌入式实例。`);
    if (res.stderr) console.warn(String(res.stderr).trim());
    return false;
  }
  return true;
}

function startPostgresEmbedded() {
  if (!fs.existsSync(PG_CTL)) {
    throw new Error(
      `未找到嵌入式 PostgreSQL：${PG_CTL}\n` +
        "请启动 Docker Desktop（脚本会改用 docker compose），或安装 PostgreSQL 后重试。",
    );
  }
  if (!fs.existsSync(PG_DATA)) {
    throw new Error(`PostgreSQL 数据目录不存在：${PG_DATA}\n该目录需先用 initdb 初始化，或改用 Docker。`);
  }
  // 上次异常退出会残留 postmaster.pid，端口未监听时先清理，避免启动失败
  fs.rmSync(path.join(PG_DATA, "postmaster.pid"), { force: true });

  log("启动嵌入式 PostgreSQL …");
  const res = spawnSync(PG_CTL, ["-D", PG_DATA, "-o", `-p ${PG_PORT}`, "-l", PG_LOG, "start"], {
    encoding: "utf8",
    timeout: 30_000,
    windowsHide: true,
  });
  if (res.status !== 0) {
    const detail = [res.stdout, res.stderr].filter(Boolean).join("\n").trim();
    throw new Error(`pg_ctl start 失败（exit=${res.status}）${detail ? `\n${detail}` : ""}\n日志 ${PG_LOG}:\n${tailFile(PG_LOG)}`);
  }
}

function ensureRedisConf() {
  if (fs.existsSync(REDIS_CONF)) return;
  fs.writeFileSync(
    REDIS_CONF,
    `port ${REDIS_PORT}\nbind 127.0.0.1\ndir ${REDIS_DIR}\nsave ""\nappendonly no\n`,
    "utf8",
  );
}

function startRedisEmbedded() {
  if (!fs.existsSync(REDIS_EXE)) {
    throw new Error(
      `未找到便携版 Redis：${REDIS_EXE}\n` +
        "请启动 Docker Desktop（脚本会改用 docker compose），或把 redis-server.exe 放到该目录后重试。",
    );
  }
  ensureRedisConf();
  log("启动便携版 Redis …");
  const child = spawn(REDIS_EXE, [REDIS_CONF], { detached: true, stdio: "ignore", windowsHide: true });
  child.on("error", (err) => fail(`Redis 启动失败：${err.message}`));
  child.unref();
}

async function ensureDependencies() {
  let pgUp = await checkPort(PG_PORT);
  let redisUp = await checkPort(REDIS_PORT);
  if (pgUp) log(`PostgreSQL ${PG_PORT}: 已在运行`);
  if (redisUp) log(`Redis ${REDIS_PORT}: 已在运行`);
  if (pgUp && redisUp) return;

  if (dockerAvailable()) {
    const ok = startWithDocker();
    if (ok) {
      log("等待 Docker 容器就绪 …");
      pgUp = await checkPort(PG_PORT);
      redisUp = await checkPort(REDIS_PORT);
      if (!pgUp) pgUp = await waitForPort(PG_PORT, DEP_START_TIMEOUT_MS, "PostgreSQL", "可执行 docker logs wb-postgres 查看原因。");
      if (!redisUp) redisUp = await waitForPort(REDIS_PORT, DEP_START_TIMEOUT_MS, "Redis", "可执行 docker logs wb-redis 查看原因。");
    }
  } else {
    log("Docker 不可用，使用 %TEMP% 下的嵌入式 PostgreSQL / 便携 Redis");
  }

  if (!pgUp) {
    try {
      startPostgresEmbedded();
    } catch (err) {
      fail(err.message);
      process.exit(1);
    }
    if (!(await waitForPort(PG_PORT, DEP_START_TIMEOUT_MS, "PostgreSQL", `日志 ${PG_LOG}:\n${tailFile(PG_LOG)}`))) {
      process.exit(1);
    }
    log(`PostgreSQL ${PG_PORT}: 已启动`);
  }

  if (!redisUp) {
    try {
      startRedisEmbedded();
    } catch (err) {
      fail(err.message);
      process.exit(1);
    }
    if (!(await waitForPort(REDIS_PORT, DEP_START_TIMEOUT_MS, "Redis"))) process.exit(1);
    log(`Redis ${REDIS_PORT}: 已启动`);
  }
}

function runMigrations() {
  log("运行数据库迁移检查 …");
  const res = spawnSync(npmCmd, ["run", "migrate"], {
    cwd: root,
    stdio: "inherit",
    shell: true,
    windowsHide: true,
  });
  if (res.status !== 0) {
    fail(`数据库迁移失败（exit=${res.status}）。请检查 .env 的 DATABASE_URL 与 PostgreSQL 是否正常。`);
    process.exit(1);
  }
}

let devChild = null;

function stopDev(code) {
  if (devChild && !devChild.killed && devChild.pid) {
    if (isWin) spawnSync("taskkill", ["/pid", String(devChild.pid), "/T", "/F"], { stdio: "ignore" });
    else devChild.kill("SIGTERM");
  }
  process.exit(code);
}

async function waitUntilReady() {
  const deadline = Date.now() + READY_TIMEOUT_MS;
  let health = null;
  let devExited = false;
  devChild.once("exit", (code) => {
    devExited = true;
    if (code !== 0) fail(`web/API 进程提前退出（code=${code}），请查看上方 [api] / [web] 日志。`);
    process.exit(code ?? 1);
  });

  while (Date.now() < deadline) {
    if (devExited) return;
    const apiUp = await checkPort(API_PORT);
    const webUp = await checkPort(WEB_PORT);
    if (apiUp && webUp && !health) {
      try {
        const res = await fetch(`http://127.0.0.1:${API_PORT}/api/health`);
        const body = await res.json();
        if (res.ok && body?.ok && body?.dependencies?.db?.ok && body?.dependencies?.redis?.ok) health = body;
      } catch {
        // 服务刚监听，接口可能还没就绪，继续重试
      }
    }
    if (health) {
      log("已就绪");
      console.log(`\n  前端:   http://127.0.0.1:${WEB_PORT}`);
      console.log(`  API:    http://127.0.0.1:${API_PORT}`);
      console.log(`  Health: ${JSON.stringify(health)}`);
      console.log("\n[dev-up] 按 Ctrl+C 停止 web/API（PostgreSQL / Redis 保持后台运行，可重复复用）\n");
      return;
    }
    await sleep(1000);
  }

  fail(
    `等待就绪超时（${Math.round(READY_TIMEOUT_MS / 1000)}s）。` +
      `API 端口 ${API_PORT}：${(await checkPort(API_PORT)) ? "监听中" : "未监听"}；` +
      `Web 端口 ${WEB_PORT}：${(await checkPort(WEB_PORT)) ? "监听中" : "未监听"}。\n` +
      "请查看上方 [api] / [web] 日志排查；仍可用 http://127.0.0.1:8080/api/health 手动确认。",
  );
  stopDev(1);
}

async function main() {
  log("检查并准备 PostgreSQL / Redis …");
  await ensureDependencies();

  runMigrations();

  const apiUp = await checkPort(API_PORT);
  const webUp = await checkPort(WEB_PORT);
  if (apiUp && webUp) {
    log(`web/API 已在运行（API ${API_PORT}、Web ${WEB_PORT}），跳过启动`);
    try {
      const res = await fetch(`http://127.0.0.1:${API_PORT}/api/health`);
      const body = await res.json();
      console.log(`\n  前端:   http://127.0.0.1:${WEB_PORT}`);
      console.log(`  API:    http://127.0.0.1:${API_PORT}`);
      console.log(`  Health: ${JSON.stringify(body)}\n`);
      if (!(res.ok && body?.ok && body?.dependencies?.db?.ok && body?.dependencies?.redis?.ok)) process.exit(1);
    } catch (err) {
      fail(`API 已在监听但 /api/health 请求失败：${err.message}`);
      process.exit(1);
    }
    return;
  }
  if (apiUp || webUp) {
    fail(
      `端口冲突：API ${API_PORT} ${apiUp ? "已被占用" : "空闲"}，Web ${WEB_PORT} ${webUp ? "已被占用" : "空闲"}。\n` +
        "请先停止残留的 dev 进程（例如关闭占用该端口的终端）后重试，避免起重复进程。",
    );
    process.exit(1);
  }

  log("启动 web + API（scripts/dev.mjs）…");
  devChild = spawn(process.execPath, [path.join(root, "scripts", "dev.mjs")], {
    cwd: root,
    stdio: "inherit",
    windowsHide: true,
  });
  devChild.on("error", (err) => {
    fail(`无法启动 dev.mjs：${err.message}`);
    process.exit(1);
  });

  await waitUntilReady();
}

process.on("SIGINT", () => stopDev(0));
process.on("SIGTERM", () => stopDev(0));

main().catch((err) => {
  fail(err?.stack || err?.message || String(err));
  stopDev(1);
});
