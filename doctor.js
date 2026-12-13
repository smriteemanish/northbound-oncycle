const box = byId("bBody");
const escapeHtml = (text) => text.replace(/[&<>]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
const list = (items) => `<ul>${items.map((item) => `<li>${item}</li>`).join("")}</ul>`;

// calendar file with a reminder in 30 days
function downloadReminder() {
  const date = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10).replaceAll("-", "");
  download(
    "reminder.ics",
    "text/calendar",
    [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:OnCycle",
      "BEGIN:VEVENT",
      `UID:${Date.now()}@oncycle`,
      `DTSTAMP:${date}T090000Z`,
      `DTSTART;VALUE=DATE:${date}`,
      `SUMMARY:${t("remind_t")}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n"),
  );
}

function render() {
  const c = currentCheckin();
  if (!c) {
    box.innerHTML = `<p class="lead">${t("b_none")}</p><a class="btn" href="checkin.html">${t("b_go")}</a>`;
    return;
  }
  const symptoms = c.symptoms.map((key) => t("sx_" + key).toLowerCase()).join("; ");
  const shift = c.shift ? fill(t(c.shift > 0 ? "b_early" : "b_late"), { n: Math.abs(c.shift) }) : "";
  const history = [
    fill(t("b_l1"), { d: c.days, ex: t("ex" + c.exposure).toLowerCase() }),
    fill(t("b_l2"), { p: t(c.pregnancy).toLowerCase() }),
    fill(t("b_l3"), { s: symptoms || t("b_none_s") }),
  ];
  if (c.cycle && c.day) history.push(fill(t("b_l4"), { c: c.cycle, w: c.day, sh: shift }));
  if (c.words) history.push(fill(t("b_l5"), { x: escapeHtml(c.words) }));
  const urgent = c.urgent.map((key) => t("u_" + key).toLowerCase()).join("; ");

  box.innerHTML = `
    <div class="actions">
      <button class="btn" id="copy">${t("b_copy")}</button>
      <button class="btn alt" id="print">${t("b_print")}</button>
      <button class="btn alt" id="remind">${t("remind")}</button>
      <button class="btn alt" id="clear">${t("clear")}</button>
      <span class="small" id="copied"></span>
    </div>
    <article class="sheet" id="doc">
      <h2>${t("b_t")}</h2><p class="small">${t("b_sub")}</p>
      ${urgent ? `<p class="urgent">${fill(t("b_urg"), { x: urgent })}</p>` : ""}
      <h4>${t("b_hist")}</h4>${list(history)}
      <h4>${t("b_note")}</h4>${list([1, 2, 3, 4].map((n) => t("b_n" + n)))}
      <h4>${t("b_ctx")}</h4>${list([1, 2, 3, 4].map((n) => t("b_c" + n)))}
    </article>
    <div class="share">${shareMarkup()}</div>`;

  byId("print").onclick = () => window.print();
  byId("remind").onclick = downloadReminder;
  byId("clear").onclick = clearCheckin;
  byId("copy").onclick = async () => {
    try {
      await navigator.clipboard.writeText(byId("doc").innerText);
      byId("copied").textContent = t("b_copied");
    } catch {}
  };
  wireShare();
}

pageRender = render;
start();
