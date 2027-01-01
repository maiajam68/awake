// Writes ios/Shared/Content/ripples.json from the web app's js/ripples.js, so both apps share one source.
// Run from anywhere after changing a Ripple, its timings or its art:  node ios/Tools/export-content.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const src = readFileSync(join(root, "js/ripples.js"), "utf8");
const grab = (from, to) => {
  const a = src.indexOf(from);
  const b = src.indexOf(to, a);
  if (a < 0 || b < 0) throw new Error(`Could not find ${from} in js/ripples.js`);
  return src.slice(a, b);
};
const code =
  grab("const SECS=", "const isRip=") +
  grab("const ART={", "let artKey=") +
  "return {SECS,RIP,TIM,ART};";
const { SECS, RIP, TIM, ART } = new Function(code)();

const file = (p) => p.replace(/^img\//, "");
// The web app places text with CSS lengths ("9vh", "90px"); iOS wants the same thing as a share of the height.
const share = (v) => (/(\d+)vh/.test(v) ? RegExp.$1 / 100 : parseFloat(v) / 900);
const art = (a, id) => ({
  image: file(a.img),
  thumb: file(a.thumb || (id === "spring" ? "img/rip/r1-t.jpg" : id === "autumn" ? "img/rip/r1a-t.jpg" : `img/rip/${id}-t.jpg`)),
  focus: a.focus,
  text: a.tx,
  glow: a.glow || null,
  lantern: a.lant ? { image: file(a.lant), box: a.box, pivot: a.piv } : null,
  steam: !!a.steam,
});

const out = {
  sections: Object.entries(SECS).map(([id, title]) => ({ id, title })),
  ripples: RIP.map((r) => {
    const t = TIM[r.id]?.bella;
    if (!t || t.t.length !== r.lines.length) throw new Error(`${r.id}: timings do not match its lines`);
    return {
      id: r.id, number: r.n, title: r.title, theme: r.theme, section: r.sec, lines: r.lines, memo: r.memo,
      timings: t.t, duration: t.d,
      art: art(ART[r.id === "r1" ? "spring" : r.id], r.id === "r1" ? "spring" : r.id),
      autumnArt: r.id === "r1" ? art(ART.autumn, "autumn") : null,
    };
  }),
};
writeFileSync(join(root, "ios/Shared/Content/ripples.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`${out.ripples.length} Ripples written`);
