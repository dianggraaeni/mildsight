import type { DRGradeIndex } from '../i18n/translations';

export interface LesionAnchor {
  x: number; // normalized 0..1
  y: number; // normalized 0..1
  radius: number; // normalized 0..1
  intensity: number; // 0..1
  labelEn: string;
  labelId: string;
  kind: 'microaneurysm' | 'hemorrhage' | 'exudate' | 'landmark';
}

export interface SampleCase {
  id: string;
  imageUrl: string;
  titleEn: string;
  titleId: string;
  subtitleEn: string;
  subtitleId: string;
  predictedGrade: DRGradeIndex;
  probabilities: [number, number, number, number, number];
  mildFlag: boolean;
  mildProbability: number;
  anchors: LesionAnchor[];
}

export const SAMPLE_CASES: SampleCase[] = [
  {
    id: 'sample-mild',
    imageUrl: '/src/assets/images/fundus_sample_mild_1795330593695.jpg',
    titleEn: 'Case A · Mild NPDR',
    titleId: 'Kasus A · NPDR Ringan',
    subtitleEn: 'Subtle temporal microaneurysms',
    subtitleId: 'Mikroaneurisma temporal halus',
    predictedGrade: 1,
    probabilities: [0.05, 0.91, 0.03, 0.01, 0.0],
    mildFlag: true,
    mildProbability: 0.93,
    anchors: [
      {
        x: 0.325,
        y: 0.458,
        radius: 0.095,
        intensity: 0.96,
        labelEn: 'Temporal macular microaneurysm cluster',
        labelId: 'Klaster mikroaneurisma makula temporal',
        kind: 'microaneurysm',
      },
      {
        x: 0.358,
        y: 0.388,
        radius: 0.085,
        intensity: 0.89,
        labelEn: 'Superior perifoveal microaneurysm',
        labelId: 'Mikroaneurisma perifovea superior',
        kind: 'microaneurysm',
      },
      {
        x: 0.402,
        y: 0.405,
        radius: 0.075,
        intensity: 0.84,
        labelEn: 'Parafoveal capillary micro-dot',
        labelId: 'Titik mikro kapiler parafovea',
        kind: 'microaneurysm',
      },
      {
        x: 0.324,
        y: 0.506,
        radius: 0.075,
        intensity: 0.78,
        labelEn: 'Inferior temporal pinpoint lesion',
        labelId: 'Lesi titik temporal inferior',
        kind: 'microaneurysm',
      },
      {
        x: 0.262,
        y: 0.672,
        radius: 0.07,
        intensity: 0.68,
        labelEn: 'Inferior arcade microaneurysm',
        labelId: 'Mikroaneurisma arkade inferior',
        kind: 'microaneurysm',
      },
      {
        x: 0.614,
        y: 0.572,
        radius: 0.065,
        intensity: 0.62,
        labelEn: 'Nasal macular vessel junction',
        labelId: 'Pertemuan pembuluh makula nasal',
        kind: 'landmark',
      },
      {
        x: 0.79,
        y: 0.485,
        radius: 0.07,
        intensity: 0.36,
        labelEn: 'Optic disc vascular reference',
        labelId: 'Referensi vaskular diskus optikus',
        kind: 'landmark',
      },
    ],
  },
  {
    id: 'sample-healthy',
    imageUrl: '/src/assets/images/fundus_sample_healthy_1795330552788.jpg',
    titleEn: 'Case B · No DR',
    titleId: 'Kasus B · Tidak Ada DR',
    subtitleEn: 'Clear retinal vasculature',
    subtitleId: 'Vaskular retina tampak sehat',
    predictedGrade: 0,
    probabilities: [0.94, 0.05, 0.01, 0.0, 0.0],
    mildFlag: false,
    mildProbability: 0.08,
    anchors: [
      {
        x: 0.605,
        y: 0.502,
        radius: 0.11,
        intensity: 0.44,
        labelEn: 'Foveal center (no lesions)',
        labelId: 'Pusat fovea (tanpa lesi)',
        kind: 'landmark',
      },
      {
        x: 0.272,
        y: 0.492,
        radius: 0.1,
        intensity: 0.38,
        labelEn: 'Healthy optic nerve head',
        labelId: 'Diskus saraf optik sehat',
        kind: 'landmark',
      },
      {
        x: 0.46,
        y: 0.24,
        radius: 0.085,
        intensity: 0.32,
        labelEn: 'Superior temporal vascular arcade',
        labelId: 'Arkade vaskular temporal superior',
        kind: 'landmark',
      },
      {
        x: 0.47,
        y: 0.77,
        radius: 0.085,
        intensity: 0.3,
        labelEn: 'Inferior temporal vascular arcade',
        labelId: 'Arkade vaskular temporal inferior',
        kind: 'landmark',
      },
      {
        x: 0.75,
        y: 0.46,
        radius: 0.08,
        intensity: 0.26,
        labelEn: 'Clear temporal periphery',
        labelId: 'Perifer temporal bersih',
        kind: 'landmark',
      },
    ],
  },
  {
    id: 'sample-severe',
    imageUrl: '/src/assets/images/fundus_sample_severe_1795330561026.jpg',
    titleEn: 'Case C · Severe NPDR',
    titleId: 'Kasus C · NPDR Berat',
    subtitleEn: 'Multi-quadrant hemorrhages',
    subtitleId: 'Perdarahan multi-kuadran',
    predictedGrade: 3,
    probabilities: [0.01, 0.02, 0.06, 0.86, 0.05],
    mildFlag: false,
    mildProbability: 0.12,
    anchors: [
      {
        x: 0.195,
        y: 0.445,
        radius: 0.11,
        intensity: 0.96,
        labelEn: 'Temporal blot hemorrhage cluster',
        labelId: 'Klaster perdarahan blot temporal',
        kind: 'hemorrhage',
      },
      {
        x: 0.295,
        y: 0.635,
        radius: 0.105,
        intensity: 0.92,
        labelEn: 'Inferior temporal intraretinal hemorrhage',
        labelId: 'Perdarahan intraretina temporal inferior',
        kind: 'hemorrhage',
      },
      {
        x: 0.432,
        y: 0.662,
        radius: 0.095,
        intensity: 0.9,
        labelEn: 'Submacular blot hemorrhage',
        labelId: 'Perdarahan blot submakula',
        kind: 'hemorrhage',
      },
      {
        x: 0.545,
        y: 0.342,
        radius: 0.1,
        intensity: 0.89,
        labelEn: 'Superior arcade hemorrhage & exudate',
        labelId: 'Perdarahan & eksudat arkade superior',
        kind: 'exudate',
      },
      {
        x: 0.482,
        y: 0.246,
        radius: 0.085,
        intensity: 0.85,
        labelEn: 'Flame-shaped superior hemorrhage',
        labelId: 'Perdarahan superior berbentuk lidah api',
        kind: 'hemorrhage',
      },
      {
        x: 0.612,
        y: 0.835,
        radius: 0.095,
        intensity: 0.88,
        labelEn: 'Inferior quadrant blot hemorrhage',
        labelId: 'Perdarahan blot kuadran inferior',
        kind: 'hemorrhage',
      },
      {
        x: 0.618,
        y: 0.652,
        radius: 0.08,
        intensity: 0.8,
        labelEn: 'Hard exudate cluster near macula',
        labelId: 'Klaster eksudat keras dekat makula',
        kind: 'exudate',
      },
      {
        x: 0.895,
        y: 0.515,
        radius: 0.085,
        intensity: 0.79,
        labelEn: 'Nasal quadrant dot hemorrhages',
        labelId: 'Perdarahan titik kuadran nasal',
        kind: 'hemorrhage',
      },
    ],
  },
];

export const HERO_SAMPLE = SAMPLE_CASES[0];
