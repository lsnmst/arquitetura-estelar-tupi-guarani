// scripts/recompute-constellation.mjs  —  node scripts/recompute-constellation.mjs
import fs from "fs";
import { constellations } from "../src/constellation.js";
import { dmsToDeg, riseAzimuth, maxAltitude } from "../src/lib/astro.js";

const r1 = (x) => Math.round(x * 10) / 10;
for (const c of constellations) {
    for (const s of c.stars) {
        const dec = dmsToDeg(s.Dec);
        const rise = riseAzimuth(dec);
        s.dec = Math.round(dec * 100) / 100;
        s.azRise = rise === null ? null : r1(rise);
        s.azSet = rise === null ? null : r1(360 - rise);
        s.az = s.azRise;              // azimut di levata
        s.alt = r1(maxAltitude(dec)); // altezza alla culminazione
    }
}
fs.writeFileSync(
    new URL("../src/constellation.js", import.meta.url),
    "export const constellations = " + JSON.stringify(constellations, null, 4) + ";\n",
);
console.log("constellation.js aggiornato");