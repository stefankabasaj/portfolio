const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function revealOnScroll() {
  const elements = document.querySelectorAll(".rev, .rev-l, .rev-r, .sh-title, .ti");
  if (reducedMotion.matches || !("IntersectionObserver" in window)) {
    elements.forEach(element => element.classList.add("up", "vis"));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("up", "vis");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.05 });
  elements.forEach(element => observer.observe(element));
}

function setupNavigation() {
  const toggle = document.getElementById("navToggle");
  const menu = document.getElementById("mobileMenu");

  function setMenu(open, restoreFocus = false) {
    if (!toggle || !menu) return;
    menu.classList.toggle("open", open);
    toggle.classList.toggle("open", open);
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menu.setAttribute("aria-hidden", String(!open));
    menu.inert = !open;
    if (restoreFocus) toggle.focus();
  }

  if (toggle && menu) {
    toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setMenu(false, true);
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1050) setMenu(false);
    });
  }

  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const id = link.getAttribute("href").slice(1);
      const target = id ? document.getElementById(id) : null;
      if (id && !target) return;
      event.preventDefault();
      const inMenu = menu?.contains(link);
      setMenu(false);
      const behavior = reducedMotion.matches ? "instant" : "smooth";
      if (target) {
        target.scrollIntoView({ behavior });
        if (inMenu) {
          target.setAttribute("tabindex", "-1");
          target.focus({ preventScroll: true });
        }
      } else {
        window.scrollTo({ top: 0, behavior });
      }
    });
  });
}

function setupScrollProgress() {
  const progress = document.getElementById("prog");
  const links = [...document.querySelectorAll(".nlinks a:not(.nav-cta)")];
  const sections = links.map(link => document.getElementById(link.getAttribute("href").slice(1))).filter(Boolean);
  let scheduled = false;

  function update() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      const maxScroll = document.documentElement.scrollHeight - innerHeight;
      if (progress) progress.style.width = (maxScroll > 0 ? Math.min(100, Math.max(0, scrollY / maxScroll * 100)) : 0) + "%";
      let current = "";
      for (const section of sections) {
        if (scrollY >= section.offsetTop - 150) current = section.id;
      }
      for (const link of links) {
        const active = link.getAttribute("href") === "#" + current;
        link.classList.toggle("act", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
      scheduled = false;
    });
  }

  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
  update();
}

function setupTechnologyLabels() {
  const items = [...document.querySelectorAll(".tg-item")];
  let timer;

  function closeLabels() {
    clearTimeout(timer);
    items.forEach(item => item.classList.remove("show-name"));
  }

  items.forEach(item => {
    item.addEventListener("click", event => {
      event.stopPropagation();
      const wasOpen = item.classList.contains("show-name");
      closeLabels();
      if (!wasOpen) {
        item.classList.add("show-name");
        timer = setTimeout(closeLabels, 2200);
      }
    });
  });

  document.addEventListener("click", closeLabels);
}

const headline = document.getElementById("typed");
if (headline) headline.textContent = "Backend engineer.";
revealOnScroll();
setupNavigation();
setupScrollProgress();
setupTechnologyLabels();
