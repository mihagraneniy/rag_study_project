// Прокси браузер -> FastAPI. Адрес API берётся из env во время работы,
// поэтому один и тот же образ работает и локально, и в compose.
export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ path: string[] }> };

async function proxy(req: Request, ctx: Ctx): Promise<Response> {
  const apiUrl = process.env.API_URL ?? "http://localhost:8000";
  const { path } = await ctx.params;
  const init: RequestInit = {
    method: req.method,
    headers: { "content-type": req.headers.get("content-type") ?? "application/json" },
  };
  if (req.method !== "GET" && req.method !== "HEAD") init.body = await req.text();

  try {
    const r = await fetch(`${apiUrl}/${path.join("/")}`, init);
    return new Response(r.body, {
      status: r.status,
      headers: { "content-type": r.headers.get("content-type") ?? "application/json" },
    });
  } catch {
    return Response.json({ detail: `API недоступен: ${apiUrl}` }, { status: 502 });
  }
}

export { proxy as GET, proxy as POST };
