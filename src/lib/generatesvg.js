// src/lib/generatesvg.js
import SunCalc from 'suncalc';
import { SITE } from './astro.js';

/**
 * Generate SVG
 */
export function generateConstellationSVG({
    azMin, azMax,             // stellar arc
    date,                     // date
    lat = SITE.lat, lon = SITE.lon, // Colônia de Una
    windAzMin, windAzMax,
    width = 400, height = 400,
}) {
    const r = 150;
    const cx = width / 2;
    const cy = height / 2;

    // mezzogiorno locale ("2026-03-28" da solo = 21:00 del giorno prima a Una)
    const day = new Date(`${date}T12:00:00-03:00`);
    const times = SunCalc.getTimes(day, lat, lon);
    const toNorthAz = (t) => SunCalc.getPosition(t, lat, lon).azimuth * 180 / Math.PI + 180;
    const sunriseAz = toNorthAz(times.sunrise);
    const sunsetAz = toNorthAz(times.sunset);
    const noonAz = toNorthAz(times.solarNoon);

    function polarToSVG(az, radius) {
        const rad = (az % 360) * Math.PI / 180;
        const x = cx + radius * Math.sin(rad);
        const y = cy - radius * Math.cos(rad);
        return [x, y];
    }

    const cw = (a, b) => (((b - a) % 360) + 360) % 360;

    function arcPath(a1, a2, radius) {
        const [x1, y1] = polarToSVG(a1, radius);
        const [x2, y2] = polarToSVG(a2, radius);
        return `M ${x1} ${y1} A ${radius} ${radius} 0 ${cw(a1, a2) > 180 ? 1 : 0} 1 ${x2} ${y2}`;
    }

    // da marzo a settembre a Una il Sole culmina a NORD
    const sunPath = cw(sunriseAz, noonAz) <= cw(sunriseAz, sunsetAz)
        ? arcPath(sunriseAz, sunsetAz, r)
        : arcPath(sunsetAz, sunriseAz, r);

    const labels = [
        { az: 0, text: "N" },
        { az: 90, text: "L" },
        { az: 180, text: "S" },
        { az: 270, text: "O" },
    ];
    const labelRadius = r + 15;

    const labelsSVG = labels.map(l => {
        const [x, y] = polarToSVG(l.az, labelRadius);
        return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" fill="#9ea7e5" font-size="12" font-family="sans-serif">${l.text}</text>`;
    }).join("\n");


    const [sx1, sy1] = polarToSVG(azMin, r);
    const [sx2, sy2] = polarToSVG(azMax, r);

    const [sunx1, suny1] = polarToSVG(sunriseAz, r);
    const [sunx2, suny2] = polarToSVG(sunsetAz, r);

    const [wx1, wy1] = polarToSVG(windAzMin, r + 10);
    const [wx2, wy2] = polarToSVG(windAzMax, r + 10);

    // SVG
    return `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
    <!-- Cerchio orizzonte -->
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#9ea7e5" stroke-width="1"/>

    <!-- Casa al centro -->
    <rect x="${cx - 10}" y="${cy - 25}" width="20" height="50" fill="#9ea7e5"/>

    <!-- Arco stellare -->
    <path d="${arcPath(azMin, azMax, r)}" fill="none" stroke="#aac2d2" stroke-width="4"/>
    
    <!-- Arco solare -->
     <path d="${sunPath}" fill="none" stroke="#dac650" stroke-width="3" stroke-opacity="0.7"/>

    <!-- Arco vento -->
    <path d="${arcPath(windAzMin, windAzMax, r + 10)}" fill="none" stroke="#00aaff" stroke-width="2" stroke-dasharray="5,5" stroke-opacity="0.6"/>

     <!-- Label punti cardinali -->
    ${labelsSVG}

    <defs>
        <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="10" refY="3.5" orient="auto">
            <polygon points="0 0, 10 3.5, 0 7" fill="#00aaff"/>
        </marker>
    </defs>
</svg>`;
}