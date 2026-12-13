const result = byId("res");
const ticked = (name) => all(`input[name="${name}"]:checked`).map((box) => box.value);

function showResult(checkin) {
  const urgent = checkin.urgent.map((key) => t("u_" + key)).join("; ");
  let html = urgent
    ? `<div class="alert"><h3>${t("r_urg_h")}</h3><p>${fill(t("r_urg_p"), { x: urgent })}</p></div>`
    : `<div class="alert ok"><h3>${t("r_ok_h")}</h3><p>${t("r_ok_p")}</p></div>`;
  if (checkin.shift) {
    html += `<p><b>${fill(t(checkin.shift > 0 ? "r_early" : "r_late"), { n: Math.abs(checkin.shift) })}</b></p>`;
  }
  html += `<p class="small">${t("r_assoc")}</p><div class="actions"><a class="btn" href="doctor.html">${t("r_brief")}</a></div>${shareMarkup()}`;
  result.innerHTML = html;
  wireShare();
}

byId("f").onsubmit = (event) => {
  event.preventDefault();
  const cycle = Number(byId("cyc").value);
  const day = Number(byId("when").value);
  const checkin = {
    days: Math.min(365, Math.max(0, Math.round(Number(byId("days").value)))),
    exposure: Number(document.querySelector('input[name="ex"]:checked').value),
    pregnancy: byId("preg").value,
    urgent: ticked("u"),
    symptoms: ticked("s"),
    cycle,
    day,
    shift: cycle && day ? Math.round(cycle - day) : null,
    words: byId("chg").value.trim(),
    shared: false,
  };
  saveCheckin(checkin);
  showResult(checkin);
  result.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
};

byId("f").reset();
pageRender = () => {
  if (result.innerHTML) showResult(currentCheckin());
};
start();
