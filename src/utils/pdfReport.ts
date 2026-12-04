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
  ctx.fillRect(72, 214, W - 144, 72);
  ctx.fillStyle = '#03045E';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${t.pdf.generatedAt}: ${dateStr}`, 98, 257);
  ctx.fillText(`${t.pdf.caseSource}: ${result.sourceName}`, 620, 257);

  // Visual Evidence: Original + Grad-CAM overlay side by side
  ctx.fillStyle = '#03045E';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.visualEvidence, 72, 338);

  const imgBoxSize = 420;
  const leftImgX = 72;
  const rightImgX = 532;
  const imgY = 362;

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
  ctx.fillText(t.pdf.originalLabel, leftImgX, imgY + imgBoxSize + 30);
  ctx.fillText(t.pdf.gradcamLabel, rightImgX, imgY + imgBoxSize + 30);

  // Right-side summary callout box next to images? No, keep plenty of room below images!
  // Grade & Mild Binary summary side-by-side cards
  const summaryY = 856;
  const gradeInfo = t.grades[result.predictedGrade];
  const topConf = Math.round(result.probabilities[result.predictedGrade] * 100);
  const isWarning = result.predictedGrade >= 3;

  // Left card: Predicted Grade
  ctx.fillStyle = isWarning ? '#FEF3C7' : '#CAF0F8';
  ctx.fillRect(72, summaryY, 530, 178);
  ctx.strokeStyle = isWarning ? '#F59E0B' : '#00B4D8';
  ctx.lineWidth = 2;
  ctx.strokeRect(72, summaryY, 530, 178);

  ctx.fillStyle = isWarning ? '#92400E' : '#0077B6';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.predictedGrade, 100, summaryY + 42);

  ctx.fillStyle = isWarning ? '#78350F' : '#03045E';
  ctx.font = '700 38px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`${gradeInfo.name} (${topConf}%)`, 100, summaryY + 98);

  ctx.fillStyle = '#4A5568';
  ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
  wrapText(ctx, gradeInfo.urgency, 100, summaryY + 138, 474, 24);

  // Right card: Mild vs Non-Mild Binary Branch
  ctx.fillStyle = '#F8FDFF';
  ctx.fillRect(634, summaryY, 534, 178);
  ctx.strokeStyle = '#90E0EF';
  ctx.lineWidth = 2;
  ctx.strokeRect(634, summaryY, 534, 178);

  ctx.fillStyle = '#0077B6';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.binaryHead, 662, summaryY + 42);

  ctx.fillStyle = '#03045E';
  ctx.font = '700 30px "Plus Jakarta Sans", sans-serif';
  const binaryText = result.mildFlag
    ? t.tryIt.result.binaryMildDetected
    : t.tryIt.result.binaryNonMild;
  ctx.fillText(binaryText, 662, summaryY + 94);

  ctx.fillStyle = '#4A5568';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `${t.tryIt.result.binaryScoreLabel}: ${Math.round(result.mildProbability * 100)}%`,
    662,
    summaryY + 136
  );

  // 5-Class Confidence Distribution Bars
  const distY = 1082;
  ctx.fillStyle = '#03045E';
  ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(t.pdf.classDistribution, 72, distY);

  const barStartX = 280;
  const barMaxW = 790;
  result.probabilities.forEach((prob, idx) => {
    const rowY = distY + 44 + idx * 46;
    const gName = t.grades[idx as 0 | 1 | 2 | 3 | 4].name;
    const pct = Math.round(prob * 100);

    ctx.fillStyle = '#03045E';
    ctx.font = idx === result.predictedGrade ? '700 18px "Plus Jakarta Sans", sans-serif' : '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(gName, 72, rowY + 16);

    ctx.fillStyle = '#CAF0F8';
    ctx.fillRect(barStartX, rowY, barMaxW, 20);

    ctx.fillStyle =
      idx >= 3 && idx === result.predictedGrade
        ? '#D97706'
        : idx === result.predictedGrade
          ? '#0077B6'
          : '#00B4D8';
    ctx.fillRect(barStartX, rowY, Math.max(4, Math.round(barMaxW * prob)), 20);

    ctx.fillStyle = '#03045E';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText(`${pct}%`, barStartX + barMaxW + 22, rowY + 16);
  });

  // Clinical Guidance
  const recY = 1364;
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
