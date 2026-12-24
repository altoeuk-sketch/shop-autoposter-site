const http = require("http");
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "public");
const port = Number(process.env.PORT) || 3000;
const MAX_PATH = 2048;

const types = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".ico": "image/x-icon",
  ".js": "text/javascript; charset=utf-8",
};

function readPath(rawUrl) {
  const raw = String(rawUrl || "/").split("?")[0] || "/";
  if (raw.length > MAX_PATH) return null;
  let decoded;
  try {
    decoded = decodeURIComponent(raw);
  } catch {
    return null;
  }
  if (decoded.length > MAX_PATH) return null;
  if (/[\u0000-\u001F\u007F]/.test(decoded)) return null;
  if (!decoded.startsWith("/") || decoded.startsWith("//") || decoded.includes("\\") || decoded.includes("://")) {
    return null;
  }
  return decoded;
}

function localRedirect(pathname) {
  let target = null;
  if (pathname === "/index.html") target = "/";
  else if (pathname.length > 1 && pathname.endsWith("/")) {
    target = pathname.replace(/\/+$/, "") || "/";
  }
  if (!target) return null;
  if (!target.startsWith("/") || target.startsWith("//") || target.includes("\\") || target.includes("://")) {
    return null;
  }
  return target;
}

function safePath(pathname) {
  const cleaned = path.normalize(pathname).replace(/^[/\\]+/, "");
  if (cleaned.split(/[/\\]/).includes("..")) return null;
  const resolved = path.join(root, cleaned);
  if (resolved !== root && !resolved.startsWith(root + path.sep)) return null;
  return resolved;
}

function send(res, status, body, type) {
  res.writeHead(status, {
    "content-type": type || "text/plain; charset=utf-8",
    "cache-control": status === 200 ? "public, max-age=300" : "no-store",
  });
  res.end(body);
}

function sendFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      sendNotFound(res);
      return;
    }
    const type = types[path.extname(filePath)] || "application/octet-stream";
    send(res, 200, data, type);
  });
}

function sendNotFound(res) {
  const notFound = path.join(root, "404.html");
  fs.readFile(notFound, (err, data) => {
    if (err) {
      send(res, 404, "Page not found");
      return;
    }
    send(res, 404, data, types[".html"]);
  });
}

const server = http.createServer((req, res) => {
  if (req.method !== "GET" && req.method !== "HEAD") {
    send(res, 405, "Method not allowed");
    return;
  }

  const pathname = readPath(req.url);
  if (!pathname) {
    send(res, 400, "Bad request");
    return;
  }

  const redirectTo = localRedirect(pathname);
  if (redirectTo) {
    res.writeHead(301, { location: redirectTo, "cache-control": "no-store" });
    res.end();
    return;
  }

  const filePath = safePath(pathname === "/" ? "/index.html" : pathname);
  if (!filePath) {
    send(res, 400, "Bad request");
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (!err && stat.isFile()) {
      if (req.method === "HEAD") {
        res.writeHead(200, { "content-type": types[path.extname(filePath)] || "application/octet-stream" });
        res.end();
        return;
      }
      sendFile(res, filePath);
      return;
    }

    const indexPath = path.join(filePath, "index.html");
    fs.stat(indexPath, (indexErr, indexStat) => {
      if (!indexErr && indexStat.isFile()) {
        if (req.method === "HEAD") {
          res.writeHead(200, { "content-type": types[".html"] });
          res.end();
          return;
        }
        sendFile(res, indexPath);
        return;
      }
      sendNotFound(res);
    });
  });
});

server.listen(port, "0.0.0.0", () => {
  console.log(`Listening on ${port}`);
});
