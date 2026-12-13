import type { DRGradeIndex } from '../i18n/translations';
import type { SampleCase } from '../data/samples';

export interface GraphNode {
  id: string;
  x: number; // 0..100 koordinat SVG
  y: number; // 0..100 koordinat SVG
  weight: number; // 0..1 (besaran fitur relatif)
  labelEn: string;
  labelId: string;
  kind: 'microaneurysm' | 'hemorrhage' | 'exudate' | 'landmark';
}

export interface GraphEdge {
  from: string;
  to: string;
  strength: number; // 0..1
}

export type OperatingKey = 'argmax' | 'sens85' | 'sens90';

export interface OperatingPoint {
  mildFlag: boolean;
  tau: number | null;
  label_en: string;
  label_id: string;
  nested_recall_mild: number;
  nested_precision_mild: number;
  nested_accuracy: number;
  note_en: string;
  note_id: string;
}

export interface PerformanceTimings {
  preprocessingMs: number;
  cnnFeaturesMs: number;
  graphBuildingMs: number;
  gnnForwardMs: number;
  gradcamMs: number;
  visualizationMs: number;
  totalMs: number;
}

export interface ScreeningAnalysisResult {
  sourceName: string;
  isSample: boolean;
  originalUrl: string;
  preprocessedUrl: string;
  gradcamUrl: string;
  msclaUrl: string;
  // Gambar utuh yang dirender langsung oleh model di server (tanpa diolah lagi di browser)
  gradcamBlendUrl: string;
  msclaBlendUrl: string;
  graphRenderUrl: string;
  predictedGrade: DRGradeIndex;
  probabilities: [number, number, number, number, number];
  mildFlag: boolean; // mengikuti titik operasi terpilih (diisi oleh UI)
  mildProbability: number; // skor Ringan = rata-rata P5[Ringan] dan head biner
  pBin: number;
  camClass: number;
  operatingPoints: Record<OperatingKey, OperatingPoint>;
  defaultOperatingPoint: OperatingKey;
  warnings: ('low_resolution' | 'no_clear_retina')[];
  graphNodes: GraphNode[];
  graphEdges: GraphEdge[];
  graphTotalNodes: number;
  modelName: string;
  modelProvenance: string;
  latencyMs: number;
  timings: PerformanceTimings;
  analyzedAt: string;
}

export class AnalysisApiError extends Error {
  constructor(public kind: 'unreachable' | 'server' | 'not_retina', message: string) {
    super(message);
  }
}

const API_BASE = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

/**
 * Mengirim citra ke backend (/api/predict, atau VITE_API_URL/api/predict saat terkonfigurasi).
 * Seluruh keluaran (probabilitas, Grad-CAM, MS-CLA, graf) berasal dari model yang sebenarnya.
 */
export async function analyzeFundusImage(
  imageUrl: string,
  sourceName: string,
  sampleCase?: SampleCase
): Promise<ScreeningAnalysisResult> {
  const blob = await (await fetch(imageUrl)).blob();
  const isTiff =
    /\.tiff?$/i.test(sourceName) || blob.type === 'image/tiff' || blob.type === 'image/x-tiff';
  const form = new FormData();
  form.append(
    'file',
    new File([blob], sourceName || 'fundus', {
      type: blob.type || (isTiff ? 'image/tiff' : 'image/jpeg'),
    })
  );

  let resp: Response;
  try {
    resp = await fetch(`${API_BASE}/api/predict`, {
      method: 'POST',
      body: form,
      headers: { 'ngrok-skip-browser-warning': '1' },
    });
  } catch {
    throw new AnalysisApiError('unreachable', 'backend unreachable');
  }
  if (!resp.ok) {
    if (resp.status >= 500 && resp.status !== 503) throw new AnalysisApiError('server', await resp.text());
    // 502/504 dari proksi Vite = backend mati; 503 = checkpoint belum ada
    if (resp.status === 502 || resp.status === 504) throw new AnalysisApiError('unreachable', 'proxy: backend down');
    let detail = '';
    try {
      detail = (await resp.json()).detail ?? '';
    } catch {
      /* abaikan */
    }
    if (detail === 'NOT_RETINAL_IMAGE') {
      throw new AnalysisApiError('not_retina', detail);
    }
    throw new AnalysisApiError('server', detail || `HTTP ${resp.status}`);
  }
  const r = await resp.json();
  const def = r.defaultOperatingPoint as OperatingKey;
  return {
    sourceName,
    isSample: Boolean(sampleCase),
    originalUrl: isTiff ? (r.images.original ?? r.images.preprocessed) : imageUrl,
    preprocessedUrl: r.images.preprocessed,
    gradcamUrl: r.images.gradcam,
    msclaUrl: r.images.mscla,
    gradcamBlendUrl: r.images.gradcamBlend ?? r.images.gradcam,
    msclaBlendUrl: r.images.msclaBlend ?? r.images.mscla,
    graphRenderUrl: r.images.graphRender ?? r.images.preprocessed,
    predictedGrade: r.predictedGrade as DRGradeIndex,
    probabilities: r.probabilities,
    mildFlag: r.operatingPoints[def].mildFlag,
    mildProbability: r.mildScore,
    pBin: r.pBin,
    camClass: r.camClass,
    operatingPoints: r.operatingPoints,
    defaultOperatingPoint: def,
    warnings: r.warnings,
    graphNodes: r.graph.nodes,
    graphEdges: r.graph.edges,
    graphTotalNodes: r.graph.totalNodes,
    modelName: r.model.name,
    modelProvenance: r.model.provenance,
    latencyMs: r.latencyMs,
    timings: r.timings ?? {
      preprocessingMs: 0,
      cnnFeaturesMs: 0,
      graphBuildingMs: 0,
      gnnForwardMs: 0,
      gradcamMs: 0,
      visualizationMs: 0,
      totalMs: r.latencyMs ?? 0,
    },
    analyzedAt: new Date().toISOString(),
  };
}
