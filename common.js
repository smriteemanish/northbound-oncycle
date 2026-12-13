const byId = (id) => document.getElementById(id);
const all = (selector) => Array.from(document.querySelectorAll(selector));
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
let pageRender = null;

function read(store, key, fallback) {
  try {
    return JSON.parse(store.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}
function write(store, key, value) {
  try {
    store.setItem(key, JSON.stringify(value));
  } catch {}
}

let lang = read(localStorage, "lang", navigator.language.startsWith("fr") ? "fr" : "en");
const t = (key) => TEXT[lang][key] || TEXT.en[key] || key;
const fill = (text, values) => text.replace(/\{(\w+)\}/g, (match, key) => values[key] ?? match);
const formatNumber = (value, decimals = 0) =>
  value.toLocaleString(lang === "fr" ? "fr-FR" : "en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

const currentCheckin = () => read(sessionStorage, "checkin", null);
const saveCheckin = (checkin) => write(sessionStorage, "checkin", checkin);
function clearCheckin() {
  try {
    sessionStorage.removeItem("checkin");
  } catch {}
  location.href = "checkin.html";
}

const isShared = () => Boolean(DATABASE_URL && DATABASE_KEY);

async function database(path, options = {}) {
  const response = await fetch(`${DATABASE_URL}/rest/v1/${path}`, {
    ...options,
    headers: { apikey: DATABASE_KEY, "Content-Type": "application/json" },
  });
  if (!response.ok) throw new Error(response.status);
  return options.method === "POST" ? null : response.json();
}

async function loadEntries() {
  if (!isShared()) return read(localStorage, "entries", []);
  return database("entries?select=days_since,exposure,symptoms,urgent,shift&order=id.desc&limit=1000");
}

async function shareCheckin(checkin) {
  const entry = {
    days_since: checkin.days,
    exposure: checkin.exposure,
    symptoms: checkin.symptoms,
    urgent: checkin.urgent.length > 0,
    shift: checkin.shift,
  };
  if (isShared()) await database("entries", { method: "POST", body: JSON.stringify(entry) });
  else write(localStorage, "entries", [...read(localStorage, "entries", []), entry]);
}

const shareMarkup = () =>
  `<p class="small">${t("r_consent")}</p><button class="btn alt" id="add">${t("r_add")}</button><p class="small" id="msg" role="status"></p>`;

function wireShare() {
  const button = byId("add");
  const done = () => {
    button.disabled = true;
    byId("msg").innerHTML = `${t("r_added")} <a href="evidence.html">${t("n3")}</a>`;
  };
  if (currentCheckin().shared) done();
  button.onclick = async () => {
    button.disabled = true;
    try {
      await shareCheckin(currentCheckin());
      saveCheckin({ ...currentCheckin(), shared: true });
      done();
    } catch {
      button.disabled = false;
      byId("msg").textContent = t("r_fail");
    }
  };
}

function translate() {
  document.documentElement.lang = lang;
  all("[data-i]").forEach((el) => (el.textContent = t(el.dataset.i)));
  all("[data-ph]").forEach((el) => (el.placeholder = t(el.dataset.ph)));
  all(".lang button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.l === lang));
  if (pageRender) pageRender();
}

function start() {
  const pages = [
    ["index.html", "n0", "home"],
    ["checkin.html", "n1", "checkin"],
    ["doctor.html", "n2", "doctor"],
    ["evidence.html", "n3", "evidence"],
  ];
  const links = pages.map(
    ([file, key, name]) =>
      `<a href="${file}" data-i="${key}"${document.body.dataset.page === name ? ' aria-current="page"' : ""}></a>`,
  );
  byId("bar").innerHTML =
    `<a class="logo" href="index.html">OnCycle</a><nav aria-label="Main">${links.join("")}</nav><div class="lang" role="group" aria-label="Language"><button data-l="en">EN</button><button data-l="fr">FR</button></div>`;
  byId("foot").innerHTML =
    '<p class="urgent" data-i="foot_u"></p><p data-i="foot_p"></p><p class="small" data-i="foot_n"></p>';
  all(".lang button").forEach(
    (b) =>
      (b.onclick = () => {
        lang = b.dataset.l;
        write(localStorage, "lang", lang);
        translate();
      }),
  );
  translate();
}

function download(name, type, content) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}