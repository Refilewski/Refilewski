// Builds every SVG in ../assets. Run: node tools/build-assets.mjs
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const out = join(here, "..", "assets");
mkdirSync(join(out, "cards"), { recursive: true });

const SANS = "'Segoe UI', Inter, -apple-system, 'Helvetica Neue', Arial, sans-serif";
const MONO = "'JetBrains Mono', 'Cascadia Code', Consolas, 'SF Mono', Menlo, monospace";
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const write = (name, svg) => writeFileSync(join(out, name), svg.trim() + "\n");

// Rough text width, enough to size pills and chips.
const textWidth = (s, size, mono = false) =>
  [...s].reduce((w, c) => w + (mono ? 0.6 : /[A-Z0-9]/.test(c) ? 0.66 : /[il.,·' ]/.test(c) ? 0.3 : 0.54), 0) * size;

const pulseDot = (x, y, color) => `
  <circle cx="${x}" cy="${y}" r="5" fill="${color}"/>
  <circle cx="${x}" cy="${y}" r="5" fill="none" stroke="${color}" stroke-width="2">
    <animate attributeName="r" values="5;13" dur="2s" repeatCount="indefinite"/>
    <animate attributeName="stroke-opacity" values="0.9;0" dur="2s" repeatCount="indefinite"/>
  </circle>`;

const pill = (x, y, label, color, { pulse = false } = {}) => {
  const size = 12;
  const pad = pulse ? 30 : 14;
  const w = Math.round(textWidth(label, size, true) * 1.08 + pad + 14);
  return `
  <g>
    <rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="${color}" fill-opacity="0.14" stroke="${color}" stroke-opacity="0.45"/>
    ${pulse ? pulseDot(x + 15, y + 13, color) : ""}
    <text x="${x + pad}" y="${y + 17.5}" fill="${color}" font-family="${MONO}" font-size="${size}" font-weight="700" letter-spacing="1.2">${esc(label)}</text>
  </g>`;
};

const chips = (x, y, items, color) => {
  let cx = x;
  return items
    .map((label) => {
      const w = Math.round(textWidth(label, 13, true) + 26);
      const g = `
    <rect x="${cx}" y="${y}" width="${w}" height="28" rx="8" fill="#FFFFFF" fill-opacity="0.04" stroke="#FFFFFF" stroke-opacity="0.1"/>
    <text x="${cx + w / 2}" y="${y + 18.5}" text-anchor="middle" fill="#C9D3E0" font-family="${MONO}" font-size="13">${esc(label)}</text>`;
      cx += w + 8;
      return g;
    })
    .join("");
};

const cardFrame = (id, w, h, accent, body) => `
<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="${id}-bg" x1="0" y1="0" x2="${w}" y2="${h}" gradientUnits="userSpaceOnUse">
      <stop stop-color="#0E1220"/>
      <stop offset="1" stop-color="#090C15"/>
    </linearGradient>
    <radialGradient id="${id}-glow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(${w - 40} -10) rotate(140) scale(${w * 0.75} ${h * 1.1})">
      <stop stop-color="${accent}" stop-opacity="0.32"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="${id}-edge" x1="0" y1="0" x2="${w}" y2="0" gradientUnits="userSpaceOnUse">
      <stop stop-color="${accent}" stop-opacity="0"/>
      <stop offset="0.5" stop-color="${accent}"/>
      <stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </linearGradient>
    <pattern id="${id}-dots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1" fill="#FFFFFF" fill-opacity="0.05"/>
    </pattern>
    <clipPath id="${id}-clip"><rect width="${w}" height="${h}" rx="22"/></clipPath>
  </defs>
  <g clip-path="url(#${id}-clip)">
    <rect width="${w}" height="${h}" fill="url(#${id}-bg)"/>
    <rect width="${w}" height="${h}" fill="url(#${id}-dots)"/>
    <rect width="${w}" height="${h}" fill="url(#${id}-glow)"/>
    <rect x="0" y="0" width="${w}" height="2" fill="url(#${id}-edge)">
      <animate attributeName="opacity" values="0.5;1;0.5" dur="4s" repeatCount="indefinite"/>
    </rect>
    ${body}
  </g>
  <rect x="0.75" y="0.75" width="${w - 1.5}" height="${h - 1.5}" rx="21.25" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1.5"/>
</svg>`;

// ---------- small project cards ----------
const icons = {
  pickaxe: (c) => `
    <path d="M14 22c9-9 27-10 38-2-8-3-18-2-25 4" stroke="${c}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M30 26L14 50" stroke="#E6EDF3" stroke-width="5" stroke-linecap="round"/>`,
  cells: (c) => `
    <circle cx="26" cy="34" r="15" fill="${c}" fill-opacity="0.85"/>
    <circle cx="44" cy="22" r="8" fill="${c}" fill-opacity="0.55"/>
    <circle cx="46" cy="44" r="4.5" fill="#E6EDF3" fill-opacity="0.8"/>
    <circle cx="14" cy="16" r="3" fill="#E6EDF3" fill-opacity="0.6"/>`,
  code: (c) => `
    <path d="M22 18L10 32L22 46" stroke="${c}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M42 18L54 32L42 46" stroke="${c}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M36 14L28 50" stroke="#E6EDF3" stroke-width="4.5" stroke-linecap="round"/>`,
  gamepad: (c) => `
    <path d="M18 20h28c7 0 11 6 12 14l1 8c1 6-6 9-10 4l-5-6H20l-5 6c-4 5-11 2-10-4l1-8c1-8 5-14 12-14z" fill="${c}" fill-opacity="0.85"/>
    <path d="M19 28v10M14 33h10" stroke="#E6EDF3" stroke-width="3" stroke-linecap="round"/>
    <circle cx="42" cy="30" r="2.6" fill="#E6EDF3"/><circle cx="48" cy="36" r="2.6" fill="#E6EDF3"/>`,
};

const smallCard = ({ file, title, accent, status, pulse, hint, lines, stack, icon }) => {
  const W = 590, H = 300;
  const body = `
    <rect x="36" y="36" width="60" height="60" rx="16" fill="${accent}" fill-opacity="0.12" stroke="${accent}" stroke-opacity="0.35"/>
    <g transform="translate(34 34) scale(1)">${icons[icon](accent)}</g>
    <text x="116" y="62" fill="#F0F6FC" font-family="${SANS}" font-size="27" font-weight="800">${esc(title)}</text>
    ${pill(116, 74, status, accent, { pulse })}
    <text x="${W - 36}" y="58" text-anchor="end" fill="#7D8CA3" font-family="${MONO}" font-size="13">${esc(hint)}</text>
    ${lines.map((l, i) => `<text x="36" y="${148 + i * 28}" fill="#A9B5C6" font-family="${SANS}" font-size="19">${esc(l)}</text>`).join("\n    ")}
    ${chips(36, 236, stack, accent)}`;
  write(`cards/${file}.svg`, cardFrame(file, W, H, accent, body));
};

smallCard({
  file: "rprison",
  title: "RPrison",
  accent: "#F5A524",
  status: "IN DEVELOPMENT",
  pulse: true,
  hint: "private",
  icon: "pickaxe",
  lines: [
    "Prison server core for Paper: mines A–Z, pickaxe",
    "progression, rebirths, gangs, quests and a",
    "three-currency economy. 16 modules, one JAR.",
  ],
  stack: ["Java", "Paper", "Gradle", "SQL"],
});

smallCard({
  file: "agarvoid",
  title: "AgarVoid",
  accent: "#B07CFF",
  status: "IN DEVELOPMENT",
  pulse: true,
  hint: "private",
  icon: "cells",
  lines: [
    "Cell-eating browser game with Self-Feed, Crazy",
    "Big and Splitplay modes, teams, bots and online",
    "rooms on its own real-time game server.",
  ],
  stack: ["Next.js", "TypeScript", "WebSocket"],
});

smallCard({
  file: "wklejka",
  title: "Wklejka",
  accent: "#2DD4BF",
  status: "SHIPPED",
  hint: "wklejka.refil.cc ↗",
  icon: "code",
  lines: [
    "Privacy-first code sharing: unlisted, password-",
    "protected and private pastes, syntax highlighting,",
    "expiring pastes and burn-after-read links.",
  ],
  stack: ["Next.js", "Supabase", "Tailwind", "Shiki"],
});

smallCard({
  file: "azimuth-rpc",
  title: "Azimuth RPC",
  accent: "#7C8CFF",
  status: "FREE DOWNLOAD",
  hint: "GitHub ↗",
  icon: "gamepad",
  lines: [
    "Discord Rich Presence for Forza Horizon 2 on",
    "Azimuth: your car, speed, location and activity.",
    "Runs as a tray app or a native FH2 mod.",
  ],
  stack: ["C#", ".NET", "Discord RPC"],
});

// ---------- featured FH2Mods card ----------
{
  const W = 1200, H = 340, A = "#EA0C80", B = "#F5805C";
  const logo = readFileSync(join(here, "fh2mods-logo.path"), "utf8").trim();
  const stripes = [0, 1, 2, 3, 4]
    .map((i) => `<path d="M${880 + i * 70} ${H + 20}L${1060 + i * 70} -20" stroke="url(#fh-stripe)" stroke-width="${18 - i * 3}" stroke-opacity="${0.5 - i * 0.08}">
      <animate attributeName="stroke-opacity" values="${0.5 - i * 0.08};${0.15};${0.5 - i * 0.08}" dur="${3 + i * 0.6}s" repeatCount="indefinite"/>
    </path>`)
    .join("\n    ");
  const features = ["Mod catalog", "Publishing", "Install guides", "Public API", "Discord bot"];
  let fx = 200;
  const featureChips = features
    .map((f) => {
      const w = Math.round(textWidth(f, 15) + 34);
      const g = `
    <rect x="${fx}" y="196" width="${w}" height="34" rx="17" fill="${A}" fill-opacity="0.1" stroke="${A}" stroke-opacity="0.4"/>
    <text x="${fx + w / 2}" y="218" text-anchor="middle" fill="#F7C6DD" font-family="${SANS}" font-size="15" font-weight="600">${f}</text>`;
      fx += w + 10;
      return g;
    })
    .join("");
  const body = `
    <defs>
      <linearGradient id="fh-logo" gradientUnits="userSpaceOnUse" x1="340" y1="330" x2="520" y2="165"><stop stop-color="${A}"/><stop offset="1" stop-color="${B}"/></linearGradient>
      <linearGradient id="fh-stripe" x1="0" y1="${H}" x2="0" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="${A}" stop-opacity="0"/><stop offset="0.5" stop-color="${A}"/><stop offset="1" stop-color="${B}" stop-opacity="0"/></linearGradient>
      <linearGradient id="fh-title" x1="200" y1="0" x2="520" y2="0" gradientUnits="userSpaceOnUse"><stop stop-color="#FFFFFF"/><stop offset="1" stop-color="#F9B8D4"/></linearGradient>
    </defs>
    ${stripes}
    <rect x="48" y="48" width="124" height="124" rx="30" fill="#1E1119" stroke="${A}" stroke-opacity="0.5"/>
    <svg x="48" y="48" width="124" height="124" viewBox="0 0 630 630"><path fill="url(#fh-logo)" fill-rule="evenodd" d="${logo}"/></svg>
    <text x="200" y="98" fill="url(#fh-title)" font-family="${SANS}" font-size="50" font-weight="800" letter-spacing="1">FH2Mods</text>
    ${pill(472, 70, "LIVE", "#3FDC7E", { pulse: true })}
    <text x="200" y="140" fill="#E6EDF3" font-family="${SANS}" font-size="21" font-weight="600">The community hub for Forza Horizon 2 modding on PC.</text>
    <text x="200" y="171" fill="#9AA7B9" font-family="${SANS}" font-size="17">Find a mod, learn how to install it, play online and publish your own work.</text>
    ${featureChips}
    <text x="200" y="290" fill="#7D8CA3" font-family="${MONO}" font-size="14">Next.js · TypeScript · Supabase · Cloudflare R2 · discord.js</text>
    <text x="${W - 48}" y="72" text-anchor="end" fill="#F7C6DD" font-family="${MONO}" font-size="15" font-weight="700">fh2mods.com ↗</text>`;
  write("cards/fh2mods.svg", cardFrame("fh", W, H, A, body));
}

// ---------- header ----------
{
  const W = 1200, H = 380;
  const roles = ["web apps", "game mods", "game servers", "tools people use"];
  const n = roles.length, dur = n * 2.8;
  const roleLines = roles
    .map((r, i) => {
      const k = (t) => +(t / dur).toFixed(4);
      const s = i * 2.8;
      const times = [0, k(s), k(s + 0.4), k(s + 2.4), k(s + 2.8), 1];
      const op = ["0", "0", "1", "1", "0", "0"];
      const ty = ["14", "14", "0", "0", "-14", "-14"];
      return `
    <g opacity="0">
      <animate attributeName="opacity" values="${op.join(";")}" keyTimes="${times.join(";")}" dur="${dur}s" repeatCount="indefinite"/>
      <animateTransform attributeName="transform" type="translate" values="${ty.map((y) => `0 ${y}`).join(";")}" keyTimes="${times.join(";")}" dur="${dur}s" repeatCount="indefinite"/>
      <text x="600" y="236" text-anchor="middle" font-family="${SANS}" font-size="30" font-weight="600" fill="#C3CEDD">I build <tspan fill="url(#hd-accent)" font-weight="800">${r}</tspan></text>
    </g>`;
    })
    .join("");
  const blob = (cx, cy, r, color, dx, dy, d) => `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${color}" filter="url(#hd-blur)">
      <animateTransform attributeName="transform" type="translate" values="0 0;${dx} ${dy};0 0" dur="${d}s" repeatCount="indefinite"/>
    </circle>`;
  const svg = `
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="hd-bg" x1="0" y1="0" x2="${W}" y2="${H}" gradientUnits="userSpaceOnUse">
      <stop stop-color="#070A12"/><stop offset="0.55" stop-color="#0D0A1C"/><stop offset="1" stop-color="#06131F"/>
    </linearGradient>
    <linearGradient id="hd-accent" x1="380" y1="0" x2="820" y2="0" gradientUnits="userSpaceOnUse">
      <stop stop-color="#EA0C80"/><stop offset="0.5" stop-color="#A371F7"/><stop offset="1" stop-color="#39D0D8"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-220 0;220 0;-220 0" dur="8s" repeatCount="indefinite"/>
    </linearGradient>
    <linearGradient id="hd-name" x1="380" y1="0" x2="820" y2="0" gradientUnits="userSpaceOnUse">
      <stop stop-color="#FFFFFF"/><stop offset="0.45" stop-color="#FFFFFF"/><stop offset="0.5" stop-color="#D9C6FF"/><stop offset="0.55" stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF"/>
      <animateTransform attributeName="gradientTransform" type="translate" values="-600 0;600 0" dur="5s" repeatCount="indefinite"/>
    </linearGradient>
    <filter id="hd-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="70"/></filter>
    <pattern id="hd-grid" width="44" height="44" patternUnits="userSpaceOnUse"><path d="M44 0H0V44" stroke="#FFFFFF" stroke-opacity="0.045"/></pattern>
    <radialGradient id="hd-fade" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(600 190) scale(620 300)">
      <stop stop-color="#FFFFFF"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/>
    </radialGradient>
    <mask id="hd-mask"><rect width="${W}" height="${H}" fill="url(#hd-fade)"/></mask>
    <clipPath id="hd-clip"><rect width="${W}" height="${H}" rx="26"/></clipPath>
  </defs>
  <g clip-path="url(#hd-clip)">
    <rect width="${W}" height="${H}" fill="url(#hd-bg)"/>
    <g opacity="0.55">
      ${blob(220, 90, 170, "#EA0C80", 120, 60, 16)}
      ${blob(980, 300, 190, "#1F6FEB", -140, -50, 19)}
      ${blob(640, 380, 150, "#7C3AED", 90, -80, 22)}
    </g>
    <rect width="${W}" height="${H}" fill="url(#hd-grid)" mask="url(#hd-mask)"/>

    <g font-family="${MONO}" font-size="14">
      <circle cx="44" cy="44" r="6" fill="#FF5F57"/><circle cx="66" cy="44" r="6" fill="#FEBC2E"/><circle cx="88" cy="44" r="6" fill="#28C840"/>
      <text x="112" y="49" fill="#6E7B91">~/refil</text>
      ${pulseDot(W - 168, 44, "#3FDC7E")}
      <text x="${W - 150}" y="49" fill="#8FA0B6">shipping</text>
    </g>

    <text x="600" y="112" text-anchor="middle" fill="#8FA0B6" font-family="${MONO}" font-size="17" letter-spacing="3">HEY, I'M</text>
    <text x="600" y="190" text-anchor="middle" fill="url(#hd-name)" font-family="${SANS}" font-size="78" font-weight="900" letter-spacing="14" dy="0">REFIL</text>
    <g transform="translate(0 28)">${roleLines}
    </g>

    <rect x="470" y="300" width="260" height="1.5" fill="url(#hd-accent)" opacity="0.8"/>
    <text x="600" y="336" text-anchor="middle" fill="#6E7B91" font-family="${MONO}" font-size="15">$ now building <tspan fill="#F7C6DD">fh2mods.com</tspan><tspan fill="#C3CEDD">▍<animate attributeName="fill-opacity" values="1;1;0;0" keyTimes="0;0.5;0.5;1" dur="1.1s" repeatCount="indefinite"/></tspan></text>
  </g>
  <rect x="0.75" y="0.75" width="${W - 1.5}" height="${H - 1.5}" rx="25.25" stroke="#FFFFFF" stroke-opacity="0.09" stroke-width="1.5"/>
</svg>`;
  write("header.svg", svg);
}

// ---------- footer ----------
{
  const W = 1200, H = 150;
  const wave = (amp, y, color, op, d, phase) => {
    const path = (p) => {
      let s = `M0 ${y}`;
      for (let x = 0; x <= W; x += 100) {
        const yy = y + Math.sin((x / W) * Math.PI * 4 + p) * amp;
        s += ` L${x} ${yy.toFixed(1)}`;
      }
      return s + ` L${W} ${H} L0 ${H} Z`;
    };
    return `<path d="${path(phase)}" fill="${color}" fill-opacity="${op}">
      <animate attributeName="d" values="${path(phase)};${path(phase + Math.PI)};${path(phase)}" dur="${d}s" repeatCount="indefinite"/>
    </path>`;
  };
  write(
    "footer.svg",
    `
<svg width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" fill="none" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="ft" x1="0" y1="0" x2="${W}" y2="0" gradientUnits="userSpaceOnUse">
      <stop stop-color="#EA0C80"/><stop offset="0.5" stop-color="#A371F7"/><stop offset="1" stop-color="#39D0D8"/>
    </linearGradient>
  </defs>
  ${wave(14, 80, "url(#ft)", 0.18, 9, 0)}
  ${wave(10, 95, "url(#ft)", 0.28, 7, 1.5)}
  ${wave(8, 112, "url(#ft)", 0.5, 11, 3)}
  <text x="600" y="40" text-anchor="middle" fill="#8B98AC" font-family="${MONO}" font-size="15">thanks for stopping by ✦</text>
</svg>`
  );
}

console.log("assets built");
