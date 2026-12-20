import { SITE_CONFIG } from "../config/site.js?v=4";
import { escapeHtml, formatFromRub, formatRub } from "../utils/format.js?v=4";
import { icon } from "./icons.js?v=4";

export const DIN_MODULES = [
  {
    id: "mod-input",
    code: "РКН 227V",
    title: "Ввод и реле напряжения",
    groupLabel: "Ввод",
    breakerSpec: "C40 · 227 В",
    cableSpec: "ВВГнг 3×6",
    kw: 0,
    slots: 3,
    price: 500,
    serviceId: "srv-panel",
    locked: true,
    note: "Защита всей квартиры от скачков напряжения и перекоса фаз"
  },
  {
    id: "mod-light",
    code: "C10",
    title: "Освещение и LED-подсветка",
    groupLabel: "Свет",
    breakerSpec: "1P C10",
    cableSpec: "ВВГнг 3×1.5",
    kw: 1.5,
    slots: 1,
    price: 500,
    serviceId: "srv-led",
    locked: false,
    note: "Люстры, точечные светильники, бра и светодиодные ленты"
  },
  {
    id: "mod-rooms",
    code: "C16",
    title: "Розетки комнат и коридора",
    groupLabel: "Розетки",
    breakerSpec: "1P C16",
    cableSpec: "ВВГнг 3×2.5",
    kw: 3.5,
    slots: 1,
    price: 900,
    serviceId: "srv-outlets",
    locked: false,
    note: "Монтаж розеточных групп и распредкоробок по ПУЭ"
  },
  {
    id: "mod-bath",
    code: "УЗО 30mA",
    title: "Ванная и стиральная машина",
    groupLabel: "Ванная",
    breakerSpec: "УЗО 30 мА",
    cableSpec: "ВВГнг 3×2.5",
    kw: 2.5,
    slots: 2,
    price: 500,
    serviceId: "srv-rcd",
    locked: false,
    note: "Дифзащита влажной зоны от утечки тока"
  },
  {
    id: "mod-kitchen",
    code: "C32",
    title: "Варочная панель и духовка",
    groupLabel: "Кухня",
    breakerSpec: "1P C32",
    cableSpec: "ВВГнг 3×6",
    kw: 7.0,
    slots: 1,
    price: 1000,
    serviceId: "srv-appliances",
    locked: false,
    note: "Выделенная силовая линия и подключение техники"
  },
  {
    id: "mod-rewire",
    code: "Штроба",
    title: "Замена проводки по объекту",
    groupLabel: "Монтаж",
    breakerSpec: "ПУЭ / ГОСТ",
    cableSpec: "ВВГнг-LS",
    kw: 2.0,
    slots: 2,
    price: 2000,
    serviceId: "srv-wiring",
    locked: false,
    note: "Штробление, прокладка новых трасс и подрозетники"
  },
  {
    id: "mod-audit",
    code: "Аудит",
    title: "Проверка проводки и щитка по ПУЭ",
    groupLabel: "Проверка",
    breakerSpec: "ПУЭ / ГОСТ",
    cableSpec: "Замер линий",
    kw: 0,
    slots: 1,
    price: 500,
    serviceId: "srv-audit",
    locked: false,
    note: "Проверка состояния контактов, автоматики и нагрузки перед ремонтом"
  },
  {
    id: "mod-emergency",
    code: "24/7 КЗ",
    title: "Срочный поиск и ремонт КЗ",
    groupLabel: "Авария",
    breakerSpec: "Выезд 30м",
    cableSpec: "Диагностика",
    kw: 0,
    slots: 1,
    price: 2000,
    serviceId: "srv-short",
    locked: false,
    note: "Если выбивает автомат, искрит розетка или пропал свет"
  }
];

export const OBJECT_PRESETS = [
  {
    id: "preset-shield",
    label: "Обновить щиток",
    activeIds: ["mod-input", "mod-light", "mod-rooms", "mod-bath"]
  },
  {
    id: "preset-kitchen",
    label: "Кухня и техника",
    activeIds: ["mod-input", "mod-rooms", "mod-kitchen", "mod-bath"]
  },
  {
    id: "preset-full",
    label: "Квартира под ключ",
    activeIds: ["mod-input", "mod-light", "mod-rooms", "mod-bath", "mod-kitchen", "mod-rewire"]
  },
  {
    id: "preset-sos",
    label: "Аварийный выезд 24/7",
    activeIds: ["mod-input", "mod-emergency"]
  }
];

function computeSummary(state, servicesData) {
  const activeSet = new Set(state.activeModules);
  const activeModules = DIN_MODULES.filter((m) => m.locked || activeSet.has(m.id));
  const allPriceItems = servicesData ? servicesData.categories.flatMap((c) => c.items) : [];
  const extraServices = allPriceItems.filter((item) => state.extraServiceIds.includes(item.id));

  const totalKw = activeModules.reduce((acc, m) => acc + m.kw, 0);
  const totalSlots = activeModules.reduce((acc, m) => acc + m.slots, 0);
  const recommendedEnclosure =
    totalSlots <= 6 ? "Щит на 12 модулей" : totalSlots <= 10 ? "Щит на 18 модулей" : "Щит на 24 модуля";
  const mainCable = activeModules.some((m) => m.id === "mod-kitchen")
    ? "ВВГнг-LS 3×6 + 3×2.5 + 3×1.5"
    : "ВВГнг-LS 3×2.5 + 3×1.5";

  const maxSinglePhaseKw = 15.0;
  const loadRatio = Math.min(1, totalKw / maxSinglePhaseKw);
  const isHighLoad = totalKw >= 11.0;
  const loadAdvice =
    totalKw === 0
      ? "Режим срочной диагностики и поиска неисправности"
      : isHighLoad
        ? "Высокая нагрузка: нужен ввод C50/C63 и медная линия 3×6 мм²"
        : "Штатная нагрузка для квартирного ввода C40 (до 8.8–11 кВт)";

  const rawTotal =
    activeModules.reduce((sum, m) => sum + m.price, 0) +
    extraServices.reduce((sum, s) => sum + s.price, 0);
  const finalTotal = state.vkDiscount ? Math.round(rawTotal * 0.9) : rawTotal;

  return {
    activeSet,
    activeModules,
    extraServices,
    totalKw,
    recommendedEnclosure,
    mainCable,
    loadRatio,
    isHighLoad,
    loadAdvice,
    finalTotal
  };
}

function buildDinRequestText({ activeModules, extraServices, district, vkDiscount, total, comment }) {
  const lines = ["Здравствуйте! Собрал конфигурацию на сайте ELECTRIK174 (Челябинск):"];
  lines.push(`Район: ${district}`);
  if (activeModules.length > 0) {
    lines.push("Выбранные линии и задачи:");
    activeModules.forEach((m) => {
      lines.push(`- ${m.title} (${m.breakerSpec}, ${m.cableSpec})`);
    });
  }
  if (extraServices.length > 0) {
    lines.push("Дополнительно из прайса:");
    extraServices.forEach((s) => {
      lines.push(`- ${s.name} (от ${formatRub(s.price)})`);
    });
  }
  lines.push(`Ориентир работ: от ${formatRub(total)}${vkDiscount ? " (со скидкой 10% подписчику ВК)" : ""}`);
  const cleanComment = String(comment || "").trim();
  if (cleanComment) lines.push(`Комментарий: ${cleanComment}`);
  lines.push("Когда сможете приехать на осмотр или рассчитать точно по фото?");
  return lines.join("\n");
}

function pulseHaptic() {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(10);
    }
  } catch {
    // Ignore unsupported platforms
  }
}

export function createDinSwitchboard({
  container,
  getServicesData,
  getState,
  onApplyPreset,
  onToggleModule,
  onSelectDistrict,
  onToggleDiscount,
  onCommentChange,
  onRemoveExtra,
  onNotify
}) {
  if (!container) return { sync: () => {} };

  const presetsHtml = OBJECT_PRESETS.map(
    (p) => `
      <button
        type="button"
        class="arch-chip"
        data-din-preset="${escapeHtml(p.id)}"
        aria-pressed="false"
      >${escapeHtml(p.label)}</button>
    `
  ).join("");

  const dinModulesHtml = DIN_MODULES.map(
    (m) => `
      <button
        type="button"
        class="din-unit ${m.locked ? "is-locked" : ""}"
        data-din-module="${escapeHtml(m.id)}"
        aria-pressed="false"
        aria-label="${escapeHtml(m.title)}"
      >
        <span class="din-unit-top">
          <span class="din-screw" aria-hidden="true"></span>
          <span class="din-led" aria-hidden="true"></span>
        </span>
        <span class="din-unit-code tabular">${escapeHtml(m.code)}</span>
        <span class="din-lever-track" aria-hidden="true">
          <span class="din-lever-thumb"></span>
        </span>
        <span class="din-unit-state tabular">0</span>
        <span class="din-unit-label">${escapeHtml(m.groupLabel)}</span>
      </button>
    `
  ).join("");

  const toggleRowsHtml = DIN_MODULES.filter((m) => !m.locked)
    .map(
      (m) => `
        <button
          type="button"
          class="circuit-row"
          data-din-row="${escapeHtml(m.id)}"
          aria-pressed="false"
        >
          <span class="circuit-row-main">
            <span class="circuit-row-title">${escapeHtml(m.title)}</span>
            <span class="circuit-row-spec tabular">${escapeHtml(m.breakerSpec)}, ${escapeHtml(m.cableSpec)}</span>
          </span>
          <span class="circuit-row-right">
            <span class="circuit-row-price tabular">${formatFromRub(m.price)}</span>
            <span class="circuit-switch-pill" aria-hidden="true">${icon("plus", 15)}</span>
          </span>
        </button>
      `
    )
    .join("");

  const districtHtml = SITE_CONFIG.districts.map(
    (d) => `
      <button
        type="button"
        class="arch-chip"
        data-din-district="${escapeHtml(d)}"
        aria-pressed="false"
      >${escapeHtml(d)}</button>
    `
  ).join("");

  container.innerHTML = `
    <div class="din-presets-bar" role="group" aria-label="Типовые сценарии электромонтажа">
      ${presetsHtml}
    </div>

    <div class="din-workbench">
      <div class="din-stage">
        <div class="din-enclosure" role="group" aria-label="Интерактивная DIN-рейка электрощита">
          <div class="din-enclosure-head">
            <div class="din-enclosure-id">
              <span class="din-enclosure-title">Схема щита по ПУЭ и ГОСТ</span>
              <span class="din-enclosure-count tabular" id="din-active-count">4 из 7 модулей</span>
            </div>
            <span class="din-volt-readout tabular">227 В · 50 Гц</span>
          </div>

          <div class="din-busbar" aria-hidden="true">
            <span class="din-busbar-copper"></span>
          </div>

          <div class="din-rail-bed">
            <div class="din-rail-bar" aria-hidden="true"></div>
            <div class="din-units-grid">
              ${dinModulesHtml}
            </div>
          </div>

          <div class="din-load-bar-wrap">
            <div class="din-load-bar-head">
              <span class="din-metric-label">Загрузка однофазного ввода (до 15.0 кВт)</span>
              <span class="din-load-advice" id="din-load-advice"></span>
            </div>
            <div class="din-load-track" aria-hidden="true">
              <span class="din-load-fill" id="din-load-fill"></span>
            </div>
          </div>

          <div class="din-telemetry">
            <div class="din-metric">
              <span class="din-metric-label">Нагрузка линий</span>
              <span class="din-metric-val tabular" id="din-metric-kw"></span>
            </div>
            <div class="din-metric">
              <span class="din-metric-label">Компоновка</span>
              <span class="din-metric-val tabular" id="din-metric-box"></span>
            </div>
            <div class="din-metric">
              <span class="din-metric-label">Кабель ГОСТ</span>
              <span class="din-metric-val tabular" id="din-metric-cable"></span>
            </div>
          </div>
        </div>

        <div class="circuit-list">
          ${toggleRowsHtml}
        </div>
      </div>

      <aside class="spec-sheet" aria-live="polite">
        <div class="spec-sheet-head">
          <h3 class="spec-sheet-title">Спецификация и выезд</h3>
          <span class="spec-sheet-sub">Без посредников, расчёт по фото бесплатно</span>
        </div>

        <div class="spec-section">
          <div class="spec-label">Район Челябинска</div>
          <div class="spec-districts">${districtHtml}</div>
        </div>

        <div class="spec-extras" id="din-extras-root" hidden></div>

        <label class="spec-discount">
          <input type="checkbox" id="din-vk-discount" />
          <span>Скидка 10% подписчикам группы ВКонтакте</span>
        </label>

        <div class="spec-total-block">
          <div>
            <div class="spec-label">Ориентир работ</div>
            <div class="spec-total-note">Точную цену фиксируем до старта</div>
          </div>
          <div class="spec-total-val tabular" id="din-total-val"></div>
        </div>

        <div class="spec-section">
          <label class="spec-label" for="din-comment">Комментарий или улица (необязательно)</label>
          <textarea
            id="din-comment"
            class="spec-input"
            rows="2"
            placeholder="Например: выбивает автомат на кухне или нужно перебрать щит в двушке"
          ></textarea>
        </div>

        <div class="spec-actions">
          <button type="button" class="btn btn-primary btn-full" id="din-send-vk">
            ${icon("copy", 18)}
            <span>Скопировать схему и открыть ВК</span>
          </button>
          <button type="button" class="btn btn-outline-light btn-full" id="din-copy-only">
            ${icon("check", 18)}
            <span>Просто скопировать смету</span>
          </button>
          <a class="btn btn-outline-light btn-full tabular" href="${SITE_CONFIG.phonePrimaryHref}">
            ${icon("phone", 18)}
            <span>Позвонить ${SITE_CONFIG.phonePrimary}</span>
          </a>
        </div>
        <div class="spec-copy-status" id="din-copy-status" aria-live="polite"></div>
      </aside>
    </div>
  `;

  container.querySelectorAll("[data-din-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      pulseHaptic();
      onApplyPreset(btn.dataset.dinPreset);
    });
  });

  container.querySelectorAll("[data-din-module]").forEach((btn) => {
    btn.addEventListener("click", () => {
      pulseHaptic();
      onToggleModule(btn.dataset.dinModule);
    });
  });

  container.querySelectorAll("[data-din-row]").forEach((btn) => {
    btn.addEventListener("click", () => {
      pulseHaptic();
      onToggleModule(btn.dataset.dinRow);
    });
  });

  container.querySelectorAll("[data-din-district]").forEach((btn) => {
    btn.addEventListener("click", () => onSelectDistrict(btn.dataset.dinDistrict));
  });

  const discountInput = container.querySelector("#din-vk-discount");
  discountInput?.addEventListener("change", (e) => {
    onToggleDiscount(e.target.checked);
  });

  const commentInput = container.querySelector("#din-comment");
  commentInput?.addEventListener("input", (e) => {
    onCommentChange(e.target.value);
  });

  const copyStatusEl = container.querySelector("#din-copy-status");

  function copyTextSync(text) {
    let copied = false;
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "0";
      ta.style.left = "0";
      ta.style.width = "2em";
      ta.style.height = "2em";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus({ preventScroll: true });
      ta.select();
      ta.setSelectionRange(0, text.length);
      copied = document.execCommand("copy");
      document.body.removeChild(ta);
    } catch {
      copied = false;
    }
    if (!copied && navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(text).catch(() => {});
      copied = true;
    }
    return copied;
  }

  function handleCopySpec(openVk) {
    const state = getState();
    const summary = computeSummary(state, getServicesData());
    const text = buildDinRequestText({
      activeModules: summary.activeModules,
      extraServices: summary.extraServices,
      district: state.district,
      vkDiscount: state.vkDiscount,
      total: summary.finalTotal,
      comment: state.comment
    });
    const ok = copyTextSync(text);
    const msg = openVk
      ? ok
        ? "Схема и смета скопированы: нажмите «Вставить» в открывшемся диалоге ВК"
        : "Открываю диалог ВКонтакте ELECTRIK174"
      : ok
        ? "Схема и расчёт скопированы в буфер обмена"
        : "Не удалось скопировать автоматически, отправьте расчёт в ВК";
    if (copyStatusEl) {
      copyStatusEl.textContent = msg;
      copyStatusEl.classList.add("is-visible");
    }
    onNotify(msg);
    if (openVk) {
      const win = window.open(SITE_CONFIG.vkMessageUrl, "_blank", "noopener,noreferrer");
      if (!win) {
        window.location.href = SITE_CONFIG.vkMessageUrl;
      }
    }
  }

  container.querySelector("#din-send-vk")?.addEventListener("click", () => {
    handleCopySpec(true);
  });

  container.querySelector("#din-copy-only")?.addEventListener("click", () => {
    handleCopySpec(false);
  });

  const activeCountEl = container.querySelector("#din-active-count");
  const loadAdviceEl = container.querySelector("#din-load-advice");
  const loadFillEl = container.querySelector("#din-load-fill");
  const metricKwEl = container.querySelector("#din-metric-kw");
  const metricBoxEl = container.querySelector("#din-metric-box");
  const metricCableEl = container.querySelector("#din-metric-cable");
  const totalValEl = container.querySelector("#din-total-val");
  const extrasRootEl = container.querySelector("#din-extras-root");

  function sync() {
    const state = getState();
    const summary = computeSummary(state, getServicesData());

    container.querySelectorAll("[data-din-preset]").forEach((btn) => {
      const isAct = btn.dataset.dinPreset === state.presetId;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-pressed", isAct ? "true" : "false");
    });

    container.querySelectorAll("[data-din-module]").forEach((btn) => {
      const mod = DIN_MODULES.find((m) => m.id === btn.dataset.dinModule);
      if (!mod) return;
      const isOn = mod.locked || summary.activeSet.has(mod.id);
      btn.classList.toggle("is-on", isOn);
      btn.classList.toggle("is-off", !isOn);
      btn.setAttribute("aria-pressed", isOn ? "true" : "false");
      btn.setAttribute("aria-label", `${mod.title}: ${isOn ? "включено в расчёт" : "выключено"}`);
      const led = btn.querySelector(".din-led");
      if (led) led.classList.toggle("is-lit", isOn);
      const st = btn.querySelector(".din-unit-state");
      if (st) st.textContent = isOn ? "I" : "0";
    });

    container.querySelectorAll("[data-din-row]").forEach((btn) => {
      const isOn = summary.activeSet.has(btn.dataset.dinRow);
      btn.classList.toggle("is-on", isOn);
      btn.setAttribute("aria-pressed", isOn ? "true" : "false");
      const pill = btn.querySelector(".circuit-switch-pill");
      if (pill) pill.innerHTML = isOn ? icon("check", 15) : icon("plus", 15);
    });

    container.querySelectorAll("[data-din-district]").forEach((btn) => {
      const isAct = btn.dataset.dinDistrict === state.district;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-pressed", isAct ? "true" : "false");
    });

    if (activeCountEl) {
      activeCountEl.textContent = `${summary.activeModules.length} из ${DIN_MODULES.length} линий активно`;
    }
    if (loadAdviceEl) {
      loadAdviceEl.textContent = summary.loadAdvice;
      loadAdviceEl.classList.toggle("is-warn", summary.isHighLoad);
    }
    if (loadFillEl) {
      const ratio = summary.totalKw === 0 ? 0.14 : Math.max(0.08, summary.loadRatio);
      loadFillEl.style.transform = `scaleX(${ratio.toFixed(3)})`;
      loadFillEl.classList.toggle("is-warn", summary.isHighLoad);
    }
    if (metricKwEl) {
      metricKwEl.textContent =
        summary.totalKw > 0 ? `${summary.totalKw.toFixed(1)} кВт` : "Аварийная диагностика";
    }
    if (metricBoxEl) {
      metricBoxEl.textContent = summary.recommendedEnclosure;
    }
    if (metricCableEl) {
      metricCableEl.textContent = summary.mainCable;
    }
    if (totalValEl) {
      totalValEl.textContent = formatFromRub(summary.finalTotal);
    }
    if (discountInput) {
      discountInput.checked = Boolean(state.vkDiscount);
    }

    if (extrasRootEl) {
      if (summary.extraServices.length === 0) {
        extrasRootEl.hidden = true;
        extrasRootEl.innerHTML = "";
      } else {
        extrasRootEl.hidden = false;
        extrasRootEl.innerHTML = `
          <div class="spec-label">Добавлено из прайс-листа</div>
          ${summary.extraServices
            .map(
              (s) => `
              <div class="spec-extra-row">
                <span>${escapeHtml(s.name)}</span>
                <button type="button" class="spec-extra-remove" data-remove-extra="${escapeHtml(s.id)}" aria-label="Убрать ${escapeHtml(s.name)}">
                  ${icon("x", 14)}
                </button>
              </div>
            `
            )
            .join("")}
        `;
        extrasRootEl.querySelectorAll("[data-remove-extra]").forEach((btn) => {
          btn.addEventListener("click", () => onRemoveExtra(btn.dataset.removeExtra));
        });
      }
    }
  }

  sync();
  return { sync };
}
