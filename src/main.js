import { SITE_CONFIG } from "./config/site.js";
import { escapeHtml, formatFromRub } from "./utils/format.js";
import { icon } from "./components/icons.js";
import { renderEstimator } from "./components/estimator.js";

const state = {
  servicesData: null,
  worksData: null,
  activeServiceCat: "all",
  activeWorkCat: "Все",
  scenarioId: "emergency",
  district: SITE_CONFIG.districts[0],
  quantities: { "srv-diag": 1, "srv-short": 1 },
  vkDiscount: false,
  comment: "",
  toastTimer: null
};

const els = {
  needsRoot: document.getElementById("needs-root"),
  serviceTabs: document.getElementById("service-tabs"),
  servicesRoot: document.getElementById("services-root"),
  priceNote: document.getElementById("price-disclaimer"),
  estimatorRoot: document.getElementById("estimator-root"),
  workTabs: document.getElementById("work-tabs"),
  worksRoot: document.getElementById("works-root"),
  stepsRoot: document.getElementById("steps-root"),
  reviewsRoot: document.getElementById("reviews-root"),
  modal: document.getElementById("work-modal"),
  modalTitle: document.getElementById("work-modal-title"),
  modalImg: document.getElementById("work-modal-img"),
  modalDesc: document.getElementById("work-modal-desc"),
  toast: document.getElementById("toast-pill"),
  menuBtn: document.getElementById("menu-toggle"),
  mobileNav: document.getElementById("mobile-nav")
};

function notify(text) {
  if (!els.toast) return;
  els.toast.textContent = text;
  els.toast.classList.add("is-open");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => {
    els.toast.classList.remove("is-open");
  }, 3200);
}

function applyScenario(scenarioId, scrollToEst = false) {
  const sc = (state.servicesData?.scenarios || []).find((s) => s.id === scenarioId);
  if (!sc) return;
  state.scenarioId = sc.id;
  const nextQty = {};
  (sc.defaultIds || []).forEach((id) => {
    nextQty[id] = 1;
  });
  state.quantities = nextQty;
  renderAll();
  if (scrollToEst) {
    document.getElementById("estimator")?.scrollIntoView({ behavior: "smooth" });
  }
}

function renderNeeds() {
  if (!els.needsRoot || !state.servicesData) return;
  els.needsRoot.innerHTML = state.servicesData.needs
    .map(
      (n) => `
      <button type="button" class="need-card" data-need-scenario="${escapeHtml(n.scenarioId)}">
        <img class="need-card-media" src="${escapeHtml(n.image)}" alt="${escapeHtml(n.title)}" width="640" height="400" loading="lazy" />
        <div class="need-card-body">
          <h3 class="need-card-title">${escapeHtml(n.title)}</h3>
          <p class="need-card-text">${escapeHtml(n.text)}</p>
          <div class="need-card-foot">
            <span class="need-card-price tabular">${escapeHtml(n.price)}</span>
            <span class="need-card-action">Рассчитать</span>
          </div>
        </div>
      </button>
    `
    )
    .join("");

  els.needsRoot.querySelectorAll("[data-need-scenario]").forEach((btn) => {
    btn.addEventListener("click", () => applyScenario(btn.dataset.needScenario, true));
  });
}

function renderServices() {
  if (!els.servicesRoot || !els.serviceTabs || !state.servicesData) return;
  const cats = [{ id: "all", label: "Все услуги" }, ...state.servicesData.categories];

  els.serviceTabs.innerHTML = cats
    .map(
      (c) => `
      <button type="button" class="filter-tab ${state.activeServiceCat === c.id ? "is-active" : ""}" data-srv-cat="${escapeHtml(c.id)}">
        ${escapeHtml(c.label)}
      </button>
    `
    )
    .join("");

  els.serviceTabs.querySelectorAll("[data-srv-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeServiceCat = btn.dataset.srvCat;
      renderServices();
    });
  });

  const visibleItems =
    state.activeServiceCat === "all"
      ? state.servicesData.categories.flatMap((c) => c.items)
      : (state.servicesData.categories.find((c) => c.id === state.activeServiceCat)?.items || []);

  els.servicesRoot.innerHTML = visibleItems
    .map((srv) => {
      const added = (state.quantities[srv.id] || 0) > 0;
      return `
        <article class="service-card">
          <img class="service-img" src="${escapeHtml(srv.image)}" alt="${escapeHtml(srv.name)}" width="640" height="400" loading="lazy" />
          <h3 class="service-title">${escapeHtml(srv.name)}</h3>
          <div class="service-price tabular">
            ${formatFromRub(srv.price)}
            <span class="service-unit">${escapeHtml(srv.unit)}</span>
          </div>
          <p class="service-note">${escapeHtml(srv.note)}</p>
          <button type="button" class="btn btn-secondary-light btn-full service-btn ${added ? "is-added" : ""}" data-add-srv="${escapeHtml(srv.id)}">
            ${icon(added ? "check" : "plus", 16)}
            <span>${added ? "В смете" : "Добавить в смету"}</span>
          </button>
        </article>
      `;
    })
    .join("");

  els.servicesRoot.querySelectorAll("[data-add-srv]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.addSrv;
      if ((state.quantities[id] || 0) > 0) {
        delete state.quantities[id];
      } else {
        state.quantities[id] = 1;
        notify("Услуга добавлена в смету ниже");
      }
      renderServices();
      renderEstimatorBlock();
    });
  });

  if (els.priceNote && state.servicesData.priceNote) {
    els.priceNote.textContent = state.servicesData.priceNote;
  }
}

function renderEstimatorBlock() {
  renderEstimator({
    container: els.estimatorRoot,
    servicesData: state.servicesData,
    state,
    onSelectScenario: (id) => applyScenario(id, false),
    onSelectDistrict: (d) => {
      state.district = d;
      renderEstimatorBlock();
    },
    onChangeQty: (id, delta) => {
      const next = Math.max(0, (state.quantities[id] || 0) + delta);
      if (next === 0) delete state.quantities[id];
      else state.quantities[id] = next;
      renderServices();
      renderEstimatorBlock();
    },
    onToggleDiscount: (checked) => {
      state.vkDiscount = checked;
      renderEstimatorBlock();
    },
    onCommentChange: (val) => {
      state.comment = val;
    },
    onNotify: notify
  });
}

function renderWorks() {
  if (!els.worksRoot || !els.workTabs || !state.worksData) return;
  const works = state.worksData.works || [];
  const cats = ["Все", ...Array.from(new Set(works.map((w) => w.category)))];

  els.workTabs.innerHTML = cats
    .map(
      (c) => `
      <button type="button" class="filter-tab ${state.activeWorkCat === c ? "is-active" : ""}" data-work-cat="${escapeHtml(c)}">
        ${escapeHtml(c)}
      </button>
    `
    )
    .join("");

  els.workTabs.querySelectorAll("[data-work-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeWorkCat = btn.dataset.workCat;
      renderWorks();
    });
  });

  const filtered = state.activeWorkCat === "Все" ? works : works.filter((w) => w.category === state.activeWorkCat);

  els.worksRoot.innerHTML = filtered
    .map(
      (w) => `
      <button type="button" class="work-card" data-open-work="${escapeHtml(w.id)}">
        <img class="work-img" src="${escapeHtml(w.image)}" alt="${escapeHtml(w.title)}" width="640" height="480" loading="lazy" />
        <div class="work-body">
          <span class="work-cat">${escapeHtml(w.category)}</span>
          <h3 class="work-title">${escapeHtml(w.title)}</h3>
          <p class="work-summary">${escapeHtml(w.summary)}</p>
        </div>
      </button>
    `
    )
    .join("");

  els.worksRoot.querySelectorAll("[data-open-work]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = works.find((w) => w.id === btn.dataset.openWork);
      if (!item || !els.modal) return;
      els.modalTitle.textContent = item.title;
      els.modalImg.src = item.image;
      els.modalImg.alt = item.title;
      els.modalDesc.textContent = item.summary;
      els.modal.classList.add("is-open");
      els.modal.setAttribute("aria-hidden", "false");
    });
  });
}

function renderSteps() {
  if (!els.stepsRoot || !state.servicesData) return;
  els.stepsRoot.innerHTML = state.servicesData.steps
    .map(
      (s) => `
      <div class="step-item">
        <div class="step-num tabular">${escapeHtml(s.num)}</div>
        <h3 class="step-title">${escapeHtml(s.title)}</h3>
        <p class="step-text">${escapeHtml(s.text)}</p>
      </div>
    `
    )
    .join("");
}

function renderReviews() {
  if (!els.reviewsRoot || !state.worksData) return;
  els.reviewsRoot.innerHTML = state.worksData.reviews
    .map(
      (r) => `
      <article class="review-card">
        <p class="review-text">«${escapeHtml(r.text)}»</p>
        <div class="review-meta">
          <span class="review-author">${escapeHtml(r.author)}</span>
          <span>${escapeHtml(r.date)}</span>
        </div>
      </article>
    `
    )
    .join("");
}

function renderAll() {
  renderNeeds();
  renderServices();
  renderEstimatorBlock();
  renderWorks();
  renderSteps();
  renderReviews();
}

function wireChrome() {
  if (els.menuBtn && els.mobileNav) {
    const closeNav = () => {
      els.mobileNav.classList.remove("is-open");
      els.menuBtn.setAttribute("aria-expanded", "false");
    };
    els.menuBtn.addEventListener("click", () => {
      const open = !els.mobileNav.classList.contains("is-open");
      els.mobileNav.classList.toggle("is-open", open);
      els.menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    els.mobileNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeNav));
  }

  const closeModal = () => {
    if (!els.modal) return;
    els.modal.classList.remove("is-open");
    els.modal.setAttribute("aria-hidden", "true");
  };
  document.getElementById("work-modal-close")?.addEventListener("click", closeModal);
  els.modal?.addEventListener("click", (e) => {
    if (e.target === els.modal) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
  });
}

async function init() {
  wireChrome();
  try {
    const [servicesResp, worksResp] = await Promise.all([
      fetch(SITE_CONFIG.servicesJsonUrl, { cache: "no-store" }),
      fetch(SITE_CONFIG.worksJsonUrl, { cache: "no-store" })
    ]);
    state.servicesData = await servicesResp.json();
    state.worksData = await worksResp.json();
    renderAll();
  } catch (err) {
    console.error(err);
  }
}

init();
