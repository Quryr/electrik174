import { SITE_CONFIG } from "./config/site.js?v=4";
import { escapeHtml, formatFromRub } from "./utils/format.js?v=4";
import { icon } from "./components/icons.js?v=4";
import { OBJECT_PRESETS, createDinSwitchboard } from "./components/dinPanel.js?v=4";
import { mountBeforeAfter } from "./components/beforeAfter.js?v=4";

const state = {
  servicesData: null,
  worksData: null,
  presetId: "preset-shield",
  activeModules: ["mod-input", "mod-light", "mod-rooms", "mod-bath"],
  extraServiceIds: [],
  activePriceCat: "installation",
  activeWorkCat: "Все",
  district: SITE_CONFIG.districts[0],
  vkDiscount: false,
  comment: "",
  toastTimer: null
};

const els = {
  dinRoot: document.getElementById("din-root"),
  priceTabs: document.getElementById("price-tabs"),
  priceLedger: document.getElementById("price-ledger-root"),
  beforeAfterRoot: document.getElementById("before-after-root"),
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

let dinController = null;

function notify(text) {
  if (!els.toast) return;
  els.toast.textContent = text;
  els.toast.classList.add("is-open");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => {
    els.toast.classList.remove("is-open");
  }, 3200);
}

function initDin() {
  dinController = createDinSwitchboard({
    container: els.dinRoot,
    getServicesData: () => state.servicesData,
    getState: () => state,
    onApplyPreset: (presetId) => {
      const p = OBJECT_PRESETS.find((x) => x.id === presetId);
      if (!p) return;
      state.presetId = p.id;
      state.activeModules = [...p.activeIds];
      dinController?.sync();
    },
    onToggleModule: (modId) => {
      if (modId === "mod-input") return;
      state.presetId = "";
      if (state.activeModules.includes(modId)) {
        state.activeModules = state.activeModules.filter((id) => id !== modId);
      } else {
        state.activeModules = [...state.activeModules, modId];
      }
      dinController?.sync();
    },
    onSelectDistrict: (d) => {
      state.district = d;
      dinController?.sync();
    },
    onToggleDiscount: (checked) => {
      state.vkDiscount = checked;
      dinController?.sync();
    },
    onCommentChange: (val) => {
      state.comment = val;
    },
    onRemoveExtra: (srvId) => {
      state.extraServiceIds = state.extraServiceIds.filter((id) => id !== srvId);
      renderPrices();
      dinController?.sync();
    },
    onNotify: notify
  });
}

function renderPrices() {
  if (!els.priceTabs || !els.priceLedger || !state.servicesData) return;
  const cats = state.servicesData.categories || [];
  const activeCat = cats.find((c) => c.id === state.activePriceCat) || cats[0];

  els.priceTabs.innerHTML = cats
    .map(
      (c) => `
      <button type="button" class="arch-chip ${c.id === activeCat.id ? "is-active" : ""}" data-price-cat="${escapeHtml(c.id)}">
        ${escapeHtml(c.label)}
      </button>
    `
    )
    .join("");

  els.priceTabs.querySelectorAll("[data-price-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activePriceCat = btn.dataset.priceCat;
      renderPrices();
    });
  });

  els.priceLedger.innerHTML = activeCat.items
    .map((srv) => {
      const added = state.extraServiceIds.includes(srv.id);
      return `
        <div class="ledger-row">
          <div>
            <div class="ledger-name">${escapeHtml(srv.name)}</div>
            <div class="ledger-note">${escapeHtml(srv.note)}</div>
          </div>
          <div class="ledger-price tabular">${formatFromRub(srv.price)}</div>
          <button
            type="button"
            class="ledger-add ${added ? "is-added" : ""}"
            data-toggle-extra="${escapeHtml(srv.id)}"
            aria-pressed="${added ? "true" : "false"}"
            aria-label="${added ? "Убрать из сметы" : "Добавить в смету"}: ${escapeHtml(srv.name)}"
          >
            ${icon(added ? "check" : "plus", 18)}
          </button>
        </div>
      `;
    })
    .join("");

  els.priceLedger.querySelectorAll("[data-toggle-extra]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.toggleExtra;
      if (state.extraServiceIds.includes(id)) {
        state.extraServiceIds = state.extraServiceIds.filter((x) => x !== id);
      } else {
        state.extraServiceIds = [...state.extraServiceIds, id];
        notify("Добавлено в спецификацию щита выше");
      }
      renderPrices();
      dinController?.sync();
    });
  });
}

function renderWorks() {
  if (!els.workTabs || !els.worksRoot || !state.worksData) return;
  const works = state.worksData.works || [];
  const cats = ["Все", ...Array.from(new Set(works.map((w) => w.category)))];

  els.workTabs.innerHTML = cats
    .map(
      (c) => `
      <button type="button" class="arch-chip ${c === state.activeWorkCat ? "is-active" : ""}" data-work-cat="${escapeHtml(c)}">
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

  const visible =
    state.activeWorkCat === "Все" ? works : works.filter((w) => w.category === state.activeWorkCat);

  els.worksRoot.innerHTML = visible
    .map(
      (w, idx) => `
      <button type="button" class="work-tile ${idx === 0 && state.activeWorkCat === "Все" ? "is-featured" : ""}" data-open-work="${escapeHtml(w.id)}">
        <div class="work-tile-img-wrap">
          <img class="work-tile-img" src="${escapeHtml(w.image)}" alt="${escapeHtml(w.title)}" width="800" height="600" loading="lazy" />
        </div>
        <span class="work-tile-cat">${escapeHtml(w.category)}</span>
        <h3 class="work-tile-title">${escapeHtml(w.title)}</h3>
        <p class="work-tile-desc">${escapeHtml(w.summary)}</p>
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

function renderProcessAndReviews() {
  if (els.stepsRoot && state.servicesData) {
    els.stepsRoot.innerHTML = state.servicesData.steps
      .map(
        (s) => `
        <div class="step-col">
          <div class="step-index tabular">${escapeHtml(s.num)}</div>
          <h3 class="step-title">${escapeHtml(s.title)}</h3>
          <p class="step-desc">${escapeHtml(s.text)}</p>
        </div>
      `
      )
      .join("");
  }

  if (els.reviewsRoot && state.worksData) {
    els.reviewsRoot.innerHTML = state.worksData.reviews
      .map(
        (r) => `
        <article class="review-item">
          <p class="review-quote">«${escapeHtml(r.text)}»</p>
          <div class="review-foot">
            <span class="review-name">${escapeHtml(r.author)}</span>
            <span>${escapeHtml(r.date)}</span>
          </div>
        </article>
      `
      )
      .join("");
  }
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

  mountBeforeAfter(els.beforeAfterRoot, () => {
    const shieldPreset = OBJECT_PRESETS.find((x) => x.id === "preset-shield");
    if (shieldPreset) {
      state.presetId = shieldPreset.id;
      state.activeModules = [...shieldPreset.activeIds];
      dinController?.sync();
    }
    document.getElementById("din-panel")?.scrollIntoView({ behavior: "smooth" });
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
    initDin();
    renderPrices();
    renderWorks();
    renderProcessAndReviews();
  } catch (err) {
    console.error(err);
  }
}

init();
