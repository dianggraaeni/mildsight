import type { Language, TranslationContent } from '../i18n/translations';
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

/**
 * Packages a JPEG binary byte array into a standards-compliant single-page A4 PDF 1.4 Blob.
 * Zero external dependencies and zero window.open calls (fully iframe-safe).
 */
function buildPdfFromJpeg(jpegBytes: Uint8Array, imgWidth: number, imgHeight: number): Blob {
  // A4 page size in PDF points (595.28 x 841.89)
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
  offsets.push(length);
  pushStr('2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n');

  // Obj 3: Page
  offsets.push(length);
  pushStr(
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n`
  );

  // Obj 4: JPEG Image XObject
  offsets.push(length);
  pushStr(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${imgWidth} /Height ${imgHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
  );
  pushBytes(jpegBytes);
  pushStr('\nendstream\nendobj\n');

  // Obj 5: Content stream drawing the image full-bleed across the A4 page
  const contentStream = `q\n${pageW} 0 0 ${pageH} 0 0 cm\n/Im0 Do\nQ\n`;
  offsets.push(length);
  pushStr(
    `5 0 obj\n<< /Length ${contentStream.length} >>\nstream\n${contentStream}endstream\nendobj\n`
  );

  // Xref table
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

export async function downloadScreeningPdfReport(
  result: ScreeningAnalysisResult,
  t: TranslationContent,
  lang: Language
): Promise<void> {
  const W = 1240;
  const H = 1754; // A4 @ 150 DPI
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Clean white page
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, W, H);

  // Top Navy Header Band
  ctx.fillStyle = '#03045E';
  ctx.fillRect(0, 0, W, 176);

  // Header brand accent bar
  ctx.fillStyle = '#00B4D8';
  ctx.fillRect(0, 176, W, 8);

  // Title & subtitle
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.title, 72, 82);

  ctx.fillStyle = '#90E0EF';
  ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.subtitle, 72, 122);

  // Timestamp & source metadata row
  const dateStr = new Date(result.analyzedAt).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  ctx.fillStyle = '#CAF0F8';
  ctx.fillRect(72, 204, W - 144, 64);
  ctx.fillStyle = '#03045E';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${t.pdf.generatedAt}: ${dateStr}`, 98, 243);
  ctx.fillText(`${t.pdf.caseSource}: ${result.sourceName}`, 620, 243);

  // Visual Evidence: Original + Grad-CAM overlay side by side
  ctx.fillStyle = '#03045E';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.visualEvidence, 72, 310);

  const imgBoxSize = 380;
  const leftImgX = 72;
  const rightImgX = 492;
  const imgY = 328;

  try {
    const [origImg, gradImg] = await Promise.all([
      loadImage(result.originalUrl),
      loadImage(result.gradcamUrl),
    ]);

    // Draw Original
    ctx.fillStyle = '#03045E';
    ctx.fillRect(leftImgX, imgY, imgBoxSize, imgBoxSize);
    ctx.drawImage(origImg, leftImgX, imgY, imgBoxSize, imgBoxSize);

    // Draw Original + Grad-CAM overlay
    ctx.fillStyle = '#03045E';
    ctx.fillRect(rightImgX, imgY, imgBoxSize, imgBoxSize);
    ctx.drawImage(origImg, rightImgX, imgY, imgBoxSize, imgBoxSize);
    ctx.save();
    ctx.globalAlpha = 0.72;
    ctx.drawImage(gradImg, rightImgX, imgY, imgBoxSize, imgBoxSize);
    ctx.restore();
  } catch {
    // Fallback solid frames if image decode fails
    ctx.fillStyle = '#CAF0F8';
    ctx.fillRect(leftImgX, imgY, imgBoxSize, imgBoxSize);
    ctx.fillRect(rightImgX, imgY, imgBoxSize, imgBoxSize);
  }

  ctx.fillStyle = '#4A5568';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.originalLabel, leftImgX, imgY + imgBoxSize + 26);
  ctx.fillText(t.pdf.gradcamLabel, rightImgX, imgY + imgBoxSize + 26);

  // Grade & Mild Binary summary side-by-side cards
  const summaryY = 764;
  const gradeInfo = t.grades[result.predictedGrade];
  const topConf = Math.round(result.probabilities[result.predictedGrade] * 100);
  const isWarning = result.predictedGrade >= 3;

  // Left card: Predicted Grade
  ctx.fillStyle = isWarning ? '#FEF3C7' : '#CAF0F8';
  ctx.fillRect(72, summaryY, 530, 160);
  ctx.strokeStyle = isWarning ? '#F59E0B' : '#00B4D8';
  ctx.lineWidth = 2;
  ctx.strokeRect(72, summaryY, 530, 160);

  ctx.fillStyle = isWarning ? '#92400E' : '#0077B6';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.predictedGrade, 100, summaryY + 38);

  ctx.fillStyle = isWarning ? '#78350F' : '#03045E';
  const gradeTitle = `${gradeInfo.name} (${topConf}%)`;
  let gradeFontSize = 32;
  ctx.font = `700 ${gradeFontSize}px "Plus Jakarta Sans", sans-serif`;
  while (ctx.measureText(gradeTitle).width > 474 && gradeFontSize > 20) {
    gradeFontSize -= 2;
    ctx.font = `700 ${gradeFontSize}px "Plus Jakarta Sans", sans-serif`;
  }
  ctx.fillText(gradeTitle, 100, summaryY + 88);

  ctx.fillStyle = '#4A5568';
  ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, gradeInfo.urgency, 100, summaryY + 126, 474, 22);

  // Right card: Mild vs Non-Mild Binary Branch
  ctx.fillStyle = '#F8FDFF';
  ctx.fillRect(634, summaryY, 534, 160);
  ctx.strokeStyle = '#90E0EF';
  ctx.lineWidth = 2;
  ctx.strokeRect(634, summaryY, 534, 160);

  ctx.fillStyle = '#0077B6';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.binaryHead, 662, summaryY + 38);

  ctx.fillStyle = '#03045E';
  const binaryText = result.mildFlag
    ? t.tryIt.result.binaryMildDetected
    : t.tryIt.result.binaryNonMild;
  let binFontSize = 28;
  ctx.font = `700 ${binFontSize}px "Plus Jakarta Sans", sans-serif`;
  while (ctx.measureText(binaryText).width > 478 && binFontSize > 20) {
    binFontSize -= 2;
    ctx.font = `700 ${binFontSize}px "Plus Jakarta Sans", sans-serif`;
  }
  ctx.fillText(binaryText, 662, summaryY + 86);

  ctx.fillStyle = '#4A5568';
  ctx.font = '600 17px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${t.tryIt.result.binaryScoreLabel}: ${Math.round(result.mildProbability * 100)}%`,
    662,
    summaryY + 126
  );

  // 5-Class Confidence Distribution Bars
  const distY = 968;
  ctx.fillStyle = '#03045E';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.classDistribution, 72, distY);

  const barStartX = 300;
  const barMaxW = 766;
  result.probabilities.forEach((prob, idx) => {
    const rowY = distY + 30 + idx * 42;
    const gName = t.grades[idx as 0 | 1 | 2 | 3 | 4].name;
    const pct = Math.round(prob * 100);

    ctx.fillStyle = '#03045E';
    ctx.font = idx === result.predictedGrade ? '700 17px "Plus Jakarta Sans", sans-serif' : '500 17px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(gName, 72, rowY + 15);

    ctx.fillStyle = '#CAF0F8';
    ctx.fillRect(barStartX, rowY, barMaxW, 18);

    ctx.fillStyle =
      idx >= 3 && idx === result.predictedGrade
        ? '#D97706'
        : idx === result.predictedGrade
          ? '#0077B6'
          : '#00B4D8';
    ctx.fillRect(barStartX, rowY, Math.max(4, Math.round(barMaxW * prob)), 18);

    ctx.fillStyle = '#03045E';
    ctx.font = '600 17px "JetBrains Mono", monospace';
    ctx.fillText(`${pct}%`, barStartX + barMaxW + 22, rowY + 15);
  });

  // Performance Metrics (7 boxes in 1 horizontal row)
  const perfY = 1236;
  ctx.fillStyle = '#03045E';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.tryIt.result.perfTitle, 72, perfY);

  const perfItems = [
    { label: t.tryIt.result.perfPreprocessing, ms: result.timings.preprocessingMs, dark: false },
    { label: t.tryIt.result.perfFeatures, ms: result.timings.cnnFeaturesMs, dark: false },
    { label: t.tryIt.result.perfGraphBuild, ms: result.timings.graphBuildingMs, dark: false },
    { label: t.tryIt.result.perfGnnForward, ms: result.timings.gnnForwardMs, dark: false },
    { label: t.tryIt.result.perfGradcam, ms: result.timings.gradcamMs, dark: false },
    { label: t.tryIt.result.perfVisualization, ms: result.timings.visualizationMs, dark: false },
    { label: t.tryIt.result.perfTotal, ms: result.timings.totalMs, dark: true },
  ];
  const boxGap = 10;
  const boxW = Math.floor((W - 144 - boxGap * 6) / 7);
  const boxH = 74;
  const boxY = perfY + 18;

  perfItems.forEach((item, idx) => {
    const bx = 72 + idx * (boxW + boxGap);
    ctx.fillStyle = item.dark ? '#03045E' : '#F0FAFD';
    ctx.fillRect(bx, boxY, boxW, boxH);
    ctx.strokeStyle = item.dark ? '#03045E' : '#90E0EF';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, boxY, boxW, boxH);

    // Label (auto-fit width)
    ctx.fillStyle = item.dark ? '#CAF0F8' : '#4A5568';
    let lblSize = 12;
    ctx.font = `600 ${lblSize}px "Plus Jakarta Sans", sans-serif`;
    while (ctx.measureText(item.label).width > boxW - 16 && lblSize > 9) {
      lblSize -= 1;
      ctx.font = `600 ${lblSize}px "Plus Jakarta Sans", sans-serif`;
    }
    ctx.fillText(item.label, bx + 10, boxY + 26);

    // Value
    ctx.fillStyle = item.dark ? '#FFFFFF' : '#03045E';
    const valStr = `${item.ms.toFixed(2)} ms`;
    let valSize = 16;
    ctx.font = `700 ${valSize}px "JetBrains Mono", monospace`;
    while (ctx.measureText(valStr).width > boxW - 16 && valSize > 11) {
      valSize -= 1;
      ctx.font = `700 ${valSize}px "JetBrains Mono", monospace`;
    }
    ctx.fillText(valStr, bx + 10, boxY + 56);
  });

  // Clinical Guidance
  const recY = 1378;
  ctx.fillStyle = '#03045E';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.recommendationHeading, 72, recY);

  ctx.fillStyle = '#4A5568';
  ctx.font = '400 19px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, gradeInfo.recommendation, 72, recY + 34, W - 144, 28);

  // Prominent Medical Disclaimer Box
  const discY = 1528;
  ctx.fillStyle = '#03045E';
  ctx.fillRect(72, discY, W - 144, 134);

  ctx.fillStyle = '#90E0EF';
  ctx.font = '700 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.disclaimerHeading, 98, discY + 36);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '400 17px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, t.disclaimer.full, 98, discY + 68, W - 196, 25);

  // Footer
  ctx.fillStyle = '#4A5568';
  ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.footerNote, 72, H - 36);

  // Export JPEG and wrap inside standards-compliant PDF 1.4 binary
  const jpegBlob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob((b) => resolve(b), 'image/jpeg', 0.92)
  );
  if (!jpegBlob) return;

  const jpegBuffer = await jpegBlob.arrayBuffer();
  const pdfBlob = buildPdfFromJpeg(new Uint8Array(jpegBuffer), W, H);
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
