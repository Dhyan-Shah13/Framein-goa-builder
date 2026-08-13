// HH Goa 2026 - Canvas Image Composition Engine (Art-Directed Pass Generator)

async function ensureFontsLoaded() {
  if (document.fonts) {
    try {
      await document.fonts.ready;
    } catch (e) {
      console.warn("Font loading check warning:", e);
    }
  }
}

// Generate persistent unique Builder ID
function generateBuilderId(nameText) {
  const base = nameText ? nameText.trim().replace(/\s+/g, "").toUpperCase() : "BUILDER";
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    hash = base.charCodeAt(i) + ((hash << 5) - hash);
  }
  const idNum = Math.abs(hash % 9000) + 1000;
  return `HHG-26-${idNum}`;
}

// Helper to draw crop / bracket marks
function drawCropMarks(ctx, x, y, width, height, length = 24, thickness = 2, color = "#075B3A") {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = thickness;
  ctx.lineCap = "square";

  // Top Left
  ctx.beginPath();
  ctx.moveTo(x + length, y);
  ctx.lineTo(x, y);
  ctx.lineTo(x, y + length);
  ctx.stroke();

  // Top Right
  ctx.beginPath();
  ctx.moveTo(x + width - length, y);
  ctx.lineTo(x + width, y);
  ctx.lineTo(x + width, y + length);
  ctx.stroke();

  // Bottom Left
  ctx.beginPath();
  ctx.moveTo(x + length, y + height);
  ctx.lineTo(x, y + height);
  ctx.lineTo(x, y + height - length);
  ctx.stroke();

  // Bottom Right
  ctx.beginPath();
  ctx.moveTo(x + width - length, y + height);
  ctx.lineTo(x + width, y + height);
  ctx.lineTo(x + width, y + height - length);
  ctx.stroke();

  ctx.restore();
}

// Helper to draw photo object-fit cover with zoom & Y-offset
function drawPhotoCover(ctx, img, x, y, w, h, zoom = 1.0, offsetY = 0) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();

  const imgAspect = img.width / img.height;
  const rectAspect = w / h;

  let sw, sh, sx, sy;

  if (imgAspect > rectAspect) {
    sh = img.height / zoom;
    sw = (img.height * rectAspect) / zoom;
    sx = (img.width - sw) / 2;
    sy = (img.height - sh) / 2 + offsetY;
  } else {
    sw = img.width / zoom;
    sh = (img.width / rectAspect) / zoom;
    sx = (img.width - sw) / 2;
    sy = (img.height - sh) / 2 + offsetY;
  }

  sx = Math.max(0, Math.min(img.width - sw, sx));
  sy = Math.max(0, Math.min(img.height - sh, sy));

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

// Draw dynamic technical barcode
function drawBarcode(ctx, startX, startY, width, height, code, color = "#075B3A") {
  ctx.save();
  ctx.fillStyle = color;

  let seed = 0;
  for (let i = 0; i < code.length; i++) {
    seed += code.charCodeAt(i);
  }

  let currentX = startX;
  const endX = startX + width;

  let state = seed;
  const nextRandom = () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };

  while (currentX < endX - 10) {
    const r = nextRandom();
    const barWidth = r < 0.35 ? 2 : r < 0.75 ? 4 : 8;
    const spacing = nextRandom() < 0.5 ? 2 : 4;

    if (currentX + barWidth > endX) break;

    ctx.fillRect(currentX, startY, barWidth, height);
    currentX += barWidth + spacing;
  }

  ctx.restore();
}

// Draw Canvas QR Code matrix with finder patterns
function drawCanvasQrCode(ctx, x, y, size, codeString, primaryColor = "#075B3A", bg = "#F8F2DF") {
  ctx.save();
  ctx.fillStyle = bg;
  ctx.fillRect(x, y, size, size);
  ctx.strokeStyle = primaryColor;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, size, size);

  const modules = 21;
  const cellSize = (size - 12) / modules;
  const startX = x + 6;
  const startY = y + 6;

  let seed = 0;
  for (let i = 0; i < codeString.length; i++) {
    seed += codeString.charCodeAt(i) * (i + 1);
  }

  const isFinderPattern = (r, c) => {
    if (r < 7 && c < 7) return true;
    if (r < 7 && c >= modules - 7) return true;
    if (r >= modules - 7 && c < 7) return true;
    return false;
  };

  const drawFinder = (fr, fc) => {
    const fx = startX + fc * cellSize;
    const fy = startY + fr * cellSize;
    const fw = 7 * cellSize;

    ctx.fillStyle = primaryColor;
    ctx.fillRect(fx, fy, fw, fw);

    ctx.fillStyle = bg;
    ctx.fillRect(fx + cellSize, fy + cellSize, 5 * cellSize, 5 * cellSize);

    ctx.fillStyle = primaryColor;
    ctx.fillRect(fx + 2 * cellSize, fy + 2 * cellSize, 3 * cellSize, 3 * cellSize);
  };

  drawFinder(0, 0);
  drawFinder(0, modules - 7);
  drawFinder(modules - 7, 0);

  let state = seed;
  const nextRandom = () => {
    state = (state * 9301 + 49297) % 233280;
    return state / 233280;
  };

  ctx.fillStyle = primaryColor;
  for (let r = 0; r < modules; r++) {
    for (let c = 0; c < modules; c++) {
      if (isFinderPattern(r, c)) continue;

      if (nextRandom() > 0.45) {
        ctx.fillRect(startX + c * cellSize, startY + r * cellSize, cellSize, cellSize);
      }
    }
  }

  ctx.restore();
}

// Draw tropical palm leaves vector line art
function drawPalmLeavesAccents(ctx, canvasWidth, canvasHeight, color = "rgba(7, 91, 58, 0.08)") {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(canvasWidth - 40, 40);
  ctx.quadraticCurveTo(canvasWidth - 180, 120, canvasWidth - 260, 240);
  ctx.stroke();

  for (let i = 0; i < 6; i++) {
    const t = i / 5;
    const fx = (canvasWidth - 40) * (1 - t) + (canvasWidth - 260) * t;
    const fy = 40 * (1 - t) + 240 * t;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx - 40 - i * 10, fy + 50 + i * 8);
    ctx.stroke();
  }

  ctx.restore();
}

/**
 * Main Builder Card Composer
 */
async function drawBuilderCard(canvas, imgElement, options = {}) {
  await ensureFontsLoaded();
  const ctx = canvas.getContext("2d");

  const theme = options.theme || "heritage"; // "heritage", "coastal", "terminal"
  const format = options.format || "4:5";   // "4:5", "9:16", "1:1"
  const zoom = options.zoom || 1.0;
  const offsetY = options.offsetY || 0;

  let canvasW = 1080;
  let canvasH = 1350; // Default 4:5 Social Portrait

  if (format === "9:16") {
    canvasW = 1080;
    canvasH = 1920;
  } else if (format === "1:1") {
    canvasW = 1080;
    canvasH = 1080;
  }

  canvas.width = canvasW;
  canvas.height = canvasH;

  // Strict Color System Assignments
  let bgFill = "#F8F2DF";       // Cream Paper
  let cardBorder = "#075B3A";   // Deep Goa Green
  let textPrimary = "#17352A";  // Dark Ink Green
  let textSecondary = "#5D665F";
  let badgeBg = "#F4C928";      // Sun Yellow
  let badgeText = "#075B3A";
  let accentPink = "#F30A78";
  let gridLine = "rgba(7, 91, 58, 0.08)";

  if (theme === "coastal") {
    bgFill = "#FBF8EE";
    cardBorder = "#075B3A";
    textPrimary = "#17352A";
    badgeBg = "#F30A78";        // Hot Pink Badge
    badgeText = "#FFFFFF";
    gridLine = "rgba(0, 150, 200, 0.07)";
  } else if (theme === "terminal") {
    bgFill = "#F4ECD8";
    cardBorder = "#17352A";
    textPrimary = "#075B3A";
    badgeBg = "#075B3A";
    badgeText = "#F4C928";
    gridLine = "rgba(23, 53, 42, 0.1)";
  }

  // 1. Draw Paper Background
  ctx.fillStyle = bgFill;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Background Grid Lines
  ctx.strokeStyle = gridLine;
  ctx.lineWidth = 1;
  const gridSize = 60;
  for (let gx = 0; gx < canvasW; gx += gridSize) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, canvasH);
    ctx.stroke();
  }
  for (let gy = 0; gy < canvasH; gy += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(canvasW, gy);
    ctx.stroke();
  }

  // Vector Palm Leaf Accents
  drawPalmLeavesAccents(ctx, canvasW, canvasH, "rgba(7, 91, 58, 0.07)");

  // 2. Outer Ticket Pass Frame Guide
  const margin = 60;
  ctx.strokeStyle = cardBorder;
  ctx.lineWidth = 4;
  ctx.strokeRect(margin, margin, canvasW - 2 * margin, canvasH - 2 * margin);

  // Inner border detail
  ctx.lineWidth = 1;
  ctx.strokeRect(margin + 8, margin + 8, canvasW - 2 * margin - 16, canvasH - 2 * margin - 16);

  // 3. Header Section
  ctx.fillStyle = textPrimary;
  ctx.textBaseline = "top";

  // Main Event Header Title
  ctx.textAlign = "left";
  ctx.font = "700 52px 'Space Grotesk', sans-serif";
  ctx.fillText("HACKER HOUSE GOA", margin + 25, margin + 20);

  // Sub Header Year & Tagline
  ctx.fillStyle = accentPink;
  ctx.font = "700 24px 'Space Grotesk', sans-serif";
  ctx.fillText("2026 // OFFICIAL BUILDER PASS", margin + 25, margin + 82);

  // Top Right Registration ID & Coordinates
  const builderId = generateBuilderId(options.name);
  ctx.textAlign = "right";
  ctx.fillStyle = cardBorder;
  ctx.font = "bold 22px 'Share Tech Mono', monospace";
  ctx.fillText(builderId, canvasW - margin - 25, margin + 25);

  ctx.fillStyle = textSecondary;
  ctx.font = "14px 'Share Tech Mono', monospace";
  ctx.fillText("15.2993° N, 74.1240° E", canvasW - margin - 25, margin + 60);
  ctx.fillText("OCTOBER 28–31, 2026", canvasW - margin - 25, margin + 82);

  // Divider Line
  ctx.strokeStyle = cardBorder;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(margin, margin + 120);
  ctx.lineTo(canvasW - margin, margin + 120);
  ctx.stroke();

  // 4. Photo Frame Placement
  let photoSize = 520;
  let photoX = margin + 25;
  let photoY = margin + 150;

  if (format === "1:1") {
    photoSize = 420;
    photoX = margin + 25;
    photoY = margin + 145;
  } else if (format === "9:16") {
    photoSize = 560;
    photoX = (canvasW - photoSize) / 2;
    photoY = margin + 150;
  }

  // Draw Photo Backdrop Box
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(photoX, photoY, photoSize, photoSize);

  // User Photo
  drawPhotoCover(ctx, imgElement, photoX, photoY, photoSize, photoSize, zoom, offsetY);

  // Photo Frame Border
  ctx.strokeStyle = cardBorder;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(photoX, photoY, photoSize, photoSize);

  // Crop Marks
  drawCropMarks(ctx, photoX - 10, photoY - 10, photoSize + 20, photoSize + 20, 24, 2, accentPink);

  // Verification Tag on Photo
  ctx.fillStyle = cardBorder;
  ctx.fillRect(photoX + 14, photoY + 14, 150, 28);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "bold 11px 'Share Tech Mono', monospace";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("VERIFIED BUILDER", photoX + 89, photoY + 28);

  // 5. Details Layout Section
  let detailsX = photoX + photoSize + 35;
  let detailsY = photoY;

  if (format === "9:16" || (format === "4:5" && photoSize > 500)) {
    detailsX = margin + 25;
    detailsY = photoY + photoSize + 35;
  }

  ctx.textBaseline = "top";
  ctx.textAlign = "left";

  // DOMINANT BUILDER NAME
  ctx.fillStyle = textPrimary;
  ctx.font = "700 48px 'Space Grotesk', sans-serif";
  const nameVal = options.name ? options.name.trim().toUpperCase() : "SIDDHARTH SHARMA";
  ctx.fillText(nameVal, detailsX, detailsY);

  // Role / Stack
  ctx.fillStyle = textSecondary;
  ctx.font = "500 22px 'Space Grotesk', sans-serif";
  const roleVal = options.role ? options.role.trim() : "Full Stack Developer";
  ctx.fillText(`ROLE: ${roleVal}`, detailsX, detailsY + 56);

  // BUILDER CLASS BADGE (Sun Yellow / Hot Pink Box)
  const classText = options.builderClass ? options.builderClass.toUpperCase() : "GENESIS BUILDER";
  ctx.font = "bold 26px 'Space Grotesk', sans-serif";
  const classWidth = ctx.measureText(classText).width;

  const badgeY = detailsY + 98;
  ctx.fillStyle = badgeBg;
  ctx.fillRect(detailsX, badgeY, classWidth + 32, 46);

  ctx.fillStyle = badgeText;
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(classText, detailsX + 16, badgeY + 23);

  // Skills / Team Line
  ctx.textBaseline = "top";
  const skillsVal = options.skills || "React · Node.js · Canvas · Web3";
  ctx.fillStyle = textPrimary;
  ctx.font = "500 18px 'Space Grotesk', sans-serif";
  ctx.fillText(`SKILLS: ${skillsVal}`, detailsX, badgeY + 62);

  // Optional Fun Field
  if (options.funField && options.funValue) {
    const fLabel = options.funField.trim().toUpperCase();
    const fVal = options.funValue.trim();

    ctx.fillStyle = accentPink;
    ctx.font = "bold 15px 'Share Tech Mono', monospace";
    ctx.fillText(`// [${fLabel}]`, detailsX, badgeY + 96);

    ctx.fillStyle = textPrimary;
    ctx.font = "500 20px 'Space Grotesk', sans-serif";
    ctx.fillText(fVal, detailsX, badgeY + 118);
  }

  // 6. QR Code & Footer Verification Section
  const qrSize = 130;
  const qrX = canvasW - margin - qrSize - 25;
  const qrY = canvasH - margin - qrSize - 25;

  const verifyUrl = `https://hhgoa2026.com/verify?id=${builderId}`;
  drawCanvasQrCode(ctx, qrX, qrY, qrSize, verifyUrl, cardBorder, bgFill);

  ctx.fillStyle = textSecondary;
  ctx.font = "bold 11px 'Share Tech Mono', monospace";
  ctx.textAlign = "center";
  ctx.fillText("SCAN TO VERIFY", qrX + qrSize / 2, qrY + qrSize + 6);

  // Footer Barcode & Hashtag
  const footerX = margin + 25;
  const footerY = canvasH - margin - 85;

  drawBarcode(ctx, footerX, footerY, 320, 44, `${builderId}-${nameVal.substring(0, 3)}`, cardBorder);
  ctx.fillStyle = textSecondary;
  ctx.font = "12px 'Share Tech Mono', monospace";
  ctx.textAlign = "left";
  ctx.fillText(`${builderId} // VERIFIED PASS`, footerX, footerY + 50);

  ctx.fillStyle = accentPink;
  ctx.font = "700 36px 'Space Grotesk', sans-serif";
  ctx.fillText("#FrameInGoa", footerX, footerY - 44);
}

// Backward compatibility alias
async function drawPfpFrame(canvas, imgElement, options = {}) {
  options.format = "1:1";
  await drawBuilderCard(canvas, imgElement, options);
}

window.drawBuilderCard = drawBuilderCard;
window.drawPfpFrame = drawPfpFrame;
window.drawBuilderIdCard = drawBuilderCard;
