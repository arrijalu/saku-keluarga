// Grafik SVG sebaris, dibangun dari potongan-potongan kecil: donat, cincin
// kemajuan, dan batang amplop. Tidak ada pustaka luar, tidak ada gambar.

import { ribu } from "./money.js";

const NS = "http://www.w3.org/2000/svg";

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function arcPath(cx, cy, rOuter, rInner, startDeg, endDeg) {
  const sweep = endDeg - startDeg;
  const large = sweep > 180 ? 1 : 0;
  const a = polar(cx, cy, rOuter, startDeg);
  const b = polar(cx, cy, rOuter, endDeg);
  const c = polar(cx, cy, rInner, endDeg);
  const d = polar(cx, cy, rInner, startDeg);
  const f = (n) => Math.round(n * 100) / 100;
  return [
    `M${f(a.x)} ${f(a.y)}`,
    `A${rOuter} ${rOuter} 0 ${large} 1 ${f(b.x)} ${f(b.y)}`,
    `L${f(c.x)} ${f(c.y)}`,
    `A${rInner} ${rInner} 0 ${large} 0 ${f(d.x)} ${f(d.y)}`,
    "Z",
  ].join(" ");
}

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Donat pengeluaran per kategori.
 * @param {{name:string,color:string,total:number}[]} slices
 * @param {{size?:number, centerValue?:string, centerLabel?:string}} opts
 */
export function donutSvg(slices, opts = {}) {
  const size = opts.size ?? 188;
  const cx = size / 2;
  const cy = size / 2;
  const rOuter = size / 2 - 4;
  const rInner = rOuter * 0.63;
  const total = slices.reduce((s, x) => s + x.total, 0);
  const parts = [];

  parts.push(
    `<svg class="donut" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(
      opts.ariaLabel || "Pengeluaran per kategori",
    )}">`,
  );
  parts.push(
    `<circle cx="${cx}" cy="${cy}" r="${(rOuter + rInner) / 2}" fill="none" stroke="#eef2f4" stroke-width="${rOuter - rInner}"/>`,
  );

  if (total <= 0) {
    parts.push(
      `<text class="donut-center-label" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="middle">belum ada data</text>`,
    );
    parts.push("</svg>");
    return parts.join("");
  }

  const gap = slices.length > 1 ? 1.4 : 0;
  let angle = 0;
  for (const slice of slices) {
    const sweep = (slice.total / total) * 360;
    const start = angle + gap / 2;
    const end = angle + sweep - gap / 2;
    if (end > start) {
      parts.push(
        `<path d="${arcPath(cx, cy, rOuter, rInner, start, end)}" fill="${slice.color}"><title>${esc(
          slice.name,
        )}: ${esc(ribu(slice.total))}</title></path>`,
      );
    }
    angle += sweep;
  }

  const centerValue = opts.centerValue ?? ribu(total);
  const centerLabel = opts.centerLabel ?? "total";
  parts.push(
    `<text class="donut-center-value" x="${cx}" y="${cy - 4}" text-anchor="middle" dominant-baseline="middle">${esc(centerValue)}</text>`,
    `<text class="donut-center-label" x="${cx}" y="${cy + 12}" text-anchor="middle" dominant-baseline="middle">${esc(centerLabel)}</text>`,
  );
  parts.push("</svg>");
  return parts.join("");
}

/**
 * Cincin kemajuan 0..1 untuk satu target tabungan.
 */
export function ringSvg(progress, label, opts = {}) {
  const size = opts.size ?? 84;
  const stroke = opts.stroke ?? 8;
  const cx = size / 2;
  const cy = size / 2;
  const r = (size - stroke) / 2 - 1;
  const circumference = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(1, progress || 0));
  const offset = circumference * (1 - p);

  return [
    `<svg class="ring" viewBox="0 0 ${size} ${size}" role="img" aria-label="${esc(
      opts.ariaLabel || `Kemajuan ${Math.round(p * 100)} persen`,
    )}">`,
    `<circle class="ring-track" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke-width="${stroke}"/>`,
    `<circle class="ring-fill" cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke-width="${stroke}" stroke-linecap="round" stroke-dasharray="${circumference.toFixed(
      2,
    )}" stroke-dashoffset="${offset.toFixed(2)}" transform="rotate(-90 ${cx} ${cy})"/>`,
    `<text class="ring-label" x="${cx}" y="${cy}" text-anchor="middle" dominant-baseline="central">${esc(label)}</text>`,
    "</svg>",
  ].join("");
}

/**
 * Batang amplop horizontal (50-30-20) dengan penanda batas.
 */
export function envelopeBar(ratio, colorClass) {
  const p = Math.max(0, Math.min(1, ratio || 0));
  return `<div class="env-track"><div class="env-fill ${colorClass}" style="width:${(p * 100).toFixed(
    2,
  )}%"></div></div>`;
}

/** Batang tipis untuk daftar kategori. */
export function barWidth(value, max) {
  if (!max) return 0;
  return Math.max(1.5, Math.min(100, (value / max) * 100));
}
