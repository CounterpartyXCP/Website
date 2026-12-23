const PROTOCOL_CHANGES_URL =
  "https://raw.githubusercontent.com/CounterpartyXCP/counterparty-core/refs/heads/master/counterparty-core/counterpartycore/protocol_changes.json";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/protocol_changes.json") {
      if (request.method !== "GET" && request.method !== "HEAD") {
        return new Response("Method Not Allowed\n", {
          status: 405,
          headers: { Allow: "GET, HEAD" },
        });
      }
      const upstream = await fetch(PROTOCOL_CHANGES_URL, {
        method: request.method,
        cf: { cacheTtl: 300, cacheEverything: true },
      });
      if (!upstream.ok) {
        return new Response("Upstream Error\n", { status: 502 });
      }
      const headers = new Headers({
        "Content-Type": "application/json; charset=utf-8",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=300",
      });
      return new Response(request.method === "HEAD" ? null : upstream.body, {
        status: 200,
        headers,
      });
    }

    if (url.hostname === "counterparty.io") {
      return Response.redirect(
        `https://www.counterparty.io${url.pathname}${url.search}`,
        301
      );
    }

    return env.ASSETS.fetch(request);
  },
};
