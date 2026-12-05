// Downloads the last ~8 hours of GOES-West satellite imagery over the Pacific (NASA GIBS) into data/sat/.
// Run by .github/workflows/snow-daily.yml. Node 20+, no dependencies. Frames that fail are skipped.
import { writeFile, mkdir } from "node:fs/promises";

const WMS = "https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi";
const BOUNDS = { lon0: -150, lon1: -100, lat0: 25, lat1: 55 }; // same as the "Pacific & West" storm map
const LAYERS = ["GOES-West_ABI_GeoColor", "GOES-West_ABI_Band13_Clean_Infrared"];
const FRAMES = 17, STEP_MIN = 30, LATENCY_MIN = 40;

const url = (layer, iso) => `${WMS}?` + new URLSearchParams({
  SERVICE: "WMS", REQUEST: "GetMap", VERSION: "1.3.0", LAYERS: layer, STYLES: "", CRS: "EPSG:4326",
  BBOX: `${BOUNDS.lat0},${BOUNDS.lon0},${BOUNDS.lat1},${BOUNDS.lon1}`, // 1.3.0 + EPSG:4326 = lat,lon order
  WIDTH: "800", HEIGHT: "480", FORMAT: "image/jpeg", TIME: iso,
});

async function frame(layer, iso) {
  const r = await fetch(url(layer, iso), { headers: { "User-Agent": "snow-brief/1.0" } });
  const type = r.headers.get("content-type") || "";
  if (!r.ok || !type.startsWith("image/")) throw new Error(r.status + " " + type);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 8000) throw new Error("blank (" + buf.length + " bytes)"); // empty tiles compress tiny
  return buf;
}

await mkdir("data/sat", { recursive: true });
const end = Math.floor((Date.now() - LATENCY_MIN * 60e3) / 6e5) * 6e5; // newest imagery that should exist
for (const layer of LAYERS) {
  const frames = [];
  for (let k = FRAMES - 1; k >= 0; k--) {
    const iso = new Date(end - k * STEP_MIN * 60e3).toISOString().replace(/\.\d+Z$/, "Z");
    try {
      const buf = await frame(layer, iso), name = `data/sat/f${String(frames.length).padStart(2, "0")}.jpg`;
      await writeFile(name, buf); frames.push({ t: iso, src: name });
    } catch (e) { console.error("sat frame skipped:", layer, iso, e.message); }
  }
  console.log(`sat ${layer}: ${frames.length}/${FRAMES} frames`);
  if (frames.length >= 4) {
    await writeFile("data/sat.json", JSON.stringify({ layer, bounds: BOUNDS, source: "NASA GIBS · NOAA GOES-West", frames }));
    break;
  }
}
