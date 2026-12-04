const track = document.querySelector("[data-carousel-track]");
const group = track.querySelector(".carousel-group");
const carousel = document.querySelector(".carousel");
const toggle = document.querySelector("[data-carousel-toggle]");

document.querySelectorAll(".member-photo").forEach((photo) => {
  const bubble = photo.parentElement;
  if (photo.complete && photo.naturalWidth > 0) {
    bubble.classList.add("has-photo");
  } else {
    photo.addEventListener("load", () => bubble.classList.add("has-photo"), { once: true });
  }
});

document.querySelectorAll(".member-bubble").forEach((bubble) => {
  let drag = null;

  bubble.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;

    drag = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      x: Number.parseFloat(bubble.style.getPropertyValue("--drag-x")) || 0,
      y: Number.parseFloat(bubble.style.getPropertyValue("--drag-y")) || 0
    };
    bubble.classList.add("is-dragging");
    bubble.setPointerCapture(event.pointerId);
  });

  bubble.addEventListener("pointermove", (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;

    const parent = bubble.offsetParent;
    const parentRect = parent.getBoundingClientRect();
    const layoutX = Number.parseFloat(getComputedStyle(bubble).getPropertyValue("--layout-x")) || 0;
    const left = parentRect.left + bubble.offsetLeft + layoutX;
    const top = parentRect.top + bubble.offsetTop;
    const maxX = document.documentElement.clientWidth - left - bubble.offsetWidth;
    const maxY = window.innerHeight - top - bubble.offsetHeight;
    const x = drag.x + event.clientX - drag.startX;
    const y = drag.y + event.clientY - drag.startY;

    bubble.style.setProperty("--drag-x", `${Math.max(-left, Math.min(maxX, x))}px`);
    bubble.style.setProperty("--drag-y", `${Math.max(-top, Math.min(maxY, y))}px`);
  });

  const stopDragging = (event) => {
    if (!drag || drag.pointerId !== event.pointerId) return;
    drag = null;
    bubble.classList.remove("is-dragging");
  };

  bubble.addEventListener("pointerup", stopDragging);
  bubble.addEventListener("pointercancel", stopDragging);
  bubble.addEventListener("dragstart", (event) => event.preventDefault());
});

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  function fillTrack() {
    const groupWidth = group.getBoundingClientRect().width;
    const requiredWidth = carousel.clientWidth + groupWidth * 2;

    while (track.scrollWidth < requiredWidth) {
      const duplicate = group.cloneNode(true);
      duplicate.setAttribute("aria-hidden", "true");
      track.append(duplicate);
    }

    track.style.setProperty("--scroll-distance", `-${groupWidth}px`);
  }

  fillTrack();
  window.addEventListener("resize", fillTrack);
  track.classList.add("is-animated");
  track.addEventListener("animationiteration", () => {
    const outgoingGroup = track.firstElementChild;
    const incomingGroup = outgoingGroup.nextElementSibling;
    track.append(outgoingGroup);
    outgoingGroup.setAttribute("aria-hidden", "true");
    incomingGroup.removeAttribute("aria-hidden");
  });

  toggle.hidden = false;
  toggle.addEventListener("click", () => {
    const paused = track.classList.toggle("is-paused");
    toggle.classList.toggle("is-paused", paused);
    toggle.setAttribute("aria-pressed", String(paused));
    toggle.setAttribute("aria-label", `${paused ? "Resume" : "Pause"} project carousel`);
  });
}