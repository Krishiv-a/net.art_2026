const COLS = 32;
const ROWS = 20;
const MAX = 4;
const HIDDEN = "RAINWASHERE";

const body = document.body;
const plaque = document.getElementById("plaque");
const patina = document.getElementById("patina");
const lichens = document.getElementById("lichens");
const yearEl = document.getElementById("year");
const compoundEl = document.getElementById("compound");
const logEl = document.getElementById("log");
const rain = document.getElementById("rain");

const labelText = {
  accession: document.getElementById("accession"),
  title: document.getElementById("title"),
  meta: document.getElementById("meta"),
  blurb: document.getElementById("blurb"),
  warning: document.getElementById("warning")
};

const original = {};
Object.keys(labelText).forEach(function (key) {
  original[key] = labelText[key].innerHTML;
});

const events = [
  { at: 0.03, text: "surface dulled. a red film of cuprite, Cu₂O." },
  { at: 0.16, text: "darkening to tenorite, CuO. visitors complain." },
  { at: 0.3, text: "Wren Square demolished. plaque bolted to an outside wall.", outdoors: true },
  { at: 0.45, text: "first green. sulfur in the rain is eating the oxide." },
  { at: 0.6, text: "the name is hard to read. nobody asks who Wren was." },
  { at: 0.75, text: "brochantite, Cu₄SO₄(OH)₆. the green now protects the metal under it." },
  { at: 0.88, text: "lichen colonies established on the lettering." }
];

const cells = [];
const letters = [];
let fired = 0;
let started = false;
let finished = false;
let total = 0;

for (let i = 0; i < COLS * ROWS; i++) {
  const cell = document.createElement("div");
  cell.className = "cell";
  cell.dataset.stage = 0;
  cell.dataset.index = i;
  cell.style.setProperty("--j", (Math.random() * 2 - 1).toFixed(2));
  cell.style.setProperty("--k", (Math.random() * 2 - 1).toFixed(2));
  patina.appendChild(cell);
  cells.push(cell);
}

document.querySelectorAll(".line").forEach(function (line) {
  const text = line.textContent;
  line.textContent = "";
  for (const ch of text) {
    const span = document.createElement("span");
    span.className = "ch";
    span.textContent = ch;
    span.dataset.fade = (0.12 + Math.random() * 0.7).toFixed(3);
    line.appendChild(span);
    letters.push(span);
  }
});

let h = 0;
letters.forEach(function (span) {
  if (h < HIDDEN.length && span.textContent === HIDDEN[h]) {
    span.dataset.keep = "yes";
    h++;
  }
});

for (let i = 0; i < 90; i++) {
  const drop = document.createElement("span");
  drop.className = "drop";
  drop.style.left = Math.random() * 115 + "vw";
  drop.style.animationDuration = (0.5 + Math.random() * 0.6).toFixed(2) + "s";
  drop.style.animationDelay = (-Math.random() * 2).toFixed(2) + "s";
  rain.appendChild(drop);
}

function stageOf(cell) {
  return Number(cell.dataset.stage);
}

function bump(cell) {
  const stage = stageOf(cell);
  if (stage >= MAX) {
    return;
  }
  cell.dataset.stage = stage + 1;
  total++;
}

function neighbors(index) {
  const x = index % COLS;
  const y = Math.floor(index / COLS);
  const list = [];
  if (x > 0) list.push(index - 1);
  if (x < COLS - 1) list.push(index + 1);
  if (y > 0) list.push(index - COLS);
  if (y < ROWS - 1) list.push(index + COLS);
  return list;
}

function touch(cell) {
  if (finished) {
    return;
  }
  started = true;
  if (Math.random() < 0.45) {
    bump(cell);
  }
  neighbors(Number(cell.dataset.index)).forEach(function (n) {
    if (Math.random() < 0.1) {
      bump(cells[n]);
    }
  });
  update();
}

patina.addEventListener("mouseover", function (event) {
  if (event.target.classList.contains("cell")) {
    touch(event.target);
  }
});

plaque.addEventListener("touchmove", function (event) {
  const t = event.touches[0];
  const target = document.elementFromPoint(t.clientX, t.clientY);
  if (target && target.classList.contains("cell")) {
    touch(target);
  }
  event.preventDefault();
}, { passive: false });

function weather() {
  if (!started || finished) {
    return;
  }
  for (let i = 0; i < 8; i++) {
    const cell = cells[Math.floor(Math.random() * cells.length)];
    const stage = stageOf(cell);
    if (stage > 0) {
      const options = neighbors(Number(cell.dataset.index));
      const next = cells[options[Math.floor(Math.random() * options.length)]];
      if (stageOf(next) < stage) {
        bump(next);
      } else if (Math.random() < 0.25) {
        bump(cell);
      }
    }
  }
  update();
}

setInterval(weather, 140);

function update() {
  const age = total / (cells.length * MAX);
  const year = 1926 + Math.round(age * 100);
  body.style.setProperty("--age", age.toFixed(3));
  yearEl.textContent = year;

  const average = age * MAX;
  if (average < 0.4) {
    compoundEl.textContent = "bare copper · Cu";
  } else if (average < 1.4) {
    compoundEl.textContent = "cuprite · Cu₂O";
  } else if (average < 2.4) {
    compoundEl.textContent = "tenorite · CuO";
  } else {
    compoundEl.textContent = "brochantite · Cu₄SO₄(OH)₆";
  }

  letters.forEach(function (span) {
    if (span.dataset.keep !== "yes" && age > Number(span.dataset.fade)) {
      span.classList.add("gone");
    }
  });

  while (fired < events.length && age >= events[fired].at) {
    const entry = document.createElement("li");
    entry.textContent = year + " — " + events[fired].text;
    logEl.appendChild(entry);
    if (events[fired].outdoors) {
      body.classList.add("outdoors");
    }
    fired++;
  }

  if (age >= 0.94 && !finished) {
    becomeMineral();
  }
}

function blob() {
  const r = function () {
    return 30 + Math.floor(Math.random() * 40) + "%";
  };
  return r() + " " + r() + " " + r() + " " + r() + " / " + r() + " " + r() + " " + r() + " " + r();
}

function becomeMineral() {
  finished = true;
  cells.forEach(function (cell) {
    cell.dataset.stage = Math.random() < 0.12 ? 3 : MAX;
  });
  total = cells.length * MAX;
  body.style.setProperty("--age", 1);
  yearEl.textContent = "2026";
  compoundEl.textContent = "brochantite · Cu₄SO₄(OH)₆";

  letters.forEach(function (span) {
    if (span.dataset.keep === "yes") {
      span.classList.add("kept");
    } else {
      span.classList.add("gone");
    }
  });

  for (let i = 0; i < 18; i++) {
    const colony = 2 + Math.floor(Math.random() * 4);
    const cx = Math.random() * 92;
    const cy = Math.random() * 88;
    for (let k = 0; k < colony; k++) {
      const spot = document.createElement("span");
      const size = 5 + Math.random() * 20;
      spot.className = "lichen";
      spot.style.width = size + "px";
      spot.style.height = size * (0.7 + Math.random() * 0.5) + "px";
      spot.style.left = cx + Math.random() * 4 + "%";
      spot.style.top = cy + Math.random() * 6 + "%";
      spot.style.borderRadius = blob();
      spot.style.setProperty("--rot", Math.floor(Math.random() * 360) + "deg");
      spot.style.animationDelay = (i * 0.2 + k * 0.1).toFixed(2) + "s";
      lichens.appendChild(spot);
    }
  }

  const entry = document.createElement("li");
  entry.textContent = "2026 — object reclassified. it is a mineral now.";
  logEl.appendChild(entry);

  labelText.accession.textContent = "Specimen 2026.11";
  labelText.title.textContent = "Brochantite on Copper";
  labelText.meta.innerHTML = "Rain, sulfur dioxide, time<br>1926 – 2026, ongoing<br>Gift of the weather";
  labelText.blurb.textContent = "Of the inscription, eleven letters remain legible.";
  labelText.warning.textContent = "Please touch.";
  body.classList.add("outdoors", "mineral");
}

document.getElementById("restore").addEventListener("click", function () {
  finished = false;
  started = false;
  total = 0;
  fired = 0;
  cells.forEach(function (cell) {
    cell.dataset.stage = 0;
  });
  letters.forEach(function (span) {
    span.classList.remove("gone", "kept");
  });
  lichens.innerHTML = "";
  logEl.innerHTML = "";
  Object.keys(labelText).forEach(function (key) {
    labelText[key].innerHTML = original[key];
  });
  body.classList.remove("outdoors", "mineral");
  update();
});
