import type { DRGradeIndex, Language, OperatingKeyText, TranslationContent } from '../i18n/translations';
import type { ScreeningAnalysisResult } from './fundusProcessor';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number
) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) {
    ctx.drawImage(img, dx, dy, dw, dh);
    return;
  }
  const srcRatio = iw / ih;
  const dstRatio = dw / dh;
  let sx = 0;
  let sy = 0;
  let sw = iw;
  let sh = ih;
  if (srcRatio > dstRatio) {
    sw = ih * dstRatio;
    sx = (iw - sw) / 2;
  } else if (srcRatio < dstRatio) {
    sh = iw / dstRatio;
    sy = (ih - sh) / 2;
  }
  ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(' ');
  let line = '';
  let currY = y;

  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    if (ctx.measureText(testLine).width > maxWidth && i > 0) {
      ctx.fillText(line.trim(), x, currY);
      line = words[i] + ' ';
      currY += lineHeight;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) {
    ctx.fillText(line.trim(), x, currY);
    currY += lineHeight;
  }
  return currY;
}

function fitSingleLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  startSize: number,
  minSize: number,
  weight = '700',
  family = '"Plus Jakarta Sans", sans-serif'
) {
  let size = startSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > minSize) {
    size -= 1;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  ctx.fillText(text, x, y);
}

const GRADE_PDF_COLORS: Record<
  DRGradeIndex,
  {
    bg: string;
    border: string;
    accent: string;
    solid: string;
    solidText: string;
    text: string;
    bar: string;
  }
> = {
  0: {
    bg: '#ECFDF5',
    border: '#6EE7B7',
    accent: '#10B981',
    solid: '#059669',
    solidText: '#FFFFFF',
    text: '#047857',
    bar: '#10B981',
  },
  1: {
    bg: '#FEFCE8',
    border: '#FDE047',
    accent: '#EAB308',
    solid: '#FACC15',
    solidText: '#422006',
    text: '#A16207',
    bar: '#EAB308',
  },
  2: {
    bg: '#FFF7ED',
    border: '#FDBA74',
    accent: '#F97316',
    solid: '#F97316',
    solidText: '#FFFFFF',
    text: '#C2410C',
    bar: '#F97316',
  },
  3: {
    bg: '#FEF2F2',
    border: '#FCA5A5',
    accent: '#EF4444',
    solid: '#DC2626',
    solidText: '#FFFFFF',
    text: '#B91C1C',
    bar: '#EF4444',
  },
  4: {
    bg: '#FEE2E2',
    border: '#EF4444',
    accent: '#B91C1C',
    solid: '#991B1B',
    solidText: '#FFFFFF',
    text: '#991B1B',
    bar: '#B91C1C',
  },
};

/**
 * Packages one or more JPEG canvases into a standards-compliant multi-page A4 PDF 1.4 Blob.
 */
function buildPdfFromJpegs(
  pages: { bytes: Uint8Array; width: number; height: number }[]
): Blob {
  const pageW = 595;
  const pageH = 842;

  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [];
  let length = 0;

  const pushStr = (s: string) => {
    const b = encoder.encode(s);
    chunks.push(b);
    length += b.length;
  };
  const pushBytes = (b: Uint8Array) => {
    chunks.push(b);
    length += b.length;
  };

  pushStr('%PDF-1.4\n%\xFF\xFF\xFF\xFF\n');

  // Obj 1: Catalog
  offsets.push(length);
  pushStr('1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n');

  // Obj 2: Pages
  const kidRefs = pages.map((_, idx) => `${3 + idx * 3} 0 R`).join(' ');
  offsets.push(length);
  pushStr(`2 0 obj\n<< /Type /Pages /Kids [${kidRefs}] /Count ${pages.length} >>\nendobj\n`);

  pages.forEach((p, idx) => {
    const pageObjId = 3 + idx * 3;
    const imgObjId = 4 + idx * 3;
    const contentObjId = 5 + idx * 3;

    offsets.push(length);
    pushStr(
      `${pageObjId} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 ${imgObjId} 0 R >> >> /Contents ${contentObjId} 0 R >>\nendobj\n`
    );

    offsets.push(length);
    pushStr(
      `${imgObjId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${p.width} /Height ${p.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${p.bytes.length} >>\nstream\n`
    );
    pushBytes(p.bytes);
    pushStr('\nendstream\nendobj\n');

    const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
    offsets.push(length);
    pushStr(
      `${contentObjId} 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
    );
  });

  const xrefOffset = length;
  pushStr(`xref\n0 ${offsets.length + 1}\n`);
  pushStr('0000000000 65535 f \n');
  for (const off of offsets) {
    pushStr(`${String(off).padStart(10, '0')} 00000 n \n`);
  }

  pushStr(
    `trailer\n<< /Size ${offsets.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`
  );

  const merged = new Uint8Array(new ArrayBuffer(length));
  let cursor = 0;
  for (const chunk of chunks) {
    merged.set(chunk, cursor);
    cursor += chunk.length;
  }

  return new Blob([merged], { type: 'application/pdf' });
}

async function canvasToJpegBytes(canvas: HTMLCanvasElement): Promise<Uint8Array | null> {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
  );
  if (!blob) return null;
  return new Uint8Array(await blob.arrayBuffer());
}

function drawFooter(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: TranslationContent,
  pageNum: number,
  totalPages: number
) {
  const discY = H - 186;
  ctx.fillStyle = '#03045E';
  ctx.fillRect(72, discY, W - 144, 118);

  ctx.fillStyle = '#90E0EF';
  ctx.font = '700 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.disclaimerHeading, 96, discY + 32);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '400 16px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, t.disclaimer.full, 96, discY + 60, W - 192, 23);

  ctx.fillStyle = '#4A5568';
  ctx.font = '500 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.footerNote, 72, H - 34);
  ctx.textAlign = 'right';
  ctx.fillText(`${pageNum} / ${totalPages}`, W - 72, H - 34);
  ctx.textAlign = 'left';
}

export async function downloadScreeningPdfReport(
  result: ScreeningAnalysisResult,
  t: TranslationContent,
  lang: Language,
  operatingKey: OperatingKeyText = result.defaultOperatingPoint
): Promise<void> {
  const W = 1240;
  const H = 1754; // A4 @ 150 DPI

  // =========================================================================
  // HALAMAN 1: Ringkasan, Tingkat Keparahan, Peringatan Tahap Ringan, Saran
  // =========================================================================
  const c1 = document.createElement('canvas');
  c1.width = W;
  c1.height = H;
  const ctx1 = c1.getContext('2d');
  if (!ctx1) return;

  ctx1.fillStyle = '#FFFFFF';
  ctx1.fillRect(0, 0, W, H);

  // Header
  ctx1.fillStyle = '#03045E';
  ctx1.fillRect(0, 0, W, 156);
  ctx1.fillStyle = '#00B4D8';
  ctx1.fillRect(0, 156, W, 8);

  ctx1.fillStyle = '#FFFFFF';
  fitSingleLine(ctx1, t.pdf.title, 72, 74, W - 144, 32, 22, '700');
  ctx1.fillStyle = '#90E0EF';
  ctx1.font = '500 19px "Plus Jakarta Sans", sans-serif';
  ctx1.fillText(t.pdf.subtitle, 72, 114);

  // Metadata bar
  const dateStr = new Date(result.analyzedAt).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  ctx1.fillStyle = '#E6F8FC';
  ctx1.fillRect(72, 188, W - 144, 58);
  ctx1.strokeStyle = '#90E0EF';
  ctx1.lineWidth = 1.5;
  ctx1.strokeRect(72, 188, W - 144, 58);

  ctx1.fillStyle = '#03045E';
  fitSingleLine(ctx1, `${t.pdf.generatedAt}: ${dateStr}`, 92, 223, 330, 16, 12, '600');
  fitSingleLine(ctx1, `${t.pdf.caseSource}: ${result.sourceName}`, 440, 223, 360, 16, 12, '600');
  fitSingleLine(
    ctx1,
    `${t.tryIt.result.operatingTitle}: ${t.tryIt.result.operatingOptions[operatingKey].label}`,
    820,
    223,
    330,
    16,
    12,
    '600'
  );

  // Summary card (Kesimpulan)
  const summaryGrade: DRGradeIndex =
    result.mildFlag && result.predictedGrade <= 1 ? 1 : result.predictedGrade;
  const summaryHeadline =
    result.mildFlag && result.predictedGrade <= 1
      ? t.tryIt.result.binaryMildDetected
      : t.grades[result.predictedGrade].name;
  const agree = (result.predictedGrade === 1) === result.mildFlag;
  const sumColor = GRADE_PDF_COLORS[summaryGrade];

  const sumY = 272;
  const sumH = 266;
  ctx1.fillStyle = sumColor.bg;
  ctx1.fillRect(72, sumY, W - 144, sumH);
  ctx1.strokeStyle = sumColor.border;
  ctx1.lineWidth = 2;
  ctx1.strokeRect(72, sumY, W - 144, sumH);
  ctx1.fillStyle = sumColor.accent;
  ctx1.fillRect(72, sumY, 10, sumH);

  ctx1.fillStyle = '#03045E';
  ctx1.font = '700 16px "Plus Jakarta Sans", sans-serif';
  ctx1.fillText(t.tryIt.result.summaryTitle, 104, sumY + 36);

  ctx1.fillStyle = sumColor.text;
  fitSingleLine(ctx1, summaryHeadline, 104, sumY + 84, W - 200, 34, 22, '700');

  ctx1.fillStyle = '#334155';
  ctx1.font = '400 17px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx1, t.grades[summaryGrade].description, 104, sumY + 120, W - 208, 24);

  const tileW = Math.floor((W - 208 - 32) / 3);
  const tileY = sumY + 168;
  const sumTiles = [
    { k: t.tryIt.result.summaryGradeLine, v: t.grades[result.predictedGrade].name },
    {
      k: t.tryIt.result.summaryMildLine,
      v: result.mildFlag ? t.tryIt.result.summaryYes : t.tryIt.result.summaryNo,
    },
    {
      k: t.tryIt.result.agreementLabel,
      v: agree ? t.tryIt.result.agreementHigh : t.tryIt.result.agreementReview,
    },
  ];
  sumTiles.forEach((tile, idx) => {
    const tx = 104 + idx * (tileW + 16);
    ctx1.fillStyle = '#FFFFFF';
    ctx1.fillRect(tx, tileY, tileW, 74);
    ctx1.strokeStyle = '#CBD5E1';
    ctx1.lineWidth = 1;
    ctx1.strokeRect(tx, tileY, tileW, 74);

    ctx1.fillStyle = '#4A5568';
    fitSingleLine(ctx1, tile.k, tx + 16, tileY + 26, tileW - 32, 13, 10, '500');
    ctx1.fillStyle = '#03045E';
    fitSingleLine(ctx1, tile.v, tx + 16, tileY + 54, tileW - 32, 17, 13, '700');
  });

  // 2-Column Classification Cards (Severity & Binary)
  const colY = 566;
  const colW = 532;
  const colH = 608;
  const leftX = 72;
  const rightX = 636;
  const gradeColor = GRADE_PDF_COLORS[result.predictedGrade];
  const binColor = result.mildFlag ? GRADE_PDF_COLORS[1] : GRADE_PDF_COLORS[0];

  // Left Card: Severity Classification
  ctx1.fillStyle = '#FFFFFF';
  ctx1.fillRect(leftX, colY, colW, colH);
  ctx1.strokeStyle = '#90E0EF';
  ctx1.lineWidth = 2;
  ctx1.strokeRect(leftX, colY, colW, colH);
  ctx1.fillStyle = '#0077B6';
  ctx1.fillRect(leftX, colY, 8, colH);

  ctx1.fillStyle = '#03045E';
  ctx1.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx1.fillText(t.tryIt.result.severityTitle, leftX + 28, colY + 42);

  // Solid grade banner
  ctx1.fillStyle = gradeColor.solid;
  ctx1.fillRect(leftX + 28, colY + 64, colW - 56, 124);
  ctx1.fillStyle = gradeColor.solidText;
  ctx1.textAlign = 'center';
  ctx1.font = '500 15px "Plus Jakarta Sans", sans-serif';
  ctx1.fillText(t.tryIt.result.predictedGradeLabel, leftX + colW / 2, colY + 96);
  fitSingleLine(
    ctx1,
    t.grades[result.predictedGrade].name,
    leftX + colW / 2,
    colY + 136,
    colW - 88,
    28,
    18,
    '700'
  );
  ctx1.font = '600 15px "Plus Jakarta Sans", sans-serif';
  ctx1.fillText(
    `${t.tryIt.result.confidenceLabel}: ${Math.round(result.probabilities[result.predictedGrade] * 100)}%`,
    leftX + colW / 2,
    colY + 168
  );
  ctx1.textAlign = 'left';

  // Sorted 5-class bars
  const sortedGrades = ([0, 1, 2, 3, 4] as DRGradeIndex[]).sort(
    (a, b) => result.probabilities[b] - result.probabilities[a]
  );
  sortedGrades.forEach((gIdx, rowIdx) => {
    const rowY = colY + 224 + rowIdx * 72;
    const prob = result.probabilities[gIdx];
    const pct = Math.round(prob * 100);
    const isPrimary = gIdx === result.predictedGrade;
    const gCol = GRADE_PDF_COLORS[gIdx];

    ctx1.fillStyle = gCol.bar;
    ctx1.beginPath();
    ctx1.arc(leftX + 35, rowY + 8, 6, 0, Math.PI * 2);
    ctx1.fill();

    ctx1.fillStyle = isPrimary ? '#03045E' : '#4A5568';
    ctx1.font = `${isPrimary ? '700' : '500'} 16px "Plus Jakarta Sans", sans-serif`;
    ctx1.fillText(t.grades[gIdx].name, leftX + 52, rowY + 13);

    ctx1.textAlign = 'right';
    ctx1.font = `${isPrimary ? '700' : '600'} 16px "JetBrains Mono", monospace`;
    ctx1.fillText(`${pct}%`, leftX + colW - 28, rowY + 13);
    ctx1.textAlign = 'left';

    const bw = colW - 56;
    ctx1.fillStyle = '#E6F8FC';
    ctx1.fillRect(leftX + 28, rowY + 26, bw, 14);
    ctx1.fillStyle = gCol.bar;
    ctx1.save();
    ctx1.globalAlpha = isPrimary ? 1 : 0.65;
    ctx1.fillRect(leftX + 28, rowY + 26, Math.max(pct > 0 ? 6 : 0, Math.round(bw * prob)), 14);
    ctx1.restore();
  });

  // Right Card: Binary Classification
  ctx1.fillStyle = '#FFFFFF';
  ctx1.fillRect(rightX, colY, colW, colH);
  ctx1.strokeStyle = '#90E0EF';
  ctx1.lineWidth = 2;
  ctx1.strokeRect(rightX, colY, colW, colH);
  ctx1.fillStyle = '#00B4D8';
  ctx1.fillRect(rightX, colY, 8, colH);

  ctx1.fillStyle = '#03045E';
  ctx1.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx1.fillText(t.tryIt.result.binaryCardTitle, rightX + 28, colY + 42);

  // Solid binary banner
  ctx1.fillStyle = binColor.solid;
  ctx1.fillRect(rightX + 28, colY + 64, colW - 56, 124);
  ctx1.fillStyle = binColor.solidText;
  ctx1.textAlign = 'center';
  ctx1.font = '500 15px "Plus Jakarta Sans", sans-serif';
  ctx1.fillText(t.tryIt.result.binaryResultLabel, rightX + colW / 2, colY + 98);
  fitSingleLine(
    ctx1,
    result.mildFlag ? t.tryIt.result.binaryMildLabel : t.tryIt.result.binaryNotMildLabel,
    rightX + colW / 2,
    colY + 144,
    colW - 88,
    28,
    18,
    '700'
  );
  ctx1.textAlign = 'left';

  // 2 binary bars
  const binRows = [
    {
      label: t.tryIt.result.binaryMildLabel,
      prob: result.mildProbability,
      color: GRADE_PDF_COLORS[1].bar,
      isPrimary: result.mildFlag,
    },
    {
      label: t.tryIt.result.binaryNotMildLabel,
      prob: 1 - result.mildProbability,
      color: GRADE_PDF_COLORS[0].bar,
      isPrimary: !result.mildFlag,
    },
  ];
  binRows.forEach((row, idx) => {
    const rowY = colY + 224 + idx * 72;
    const pct = Math.round(row.prob * 100);
    ctx1.fillStyle = row.color;
    ctx1.beginPath();
    ctx1.arc(rightX + 35, rowY + 8, 6, 0, Math.PI * 2);
    ctx1.fill();

    ctx1.fillStyle = row.isPrimary ? '#03045E' : '#4A5568';
    ctx1.font = `${row.isPrimary ? '700' : '500'} 16px "Plus Jakarta Sans", sans-serif`;
    ctx1.fillText(row.label, rightX + 52, rowY + 13);

    ctx1.textAlign = 'right';
    ctx1.font = `${row.isPrimary ? '700' : '600'} 16px "JetBrains Mono", monospace`;
    ctx1.fillText(`${pct}%`, rightX + colW - 28, rowY + 13);
    ctx1.textAlign = 'left';

    const bw = colW - 56;
    ctx1.fillStyle = '#E6F8FC';
    ctx1.fillRect(rightX + 28, rowY + 26, bw, 14);
    ctx1.fillStyle = row.color;
    ctx1.save();
    ctx1.globalAlpha = row.isPrimary ? 1 : 0.65;
    ctx1.fillRect(rightX + 28, rowY + 26, Math.max(pct > 0 ? 6 : 0, Math.round(bw * row.prob)), 14);
    ctx1.restore();
  });

  // Binary explanation & selected sensitivity note
  ctx1.fillStyle = '#4A5568';
  ctx1.font = '400 15px "Plus Jakarta Sans", sans-serif';
  const explainNextY = wrapText(
    ctx1,
    result.mildFlag ? t.tryIt.result.binaryMildExplain : t.tryIt.result.binaryNonMildExplain,
    rightX + 28,
    colY + 382,
    colW - 56,
    22
  );

  const sensBoxY = Math.max(colY + 480, explainNextY + 14);
  ctx1.fillStyle = '#F0FAFD';
  ctx1.fillRect(rightX + 28, sensBoxY, colW - 56, colY + colH - sensBoxY - 22);
  ctx1.strokeStyle = '#90E0EF';
  ctx1.lineWidth = 1;
  ctx1.strokeRect(rightX + 28, sensBoxY, colW - 56, colY + colH - sensBoxY - 22);

  ctx1.fillStyle = '#03045E';
  ctx1.font = '700 14px "Plus Jakarta Sans", sans-serif';
  ctx1.fillText(
    `${t.tryIt.result.operatingTitle}: ${t.tryIt.result.operatingOptions[operatingKey].label}`,
    rightX + 42,
    sensBoxY + 26
  );
  ctx1.fillStyle = '#4A5568';
  ctx1.font = '400 13.5px "Plus Jakarta Sans", sans-serif';
  wrapText(
    ctx1,
    t.tryIt.result.operatingOptions[operatingKey].note,
    rightX + 42,
    sensBoxY + 48,
    colW - 84,
    19
  );

  // Recommended Follow-Up card
  const recBoxY = 1200;
  const recBoxH = 196;
  const gradeInfo = t.grades[result.predictedGrade];
  ctx1.fillStyle = gradeColor.bg;
  ctx1.fillRect(72, recBoxY, W - 144, recBoxH);
  ctx1.strokeStyle = gradeColor.border;
  ctx1.lineWidth = 2;
  ctx1.strokeRect(72, recBoxY, W - 144, recBoxH);

  ctx1.fillStyle = '#03045E';
  ctx1.font = '700 20px "Plus Jakarta Sans", sans-serif';
  ctx1.fillText(t.pdf.recommendationHeading, 98, recBoxY + 40);

  ctx1.fillStyle = gradeColor.text;
  ctx1.textAlign = 'right';
  ctx1.font = '700 16px "Plus Jakarta Sans", sans-serif';
  ctx1.fillText(gradeInfo.urgency, W - 98, recBoxY + 40);
  ctx1.textAlign = 'left';

  ctx1.fillStyle = '#1E293B';
  ctx1.font = '400 18px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx1, gradeInfo.recommendation, 98, recBoxY + 78, W - 196, 27);

  drawFooter(ctx1, W, H, t, 1, 2);

  // =========================================================================
  // HALAMAN 2: Semua 5 Visualisasi Tahap Pemrosesan & Waktu Pemrosesan
  // =========================================================================
  const c2 = document.createElement('canvas');
  c2.width = W;
  c2.height = H;
  const ctx2 = c2.getContext('2d');
  if (!ctx2) return;

  ctx2.fillStyle = '#FFFFFF';
  ctx2.fillRect(0, 0, W, H);

  // Compact Header
  ctx2.fillStyle = '#03045E';
  ctx2.fillRect(0, 0, W, 116);
  ctx2.fillStyle = '#00B4D8';
  ctx2.fillRect(0, 116, W, 6);

  ctx2.fillStyle = '#FFFFFF';
  fitSingleLine(ctx2, t.pdf.title, 72, 58, W - 144, 26, 20, '700');
  ctx2.fillStyle = '#90E0EF';
  ctx2.font = '500 16px "Plus Jakarta Sans", sans-serif';
  ctx2.fillText(`${t.tryIt.result.imageSectionTitle} & ${t.tryIt.result.perfTitle}`, 72, 90);

  // Section Title: Image Analysis
  ctx2.fillStyle = '#03045E';
  ctx2.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx2.fillText(t.tryIt.result.imageSectionTitle, 72, 168);

  const stageCards = [
    {
      title: t.tryIt.result.viewerTabs.original,
      caption: t.tryIt.result.viewerCaptions.original,
      src: result.originalUrl,
    },
    {
      title: t.tryIt.result.viewerTabs.preprocessed,
      caption: t.tryIt.result.viewerCaptions.preprocessed,
      src: result.preprocessedUrl,
    },
    {
      title: t.tryIt.result.viewerTabs.gradcam,
      caption: t.tryIt.result.viewerCaptions.gradcam,
      src: result.gradcamBlendUrl,
    },
    {
      title: t.tryIt.result.viewerTabs.mscla,
      caption: t.tryIt.result.viewerCaptions.mscla,
      src: result.msclaBlendUrl,
    },
    {
      title: t.tryIt.result.viewerTabs.graph,
      caption: t.tryIt.result.viewerCaptions.graph,
      src: result.graphRenderUrl,
    },
  ];

  const loadedImgs = await Promise.all(
    stageCards.map((sc) => loadImage(sc.src).catch(() => null))
  );

  // Row 1: 3 cards (Original, Preprocessed, Grad-CAM)
  const r1Gap = 22;
  const r1W = Math.floor((W - 144 - r1Gap * 2) / 3);
  const r1H = 468;
  const r1Y = 190;
  const r1ImgSize = r1W - 32;

  for (let i = 0; i < 3; i++) {
    const x = 72 + i * (r1W + r1Gap);
    ctx2.fillStyle = '#FFFFFF';
    ctx2.fillRect(x, r1Y, r1W, r1H);
    ctx2.strokeStyle = '#90E0EF';
    ctx2.lineWidth = 1.5;
    ctx2.strokeRect(x, r1Y, r1W, r1H);

    ctx2.fillStyle = '#03045E';
    fitSingleLine(ctx2, stageCards[i].title, x + 16, r1Y + 30, r1W - 32, 16, 13, '700');

    const imgObj = loadedImgs[i];
    ctx2.fillStyle = '#03045E';
    ctx2.fillRect(x + 16, r1Y + 44, r1ImgSize, r1ImgSize);
    if (imgObj) {
      drawImageCover(ctx2, imgObj, x + 16, r1Y + 44, r1ImgSize, r1ImgSize);
    }

    ctx2.fillStyle = '#F0FAFD';
    ctx2.fillRect(x + 16, r1Y + 44 + r1ImgSize + 10, r1ImgSize, 88);
    ctx2.fillStyle = '#00B4D8';
    ctx2.fillRect(x + 16, r1Y + 44 + r1ImgSize + 10, 4, 88);
    ctx2.fillStyle = '#4A5568';
    ctx2.font = '400 13px "Plus Jakarta Sans", sans-serif';
    wrapText(
      ctx2,
      stageCards[i].caption,
      x + 28,
      r1Y + 44 + r1ImgSize + 30,
      r1ImgSize - 20,
      18
    );
  }

  // Row 2: 2 cards (MS-CLA, Graph)
  const r2Gap = 24;
  const r2W = Math.floor((W - 144 - r2Gap) / 2);
  const r2H = 448;
  const r2Y = 682;
  const r2ImgSize = 316;

  for (let j = 0; j < 2; j++) {
    const idx = 3 + j;
    const x = 72 + j * (r2W + r2Gap);
    ctx2.fillStyle = '#FFFFFF';
    ctx2.fillRect(x, r2Y, r2W, r2H);
    ctx2.strokeStyle = '#90E0EF';
    ctx2.lineWidth = 1.5;
    ctx2.strokeRect(x, r2Y, r2W, r2H);

    ctx2.fillStyle = '#03045E';
    fitSingleLine(ctx2, stageCards[idx].title, x + 18, r2Y + 32, r2W - 36, 17, 13, '700');

    const imgX = x + Math.floor((r2W - r2ImgSize) / 2);
    const imgObj = loadedImgs[idx];
    ctx2.fillStyle = '#03045E';
    ctx2.fillRect(imgX, r2Y + 46, r2ImgSize, r2ImgSize);
    if (imgObj) {
      drawImageCover(ctx2, imgObj, imgX, r2Y + 46, r2ImgSize, r2ImgSize);
    }

    ctx2.fillStyle = '#F0FAFD';
    ctx2.fillRect(x + 18, r2Y + 46 + r2ImgSize + 10, r2W - 36, 66);
    ctx2.fillStyle = '#00B4D8';
    ctx2.fillRect(x + 18, r2Y + 46 + r2ImgSize + 10, 4, 66);
    ctx2.fillStyle = '#4A5568';
    ctx2.font = '400 13.5px "Plus Jakarta Sans", sans-serif';
    wrapText(
      ctx2,
      stageCards[idx].caption,
      x + 30,
      r2Y + 46 + r2ImgSize + 30,
      r2W - 56,
      19
    );
  }

  // Performance Metrics (6 stage boxes + 1 Total Time box in 1 clean row)
  const perfY = 1196;
  ctx2.fillStyle = '#03045E';
  ctx2.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx2.fillText(t.tryIt.result.perfTitle, 72, perfY);

  const perfItems = [
    { label: t.tryIt.result.perfPreprocessing, ms: result.timings.preprocessingMs, dark: false },
    { label: t.tryIt.result.perfFeatures, ms: result.timings.cnnFeaturesMs, dark: false },
    { label: t.tryIt.result.perfGraphBuild, ms: result.timings.graphBuildingMs, dark: false },
    { label: t.tryIt.result.perfGnnForward, ms: result.timings.gnnForwardMs, dark: false },
    { label: t.tryIt.result.perfGradcam, ms: result.timings.gradcamMs, dark: false },
    { label: t.tryIt.result.perfVisualization, ms: result.timings.visualizationMs, dark: false },
    { label: t.tryIt.result.perfTotal, ms: result.timings.totalMs, dark: true },
  ];
  const boxGap = 12;
  const boxW = Math.floor((W - 144 - boxGap * 6) / 7);
  const boxH = 92;
  const boxY = perfY + 24;

  perfItems.forEach((item, idx) => {
    const bx = 72 + idx * (boxW + boxGap);
    ctx2.fillStyle = item.dark ? '#03045E' : '#F0FAFD';
    ctx2.fillRect(bx, boxY, boxW, boxH);
    ctx2.strokeStyle = item.dark ? '#03045E' : '#90E0EF';
    ctx2.lineWidth = 1.5;
    ctx2.strokeRect(bx, boxY, boxW, boxH);

    ctx2.fillStyle = item.dark ? '#CAF0F8' : '#4A5568';
    fitSingleLine(ctx2, item.label, bx + 12, boxY + 30, boxW - 24, 13, 10, '600');

    ctx2.fillStyle = item.dark ? '#FFFFFF' : '#03045E';
    fitSingleLine(
      ctx2,
      `${item.ms.toFixed(2)} ms`,
      bx + 12,
      boxY + 66,
      boxW - 24,
      17,
      12,
      '700',
      '"JetBrains Mono", monospace'
    );
  });

  drawFooter(ctx2, W, H, t, 2, 2);

  // Build 2-page PDF
  const [bytes1, bytes2] = await Promise.all([canvasToJpegBytes(c1), canvasToJpegBytes(c2)]);
  if (!bytes1 || !bytes2) return;

  const pdfBlob = buildPdfFromJpegs([
    { bytes: bytes1, width: W, height: H },
    { bytes: bytes2, width: W, height: H },
  ]);
  const url = URL.createObjectURL(pdfBlob);

  const link = document.createElement('a');
  link.href = url;
  const safeStamp = new Date().toISOString().slice(0, 10);
  link.download = `MildSight-Screening-Report-${safeStamp}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
