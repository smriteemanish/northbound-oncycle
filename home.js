const COLORS = ["#E7B3D8", "#F4C6D2", "#D3BEF0", "#F0D3EA"];
const behavior = reduce ? "auto" : "smooth";
const track = byId("track");
const stats = all("#stats b");
let selected = TAPES.length - 1;

function drawCalendar() {
  const days = Array.from({ length: 28 }, (_, i) => {
    const day = document.createElement("i");
    day.textContent = i + 1;
    byId("cal").appendChild(day);
    return day;
  });
  const arrived = days[18];
  const expected = days[27];
  expected.className = "e";
  arrived.className = "pre";
  setTimeout(
    () => {
      expected.classList.add("x");
      arrived.className = "a";
      byId("stamp").classList.add("on");
    },
    reduce ? 0 : 1300,
  );
}

function showStats() {
  stats.forEach((stat) => {
    const value = Number(stat.dataset.n);
    stat.textContent = formatNumber(value, value % 1 ? 1 : 0) + stat.dataset.s;
  });
}

function selectTape(index, animate) {
  selected = Math.max(0, Math.min(TAPES.length - 1, index));
  const tape = TAPES[selected];
  const words = tape[lang];

  Array.from(track.children).forEach((item, i) => {
    const button = item.querySelector(".tape");
    button.setAttribute("aria-pressed", i === selected);
    button.setAttribute("aria-label", `${TAPES[i].y}: ${TAPES[i][lang].t}`);
    item.querySelector(".lbl").textContent = TAPES[i][lang].l;
    item.toggleAttribute("data-on", i <= selected);
  });

  const item = track.children[selected];
  track.style.setProperty("--p", `${item.offsetLeft + item.offsetWidth / 2}px`);
  byId("bLbl").textContent = words.l;
  byId("bigc").style.setProperty("--cc", COLORS[selected % COLORS.length]);
  byId("lcdN").textContent = `0${selected + 1} / 0${TAPES.length}`;
  byId("lcdY").textContent = tape.y;
  byId("dT").textContent = words.t;
  byId("dB").textContent = words.b;
  byId("dC").textContent = words.c;
  byId("dF").innerHTML = words.f.map((fact) => `<li>${fact}</li>`).join("");
  byId("dS").innerHTML = tape.u ? `<a href="${tape.u}" target="_blank" rel="noopener">${tape.s}</a>` : tape.s;
  byId("kF").disabled = byId("kB").disabled = selected === 0;
  byId("kN").disabled = byId("kL").disabled = selected === TAPES.length - 1;

  if (animate) {
    byId("bigc").classList.add("wind");
    setTimeout(() => byId("bigc").classList.remove("wind"), 600);
    item.scrollIntoView({ behavior, inline: "center", block: "nearest" });
  }
}

TAPES.forEach((tape, i) => {
  const item = document.createElement("li");
  item.innerHTML = `<button class="tape"><div class="shell"><div class="lbl"></div><div class="win"><i class="reel"></i><i class="reel"></i></div></div></button><span class="dot"></span><span class="yr">${tape.y}</span>`;
  item.querySelector("button").onclick = () => selectTape(i, true);
  track.appendChild(item);
});

byId("kF").onclick = () => selectTape(0, true);
byId("kB").onclick = () => selectTape(selected - 1, true);
byId("kN").onclick = () => selectTape(selected + 1, true);
byId("kL").onclick = () => selectTape(TAPES.length - 1, true);
document.addEventListener("keydown", (event) => {
  if (event.key === "ArrowRight") selectTape(selected + 1, true);
  if (event.key === "ArrowLeft") selectTape(selected - 1, true);
});
window.addEventListener("resize", () => selectTape(selected, false));

pageRender = () => {
  selectTape(selected, false);
  showStats();
};
drawCalendar();
start();
