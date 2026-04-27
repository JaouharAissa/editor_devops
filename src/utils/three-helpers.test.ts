import { describe, expect, it } from "vitest";
import { GET as healthGET } from "@/app/api/health/route";
import { GET as metricsGET } from "@/app/api/metrics/route";
import { EditorMode } from "@/types/editor";
import { createScene, disposeObject } from "@/utils/three-helpers";

describe("DevOps API endpoints", () => {
  it("health endpoint response shape", async () => {
    const res = healthGET();
    expect(res.status).toBe(200);

    const json = await res.json();
    expect(json).toEqual(
      expect.objectContaining({
        status: "ok",
        timestamp: expect.any(String),
        uptime: expect.any(Number),
      }),
    );
  });

  it("metrics contains prometheus labels", async () => {
    const res = metricsGET();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toMatch(/text\/plain/i);

    const text = await res.text();
    expect(text).toMatch(/#\s*TYPE\s+http_requests_total\s+counter/i);
    expect(text).toMatch(
      /http_requests_total\{[^}]*route="\/api\/metrics"[^}]*method="GET"[^}]*\}\s+\d+/,
    );
    expect(text).toMatch(/process_uptime_seconds\s+\d+(\.\d+)?/);
    expect(text).toMatch(/nodejs_memory_usage_bytes\{type="rss"\}\s+\d+/);
  });
});

describe("Editor and Three helpers", () => {
  it("editor modes array", () => {
    const modes = Object.values(EditorMode);
    expect(modes).toEqual(["select", "translate", "rotate", "scale"]);
  });

  it("disposeObject exists as a function", () => {
    expect(typeof disposeObject).toBe("function");
  });

  it("scene object structure", () => {
    const scene = createScene();
    expect(scene).toBeDefined();
    expect(scene.isScene).toBe(true);
    expect(scene.background).toBeTruthy();
    expect(scene.fog).toBeTruthy();
  });
});

