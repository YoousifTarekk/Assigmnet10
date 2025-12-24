document.addEventListener("DOMContentLoaded", () => {
  const root = document.documentElement;
  const body = document.body;

  // Theme toggle
  const themeToggleButton = document.getElementById("theme-toggle-button");
  const storedTheme = window.localStorage.getItem("theme");
  const prefersDark =
    window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;

  const setTheme = (isDark) => {
    root.classList.toggle("dark", isDark);
    if (themeToggleButton) {
      themeToggleButton.setAttribute("aria-pressed", String(isDark));
    }
    window.localStorage.setItem("theme", isDark ? "dark" : "light");
  };

  const initialDark =
    storedTheme !== null
      ? storedTheme === "dark"
      : root.classList.contains("dark") || prefersDark;
  setTheme(initialDark);

  if (themeToggleButton) {
    themeToggleButton.addEventListener("click", () => {
      setTheme(!root.classList.contains("dark"));
    });
  }

  // Navbar scroll spy
  const navLinks = Array.from(
    document.querySelectorAll(".nav-links a[href^=\"#\"]")
  );
  const linkData = navLinks
    .map((link) => {
      const href = link.getAttribute("href");
      const id = href ? href.slice(1) : "";
      const section = id ? document.getElementById(id) : null;
      return { link, id, section };
    })
    .filter((item) => item.section);

  if (linkData.length) {
    const activeClasses = ["active"];

    const setActiveById = (id) => {
      linkData.forEach(({ link }) => link.classList.remove(...activeClasses));
      const match = linkData.find((item) => item.id === id);
      if (match) {
        match.link.classList.add(...activeClasses);
      }
    };

    const sortedSections = [...linkData].sort(
      (a, b) => a.section.offsetTop - b.section.offsetTop
    );

    const setActiveByPosition = () => {
      const marker = window.scrollY + window.innerHeight * 0.4;
      let current = sortedSections[0].id;

      for (const item of sortedSections) {
        if (item.section.offsetTop <= marker) {
          current = item.id;
        } else {
          break;
        }
      }

      setActiveById(current);
    };

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          const visibleEntries = entries.filter((entry) => entry.isIntersecting);
          if (!visibleEntries.length) {
            return;
          }

          visibleEntries.sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top
          );
          setActiveById(visibleEntries[0].target.id);
        },
        {
          rootMargin: "-40% 0px -55% 0px",
          threshold: 0.01,
        }
      );

      linkData.forEach(({ section }) => observer.observe(section));
    } else {
      window.addEventListener("scroll", setActiveByPosition, { passive: true });
    }

    window.addEventListener("hashchange", () => {
      const id = window.location.hash.replace("#", "");
      if (id) {
        setActiveById(id);
      }
    });

    setActiveByPosition();
  }

  // Portfolio tabs
  const portfolioFilters = Array.from(
    document.querySelectorAll(".portfolio-filter")
  );
  const portfolioItems = Array.from(
    document.querySelectorAll(".portfolio-item")
  );
  const activeFilterButton = portfolioFilters.find((btn) =>
    btn.classList.contains("active")
  );
  const inactiveFilterButton = portfolioFilters.find(
    (btn) => !btn.classList.contains("active")
  );
  const activeFilterClasses = activeFilterButton
    ? activeFilterButton.className
    : "";
  const inactiveFilterClasses = inactiveFilterButton
    ? inactiveFilterButton.className
    : activeFilterClasses.replace(" active", "");

  const setPortfolioFilter = (filterValue) => {
    portfolioFilters.forEach((button) => {
      const isActive = button.dataset.filter === filterValue;
      button.className = isActive ? activeFilterClasses : inactiveFilterClasses;
      button.setAttribute("aria-pressed", String(isActive));
      button.classList.toggle("active", isActive);
    });

    portfolioItems.forEach((item) => {
      const matches =
        filterValue === "all" || item.dataset.category === filterValue;
      item.classList.toggle("hidden", !matches);
    });
  };

  if (portfolioFilters.length && portfolioItems.length) {
    portfolioFilters.forEach((button) => {
      button.addEventListener("click", () => {
        setPortfolioFilter(button.dataset.filter || "all");
      });
    });
    setPortfolioFilter(
      (activeFilterButton && activeFilterButton.dataset.filter) || "all"
    );
  }

  // Testimonials carousel
  const carousel = document.getElementById("testimonials-carousel");
  const testimonialCards = carousel
    ? Array.from(carousel.querySelectorAll(".testimonial-card"))
    : [];
  const carouselIndicators = Array.from(
    document.querySelectorAll(".carousel-indicator")
  );
  const nextTestimonial = document.getElementById("next-testimonial");
  const prevTestimonial = document.getElementById("prev-testimonial");

  if (carousel && testimonialCards.length) {
    let currentIndex = 0;

    const getItemsPerView = () => {
      if (window.matchMedia("(min-width: 1024px)").matches) {
        return 3;
      }
      if (window.matchMedia("(min-width: 640px)").matches) {
        return 2;
      }
      return 1;
    };

    const updateIndicators = (index, maxIndex) => {
      if (!carouselIndicators.length) {
        return;
      }
      const safeIndex = Math.min(index, carouselIndicators.length - 1, maxIndex);
      carouselIndicators.forEach((indicator, indicatorIndex) => {
        const isActive = indicatorIndex === safeIndex;
        indicator.classList.toggle("bg-accent", isActive);
        indicator.setAttribute("aria-selected", String(isActive));
      });
    };

    const updateCarousel = (index) => {
      const itemsPerView = getItemsPerView();
      const maxIndex = Math.max(0, testimonialCards.length - itemsPerView);
      const nextIndex = Math.min(Math.max(index, 0), maxIndex);
      const cardWidth = carousel.clientWidth / itemsPerView;
      const isRtl = root.getAttribute("dir") === "rtl";
      const offset = cardWidth * nextIndex * (isRtl ? 1 : -1);

      carousel.style.transform = `translateX(${offset}px)`;
      currentIndex = nextIndex;
      updateIndicators(currentIndex, maxIndex);
    };

    if (carouselIndicators.length) {
      carouselIndicators.forEach((indicator) => {
        indicator.addEventListener("click", () => {
          const targetIndex = Number(indicator.dataset.index || "0");
          updateCarousel(targetIndex);
        });
      });
    }

    if (nextTestimonial) {
      nextTestimonial.addEventListener("click", () => {
        updateCarousel(currentIndex + 1);
      });
    }

    if (prevTestimonial) {
      prevTestimonial.addEventListener("click", () => {
        updateCarousel(currentIndex - 1);
      });
    }

    window.addEventListener("resize", () => {
      updateCarousel(currentIndex);
    });

    updateCarousel(0);
  }

  // Settings sidebar
  const settingsToggle = document.getElementById("settings-toggle");
  const settingsSidebar = document.getElementById("settings-sidebar");
  const closeSettings = document.getElementById("close-settings");

  const setSettingsOpen = (isOpen) => {
    if (!settingsSidebar || !settingsToggle) {
      return;
    }
    settingsSidebar.classList.toggle("translate-x-full", !isOpen);
    settingsSidebar.classList.toggle("translate-x-0", isOpen);
    settingsSidebar.setAttribute("aria-hidden", String(!isOpen));
    settingsToggle.setAttribute("aria-expanded", String(isOpen));
  };

  if (settingsToggle && settingsSidebar) {
    settingsToggle.addEventListener("click", () => {
      const isOpen = settingsToggle.getAttribute("aria-expanded") === "true";
      setSettingsOpen(!isOpen);
    });
  }

  if (closeSettings) {
    closeSettings.addEventListener("click", () => {
      setSettingsOpen(false);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      setSettingsOpen(false);
    }
  });

  // Font switcher
  const fontOptions = Array.from(document.querySelectorAll(".font-option"));
  const fontMap = {
    alexandria: "font-alexandria",
    tajawal: "font-tajawal",
    cairo: "font-cairo",
  };
  const defaultFont = "tajawal";

  const setFont = (fontKey) => {
    const fontClass = fontMap[fontKey];
    if (!fontClass) {
      return;
    }
    Object.values(fontMap).forEach((className) =>
      body.classList.remove(className)
    );
    body.classList.add(fontClass);

    fontOptions.forEach((button) => {
      const isActive = button.dataset.font === fontKey;
      button.classList.toggle("active", isActive);
      button.setAttribute("aria-checked", String(isActive));
    });

    window.localStorage.setItem("font", fontKey);
  };

  if (fontOptions.length) {
    fontOptions.forEach((button) => {
      button.addEventListener("click", () => {
        setFont(button.dataset.font || defaultFont);
      });
    });

    const storedFont = window.localStorage.getItem("font");
    setFont(storedFont || defaultFont);
  }

  // Color themes
  const colorsGrid = document.getElementById("theme-colors-grid");
  const resetSettingsButton = document.getElementById("reset-settings");
  const defaultColors = {
    id: "default",
    primary: "#6366f1",
    secondary: "#8b5cf6",
    accent: "#a855f7",
  };
  const colorThemes = [
    defaultColors,
    { id: "ocean", primary: "#0ea5e9", secondary: "#38bdf8", accent: "#06b6d4" },
    { id: "emerald", primary: "#10b981", secondary: "#22c55e", accent: "#14b8a6" },
    { id: "sunset", primary: "#f97316", secondary: "#f43f5e", accent: "#fb7185" },
    { id: "violet", primary: "#8b5cf6", secondary: "#6366f1", accent: "#ec4899" },
    { id: "rose", primary: "#ef4444", secondary: "#f97316", accent: "#f59e0b" },
  ];

  const applyColorTheme = (theme) => {
    root.style.setProperty("--color-primary", theme.primary);
    root.style.setProperty("--color-secondary", theme.secondary);
    root.style.setProperty("--color-accent", theme.accent);
    window.localStorage.setItem("themeColors", theme.id);
  };

  const renderColorOptions = () => {
    if (!colorsGrid) {
      return;
    }

    colorsGrid.innerHTML = "";
    colorThemes.forEach((theme) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className =
        "theme-color-btn w-11 h-11 rounded-full border-2 border-slate-200 dark:border-slate-700 flex items-center justify-center transition-transform duration-300 hover:scale-110";
      button.dataset.theme = theme.id;
      button.setAttribute("aria-label", `Theme ${theme.id}`);
      button.style.background = `linear-gradient(135deg, ${theme.primary}, ${theme.secondary})`;

      const indicator = document.createElement("span");
      indicator.className = "w-3 h-3 rounded-full bg-white/90 opacity-0";
      button.appendChild(indicator);

      button.addEventListener("click", () => {
        applyColorTheme(theme);
        setActiveColor(theme.id);
      });

      colorsGrid.appendChild(button);
    });
  };

  const setActiveColor = (themeId) => {
    if (!colorsGrid) {
      return;
    }
    const buttons = Array.from(colorsGrid.querySelectorAll(".theme-color-btn"));
    buttons.forEach((button) => {
      const isActive = button.dataset.theme === themeId;
      button.classList.toggle("ring-2", isActive);
      button.classList.toggle("ring-primary", isActive);
      button.classList.toggle("ring-offset-2", isActive);
      button.classList.toggle("ring-offset-slate-900", isActive);
      button.querySelector("span")?.classList.toggle("opacity-100", isActive);
      button.querySelector("span")?.classList.toggle("opacity-0", !isActive);
    });
  };

  if (colorsGrid) {
    renderColorOptions();
    const storedThemeId = window.localStorage.getItem("themeColors");
    const selectedTheme =
      colorThemes.find((theme) => theme.id === storedThemeId) || defaultColors;
    applyColorTheme(selectedTheme);
    setActiveColor(selectedTheme.id);
  }

  if (resetSettingsButton) {
    resetSettingsButton.addEventListener("click", () => {
      applyColorTheme(defaultColors);
      setActiveColor(defaultColors.id);
      setFont(defaultFont);
    });
  }

  // Scroll to top
  const scrollToTopButton = document.getElementById("scroll-to-top");

  if (scrollToTopButton) {
    const toggleScrollButton = () => {
      const isVisible = window.scrollY > 400;
      scrollToTopButton.classList.toggle("opacity-0", !isVisible);
      scrollToTopButton.classList.toggle("invisible", !isVisible);
      scrollToTopButton.classList.toggle("opacity-100", isVisible);
      scrollToTopButton.classList.toggle("visible", isVisible);
    };

    window.addEventListener("scroll", toggleScrollButton, { passive: true });
    toggleScrollButton();

    scrollToTopButton.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
});
