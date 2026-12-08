/* Local image viewer: no external dependencies, tracking or network requests beyond the original images. */
(() => {
  "use strict";
  const images = [...document.querySelectorAll("main figure img, main .project-visual img, main .fundsachen-gallery img")].filter(img => img.getAttribute("alt") && !img.closest("a,button"));
  const links = [...document.querySelectorAll("a[data-image-view]")];
  images.forEach(img => {
    const link = document.createElement("a");
    link.className = "image-view-trigger";
    link.dataset.imageView = "";
    link.href = img.currentSrc || img.src;
    link.setAttribute("aria-label", "Bild vergrößern: " + img.alt);
    img.replaceWith(link);
    link.append(img);
    links.push(link);
  });
  if (!links.length || !("HTMLDialogElement" in window)) return;
  const dialog = document.createElement("dialog");
  dialog.className = "project-image-dialog";
  dialog.setAttribute("aria-label", "Vergrößerte Projektansicht");
  dialog.innerHTML = '<div class="project-image-toolbar"><span data-image-count aria-live="polite"></span><button type="button" data-image-close aria-label="Bildansicht schließen">Schließen ×</button></div><div class="project-image-stage"><button type="button" data-image-prev aria-label="Vorheriges Bild">‹</button><img alt=""><button type="button" data-image-next aria-label="Nächstes Bild">›</button></div><div class="project-image-caption" aria-live="polite"></div><a class="project-image-original" target="_blank" rel="noopener" data-image-original>Originalbild öffnen</a>';
  document.body.append(dialog);
  const picture = dialog.querySelector("img"), caption = dialog.querySelector(".project-image-caption"), counter = dialog.querySelector("[data-image-count]");
  const prev = dialog.querySelector("[data-image-prev]"), next = dialog.querySelector("[data-image-next]"), close = dialog.querySelector("[data-image-close]");
  let group = [], index = 0, trigger = null;
  function show(n) {
    index = (n + group.length) % group.length;
    const link = group[index], img = link.querySelector("img");
    picture.src = img.currentSrc || img.src;
    picture.alt = img.alt; dialog.querySelector("[data-image-original]").href = picture.src;
    caption.textContent = img.alt;
    counter.textContent = (index + 1) + " / " + group.length;
    prev.hidden = next.hidden = group.length < 2;
  }
  links.forEach(link => link.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
    if (typeof dialog.showModal !== "function") return;
    event.preventDefault();
    trigger = link;
    const parent = link.closest(".fundsachen-gallery") || link.closest("article") || link.closest("figure");
    group = links.filter(other => other === link || (parent && parent.contains(other) && !other.closest("[hidden]")));
    show(group.indexOf(link));
    dialog.showModal();
    close.focus();
  }));
  prev.addEventListener("click", () => show(index - 1));
  next.addEventListener("click", () => show(index + 1));
  close.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", event => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener("keydown", event => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      show(index + (event.key === "ArrowRight" ? 1 : -1));
    }
  });
  dialog.addEventListener("close", () => { picture.removeAttribute("src"); if (trigger) trigger.focus(); });
})();