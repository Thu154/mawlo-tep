// Makes a picture of the planned dashboard with sample numbers. The website does not use this file.
// Run: npm run build, then: node design/dashboard-mock.js <output folder>
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const root = path.join(__dirname, ".."), out = process.argv[2];
const svg = (n) => fs.readFileSync(`${root}/public/brand/${n}.svg`, "utf8");
const uri = (s) => "data:image/svg+xml;base64," + Buffer.from(s).toString("base64");
const media = `${root}/.next/static/media/`;
const fonts = fs.readdirSync(`${root}/.next/static`, { recursive: true }).filter((f) => f.endsWith(".css"))
  .flatMap((f) => fs.readFileSync(`${root}/.next/static/${f}`, "utf8").match(/@font-face\{[^}]*(Fredoka|Noto Sans);[^}]*\}/g) ?? [])
  .map((r) => r.replace(/url\([^)]*\/([^/)]+\.woff2)\)/g, (_, f) => `url(data:font/woff2;base64,${fs.readFileSync(media + f).toString("base64")})`)).join("");

const fish = (x = 0, y = 0, r = 0, s = 1, c = "#7cc4d8") => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
<path d="M20 0Q34 -15 41 -13Q36 0 41 13Q34 15 20 0Z" fill="${c}" stroke="#3b2a2a" stroke-width="3" stroke-linejoin="round"/>
<path d="M-32 0C-26 -20 6 -24 26 0C6 24 -26 20 -32 0Z" fill="${c}" stroke="#3b2a2a" stroke-width="3" stroke-linejoin="round"/>
<path d="M4 -7q6 7 0 14M12 -5q4 5 0 10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
<circle cx="-15" cy="-4" r="4.6" fill="#3b2a2a"/><circle cx="-16.5" cy="-5.8" r="1.7" fill="#fff"/><ellipse cx="-10" cy="5" rx="4.5" ry="2.8" fill="#ff7f8e" opacity=".7"/></g>`;
const FISH = `<svg viewBox="-36 -24 82 48" class="fish">${fish()}</svg>`;
const spots = [[-52,2,-14],[0,4,8],[50,2,170],[-30,-20,12],[24,-20,-10],[-4,-40,6],[-62,-16,-40],[60,-18,215],[-32,-44,-20],[30,-44,18]];
const bowl = (n) => `<svg viewBox="-112 -76 224 150" class="bowl"><ellipse cy="64" rx="86" ry="8" fill="#3b2a2a" opacity=".1"/>
<ellipse cy="2" rx="94" ry="17" fill="#b8485a" stroke="#3b2a2a" stroke-width="3.5"/>
${spots.slice(0, n).map(([x, y, r], i) => fish(x, y, r, .86, ["#7cc4d8", "#f7b267", "#9ad0b4"][i % 3])).reverse().join("")}
<path d="M-94 2C-60 24 60 24 94 2L76 56Q74 64 64 64H-64Q-74 64 -76 56Z" fill="#ff7f8e" stroke="#3b2a2a" stroke-width="3.5" stroke-linejoin="round"/>
<g fill="#fff"><ellipse cy="46" rx="11" ry="8.5"/><circle cx="-14" cy="35" r="4.6"/><circle cx="-5" cy="29.5" r="4.6"/><circle cx="5" cy="29.5" r="4.6"/><circle cx="14" cy="35" r="4.6"/></g></svg>`;
const paw = (on) => `<svg viewBox="0 0 24 24"><g fill="${on ? "#ee9846" : "#e9dfd3"}"><ellipse cx="12" cy="16" rx="6" ry="5"/><circle cx="4.6" cy="10.5" r="2.5"/><circle cx="9.4" cy="6" r="2.5"/><circle cx="14.6" cy="6" r="2.5"/><circle cx="19.4" cy="10.5" r="2.5"/></g></svg>`;
const ink = `stroke="#3b2a2a" stroke-linecap="round" stroke-linejoin="round"`;
const level = (buddy, kind) => {
  const head = `<image href="${uri(svg(buddy + "-head"))}" x="-120" y="-102" width="240" height="190"/>`;
  const extra = {
    box: `<path d="M-108 34H108L98 104H-98Z" fill="#d9a066" ${ink} stroke-width="6"/><path d="M-108 34L-136 58L-98 66M108 34L136 58L98 66" fill="#e8b57c" ${ink} stroke-width="6"/><path d="M-16 34H16V58H-16Z" fill="#f3d9b1"/>`,
    kitten: `<circle cx="43" cy="22" r="33" fill="#dff3fb" opacity=".35"/><circle cx="43" cy="22" r="33" fill="none" ${ink} stroke-width="8"/><path d="M67 47L98 80" ${ink} stroke-width="15"/>`,
    clever: `<g fill="none" ${ink} stroke-width="7"><circle cx="-43" cy="22" r="32"/><circle cx="43" cy="22" r="32"/><path d="M-11 18Q0 10 11 18"/></g>`,
    purrfect: `<path d="M-46 -66L-54 -118L-24 -94L0 -128L24 -94L54 -118L46 -66Q0 -78 -46 -66Z" fill="#ffd166" ${ink} stroke-width="6"/><circle cy="-88" r="8" fill="#ff7f8e"/>`,
  }[kind];
  return `<svg viewBox="-140 -132 280 242" class="level">${head}${extra}</svg>`;
};
const L = { box: "Still in the box", kitten: "Curious kitten", clever: "Clever cat", purrfect: "Purr-fect" };
const patterns = [["Prepositions", "kitten", "45% correct · last 20"], ["Word forms", "kitten", "65% correct · last 20"], ["Gerunds and infinitives", "clever", "75% correct · last 20"],
  ["Verb tenses", "clever", "85% correct · last 20"], ["Active and passive voice", "purrfect", "90% correct · last 10"], ["Articles and quantity words", "box", "6 of 10 answers to open the box"]];
const next = [["Prepositions", "45% correct in your last 20 questions"], ["Word forms", "65% correct in your last 20 questions"], ["Pronouns", "You haven't tried this yet"]];
const days = [..."010110011010111001101001011111"];
const page = (buddy) => {
  const milo = buddy === "milo", name = milo ? "Milo" : "Max";
  return `<!doctype html><style>${fonts}
*{box-sizing:border-box;margin:0}body{font:16px/1.5 "Noto Sans";color:#3b2a2a;background:linear-gradient(#dcefe6,#fdf4e8 75%)}
h1,h2,b,.c{font-family:Fredoka;font-weight:600}main{max-width:1024px;margin:auto;padding:12px 16px 32px}small,.s{color:#6d5a56;font-size:14px}
.sample{display:block;width:max-content;margin:0 auto 10px;background:#3b2a2a;color:#fff;border-radius:99px;padding:3px 14px;font-size:13px}
.card{background:#fff;border-radius:32px;padding:24px;box-shadow:0 12px 40px -12px rgb(59 42 42/.2)}
.top{display:grid;grid-template-columns:200px 1fr 260px;gap:20px;align-items:center}.top img{width:100%}.bowl{width:100%;display:block}
.say{background:#fdf4e8;border-radius:22px;padding:12px 18px;margin-top:10px}.big{font:600 46px/1 Fredoka;display:flex;align-items:center;gap:12px}.fish{width:62px;height:37px}
.row{display:grid;gap:16px;margin-top:16px}.two{grid-template-columns:1fr 1fr}.six{grid-template-columns:repeat(3,1fr);margin-top:14px}h2{font-size:22px}
.paws{display:grid;grid-template-columns:repeat(10,1fr);gap:5px;margin-top:12px}.paws svg{width:100%;max-width:34px}
.stats{display:flex;gap:28px;margin-top:14px;flex-wrap:wrap}.stats b{display:block;font-size:24px;line-height:1.2}
.p{background:rgb(255 255 255/.85);border-radius:26px;padding:12px 16px;display:flex;gap:12px;align-items:center}.level{width:92px;flex:none}.p b{display:block;line-height:1.25;font-size:17px}
.tag{display:inline-block;background:#dcefe6;border-radius:99px;padding:1px 10px;font-size:14px;margin:4px 0 2px}
.n{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:10px 0;border-top:1px solid #eadfd4}.n b{display:block}.btn{background:#237566;color:#fff;border-radius:14px;padding:9px 18px;font:600 16px Fredoka}
.foot{text-align:center;margin-top:18px}
@media(max-width:700px){.top{grid-template-columns:112px 1fr;gap:10px}.top .b{grid-column:1/-1;max-width:230px;margin:auto}.two{grid-template-columns:1fr}.six{grid-template-columns:1fr;gap:10px}.card{padding:18px;border-radius:26px}.big{font-size:38px}.fish{width:48px;height:29px}h1{font-size:24px}}
</style><main><span class="sample">Design picture · sample numbers</span>
<section class="card top"><img src="${uri(svg(buddy))}"><div><h1>${name}'s fish</h1><div class="big">${FISH}163</div>
<p class="say"><b>${name}</b> ${milo ? "FISH! Eight answers today! Two more and my bowl is full!" : "Eight answers today. Two more and the bowl is full. No rush."}</p></div>
<div class="b">${bowl(8)}<p class="s" style="text-align:center">Today: 8 of 10 answers</p></div></section>
<div class="row two"><section class="card"><h2>5 days in a row</h2><div class="paws">${days.map((d) => paw(d === "1")).join("")}</div><small>Last 30 days. One paw for each day you practised.</small></section>
<section class="card"><h2>Practise next</h2><div style="margin-top:8px">${next.map(([a, b]) => `<div class="n"><span><b>${a}</b><small>${b}</small></span><span class="btn">Start</span></div>`).join("")}</div></section></div>
<section style="margin-top:26px"><h2>Your cat levels</h2><div class="row six">${patterns.map(([a, k, t]) => `<div class="p">${level(buddy, k)}<div><b>${a}</b><span class="tag">${L[k]}</span><br><small>${t}</small></div></div>`).join("")}</div></section>
<section class="card row" style="margin-top:18px"><h2>The real numbers</h2><div class="stats" style="margin:0"><span><b>96</b><small>questions answered</small></span><span><b>70%</b><small>correct</small></span><span><b>48 s</b><small>usual time (exam pace: 60 s)</small></span></div></section>
<p class="foot s">Fish show your effort. They are not a CU-TEP score.</p></main>`;
};
(async () => {
  const b = await chromium.launch();
  await Promise.all([["milo", 1100, "dash-desktop"], ["max", 375, "dash-phone"]].map(async ([buddy, width, file]) => {
    const p = await b.newPage({ viewport: { width, height: 800 }, deviceScaleFactor: 2 });
    await p.setContent(page(buddy)); await p.evaluate(() => document.fonts.ready);
    console.log(file, "overflow", await p.evaluate(() => document.documentElement.scrollWidth - innerWidth));
    await p.screenshot({ path: `${out}/${file}.png`, fullPage: true });
  }));
  await b.close();
})();
