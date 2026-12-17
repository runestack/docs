// GitHub Pages serves page.html at /page and 404s /page/. A page/index.html
// that redirects keeps links with a trailing slash working.
import fs from "node:fs";
import path from "node:path";

const out = process.argv[2] || "out";
// Removed pages whose address still has to lead somewhere.
const moved = { "/guides/terraform-ec2": "/guides/terraform-aws" };
for (const [from, to] of Object.entries(moved)) {
  write(path.join(out, `${from}.html`), to);
  write(path.join(out, from, "index.html"), to);
}

let count = 0;
for (const rel of fs.readdirSync(out, { recursive: true })) {
  if (!rel.endsWith(".html") || /(^|\/)(index|404)\.html$/.test(rel)) continue;
  const url = "/" + rel.slice(0, -".html".length);
  const stub = path.join(out, url, "index.html");
  if (fs.existsSync(stub)) continue;
  write(stub, url);
  count++;
}
console.log(`slash-redirects: ${count} pages`);

function write(file, url) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(
    file,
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
}
