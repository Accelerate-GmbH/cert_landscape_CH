// Release check (private issue #357): the municipality boundaries of map-ch.json and the municipality
// directory of the published data (index.json) shall match. Boundaries without a directory entry are
// allowed only for the areas listed below, which belong to no municipality (swisstopo linked data,
// checked 12.12.2026); a directory entry without a boundary is always an error.
// Usage: node tools/check_map.mjs <map-ch.json> <index.json>
import fs from "node:fs";

export const NON_MUNICIPAL = {
  2391: "Staatswald Galm (https://geo.ld.admin.ch/boundaries/municipality/2391)",
  5391: "Comunanza Cadenazzo/Monteceneri (https://geo.ld.admin.ch/boundaries/municipality/5391)",
  5394: "Comunanza Capriasca/Lugano (https://geo.ld.admin.ch/boundaries/municipality/5394)",
};

export function reconcile(map, index) {
  const shapes = new Set(Object.keys(map.municipalities || {}));
  const dir = new Set(index.rows.filter((r) => r[0].startsWith("municipality:")).map((r) => r[0].split(":")[1]));
  const extra = [...shapes].filter((id) => !dir.has(id));
  return {
    unexplained: extra.filter((id) => !(id in NON_MUNICIPAL)),
    nonMunicipal: extra.filter((id) => id in NON_MUNICIPAL),
    missing: [...dir].filter((id) => !shapes.has(id)),
    stale: Object.keys(NON_MUNICIPAL).filter((id) => !shapes.has(id) || dir.has(id)),
  };
}

if (process.argv[1] && process.argv[1].endsWith("check_map.mjs")) {
  const [mapFile, indexFile] = process.argv.slice(2);
  const r = reconcile(JSON.parse(fs.readFileSync(mapFile, "utf8")), JSON.parse(fs.readFileSync(indexFile, "utf8")));
  const bad = [];
  if (r.unexplained.length) bad.push(`boundaries without a municipality in the directory: ${r.unexplained.join(", ")}`);
  if (r.missing.length) bad.push(`municipalities without a boundary: ${r.missing.join(", ")}`);
  if (r.stale.length) bad.push(`non-municipal list out of date: ${r.stale.join(", ")}`);
  console.log(`map: ${r.nonMunicipal.length} non-municipal areas (${r.nonMunicipal.join(", ")}); ${bad.length ? bad.join("; ") : "boundaries and directory match"}`);
  process.exit(bad.length ? 1 : 0);
}
