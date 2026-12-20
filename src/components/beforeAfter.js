import { icon } from "./icons.js?v=3";

export function mountBeforeAfter(container, onActionClick) {
  if (!container) return;

  container.innerHTML = `
    <div class="ba-spread">
      <div class="ba-stage" id="ba-stage" style="--ba-pos: 52%;">
        <img
          class="ba-img ba-img-after"
          src="./public/images/panel-after.jpg?v=3"
          alt="После: новый закрытый щит с автоматами на DIN-рейке и скрытым стояком"
          width="900"
          height="1200"
          loading="lazy"
        />
        <div class="ba-before-clip" aria-hidden="true">
          <img
            class="ba-img ba-img-before"
            src="./public/images/panel-before.jpg?v=3"
            alt="До: старые советские пробки и открытый счётчик на стене"
            width="900"
            height="1200"
            loading="lazy"
          />
        </div>

        <span class="ba-tag ba-tag-left">До · пробки</span>
        <span class="ba-tag ba-tag-right">После · DIN-бокс</span>

        <div class="ba-divider" aria-hidden="true">
          <span class="ba-knob">
            ${icon("chevrons", 18)}
          </span>
        </div>

        <input
          type="range"
          class="ba-range"
          id="ba-range"
          min="0"
          max="100"
          step="1"
          value="52"
          aria-label="Сравнение старого и нового электрощита в Челябинске"
        />
      </div>

      <div class="ba-editorial">
        <span class="work-tile-cat">Живой кейс · Челябинск</span>
        <h3 class="ba-title">Замена старых пробок и счётчика на закрытый DIN-бокс</h3>
        <p class="ba-desc">
          Потяните ползунок от края до края, чтобы увидеть реальный переход с аварийных советских пробок на аккуратный щит со скрытым стояком и защитной автоматикой.
        </p>

        <dl class="ba-facts">
          <div class="ba-fact">
            <dt>Было</dt>
            <dd>Старые пробки, оголённые скрутки и открытый индукционный счётчик</dd>
          </div>
          <div class="ba-fact">
            <dt>Сделали</dt>
            <dd>Скрытый ввод в штробе, распредкоробка и закрытый модульный бокс по ПУЭ</dd>
          </div>
          <div class="ba-fact">
            <dt>Стартовая цена</dt>
            <dd class="tabular">Замена автоматов и узла от 500 ₽, гарантия до 12 месяцев</dd>
          </div>
        </dl>

        <div class="ba-actions">
          <button type="button" class="btn btn-primary" id="ba-calc-btn">
            Рассчитать замену щитка
          </button>
          <a class="btn btn-outline-dark" href="https://vk.ru/im/convo/-197047698" target="_blank" rel="noopener noreferrer">
            Прислать фото своего щитка
          </a>
        </div>
      </div>
    </div>
  `;

  const stage = container.querySelector("#ba-stage");
  const range = container.querySelector("#ba-range");
  const calcBtn = container.querySelector("#ba-calc-btn");

  const setPos = (val) => {
    const clamped = Math.max(0, Math.min(100, Number(val)));
    if (Number.isNaN(clamped)) return;
    stage.style.setProperty("--ba-pos", `${clamped}%`);
    if (Number(range.value) !== Math.round(clamped)) {
      range.value = String(Math.round(clamped));
    }
  };

  range.addEventListener("input", (e) => {
    setPos(e.target.value);
  });

  // Smooth full-width pointer drag from 0% edge to 100% edge (mouse + touch)
  let dragging = false;
  const updateFromClientX = (clientX) => {
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPos(pct);
  };

  stage.addEventListener("pointerdown", (e) => {
    dragging = true;
    try {
      stage.setPointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    updateFromClientX(e.clientX);
  });

  stage.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    updateFromClientX(e.clientX);
  });

  const endDrag = (e) => {
    if (!dragging) return;
    dragging = false;
    try {
      stage.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };
  stage.addEventListener("pointerup", endDrag);
  stage.addEventListener("pointercancel", endDrag);

  calcBtn?.addEventListener("click", () => {
    if (typeof onActionClick === "function") onActionClick();
  });
}
