#!/usr/bin/env node
// A built copy of the site (build-site.py) served
// as GitHub Pages serves it, to measure it
// (scripts/measure-load.js, notes/perf-library.md):
// HTTPS with HTTP/2, gzip for text, max-age=600,
// /path -> /path/ (301), 404.html for the rest.
// A certificate of its own (openssl), so the
// browser is started with --ignore-certificate-
// errors; the service worker works then too.
//
//   node scripts/serve-pages.js SITE PORT

const http2 = require("http2");
const fs = require("fs");
const os = require("os");
const path = require("path");
const zlib = require("zlib");
const { execFileSync } = require("child_process");

const [root, port] = process.argv.slice(2);
if (!root || !port) {
  console.error("usage: serve-pages.js SITE PORT");
  process.exit(2);
}

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".wasm": "application/wasm",
  ".css": "text/css",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".png": "image/png",
  ".webp": "image/webp",
  ".webmanifest": "application/manifest+json",
  ".txt": "text/plain",
  ".xml": "application/xml",
};
const TEXT = /text|json|javascript|svg|xml|manifest/;

// a throwaway certificate for localhost
function cert() {
  const dir = fs.mkdtempSync(
    path.join(os.tmpdir(), "nxgir-pages-"));
  const key = path.join(dir, "key.pem");
  const crt = path.join(dir, "cert.pem");
  execFileSync("openssl", ["req", "-x509",
    "-newkey", "rsa:2048", "-nodes", "-keyout", key,
    "-out", crt, "-days", "2", "-subj",
    "/CN=localhost"], { stdio: "ignore" });
  return { key: fs.readFileSync(key),
    cert: fs.readFileSync(crt) };
}

const zipped = new Map();
http2.createSecureServer(cert(), (req, res) => {
  const url = new URL(req.url, "https://x");
  const p = decodeURIComponent(url.pathname);
  let file = path.join(root, p);
  let status = 200;
  if (!path.resolve(file).startsWith(
    path.resolve(root))) {
    res.writeHead(403);
    return res.end();
  }
  try {
    if (fs.statSync(file).isDirectory()) {
      if (!p.endsWith("/")) {
        res.writeHead(301, { location: p + "/" });
        return res.end();
      }
      file = path.join(file, "index.html");
    }
    fs.statSync(file);
  } catch (e) {
    file = path.join(root, "404.html");
    status = 404;
  }
  const type = TYPES[path.extname(file)]
    || "application/octet-stream";
  const head = { "content-type": type,
    "cache-control": "max-age=600" };
  let body = fs.readFileSync(file);
  const gz = /gzip/.test(
    req.headers["accept-encoding"] || "");
  if (TEXT.test(type) && gz) {
    if (!zipped.has(file)) {
      zipped.set(file, zlib.gzipSync(body));
    }
    body = zipped.get(file);
    head["content-encoding"] = "gzip";
  }
  res.writeHead(status, head);
  res.end(body);
}).listen(Number(port), () => {
  console.log(`https://localhost:${port} ${root}`);
});
