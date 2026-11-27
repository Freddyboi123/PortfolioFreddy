// Same dataset as the Java program
const PRODUCTS = [
  { name: "Hoodie", price: 299 },
  { name: "Kasket", price: 99 },
  { name: "T-shirt", price: 149 },
  { name: "Jakke", price: 499 },
  { name: "Sokker", price: 49 },
  { name: "Sneakers", price: 699 },
  { name: "Skjorte", price: 149 },
  { name: "Hue", price: 199 },
  { name: "Jeans", price: 399 },
  { name: "Handsker", price: 99 },
  { name: "Shorts", price: 249 },
  { name: "Tørklæde", price: 199 },
];
const MAX_PRICE = Math.max(...PRODUCTS.map(p => p.price));

const label = p => `${p.name} (${p.price} kr.)`;

/**
 * Records steps while an algorithm runs.
 * Each step is a snapshot of the array + a colour for some indices + a message.
 */
function recorder(arr) {
  const steps = [];
  const done = new Set();
  return {
    steps,
    done,
    add(msg, marks = {}, extra = {}) {
      steps.push({ arr: arr.map(p => ({ ...p })), marks: { ...marks }, done: new Set(done), msg, extra });
    },
  };
}

/** Draws the steps as bars and adds Prev / Next / Play / Reset buttons. */
let activeTimer = null; // so calling runVisualizer again (new input) stops the old animation

function runVisualizer(steps, { extraRender } = {}) {
  let i = 0;
  let timer = null;
  clearInterval(activeTimer);
  const bars = document.getElementById("bars");
  const msg = document.getElementById("message");
  const counter = document.getElementById("counter");
  const playBtn = document.getElementById("play");
  const speed = document.getElementById("speed");

  function render() {
    const s = steps[i];
    bars.innerHTML = "";
    s.arr.forEach((p, k) => {
      const state = s.marks[k] || (s.done.has(k) ? "done" : "");
      const el = document.createElement("div");
      el.className = "bar " + state;
      el.innerHTML =
        `<div class="fill" style="height:${(p.price / MAX_PRICE) * 85 + 5}%"><span class="price">${p.price}</span></div>` +
        `<div class="name" title="${p.name}">${p.name}</div><div class="idx">[${k}]</div>`;
      bars.appendChild(el);
    });
    msg.textContent = s.msg;
    counter.textContent = `Step ${i + 1} / ${steps.length}`;
    if (extraRender) extraRender(s);
  }

  function stop() {
    clearInterval(timer);
    timer = null;
    playBtn.textContent = "Play";
  }
  function next() {
    if (i < steps.length - 1) { i++; render(); } else stop();
  }

  document.getElementById("next").onclick = () => { stop(); next(); };
  document.getElementById("prev").onclick = () => { stop(); if (i > 0) { i--; render(); } };
  document.getElementById("reset").onclick = () => { stop(); i = 0; render(); };
  playBtn.onclick = () => {
    if (timer) return stop();
    playBtn.textContent = "Pause";
    timer = activeTimer = setInterval(next, 1600 - speed.value);
  };
  speed.oninput = () => { if (timer) { stop(); playBtn.click(); } };
  document.onkeydown = e => {
    if (e.key === "ArrowRight" || e.key === "y") { stop(); next(); }
    if (e.key === "ArrowLeft") document.getElementById("prev").click();
  };

  stop();
  render();
}
