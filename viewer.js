// The photographs remain links to full-size files without JavaScript.
(() => {
  const viewer = document.querySelector("#viewer");
  if (typeof viewer?.showModal !== "function") return;

  const photos = [...document.querySelectorAll("main a[data-caption]")];
  const image = viewer.querySelector("#full");
  const stage = viewer.querySelector(".stage");
  const context = viewer.querySelector("#context");
  const caption = viewer.querySelector("#caption");
  const position = viewer.querySelector("#position");
  const prev = viewer.querySelector("#prev");
  const next = viewer.querySelector("#next");
  const error = viewer.querySelector("#error");
  let index = 0;
  let trigger;
  let start;

  function show(i) {
    if (i < 0 || i >= photos.length) return;
    index = i;
    const link = photos[index];
    context.textContent = link.closest("[data-group]").dataset.group;
    caption.textContent = link.dataset.caption;
    position.textContent = (index + 1) + " / " + photos.length;
    prev.disabled = index === 0;
    next.disabled = index === photos.length - 1;
    error.hidden = true;
    // The small image stays on screen until the full-resolution version decodes.
    const small = link.querySelector("img");
    stage.style.background = small?.naturalWidth
      ? 'center / contain no-repeat url("' + small.currentSrc + '")' : "";
    image.style.visibility = "hidden";
    image.alt = link.dataset.description;
    image.src = link.href;
  }

  image.addEventListener("load", () => {
    image.style.visibility = "";
    stage.style.background = "";
  });
  image.addEventListener("error", () => {
    if (!image.hasAttribute("src")) return;
    stage.style.background = "";
    error.querySelector("a").href = photos[index].href;
    error.hidden = false;
  });

  for (const link of document.querySelectorAll("main a[data-caption], main a[data-start]")) {
    link.setAttribute("aria-haspopup", "dialog");
    link.setAttribute("aria-controls", "viewer");
    link.addEventListener("click", event => {
      if (event.button || event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
      const target = link.hasAttribute("data-start") ? link.closest("article").querySelector(".zoom") : link;
      event.preventDefault();
      trigger = link;
      show(photos.indexOf(target));
      viewer.showModal();
    });
  }
  prev.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  viewer.querySelector("#close").addEventListener("click", () => viewer.close());
  viewer.addEventListener("keydown", event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const { key } = event;
    if (key === "ArrowLeft" || key === "ArrowRight") {
      event.preventDefault();
      show(index + (key === "ArrowRight" ? 1 : -1));
    }
  });
  stage.addEventListener("touchstart", e => {
    start = e.touches.length === 1 ? e.touches[0] : null;
  }, { passive: true });
  stage.addEventListener("touchcancel", () => { start = null; });
  stage.addEventListener("touchend", e => {
    if (!start || e.touches.length || window.visualViewport?.scale > 1) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.35)
      show(index + (dx < 0 ? 1 : -1));
  }, { passive: true });
  viewer.addEventListener("click", e => {
    if (e.target === stage || e.target === viewer) viewer.close();
  });
  viewer.addEventListener("close", () => {
    image.removeAttribute("src");
    stage.style.background = "";
    trigger?.focus({ preventScroll: true });
  });
})();
