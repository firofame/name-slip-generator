import { CardDesignState } from '../types';
import { SLIP } from './printSpec';
import { fillFittedText } from './fitText';

export interface DrawOptions {
  /** Show the "NO PHOTO CHOSEN / UPLOAD" hint in an empty photo box. Off for exports and prints. */
  placeholderHint?: boolean;
}

// Fast custom hash function for generating unique barcodes based on the ID value
function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  value: string,
  darkColor: string
) {
  ctx.save();
  ctx.fillStyle = darkColor;
  
  // Deterministic seed from the value
  let seed = 0;
  for (let i = 0; i < value.length; i++) {
    seed += value.charCodeAt(i) * (i + 1);
  }

  // Alternate bars and spaces of 1-3 modules each (decorative, not a scannable symbology).
  // Note: the old code used a signed modulo that produced zero-width modules and big blobs.
  const moduleW = width / 95;
  const barH = height - 15;
  let curX = x;
  for (let i = 0; curX < x + width; i++) {
    const r = Math.sin(seed + i * 12.9898) * 43758.5453;
    const frac = r - Math.floor(r); // always in [0, 1)
    const modules = 1 + Math.floor(frac * 3);
    const segW = Math.min(modules * moduleW, x + width - curX);
    if (i % 2 === 0) ctx.fillRect(curX, y, segW, barH);
    curX += segW;
  }

  // Write the text under the barcode
  ctx.font = '13px "Fira Code", monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = darkColor + 'b0'; // 70% opacity
  ctx.fillText(value.toUpperCase(), x + width / 2, y + height);
  ctx.restore();
}

// Function to draw beautiful mock cursive signature
function drawCursiveSignature(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  name: string,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  
  // Start drawing cursive-like signature path
  ctx.beginPath();
  
  // A stylized starting swirl
  ctx.moveTo(x + 10, y + height - 25);
  ctx.bezierCurveTo(x + 20, y + 10, x + 35, y + 5, x + 40, y + height - 20);
  
  // Some random cursive looking loops
  let curX = x + 40;
  const nameLen = Math.min(name.length, 12);
  for (let i = 0; i < nameLen; i++) {
    const waveHeight = 8 + (Math.sin(i * 1.7) * 4);
    ctx.bezierCurveTo(
      curX + 8, y + height - 20 - waveHeight,
      curX + 12, y + height - 20 + waveHeight,
      curX + 16, y + height - 20
    );
    curX += 14;
  }
  
  // Elegant swooping underlining stroke at the end
  ctx.bezierCurveTo(
    curX + 10, y + height - 22,
    curX + 25, y + height - 15,
    curX + 35, y + height - 25
  );
  ctx.moveTo(x + 15, y + height - 10);
  ctx.quadraticCurveTo(x + width / 2, y + height - 5, curX + 30, y + height - 12);
  
  ctx.stroke();
  ctx.restore();
}

// Function to draw vector badges
function drawVectorBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  type: string,
  color: string
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  
  const hSize = size / 2;
  const cx = x + hSize;
  const cy = y + hSize;

  if (type === 'edu') {
    // Draw graduation cap and star
    ctx.beginPath();
    ctx.moveTo(cx, cy - hSize + 5); // Diamond top
    ctx.lineTo(cx + hSize - 2, cy - hSize + 15);
    ctx.lineTo(cx, cy - hSize + 25);
    ctx.lineTo(cx - hSize + 2, cy - hSize + 15);
    ctx.closePath();
    ctx.fill();
    
    // Cap base
    ctx.beginPath();
    ctx.moveTo(cx - hSize + 10, cy - hSize + 20);
    ctx.quadraticCurveTo(cx, cy - hSize + 30, cx + hSize - 10, cy - hSize + 20);
    ctx.lineTo(cx + hSize - 10, cy);
    ctx.quadraticCurveTo(cx, cy + 8, cx - hSize + 10, cy);
    ctx.closePath();
    ctx.stroke();

    // Shield outline
    ctx.beginPath();
    ctx.moveTo(cx - hSize, cy);
    ctx.lineTo(cx + hSize, cy);
    ctx.quadraticCurveTo(cx + hSize, cy + hSize - 5, cx, cy + hSize);
    ctx.quadraticCurveTo(cx - hSize, cy + hSize - 5, cx - hSize, cy);
    ctx.closePath();
    ctx.stroke();
    
    // Star inside shield
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(cx, cy + 15, 6, 0, Math.PI * 2);
    ctx.fill();

  } else if (type === 'science') {
    // Atom Orbit lines
    ctx.beginPath();
    ctx.ellipse(cx, cy, hSize, hSize / 3, Math.PI / 4, 0, Math.PI * 2);
    ctx.stroke();
    
    ctx.beginPath();
    ctx.ellipse(cx, cy, hSize, hSize / 3, -Math.PI / 4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, cy, hSize, hSize / 3, Math.PI / 2, 0, Math.PI * 2);
    ctx.stroke();
    
    // Central Nucleus
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();

    // Electrons
    ctx.beginPath();
    ctx.arc(cx + Math.cos(1) * 15, cy + Math.sin(1) * 8, 3, 0, Math.PI * 2);
    ctx.arc(cx - Math.cos(2) * 15, cy + Math.sin(2) * 11, 3, 0, Math.PI * 2);
    ctx.fill();

  } else if (type === 'creative') {
    // Paint Palette
    ctx.beginPath();
    ctx.arc(cx - 2, cy - 2, hSize - 4, 0.1 * Math.PI, 1.8 * Math.PI);
    ctx.quadraticCurveTo(cx - 15, cy - 8, cx - 10, cy + 10);
    ctx.closePath();
    ctx.stroke();
    
    // Color blobs
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 10, 3, 0, Math.PI * 2);
    ctx.arc(cx + 4, cy - 12, 3, 0, Math.PI * 2);
    ctx.arc(cx + 10, cy, 3, 0, Math.PI * 2);
    ctx.fill();

    // Brush
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy + 12);
    ctx.lineTo(cx + 12, cy - 12);
    ctx.lineWidth = 4;
    ctx.stroke();
    
    ctx.beginPath();
    ctx.arc(cx + 12, cy - 12, 4, 0, Math.PI * 2);
    ctx.fill();

  } else if (type === 'sports') {
    // Winged Shield
    ctx.beginPath();
    ctx.moveTo(cx, cy - hSize + 4);
    ctx.lineTo(cx + hSize - 2, cy - hSize + 4);
    ctx.lineTo(cx + hSize - 4, cy + 2);
    ctx.quadraticCurveTo(cx + hSize - 4, cy + hSize - 2, cx, cy + hSize);
    ctx.quadraticCurveTo(cx - hSize + 4, cy + hSize - 2, cx - hSize + 4, cy + 2);
    ctx.lineTo(cx - hSize + 2, cy - hSize + 4);
    ctx.closePath();
    ctx.stroke();

    // Center Stripes
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - hSize + 10);
    ctx.lineTo(cx - 4, cy + hSize - 10);
    ctx.moveTo(cx, cy - hSize + 10);
    ctx.lineTo(cx, cy + hSize - 10);
    ctx.moveTo(cx + 8, cy - hSize + 10);
    ctx.lineTo(cx + 4, cy + hSize - 10);
    ctx.stroke();

  } else if (type === 'tech') {
    // Code brackets hexagons
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      const rx = cx + Math.cos(angle) * (hSize - 2);
      const ry = cy + Math.sin(angle) * (hSize - 2);
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.closePath();
    ctx.stroke();
    
    // Code < > brackets
    ctx.beginPath();
    ctx.moveTo(cx - 8, cy - 6);
    ctx.lineTo(cx - 14, cy);
    ctx.lineTo(cx - 8, cy + 6);
    
    ctx.moveTo(cx + 8, cy - 6);
    ctx.lineTo(cx + 14, cy);
    ctx.lineTo(cx + 8, cy + 6);
    ctx.stroke();

    // Slash
    ctx.beginPath();
    ctx.moveTo(cx + 3, cy - 8);
    ctx.lineTo(cx - 3, cy + 8);
    ctx.stroke();
  }
  
  ctx.restore();
}

// Draw vector user placeholder avatar
function drawUserPlaceholder(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  accentColor: string,
  showHint: boolean
) {
  ctx.save();
  
  // Modern mesh gradient background inside photo box
  const meshG = ctx.createLinearGradient(dx, dy, dx + dw, dy + dh);
  meshG.addColorStop(0, '#f1f5f9');
  meshG.addColorStop(1, '#cbd5e1');
  ctx.fillStyle = meshG;
  ctx.fillRect(dx, dy, dw, dh);

  // Geometric abstract grids inside photo box
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.03)';
  ctx.lineWidth = 1.5;
  for (let offset = 20; offset < dw; offset += 30) {
    ctx.beginPath();
    ctx.moveTo(dx + offset, dy);
    ctx.lineTo(dx + offset, dy + dh);
    ctx.stroke();
  }
  for (let offset = 20; offset < dh; offset += 30) {
    ctx.beginPath();
    ctx.moveTo(dx, dy + offset);
    ctx.lineTo(dx + dw, dy + offset);
    ctx.stroke();
  }

  // Draw elegant head & shoulders vector silhouette
  const cx = dx + dw / 2;
  const cy = dy + dh / 2 - 10;
  
  ctx.fillStyle = accentColor + '20'; // Extra low opacity accent
  ctx.beginPath();
  ctx.arc(cx, cy + 20, 55, 0, Math.PI * 2);
  ctx.fill();
  
  ctx.strokeStyle = accentColor + '80'; // 50% opacity
  ctx.fillStyle = accentColor + '40'; // 25% opacity
  ctx.lineWidth = 3;
  
  // Head Circle
  ctx.beginPath();
  ctx.arc(cx, cy, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  
  // Shoulders Arc
  ctx.beginPath();
  ctx.arc(cx, cy + 90, 65, Math.PI, Math.PI * 2);
  ctx.quadraticCurveTo(cx - 50, cy + 45, cx - 65, cy + 90);
  ctx.fill();
  ctx.stroke();
  
  // Upload hint (screen preview only; never printed)
  if (showHint) {
    ctx.fillStyle = '#64748b';
    ctx.font = 'bold 13px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('NO PHOTO CHOSEN', cx, dy + dh - 32);
    ctx.font = '11px "Fira Code", monospace';
    ctx.fillText('UPLOAD ONE ON THE LEFT', cx, dy + dh - 16);
  }
  
  ctx.restore();
}

/** "3 - Div A", "3", "Div A" or "" depending on which parts are filled in. */
export function formatClassSection(classSection: string, divisionName: string): string {
  const cls = classSection.trim();
  const div = divisionName.trim();
  if (cls && div) return `${cls} - Div ${div}`;
  if (div) return `Div ${div}`;
  return cls;
}

// Helper to draw playful hand-drawn flowers
function drawPlayfulFlower(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  stemColor: string,
  petalColor: string
) {
  ctx.save();
  // Stem
  ctx.strokeStyle = stemColor;
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.quadraticCurveTo(cx - 15, cy - 25, cx - 8, cy - 45);
  ctx.stroke();

  // Green leaves on stem
  ctx.fillStyle = stemColor;
  ctx.beginPath();
  ctx.ellipse(cx - 11, cy - 20, 10, 4.5, -Math.PI / 4, 0, Math.PI * 2);
  ctx.fill();

  // Petals
  ctx.fillStyle = petalColor;
  const numPetals = 5;
  const petalRadius = 9.5;
  const ox = cx - 8;
  const oy = cy - 45;
  for (let i = 0; i < numPetals; i++) {
    const angle = (i * Math.PI * 2) / numPetals;
    const px = ox + Math.cos(angle) * 11;
    const py = oy + Math.sin(angle) * 11;
    ctx.beginPath();
    ctx.arc(px, py, petalRadius, 0, Math.PI * 2);
    ctx.fill();
  }

  // Yellow center block
  ctx.fillStyle = '#fbbf24'; // beautiful bright amber-yellow
  ctx.beginPath();
  ctx.arc(ox, oy, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Helper to draw hanging bunting flags with hand-drawn aesthetic
function drawBuntingFlags(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number
) {
  ctx.save();
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, (y1 + y2) / 2 + 16, x2, y2);
  ctx.stroke();

  const colors = ['#f87171', '#38bdf8', '#facc15', '#34d399', '#f472b6', '#a78bfa'];
  const numFlags = 6;
  for (let i = 0; i < numFlags; i++) {
    const t = (i + 0.5) / numFlags;
    // Quadratic equation: B(t) = (1-t)^2 * P0 + 2(1-t)t * P1 + t^2 * P2
    const cx = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * ((x1 + x2) / 2) + t * t * x2;
    const cy = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * ((y1 + y2) / 2 + 16) + t * t * y2;

    ctx.fillStyle = colors[i % colors.length];
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - 12, cy);
    ctx.lineTo(cx + 12, cy);
    ctx.lineTo(cx, cy + 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Main draw routine that paints the student label card onto an HTML5 Canvas of exactly
 * SLIP.widthPx x SLIP.heightPx pixels (9.2 x 5.2 cm at 300 DPI).
 */
export function drawCardToCanvas(
  canvas: HTMLCanvasElement,
  state: CardDesignState,
  userImage: HTMLImageElement | null,
  options: DrawOptions = {}
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const placeholderHint = options.placeholderHint ?? false;

  const w = SLIP.widthPx;
  const h = SLIP.heightPx;
  
  // Force high res canvas settings
  canvas.width = w;
  canvas.height = h;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  // Extract variables
  const {
    schoolName,
    studentName,
    classSection,
    divisionName,
    rollNo,
    subject,
    cardType,
    designStyle,
    primaryColor,
    secondaryColor,
    backgroundColor,
    bgPattern,
    fontStyle,
    layout,
    showBarcode,
    showSignatureLine,
    barcodeValue,
    badgeIcon,
    customTitle,
    photoRotate,
    photoZoom,
    photoPanX,
    photoPanY,
  } = state;

  // Clear Canvas
  ctx.clearRect(0, 0, w, h);

  if (designStyle === 'playful-doodle') {
    // =========================================================================
    // 🎨 PLAYFUL DOODLE THEME (Warm, Hand-drawn, Beautiful, Kids Label Style)
    // =========================================================================
    
    // 1. Draw Base Cream Background Solid
    ctx.fillStyle = backgroundColor || '#faf6ee';
    ctx.fillRect(0, 0, w, h);

    // 2. Playful Abstract Organic Blobs
    // Teal/Blue dynamic splash bottom-left
    ctx.fillStyle = primaryColor + 'cc'; // Custom primary with 80% opacity
    ctx.beginPath();
    ctx.moveTo(0, h - 290);
    ctx.bezierCurveTo(100, h - 280, 240, h - 110, 150, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Secondary lighter teal curve behind the bottom left
    ctx.fillStyle = primaryColor + '40';
    ctx.beginPath();
    ctx.moveTo(0, h - 200);
    ctx.bezierCurveTo(80, h - 180, 160, h - 60, 80, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();

    // Warm friendly golden crescent blob on the middle-left
    ctx.fillStyle = '#fde047'; // bright buttercup yellow
    ctx.beginPath();
    ctx.arc(0, 210, 135, -Math.PI / 2, Math.PI / 2);
    ctx.fill();

    // Soft coral red circle blob at the top-right corner
    ctx.fillStyle = '#f87171'; // soft cute red
    ctx.beginPath();
    ctx.arc(w - 180, 0, 115, 0, Math.PI);
    ctx.fill();

    // Playful small orange drops / bubble accents
    ctx.fillStyle = '#fb923c'; // vibrant orange
    ctx.beginPath();
    ctx.arc(220, h - 450, 15, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = secondaryColor || '#dc2626';
    ctx.beginPath();
    ctx.arc(120, h - h + 75, 20, 0, Math.PI * 2);
    ctx.fill();

    // 3. Draw Festive Bunting Flags on top right
    drawBuntingFlags(ctx, w - 290, 26, w - 48, 38);

    // 4. Draw Cute hand-drawn garden daisies in the margins
    drawPlayfulFlower(ctx, 330, h - 25, '#10b981', '#fb923c'); // Orange
    drawPlayfulFlower(ctx, 400, h - 40, '#10b981', '#fef08a'); // Butter Yellow
    drawPlayfulFlower(ctx, w - 340, h - 20, '#10b981', '#f87171'); // Coral Pink
    drawPlayfulFlower(ctx, w - 275, h - 35, '#10b981', '#60a5fa'); // Sky Blue

    // 5. Large rounded white card region housing all student info fields
    let cardX = 380;
    let cardY = 115;
    let cardW = 635;
    let cardH = 390;

    let pX = 75;
    let pY = 152;
    const pW = 255;
    const pH = 320;

    if (layout === 'right-photo') {
      pX = w - 75 - pW; // Right side
      cardX = 75;
    }

    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.04)';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 30);
    ctx.fill();
    ctx.restore();

    // Draw card classification title at the top header of the whiteboard card
    if (customTitle) {
      ctx.save();
      ctx.fillStyle = primaryColor;
      ctx.textAlign = 'left';
      fillFittedText(ctx, customTitle.toUpperCase(), cardX + 45, cardY + 62, cardW - 90, 28,
        (s) => `bold ${s}px "Space Grotesk", "Outfit", sans-serif`);
      
      // Underline divider line for header
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cardX + 45, cardY + 82);
      ctx.lineTo(cardX + cardW - 45, cardY + 82);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Draw Fields with gorgeous handdrawn line dash system
    // Leave room for the optional title header so rows never collide with its divider
    let curY = customTitle ? cardY + 130 : cardY + 84;
    const rowGap = customTitle ? 70 : 78;
    const textStartX = cardX + 45;
    const textEndX = cardX + cardW - 45;

    const labelFont = '700 24px "Space Grotesk", "Outfit", sans-serif';
    const valueFontFor = (size: number) => `700 ${size}px "Space Grotesk", "Outfit", "Comic Sans MS", cursive`;
    const drawValue = (value: string, x: number, maxX: number) => {
      ctx.save();
      ctx.fillStyle = secondaryColor || '#dc2626';
      fillFittedText(ctx, value, x, curY - 3, maxX - x - 4, 28, valueFontFor, 14);
      ctx.restore();
    };

    const drawDottedRow = (label: string, value: string) => {
      // Draw Label
      ctx.fillStyle = '#1e293b'; // slate 800
      ctx.font = labelFont;
      ctx.fillText(label, textStartX, curY);
      const firstLabelWidth = ctx.measureText(label).width;

      // Standard single field row
      // Dotted line
      ctx.save();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.moveTo(textStartX + firstLabelWidth + 10, curY + 4);
      ctx.lineTo(textEndX, curY + 4);
      ctx.stroke();
      ctx.restore();

      // Value on top of dotted line (shrunk to fit long names / school names)
      drawValue(value, textStartX + firstLabelWidth + 20, textEndX);

      curY += rowGap;
    };

    const drawThreeDottedRow = (
      l1: string, v1: string,
      l2: string, v2: string,
      l3: string, v3: string
    ) => {
      // Columns starting slots (Available printable width ~ 545px)
      const col2Start = textStartX + 175;
      const col3Start = textStartX + 325;

      // ---- FIELD 1 (Class) ----
      ctx.fillStyle = '#1e293b';
      ctx.font = labelFont;
      ctx.fillText(l1, textStartX, curY);
      const w1 = ctx.measureText(l1).width;

      ctx.save();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.moveTo(textStartX + w1 + 8, curY + 4);
      ctx.lineTo(col2Start - 15, curY + 4);
      ctx.stroke();
      ctx.restore();

      drawValue(v1, textStartX + w1 + 15, col2Start - 15);

      // ---- FIELD 2 (Div) ----
      ctx.fillStyle = '#1e293b';
      ctx.font = labelFont;
      ctx.fillText(l2, col2Start, curY);
      const w2 = ctx.measureText(l2).width;

      ctx.save();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.moveTo(col2Start + w2 + 8, curY + 4);
      ctx.lineTo(col3Start - 15, curY + 4);
      ctx.stroke();
      ctx.restore();

      drawValue(v2, col2Start + w2 + 15, col3Start - 15);

      // ---- FIELD 3 (Roll no) ----
      ctx.fillStyle = '#1e293b';
      ctx.font = labelFont;
      ctx.fillText(l3, col3Start, curY);
      const w3 = ctx.measureText(l3).width;

      ctx.save();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([2, 5]);
      ctx.beginPath();
      ctx.moveTo(col3Start + w3 + 8, curY + 4);
      ctx.lineTo(textEndX, curY + 4);
      ctx.stroke();
      ctx.restore();

      drawValue(v3, col3Start + w3 + 15, textEndX);

      curY += rowGap;
    };

    // Render Playful text lines
    // Empty fields stay blank so they can be filled in by hand after printing
    ctx.textAlign = 'left';
    drawDottedRow("Name :", studentName.trim());
    drawThreeDottedRow("Class :", classSection.trim(), "Div :", divisionName.trim(), "Roll no :", rollNo.trim());
    drawDottedRow("Subject :", subject.trim());
    drawDottedRow("School :", schoolName.trim());

    // 7. Optional barcode or signature on bottom
    if (showBarcode) {
      drawBarcode(ctx, cardX + 45, cardY + cardH + 12, 240, 40, barcodeValue || 'STU-12', '#1e293b');
    }
    if (showSignatureLine) {
      const sigX = cardX + cardW - 245;
      const sigY = cardY + cardH + 4;
      ctx.save();
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sigX, sigY + 30);
      ctx.lineTo(sigX + 195, sigY + 30);
      ctx.stroke();
      drawCursiveSignature(ctx, sigX + 10, sigY - 10, 175, 30, studentName, '#1d4ed8');
      ctx.restore();
    }

    // 8. Photo box with bold gorgeous squircle outline
    ctx.save();
    ctx.strokeStyle = '#fb923c'; // playful pumpkin orange
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(pX, pY, pW, pH, 38);
    ctx.stroke();

    // Golden inner border
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Clipping path
    ctx.beginPath();
    ctx.roundRect(pX + 3, pY + 3, pW - 6, pH - 6, 35);
    ctx.clip();

    if (userImage && userImage.complete && userImage.naturalWidth > 0) {
      const cx = pX + pW / 2;
      const cy = pY + pH / 2;

      ctx.translate(cx + photoPanX, cy + photoPanY);
      ctx.rotate((photoRotate * Math.PI) / 180);

      const iw = userImage.naturalWidth;
      const ih = userImage.naturalHeight;
      const coverScale = Math.max((pW - 6) / iw, (pH - 6) / ih);
      const baseW = iw * coverScale;
      const baseH = ih * coverScale;

      ctx.scale(photoZoom, photoZoom);
      ctx.drawImage(userImage, -baseW / 2, -baseH / 2, baseW, baseH);
    } else {
      drawUserPlaceholder(ctx, pX + 3, pY + 3, pW - 6, pH - 6, primaryColor, placeholderHint);
    }
    ctx.restore();

  } else {
    // =========================================================================
    // 🏛️ PROFESSIONAL THEME (Original High-Resolution Classic Layout)
    // =========================================================================

    // 1. Draw Base Background Solid
    ctx.fillStyle = backgroundColor;
    ctx.fillRect(0, 0, w, h);

    // 2. Add Background Patterns for sophisticated texture
    if (bgPattern === 'gradient') {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, backgroundColor);
      grad.addColorStop(0.5, backgroundColor);
      grad.addColorStop(1, primaryColor + '18'); // 10% opacity primary blend
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    } else if (bgPattern === 'dots') {
      ctx.fillStyle = primaryColor + '08'; // 5% opacity
      const radius = 1.8;
      const spacing = 28;
      for (let x = 14; x < w; x += spacing) {
        for (let y = 14; y < h; y += spacing) {
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (bgPattern === 'grid') {
      ctx.strokeStyle = primaryColor + '06'; // 4% opacity
      ctx.lineWidth = 1.2;
      const gap = 32;
      ctx.beginPath();
      for (let x = 0; x < w; x += gap) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = 0; y < h; y += gap) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();
    } else if (bgPattern === 'stripes') {
      ctx.strokeStyle = primaryColor + '04'; // 3% opacity
      ctx.lineWidth = 10;
      const gap = 40;
      ctx.beginPath();
      for (let offset = -h; offset < w; offset += gap) {
        ctx.moveTo(offset, 0);
        ctx.lineTo(offset + h, h);
      }
      ctx.stroke();
    }

    // 3. Draw Watermark Large Crest Silhouette in the center at low opacity
    ctx.save();
    drawVectorBadge(ctx, w / 2 - 130, h / 2 - 130, 260, badgeIcon !== 'none' ? badgeIcon : 'edu', primaryColor + '04');
    ctx.restore();

    // 4. Set Typography Font Families mapping
    const fontFamMap = {
      sans: '"Outfit", "Inter", sans-serif',
      serif: '"Playfair Display", Georgia, serif',
      display: '"Space Grotesk", Impact, Arial, sans-serif',
      mono: '"Fira Code", Courier, monospace',
      playful: '"Space Grotesk", "Outfit", sans-serif'
    };
    const fontFam = fontFamMap[fontStyle] || fontFamMap.sans;

    // 5. Layout Sizing and Coordinates mapping
    let pX = 80;
    let pY = 148;
    const pW = 260;
    const pH = 330;

    let textStartX = 400;
    let textWidthLimit = 600;

    if (layout === 'right-photo') {
      pX = w - 80 - pW; // 1086 - 80 - 260 = 746 px
      textStartX = 80;
      textWidthLimit = 590;
    } else if (layout === 'top-photo') {
      pX = 80;
      pY = 138;
      textStartX = 390;
      textWidthLimit = 610;
    }

    // 6. Draw Solid Frame Border accents
    ctx.fillStyle = primaryColor;
    ctx.fillRect(0, 0, w, 24);
    ctx.fillStyle = secondaryColor;
    ctx.fillRect(0, h - 16, w, 16);

    ctx.strokeStyle = primaryColor + '1b'; // 10% opacity
    ctx.lineWidth = 1.5;
    ctx.strokeRect(30, 40, w - 60, h - 80);

    // 7. Draw School Header Section
    ctx.save();
    let schoolHeaderX = textStartX;
    if (badgeIcon !== 'none') {
      drawVectorBadge(ctx, textStartX, 62, 50, badgeIcon, secondaryColor);
      schoolHeaderX += 65;
    }

    // Draw school name
    ctx.fillStyle = primaryColor;
    ctx.textAlign = 'left';
    const headerRight = customTitle ? w - 255 : w - 60;
    fillFittedText(ctx, schoolName.trim().toUpperCase(), schoolHeaderX, 86, headerRight - schoolHeaderX, 24,
      (s) => `bold ${s}px ${fontFam}`, 12);

    // Draw division line
    ctx.strokeStyle = secondaryColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(textStartX, 110);
    ctx.lineTo(w - 60, 110);
    ctx.stroke();

    // Draw Card type Tag capsule
    if (customTitle) {
      ctx.fillStyle = primaryColor;
      ctx.beginPath();
      ctx.roundRect(w - 240, 60, 180, 32, 16);
      ctx.fill();

      ctx.fillStyle = backgroundColor;
      ctx.textAlign = 'center';
      fillFittedText(ctx, customTitle.toUpperCase(), w - 150, 81, 160, 12, (s) => `bold ${s}px "Fira Code", monospace`, 8);
    }
    ctx.restore();

    // 8. Draw Student details variables
    ctx.save();
    let itemY = 168;
    const lineSpacing = 68;

    const drawField = (label: string, val: string, customSize = 28) => {
      ctx.fillStyle = primaryColor + '99';
      ctx.font = `bold 12px "Fira Code", monospace`;
      ctx.fillText(label.toUpperCase(), textStartX, itemY);

      ctx.fillStyle = primaryColor;
      fillFittedText(ctx, val, textStartX, itemY + 28, textWidthLimit, customSize, (s) => `bold ${s}px ${fontFam}`);
      
      itemY += lineSpacing;
    };

    if (cardType === 'book-label') {
      drawField('subject / book title', subject.trim(), 30);
      drawField('student name', studentName.trim());
      drawField('class & section', formatClassSection(classSection, divisionName));
      
      // Roll inline
      ctx.fillStyle = primaryColor + '99';
      ctx.font = 'bold 12px "Fira Code", monospace';
      ctx.fillText('ROLL NUMBER', textStartX, itemY);
      ctx.fillStyle = primaryColor;
      fillFittedText(ctx, rollNo.trim(), textStartX, itemY + 26, 165, 24, (s) => `bold ${s}px ${fontFam}`);

      ctx.fillStyle = primaryColor + '99';
      ctx.font = 'bold 12px "Fira Code", monospace';
      ctx.fillText('SCHOOL', textStartX + 180, itemY);
      ctx.fillStyle = primaryColor;
      fillFittedText(ctx, schoolName.trim(), textStartX + 180, itemY + 26, textWidthLimit - 180, 24, (s) => `bold ${s}px ${fontFam}`, 12);

    } else {
      drawField('student name', studentName.trim(), 32);
      drawField('class & section', formatClassSection(classSection, divisionName));
      
      ctx.fillStyle = primaryColor + '99';
      ctx.font = 'bold 12px "Fira Code", monospace';
      ctx.fillText('ROLL NUMBER', textStartX, itemY);
      ctx.fillStyle = primaryColor;
      fillFittedText(ctx, rollNo.trim(), textStartX, itemY + 26, 165, 24, (s) => `bold ${s}px ${fontFam}`);

      ctx.fillStyle = primaryColor + '99';
      ctx.font = 'bold 12px "Fira Code", monospace';
      ctx.fillText('PRIMARY SUBJECT', textStartX + 180, itemY);
      ctx.fillStyle = primaryColor;
      fillFittedText(ctx, subject.trim(), textStartX + 180, itemY + 26, textWidthLimit - 180, 24, (s) => `bold ${s}px ${fontFam}`, 12);
    }
    ctx.restore();

    // 9. Draw Barcode if toggled
    if (showBarcode) {
      let barX = textStartX;
      let barY = 445;
      if (layout === 'right-photo') {
        barX = 80;
      }
      drawBarcode(ctx, barX, barY, 260, 50, barcodeValue || 'STU-9901', primaryColor);
    }

    // 10. Draw Signature Spot if toggled
    if (showSignatureLine) {
      let sigX = w - 300;
      let sigY = 440;
      if (layout === 'right-photo') {
        sigX = 400;
      }
      
      ctx.save();
      ctx.strokeStyle = primaryColor + '50';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(sigX, sigY + 40);
      ctx.lineTo(sigX + 220, sigY + 40);
      ctx.stroke();

      drawCursiveSignature(ctx, sigX + 15, sigY, 190, 40, studentName, '#1e40af');

      ctx.fillStyle = primaryColor + '90';
      ctx.font = '11px "Fira Code", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('AUTHORISED SIGNATURE', sigX + 110, sigY + 56);
      ctx.restore();
    }

    // 11. Render Photo frame
    ctx.save();
    ctx.strokeStyle = primaryColor + '1b';
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.roundRect(pX, pY, pW, pH, 20);
    ctx.stroke();

    ctx.strokeStyle = secondaryColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(pX + 3, pY + 3, pW - 6, pH - 6, 17);
    ctx.clip();

    if (userImage && userImage.complete && userImage.naturalWidth > 0) {
      const cx = pX + pW / 2;
      const cy = pY + pH / 2;

      ctx.translate(cx + photoPanX, cy + photoPanY);
      ctx.rotate((photoRotate * Math.PI) / 180);

      const iw = userImage.naturalWidth;
      const ih = userImage.naturalHeight;
      const coverScale = Math.max((pW - 6) / iw, (pH - 6) / ih);
      const baseW = iw * coverScale;
      const baseH = ih * coverScale;

      ctx.scale(photoZoom, photoZoom);
      ctx.drawImage(userImage, -baseW / 2, -baseH / 2, baseW, baseH);
    } else {
      drawUserPlaceholder(ctx, pX + 3, pY + 3, pW - 6, pH - 6, primaryColor, placeholderHint);
    }
    ctx.restore();

    // Hanger Slot Notch details
    if (cardType === 'id-card') {
      ctx.save();
      ctx.fillStyle = backgroundColor;
      ctx.strokeStyle = primaryColor + '50';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const hx = w / 2;
      const hy = 16;
      ctx.roundRect(hx - 50, hy, 100, 16, 8);
      ctx.fill();
      ctx.stroke();
      
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(hx - 35, hy + 4, 70, 8, 4);
      ctx.fill();
      ctx.restore();
    }
  }

}
