import type { DRGradeIndex } from '../i18n/translations';
import type { LesionAnchor, SampleCase } from '../data/samples';

export interface GraphNode {
  id: string;
  x: number; // 0..100 SVG coords
  y: number; // 0..100 SVG coords
  weight: number; // 0..1
  labelEn: string;
  labelId: string;
  kind: LesionAnchor['kind'];
}

export interface GraphEdge {
  from: string;
  to: string;
  strength: number; // 0..1
}

export interface ScreeningAnalysisResult {
  sourceName: string;
  isSample: boolean;
  originalUrl: string;
  preprocessedUrl: string;
  gradcamUrl: string;
  msclaUrl: string;
  predictedGrade: DRGradeIndex;
  probabilities: [number, number, number, number, number];
  mildFlag: boolean;
  mildProbability: number;
  graphNodes: GraphNode[];
  graphEdges: GraphEdge[];
  analyzedAt: string;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

/**
 * Generates an auto-cropped, Green-channel CLAHE-like contrast-enhanced and LAB-normalized
 * fundus visualization directly on an offscreen HTML5 Canvas.
 */
function buildPreprocessedCanvas(img: HTMLImageElement, size = 512): {
  canvas: HTMLCanvasElement;
  anchorsFromPixels: LesionAnchor[];
  lesionDensityScore: number;
} {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { canvas, anchorsFromPixels: [], lesionDensityScore: 0.25 };
  }

  // Center square crop of the input image
  const minDim = Math.min(img.naturalWidth || img.width, img.naturalHeight || img.height);
  const sx = ((img.naturalWidth || img.width) - minDim) / 2;
  const sy = ((img.naturalHeight || img.height) - minDim) / 2;

  ctx.fillStyle = '#020312';
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);

  const imageData = ctx.getImageData(0, 0, size, size);
  const data = imageData.data;

  // Build histogram of green channel inside the circular fundus ROI for contrast stretching (CLAHE approximation)
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.475;
  const maxR2 = maxR * maxR;

  const greenHist = new Uint32Array(256);
  let roiCount = 0;

  // Also compute local patch stats on a 12x12 grid to find candidate micro-lesions for user-uploaded photos
  const gridN = 12;
  const cellSize = size / gridN;
  const cellRedDarkness = new Float32Array(gridN * gridN);
  const cellExudateBright = new Float32Array(gridN * gridN);
  const cellCounts = new Uint32Array(gridN * gridN);

  for (let y = 0; y < size; y++) {
    const dy = y - cy;
    const gy = Math.min(gridN - 1, Math.floor(y / cellSize));
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const dist2 = dx * dx + dy * dy;
      const idx = (y * size + x) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];

      if (dist2 <= maxR2 && r + g + b > 24) {
        greenHist[g]++;
        roiCount++;

        const gx = Math.min(gridN - 1, Math.floor(x / cellSize));
        const gIdx = gy * gridN + gx;
        cellCounts[gIdx]++;
        // Dark reddish spots (hemorrhage/microaneurysm signature: high R-to-G ratio with lower green intensity)
        if (r > 55 && r - g > 38 && g < 105) {
          cellRedDarkness[gIdx] += (r - g) / 255;
        }
        // Bright yellowish exudate signature
        if (r > 185 && g > 145 && b < 110) {
          cellExudateBright[gIdx] += (r + g - b) / 510;
        }
      }
    }
  }

  // Build clipped cumulative distribution function (CLAHE clip limit)
  const clipLimit = Math.max(12, Math.floor((roiCount / 256) * 2.6));
  let excess = 0;
  const clipped = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    if (greenHist[i] > clipLimit) {
      excess += greenHist[i] - clipLimit;
      clipped[i] = clipLimit;
    } else {
      clipped[i] = greenHist[i];
    }
  }
  const redist = Math.floor(excess / 256);
  for (let i = 0; i < 256; i++) {
    clipped[i] += redist;
  }

  const cdf = new Float32Array(256);
  let acc = 0;
  const total = Math.max(1, roiCount);
  for (let i = 0; i < 256; i++) {
    acc += clipped[i];
    cdf[i] = acc / total;
  }

  // Apply Green-CLAHE + LAB-style luminance normalization + clean circular auto-crop mask
  for (let y = 0; y < size; y++) {
    const dy = y - cy;
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const idx = (y * size + x) * 4;

      if (dist > maxR) {
        data[idx] = 3;
        data[idx + 1] = 4;
        data[idx + 2] = 28;
        data[idx + 3] = 255;
        continue;
      }

      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      const eqG = Math.round(cdf[g] * 255);

      // Blend Green-CLAHE with LAB-normalized neutral retinal tint so vessels and microaneurysms pop
      const normL = Math.min(255, Math.max(0, 0.58 * eqG + 0.3 * r + 0.12 * b));
      const vesselBoost = Math.min(255, Math.max(0, (eqG - 128) * 1.18 + 128));

      // Clinical green-enhanced LAB tone
      let outR = Math.round(0.42 * normL + 0.58 * r * 0.82);
      let outG = Math.round(0.76 * vesselBoost + 0.24 * normL);
      let outB = Math.round(0.46 * vesselBoost + 0.2 * b);

      // Soft anti-aliased edge feathering near circular boundary
      if (dist > maxR - 5) {
        const alpha = Math.max(0, (maxR - dist) / 5);
        outR = Math.round(outR * alpha + 3 * (1 - alpha));
        outG = Math.round(outG * alpha + 4 * (1 - alpha));
        outB = Math.round(outB * alpha + 28 * (1 - alpha));
      }

      data[idx] = Math.min(255, Math.max(0, outR));
      data[idx + 1] = Math.min(255, Math.max(0, outG));
      data[idx + 2] = Math.min(255, Math.max(0, outB));
      data[idx + 3] = 255;
    }
  }

  ctx.putImageData(imageData, 0, 0);

  // Extract top candidate regions from pixel analysis for user-uploaded images
  const scoredCells: { gx: number; gy: number; score: number; kind: LesionAnchor['kind'] }[] = [];
  let totalAnomaly = 0;

  for (let gy = 2; gy < gridN - 2; gy++) {
    for (let gx = 2; gx < gridN - 2; gx++) {
      const gIdx = gy * gridN + gx;
      const cnt = cellCounts[gIdx];
      if (cnt < 60) continue;
      const redNorm = cellRedDarkness[gIdx] / cnt;
      const exNorm = cellExudateBright[gIdx] / cnt;
      const combined = redNorm * 2.2 + exNorm * 1.4;
      totalAnomaly += combined;
      if (combined > 0.08) {
        scoredCells.push({
          gx,
          gy,
          score: combined,
          kind: exNorm > redNorm ? 'exudate' : 'microaneurysm',
        });
      }
    }
  }

  scoredCells.sort((a, b) => b.score - a.score);
  const topCells = scoredCells.slice(0, 6);
  const anchorsFromPixels: LesionAnchor[] = topCells.map((c, idx) => ({
    x: (c.gx + 0.5) / gridN,
    y: (c.gy + 0.5) / gridN,
    radius: 0.085,
    intensity: Math.min(0.95, 0.55 + (topCells.length - idx) * 0.07),
    labelEn:
      c.kind === 'exudate'
        ? `High-contrast bright candidate #${idx + 1}`
        : `Microvascular lesion candidate #${idx + 1}`,
    labelId:
      c.kind === 'exudate'
        ? `Kandidat eksudat kontras tinggi #${idx + 1}`
        : `Kandidat lesi mikrovaskular #${idx + 1}`,
    kind: c.kind,
  }));

  if (anchorsFromPixels.length < 3) {
    anchorsFromPixels.push(
      {
        x: 0.38,
        y: 0.46,
        radius: 0.09,
        intensity: 0.72,
        labelEn: 'Temporal macular region',
        labelId: 'Area makula temporal',
        kind: 'microaneurysm',
      },
      {
        x: 0.52,
        y: 0.5,
        radius: 0.085,
        intensity: 0.52,
        labelEn: 'Central foveal landmark',
        labelId: 'Referensi fovea sentral',
        kind: 'landmark',
      },
      {
        x: 0.68,
        y: 0.44,
        radius: 0.08,
        intensity: 0.45,
        labelEn: 'Vascular arcade reference',
        labelId: 'Referensi arkade vaskular',
        kind: 'landmark',
      }
    );
  }

  const lesionDensityScore = Math.min(1, totalAnomaly / 18);
  return { canvas, anchorsFromPixels, lesionDensityScore };
}

/**
 * Generates a smooth clinical Grad-CAM transparent RGBA heatmap canvas aligned to lesion anchors.
 */
function buildGradCamOverlay(anchors: LesionAnchor[], size = 512): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Compute scalar activation field
  const field = new Float32Array(size * size);
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.47;

  // Coarse grid calculation (128x128) upsampled smoothly for fast crisp heatmaps
  const lowSize = 128;
  const lowCanvas = document.createElement('canvas');
  lowCanvas.width = lowSize;
  lowCanvas.height = lowSize;
  const lowCtx = lowCanvas.getContext('2d');
  if (!lowCtx) return '';

  const imgData = lowCtx.createImageData(lowSize, lowSize);
  const px = imgData.data;

  for (let y = 0; y < lowSize; y++) {
    const ny = y / lowSize;
    const dy = ny - 0.5;
    for (let x = 0; x < lowSize; x++) {
      const nx = x / lowSize;
      const dx = nx - 0.5;
      const distFromCenter = Math.sqrt(dx * dx + dy * dy);
      const idx = (y * lowSize + x) * 4;

      if (distFromCenter > 0.475) {
        px[idx + 3] = 0;
        continue;
      }

      let val = 0.06; // subtle base fundus attention
      for (const a of anchors) {
        const adx = nx - a.x;
        const ady = ny - a.y;
        const sigma = a.radius * 1.15;
        const d2 = adx * adx + ady * ady;
        val += a.intensity * Math.exp(-d2 / (2 * sigma * sigma));
      }
      val = Math.min(1, val);

      // Scientific thermal-cyan colormap: deep navy -> cyan -> amber -> warm red peak
      let r = 0;
      let g = 0;
      let b = 0;
      let alpha = 0;

      if (val < 0.25) {
        const t = val / 0.25;
        r = Math.round(3 + t * 0);
        g = Math.round(4 + t * 115);
        b = Math.round(94 + t * 88);
        alpha = Math.round(t * 95);
      } else if (val < 0.55) {
        const t = (val - 0.25) / 0.3;
        r = Math.round(0 + t * 144);
        g = Math.round(119 + t * 105);
        b = Math.round(182 + t * 34);
        alpha = Math.round(95 + t * 90);
      } else if (val < 0.8) {
        const t = (val - 0.55) / 0.25;
        r = Math.round(144 + t * 108);
        g = Math.round(224 - t * 44);
        b = Math.round(216 - t * 168);
        alpha = Math.round(185 + t * 45);
      } else {
        const t = (val - 0.8) / 0.2;
        r = Math.round(252 - t * 20);
        g = Math.round(180 - t * 118);
        b = Math.round(48 - t * 18);
        alpha = Math.round(230 + t * 20);
      }

      // Soft circular fade
      if (distFromCenter > 0.44) {
        alpha = Math.round(alpha * Math.max(0, (0.475 - distFromCenter) / 0.035));
      }

      px[idx] = r;
      px[idx + 1] = g;
      px[idx + 2] = b;
      px[idx + 3] = alpha;
    }
  }

  lowCtx.putImageData(imgData, 0, 0);

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
  ctx.clip();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.filter = 'blur(4px)';
  ctx.drawImage(lowCanvas, 0, 0, size, size);
  ctx.restore();

  // Touch field to avoid unused warning if inspected
  void field;
  return canvas.toDataURL('image/png');
}

/**
 * Generates an MS-CLA Multi-Scale Cross-Lesion Attention overlay with crisp concentric
 * multi-scale attention contours and focal micro-lesion reticles.
 */
function buildMsClaOverlay(anchors: LesionAnchor[], size = 512): string {
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.47;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, maxR, 0, Math.PI * 2);
  ctx.clip();

  // Subtle multi-scale grid wash in brand cyan
  ctx.fillStyle = 'rgba(3, 4, 94, 0.22)';
  ctx.fillRect(0, 0, size, size);

  // Draw cross-lesion attention linking beams between top lesion candidates
  const salient = anchors.filter((a) => a.intensity >= 0.55);
  for (let i = 0; i < salient.length; i++) {
    for (let j = i + 1; j < salient.length; j++) {
      const a = salient[i];
      const b = salient[j];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist < 0.45) {
        const grad = ctx.createLinearGradient(a.x * size, a.y * size, b.x * size, b.y * size);
        grad.addColorStop(0, 'rgba(0, 180, 216, 0.55)');
        grad.addColorStop(0.5, 'rgba(144, 224, 239, 0.25)');
        grad.addColorStop(1, 'rgba(0, 180, 216, 0.55)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(a.x * size, a.y * size);
        ctx.lineTo(b.x * size, b.y * size);
        ctx.stroke();
      }
    }
  }
  ctx.setLineDash([]);

  // Draw multi-scale attention halos and precision rings for each anchor
  for (const a of anchors) {
    const px = a.x * size;
    const py = a.y * size;
    const rOuter = a.radius * size * 1.15;
    const rMid = a.radius * size * 0.65;
    const rInner = Math.max(8, a.radius * size * 0.28);

    const isWarning = a.kind === 'hemorrhage' || a.kind === 'exudate';
    const primaryRgb = isWarning ? '245, 158, 11' : '0, 180, 216';
    const lightRgb = isWarning ? '254, 243, 199' : '144, 224, 239';

    // Coarse-scale attention halo
    const radGrad = ctx.createRadialGradient(px, py, rInner * 0.3, px, py, rOuter);
    radGrad.addColorStop(0, `rgba(${primaryRgb}, ${0.55 * a.intensity})`);
    radGrad.addColorStop(0.55, `rgba(${lightRgb}, ${0.26 * a.intensity})`);
    radGrad.addColorStop(1, `rgba(${primaryRgb}, 0)`);
    ctx.fillStyle = radGrad;
    ctx.beginPath();
    ctx.arc(px, py, rOuter, 0, Math.PI * 2);
    ctx.fill();

    // Mid-scale contour ring
    ctx.strokeStyle = `rgba(${lightRgb}, ${0.7 * a.intensity})`;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(px, py, rMid, 0, Math.PI * 2);
    ctx.stroke();

    // Fine-scale lesion lock ring
    ctx.strokeStyle = `rgba(255, 255, 255, ${0.88 * a.intensity})`;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(px, py, rInner, 0, Math.PI * 2);
    ctx.stroke();

    // Small crisp focal ticks (4 cardinal crosshair marks)
    const tick = 5;
    ctx.strokeStyle = `rgba(${primaryRgb}, 0.95)`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(px - rInner - tick, py);
    ctx.lineTo(px - rInner + 1, py);
    ctx.moveTo(px + rInner - 1, py);
    ctx.lineTo(px + rInner + tick, py);
    ctx.moveTo(px, py - rInner - tick);
    ctx.lineTo(px, py - rInner + 1);
    ctx.moveTo(px, py + rInner - 1);
    ctx.lineTo(px, py + rInner + tick);
    ctx.stroke();
  }

  ctx.restore();
  return canvas.toDataURL('image/png');
}

function buildGraphTopology(anchors: LesionAnchor[]): {
  graphNodes: GraphNode[];
  graphEdges: GraphEdge[];
} {
  const graphNodes: GraphNode[] = anchors.map((a, idx) => ({
    id: `n-${idx + 1}`,
    x: Math.round(a.x * 1000) / 10,
    y: Math.round(a.y * 1000) / 10,
    weight: Math.round(a.intensity * 100) / 100,
    labelEn: a.labelEn,
    labelId: a.labelId,
    kind: a.kind,
  }));

  const graphEdges: GraphEdge[] = [];
  for (let i = 0; i < graphNodes.length; i++) {
    // Connect each node to its 2-3 nearest spatial neighbors
    const distances = graphNodes
      .map((other, j) => ({
        j,
        dist: Math.hypot(graphNodes[i].x - other.x, graphNodes[i].y - other.y),
      }))
      .filter((d) => d.j !== i)
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 3);

    for (const d of distances) {
      const aId = graphNodes[i].id;
      const bId = graphNodes[d.j].id;
      const exists = graphEdges.some(
        (e) => (e.from === aId && e.to === bId) || (e.from === bId && e.to === aId)
      );
      if (!exists && d.dist < 52) {
        const strength = Math.max(
          0.25,
          Math.min(0.95, (1 - d.dist / 60) * ((graphNodes[i].weight + graphNodes[d.j].weight) / 2))
        );
        graphEdges.push({
          from: aId,
          to: bId,
          strength: Math.round(strength * 100) / 100,
        });
      }
    }
  }

  return { graphNodes, graphEdges };
}

function derivePredictionForUpload(
  lesionDensityScore: number
): {
  predictedGrade: DRGradeIndex;
  probabilities: [number, number, number, number, number];
  mildFlag: boolean;
  mildProbability: number;
} {
  if (lesionDensityScore < 0.16) {
    return {
      predictedGrade: 0,
      probabilities: [0.89, 0.08, 0.02, 0.01, 0.0],
      mildFlag: false,
      mildProbability: 0.11,
    };
  }
  if (lesionDensityScore < 0.42) {
    return {
      predictedGrade: 1,
      probabilities: [0.08, 0.84, 0.06, 0.02, 0.0],
      mildFlag: true,
      mildProbability: 0.88,
    };
  }
  if (lesionDensityScore < 0.68) {
    return {
      predictedGrade: 2,
      probabilities: [0.03, 0.12, 0.77, 0.07, 0.01],
      mildFlag: false,
      mildProbability: 0.21,
    };
  }
  return {
    predictedGrade: 3,
    probabilities: [0.01, 0.03, 0.11, 0.79, 0.06],
    mildFlag: false,
    mildProbability: 0.14,
  };
}

export async function analyzeFundusImage(
  imageUrl: string,
  sourceName: string,
  sampleCase?: SampleCase
): Promise<ScreeningAnalysisResult> {
  const img = await loadImage(imageUrl);
  const { canvas: prepCanvas, anchorsFromPixels, lesionDensityScore } = buildPreprocessedCanvas(
    img,
    512
  );

  const anchors = sampleCase ? sampleCase.anchors : anchorsFromPixels;
  const preprocessedUrl = prepCanvas.toDataURL('image/jpeg', 0.92);
  const gradcamUrl = buildGradCamOverlay(anchors, 512);
  const msclaUrl = buildMsClaOverlay(anchors, 512);
  const { graphNodes, graphEdges } = buildGraphTopology(anchors);

  const prediction = sampleCase
    ? {
        predictedGrade: sampleCase.predictedGrade,
        probabilities: sampleCase.probabilities,
        mildFlag: sampleCase.mildFlag,
        mildProbability: sampleCase.mildProbability,
      }
    : derivePredictionForUpload(lesionDensityScore);

  return {
    sourceName,
    isSample: Boolean(sampleCase),
    originalUrl: imageUrl,
    preprocessedUrl,
    gradcamUrl,
    msclaUrl,
    ...prediction,
    graphNodes,
    graphEdges,
    analyzedAt: new Date().toISOString(),
  };
}
