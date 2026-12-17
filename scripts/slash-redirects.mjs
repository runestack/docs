// GitHub Pages serves page.html at /page and 404s /page/. A page/index.html
// that redirects keeps links with a trailing slash working.
import fs from "node:fs";
import path from "node:path";

const out = process.argv[2] || "out";
let count = 0;
for (const rel of fs.readdirSync(out, { recursive: true })) {
  if (!rel.endsWith(".html") || /(^|\/)(index|404)\.html$/.test(rel)) continue;
  const url = "/" + rel.slice(0, -".html".length);
  const stub = path.join(out, url, "index.html");
  if (fs.existsSync(stub)) continue;
  fs.mkdirSync(path.dirname(stub), { recursive: true });
  fs.writeFileSync(
    stub,
    `<!doctype html>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<link rel="canonical" href="${url}">
<title>Redirecting</title>
<script>location.replace("${url}" + location.search + location.hash)</script>
<meta http-equiv="refresh" content="0; url=${url}">
<a href="${url}">${url}</a>
`,
  );
  count++;
}
console.log(`slash-redirects: ${count} pages`);
