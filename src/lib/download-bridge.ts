function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Download landing page for installers hosted on GitHub Releases.
 *
 * The installers redirect straight to github.com/.../releases/download/...,
 * which GitHub's robots.txt disallows for crawlers (its rule for download
 * paths), so Google reported these URLs as blocked by robots.txt. This page
 * answers 200 with `noindex` so Googlebot has nothing to follow and the URL is
 * excluded deliberately; the browser download starts from the link on the page.
 */
export function downloadBridgeResponse(title: string, url: string): Response {
  const safeTitle = escapeHtml(title);
  const safeUrl = escapeHtml(url);

  const html = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="googlebot" content="noindex, nofollow">
<title>Скачать ${safeTitle} — SmartNotes AI</title>
<style>
  *{box-sizing:border-box}
  body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#07090e;color:#fff;font:16px/1.5 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
  main{width:100%;max-width:460px;text-align:center;padding:36px 28px;border-radius:20px;background:rgba(255,255,255,.04);border:1px solid rgba(255,255,255,.1)}
  h1{margin:0 0 12px;font-size:22px}
  p{margin:0 0 18px;color:#9ca3af}
  .btn{display:inline-block;padding:12px 24px;border-radius:12px;background:linear-gradient(90deg,#2563eb,#4f46e5);color:#fff;font-weight:600;text-decoration:none}
  .btn:hover{opacity:.9}
  .url{display:block;margin-top:18px;font-size:12px;color:#6b7280;word-break:break-all}
  a.back{display:inline-block;margin-top:18px;font-size:13px;color:#9ca3af}
</style>
</head>
<body>
<main>
  <h1>Скачивание файла</h1>
  <p>Файл размещён на GitHub Releases. Нажмите кнопку, чтобы начать загрузку.</p>
  <a class="btn" href="${safeUrl}" rel="nofollow noopener">Скачать ${safeTitle}</a>
  <span class="url">${safeUrl}</span>
  <a class="back" href="/">← На главную</a>
</main>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "no-store",
    },
  });
}
