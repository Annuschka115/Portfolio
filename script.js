"use strict";
const grid = document.getElementById("project-grid");
const skillsBoard = document.getElementById("skills-board");
const modal = document.getElementById("project-modal");
const modalGif = document.getElementById("modal-gif");
const modalPlaceholder = document.getElementById("modal-placeholder");
const modalPlaceholderPath = document.getElementById("modal-placeholder-path");
const modalYear = document.getElementById("modal-year");
const modalTitle = document.getElementById("modal-title");
const modalDesc = document.getElementById("modal-desc");
const modalTags = document.getElementById("modal-tags");
const modalLink = document.getElementById("modal-link");
const modalClose = document.getElementById("modal-close");

let lastTrigger = null;

 let mouseX = -200;
 let mouseY = -200;

 let currentX = -200;
 let currentY = -200;

 const delayFactor = 0.08; 

 document.addEventListener('mousemove', (e) => {

     mouseX = e.clientX;
     mouseY = e.clientY;

 });


 function animateLight() {

    
    currentX += (mouseX - currentX) * delayFactor;
    currentY += (mouseY - currentY) * delayFactor;

     document.documentElement.style.setProperty('--mouse-x', currentX + 'px');
     document.documentElement.style.setProperty('--mouse-y', currentY + 'px');

     requestAnimationFrame(animateLight);
 }

animateLight();

const rotation = (i) => ((i * 37) % 9 - 4) * 0.9;

function createProjectCard(project, index) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "polaroid";
    card.style.setProperty("--rot", `${rotation(index)}deg`);
    card.setAttribute("aria-label", `${project.title} Details und Vorschau öffnen`);

    const tape = document.createElement("span");
    tape.className = `tape tape--${project.tape || "pink"}`;
    card.appendChild(tape);

    const mediaWrapper = document.createElement("div");
    mediaWrapper.className = "polaroid-media";

    const staticSrc = project.thumb || project.gif;
    const img = document.createElement("img");
    img.className = "polaroid-img";
    img.alt = "";
    img.loading = "lazy";
    img.src = staticSrc;

    img.addEventListener("error", () => {
        const ph = document.createElement("div");
        ph.className = "polaroid-placeholder";
        ph.textContent = "Foto folgt";
        mediaWrapper.replaceWith(ph);
    });
    mediaWrapper.appendChild(img);

    // NEU: <video> statt <img> für MP4
    if (project.gif && project.thumb) {
        const video = document.createElement("video");
        video.className = "polaroid-img polaroid-gif"; // Behält dein bestehendes CSS!
        video.src = project.gif; // Kann weiterhin dein Pfad zur .mp4 sein
        video.muted = true;
        video.loop = true;
        video.playsInline = true;
        video.preload = "none"; // Lädt erst beim Hovern!
        mediaWrapper.appendChild(video);

        // Video beim Hovern starten und beim Verlassen zurücksetzen
        card.addEventListener("mouseenter", () => {
            video.play().catch(() => {}); // catch verhindert Konsolenfehler bei schnellem Drüberfahren
        });
        card.addEventListener("mouseleave", () => {
            video.pause();
            video.currentTime = 0;
        });
    }

    card.appendChild(mediaWrapper);

    const caption = document.createElement("span");
    caption.className = "polaroid-caption";
    caption.textContent = project.caption ?? project.title;
    card.appendChild(caption);

    card.addEventListener("click", () => openModal(project, card));
    return card;
}

function renderProjects() {
    grid.replaceChildren(...PROJECTS.map(createProjectCard));
    // Die alte new Image() Preload-Schleife fällt komplett weg!
}

  

function createSkillNote(group, index) {
  const note = document.createElement("div");
  note.className = `note note--${group.color || "yellow"}`;
  note.style.setProperty("--rot", `${rotation(index + 3)}deg`);

  const tape = document.createElement("span");
  tape.className = "tape tape--pink";
  note.appendChild(tape);

  const title = document.createElement("h3");
  title.className = "note__title";
  title.textContent = group.group;
  note.appendChild(title);

  const list = document.createElement("ul");
  group.items.forEach((item) => {
    const li = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = item.label;

    const dots = document.createElement("span");
    dots.className = "note__dots";
    dots.setAttribute("role", "img");
    dots.setAttribute("aria-label", `${item.level} von 5`);
    for (let i = 1; i <= 5; i++) {
      const dot = document.createElement("span");
      dot.textContent = "●";
      if (i > item.level) dot.className = "off";
      dots.appendChild(dot);
    }

    li.append(label, dots);
    list.appendChild(li);
  });
  note.appendChild(list);
  return note;
}

function renderSkills() {
  skillsBoard.replaceChildren(...SKILLS.map(createSkillNote));
}

function openModal(project, trigger) {
    lastTrigger = trigger;

    modalYear.textContent = project.year ?? "";
    modalTitle.textContent = project.title;
    modalDesc.textContent = project.description ?? "";

    modalTags.replaceChildren(
        ...(project.tags ?? []).map((tag) =>{
            const li = document.createElement("li");
            li.textContent = tag;
            return li;
        })
    );

    if (project.link){
        modalLink.href = project.link;
        modalLink.hidden = false;
    } else {
        modalLink.hidden = true;
    }

    modalPlaceholder.hidden = true;
    modalGif.hidden = false;
    modalPlaceholderPath.textContent = project.gif;
    modalGif.onerror = () => {
        modalGif.hidden = true;
        modalPlaceholder.hidden = false;
    };
    modalGif.src = project.gif;
    modal.showModal();
}

function closeModal() {
    modal.close();
}

// Beim Schließen sauber pausieren und Quelle entfernen
modal.addEventListener("close", () => {
  modalGif.pause();
  modalGif.removeAttribute("src");
  modalGif.load();
  if (lastTrigger) lastTrigger.focus();
});


modalClose.addEventListener("click", closeModal);

modal.addEventListener("click", (event) =>{
    const card = modal.querySelector(".modal__card").getBoundingClientRect();
    const outside =
        event.clientX < card.left || event.clientX > card.right ||
        event.clientY < card.top || event.clientY > card.bottom;
    if (outside) closeModal();
});


renderProjects();
renderSkills();