// src/lib/astro.js
export const SITE = { lat: -15.263, lon: -39.145, utcOffset: -3 };

const D2R = Math.PI / 180;
const R2D = 180 / Math.PI;

export function hmsToHours(s) {
    const [h, m, x = 0] = s.trim().split(":").map(Number);
    return h + m / 60 + x / 3600;
}

export function dmsToDeg(s) {
    const t = s.trim().replace("−", "-");
    const sign = t.startsWith("-") ? -1 : 1;
    const [d, m, x = 0] = t.replace(/^[+-]/, "").split(":").map(Number);
    return sign * (d + m / 60 + x / 3600);
}

export function siteTime(y, month, d, h = 0, min = 0, site = SITE) {
    return new Date(Date.UTC(y, month - 1, d, h - site.utcOffset, min));
}

export function parseDMY(str, h = 21, site = SITE) {
    const [d, m, y] = str.split("/").map(Number);
    return siteTime(y, m, d, h, 0, site);
}

export function formatSiteTime(date, site = SITE) {
    const t = new Date(date.getTime() + site.utcOffset * 3600000);
    return `${String(t.getUTCHours()).padStart(2, "0")}:${String(t.getUTCMinutes()).padStart(2, "0")}`;
}

export function gmstDeg(date) {
    const d = date.getTime() / 86400000 + 2440587.5 - 2451545.0;
    return (((280.46061837 + 360.98564736629 * d) % 360) + 360) % 360;
}

export function raDecToAltAz(raHours, decDeg, date, site = SITE) {
    const ha = (gmstDeg(date) + site.lon - raHours * 15) * D2R;
    const dec = decDeg * D2R;
    const lat = site.lat * D2R;
    const alt = Math.asin(
        Math.sin(dec) * Math.sin(lat) + Math.cos(dec) * Math.cos(lat) * Math.cos(ha),
    );
    const az = Math.atan2(
        -Math.sin(ha),
        Math.tan(dec) * Math.cos(lat) - Math.sin(lat) * Math.cos(ha),
    );
    return { alt: alt * R2D, az: ((az * R2D) % 360 + 360) % 360 };
}

export function altAzToXYZ(altDeg, azDeg, r) {
    const alt = altDeg * D2R;
    const az = azDeg * D2R;
    return {
        x: r * Math.cos(alt) * Math.sin(az),
        y: r * Math.sin(alt),
        z: -r * Math.cos(alt) * Math.cos(az),
    };
}

export function sunRaDec(date) {
    const n = date.getTime() / 86400000 + 2440587.5 - 2451545.0;
    const L = 280.46 + 0.9856474 * n;
    const g = (357.528 + 0.9856003 * n) * D2R;
    const lam = (L + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * D2R;
    const eps = (23.439 - 0.0000004 * n) * D2R;
    const ra = Math.atan2(Math.cos(eps) * Math.sin(lam), Math.cos(lam)) * R2D;
    const dec = Math.asin(Math.sin(eps) * Math.sin(lam)) * R2D;
    return { raHours: (((ra % 360) + 360) % 360) / 15, dec };
}

export function sunAltAz(date, site = SITE) {
    const { raHours, dec } = sunRaDec(date);
    return raDecToAltAz(raHours, dec, date, site);
}

export function riseAzimuth(decDeg, h0 = -0.5667, latDeg = SITE.lat) {
    const c =
        (Math.sin(decDeg * D2R) - Math.sin(latDeg * D2R) * Math.sin(h0 * D2R)) /
        (Math.cos(latDeg * D2R) * Math.cos(h0 * D2R));
    return Math.abs(c) <= 1 ? Math.acos(c) * R2D : null;
}

export function maxAltitude(decDeg, latDeg = SITE.lat) {
    return 90 - Math.abs(latDeg - decDeg);
}