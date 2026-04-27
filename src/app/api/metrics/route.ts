let httpRequestsTotal = 0;

function formatMetricLine(
  name: string,
  labels: Record<string, string> | undefined,
  value: number,
) {
  const labelString =
    labels && Object.keys(labels).length > 0
      ? `{${Object.entries(labels)
          .map(([k, v]) => `${k}="${String(v).replaceAll('"', '\\"')}"`)
          .join(",")}}`
      : "";

  return `${name}${labelString} ${Number.isFinite(value) ? value : 0}\n`;
}

export function GET() {
  httpRequestsTotal += 1;

  const mem = process.memoryUsage();
  const uptime = process.uptime();

  let body = "";

  body += "# HELP http_requests_total Total number of HTTP requests.\n";
  body += "# TYPE http_requests_total counter\n";
  body += formatMetricLine(
    "http_requests_total",
    { route: "/api/metrics", method: "GET" },
    httpRequestsTotal,
  );

  body += "# HELP process_uptime_seconds Process uptime in seconds.\n";
  body += "# TYPE process_uptime_seconds gauge\n";
  body += formatMetricLine("process_uptime_seconds", undefined, uptime);

  body += "# HELP nodejs_memory_usage_bytes Node.js memory usage in bytes.\n";
  body += "# TYPE nodejs_memory_usage_bytes gauge\n";
  body += formatMetricLine(
    "nodejs_memory_usage_bytes",
    { type: "rss" },
    mem.rss,
  );
  body += formatMetricLine(
    "nodejs_memory_usage_bytes",
    { type: "heapTotal" },
    mem.heapTotal,
  );
  body += formatMetricLine(
    "nodejs_memory_usage_bytes",
    { type: "heapUsed" },
    mem.heapUsed,
  );
  body += formatMetricLine(
    "nodejs_memory_usage_bytes",
    { type: "external" },
    mem.external,
  );

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; version=0.0.4; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

