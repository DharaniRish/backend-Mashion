import { execSync } from "child_process";

const port = Number(process.argv[2] || process.env.PORT || 5000);

const run = (command) =>
  execSync(command, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"]
  }).trim();

const isWindows = process.platform === "win32";

try {
  if (isWindows) {
    const netstat = run("netstat -ano -p tcp");
    const processIds = new Set();

    for (const line of netstat.split(/\r?\n/)) {
      const columns = line.trim().split(/\s+/);
      const localAddress = columns[1] || "";
      const state = columns[3] || "";
      const processId = columns[4] || "";

      if (localAddress.endsWith(`:${port}`) && state === "LISTENING" && processId) {
        processIds.add(processId);
      }
    }

    for (const processId of processIds) {
      execSync(`taskkill /PID ${processId} /F`, { stdio: "ignore" });
      console.log(`Stopped process ${processId} using port ${port}`);
    }
  } else {
    const output = run(`lsof -ti tcp:${port} | xargs -r kill -9`);
    if (output) console.log(output);
  }
} catch {
  // No listener on the port, or the OS command is unavailable. Continue with dev startup.
}
