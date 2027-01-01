// Vite normally ends failed upstream requests with an empty text/plain 500.
// Keep API failures readable by clients while the local backend restarts.
export function configureApiProxy(proxy) {
  proxy.on("error", (_error, _request, response) => {
    if (!response || typeof response.writeHead !== "function" || response.headersSent || response.writableEnded || response.destroyed) return;
    response.writeHead(502, {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    });
    response.end(JSON.stringify({ error: "Koneksi ke server terputus. Coba lagi.", code: "API_UPSTREAM_UNAVAILABLE" }));
  });
}
