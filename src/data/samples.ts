export interface SampleCase {
  id: string;
  imageUrl: string;
  titleEn: string;
  titleId: string;
  subtitleEn: string;
  subtitleId: string;
}

/**
 * Foto contoh hanya untuk mencoba antarmuka. Tidak ada label klinis atau probabilitas
 * yang ditulis tetap: hasil selalu dihitung langsung oleh model di backend.
 * Penting: gambar-gambar ini adalah ilustrasi (bukan data pasien yang terverifikasi).
 */
export const SAMPLE_CASES: SampleCase[] = [
  {
    id: 'sample-a',
    imageUrl: '/src/assets/images/fundus_sample_healthy_1795330552788.jpg',
    titleEn: 'Sample photo A',
    titleId: 'Foto contoh A',
    subtitleEn: 'Illustrative photo',
    subtitleId: 'Foto ilustrasi',
  },
  {
    id: 'sample-b',
    imageUrl: '/src/assets/images/fundus_sample_mild_1795330593695.jpg',
    titleEn: 'Sample photo B',
    titleId: 'Foto contoh B',
    subtitleEn: 'Illustrative photo',
    subtitleId: 'Foto ilustrasi',
  },
  {
    id: 'sample-c',
    imageUrl: '/src/assets/images/fundus_sample_severe_1795330561026.jpg',
    titleEn: 'Sample photo C',
    titleId: 'Foto contoh C',
    subtitleEn: 'Illustrative photo',
    subtitleId: 'Foto ilustrasi',
  },
];

export const HERO_SAMPLE = SAMPLE_CASES[1];
