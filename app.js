const TOTAL_MODULES = 100;
const gridEl = document.getElementById("argusGrid");
const counterEl = document.getElementById("progressCounter");
const toggleGridBtn = document.getElementById("toggleGridBtn");

// Lightbox elements
const lightbox = document.getElementById("lightbox");
const lightboxImg = document.getElementById("lightboxImg");
const lightboxIndex = document.getElementById("lightboxIndex");
const lightboxDate = document.getElementById("lightboxDate");
const lightboxTitle = document.getElementById("lightboxTitle");
const lightboxNotes = document.getElementById("lightboxNotes");
const lightboxSubstack = document.getElementById("lightboxSubstack");

let drawings = [];
let activeIdx = 0;

async function initArgus() {
  try {
    const response = await fetch("drawings.json");
    const rawDrawings = await response.json();

    // Attach each drawing's true chronological number (#001, #002...)
    // then reverse so the newest entry sits in the top-left slot
    drawings = rawDrawings
      .map((item, idx) => ({
        ...item,
        seriesNumber: String(idx + 1).padStart(3, "0")
      }))
      .reverse();
  } catch (err) {
    console.warn("Could not load drawings.json, rendering empty grid.", err);
    drawings = [];
  }

  renderGrid();
}

function renderGrid() {
  gridEl.innerHTML = "";
  counterEl.textContent = `${String(drawings.length).padStart(2, "0")} / ${TOTAL_MODULES} Modules`;

  for (let i = 0; i < TOTAL_MODULES; i++) {
    const entry = drawings[i];
    const emptySlotNumber = String(i + 1).padStart(3, "0");

    const cell = document.createElement("div");
    cell.className = entry ? "argus-module has-art" : "argus-module is-empty";

    const frame = document.createElement("div");
    frame.className = "argus-frame";

    if (entry) {
      const img = document.createElement("img");
      img.src = entry.image;
      img.alt = entry.title || `Drawing ${entry.seriesNumber}`;
      img.loading = "lazy";
      frame.appendChild(img);

      cell.addEventListener("click", () => openLightbox(i));
    } else {
      const label = document.createElement("span");
      label.className = "slot-number";
      label.textContent = emptySlotNumber;
      frame.appendChild(label);
    }

    cell.appendChild(frame);
    gridEl.appendChild(cell);
  }
}

function openLightbox(index) {
  activeIdx = index;
  updateLightboxContent();
  lightbox.showModal();
}

function updateLightboxContent() {
  const item = drawings[activeIdx];
  if (!item) return;

  lightboxIndex.textContent = `#${item.seriesNumber}`;
  lightboxDate.textContent = item.date || "";
  lightboxTitle.textContent = item.title || `Study ${item.seriesNumber}`;
  lightboxNotes.textContent = item.notes || "";
  lightboxImg.src = item.image;
  lightboxImg.alt = item.title || `Study ${item.seriesNumber}`;

  if (item.substackUrl) {
    lightboxSubstack.href = item.substackUrl;
    lightboxSubstack.hidden = false;
  } else {
    lightboxSubstack.hidden = true;
  }
}

// Navigation controls
document.getElementById("closeLightbox").addEventListener("click", () => lightbox.close());

document.getElementById("prevDrawing").addEventListener("click", () => {
  activeIdx = (activeIdx - 1 + drawings.length) % drawings.length;
  updateLightboxContent();
});

document.getElementById("nextDrawing").addEventListener("click", () => {
  activeIdx = (activeIdx + 1) % drawings.length;
  updateLightboxContent();
});

document.addEventListener("keydown", (e) => {
  if (!lightbox.open) return;
  if (e.key === "ArrowLeft") document.getElementById("prevDrawing").click();
  if (e.key === "ArrowRight") document.getElementById("nextDrawing").click();
});

// Toggle drafting gridlines on/off
toggleGridBtn.addEventListener("click", () => {
  const isHidden = gridEl.classList.toggle("hide-lines");
  toggleGridBtn.textContent = isHidden ? "Gridlines: Off" : "Gridlines: On";
  toggleGridBtn.setAttribute("aria-pressed", String(!isHidden));
});

initArgus();
