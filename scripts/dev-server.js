const http = require("http");
const fs = require("fs");
const path = require("path");
const net = require("net");
const { exec } = require("child_process");

const ROOT = path.join(__dirname, "..");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".webp": "image/webp",
  ".json": "application/json",
};

function findFreePort(start = 3000) {
  return new Promise((resolve) => {
    const tester = net.createServer();
    tester.once("error", () => resolve(findFreePort(start + 1)));
    tester.once("listening", () => {
      const { port } = tester.address();
      tester.close(() => resolve(port));
    });
    tester.listen(start, "127.0.0.1");
  });
}

function createServer() {
  return http.createServer((req, res) => {
    let urlPath = decodeURIComponent((req.url || "/").split("?")[0]);
    if (urlPath === "/") urlPath = "/index.html";

    const filePath = path.normalize(path.join(ROOT, urlPath));
    if (!filePath.startsWith(ROOT)) {
      res.writeHead(403).end("Forbidden");
      return;
    }

    fs.readFile(filePath, (err, data) => {
      if (err) {
        res.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
      res.end(data);
    });
  });
}

findFreePort(3000).then((port) => {
  const server = createServer();
  server.listen(port, "127.0.0.1", () => {
    const url = `http://127.0.0.1:${port}`;
    console.log("\n  Exterior Experts — dev server running\n");
    console.log(`  Open in browser: ${url}\n`);
    console.log("  Press Ctrl+C to stop.\n");

    if (process.platform === "darwin") {
      exec(`open "${url}"`, () => {});
    }
  });
});
