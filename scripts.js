const weddingDate = new Date("2026-07-12T17:00:00+06:00");
const countdownNodes = {
  days: document.getElementById("days"),
  hours: document.getElementById("hours"),
  minutes: document.getElementById("minutes"),
  seconds: document.getElementById("seconds")
};

function pad(value) {
  return String(value).padStart(2, "0");
}

function updateCountdown() {
  const now = new Date();
  const distance = Math.max(0, weddingDate - now);
  const days = Math.floor(distance / 86400000);
  const hours = Math.floor((distance % 86400000) / 3600000);
  const minutes = Math.floor((distance % 3600000) / 60000);
  const seconds = Math.floor((distance % 60000) / 1000);

  countdownNodes.days.textContent = pad(days);
  countdownNodes.hours.textContent = pad(hours);
  countdownNodes.minutes.textContent = pad(minutes);
  countdownNodes.seconds.textContent = pad(seconds);
}

function createPetals() {
  const layer = document.querySelector(".petal-layer");
  if (!layer) return;

  const petalCount = window.matchMedia("(max-width: 560px)").matches ? 16 : 28;
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < petalCount; index += 1) {
    const petal = document.createElement("span");
    petal.className = "petal";
    petal.style.setProperty("--left", `${Math.random() * 100}%`);
    petal.style.setProperty("--size", `${8 + Math.random() * 13}px`);
    petal.style.setProperty("--duration", `${9 + Math.random() * 11}s`);
    petal.style.setProperty("--delay", `${Math.random() * -14}s`);
    petal.style.setProperty("--drift", `${-90 + Math.random() * 180}px`);
    fragment.appendChild(petal);
  }

  layer.appendChild(fragment);
}

function setupReveal() {
  const revealItems = document.querySelectorAll("[data-reveal]");
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.16 }
  );

  revealItems.forEach(item => observer.observe(item));
}

function setupSmoothLinks() {
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener("click", event => {
      const id = link.getAttribute("href");
      const target = id && document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function setupGallery() {
  const rail = document.getElementById("photoRail");
  if (!rail) return;

  let isDown = false;
  let startX = 0;
  let scrollLeft = 0;
  let moved = false;

  rail.addEventListener("pointerdown", event => {
    isDown = true;
    moved = false;
    startX = event.clientX;
    scrollLeft = rail.scrollLeft;
    rail.classList.add("is-dragging");
    rail.setPointerCapture(event.pointerId);
  });

  rail.addEventListener("pointermove", event => {
    if (!isDown) return;
    const walk = event.clientX - startX;
    if (Math.abs(walk) > 6) moved = true;
    rail.scrollLeft = scrollLeft - walk;
  });

  function endDrag(event) {
    if (!isDown) return;
    isDown = false;
    rail.classList.remove("is-dragging");
    if (rail.hasPointerCapture(event.pointerId)) {
      rail.releasePointerCapture(event.pointerId);
    }
  }

  rail.addEventListener("pointerup", endDrag);
  rail.addEventListener("pointercancel", endDrag);
  rail.addEventListener("mouseleave", () => {
    isDown = false;
    rail.classList.remove("is-dragging");
  });

  document.querySelectorAll("[data-scroll-gallery]").forEach(button => {
    button.addEventListener("click", () => {
      const direction = Number(button.dataset.scrollGallery);
      const distance = Math.max(240, Math.min(rail.clientWidth * 0.75, 560));
      const maxScroll = rail.scrollWidth - rail.clientWidth;
      const nextPosition = Math.max(0, Math.min(rail.scrollLeft + direction * distance, maxScroll));
      rail.classList.add("is-dragging");
      rail.scrollLeft = nextPosition;
      window.setTimeout(() => rail.classList.remove("is-dragging"), 280);
    });
  });

  rail.addEventListener("click", event => {
    if (moved) {
      event.preventDefault();
      return;
    }

    const card = event.target.closest(".memory-card:not(.placeholder-card)");
    if (!card) return;

    const image = card.querySelector("img");
    const caption = card.querySelector("strong")?.textContent || image.alt;
    openLightbox(image.src, caption, image.alt);
  });
}

function openLightbox(src, caption, alt) {
  const lightbox = document.getElementById("lightbox");
  const image = document.getElementById("lightboxImage");
  const text = document.getElementById("lightboxCaption");

  if (!lightbox || !image || !text) return;

  image.src = src;
  image.alt = alt || caption;
  text.textContent = caption;
  lightbox.classList.add("is-open");
  lightbox.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeLightbox() {
  const lightbox = document.getElementById("lightbox");
  if (!lightbox) return;

  lightbox.classList.remove("is-open");
  lightbox.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function setupLightbox() {
  const lightbox = document.getElementById("lightbox");
  const closeButton = document.querySelector(".close-lightbox");

  closeButton?.addEventListener("click", closeLightbox);
  lightbox?.addEventListener("click", event => {
    if (event.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeLightbox();
  });
}

function setupButtonGlow() {
  document.querySelectorAll(".button, .social-card, .icon-button").forEach(element => {
    element.addEventListener("pointermove", event => {
      const rect = element.getBoundingClientRect();
      element.style.setProperty("--x", `${event.clientX - rect.left}px`);
      element.style.setProperty("--y", `${event.clientY - rect.top}px`);
    });
  });
}

function setupIcons() {
  if (window.lucide) {
    window.lucide.createIcons({
      attrs: {
        "aria-hidden": "true"
      }
    });
    return;
  }

  const icons = {
    "calendar-heart": "<rect x='3' y='4' width='18' height='17' rx='2'/><path d='M8 2v4M16 2v4M3 9h18'/><path d='M12 17s-3-1.7-3-3.7A1.8 1.8 0 0 1 12 12a1.8 1.8 0 0 1 3 1.3C15 15.3 12 17 12 17Z'/>",
    "clock-5": "<circle cx='12' cy='12' r='9'/><path d='M12 7v5l3 2'/>",
    "map-pin": "<path d='M20 10c0 5.2-8 11-8 11S4 15.2 4 10a8 8 0 1 1 16 0Z'/><circle cx='12' cy='10' r='2.5'/>",
    "sparkles": "<path d='m12 3 1.7 4.3L18 9l-4.3 1.7L12 15l-1.7-4.3L6 9l4.3-1.7L12 3Z'/><path d='m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z'/><path d='m5 14 .9 2.1L8 17l-2.1.9L5 20l-.9-2.1L2 17l2.1-.9L5 14Z'/>",
    "navigation": "<path d='M12 2 20 21l-8-4-8 4 8-19Z'/>",
    "calendar-days": "<rect x='3' y='4' width='18' height='17' rx='2'/><path d='M8 2v4M16 2v4M3 9h18M8 13h2M14 13h2M8 17h2M14 17h2'/>",
    "map-pinned": "<path d='M9 18 3 21V6l6-3 6 3 6-3v15l-6 3-6-3Z'/><path d='M15 6v15M9 3v15'/><path d='M17.5 8.5c0 2-2.5 4.5-2.5 4.5s-2.5-2.5-2.5-4.5a2.5 2.5 0 0 1 5 0Z'/>",
    "flower-2": "<circle cx='12' cy='12' r='2'/><path d='M12 4c2.4 2.4 2.4 5.6 0 8-2.4-2.4-2.4-5.6 0-8ZM12 12c2.4 2.4 2.4 5.6 0 8-2.4-2.4-2.4-5.6 0-8ZM4 12c2.4-2.4 5.6-2.4 8 0-2.4 2.4-5.6 2.4-8 0ZM12 12c2.4-2.4 5.6-2.4 8 0-2.4 2.4-5.6 2.4-8 0Z'/>",
    "chevron-left": "<path d='m15 18-6-6 6-6'/>",
    "chevron-right": "<path d='m9 18 6-6-6-6'/>",
    "image-plus": "<rect x='3' y='5' width='18' height='14' rx='2'/><path d='m3 15 4-4 4 4 3-3 4 4M16 8h4M18 6v4'/>",
    "heart": "<path d='M20.8 8.6c0 5.2-8.8 10.4-8.8 10.4S3.2 13.8 3.2 8.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.8 1.9Z'/>",
    "heart-handshake": "<path d='M20.8 8.6c0 5.2-8.8 10.4-8.8 10.4S3.2 13.8 3.2 8.6A4.6 4.6 0 0 1 12 6.7a4.6 4.6 0 0 1 8.8 1.9Z'/><path d='M8 12h8M9.5 14h5'/>",
    "camera": "<path d='M4 8h4l1.5-2h5L16 8h4v11H4V8Z'/><circle cx='12' cy='13.5' r='3'/>",
    "instagram": "<rect x='3' y='3' width='18' height='18' rx='5'/><circle cx='12' cy='12' r='4'/><circle cx='17' cy='7' r='1'/>",
    "x": "<path d='M18 6 6 18M6 6l12 12'/>"
  };

  document.querySelectorAll("i[data-lucide]").forEach(icon => {
    const name = icon.dataset.lucide;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = icons[name] || icons.heart;
    icon.replaceWith(svg);
  });
}
const secrBlock = document.getElementById("blockSecr");
const secretBtn = document.getElementById("secretBtn");
secretBtn.onclick = function () {
  secrBlock.classList.toggle("secret");
}

const tima = document.getElementById("timaPizdec");
const timatitle = document.getElementById("timaTitle");
tima.onclick = function () {
  timatitle.classList.toggle("timaBtn");
}

updateCountdown();
setInterval(updateCountdown, 1000);
createPetals();
setupSmoothLinks();
setupGallery();
setupLightbox();
setupButtonGlow();
setupReveal();
setupIcons();
