import { SITE_CONFIG } from "../config/site.js";
import { escapeHtml, formatFromRub, formatRub } from "../utils/format.js";
import { icon } from "./icons.js";

export function buildVkRequestText({ scenarioLabel, district, selectedEntries, vkDiscount, total, comment }) {
  const lines = ["Здравствуйте! Заявка с сайта ELECTRIK174 (Челябинск):"];
  lines.push(`Задача: ${scenarioLabel}`);
  lines.push(`Район: ${district}`);
  if (selectedEntries.length > 0) {
    lines.push("Выбранные работы:");
    selectedEntries.forEach((e) => {
      const pricePart = e.price > 0 ? `от ${formatRub(e.price * e.qty)}` : "бесплатно";
      lines.push(`- ${e.name} x${e.qty} (${pricePart})`);
    });
    if (total > 0) {
      lines.push(`Ориентир от: ${formatRub(total)}${vkDiscount ? " (со скидкой 10% подписчику ВК)" : ""}`);
    }
  }
  const cleanComment = String(comment || "").trim();
  if (cleanComment) lines.push(`Комментарий: ${cleanComment}`);
  lines.push("Когда сможете приехать или посмотреть фото?");
  return lines.join("\n");
}

export function renderEstimator({
  container,
  servicesData,
  state,
  onSelectScenario,
  onSelectDistrict,
  onChangeQty,
  onToggleDiscount,
  onCommentChange,
  onNotify
}) {
  if (!container || !servicesData) return;

  const allServices = servicesData.categories.flatMap((c) => c.items);
  const scenarios = servicesData.scenarios || [];
  const activeScenario = scenarios.find((s) => s.id === state.scenarioId) || scenarios[0];

  const selectedEntries = allServices
    .filter((srv) => (state.quantities[srv.id] || 0) > 0)
    .map((srv) => ({ ...srv, qty: state.quantities[srv.id] }));

  const rawTotal = selectedEntries.reduce((sum, e) => sum + e.price * e.qty, 0);
  const finalTotal = state.vkDiscount ? Math.round(rawTotal * 0.9) : rawTotal;

  const scenarioChips = scenarios
    .map(
      (s) => `
      <button
        type="button"
        class="choice-chip ${s.id === activeScenario.id ? "is-active" : ""}"
        data-scenario-id="${escapeHtml(s.id)}"
        aria-pressed="${s.id === activeScenario.id ? "true" : "false"}"
      >${escapeHtml(s.label)}</button>
    `
    )
    .join("");

  const districtChips = SITE_CONFIG.districts
    .map(
      (d) => `
      <button
        type="button"
        class="choice-chip ${d === state.district ? "is-active" : ""}"
        data-district="${escapeHtml(d)}"
        aria-pressed="${d === state.district ? "true" : "false"}"
      >${escapeHtml(d)}</button>
    `
    )
    .join("");

  const serviceRows = allServices
    .filter((s) => s.price > 0)
    .map((srv) => {
      const qty = state.quantities[srv.id] || 0;
      return `
        <div class="est-row">
          <div>
            <div class="est-row-name">${escapeHtml(srv.name)}</div>
            <div class="est-row-price tabular">${formatFromRub(srv.price)} (${escapeHtml(srv.unit)})</div>
          </div>
          <div class="qty-control">
            <button type="button" class="qty-btn" data-qty-id="${escapeHtml(srv.id)}" data-delta="-1" aria-label="Уменьшить: ${escapeHtml(srv.name)}">
              ${icon("minus", 16)}
            </button>
            <span class="qty-val tabular">${qty}</span>
            <button type="button" class="qty-btn ${qty > 0 ? "is-active" : ""}" data-qty-id="${escapeHtml(srv.id)}" data-delta="1" aria-label="Добавить: ${escapeHtml(srv.name)}">
              ${icon("plus", 16)}
            </button>
          </div>
        </div>
      `;
    })
    .join("");

  const summaryList =
    selectedEntries.length > 0
      ? selectedEntries
          .map(
            (e) =>
              `<div>${escapeHtml(e.name)} × ${e.qty} — <span class="tabular">${formatFromRub(e.price * e.qty)}</span></div>`
          )
          .join("")
      : "<div>Отметьте нужные работы слева или сразу позвоните — подскажем точную цену по фото.</div>";

  container.innerHTML = `
    <div class="estimator-grid">
      <div class="estimator-panel">
        <div>
          <div class="est-block-title">1. Что нужно сделать</div>
          <div class="chip-group">${scenarioChips}</div>
        </div>

        <div>
          <div class="est-block-title">2. Район Челябинска</div>
          <div class="chip-group">${districtChips}</div>
        </div>

        <div>
          <div class="est-block-title">3. Уточните работы (ориентир по официальному прайсу)</div>
          <div class="est-services-list">${serviceRows}</div>
        </div>

        <label class="discount-toggle">
          <input type="checkbox" id="est-vk-discount" ${state.vkDiscount ? "checked" : ""} />
          <span>Скидка 10% подписчикам группы ВКонтакте ELECTRIK174</span>
        </label>
      </div>

      <aside class="estimator-summary" aria-live="polite">
        <h3 class="section-title" style="font-size: 1.55rem;">Предварительная смета</h3>
        <div class="summary-meta-line">Район: ${escapeHtml(state.district)}</div>
        <div class="summary-meta-line">Выезд по Челябинску от 30 минут, осмотр бесплатно</div>

        <div class="summary-total-row">
          <span>Ориентир работ</span>
          <span class="summary-total-val tabular">${finalTotal > 0 ? formatFromRub(finalTotal) : "По фото"}</span>
        </div>

        <div class="summary-items">${summaryList}</div>

        <label class="summary-meta-line" for="est-comment">Улица или комментарий (необязательно)</label>
        <textarea
          id="est-comment"
          class="summary-field"
          rows="2"
          placeholder="Например: выбивает автомат на кухне, нужен выезд сегодня"
        >${escapeHtml(state.comment)}</textarea>

        <button type="button" class="btn btn-primary btn-full" id="est-send-vk">
          ${icon("copy", 18)}
          <span>Скопировать смету и открыть ВК</span>
        </button>
        <a class="btn btn-outline-dark btn-full" href="${SITE_CONFIG.phonePrimaryHref}">
          ${icon("phone", 18)}
          <span class="tabular">Позвонить ${SITE_CONFIG.phonePrimary}</span>
        </a>
      </aside>
    </div>
  `;

  container.querySelectorAll("[data-scenario-id]").forEach((btn) => {
    btn.addEventListener("click", () => onSelectScenario(btn.dataset.scenarioId));
  });

  container.querySelectorAll("[data-district]").forEach((btn) => {
    btn.addEventListener("click", () => onSelectDistrict(btn.dataset.district));
  });

  container.querySelectorAll("[data-qty-id]").forEach((btn) => {
    btn.addEventListener("click", () => onChangeQty(btn.dataset.qtyId, Number(btn.dataset.delta)));
  });

  const disc = container.querySelector("#est-vk-discount");
  if (disc) disc.addEventListener("change", (e) => onToggleDiscount(e.target.checked));

  const comm = container.querySelector("#est-comment");
  if (comm) comm.addEventListener("input", (e) => onCommentChange(e.target.value));

  const vkBtn = container.querySelector("#est-send-vk");
  if (vkBtn) {
    vkBtn.addEventListener("click", async () => {
      const msg = buildVkRequestText({
        scenarioLabel: activeScenario.label,
        district: state.district,
        selectedEntries,
        vkDiscount: state.vkDiscount,
        total: finalTotal,
        comment: state.comment
      });
      try {
        await navigator.clipboard.writeText(msg);
        onNotify("Смета скопирована — вставьте её в диалог ВКонтакте");
      } catch {
        onNotify("Открываю диалог ВКонтакте ELECTRIK174");
      }
      window.open(SITE_CONFIG.vkMessageUrl, "_blank", "noopener,noreferrer");
    });
  }
}
