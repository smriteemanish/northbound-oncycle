const PUBLISHED_SYMPTOMS = [
  ["cramp", 69],
  ["early", 55],
  ["late", 19],
  ["breast", 30],
  ["heavy", 23.6],
  ["spot", 27.8],
];
const PUBLISHED_BY_EXPOSURE = [39.7, 54.8, 66.6];
const DAY_GROUPS = [
  [0, 3],
  [4, 7],
  [8, 14],
  [15, 30],
  [31, Infinity],
];
let entries = [];
let failed = false;

const percent = (group, test) =>
  group.length ? Math.round((1000 * group.filter(test).length) / group.length) / 10 : 0;
const bar = (kind, value) =>
  `<div class="b ${kind}"><i style="width:${value}%"></i><u>${formatNumber(value, value % 1 ? 1 : 0)}%</u></div>`;
const row = (label, published, live) =>
  `<div class="er"><span>${label}</span><div class="bs">${bar("p", published)}${bar("l", live)}</div></div>`;

function draw() {
  byId("cnt").textContent = formatNumber(entries.length);
  byId("status").textContent = failed ? t("e_fail") : isShared() ? "" : t("e_local");
  byId("sxBars").innerHTML = PUBLISHED_SYMPTOMS.map(([key, value]) =>
    row(
      t("sx_" + key),
      value,
      percent(entries, (e) => e.symptoms.includes(key)),
    ),
  ).join("");
  byId("doseBars").innerHTML = PUBLISHED_BY_EXPOSURE.map((value, level) =>
    row(
      t("d" + level),
      value,
      percent(
        entries.filter((e) => e.exposure === level),
        (e) => e.symptoms.length > 0,
      ),
    ),
  ).join("");
  byId("pattern").innerHTML = entries.length
    ? DAY_GROUPS.map(([from, to], i) => {
        const group = entries.filter((e) => e.days_since >= from && e.days_since <= to);
        return `<div class="bk"><span>${t("bk" + i)}</span><div class="mcs">${'<i class="mc"></i>'.repeat(Math.min(40, group.length))}</div><b>${group.length}</b></div>`;
      }).join("")
    : `<p class="small">${t("e_empty")}</p>`;
}

async function refresh() {
  try {
    entries = await loadEntries();
    failed = false;
  } catch {
    failed = true;
  }
  draw();
}

byId("csv").onclick = () => {
  const lines = entries.map((e) =>
    [e.days_since, e.exposure, e.symptoms.join(" "), e.urgent, e.shift ?? ""].join(","),
  );
  download("entries.csv", "text/csv", ["days_since,exposure,symptoms,urgent,shift", ...lines].join("\n"));
};

pageRender = draw;
start();
refresh();
setInterval(refresh, 10000);
