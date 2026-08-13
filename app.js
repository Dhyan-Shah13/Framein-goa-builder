// HH Goa 2026 - Main Application Logic (Art-Directed Pass Generator)

const state = {
  photoElement: null,
  photoName: "Default Demo Photo",
  isCustomPhoto: false,
  
  // Customizer Selections
  theme: "heritage", // "heritage", "coastal", "terminal"
  format: "4:5",      // "4:5", "9:16", "1:1"
  
  // Image framing
  zoom: 1.0,
  offsetY: 0,
  
  // Builder Information
  name: "",
  role: "",
  builderClass: "GENESIS BUILDER",
  skills: "",
  funField: "Superpower",
  funValue: "",
  
  // Session Blob
  currentResultBlobUrl: null
};

// DOM Handles
let stepLanding, stepCustomizer, stepResult, sectionAbout;
let brandLogo, landingCta, btnExplore, headerCreateCta;
let navHome, navCreate, navCard, navAbout;
let imageUpload, uploadDropzone, dropzoneTitle, dropzoneFilename, photoStatus;
let themeHeritage, themeCoastal, themeTerminal;
let format45, format916, format11;
let inputName, selectRole, inputRoleCustom, selectClass, inputSkills, selectFunField, inputFunValue;
let sliderZoom, sliderOffsetY, valZoom, valOffsetY, btnResetAdjust;
let previewWrapper, canvasDim, tiltCanvasStage;
let btnGenerate, errorBox, spinnerOverlay, spinnerText;
let compositionCanvas, resultImage, btnDownload, btnShare, btnCopyText, btnReset, socialPostText, toastMessage;

document.addEventListener("DOMContentLoaded", () => {
  initDOMReferences();
  setupEventListeners();
  setup3DTiltEffect();
  loadDefaultDemoData();
});

function initDOMReferences() {
  stepLanding = document.getElementById("step-landing");
  stepCustomizer = document.getElementById("step-customizer");
  stepResult = document.getElementById("step-result");
  sectionAbout = document.getElementById("section-about");

  brandLogo = document.getElementById("brand-logo");
  landingCta = document.getElementById("landing-cta");
  btnExplore = document.getElementById("btn-explore");
  headerCreateCta = document.getElementById("header-create-cta");

  navHome = document.getElementById("nav-home");
  navCreate = document.getElementById("nav-create");
  navCard = document.getElementById("nav-card");
  navAbout = document.getElementById("nav-about");

  imageUpload = document.getElementById("image-upload");
  uploadDropzone = document.getElementById("upload-dropzone");
  dropzoneTitle = document.getElementById("dropzone-title");
  dropzoneFilename = document.getElementById("dropzone-filename");
  photoStatus = document.getElementById("photo-status");

  themeHeritage = document.getElementById("theme-heritage");
  themeCoastal = document.getElementById("theme-coastal");
  themeTerminal = document.getElementById("theme-terminal");

  format45 = document.getElementById("format-45");
  format916 = document.getElementById("format-916");
  format11 = document.getElementById("format-11");

  inputName = document.getElementById("input-name");
  selectRole = document.getElementById("select-role");
  inputRoleCustom = document.getElementById("input-role-custom");
  selectClass = document.getElementById("select-class");
  inputSkills = document.getElementById("input-skills");
  selectFunField = document.getElementById("select-fun-field");
  inputFunValue = document.getElementById("input-fun-value");

  sliderZoom = document.getElementById("slider-zoom");
  sliderOffsetY = document.getElementById("slider-offset-y");
  valZoom = document.getElementById("val-zoom");
  valOffsetY = document.getElementById("val-offset-y");
  btnResetAdjust = document.getElementById("btn-reset-adjust");

  previewWrapper = document.getElementById("preview-wrapper");
  canvasDim = document.getElementById("canvas-dim");
  tiltCanvasStage = document.getElementById("tilt-canvas-stage");

  btnGenerate = document.getElementById("btn-generate");
  errorBox = document.getElementById("error-message");
  spinnerOverlay = document.getElementById("spinner-overlay");
  spinnerText = document.getElementById("spinner-text");

  compositionCanvas = document.getElementById("composition-canvas");
  resultImage = document.getElementById("result-image");
  btnDownload = document.getElementById("btn-download");
  btnShare = document.getElementById("btn-share");
  btnCopyText = document.getElementById("btn-copy-text");
  btnReset = document.getElementById("btn-reset");
  socialPostText = document.getElementById("social-post-text");
  toastMessage = document.getElementById("toast-message");
}

function loadDefaultDemoData() {
  const data = window.DEMO_DATA;
  if (!data) return;

  state.name = data.name;
  state.role = data.role;
  state.builderClass = data.builderClass;
  state.skills = data.skills;
  state.funField = data.funField;
  state.funValue = data.funValue;

  inputName.value = data.name;
  selectRole.value = data.role;
  selectClass.value = data.builderClass;
  inputSkills.value = data.skills;
  inputFunValue.value = data.funValue;

  for (let option of selectFunField.options) {
    if (option.value.toLowerCase() === data.funField.toLowerCase()) {
      selectFunField.value = option.value;
      break;
    }
  }

  const defaultImg = new Image();
  defaultImg.onload = () => {
    state.photoElement = defaultImg;
    state.isCustomPhoto = false;
    state.photoName = "demo-avatar.svg";
    updateCanvasPreview();
  };
  defaultImg.src = data.avatarUrl;
}

function setupEventListeners() {
  // Brand Header
  brandLogo.addEventListener("click", () => switchStep("landing"));

  // Landing CTAs
  landingCta.addEventListener("click", () => {
    switchStep("customizer");
    if (!state.isCustomPhoto) imageUpload.click();
  });

  headerCreateCta.addEventListener("click", () => {
    switchStep("customizer");
  });

  btnExplore.addEventListener("click", () => {
    switchStep("customizer");
  });

  // Nav Links
  if (navHome) navHome.addEventListener("click", (e) => { e.preventDefault(); switchStep("landing"); });
  if (navCreate) navCreate.addEventListener("click", (e) => { e.preventDefault(); switchStep("customizer"); });
  if (navCard) navCard.addEventListener("click", (e) => { e.preventDefault(); switchStep("result"); });
  if (navAbout) navAbout.addEventListener("click", (e) => { e.preventDefault(); sectionAbout.scrollIntoView({ behavior: "smooth" }); });

  // Drag & Drop
  uploadDropzone.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadDropzone.classList.add("dragover");
  });

  uploadDropzone.addEventListener("dragleave", () => {
    uploadDropzone.classList.remove("dragover");
  });

  uploadDropzone.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadDropzone.classList.remove("dragover");
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleImageFile(e.dataTransfer.files[0]);
    }
  });

  imageUpload.addEventListener("change", (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleImageFile(e.target.files[0]);
    }
  });

  // Card Visual Themes
  const themeBtns = [themeHeritage, themeCoastal, themeTerminal];
  themeBtns.forEach(btn => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      themeBtns.forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      state.theme = btn.dataset.theme;
      updateCanvasPreview();
    });
  });

  // Format Pills
  const formatBtns = [format45, format916, format11];
  formatBtns.forEach(btn => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      formatBtns.forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
      state.format = btn.dataset.format;

      if (state.format === "9:16") {
        previewWrapper.style.aspectRatio = "1080 / 1920";
        canvasDim.textContent = "1080 × 1920 PX (9:16 STORY)";
      } else if (state.format === "1:1") {
        previewWrapper.style.aspectRatio = "1 / 1";
        canvasDim.textContent = "1080 × 1080 PX (1:1 PFP)";
      } else {
        previewWrapper.style.aspectRatio = "1080 / 1350";
        canvasDim.textContent = "1080 × 1350 PX (4:5 PORTRAIT)";
      }

      updateCanvasPreview();
    });
  });

  // Role Select toggle
  selectRole.addEventListener("change", () => {
    if (selectRole.value === "Other") {
      inputRoleCustom.classList.remove("hidden");
      inputRoleCustom.focus();
    } else {
      inputRoleCustom.classList.add("hidden");
    }

    if (window.generateBuilderClass) {
      const currentRole = selectRole.value === "Other" ? (inputRoleCustom.value || "Builder") : selectRole.value;
      const autoClass = window.generateBuilderClass(currentRole);
      selectClass.value = autoClass;
    }

    syncStateFromInputs();
    updateCanvasPreview();
  });

  // Live input sync
  const liveInputs = [inputName, inputRoleCustom, selectClass, inputSkills, selectFunField, inputFunValue];
  liveInputs.forEach(inputEl => {
    if (!inputEl) return;
    inputEl.addEventListener("input", () => {
      syncStateFromInputs();
      updateCanvasPreview();
    });
  });

  selectClass.addEventListener("change", () => {
    syncStateFromInputs();
    updateCanvasPreview();
  });

  selectFunField.addEventListener("change", () => {
    syncStateFromInputs();
    updateCanvasPreview();
  });

  // Framing Sliders
  sliderZoom.addEventListener("input", () => {
    state.zoom = parseFloat(sliderZoom.value);
    valZoom.textContent = `${state.zoom.toFixed(2)}x`;
    updateCanvasPreview();
  });

  sliderOffsetY.addEventListener("input", () => {
    state.offsetY = parseInt(sliderOffsetY.value, 10);
    valOffsetY.textContent = `${state.offsetY}px`;
    updateCanvasPreview();
  });

  btnResetAdjust.addEventListener("click", () => {
    sliderZoom.value = 1.0;
    sliderOffsetY.value = 0;
    state.zoom = 1.0;
    state.offsetY = 0;
    valZoom.textContent = "1.0x";
    valOffsetY.textContent = "0px";
    updateCanvasPreview();
  });

  // Submit / Generate Action
  btnGenerate.addEventListener("click", (e) => {
    e.preventDefault();
    generateFinalIdentity();
  });

  // Result Actions
  btnReset.addEventListener("click", () => {
    if (state.currentResultBlobUrl) {
      URL.revokeObjectURL(state.currentResultBlobUrl);
      state.currentResultBlobUrl = null;
    }
    switchStep("customizer");
  });

  btnShare.addEventListener("click", () => {
    shareToX();
  });

  btnCopyText.addEventListener("click", () => {
    copyShareCaptionText();
  });
}

function setup3DTiltEffect() {
  if (!tiltCanvasStage) return;

  tiltCanvasStage.addEventListener("mousemove", (e) => {
    const rect = tiltCanvasStage.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const xRatio = (x / rect.width) - 0.5;
    const yRatio = (y / rect.height) - 0.5;

    previewWrapper.style.transform = `perspective(1000px) rotateY(${xRatio * 12}deg) rotateX(${-yRatio * 12}deg) scale(1.01)`;
  });

  tiltCanvasStage.addEventListener("mouseleave", () => {
    previewWrapper.style.transform = `perspective(1000px) rotateY(0deg) rotateX(0deg) scale(1.0)`;
  });
}

function switchStep(stepName) {
  stepLanding.classList.remove("active");
  stepCustomizer.classList.remove("active");
  stepResult.classList.remove("active");

  if (stepName === "landing") {
    stepLanding.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (stepName === "customizer") {
    stepCustomizer.classList.add("active");
    updateCanvasPreview();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (stepName === "result") {
    stepResult.classList.add("active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function syncStateFromInputs() {
  state.name = inputName.value.trim();
  state.role = selectRole.value === "Other" ? (inputRoleCustom.value.trim() || "Custom Builder") : selectRole.value;
  state.builderClass = selectClass.value;
  state.skills = inputSkills.value.trim();
  state.funField = selectFunField.value;
  state.funValue = inputFunValue.value.trim();
  updateSocialPostPreview();
}

function updateSocialPostPreview() {
  if (!socialPostText) return;
  const bClass = state.builderClass || "GENESIS BUILDER";
  const bRole = state.role || "Developer";

  socialPostText.innerHTML = `Just forged my Hacker House Goa 2026 Builder Identity 🌴💻<br><br>Builder Class: <strong>${bClass}</strong><br>Stack: <strong>${bRole}</strong><br><br>#FrameInGoa #HHGoa2026 #HackerHouseGoa`;
}

async function handleImageFile(file) {
  hideError();

  if (file.size > 10 * 1024 * 1024) {
    showError("Your photo is too large. Please choose an image under 10MB.");
    return;
  }

  const filename = file.name.toLowerCase();
  const isHeic = filename.endsWith(".heic") || filename.endsWith(".heif");
  const isStandard = filename.endsWith(".png") || filename.endsWith(".jpg") || filename.endsWith(".jpeg");

  if (!isStandard && !isHeic) {
    showError("That file format isn't supported yet. Try JPG, PNG or HEIC.");
    return;
  }

  showSpinner("PROCESSING PHOTO...");

  try {
    let targetFile = file;

    if (isHeic) {
      if (window.heic2any) {
        try {
          const resultBlob = await window.heic2any({
            blob: file,
            toType: "image/jpeg",
            quality: 0.88
          });
          targetFile = Array.isArray(resultBlob) ? resultBlob[0] : resultBlob;
        } catch (err) {
          console.error("HEIC conversion failed:", err);
          showError("Could not process HEIC photo. Please try JPG or PNG.");
          hideSpinner();
          return;
        }
      } else {
        showError("HEIC converter library loading. Please try again in a few seconds.");
        hideSpinner();
        return;
      }
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        state.photoElement = img;
        state.photoName = file.name;
        state.isCustomPhoto = true;

        dropzoneTitle.textContent = "Photo Loaded Successfully";
        dropzoneFilename.textContent = `${file.name} (${(file.size / (1024 * 1024)).toFixed(2)} MB)`;
        photoStatus.textContent = "VERIFIED PHOTO";

        sliderZoom.value = 1.0;
        sliderOffsetY.value = 0;
        state.zoom = 1.0;
        state.offsetY = 0;

        updateCanvasPreview();
        hideSpinner();
        switchStep("customizer");
      };
      img.onerror = () => {
        showError("The photo could not be read. Try another image.");
        hideSpinner();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(targetFile);

  } catch (err) {
    console.error("Upload error:", err);
    showError("An unexpected error occurred during photo import.");
    hideSpinner();
  }
}

async function updateCanvasPreview() {
  if (!state.photoElement) return;

  const canvas = compositionCanvas;

  if (window.drawBuilderCard) {
    await window.drawBuilderCard(canvas, state.photoElement, {
      theme: state.theme,
      format: state.format,
      name: state.name || "Siddharth Sharma",
      role: state.role || "Full Stack Developer",
      builderClass: state.builderClass || "GENESIS BUILDER",
      skills: state.skills || "React · Node.js · Canvas · Web3",
      funField: state.funField,
      funValue: state.funValue,
      zoom: state.zoom,
      offsetY: state.offsetY
    });
  }
}

async function generateFinalIdentity() {
  hideError();

  if (!inputName.value.trim()) {
    showError("Add your name before forging your Builder Identity.");
    inputName.focus();
    return;
  }

  showSpinner("INITIALIZING BUILDER ID...");

  setTimeout(() => {
    spinnerText.textContent = "COMPOSING GOA GRAPHICS...";
  }, 500);

  setTimeout(() => {
    spinnerText.textContent = "BUILDER VERIFIED!";
  }, 950);

  setTimeout(async () => {
    try {
      await updateCanvasPreview();

      compositionCanvas.toBlob((blob) => {
        if (!blob) {
          showError("Could not generate card image blob.");
          hideSpinner();
          return;
        }

        if (state.currentResultBlobUrl) {
          URL.revokeObjectURL(state.currentResultBlobUrl);
        }

        const fileUrl = URL.createObjectURL(blob);
        state.currentResultBlobUrl = fileUrl;

        resultImage.src = fileUrl;
        btnDownload.href = fileUrl;

        const sanitizedName = (state.name || "builder").toLowerCase().replace(/[^a-z0-9]/g, "-");
        btnDownload.download = `hh-goa-2026-builder-card-${sanitizedName}.png`;

        hideSpinner();
        switchStep("result");
      }, "image/png");

    } catch (err) {
      console.error("Card generation failure:", err);
      showError("Image generation failed. Please try again.");
      hideSpinner();
    }
  }, 1300);
}

function shareToX() {
  const bClass = state.builderClass || "GENESIS BUILDER";
  const bRole = state.role || "Developer";

  const text = `Just forged my Hacker House Goa 2026 Builder Identity 🌴💻\n\nBuilder Class: ${bClass}\nStack: ${bRole}\n\nBuild your identity: https://hhgoa2026.com\n#FrameInGoa #HHGoa2026 #HackerHouseGoa`;

  const xUrl = `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
  window.open(xUrl, "_blank");
}

function copyShareCaptionText() {
  const bClass = state.builderClass || "GENESIS BUILDER";
  const bRole = state.role || "Developer";

  const text = `Just forged my Hacker House Goa 2026 Builder Identity 🌴💻\n\nBuilder Class: ${bClass}\nStack: ${bRole}\n\n#FrameInGoa #HHGoa2026 #HackerHouseGoa`;

  if (navigator.clipboard) {
    navigator.clipboard.writeText(text).then(() => {
      showToast("Copied share caption to clipboard! 📋");
    }).catch(() => {
      showToast("Caption ready! Share on X directly.");
    });
  } else {
    showToast("Caption ready! Share on X directly.");
  }
}

function showToast(msg) {
  toastMessage.textContent = msg;
  toastMessage.classList.add("visible");
  setTimeout(() => {
    toastMessage.classList.remove("visible");
  }, 2500);
}

function showSpinner(text) {
  spinnerText.textContent = text;
  spinnerOverlay.classList.add("visible");
}

function hideSpinner() {
  spinnerOverlay.classList.remove("visible");
}

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.add("visible");
}

function hideError() {
  errorBox.classList.remove("visible");
}
