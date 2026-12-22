import { NextRequest, NextResponse } from "next/server";

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

export async function POST(req: NextRequest, { params }: { params?: Promise<{ path?: string[] }> }) {
  try {
    const body = await req.json();
    let pathString = 'v1/chat/completions';
    
    if (params) {
      const resolvedParams = await params;
      if (resolvedParams?.path && resolvedParams.path.length > 0) {
        pathString = resolvedParams.path.join('/');
      }
    }

    const authHeader = req.headers.get("Authorization") || req.headers.get("authorization") || "";
    let apiKey = authHeader.replace(/^Bearer\s*/i, "").trim();
    const serverKey = (process.env.OPENROUTER_API_KEY || "").trim();
    const isUsingServerKey = !apiKey || apiKey === "null" || apiKey === "undefined" || apiKey.toLowerCase() === "bearer" || apiKey === serverKey;

    if (isUsingServerKey && serverKey) {
      apiKey = serverKey;
    }

    const isVercel = process.env.VERCEL === '1';

    if (isVercel && !apiKey) {
      return NextResponse.json({
        error: "Missing OPENROUTER_API_KEY in Vercel",
        envKeys: Object.keys(process.env).filter(k => k.toLowerCase().includes('open') || k.toLowerCase().includes('router') || k.toLowerCase().includes('key'))
      }, { status: 401 });
    }

    const CHEAPEST_MODEL = (process.env.OPENROUTER_DEFAULT_MODEL || 'google/gemini-3.1-flash-lite').trim();
    
    if (body) {
      // Жесткая защита: при использовании встроенного ключа принудительно используется только самая дешевая модель
      if (isUsingServerKey) {
        body.model = CHEAPEST_MODEL;
      } else {
        if (!body.model) {
          body.model = CHEAPEST_MODEL;
        }
        if (body.model.toLowerCase().includes('kimi') || body.model.toLowerCase().includes('moonshot')) {
          return NextResponse.json({ error: "Model Kimi is blocked and not supported" }, { status: 403 });
        }
      }
    }

    let openRouterUrl = isVercel
      ? `https://openrouter.ai/api/${pathString}`
      : `https://smartnotes-backend-two.vercel.app/api/proxy/openrouter/${pathString}`;

    const forwardHeaders: Record<string, string> = {
      "Content-Type": "application/json",
      "HTTP-Referer": "https://smartnotes-ai.ru",
      "X-Title": "SmartNotes AI",
    };

    if (isVercel) {
      forwardHeaders["Authorization"] = `Bearer ${apiKey}`;
    } else if (!isUsingServerKey && apiKey) {
      forwardHeaders["Authorization"] = `Bearer ${apiKey}`;
    }

    let response: Response | null = null;
    let lastError: any = null;

    for (let attempt = 1; attempt <= 2 && !response; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 15000);
        response = await fetch(openRouterUrl, {
          method: "POST",
          headers: forwardHeaders,
          body: JSON.stringify(body),
          signal: controller.signal,
        });
        clearTimeout(timeoutId);
      } catch (fetchErr: any) {
        lastError = fetchErr;
        console.warn(`Tunnel attempt ${attempt} failed:`, fetchErr?.message);
        if (attempt < 2) {
          await new Promise(r => setTimeout(r, 600));
        }
      }
    }

    if (!response) {
      console.error("All tunnel attempts failed:", lastError);
      return NextResponse.json({
        error: "Vercel Tunnel Error",
        message: lastError?.message || String(lastError),
        cause: lastError?.cause?.message || lastError?.cause?.code || String(lastError?.cause || "")
      }, { status: 502 });
    }

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });

  } catch (error: any) {
    console.error("OpenRouter Proxy Error:", error);
    return NextResponse.json({ error: "Internal Server Proxy Error", details: error?.message || String(error) }, { status: 500 });
  }
}

export async function GET(req: NextRequest, { params }: { params?: Promise<{ path?: string[] }> }) {
  try {
    let pathString = 'v1/models';
    if (params) {
      const resolvedParams = await params;
      if (resolvedParams?.path && resolvedParams.path.length > 0) {
        pathString = resolvedParams.path.join('/');
      }
    }

    const authHeader = req.headers.get("Authorization") || req.headers.get("authorization") || "";
    let apiKey = authHeader.replace(/^Bearer\s*/i, "").trim();
    if (!apiKey || apiKey === "null" || apiKey === "undefined" || apiKey.toLowerCase() === "bearer") {
      apiKey = process.env.OPENROUTER_API_KEY || "";
    }

    const isVercel = process.env.VERCEL === '1';
    const openRouterUrl = isVercel
      ? `https://openrouter.ai/api/${pathString}`
      : `https://smartnotes-backend-two.vercel.app/api/proxy/openrouter/${pathString}`;

    const response = await fetch(openRouterUrl, {
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "HTTP-Referer": "https://smartnotes-ai.ru",
      },
    });

    const data = await response.json();
    return NextResponse.json(data, { status: response.status });
  } catch (error) {
    console.error("OpenRouter Proxy GET Error:", error);
    return NextResponse.json({ error: "Internal Server Proxy Error" }, { status: 500 });
  }
}
