const canvas = document.querySelector("#loveCanvas");
const ctx = canvas.getContext("2d");

const languageCount = document.querySelector("#languageCount");
const sentenceCount = document.querySelector("#sentenceCount");
const phaseSwitch = document.querySelector("#phaseSwitch");
const phaseName = document.querySelector("#phaseName");
const copyButton = document.querySelector("#copyButton");

const phrases = [
  "I love you", "Je t'aime", "Te amo", "Ich liebe dich", "Ti amo",
  "愛してる", "사랑해", "Я тебя люблю", "أحبك", "मैं तुमसे प्यार करता हूँ",
  "אני אוהב אותך", "Seni seviyorum", "Eu te amo", "Ik hou van jou",
  "Te iubesc", "Jag älskar dig", "Jag älskar dig", "Mahal kita",
  "Te quiero", "Σ' αγαπώ", "حبك", "Miluji tě", "Volim te",
  "Mi amas", "Amo-te", "Ninakupenda", "Ngiyakuthanda", "Nakupenda",
  "Aku mencintaimu", "Saya cintakan awak", "Kocham cię", "Люблю тебе",
  "Aš tave myliu", "Mina armastan sind", "Es tevi mīlu", "Is breá liom tú",
  "Wo ai ni", "Phom rak khun", "Anh yêu em", "Saranghae", "Ek het jou lief",
  "Te dua", "Jeg elsker dig", "Jag elsker dig", "Mwen renmen ou",
  "Mahal kita", "Iniibig kita", "Nakupenda", "Aloha wau ia oe"
];

let width = 0;
let height = 0;
let dpr = 1;
let phase = 0;
let started = performance.now();
let particles = [];

function resize() {
  const rect = canvas.getBoundingClientRect();
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = rect.width;
  height = rect.height;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  buildParticles();
}

function random(seed) {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function buildParticles() {
  particles = [];
  const count = width < 720 ? 650 : 1150;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 18;
    const t = i / count;
    const ring = 0.3 + random(i + 4) * 0.7;
    const petal = Math.sin(angle * 0.5);
    const roseRadius = ring * (Math.sin(5 * angle) * 0.22 + 0.7);
    const heartX = 16 * Math.pow(Math.sin(angle), 3);
    const heartY =
      -(13 * Math.cos(angle) -
        5 * Math.cos(2 * angle) -
        2 * Math.cos(3 * angle) -
        Math.cos(4 * angle));
    const stem = (random(i + 11) - 0.5) * 14;

    particles.push({
      i,
      angle,
      t,
      petal,
      roseRadius,
      heartX,
      heartY,
      stem,
      size: random(i + 31) > 0.94 ? 5 : 1 + random(i + 21) * 2,
      phrase: phrases[i % phrases.length],
      alpha: 0.4 + random(i + 45) * 0.6
    });
  }
}

function draw(time) {
  ctx.clearRect(0, 0, width, height);
  const elapsed = (time - started) / 1000;
  const cycle = (Math.sin(elapsed * 0.28) + 1) / 2;
  const mode = phase === 0 ? cycle : elapsed % 8 < 4 ? 0 : 1;

  const cx = width * 0.5;
  const cy = height * 0.48;
  const scale = Math.min(width * 0.031, height * 0.068);

  ctx.save();
  ctx.globalCompositeOperation = "lighter";

  particles.forEach((p) => {
    let x;
    let y;

    if (p.t < 0.09) {
      x = cx + p.stem * scale * 0.16;
      y = cy + (0.9 + p.t * 4) * height * 0.34;
    } else if (mode < 0.5) {
      const r = p.roseRadius * scale * (2.9 + p.petal * 0.8);
      x = cx + Math.cos(p.angle) * r * (0.98 + p.petal * 0.12);
      y = cy + Math.sin(p.angle) * r * 0.82;
    } else {
      const fill = p.roseRadius;
      x = cx + p.heartX * scale * 0.48 * fill;
      y = cy + p.heartY * scale * 0.48 * fill;
    }

    const driftX = Math.sin(elapsed * 0.35 + p.i * 0.7) * 0.9;
    const driftY = Math.cos(elapsed * 0.29 + p.i * 0.45) * 0.8;
    x += driftX;
    y += driftY;

    const inStem = p.t < 0.09;
    const r = p.size;
    ctx.beginPath();
    ctx.fillStyle = inStem
      ? `rgba(83, 210, 159, ${0.38 + p.alpha * 0.32})`
      : `rgba(${Math.round(232 + p.alpha * 17)}, ${Math.round(82 + p.alpha * 17)}, ${Math.round(137 + p.alpha * 22)}, ${p.alpha})`;
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    if (p.i % 43 === 0) {
      ctx.font = `${width < 720 ? 7 : 9}px monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = inStem
        ? "rgba(109, 226, 184, 0.72)"
        : "rgba(246, 140, 184, 0.42)";
      ctx.fillText(p.phrase, x, y - 3);
    }
  });

  ctx.restore();

  const count = 22058 + Math.floor((elapsed % 15) * 8);
  if (Math.floor(elapsed * 4) % 5 === 0) {
    sentenceCount.textContent = count.toLocaleString();
  }

  requestAnimationFrame(draw);
}

window.addEventListener("resize", resize);
resize();
requestAnimationFrame(draw);

phaseSwitch.addEventListener("click", () => {
  phase = (phase + 1) % 3;
  phaseName.textContent = ["BOUQUET", "HEART", "AUTO"][phase];
  started = performance.now();
});

copyButton.addEventListener("click", async () => {
  const code = '  {"lang": "English", "text": "I love you"},';
  try {
    await navigator.clipboard.writeText(code);
    copyButton.textContent = "copied";
    setTimeout(() => (copyButton.textContent = "copy"), 1200);
  } catch {
    copyButton.textContent = "copy";
  }
});
