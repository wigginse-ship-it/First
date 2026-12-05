// Builds the storm-loop data (data/storm-west.json, data/storm-us.json) from the Open-Meteo
// forecast API: 33 frames, 3 hours apart (4 days from midnight Pacific), of snowfall, rain and sea-level pressure on a grid.
// Run daily by .github/workflows/snow-daily.yml. Node 20+, no dependencies.
import { writeFile, mkdir } from "node:fs/promises";
import { pathToFileURL } from "node:url";

export const REGIONS = {
  west: { name: "California", lon0: -125.5, lon1: -113.5, lat0: 32, lat1: 42.5, step: 0.4, models: "gfs_seamless" }, // HRRR (3 km) for the first ~2 days, GFS after
  us:   { name: "Pacific & West", lon0: -150, lon1: -100, lat0: 25, lat1: 55, step: 2 }, // the Pacific storm track into the West
};
const FRAMES = 33, STEP_H = 3, BATCH = 50; // 33 frames, 3 hours apart = 4 days, starting at midnight Pacific today
const API = "https://api.open-meteo.com/v1/forecast";
const sleep = ms => new Promise(r => setTimeout(r, ms));

// Unix seconds of 00:00 America/Los_Angeles on the (Pacific) calendar day containing nowMs.
export function pacificMidnight(nowMs) {
  const tz = "America/Los_Angeles";
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(nowMs);
  const get = t => +parts.find(p => p.type === t).value;
  for (const off of [8, 7]) { // PST is UTC-8, PDT is UTC-7
    const c = Date.UTC(get("year"), get("month") - 1, get("day"), off);
    const hr = +new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "2-digit", hourCycle: "h23" }).format(c);
    if (hr === 0) return c / 1000;
  }
  throw new Error("could not resolve Pacific midnight");
}

export function grid(r) {
  const lons = [], lats = [];
  for (let x = r.lon0; x <= r.lon1 + 1e-9; x += r.step) lons.push(+x.toFixed(4));
  for (let y = r.lat1; y >= r.lat0 - 1e-9; y -= r.step) lats.push(+y.toFixed(4)); // north -> south
  return { lons, lats, nx: lons.length, ny: lats.length };
}

async function getBatch(points, fetchImpl, models, tries = 4) {
  const qs = new URLSearchParams({
    latitude: points.map(p => p[0]).join(","), longitude: points.map(p => p[1]).join(","),
    hourly: "snowfall,precipitation,pressure_msl,cloud_cover", precipitation_unit: "inch",
    timeformat: "unixtime", timezone: "UTC", past_days: "1", forecast_days: "5",
  });
  if (models) qs.set("models", models);
  for (let a = 1; ; a++) {
    const res = await fetchImpl(`${API}?${qs}`, { headers: { "User-Agent": "snow-brief/1.0" } });
    if (res.ok) { const j = await res.json(); return Array.isArray(j) ? j : [j]; }
    if (models && res.status === 400) throw new Error("model-rejected");
    if (a >= tries || ![429, 500, 502, 503, 504].includes(res.status)) throw new Error("HTTP " + res.status);
    await sleep(15000 * a);
  }
}

export async function build(key, { fetchImpl = fetch, nowMs = Date.now(), pauseMs = 6000 } = {}) {
  const r = REGIONS[key], g = grid(r);
  let model = r.models || null;
  const points = [];
  for (const lat of g.lats) for (const lon of g.lons) points.push([lat, lon]);
  const start = pacificMidnight(nowMs); // the loop always begins at 12 AM Pacific of the current day
  const times = Array.from({ length: FRAMES }, (_, k) => start + k * STEP_H * 3600);
  const N = points.length;
  const snow = times.map(() => new Array(N).fill(0));
  const rain = times.map(() => new Array(N).fill(0));
  const mslp = times.map(() => new Array(N).fill(null));
  const cloud = times.map(() => new Array(N).fill(0));

  for (let b = 0; b < N; b += BATCH) {
    if (b) await sleep(pauseMs);
    let out;
    try { out = await getBatch(points.slice(b, b + BATCH), fetchImpl, model); }
    catch (e) { // model rejected (always on the first batch): use Open-Meteo's default blend instead
      if (!model || e.message !== "model-rejected") throw e;
      console.error(`${key}: model ${model} rejected, using default models`);
      model = null; out = await getBatch(points.slice(b, b + BATCH), fetchImpl, null);
    }
    out.forEach((loc, n) => {
      const h = loc.hourly, t0 = h.time[0], idx = n + b;
      const at = (arr, sec) => { const i = (sec - t0) / 3600; return Number.isInteger(i) && i >= 0 ? arr[i] : null; };
      times.forEach((tEnd, k) => {
        let s = 0, p = 0;
        for (let q = 0; q < STEP_H; q++) { s += at(h.snowfall, tEnd - q * 3600) ?? 0; p += at(h.precipitation, tEnd - q * 3600) ?? 0; }
        snow[k][idx] = +s.toFixed(1);
        rain[k][idx] = +Math.max(0, p - s / 10).toFixed(2); // liquid that did not fall as snow (10:1 ratio)
        const m = at(h.pressure_msl, tEnd); mslp[k][idx] = m == null ? null : +m.toFixed(1);
        cloud[k][idx] = Math.round(at(h.cloud_cover, tEnd) ?? 0);
      });
    });
  }
  return {
    region: key, name: r.name, bounds: { lon0: r.lon0, lon1: r.lon1, lat0: r.lat0, lat1: r.lat1 },
    nx: g.nx, ny: g.ny, stepHours: STEP_H, source: "Open-Meteo.com", model: model ? "HRRR + GFS" : "GFS / ECMWF blend", generatedAt: new Date(nowMs).toISOString(),
    frames: times.map((t, k) => ({ t: new Date(t * 1000).toISOString(), snow: snow[k], rain: rain[k], mslp: mslp[k], cloud: cloud[k] })),
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await mkdir("data", { recursive: true });
  for (const key of Object.keys(REGIONS)) {
    try {
      const d = await build(key);
      await writeFile(`data/storm-${key}.json`, JSON.stringify(d));
      console.log(`storm-${key}: ${d.frames.length} frames, ${d.nx}x${d.ny} grid`);
    } catch (e) { console.error(`storm-${key} failed:`, e.message); }
  }
}
