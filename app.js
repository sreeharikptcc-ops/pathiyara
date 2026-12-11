/**
 * Pathiyara Tiles & Sanitaries — Interactive UI, Catalogue Mega-Dropdown,
 * PDF Viewer Modal, Showroom Video Switcher, Tile Calculator & Enquiry Builder
 */

(function () {
  const data = window.PATHIYARA_DATA;
  if (!data) return;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ------------------------------------------------------------------------
     1. Populate Separate Catalogue Mega-Dropdown & Mobile Accordion
     ------------------------------------------------------------------------ */
  function renderCatalogueDropdown() {
    const megaGrid = $("#catalogueMegaGrid");
    const mobilePanel = $("#mobileCataloguePanel");
    const footerCatalogues = $("#footerCatalogues");

    if (megaGrid) {
      megaGrid.innerHTML = data.catalogueGroups
        .map((group) => {
          const items = data.catalogues.filter((c) => c.group === group.id);
          return `
            <div class="mega-col">
              <div class="mega-col__heading">
                <span>${group.label}</span>
                <span>${items.length}</span>
              </div>
              <div class="mega-list">
                ${items
                  .map(
                    (cat) => `
                    <button type="button" class="mega-item" data-open-catalogue="${cat.id}" role="menuitem">
                      <div>
                        <span class="mega-item__name">${cat.title}</span>
                        <span class="mega-item__meta">${cat.brand} · ${cat.sizeLabel}</span>
                      </div>
                      <span class="mega-item__action">View</span>
                    </button>
                  `
                  )
                  .join("")}
              </div>
            </div>
          `;
        })
        .join("");
    }

    if (mobilePanel) {
      mobilePanel.innerHTML = data.catalogues
        .map(
          (cat) => `
          <button type="button" class="mega-item" data-open-catalogue="${cat.id}">
            <div>
              <span class="mega-item__name">${cat.title}</span>
              <span class="mega-item__meta">${cat.brand} · ${cat.sizeLabel}</span>
            </div>
            <span class="mega-item__action">PDF</span>
          </button>
        `
        )
        .join("");
    }

    if (footerCatalogues) {
      footerCatalogues.innerHTML = data.catalogues
        .slice(0, 5)
        .map(
          (cat) => `
          <li>
            <button type="button" data-open-catalogue="${cat.id}" style="color: inherit; text-align: left;">
              ${cat.title}
            </button>
          </li>
        `
        )
        .join("");
    }
  }

  /* ------------------------------------------------------------------------
     2. Dropdown Toggle Behavior (Hover + Click + Escape + Outside Click)
     ------------------------------------------------------------------------ */
  function initCatalogueDropdown() {
    const wrap = $("#catalogueDropdownWrap");
    const btn = $("#catalogueDropdownBtn");
    const megaAll = $("#megaViewAllBtn");
    if (!wrap || !btn) return;

    let closeTimer = null;

    const openMenu = () => {
      clearTimeout(closeTimer);
      wrap.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
    };

    const closeMenu = () => {
      wrap.classList.remove("open");
      btn.setAttribute("aria-expanded", "false");
    };

    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      if (wrap.classList.contains("open")) closeMenu();
      else openMenu();
    });

    wrap.addEventListener("mouseenter", () => {
      if (window.innerWidth > 920) openMenu();
    });

    wrap.addEventListener("mouseleave", () => {
      if (window.innerWidth > 920) {
        closeTimer = setTimeout(closeMenu, 180);
      }
    });

    document.addEventListener("click", (e) => {
      if (!wrap.contains(e.target)) closeMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });

    if (megaAll) {
      megaAll.addEventListener("click", () => closeMenu());
    }
  }

  /* ------------------------------------------------------------------------
     3. Mobile Drawer & Accordion
     ------------------------------------------------------------------------ */
  function initMobileMenu() {
    const menuBtn = $("#mobileMenuBtn");
    const drawer = $("#mobileDrawer");
    const acc = $("#mobileCatalogueAccordion");
    const accToggle = $("#mobileCatalogueToggle");

    if (!menuBtn || !drawer) return;

    const toggleDrawer = (forceClose = false) => {
      const willOpen = forceClose ? false : !drawer.classList.contains("open");
      drawer.classList.toggle("open", willOpen);
      menuBtn.setAttribute("aria-expanded", String(willOpen));
      drawer.setAttribute("aria-hidden", String(!willOpen));
      document.body.style.overflow = willOpen ? "hidden" : "";
    };

    menuBtn.addEventListener("click", () => toggleDrawer(false));

    $$(".mobile-nav-link", drawer).forEach((link) => {
      link.addEventListener("click", () => toggleDrawer(true));
    });

    if (acc && accToggle) {
      accToggle.addEventListener("click", () => {
        const isOpen = acc.classList.toggle("open");
        accToggle.setAttribute("aria-expanded", String(isOpen));
      });
    }
  }

  /* ------------------------------------------------------------------------
     4. Render Brands, Collections, Digital Catalogues & Buying Guide
     ------------------------------------------------------------------------ */
  function renderBrands() {
    const grid = $("#brandsGrid");
    if (!grid) return;
    grid.innerHTML = data.brands
      .map(
        (b) => `
        <div class="brand-chip">
          <div class="brand-chip__name">${b.name}</div>
          <div class="brand-chip__tag">${b.tag}</div>
        </div>
      `
      )
      .join("");
  }

  function renderCollections(filter = "all") {
    const grid = $("#collectionsGrid");
    if (!grid) return;
    const list =
      filter === "all"
        ? data.collections
        : data.collections.filter((item) => item.category === filter);

    grid.innerHTML = list
      .map(
        (col) => `
        <article class="collection-card">
          <div class="collection-card__media">
            <img src="${col.image}" alt="${col.title}" loading="lazy" />
            <span class="collection-card__num">${col.number}</span>
          </div>
          <div class="collection-card__body">
            <span class="collection-card__sub">${col.subtitle}</span>
            <h3 class="collection-card__title">${col.title}</h3>
            <p class="collection-card__desc">${col.description}</p>
            <div class="collection-card__specs">
              ${col.specs.map((s) => `<span class="spec-tag">${s}</span>`).join("")}
            </div>
            <div class="collection-card__footer">
              <button type="button" class="btn btn--dark btn--sm" data-open-catalogue="${col.catalogueId}">
                View Catalogue
              </button>
              <a href="#contact" class="btn btn--outline-dark btn--sm">Enquire</a>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderCatalogues(group = "all") {
    const grid = $("#cataloguesGrid");
    if (!grid) return;
    const list =
      group === "all"
        ? data.catalogues
        : data.catalogues.filter((c) => c.group === group);

    grid.innerHTML = list
      .map(
        (cat) => `
        <article class="catalogue-card">
          <div class="catalogue-card__top">
            <span class="catalogue-card__brand">${cat.brand}</span>
            <span class="catalogue-card__badge">${cat.badge}</span>
          </div>
          <h3 class="catalogue-card__title">${cat.title}</h3>
          <p class="catalogue-card__sub">${cat.subtitle}</p>
          <ul class="catalogue-card__highlights">
            ${cat.highlights.map((h) => `<li>${h}</li>`).join("")}
          </ul>
          <div class="catalogue-card__actions">
            <span class="catalogue-card__size">PDF · ${cat.sizeLabel}</span>
            <div class="catalogue-card__btns">
              <button type="button" class="btn btn--primary btn--sm" data-open-catalogue="${cat.id}">
                Preview
              </button>
              <a href="${cat.file}" download class="btn btn--outline-light btn--sm">
                Download
              </a>
            </div>
          </div>
        </article>
      `
      )
      .join("");
  }

  function renderBuyingGuide() {
    const grid = $("#guideGrid");
    if (!grid) return;
    grid.innerHTML = data.buyingGuide
      .map(
        (item) => `
        <article class="guide-card">
          <div class="guide-card__img">
            <img src="${item.image}" alt="${item.title}" loading="lazy" />
          </div>
          <div class="guide-card__body">
            <span class="guide-card__step">TIP ${item.step}</span>
            <h3 class="guide-card__title">${item.title}</h3>
            <p class="guide-card__ml">${item.mlQuote}</p>
            <p class="guide-card__desc">${item.description}</p>
          </div>
        </article>
      `
      )
      .join("");
  }

  /* ------------------------------------------------------------------------
     5. Interactive PDF Modal Viewer
     ------------------------------------------------------------------------ */
  function initPdfModal() {
    const modal = $("#pdfModal");
    const frame = $("#pdfModalFrame");
    const titleEl = $("#pdfModalTitle");
    const subEl = $("#pdfModalSubtitle");
    const switcher = $("#pdfModalSwitcher");
    const newTabBtn = $("#pdfModalNewTab");
    const downloadBtn = $("#pdfModalDownload");
    const closeBtn = $("#pdfModalClose");

    if (!modal || !frame || !switcher) return;

    switcher.innerHTML = data.catalogues
      .map((c) => `<option value="${c.id}">${c.title} (${c.sizeLabel})</option>`)
      .join("");

    const loadCatalogue = (id) => {
      const cat = data.catalogues.find((c) => c.id === id) || data.catalogues[0];
      if (!cat) return;
      titleEl.textContent = cat.title;
      subEl.textContent = `${cat.brand} · ${cat.subtitle} (${cat.sizeLabel})`;
      switcher.value = cat.id;
      frame.src = cat.file;
      newTabBtn.href = cat.file;
      downloadBtn.href = cat.file;
    };

    const openModal = (id) => {
      loadCatalogue(id);
      modal.classList.add("open");
      document.body.style.overflow = "hidden";
      const megaWrap = $("#catalogueDropdownWrap");
      if (megaWrap) megaWrap.classList.remove("open");
      const mobileDrawer = $("#mobileDrawer");
      if (mobileDrawer) mobileDrawer.classList.remove("open");
    };

    const closeModal = () => {
      modal.classList.remove("open");
      frame.src = "about:blank";
      document.body.style.overflow = "";
    };

    document.addEventListener("click", (e) => {
      const trigger = e.target.closest("[data-open-catalogue]");
      if (trigger) {
        e.preventDefault();
        openModal(trigger.getAttribute("data-open-catalogue"));
      }
    });

    switcher.addEventListener("change", (e) => loadCatalogue(e.target.value));
    closeBtn.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && modal.classList.contains("open")) closeModal();
    });
  }

  /* ------------------------------------------------------------------------
     6. Filter Tabs (Collections & Catalogues) + Video Switcher
     ------------------------------------------------------------------------ */
  function initFiltersAndVideo() {
    $$("#collectionFilters .filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$("#collectionFilters .filter-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderCollections(btn.dataset.filter);
      });
    });

    $$("#catalogueFilters .filter-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$("#catalogueFilters .filter-pill").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderCatalogues(btn.dataset.group);
      });
    });

    const videoEl = $("#showroomVideoPlayer");
    $$(".video-tab").forEach((tab) => {
      tab.addEventListener("click", () => {
        if (!videoEl) return;
        $$(".video-tab").forEach((t) => t.classList.remove("active"));
        tab.classList.add("active");
        const src = tab.dataset.video;
        videoEl.pause();
        videoEl.querySelector("source").src = src;
        videoEl.load();
        videoEl.play().catch(() => {});
      });
    });
  }

  /* ------------------------------------------------------------------------
     8. Enquiry Form -> Formatted WhatsApp Message
     ------------------------------------------------------------------------ */
  function initEnquiryForm() {
    const form = $("#enquiryForm");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = $("#eqName").value.trim();
      const phone = $("#eqPhone").value.trim();
      const interest = $("#eqInterest").value;
      const area = $("#eqArea").value.trim();
      const notes = $("#eqNotes").value.trim();

      const msg = [
        "Hello Pathiyara Tiles & Sanitaries (Urakam, Thrissur),",
        `Name: ${name}`,
        `Phone: ${phone}`,
        `Interested In: ${interest}`,
        area ? `Approx. Area/Qty: ${area}` : null,
        notes ? `Details: ${notes}` : null
      ]
        .filter(Boolean)
        .join("\n");

      window.open(
        `https://wa.me/${data.business.phoneRaw}?text=${encodeURIComponent(msg)}`,
        "_blank",
        "noopener"
      );
    });
  }

  /* ------------------------------------------------------------------------
     9. Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  function initScrollHeader() {
    const header = $("#siteHeader");
    if (!header) return;
    const onScroll = () => {
      header.classList.toggle("scrolled", window.scrollY > 24);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  /* Boot */
  renderCatalogueDropdown();
  renderBrands();
  renderCollections("all");
  renderCatalogues("all");
  renderBuyingGuide();
  initCatalogueDropdown();
  initMobileMenu();
  initPdfModal();
  initFiltersAndVideo();
  initEnquiryForm();
  initScrollHeader();
})();
