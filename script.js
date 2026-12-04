const track = document.querySelector("[data-carousel-track]");
const group = track.querySelector(".carousel-group");
const carousel = document.querySelector(".carousel");
const toggle = document.querySelector("[data-carousel-toggle]");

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