const fs = require("fs");
const path = require("path");
const sharp = require("sharp");
const GIFEncoder = require("gif-encoder-2");

const width = 560;
const height = 700;
const output = path.join(__dirname, "..", "src", "assets", "ai-posting.gif");

function frame(step) {
  const fields = [0, 1, 2].map((index) => {
    const y = 398 + index * 58;
    const active = step >= index + 1;
    return `<rect x="92" y="${y}" width="376" height="38" rx="19" fill="${active ? "#EAF9F2" : "#F4F7F8"}"/><rect x="112" y="${y + 13}" width="${active ? 210 + index * 32 : 112}" height="12" rx="6" fill="${active ? "#00B875" : "#D9E3E6"}"/><circle cx="440" cy="${y + 19}" r="12" fill="${active ? "#00B875" : "#D9E3E6"}"/>${active ? `<path d="M434 ${y + 19}l5 5 9-11" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>` : ""}`;
  }).join("");
  const progress = Math.min(step / 3, 1) * 376;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#EAF9F2"/><stop offset="1" stop-color="#F7FAF8"/></linearGradient><filter id="shadow"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-opacity=".13"/></filter></defs><rect width="560" height="700" fill="url(#bg)"/><rect x="42" y="28" width="476" height="644" rx="42" fill="white" filter="url(#shadow)"/><circle cx="92" cy="88" r="22" fill="#EAF9F2"/><path d="M82 88l7 7 13-16" fill="none" stroke="#00B875" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><rect x="128" y="78" width="160" height="20" rx="10" fill="#062A44" opacity=".86"/><rect x="92" y="132" width="376" height="218" rx="26" fill="#DCECE6"/><circle cx="280" cy="241" r="58" fill="#B8DED1"/><rect x="245" y="190" width="70" height="100" rx="16" fill="#687C78"/><circle cx="280" cy="220" r="14" fill="#EAF9F2"/><rect x="92" y="370" width="150" height="14" rx="7" fill="#062A44" opacity=".15"/>${fields}<rect x="92" y="592" width="376" height="14" rx="7" fill="#E4EEEA"/><rect x="92" y="592" width="${progress}" height="14" rx="7" fill="#00B875"/><circle cx="450" cy="626" r="22" fill="#00B875"/><path d="M440 626h20M450 616v20" stroke="white" stroke-width="3" stroke-linecap="round"/></svg>`;
}

(async () => {
  const encoder = new GIFEncoder(width, height, "neuquant", false);
  encoder.start();
  encoder.setRepeat(0);
  encoder.setDelay(520);
  encoder.setQuality(8);
  for (const step of [0, 1, 2, 3, 2, 1]) {
    const { data } = await sharp(Buffer.from(frame(step))).png().raw().toBuffer({ resolveWithObject: true });
    encoder.addFrame(data);
  }
  encoder.finish();
  fs.writeFileSync(output, encoder.out.getData());
})();
