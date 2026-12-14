/**
 * ============================================================================
 * KAJAL GUPTA PORTFOLIO — INTERACTIVE RENDERER & UI CONTROLLER
 * ============================================================================
 * Reads all editable data from window.PORTFOLIO_CONTENT (js/content.js).
 */

(() => {
  "use strict";

  const content = window.PORTFOLIO_CONTENT;
  if (!content) {
    console.error("PORTFOLIO_CONTENT not found. Ensure js/content.js loads before js/main.js.");
    return;
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------------
     SVG Icon Registry (no external icon library needed)
     ------------------------------------------------------------------------ */
  const ICONS = {
    code: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`,
    terminal: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>`,
    database: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><ellipse cx="12" cy="5" rx="9" ry="3"></ellipse><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"></path><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"></path></svg>`,
    wrench: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"></path></svg>`,
    cpu: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="2"></rect><rect x="9" y="9" width="6" height="6"></rect><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"></path></svg>`,
    sparkles: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z"></path></svg>`,
    mail: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"></rect><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path></svg>`,
    pin: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
    user: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>`,
    filter: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"></polygon></svg>`,
    chevronDown: `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>`,
  };

  function el(tag, className, textContent) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (textContent !== undefined) node.textContent = textContent;
    return node;
  }

  function createFilterDropdown({ mount, items, activeKey, onSelect }) {
    if (!mount) return;
    if (mount._cleanupFilterListener) {
      mount._cleanupFilterListener();
      mount._cleanupFilterListener = null;
    }

    mount.innerHTML = "";
    const wrap = el("div", "filter-dropdown");
    const activeItem = items.find((item) => item.key === activeKey) || items[0];

    const trigger = el("button", "filter-icon-btn");
    trigger.type = "button";
    trigger.setAttribute("aria-haspopup", "menu");
    trigger.setAttribute("aria-expanded", "false");
    trigger.innerHTML = `${ICONS.filter}<span>${activeItem ? activeItem.label : "Filter"}</span>${ICONS.chevronDown}`;

    const menu = el("div", "filter-menu");
    menu.setAttribute("role", "menu");
    menu.hidden = true;

    const closeMenu = () => {
      menu.hidden = true;
      trigger.setAttribute("aria-expanded", "false");
    };

    items.forEach((item) => {
      const option = el("button", "filter-menu-item");
      option.type = "button";
      option.setAttribute("role", "menuitemradio");
      option.setAttribute("aria-checked", String(item.key === activeKey));
      option.textContent = item.label;
      option.addEventListener("click", () => {
        closeMenu();
        onSelect(item.key);
      });
      menu.appendChild(option);
    });

    trigger.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = menu.hidden;
      document.querySelectorAll(".filter-menu").forEach((m) => {
        m.hidden = true;
        m.previousElementSibling?.setAttribute("aria-expanded", "false");
      });
      menu.hidden = !willOpen;
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    const onDocClick = (event) => {
      if (!wrap.contains(event.target)) {
        closeMenu();
      }
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape" && !menu.hidden) {
        closeMenu();
        trigger.focus();
      }
    };

    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    mount._cleanupFilterListener = () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };

    wrap.appendChild(trigger);
    wrap.appendChild(menu);
    mount.appendChild(wrap);
  }

  /* ------------------------------------------------------------------------
     1. DARK / LIGHT THEME TOGGLE (Follows system preference + localStorage)
     ------------------------------------------------------------------------ */
  function initThemeToggle() {
    const colorMeta = document.querySelector('meta[name="color-scheme"]');
    const themeToggle = document.getElementById("themeToggle");
    const darkQuery = window.matchMedia("(prefers-color-scheme: dark)");

    const getSystemScheme = () => (darkQuery.matches ? "dark" : "light");

    const getStoredScheme = () => {
      try {
        const value = localStorage.getItem("color-scheme");
        return value === "light" || value === "dark" ? value : null;
      } catch {
        return null;
      }
    };

    const applyScheme = (schemeOrNull) => {
      if (colorMeta) {
        colorMeta.content = schemeOrNull ?? "light dark";
      }
      if (schemeOrNull) {
        document.documentElement.dataset.theme = schemeOrNull;
      } else {
        delete document.documentElement.dataset.theme;
      }
      if (themeToggle) {
        const active = schemeOrNull ?? getSystemScheme();
        themeToggle.setAttribute(
          "aria-label",
          active === "dark" ? "Switch to light theme" : "Switch to dark theme"
        );
      }
    };

    applyScheme(getStoredScheme());

    themeToggle?.addEventListener("click", () => {
      const currentRendered = getStoredScheme() ?? getSystemScheme();
      const targetScheme = currentRendered === "dark" ? "light" : "dark";
      const systemScheme = getSystemScheme();

      if (targetScheme === systemScheme) {
        try {
          localStorage.removeItem("color-scheme");
        } catch {}
        applyScheme(null);
      } else {
        try {
          localStorage.setItem("color-scheme", targetScheme);
        } catch {}
        applyScheme(targetScheme);
      }
    });

    window.addEventListener("storage", (event) => {
      if (event.key === "color-scheme") {
        const val = event.newValue === "light" || event.newValue === "dark" ? event.newValue : null;
        applyScheme(val);
      }
    });

    darkQuery.addEventListener("change", () => {
      if (!getStoredScheme()) {
        applyScheme(null);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. SCROLL PROGRESS FALLBACK & MOBILE NAVIGATION
     ------------------------------------------------------------------------ */
  function initNavigationAndProgress() {
    const progressEl = document.getElementById("scrollProgress");
    if (progressEl && !CSS.supports("animation-timeline: scroll()")) {
      const updateProgress = () => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
        progressEl.style.transform = `scaleX(${ratio})`;
      };
      window.addEventListener("scroll", updateProgress, { passive: true });
      window.addEventListener("resize", updateProgress, { passive: true });
      updateProgress();
    }

    const mobileBtn = document.getElementById("mobileMenuToggle");
    const navMenu = document.getElementById("navMenu");

    const closeMenu = () => {
      navMenu?.classList.remove("is-open");
      mobileBtn?.setAttribute("aria-expanded", "false");
    };

    mobileBtn?.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("is-open");
      mobileBtn.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu?.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navMenu?.classList.contains("is-open")) {
        closeMenu();
        mobileBtn?.focus();
      }
    });

    document.addEventListener("click", (event) => {
      if (
        navMenu?.classList.contains("is-open") &&
        !event.target.closest("#siteHeader")
      ) {
        closeMenu();
      }
    });

    window.matchMedia("(min-width: 781px)").addEventListener("change", (event) => {
      if (event.matches) closeMenu();
    });

    // Highlight active section link in navbar
    const navLinks = Array.from(document.querySelectorAll(".nav-list a[href^='#']"));
    const sections = navLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    const introSlide = document.getElementById("ai-intro-slide");
    const heroSection = document.getElementById("hero");

    if ("IntersectionObserver" in window && sections.length > 0) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              if (entry.target === introSlide || entry.target === heroSection) {
                navLinks.forEach((link) => link.classList.remove("is-active"));
              } else {
                const id = `#${entry.target.id}`;
                navLinks.forEach((link) => {
                  link.classList.toggle("is-active", link.getAttribute("href") === id);
                });
              }
            }
          }
        },
        { rootMargin: "-35% 0px -55% 0px", threshold: 0 }
      );
      [introSlide, heroSection, ...sections].filter(Boolean).forEach((sec) => navObserver.observe(sec));
    }
  }

  /* ------------------------------------------------------------------------
     3. SMOOTH SECTION REVEAL (Progressive + Reduced-Motion Safe)
     ------------------------------------------------------------------------ */
  function initSectionReveals() {
    const revealTargets = document.querySelectorAll(".reveal-section");
    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      revealTargets.forEach((elItem) => elItem.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, obs) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.remove("reveal-pending");
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -40px 0px" }
    );

    revealTargets.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        section.classList.add("is-visible");
      } else {
        section.classList.add("reveal-pending");
        observer.observe(section);
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. LIGHTBOX DIALOG (Certificates, Photos & Muted Video Expand)
     ------------------------------------------------------------------------ */
  const lightbox = document.getElementById("mediaLightbox");
  const lightboxKicker = document.getElementById("lightboxKicker");
  const lightboxTitle = document.getElementById("lightboxTitle");
  const lightboxBody = document.getElementById("lightboxBody");

  function lockVideoMuted(videoElement) {
    videoElement.muted = true;
    videoElement.defaultMuted = true;
    videoElement.volume = 0;
    videoElement.setAttribute("muted", "");
    videoElement.addEventListener("volumechange", () => {
      if (!videoElement.muted || videoElement.volume !== 0) {
        videoElement.muted = true;
        videoElement.volume = 0;
      }
    });
  }

  function openLightbox({ kicker, title, type, src, alt, note }) {
    if (!lightbox || !lightboxBody) return;
    lightboxKicker.textContent = kicker || "Preview";
    lightboxTitle.textContent = title || "Media Preview";
    lightboxBody.innerHTML = "";

    if (type === "video") {
      const video = document.createElement("video");
      video.className = "dialog-media";
      video.src = src;
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      lockVideoMuted(video);
      lightboxBody.appendChild(video);
    } else {
      const img = document.createElement("img");
      img.className = "dialog-media";
      img.src = src;
      img.alt = alt || title || "Preview image";
      lightboxBody.appendChild(img);
    }

    if (note) {
      lightboxBody.appendChild(el("p", "dialog-meta-note", note));
    }

    if (!lightbox.open) {
      lightbox.showModal();
    }
  }

  function initLightboxFallbacks() {
    if (!lightbox) return;

    // Fallback for browsers without <dialog closedby="any"> support (e.g., Safari)
    if (!("closedBy" in HTMLDialogElement.prototype)) {
      lightbox.addEventListener("click", (event) => {
        if (event.target !== lightbox) return;
        const rect = lightbox.getBoundingClientRect();
        const isInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isInside) {
          lightbox.close();
        }
      });
    }

    lightbox.addEventListener("close", () => {
      if (lightboxBody) {
        lightboxBody.innerHTML = "";
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. RENDER HERO & ABOUT SECTIONS
     ------------------------------------------------------------------------ */
  function renderHeroAndAbout() {
    const p = content.personal;

    const brandMark = document.getElementById("brandMark");
    const brandName = document.getElementById("brandName");
    if (brandMark) brandMark.textContent = p.brandMark;
    if (brandName) brandName.textContent = p.fullName;

    const heroStatusPill = document.getElementById("heroStatusPill");
    if (heroStatusPill) {
      heroStatusPill.textContent = `${p.internshipStatus} · ${p.academicYear}`;
    }

    const heroHeading = document.getElementById("heroHeading");
    const heroSubtitle = document.getElementById("heroSubtitle");
    const heroIntro = document.getElementById("heroIntro");
    if (heroHeading) heroHeading.textContent = p.hero.heading;
    if (heroSubtitle) heroSubtitle.textContent = p.hero.subtitle;
    if (heroIntro) {
      heroIntro.innerHTML = "";
      p.hero.introParagraphs.forEach((paragraph) => {
        heroIntro.appendChild(el("p", "", paragraph));
      });
    }

    const profilePhoto = document.getElementById("profilePhoto");
    if (profilePhoto && p.profilePhoto) {
      profilePhoto.src = p.profilePhoto.src;
      profilePhoto.alt = p.profilePhoto.alt;
    }

    const aboutProse = document.getElementById("aboutProse");
    if (aboutProse) {
      aboutProse.innerHTML = "";
      p.about.paragraphs.forEach((text) => {
        aboutProse.appendChild(el("p", "", text));
      });
    }

    const aboutFacts = document.getElementById("aboutFacts");
    if (aboutFacts) {
      aboutFacts.innerHTML = "";
      const facts = [
        {
          label: "Degree",
          value: "B.Tech (CSAIML)",
          sub: "Computer Science & AI/ML",
        },
        {
          label: "Academic Year",
          value: p.academicYear,
          sub: p.internshipStatus,
        },
        {
          label: "University",
          value: "JUET, Guna",
          sub: "Jaypee University of Engineering & Technology",
          wide: true,
        },
        {
          label: "Location",
          value: p.location,
          sub: "India",
        },
        {
          label: "Career Aspirations",
          value: p.careerAspirations.join(" · "),
          sub: "Aspiring target technology companies",
        },
      ];

      facts.forEach((fact) => {
        const tile = el("div", `fact-tile${fact.wide ? " fact-tile-wide" : ""}`);
        tile.appendChild(el("span", "", fact.label));
        tile.appendChild(el("strong", "", fact.value));
        tile.appendChild(el("small", "", fact.sub));
        aboutFacts.appendChild(tile);
      });
    }
  }

  /* ------------------------------------------------------------------------
     6. RENDER INTERACTIVE SKILLS SECTION
     ------------------------------------------------------------------------ */
  function renderSkills() {
    const filterBar = document.getElementById("skillFilterBar");
    const grid = document.getElementById("skillsGrid");
    const detailText = document.getElementById("skillDetailText");
    if (!filterBar || !grid) return;

    let activeCategory = "all";

    const filterItems = [
      { key: "all", label: "All Skills" },
      ...content.skills.map((cat) => ({ key: cat.id, label: cat.category })),
    ];

    const renderFilterButtons = () => {
      createFilterDropdown({
        mount: filterBar,
        items: filterItems,
        activeKey: activeCategory,
        onSelect: (nextKey) => {
          activeCategory = nextKey;
          renderFilterButtons();
          renderCards();
        },
      });
    };

    const renderCards = () => {
      grid.innerHTML = "";
      const visibleCategories =
        activeCategory === "all"
          ? content.skills
          : content.skills.filter((c) => c.id === activeCategory);

      visibleCategories.forEach((category) => {
        const card = el("article", "skill-card");

        const head = el("div", "skill-card-head");
        const iconBox = el("div", "skill-icon-box");
        iconBox.innerHTML = ICONS[category.icon] || ICONS.code;

        const titleWrap = el("div");
        titleWrap.appendChild(el("h3", "", category.category));
        titleWrap.appendChild(el("p", "", category.summary));

        head.appendChild(iconBox);
        head.appendChild(titleWrap);
        card.appendChild(head);

        const itemList = el("div", "skill-item-list");
        category.items.forEach((skillItem) => {
          const itemBtn = el("button", "skill-item-btn", skillItem.name);
          itemBtn.type = "button";
          itemBtn.addEventListener("click", () => {
            grid.querySelectorAll(".skill-item-btn").forEach((p) => p.classList.remove("is-selected"));
            itemBtn.classList.add("is-selected");
            if (detailText) {
              detailText.textContent = `${skillItem.name} (${category.category}): ${skillItem.note}`;
            }
          });
          itemList.appendChild(itemBtn);
        });

        card.appendChild(itemList);
        grid.appendChild(card);
      });
    };

    renderFilterButtons();
    renderCards();
  }

  /* ------------------------------------------------------------------------
     7. RENDER PROJECTS SECTION (Including Muted Robotics Videos)
     ------------------------------------------------------------------------ */
  function renderProjects(projectsList = content.projects) {
    const filterBar = document.getElementById("projectFilterBar");
    const container = document.getElementById("projectsContainer");
    if (!filterBar || !container) return;

    let activeFilter = "all";

    const categories = Array.from(
      new Map(projectsList.map((p) => [p.filterKey || "other", p.category])).entries()
    );

    const filterItems = [
      { key: "all", label: "All Projects" },
      ...categories.map(([key, label]) => ({ key, label })),
    ];

    const renderFilterBtns = () => {
      createFilterDropdown({
        mount: filterBar,
        items: filterItems,
        activeKey: activeFilter,
        onSelect: (nextKey) => {
          activeFilter = nextKey;
          renderFilterBtns();
          renderProjectCards();
        },
      });
    };

    const renderProjectCards = () => {
      container.innerHTML = "";
      const list =
        activeFilter === "all"
          ? projectsList
          : projectsList.filter((p) => (p.filterKey || "other") === activeFilter);

      list.forEach((project) => {
        const card = el("article", "project-card");

        const top = el("div", "project-top");
        const headerBlock = el("div");

        const metaText = [project.category, project.status].filter(Boolean).join(" · ");
        if (metaText) {
          headerBlock.appendChild(el("p", "project-meta-line", metaText));
        }

        headerBlock.appendChild(el("h3", "project-title", project.title));
        if (project.role) {
          headerBlock.appendChild(el("p", "project-role", `Role: ${project.role}`));
        }
        headerBlock.appendChild(el("p", "project-description", project.description));

        top.appendChild(headerBlock);
        card.appendChild(top);

        if (Array.isArray(project.highlights) && project.highlights.length > 0) {
          const ul = el("ul", "project-highlights");
          project.highlights.forEach((point) => {
            ul.appendChild(el("li", "", point));
          });
          card.appendChild(ul);
        }

        if (Array.isArray(project.videos) && project.videos.length > 0) {
          const videoGrid = el("div", "video-grid");
          project.videos.forEach((vid) => {
            const vCard = el("div", "video-card");

            const frame = el("div", "video-frame");
            const videoEl = document.createElement("video");
            videoEl.src = vid.src;
            videoEl.controls = true;
            videoEl.playsInline = true;
            videoEl.preload = "metadata";
            videoEl.setAttribute("aria-label", `${vid.title} (muted)`);
            lockVideoMuted(videoEl);
            frame.appendChild(videoEl);

            const body = el("div", "video-card-body");
            body.appendChild(el("h4", "", vid.title));

            const expandBtn = el("button", "btn btn-secondary btn-sm", "Expand");
            expandBtn.type = "button";
            expandBtn.addEventListener("click", () => {
              openLightbox({
                kicker: project.title,
                title: vid.title,
                type: "video",
                src: vid.src,
                note: vid.caption,
              });
            });

            body.appendChild(expandBtn);

            vCard.appendChild(frame);
            vCard.appendChild(body);
            videoGrid.appendChild(vCard);
          });
          card.appendChild(videoGrid);
        }

        if (Array.isArray(project.images) && project.images.length > 0) {
          const photoStrip = el("div", "photo-strip");
          project.images.forEach((imgItem) => {
            const btn = el("button", "photo-thumb-btn");
            btn.type = "button";
            btn.setAttribute("aria-label", `View ${imgItem.title}`);

            const img = document.createElement("img");
            img.src = imgItem.src;
            img.alt = imgItem.alt || imgItem.title;
            img.loading = "lazy";

            btn.appendChild(img);
            btn.addEventListener("click", () => {
              openLightbox({
                kicker: project.title,
                title: imgItem.title,
                type: "image",
                src: imgItem.src,
                alt: imgItem.alt,
              });
            });
            photoStrip.appendChild(btn);
          });
          card.appendChild(photoStrip);
        }

        if (Array.isArray(project.techTags) && project.techTags.length > 0) {
          card.appendChild(el("p", "project-tech-line", `Tech: ${project.techTags.join(" · ")}`));
        }

        if (project.githubUrl || project.liveUrl) {
          const actions = el("div", "project-actions");
          if (project.githubUrl) {
            const ghLink = el("a", "btn btn-secondary btn-sm", "View on GitHub");
            ghLink.href = project.githubUrl;
            ghLink.target = "_blank";
            ghLink.rel = "noopener noreferrer";
            actions.appendChild(ghLink);
          }
          if (project.liveUrl) {
            const liveLink = el("a", "btn btn-primary btn-sm", "Live Demo");
            liveLink.href = project.liveUrl;
            liveLink.target = "_blank";
            liveLink.rel = "noopener noreferrer";
            actions.appendChild(liveLink);
          }
          card.appendChild(actions);
        }

        container.appendChild(card);
      });
    };

    renderFilterBtns();
    renderProjectCards();
  }

  /* ------------------------------------------------------------------------
     8. RENDER CERTIFICATES GALLERY WITH LIGHTBOX
     ------------------------------------------------------------------------ */
  function renderCertificates(certList = content.certificates) {
    const grid = document.getElementById("certificatesGrid");
    if (!grid) return;
    grid.innerHTML = "";

    certList.forEach((cert) => {
      const card = el("article", "cert-card");

      const trigger = el("button", "cert-preview-trigger");
      trigger.type = "button";
      trigger.setAttribute("aria-label", `Open larger preview of ${cert.title} certificate`);

      const img = document.createElement("img");
      img.src = cert.image;
      img.alt = cert.imageAlt || `${cert.title} certificate`;
      img.loading = "lazy";

      trigger.appendChild(img);

      const openCert = () => {
        const details = [cert.organization, cert.date ? `Date: ${cert.date}` : ""]
          .filter(Boolean)
          .join(" • ");
        const extra = cert.credentialId ? ` (Serial: ${cert.credentialId})` : "";
        openLightbox({
          kicker: "Certificate Preview",
          title: cert.title,
          type: "image",
          src: cert.image,
          alt: cert.imageAlt || cert.title,
          note: `${details}${extra} — ${cert.description}`,
        });
      };

      trigger.addEventListener("click", openCert);

      const body = el("div", "cert-body");
      body.appendChild(el("span", "cert-meta", `${cert.organization} • ${cert.date}`));
      body.appendChild(el("h3", "", cert.title));
      body.appendChild(el("p", "", cert.description));
      if (cert.credentialId) {
        body.appendChild(el("p", "cert-serial", `Certificate Serial: ${cert.credentialId}`));
      }

      const actions = el("div", "cert-actions");
      const previewBtn = el("button", "btn btn-secondary btn-sm", "Preview Certificate");
      previewBtn.type = "button";
      previewBtn.addEventListener("click", openCert);
      actions.appendChild(previewBtn);
      body.appendChild(actions);

      card.appendChild(trigger);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  /* ------------------------------------------------------------------------
     9. RENDER EDUCATION, RESUME, OPPORTUNITIES & FUTURE GROWTH SECTIONS
     ------------------------------------------------------------------------ */
  function renderEducation() {
    const timeline = document.getElementById("educationTimeline");
    if (!timeline) return;
    timeline.innerHTML = "";

    content.education.forEach((edu) => {
      const card = el("article", "timeline-item");

      const header = el("div", "edu-header");
      header.appendChild(el("span", "edu-status-line", edu.status));
      if (edu.location) {
        header.appendChild(el("span", "field-hint", edu.location));
      }

      card.appendChild(header);
      card.appendChild(el("h3", "edu-degree", edu.degree));
      card.appendChild(el("p", "edu-spec", edu.specialization));
      card.appendChild(el("p", "edu-inst", edu.institution));

      timeline.appendChild(card);
    });
  }

  let backendConnected = false;
  let lastPortfolioStatus = null;
  let ownerAuthState = { needsSetup: false, authenticated: false };

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Could not read file."));
      reader.readAsDataURL(file);
    });
  }

  function renderResume(backendStatus = lastPortfolioStatus) {
    const mount = document.getElementById("resumeCard");
    if (!mount) return;
    mount.innerHTML = "";

    const r = content.resume;
    const isServerResume = Boolean(backendStatus && backendStatus.resumeAvailable && backendStatus.resumeUrl);
    const isStaticResume = Boolean(r.isAvailable && r.pdfUrl);
    const hasResume = isServerResume || isStaticResume;

    const info = el("div", "resume-info");
    info.appendChild(
      el(
        "span",
        "resume-status-line",
        hasResume ? "Available (Read-Only for Visitors)" : r.statusLabel
      )
    );
    info.appendChild(el("h2", "section-title", "Curriculum Vitae / Resume"));
    info.appendChild(
      el(
        "p",
        "",
        hasResume
          ? `Official resume PDF (${isServerResume ? backendStatus.resumeFileName : r.fileName}) is ready for viewing or download.`
          : r.note
      )
    );

    const actions = el("div", "resume-actions");
    if (isServerResume) {
      const previewLink = el("a", "btn btn-secondary", "Preview Resume PDF");
      previewLink.href = backendStatus.resumeUrl;
      previewLink.target = "_blank";
      previewLink.rel = "noopener noreferrer";
      actions.appendChild(previewLink);

      const downloadLink = el("a", "btn btn-primary", "Download Resume PDF");
      downloadLink.href = `${backendStatus.resumeUrl}?download=1`;
      downloadLink.setAttribute("download", backendStatus.resumeFileName || "Kajal-Gupta-Resume.pdf");
      actions.appendChild(downloadLink);
    } else if (isStaticResume) {
      const downloadLink = el("a", "btn btn-primary", "Download Resume PDF");
      downloadLink.href = r.pdfUrl;
      downloadLink.setAttribute("download", r.fileName || "Kajal-Gupta-Resume.pdf");
      actions.appendChild(downloadLink);
    } else {
      actions.appendChild(el("span", "btn-disabled-note", "Resume Pending Owner Upload"));
      const contactBtn = el("a", "btn btn-secondary", "Request Info via Contact");
      contactBtn.href = "#contact";
      actions.appendChild(contactBtn);
    }

    mount.appendChild(info);
    mount.appendChild(actions);

    // Owner-Only Control Strip (Uploads appear ONLY after Kajal authenticates with password)
    const ownerPanel = el("div", "owner-inline-panel");
    const ownerFeedback = el("p", "resume-feedback", "");
    ownerFeedback.hidden = true;

    if (ownerAuthState.authenticated) {
      ownerPanel.appendChild(
        el("span", "resume-file-pill", "Owner Unlocked — Only you can upload or change Resume/Photo")
      );

      const ownerControls = el("div", "owner-controls");

      const uploadResumeLabel = el("label", "btn btn-primary btn-sm resume-upload-btn");
      uploadResumeLabel.setAttribute("for", "inlineResumeUploadInput");
      uploadResumeLabel.textContent = isServerResume ? "Replace Resume PDF" : "Upload Resume PDF";

      const resumeInput = document.createElement("input");
      resumeInput.type = "file";
      resumeInput.id = "inlineResumeUploadInput";
      resumeInput.className = "sr-only";
      resumeInput.accept = "application/pdf,.pdf";
      resumeInput.addEventListener("change", async () => {
        const file = resumeInput.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
          ownerFeedback.hidden = false;
          ownerFeedback.textContent = "PDF exceeds the 5 MB limit.";
          return;
        }
        try {
          const base64Data = await fileToDataUrl(file);
          const res = await fetch("/api/owner/resume", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ fileName: file.name, base64Data }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Upload failed.");
          await syncWithBackend();
        } catch (err) {
          ownerFeedback.hidden = false;
          ownerFeedback.textContent = err.message || "Could not upload resume.";
        } finally {
          resumeInput.value = "";
        }
      });

      ownerControls.appendChild(uploadResumeLabel);
      ownerControls.appendChild(resumeInput);

      if (isServerResume) {
        const removeResumeBtn = el("button", "btn btn-ghost btn-sm", "Remove Resume PDF");
        removeResumeBtn.type = "button";
        removeResumeBtn.addEventListener("click", async () => {
          const res = await fetch("/api/owner/resume", {
            method: "DELETE",
            credentials: "same-origin",
          });
          if (res.ok) await syncWithBackend();
        });
        ownerControls.appendChild(removeResumeBtn);
      }

      const uploadPhotoLabel = el("label", "btn btn-secondary btn-sm resume-upload-btn");
      uploadPhotoLabel.setAttribute("for", "inlinePhotoUploadInput");
      uploadPhotoLabel.textContent = "Change My Photo";

      const photoInput = document.createElement("input");
      photoInput.type = "file";
      photoInput.id = "inlinePhotoUploadInput";
      photoInput.className = "sr-only";
      photoInput.accept = "image/jpeg,image/png,image/webp";
      photoInput.addEventListener("change", async () => {
        const file = photoInput.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
          ownerFeedback.hidden = false;
          ownerFeedback.textContent = "Photo exceeds the 5 MB limit.";
          return;
        }
        try {
          const base64Data = await fileToDataUrl(file);
          const res = await fetch("/api/owner/photo", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ fileName: file.name, base64Data }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Photo upload failed.");
          await syncWithBackend();
        } catch (err) {
          ownerFeedback.hidden = false;
          ownerFeedback.textContent = err.message || "Could not upload photo.";
        } finally {
          photoInput.value = "";
        }
      });

      ownerControls.appendChild(uploadPhotoLabel);
      ownerControls.appendChild(photoInput);

      // Voice Greeting Controls (Record via Mic or Upload Real Voice Note)
      const isVoiceActive = Boolean(backendStatus && backendStatus.voiceAvailable);
      const recordVoiceBtn = el(
        "button",
        "btn btn-secondary btn-sm",
        isVoiceActive ? "Re-record My Voice" : "Record My Voice (Mic)"
      );
      recordVoiceBtn.type = "button";

      let inlineRecorder = null;
      let inlineStream = null;
      recordVoiceBtn.addEventListener("click", async () => {
        if (inlineRecorder && inlineRecorder.state === "recording") {
          inlineRecorder.stop();
          return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !("MediaRecorder" in window)) {
          ownerFeedback.hidden = false;
          ownerFeedback.textContent = "Microphone recording is unavailable in this browser. Use Upload Voice File instead.";
          return;
        }
        try {
          inlineStream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const chunks = [];
          inlineRecorder = new MediaRecorder(inlineStream);
          inlineRecorder.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) chunks.push(ev.data);
          };
          inlineRecorder.onstop = async () => {
            inlineStream?.getTracks().forEach((t) => t.stop());
            const mimeType = inlineRecorder.mimeType || "audio/webm";
            const blob = new Blob(chunks, { type: mimeType });
            recordVoiceBtn.textContent = "Saving Voice...";
            try {
              const base64Data = await fileToDataUrl(blob);
              const res = await fetch("/api/owner/voice", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "same-origin",
                body: JSON.stringify({ fileName: "owner-greeting.webm", mimeType, base64Data }),
              });
              const data = await res.json();
              if (!res.ok) throw new Error(data.error || "Could not save voice.");
              await syncWithBackend();
            } catch (err) {
              ownerFeedback.hidden = false;
              ownerFeedback.textContent = err.message || "Could not save voice.";
              recordVoiceBtn.textContent = "Record My Voice (Mic)";
            }
          };
          inlineRecorder.start();
          recordVoiceBtn.textContent = "Stop & Save Voice";
          ownerFeedback.hidden = false;
          ownerFeedback.textContent = "Recording... Speak naturally in English (e.g., \"Hey! Hello! Welcome to Kajal Gupta's portfolio...\"), then click Stop & Save Voice.";
        } catch {
          ownerFeedback.hidden = false;
          ownerFeedback.textContent = "Microphone access denied. You can upload an audio file instead.";
        }
      });
      ownerControls.appendChild(recordVoiceBtn);

      const uploadVoiceLabel = el("label", "btn btn-ghost btn-sm resume-upload-btn");
      uploadVoiceLabel.setAttribute("for", "inlineVoiceUploadInput");
      uploadVoiceLabel.textContent = "Upload Voice Audio";

      const voiceInput = document.createElement("input");
      voiceInput.type = "file";
      voiceInput.id = "inlineVoiceUploadInput";
      voiceInput.className = "sr-only";
      voiceInput.accept = "audio/*,.mp3,.wav,.m4a,.ogg,.webm";
      voiceInput.addEventListener("change", async () => {
        const file = voiceInput.files?.[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) {
          ownerFeedback.hidden = false;
          ownerFeedback.textContent = "Audio exceeds the 5 MB limit.";
          return;
        }
        try {
          const base64Data = await fileToDataUrl(file);
          const res = await fetch("/api/owner/voice", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ fileName: file.name, mimeType: file.type, base64Data }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || "Voice upload failed.");
          await syncWithBackend();
        } catch (err) {
          ownerFeedback.hidden = false;
          ownerFeedback.textContent = err.message || "Could not upload voice.";
        } finally {
          voiceInput.value = "";
        }
      });
      ownerControls.appendChild(uploadVoiceLabel);
      ownerControls.appendChild(voiceInput);

      if (isVoiceActive) {
        const delVoiceBtn = el("button", "btn btn-ghost btn-sm", "Remove Voice");
        delVoiceBtn.type = "button";
        delVoiceBtn.addEventListener("click", async () => {
          const res = await fetch("/api/owner/voice", {
            method: "DELETE",
            credentials: "same-origin",
          });
          if (res.ok) await syncWithBackend();
        });
        ownerControls.appendChild(delVoiceBtn);
      }

      const manageLink = el("a", "btn btn-secondary btn-sm", "+ Add Projects / Certificates");
      manageLink.href = "owner.html#manage-portfolio";
      ownerControls.appendChild(manageLink);

      const inboxLink = el("a", "btn btn-ghost btn-sm", "Open Human Voice Studio & Inbox");
      inboxLink.href = "owner.html#voice-studio";
      ownerControls.appendChild(inboxLink);

      const lockBtn = el("button", "btn btn-ghost btn-sm", "Lock / Sign Out");
      lockBtn.type = "button";
      lockBtn.addEventListener("click", async () => {
        await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
        await syncWithBackend();
      });
      ownerControls.appendChild(lockBtn);

      ownerPanel.appendChild(ownerControls);
      ownerPanel.appendChild(ownerFeedback);
    } else {
      ownerPanel.appendChild(
        el(
          "span",
          "field-hint",
          "Protected: Only Kajal Gupta can unlock with her password to upload or change Resume/Photo."
        )
      );

      const unlockToggleBtn = el("button", "btn btn-secondary btn-sm", "Owner: Unlock & Upload Resume");
      unlockToggleBtn.type = "button";

      const inlineForm = document.createElement("form");
      inlineForm.className = "inline-unlock-form";
      inlineForm.hidden = true;
      inlineForm.noValidate = true;

      const passInput = document.createElement("input");
      passInput.type = "password";
      passInput.placeholder = ownerAuthState.needsSetup
        ? "Create owner password (min 8 chars)"
        : "Enter your owner password";
      passInput.required = true;
      passInput.minLength = 8;
      passInput.autocomplete = ownerAuthState.needsSetup ? "new-password" : "current-password";
      passInput.setAttribute("aria-label", "Owner password");

      const submitUnlockBtn = el(
        "button",
        "btn btn-primary btn-sm",
        ownerAuthState.needsSetup ? "Set Password & Unlock" : "Unlock"
      );
      submitUnlockBtn.type = "submit";

      const cancelUnlockBtn = el("button", "btn btn-ghost btn-sm", "Cancel");
      cancelUnlockBtn.type = "button";
      cancelUnlockBtn.addEventListener("click", () => {
        inlineForm.hidden = true;
        ownerFeedback.hidden = true;
        passInput.value = "";
      });

      inlineForm.appendChild(passInput);
      inlineForm.appendChild(submitUnlockBtn);
      inlineForm.appendChild(cancelUnlockBtn);

      unlockToggleBtn.addEventListener("click", async () => {
        inlineForm.hidden = false;
        ownerFeedback.hidden = true;
        passInput.focus();
        try {
          const res = await fetch("/api/auth/status", { credentials: "same-origin", cache: "no-store" });
          if (res.ok) {
            ownerAuthState = await res.json();
            if (ownerAuthState.authenticated) {
              await syncWithBackend();
              return;
            }
            passInput.placeholder = ownerAuthState.needsSetup
              ? "Create owner password (min 8 chars)"
              : "Enter your owner password";
            submitUnlockBtn.textContent = ownerAuthState.needsSetup ? "Set Password & Unlock" : "Unlock";
          }
        } catch {
          ownerFeedback.hidden = false;
          ownerFeedback.textContent =
            "Backend offline. Open http://127.0.0.1:4173 (with node server/server.js running) to unlock.";
        }
      });

      inlineForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const password = passInput.value;
        if (!password || (ownerAuthState.needsSetup && password.length < 8)) {
          ownerFeedback.hidden = false;
          ownerFeedback.textContent = "Please enter your valid owner password (8+ characters).";
          passInput.focus();
          return;
        }
        try {
          const endpoint = ownerAuthState.needsSetup ? "/api/auth/setup" : "/api/auth/login";
          const res = await fetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ password }),
          });
          const data = await res.json();
          if (!res.ok) {
            ownerFeedback.hidden = false;
            ownerFeedback.textContent = data.error || "Incorrect password.";
            passInput.focus();
            return;
          }
          passInput.value = "";
          ownerFeedback.hidden = true;
          await syncWithBackend();
        } catch {
          ownerFeedback.hidden = false;
          ownerFeedback.textContent =
            "Could not reach server. Make sure you are viewing http://127.0.0.1:4173.";
        }
      });

      ownerPanel.appendChild(unlockToggleBtn);
      ownerPanel.appendChild(inlineForm);
      ownerPanel.appendChild(ownerFeedback);
    }

    mount.appendChild(ownerPanel);
  }

  async function openOwnerAuthModal() {
    const dialog = document.getElementById("ownerAuthDialog");
    const setupForm = document.getElementById("inlineOwnerSetupForm");
    const loginForm = document.getElementById("inlineOwnerLoginForm");
    const offlineMsg = document.getElementById("inlineOwnerOfflineMsg");
    if (!dialog) return;

    try {
      const res = await fetch("/api/auth/status", { credentials: "same-origin", cache: "no-store" });
      if (!res.ok) throw new Error("Server offline");
      ownerAuthState = await res.json();

      offlineMsg.hidden = true;
      setupForm.hidden = !ownerAuthState.needsSetup;
      loginForm.hidden = ownerAuthState.needsSetup;
    } catch {
      offlineMsg.hidden = false;
      setupForm.hidden = true;
      loginForm.hidden = true;
    }

    if (!dialog.open) {
      dialog.showModal();
    }
  }

  function initInlineOwnerAuth() {
    const dialog = document.getElementById("ownerAuthDialog");
    const setupForm = document.getElementById("inlineOwnerSetupForm");
    const loginForm = document.getElementById("inlineOwnerLoginForm");
    const setupStatus = document.getElementById("inlineSetupStatus");
    const loginStatus = document.getElementById("inlineLoginStatus");

    if (dialog && !("closedBy" in HTMLDialogElement.prototype)) {
      dialog.addEventListener("click", (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const isInside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!isInside) dialog.close();
      });
    }

    setupForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const pass = document.getElementById("inlineSetupPass").value;
      const confirm = document.getElementById("inlineSetupConfirm").value;
      if (pass.length < 8) {
        setupStatus.hidden = false;
        setupStatus.className = "form-status is-error";
        setupStatus.textContent = "Password must be at least 8 characters.";
        return;
      }
      if (pass !== confirm) {
        setupStatus.hidden = false;
        setupStatus.className = "form-status is-error";
        setupStatus.textContent = "Passwords do not match.";
        return;
      }

      const res = await fetch("/api/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password: pass }),
      });
      const data = await res.json();
      if (!res.ok) {
        setupStatus.hidden = false;
        setupStatus.className = "form-status is-error";
        setupStatus.textContent = data.error || "Setup failed.";
        return;
      }
      setupForm.reset();
      dialog?.close();
      await syncWithBackend();
    });

    loginForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const pass = document.getElementById("inlineLoginPass").value;
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ password: pass }),
      });
      const data = await res.json();
      if (!res.ok) {
        loginStatus.hidden = false;
        loginStatus.className = "form-status is-error";
        loginStatus.textContent = data.error || "Incorrect password.";
        return;
      }
      loginForm.reset();
      loginStatus.hidden = true;
      dialog?.close();
      await syncWithBackend();
    });
  }

  async function syncWithBackend() {
    try {
      const [statusRes, authRes] = await Promise.all([
        fetch("/api/portfolio-status", { cache: "no-store" }),
        fetch("/api/auth/status", { credentials: "same-origin", cache: "no-store" }),
      ]);
      if (!statusRes.ok) return;
      const status = await statusRes.json();
      if (!status || !status.backendConnected) return;

      backendConnected = true;
      lastPortfolioStatus = status;

      if (authRes.ok) {
        ownerAuthState = await authRes.json();
      }

      const profilePhoto = document.getElementById("profilePhoto");
      if (profilePhoto && status.profilePhotoUrl) {
        profilePhoto.src = status.profilePhotoUrl;
      }

      if (Array.isArray(status.customProjects) && status.customProjects.length > 0) {
        renderProjects([...content.projects, ...status.customProjects]);
      } else {
        renderProjects(content.projects);
      }

      if (Array.isArray(status.customCertificates) && status.customCertificates.length > 0) {
        renderCertificates([...content.certificates, ...status.customCertificates]);
      } else {
        renderCertificates(content.certificates);
      }

      renderResume(status);
    } catch {
      backendConnected = false;
    }
  }

  function renderOpportunities() {
    const mount = document.getElementById("opportunitiesMount");
    if (!mount) return;
    mount.innerHTML = "";

    const opp = content.opportunities;
    const head = el("div", "opportunities-head");
    const left = el("div");
    left.appendChild(el("span", "section-eyebrow", "Career & Collaboration"));
    left.appendChild(el("h2", "section-title", opp.heading));
    left.appendChild(el("p", "", opp.description));

    const cta = el("a", "btn btn-primary", "Contact Me");
    cta.href = "#contact";

    head.appendChild(left);
    head.appendChild(cta);
    mount.appendChild(head);

    const grid = el("div", "opportunities-grid");
    opp.interests.forEach((item) => {
      const tile = el("article", "opportunity-tile");
      tile.appendChild(el("h3", "", item.title));
      tile.appendChild(el("p", "", item.detail));
      grid.appendChild(tile);
    });
    mount.appendChild(grid);

    if (opp.aspirationsNote) {
      mount.appendChild(el("div", "aspirations-banner", opp.aspirationsNote));
    }
  }

  function renderFutureGrowthSections() {
    const mount = document.getElementById("futureGrowthMount");
    if (!mount) return;
    mount.innerHTML = "";

    const optionalSections = [
      { key: "internships", eyebrow: "Experience", title: "Internships" },
      { key: "hackathons", eyebrow: "Competitions", title: "Hackathons" },
      { key: "achievements", eyebrow: "Milestones", title: "Achievements" },
      { key: "courses", eyebrow: "Continuous Learning", title: "Courses & Workshops" },
    ];

    optionalSections.forEach((cfg) => {
      const items = content[cfg.key];
      if (!Array.isArray(items) || items.length === 0) return;

      const sec = el("section", "section reveal-section");
      sec.id = cfg.key;
      const container = el("div", "container");

      const header = el("div", "section-header");
      header.appendChild(el("h2", "section-title", cfg.title));
      container.appendChild(header);

      const grid = el("div", "growth-grid");
      items.forEach((item) => {
        const card = el("article", "growth-item");
        if (item.date || item.period) {
          card.appendChild(el("span", "edu-status-line", item.date || item.period));
        }
        card.appendChild(el("h3", "edu-degree", item.title || item.role));
        if (item.organization) {
          card.appendChild(el("p", "edu-spec", item.organization));
        }
        if (item.description) {
          card.appendChild(el("p", "edu-inst", item.description));
        }
        grid.appendChild(card);
      });

      container.appendChild(grid);
      sec.appendChild(container);
      mount.appendChild(sec);
    });
  }

  /* ------------------------------------------------------------------------
     10. RENDER CONTACT DETAILS & DELAYED ACCESSIBLE FORM VALIDATION
     ------------------------------------------------------------------------ */
  function renderContactInfo() {
    const infoCard = document.getElementById("contactInfoCard");
    if (!infoCard) return;
    infoCard.innerHTML = "";

    const p = content.personal;
    infoCard.appendChild(el("h3", "", "Direct Contact Details"));
    infoCard.appendChild(
      el(
        "p",
        "project-description",
        "Feel free to reach out directly by email or through LinkedIn and GitHub."
      )
    );

    const list = el("ul", "contact-list");

    const addItem = (iconKey, label, valueText, href) => {
      const li = el("li", "contact-item");
      const icon = el("div", "contact-item-icon");
      icon.innerHTML = ICONS[iconKey] || ICONS.user;

      const textWrap = el("div");
      textWrap.appendChild(el("span", "", label));
      if (href) {
        const link = el("a", "", valueText);
        link.href = href;
        textWrap.appendChild(link);
      } else {
        textWrap.appendChild(el("strong", "", valueText));
      }

      li.appendChild(icon);
      li.appendChild(textWrap);
      list.appendChild(li);
    };

    addItem("user", "Name", p.fullName);
    addItem("pin", "Location", p.location);
    addItem("mail", "Email", p.email, `mailto:${p.email}`);

    infoCard.appendChild(list);

    const socialRow = el("div", "social-row");

    const linkedinBtn = el("a", "btn btn-secondary btn-sm", "LinkedIn Profile");
    linkedinBtn.href = p.linkedin;
    linkedinBtn.target = "_blank";
    linkedinBtn.rel = "noopener noreferrer";

    const githubBtn = el("a", "btn btn-secondary btn-sm", "GitHub Profile");
    githubBtn.href = p.github;
    githubBtn.target = "_blank";
    githubBtn.rel = "noopener noreferrer";

    const copyEmailBtn = el("button", "btn btn-ghost btn-sm", "Copy Email");
    copyEmailBtn.type = "button";
    copyEmailBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(p.email);
        copyEmailBtn.textContent = "Copied!";
        setTimeout(() => {
          copyEmailBtn.textContent = "Copy Email";
        }, 2000);
      } catch {
        copyEmailBtn.textContent = p.email;
      }
    });

    socialRow.appendChild(linkedinBtn);
    socialRow.appendChild(githubBtn);
    socialRow.appendChild(copyEmailBtn);
    infoCard.appendChild(socialRow);
  }

  function initContactFormValidation() {
    const form = document.getElementById("contactForm");
    const statusBox = document.getElementById("formStatus");
    if (!form) return;

    // Fallback for browsers without :user-invalid using WeakMap
    if (!CSS.supports("selector(:user-invalid)")) {
      const dirtyState = new WeakMap();

      const updateFallbackState = (input) => {
        const isValid = input.checkValidity();
        input.classList.toggle("user-invalid-fallback", !isValid);
        input.classList.toggle("user-valid-fallback", isValid);
        input.setAttribute("aria-invalid", isValid ? "false" : "true");
      };

      const handleEvent = (event) => {
        const input = event.target;
        if (!input.checkValidity) return;

        if (event.type === "input" || event.type === "change") {
          const state = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
          state.hasInteracted = true;
          dirtyState.set(input, state);
          if (state.hasBlurred) updateFallbackState(input);
        } else if (event.type === "blur") {
          const state = dirtyState.get(input) || { hasInteracted: false, hasBlurred: false };
          state.hasBlurred = true;
          dirtyState.set(input, state);
          if (state.hasInteracted) updateFallbackState(input);
        }
      };

      form.addEventListener("blur", handleEvent, true);
      form.addEventListener("input", handleEvent);
      form.addEventListener("change", handleEvent);
    } else {
      // Keep aria-invalid synced with native :user-invalid state
      const syncAria = (field) => {
        if (field && typeof field.matches === "function") {
          field.setAttribute("aria-invalid", field.matches(":user-invalid") ? "true" : "false");
        }
      };
      form.addEventListener("blur", (e) => syncAria(e.target), true);
      form.addEventListener("input", (e) => {
        if (e.target.hasAttribute("aria-invalid")) syncAria(e.target);
      });
    }

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const controls = Array.from(form.querySelectorAll("input, textarea"));

      if (!form.checkValidity()) {
        controls.forEach((ctrl) => {
          const isValid = ctrl.checkValidity();
          ctrl.classList.toggle("user-invalid-fallback", !isValid);
          ctrl.setAttribute("aria-invalid", isValid ? "false" : "true");
        });
        const firstInvalid = controls.find((c) => !c.checkValidity());
        firstInvalid?.focus();

        if (statusBox) {
          statusBox.hidden = false;
          statusBox.className = "form-status is-error";
          statusBox.textContent = "Please review the highlighted fields before continuing.";
        }
        return;
      }

      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const subject = form.subject.value.trim();
      const message = form.message.value.trim();
      const recipient = content.personal.email;

      if (backendConnected || window.location.protocol.startsWith("http")) {
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, subject, message }),
          });
          if (res.ok) {
            const data = await res.json();
            form.reset();
            controls.forEach((ctrl) => {
              ctrl.classList.remove("user-valid-fallback", "user-invalid-fallback");
              ctrl.removeAttribute("aria-invalid");
            });
            if (statusBox) {
              statusBox.hidden = false;
              statusBox.className = "form-status is-success";
              statusBox.textContent =
                data.message || "Thank you! Your message was saved to Kajal's inbox.";
            }
            return;
          }
        } catch {
          // Fall back to mailto if backend server is offline
        }
      }

      const bodyText = `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`;
      const mailtoUrl = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(
        subject
      )}&body=${encodeURIComponent(bodyText)}`;

      window.location.href = mailtoUrl;

      if (statusBox) {
        statusBox.hidden = false;
        statusBox.className = "form-status is-success";
        statusBox.innerHTML = "";

        statusBox.appendChild(
          el(
            "p",
            "",
            `Email draft prepared for ${recipient}. Because no backend server responded, your device's email client handles sending.`
          )
        );

        const copyBtn = el("button", "btn btn-secondary btn-sm", "Copy Message Details Instead");
        copyBtn.type = "button";
        copyBtn.addEventListener("click", async () => {
          try {
            await navigator.clipboard.writeText(`To: ${recipient}\nSubject: ${subject}\n\n${bodyText}`);
            copyBtn.textContent = "Copied to Clipboard!";
          } catch {
            copyBtn.textContent = `Please email ${recipient}`;
          }
        });
        statusBox.appendChild(copyBtn);
      }
    });
  }

  function initCreativeBackdrop() {
    const glow = document.getElementById("bgCursorGlow");
    if (!glow || prefersReducedMotion || !window.matchMedia("(pointer: fine)").matches) {
      return;
    }

    let rafId = null;
    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.35;

    const commitPosition = () => {
      rafId = null;
      glow.style.setProperty("--bg-glow-x", `${targetX}px`);
      glow.style.setProperty("--bg-glow-y", `${targetY}px`);
    };

    window.addEventListener(
      "pointermove",
      (event) => {
        targetX = event.clientX;
        targetY = event.clientY;
        glow.classList.add("is-active");
        if (rafId === null) {
          rafId = window.requestAnimationFrame(commitPosition);
        }
      },
      { passive: true }
    );

    document.addEventListener("mouseleave", () => {
      glow.classList.remove("is-active");
    });
  }

  function initAiRobotIntro() {
    const p = content.personal;
    const nameEl = document.getElementById("aiSpeakerName");
    const roleEl = document.getElementById("aiSpeakerRole");
    const listEl = document.getElementById("aiBriefingList");
    const replayBtn = document.getElementById("replayIntroBtn");
    const robotStage = document.getElementById("aiRobotStage");
    const robotBtn = document.getElementById("aiRobotBtn");
    const speakBtn = document.getElementById("robotSpeakBtn");
    const speakLabel = document.getElementById("robotSpeakLabel");
    const speechText = document.getElementById("robotSpeechText");
    if (!listEl) return;

    if (nameEl) nameEl.textContent = p.fullName;
    if (roleEl) roleEl.textContent = p.professionalTitle;

    const tourBar = document.getElementById("voiceTourBar");
    const tourTitleEl = document.getElementById("voiceTourTitle");
    const tourProgressEl = document.getElementById("voiceTourProgress");
    const tourPauseBtn = document.getElementById("voiceTourPauseBtn");
    const tourNextBtn = document.getElementById("voiceTourNextBtn");
    const tourStopBtn = document.getElementById("voiceTourStopBtn");

    let activeVoiceAudio = null;
    let tourActive = false;
    let tourPaused = false;
    let tourIndex = 0;
    let tourStepTimer = null;

    const getFemaleHumanVoice = () => {
      if (!("speechSynthesis" in window)) return null;
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return null;

      return (
        voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            /natural/i.test(v.name) &&
            /neerja|swara|aria|jenny|sonia|libby|clara|female/i.test(v.name)
        ) ||
        voices.find((v) => v.lang.startsWith("en") && /natural/i.test(v.name)) ||
        voices.find(
          (v) =>
            v.lang.startsWith("en") &&
            /neerja|samantha|victoria|karen|moira|tessa|fiona|google uk english female|zira|heera|kalpana|female/i.test(
              v.name
            )
        ) ||
        voices.find((v) => v.lang.startsWith("en-IN")) ||
        voices.find((v) => v.lang.startsWith("en"))
      );
    };

    if ("speechSynthesis" in window && typeof window.speechSynthesis.addEventListener === "function") {
      window.speechSynthesis.addEventListener("voiceschanged", getFemaleHumanVoice);
    }

    const TOUR_SLIDES = [
      {
        selector: "#ai-intro-slide",
        title: "Welcome Greeting",
        useCustomAudio: true,
        script:
          "Hey! Hello! Welcome to Kajal Gupta's portfolio! Let's walk through her profile, skills, projects, and certificates together.",
      },
      {
        selector: "#hero",
        title: "Introduction",
        script:
          "Hi, I'm Kajal Gupta, a Software Developer and AI and ML Enthusiast. She is a Computer Science and Artificial Intelligence and Machine Learning undergraduate at Jaypee University of Engineering and Technology, Guna, passionate about software development, web technologies, and artificial intelligence.",
      },
      {
        selector: "#about",
        title: "About Me",
        script:
          "About Kajal: Based in Indore, Madhya Pradesh, she is currently in her second year, third semester. Her learning journey includes building web interfaces, exploring programming concepts, understanding data structures, and working on practical projects, with career aspirations toward Google, Microsoft, and Amazon.",
      },
      {
        selector: "#skills",
        title: "Technical Skills",
        script:
          "Technical Skills: In Frontend Development, Kajal works with HTML5, CSS3, JavaScript, React.js, and Responsive Web Design. Her programming skills include Python and C plus plus, along with MySQL databases, Git, GitHub, Visual Studio Code, Data Structures, Object-Oriented Programming, and AI and ML fundamentals.",
      },
      {
        selector: "#projects",
        title: "Projects",
        script:
          "Projects: First, the Arduino-Based Line-Following Robot Car, featuring hardware build photos and silent test run demonstrations. Second, Career Catalyst, a collaborative student portal concept focused on skills mapping, internships, and placement opportunities, where Kajal contributed to frontend development and chatbot design work.",
      },
      {
        selector: "#certificates",
        title: "Certificates",
        script:
          "Certificates: Kajal earned Yuva AI for All from NASSCOM FutureSkills Prime on 7 November 2026, and AI for Beginners from HP LIFE and HP Foundation.",
      },
      {
        selector: "#education",
        title: "Education & Opportunities",
        script:
          "Education and Career Opportunities: Kajal is pursuing her Bachelor of Technology in Computer Science and AI and ML at JUET Guna, and is actively open to frontend development internships, software development internships, AI and ML learning opportunities, hackathons, and technical collaborations.",
      },
      {
        selector: "#contact",
        title: "Contact Details",
        script:
          "Let's Connect! You can reach Kajal Gupta directly via email at kg414426 at gmail dot com, or connect through LinkedIn and GitHub. Thank you for exploring Kajal Gupta's portfolio!",
      },
    ];

    const clearTourHighlight = () => {
      document.querySelectorAll(".tour-active-section").forEach((node) => {
        node.classList.remove("tour-active-section");
      });
    };

    const stopVoiceTour = () => {
      tourActive = false;
      tourPaused = false;
      if (tourStepTimer) {
        clearTimeout(tourStepTimer);
        tourStepTimer = null;
      }
      if (activeVoiceAudio) {
        activeVoiceAudio.pause();
        activeVoiceAudio.currentTime = 0;
        activeVoiceAudio = null;
      }
      if ("speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {}
      }
      robotStage?.classList.remove("is-speaking");
      clearTourHighlight();
      if (tourBar) tourBar.hidden = true;
      if (speakLabel) speakLabel.textContent = "Start Voice Portfolio Tour";
    };

    const runTourSlide = (index) => {
      if (!tourActive) return;
      if (index >= TOUR_SLIDES.length) {
        stopVoiceTour();
        if (speechText) {
          speechText.textContent = "Tour complete! Feel free to explore or contact Kajal Gupta.";
        }
        return;
      }

      tourIndex = index;
      tourPaused = false;
      if (tourPauseBtn) tourPauseBtn.textContent = "Pause";

      const slide = TOUR_SLIDES[index];
      const targetSection = document.querySelector(slide.selector);
      clearTourHighlight();
      if (targetSection) {
        targetSection.classList.add("tour-active-section");
        targetSection.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
      }

      if (tourBar) tourBar.hidden = false;
      if (tourTitleEl) tourTitleEl.textContent = `Presenting: ${slide.title}`;
      if (tourProgressEl) tourProgressEl.textContent = `Slide ${index + 1} / ${TOUR_SLIDES.length}`;
      if (speakLabel) speakLabel.textContent = `Presenting ${index + 1}/${TOUR_SLIDES.length}...`;
      if (speechText && index === 0) {
        speechText.textContent =
          "Hey! Hello! Welcome to Kajal Gupta's portfolio — let's explore it together!";
      }

      const advanceNext = () => {
        if (!tourActive || tourPaused) return;
        robotStage?.classList.remove("is-speaking");
        tourStepTimer = window.setTimeout(() => {
          runTourSlide(index + 1);
        }, 550);
      };

      const slideKey = `slide-${index + 1}`;
      const tracks = (lastPortfolioStatus && lastPortfolioStatus.voiceTracks) || {};
      const customTrackUrl =
        tracks[slideKey] ||
        (index === 0 && lastPortfolioStatus?.voiceAvailable ? lastPortfolioStatus.voiceUrl : "") ||
        `assets/audio/voice-${slideKey}.mp3`;

      // Play natural female voice track (or Kajal's custom mic recording once uploaded)
      if (customTrackUrl) {
        const audio = new Audio(customTrackUrl);
        activeVoiceAudio = audio;
        robotStage?.classList.add("is-speaking");
        if (tourTitleEl) tourTitleEl.textContent = `Presenting: ${slide.title}`;
        audio.addEventListener("ended", () => {
          activeVoiceAudio = null;
          advanceNext();
        });
        audio.addEventListener("error", () => {
          activeVoiceAudio = null;
          robotStage?.classList.remove("is-speaking");
          tourStepTimer = window.setTimeout(advanceNext, 3200);
        });
        audio.play().catch(() => {
          activeVoiceAudio = null;
          robotStage?.classList.remove("is-speaking");
          tourStepTimer = window.setTimeout(advanceNext, 3200);
        });
        return;
      }

      // No human voice clip recorded for this slide yet: run silent visual slide tour
      if (tourTitleEl) {
        tourTitleEl.textContent = `Visual Slide: ${slide.title} (Record your voice in Owner Portal)`;
      }
      robotStage?.classList.remove("is-speaking");
      tourStepTimer = window.setTimeout(advanceNext, 3600);
    };

    const startVoiceTour = () => {
      if (tourActive) {
        stopVoiceTour();
        return;
      }
      tourActive = true;
      runTourSlide(0);
    };

    tourPauseBtn?.addEventListener("click", () => {
      if (!tourActive) return;
      if (activeVoiceAudio) {
        if (activeVoiceAudio.paused) {
          tourPaused = false;
          activeVoiceAudio.play();
          tourPauseBtn.textContent = "Pause";
        } else {
          tourPaused = true;
          activeVoiceAudio.pause();
          tourPauseBtn.textContent = "Resume";
        }
        return;
      }
      if ("speechSynthesis" in window) {
        if (tourPaused) {
          tourPaused = false;
          window.speechSynthesis.resume();
          tourPauseBtn.textContent = "Pause";
        } else {
          tourPaused = true;
          window.speechSynthesis.pause();
          tourPauseBtn.textContent = "Resume";
        }
      }
    });

    tourNextBtn?.addEventListener("click", () => {
      if (!tourActive) return;
      if (tourStepTimer) clearTimeout(tourStepTimer);
      if (activeVoiceAudio) {
        activeVoiceAudio.pause();
        activeVoiceAudio = null;
      }
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      runTourSlide(tourIndex + 1);
    });

    tourStopBtn?.addEventListener("click", stopVoiceTour);

    const lines = [
      { label: "Degree", value: p.degreeShort },
      { label: "Academic Year", value: p.academicYear },
      { label: "University", value: p.university },
      { label: "Location", value: p.location },
      { label: "Status", value: p.internshipStatus },
      { label: "Aspirations", value: `${p.careerAspirations.join(" · ")} (Career Aspirations)` },
    ];

    let timers = [];
    const renderLines = (animate) => {
      timers.forEach((id) => clearTimeout(id));
      timers = [];
      listEl.innerHTML = "";

      if (speechText) {
        speechText.textContent = "Hey! Hello!";
        if (!prefersReducedMotion) {
          timers.push(
            window.setTimeout(() => {
              speechText.textContent =
                "Hey! Hello! Welcome to Kajal Gupta's portfolio — let's explore it together!";
            }, 900)
          );
        } else {
          speechText.textContent =
            "Hey! Hello! Welcome to Kajal Gupta's portfolio — let's explore it together!";
        }
      }

      lines.forEach((item, index) => {
        const appendRow = () => {
          const li = el("li", `ai-briefing-item${animate ? " is-entering" : ""}`);
          li.appendChild(el("strong", "", item.label));
          li.appendChild(el("span", "", item.value));
          listEl.appendChild(li);
        };

        if (animate && !prefersReducedMotion) {
          timers.push(window.setTimeout(appendRow, index * 180));
        } else {
          appendRow();
        }
      });
    };

    renderLines(true);

    robotBtn?.addEventListener("click", startVoiceTour);
    speakBtn?.addEventListener("click", startVoiceTour);
    replayBtn?.addEventListener("click", () => {
      stopVoiceTour();
      renderLines(true);
      tourActive = true;
      runTourSlide(0);
    });
  }

  function initWelcomeGate() {
    const gate = document.getElementById("welcomeGate");
    const gateForm = document.getElementById("welcomeGateForm");
    const gateInput = document.getElementById("gateNameInput");
    const gateStatus = document.getElementById("gateStatus");
    const showGateBtn = document.getElementById("showGateBtn");
    if (!gate || !gateForm || !gateInput) return;

    const SESSION_KEY = "kajal_portfolio_entered";

    const unlockGate = () => {
      gate.hidden = true;
      document.documentElement.style.overflow = "";
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {}
    };

    const openGate = () => {
      gate.hidden = false;
      gateStatus.hidden = true;
      gateInput.value = "";
      gateInput.focus();
    };

    let alreadyEntered = false;
    try {
      alreadyEntered = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {}

    if (alreadyEntered) {
      gate.hidden = true;
    } else {
      gate.hidden = false;
    }

    gateForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const entered = gateInput.value.trim().toLowerCase().replace(/\s+/g, " ");
      if (entered === "kajal" || entered === "kajal gupta") {
        gateStatus.hidden = true;
        unlockGate();
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
      } else {
        gateStatus.hidden = false;
        gateStatus.textContent =
          "Please enter Kajal or Kajal Gupta to open Kajal Gupta's portfolio.";
        gateInput.focus();
      }
    });

    showGateBtn?.addEventListener("click", openGate);
  }

  function initIntroComputerLab() {
    const fileEl = document.getElementById("computerTabFile");
    const codeEl = document.getElementById("computerTabCode");
    const filterMount = document.getElementById("computerFilterMount");
    if (!fileEl || !codeEl || !filterMount) return;

    const TABS = {
      aiml: {
        label: "AI / ML",
        file: "aiml_pipeline.py",
        lines: [
          "# Kajal Gupta — B.Tech CSAIML",
          'focus = ["AI Fundamentals", "ML Workflows", "Python"]',
          'certifications = ["Yuva AI for All", "AI for Beginners"]',
          'aspirations = ["Google", "Microsoft", "Amazon"]',
        ],
      },
      web: {
        label: "Frontend",
        file: "PortfolioUI.jsx",
        lines: [
          "// Frontend Craft & Responsive Architecture",
          'const stack = ["HTML5", "CSS3", "JavaScript", "React.js"];',
          'const project = "Career Catalyst (Frontend & Chatbot UI)";',
          'const status = "Open to Internship Opportunities";',
        ],
      },
      robotics: {
        label: "Robotics",
        file: "line_follower_car.ino",
        lines: [
          "// Arduino-Based Line-Following Robot Car",
          'const char* project = "Line-Following Robot Prototype";',
          'const char* university = "JUET, Guna (MP)";',
          "// Built & tested with recorded hardware demos",
        ],
      },
    };

    let activeTab = "aiml";
    const filterItems = Object.entries(TABS).map(([key, val]) => ({ key, label: val.label }));

    const renderTab = (key) => {
      activeTab = TABS[key] ? key : "aiml";
      const data = TABS[activeTab];
      fileEl.textContent = data.file;
      codeEl.textContent = data.lines.join("\n");
      createFilterDropdown({
        mount: filterMount,
        items: filterItems,
        activeKey: activeTab,
        onSelect: renderTab,
      });
    };

    renderTab("aiml");
  }

  /* ------------------------------------------------------------------------
     INITIALIZE APPLICATION
     ------------------------------------------------------------------------ */
  function init() {
    initThemeToggle();
    initWelcomeGate();
    initCreativeBackdrop();
    initAiRobotIntro();
    initIntroComputerLab();
    renderHeroAndAbout();
    renderSkills();
    renderProjects();
    renderCertificates();
    renderFutureGrowthSections();
    renderEducation();
    renderResume();
    initInlineOwnerAuth();
    syncWithBackend();
    renderOpportunities();
    renderContactInfo();
    initContactFormValidation();
    initLightboxFallbacks();
    initNavigationAndProgress();
    initSectionReveals();

    const footerYear = document.getElementById("footerYear");
    if (footerYear) {
      footerYear.textContent = String(new Date().getFullYear());
    }
  }

  init();
})();
