/*==========================================================================
   PawCare Theme JavaScript
========================================================================== */

/* >>> Initializes mobile navigation header menu functionality <<< */

function initHeaderMenu() {
  const header = document.querySelector("header");

  if (!header || header.dataset.menuInitialized === "true") return;

  header.dataset.menuInitialized = "true";

  const toggle = header.querySelector(".header__toggle");
  const menu = header.querySelector("#PCMenu");

  if (!toggle || !menu) return;

  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open Navigation Menu");
    menu.classList.remove("is-open");
  };

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
    toggle.setAttribute(
      "aria-label",
      isOpen ? "Open Navigation Menu" : "Close Navigation Menu",
    );
    menu.classList.toggle("is-open", !isOpen);
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  document.addEventListener("click", (e) => {
    if (!header.contains(e.target)) {
      closeMenu();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeMenu();
      toggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 700) {
      closeMenu();
    }
  });
}

function initTabs(container = document) {
  const tabContainers = container.querySelectorAll(".pc__tabs");

  tabContainers.forEach((tabWrapper) => {
    if (tabWrapper.dataset.tabsInitialized === "true") return;

    tabWrapper.dataset.tabsInitialized = "true";

    const tabsButtons = Array.from(
      tabWrapper.querySelectorAll('.tab-btn[role="tab"]'),
    );

    const tabsPanels = Array.from(
      tabWrapper.querySelectorAll('.tab-panel[role="tabpanel"]'),
    );

    if (!tabsButtons.length || !tabsPanels.length) return;

    const activateTab = (targetBtn) => {
      const targetPanelId = targetBtn.getAttribute("aria-controls");

      tabsButtons.forEach((btn) => {
        const isSelected = btn === targetBtn;
        btn.classList.toggle("active", isSelected);
        btn.setAttribute("aria-selected", String(isSelected));
      });

      tabsPanels.forEach((panel) => {
        const isMatch = panel.id === targetPanelId;
        panel.classList.toggle("active", isMatch);
        panel.hidden = !isMatch;
      });
    };

    tabsButtons.forEach((btn) => {
      btn.addEventListener("click", () => activateTab(btn));

      btn.addEventListener("keydown", (e) => {
        const currentIndex = tabsButtons.indexOf(btn);
        let nextIndex = null;

        if (e.key === "ArrowRight") {
          nextIndex = (currentIndex + 1) % tabsButtons.length;
        } else if (e.key === "ArrowLeft") {
          nextIndex =
            (currentIndex - 1 + tabsButtons.length) % tabsButtons.length;
        } else if (e.key === "Home") {
          nextIndex = 0;
        } else if (e.key === "End") {
          nextIndex = currentIndex + 1;
        }

        if (nextIndex !== null) {
          e.preventDefault();
          tabsButtons[nextIndex].focus();
          activateTab(tabsButtons[nextIndex]);
        }
      });
    });
  });
}

function initProduct(container = document) {
  const productContainer = container.querySelector(
    '[data-section-type="main-product"]',
  );

  if (!productContainer || productContainer.dataset.pdpInitialized === "true")
    return;

  productContainer.dataset.pdpInitialized = "true";

  // Quantity Stepper
  const qtyInput = productContainer.querySelector('input[name="quantity"]');
  const buttons = productContainer.querySelectorAll(".qtn__btn");

  if (qtyInput && buttons.length >= 2) {
    const minsBtn = buttons[0];
    const plusBtn = buttons[1];

    minsBtn.addEventListener("click", () => {
      qtyInput.value = Math.max(1, (parseInt(qtyInput.value, 10) || 1) - 1);

      qtyInput.dispatchEvent(new Event("change", { bubbles: true }));
    });

    plusBtn.addEventListener("click", () => {
      qtyInput.value = (parseInt(qtyInput.value, 10) || 1) + 1;

      qtyInput.dispatchEvent(new Event("change", { bubbles: true }));
    });

    qtyInput.addEventListener("change", () => {
      qtyInput.value = Math.max(1, parseInt(qtyInput.value, 10) || 1);
    });
  }
}

function initProductRecommendation(container = document) {
  const cards = container.querySelectorAll(".rec__grid article");

  cards.forEach((card) => {
    if (card.dataset.cardInitialized === "true") return;

    card.dataset.cardInitialized = "true";

    const priceEl = card.querySelector(".regular_price");
    const atcBtns = card.querySelector(".act_btn");
    const variantBtns = card.querySelectorAll(".variants__btn");

    // VARIANT - SELECTOR
    variantBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        if (btn.disabled) return;

        variantBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("add-active");

        const variantId = btn.dataset.variantId;
        const varianPrice = btn.dataset.varianPrice;

        if (priceEl && varianPrice) {
          priceEl.textContent = varianPrice;
        }

        if (atcBtns) {
          atcBtns.dataset.variantId = variantId;
          atcBtns.textContent = "Quick Add";
        }
      });
    });

    // QUICK ADD to CART
    if (atcBtns) {
      atcBtns.addEventListener("click", async () => {
        const variantId = atcBtns.dataset.variantId;

        if (!variantId || atcBtns.disabled) return;

        const originalText = atcBtns.textContent;

        atcBtns.disabled = true;
        atcBtns.textContent = "Adding...";

        try {
          const res = await fetch("/cart/add.js", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              id: parseInt(variantId, 10),
              quantity: 1,
            }),
          });

          if (!res.ok) throw new Error("Failed to add to cart.");

          atcBtns.textContent = "Added!";

          if (typeof window.pawcareOpenCart === "function") {
            await window.pawcareOpenCart();
          }
        } catch (error) {
          console.error("Quick Add Error: ", error);
          atcBtns.textContent = "Error";
        } finally {
          setTimeout(() => {
            atcBtns.disabled = false;
            atcBtns.textContent = originalText;
          }, 1200);
        }
      });
    }
  });
}

/*------------------------------------------*/
/* Initializer 
/*------------------------------------------*/

function initAllModules(container = document) {
  initHeaderMenu(container);
  initTabs(container);
  initProduct(container);
  initProductRecommendation(container);
}

// Run when the DOM content is ready
if (document.readyState === "loading") {
  // document.addEventListener("DOMContentLoaded", initHeaderMenu);
  document.addEventListener("DOMContentLoaded", () => initAllModules(document));
} else {
  // initHeaderMenu();
  initAllModules(document);
}

// Re-initialize menu when section re-renders inside Shopify Theme Customizer
document.addEventListener("shopify:section:load", (event) => {
  const header = event.target.querySelector(
    ".pc-header, .site-header, .header",
  );
  if (header) {
    delete header.dataset.menuInitialized;
    // initHeaderMenu();
  }
  event.target.querySelectorAll(".pc__tabs").forEach((tabsWrapper) => {
    delete tabsWrapper.dataset.tabsInitialized;
  });

  initAllModules(event.target);
});

// Auto-switch tab when clicking a block inside

document.addEventListener("shopify:block:select", (event) => {
  const targetTabBtn = event.target.matches('.tab-btn[role="tab"]')
    ? event.target
    : event.target.querySelector(`.tab-btn[role="tab"]`);

  if (targetTabBtn) {
    targetTabBtn.click();
  }
});
