(function () {
  "use strict";

  const data = window.HERMES_DATA;
  const originalText = new Map(
    Array.from(document.querySelectorAll("[data-i18n]"))
      .map((element) => [element.dataset.i18n, element.tagName === "INPUT" ? element.placeholder : element.innerHTML])
  );
  const state = {
    language: localStorage.getItem("hermes-lang") || "he",
    filter: "all",
    search: ""
  };

  if (!["he", "en", "ru"].includes(state.language)) state.language = "he";

  const t = (key) => {
    if (state.language === "he") return data.translations.he?.[key] || originalText.get(key) || key;
    const language = data.translations[state.language] || {};
    return language[key] || originalText.get(key) || data.translations.he?.[key] || key;
  };

  const productText = (product, field) => product[field]?.[state.language] || product[field]?.he || "";

  function setLanguage(language) {
    state.language = language;
    localStorage.setItem("hermes-lang", language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === "he" ? "rtl" : "ltr";
    document.querySelectorAll("[data-lang]").forEach((button) => {
      button.classList.toggle("active", button.dataset.lang === language);
    });
    document.querySelectorAll("[data-i18n]").forEach((element) => {
      const value = t(element.dataset.i18n);
      if (element.tagName === "INPUT") element.placeholder = value;
      else element.innerHTML = value;
    });
    renderFeatured();
    renderCatalog();
    renderFlow();
  }

  function renderFeatured() {
    const root = document.getElementById("featured-products");
    if (!root) return;
    root.innerHTML = data.products.filter((product) => product.featured).slice(0, 3).map(productCard).join("");
  }

  function productCard(product) {
    const category = product.categories[0] || "product";
    return `
      <article class="product-card">
        <a href="products.html#product-${product.id}" class="product-card__image">
          <img src="${product.image}" alt="${productText(product, "name")}" loading="lazy">
          <span>${category === "salmon" ? (state.language === "he" ? "×¡×œ×ž×•×Ÿ" : category.toUpperCase()) : (state.language === "he" ? "×ž×•×¦×¨ ×ž×¢×•×©×Ÿ" : category.toUpperCase())}</span>
        </a>
        <div class="product-card__body">
          <p class="product-card__number">${String(product.id).padStart(2, "0")}</p>
          <h3>${productText(product, "name")}</h3>
          <p>${productText(product, "description")}</p>
          <button class="product-link" type="button" data-product="${product.id}"><span>${t("productDescription")}</span> â†</button>
        </div>
      </article>`;
  }

  function renderCatalog() {
    const root = document.getElementById("catalog-grid");
    if (!root) return;
    const search = state.search.trim().toLocaleLowerCase();
    const products = data.products.filter((product) => {
      const categoryMatch = state.filter === "all" || product.categories.includes(state.filter);
      const haystack = `${productText(product, "name")} ${productText(product, "description")}`.toLocaleLowerCase();
      return categoryMatch && (!search || haystack.includes(search));
    });
    root.innerHTML = products.map(productCard).join("");
    document.getElementById("no-results").hidden = products.length > 0;
  }

  function renderFlow() {
    const root = document.getElementById("flow-route");
    if (!root) return;
    root.innerHTML = data.process.map((step, index) => `
      <article class="flow-step">
        <div class="flow-step__point"><span>${String(index + 1).padStart(2, "0")}</span></div>
        <h3>${productText(step, "title")}</h3>
        <p>${productText(step, "text")}</p>
      </article>
    `).join("");
  }

  function openProduct(id) {
    const product = data.products.find((item) => item.id === Number(id));
    const dialog = document.getElementById("product-dialog");
    if (!product || !dialog) return;
    const content = document.getElementById("dialog-content");
    const fields = [
      ["sku", "sku"],
      ["barcode", "barcode"],
      ["kosher", "kosher"],
      ["weight", "weight"]
    ];
    content.innerHTML = `
      <div class="dialog-product">
        <div class="dialog-product__image"><img src="${product.image}" alt="${productText(product, "name")}"></div>
        <div class="dialog-product__copy">
          <p class="eyebrow">${state.language === "he" ? "×ž×•×¦×¨ ×œ×”×¨×ž×¡ ×¤×¨×ž×™×•×" : "HERMES PREMIUM PRODUCT"}</p>
          <h2>${productText(product, "name")}</h2>
          <p>${productText(product, "description")}</p>
          <dl>${fields.map(([label, field]) => `<div><dt>${t(label)}</dt><dd>${product[field] || t("pending")}</dd></div>`).join("")}</dl>
          <a class="button button--gold" href="index.html?product=${product.id}#contact">${t("productInquiry")}</a>
        </div>
      </div>`;
    dialog.showModal();
  }

  document.addEventListener("click", (event) => {
    const languageButton = event.target.closest("[data-lang]");
    if (languageButton) setLanguage(languageButton.dataset.lang);
    const productButton = event.target.closest("[data-product]");
    if (productButton) openProduct(productButton.dataset.product);
    const filterButton = event.target.closest("[data-filter]");
    if (filterButton) {
      state.filter = filterButton.dataset.filter;
      document.querySelectorAll("[data-filter]").forEach((button) => button.classList.toggle("active", button === filterButton));
      renderCatalog();
    }
  });

  document.querySelector(".menu-button")?.addEventListener("click", (event) => {
    const button = event.currentTarget;
    const open = button.getAttribute("aria-expanded") === "true";
    button.setAttribute("aria-expanded", String(!open));
    document.querySelector(".site-nav")?.classList.toggle("open", !open);
  });

  document.querySelector(".dialog-close")?.addEventListener("click", () => document.getElementById("product-dialog")?.close());
  document.getElementById("product-dialog")?.addEventListener("click", (event) => {
    if (event.target === event.currentTarget) event.currentTarget.close();
  });

  document.getElementById("product-search")?.addEventListener("input", (event) => {
    state.search = event.target.value;
    renderCatalog();
  });

  document.querySelectorAll("#year").forEach((element) => element.textContent = String(new Date().getFullYear()));
  setLanguage(state.language);

  const productHash = location.hash.match(/^#product-(\d+)$/);
  if (productHash) setTimeout(() => openProduct(productHash[1]), 0);
})();

