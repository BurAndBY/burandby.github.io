import { readdir } from "node:fs/promises";
import { join, normalize } from "node:path";

const PORT = Number(process.env.PORT || 3000);
const ROOT = import.meta.dir;

const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".mdx": "text/plain; charset=utf-8",
  ".md": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
};

function getContentType(path: string): string {
  const ext = path.slice(path.lastIndexOf(".")).toLowerCase();
  return MIME_TYPES[ext] || "application/octet-stream";
}

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    const pathname = decodeURIComponent(url.pathname);

    if (pathname === "/api/posts") {
      try {
        const files = await readdir(join(ROOT, "blog"));
        const mdxFiles = files.filter((f) => f.endsWith(".mdx") || f.endsWith(".md"));
        return Response.json(mdxFiles);
      } catch {
        return Response.json([], { status: 200 });
      }
    }

    const relPath = pathname === "/" ? "index.html" : pathname.replace(/^\/+/, "");
    const safePath = normalize(relPath).replace(/^(\.\.(\/|\\|$))+/, "");
    const fullPath = join(ROOT, safePath);

    const file = Bun.file(fullPath);
    if (await file.exists()) {
      return new Response(file, {
        headers: { "Content-Type": getContentType(fullPath) },
      });
    }

    return new Response("Not Found", { status: 404 });
  },
});

console.log(`Portfolio server running at http://localhost:${server.port}`);
