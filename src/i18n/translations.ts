export type Language = 'en' | 'id';

export type DRGradeIndex = 0 | 1 | 2 | 3 | 4;

export type OperatingKeyText = 'argmax' | 'sens85' | 'sens90';

export interface TranslationContent {
  meta: {
    productName: string;
    tagline: string;
    description: string;
  };
  nav: {
    home: string;
    howItWorks: string;
    why: string;
    cta: string;
    openMenu: string;
    closeMenu: string;
    switchToDark: string;
    switchToLight: string;
    themeLabel: string;
  };
  disclaimer: {
    short: string;
    full: string;
    label: string;
  };
  grades: Record<
    DRGradeIndex,
    {
      name: string;
      shortName: string;
      description: string;
      recommendation: string;
      urgency: string;
    }
  >;
  hero: {
    headline: string;
    subheadline: string;
    ctaPrimary: string;
    ctaSecondary: string;
    slideHint: string;
    slides: { alt: string; caption: string }[];
  };
  why: {
    heading: string;
    subheading: string;
    items: { title: string; description: string }[];
    highlightTitle: string;
    highlightBody: string;
  };
  howItWorks: {
    heading: string;
    subheading: string;
    steps: { number: string; title: string; description: string }[];
  };
  finalCta: {
    heading: string;
    subheading: string;
    button: string;
  };
  footer: {
    tagline: string;
    navigationTitle: string;
    languageTitle: string;
    themeTitle: string;
    backToTop: string;
    copyright: string;
    institutionNote: string;
    institution: string;
  };
  tryIt: {
    pageTitle: string;
    pageSubtitle: string;
    backToHome: string;
    steps: {
      upload: string;
      analyzing: string;
      result: string;
    };
    upload: {
      dropIdleTitle: string;
      dropHoverTitle: string;
      dropSub: string;
      browseButton: string;
      formatsNote: string;
      errorInvalidType: string;
      errorTooLarge: string;
      errorNotRetina: string;
      errorApi: string;
      errorApiDown: string;
      readyTitle: string;
      changeFile: string;
      startAnalysis: string;
      samplesTitle: string;
      samplesSubtitle: string;
      useSampleAction: string;
      privacyTitle: string;
      privacyBody: string;
    };
    analyzing: {
      title: string;
      subtitle: string;
      steps: {
        preprocessing: string;
        features: string;
        graph: string;
        grading: string;
      };
      stepSubtitles: {
        preprocessing: string;
        features: string;
        graph: string;
        grading: string;
      };
    };
    result: {
      viewerTabs: {
        original: string;
        preprocessed: string;
        gradcam: string;
        mscla: string;
        graph: string;
      };
      viewerCaptions: {
        original: string;
        preprocessed: string;
        gradcam: string;
        mscla: string;
        graph: string;
      };
      opacityLabel: string;
      summaryTitle: string;
      summaryGradeLine: string;
      summaryMildLine: string;
      summaryYes: string;
      summaryNo: string;
      agreementLabel: string;
      agreementHigh: string;
      agreementReview: string;
      severityTitle: string;
      binaryResultLabel: string;
      binaryNotMildLabel: string;
      binaryMildLabel: string;
      imageSectionTitle: string;
      imageSectionSubtitle: string;
      enlargeHint: string;
      closeImage: string;
      legendLow: string;
      legendHigh: string;
      graphLegendNodes: string;
      graphLegendEdges: string;
      graphHoverHint: string;
      graphNodeLabel: string;
      graphNodeAttention: string;
      predictedGradeLabel: string;
      confidenceLabel: string;
      classBreakdownTitle: string;
      binaryCardTitle: string;
      binaryMildDetected: string;
      binaryNonMild: string;
      binaryMildExplain: string;
      binaryNonMildExplain: string;
      binaryScoreLabel: string;
      recommendationTitle: string;
      downloadPdf: string;
      downloadingPdf: string;
      analyzeAnother: string;
      retakePhoto: string;
      sourceFileLabel: string;
      sampleTag: string;
      uploadedTag: string;
      operatingTitle: string;
      operatingHelp: string;
      operatingRecall: string;
      operatingPrecision: string;
      operatingSource: string;
      operatingOptions: Record<OperatingKeyText, { label: string; note: string }>;
      mildScoreValue: string;
      warnLowRes: string;
      warnNoRetina: string;
      limitationsTitle: string;
      limitationsBody: string;
      camClassNote: string;
      perfTitle: string;
      perfPreprocessing: string;
      perfFeatures: string;
      perfGraphBuild: string;
      perfGnnForward: string;
      perfGradcam: string;
      perfVisualization: string;
      perfTotal: string;
    };
  };
  pdf: {
    title: string;
    subtitle: string;
    generatedAt: string;
    caseSource: string;
    predictedGrade: string;
    binaryHead: string;
    classDistribution: string;
    visualEvidence: string;
    originalLabel: string;
    gradcamLabel: string;
    recommendationHeading: string;
    disclaimerHeading: string;
    footerNote: string;
  };
}

export const translations: Record<Language, TranslationContent> = {
  en: {
    meta: {
      productName: 'MildSight',
      tagline: 'Spot early diabetic eye disease sooner.',
      description:
        'MildSight helps doctors review retinal photos and notice early signs of diabetic eye disease sooner, so patients can be referred to an eye specialist on time. Upload a photo and get a clear result in seconds.',
    },
    nav: {
      home: 'Home',
      howItWorks: 'How it works',
      why: 'Why MildSight',
      cta: 'Try it now',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      switchToDark: 'Switch to dark mode',
      switchToLight: 'Switch to light mode',
      themeLabel: 'Display mode',
    },
    disclaimer: {
      label: 'Please note',
      short: 'This tool supports screening and is not a medical diagnosis. Please consult an eye specialist.',
      full: 'MildSight is a screening support tool. It does not give a medical diagnosis. Every result must be reviewed by a qualified eye specialist before any clinical decision is made.',
    },
    grades: {
      0: {
        name: 'No retinopathy',
        shortName: 'None',
        description: 'On this photo, the system estimates no signs of diabetic retinopathy.',
        recommendation:
          'No signs were highlighted on this photo. Continue routine yearly eye examinations and regular blood sugar checks as advised by the treating doctor.',
        urgency: 'Routine yearly check',
      },
      1: {
        name: 'Mild retinopathy',
        shortName: 'Mild',
        description: 'The system estimates possible early, mild changes on this photo.',
        recommendation:
          'Possible early changes were highlighted. Arrange a full eye examination with an eye specialist within 6 to 12 months, and review blood sugar and blood pressure targets with the care team.',
        urgency: 'Eye specialist visit advised',
      },
      2: {
        name: 'Moderate retinopathy',
        shortName: 'Moderate',
        description: 'The system estimates a possible moderate level on this photo. Please confirm with a specialist.',
        recommendation:
          'The result suggests a possible moderate level. Arrange an eye specialist consultation within 3 to 6 months for confirmation and follow-up.',
        urgency: 'Check soon',
      },
      3: {
        name: 'Severe retinopathy',
        shortName: 'Severe',
        description: 'The system estimates a possible severe level on this photo. Specialist review is needed.',
        recommendation:
          'The result suggests a possible severe level. Please refer to an eye specialist within 2 to 4 weeks.',
        urgency: 'Urgent referral',
      },
      4: {
        name: 'Advanced retinopathy',
        shortName: 'Advanced',
        description: 'The system estimates a possible advanced level on this photo. Immediate specialist review is needed.',
        recommendation:
          'The result suggests a possible advanced level that may threaten vision. Please arrange an eye specialist evaluation immediately.',
        urgency: 'Emergency referral',
      },
    },
    hero: {
      headline: 'Spot early diabetic eye disease sooner.',
      subheadline:
        'MildSight helps medical teams analyze retinal photos more accurately, so patients showing early signs of eye disease can be referred to an eye specialist promptly.',
      ctaPrimary: 'Try it now',
      ctaSecondary: 'See how it works',
      slideHint: 'Tap the image to see what MildSight shows',
      slides: [
        { alt: 'Retinal photo of a patient', caption: '' },
        {
          alt: 'The same retinal photo with highlighted areas',
          caption: 'MildSight highlights the areas of the retina that deserve a closer look.',
        },
      ],
    },
    why: {
      heading: 'Why clinics choose MildSight',
      subheading:
        'Built for busy clinics and screening teams who need a fast, clear and dependable second look.',
      items: [
        {
          title: 'Notice early signs sooner',
          description:
            'Early changes are small and easy to miss on a busy day. MildSight is designed to pay special attention to them.',
        },
        {
          title: 'Results in seconds',
          description: 'Upload a retinal photo and see a clear result in moments, with no setup and no special training.',
        },
        {
          title: 'See what it sees',
          description:
            'Every result comes with a highlighted photo, so you can judge for yourself whether the system looked at the right place.',
        },
        {
          title: 'Ready to share',
          description: 'Download a clean one page report to attach to the patient record or to your referral letter.',
        },
        {
          title: 'Privacy first',
          description: 'Photos are checked on the spot and are not saved.',
        },
      ],
      highlightTitle: 'The mild stage is the easiest to miss',
      highlightBody:
        'In the early stage, changes can be only a few tiny spots. Catching them sooner gives patients more time to protect their sight.',
    },
    howItWorks: {
      heading: 'Four simple steps',
      subheading: 'From photo to result in a few moments.',
      steps: [
        {
          number: '01',
          title: 'Upload a retinal photo',
          description: 'Add a color retinal photo in JPG, PNG, or TIFF format, or start with one of our sample photos.',
        },
        {
          number: '02',
          title: 'Automatic preparation',
          description: 'MildSight tidies the photo for you. There is nothing to adjust.',
        },
        {
          number: '03',
          title: 'Smart review',
          description: 'The system estimates the level of retinopathy and gives an extra alert for the mild stage.',
        },
        {
          number: '04',
          title: 'Clear result',
          description: 'See the highlighted areas, the suggested next step, and download a report.',
        },
      ],
    },
    finalCta: {
      heading: 'See MildSight in action',
      subheading: 'Try it with a sample photo or your own de-identified retinal photo.',
      button: 'Try it now',
    },
    footer: {
      tagline: 'A screening helper for earlier detection of diabetic eye disease.',
      navigationTitle: 'Menu',
      languageTitle: 'Language',
      themeTitle: 'Display',
      backToTop: 'Back to top',
      copyright: '© 2026 MildSight. All rights reserved.',
      institutionNote: 'For education, research and screening support.',
      institution: 'Institut Teknologi Sepuluh Nopember (ITS)',
    },
    tryIt: {
      pageTitle: 'Retinal screening',
      pageSubtitle: 'Upload a retinal photo or choose a sample to see how MildSight works.',
      backToHome: 'Back to home',
      steps: {
        upload: 'Upload',
        analyzing: 'Reviewing',
        result: 'Result',
      },
      upload: {
        dropIdleTitle: 'Drag a retinal photo here',
        dropHoverTitle: 'Release to add the photo',
        dropSub: 'or choose a file from your device',
        browseButton: 'Choose photo',
        formatsNote: 'JPG, PNG, or TIFF, up to 10 MB',
        errorInvalidType: 'This file type is not supported. Please upload a JPG, PNG, or TIFF retinal photo.',
        errorTooLarge: 'This file is larger than 10 MB. Please choose a smaller photo.',
        errorNotRetina:
          'This image does not appear to be a retinal eye photo. Please upload a clear color retinal fundus photograph.',
        errorApi: 'Something went wrong while reviewing the photo. Please try again or use a different photo.',
        errorApiDown: 'The review service is not available right now. Please make sure it is running and try again.',
        readyTitle: 'Photo ready',
        changeFile: 'Change photo',
        startAnalysis: 'Start review',
        samplesTitle: 'Or try a sample photo',
        samplesSubtitle: 'Three illustrative photos, not real patient data.',
        useSampleAction: 'Review this sample',
        privacyTitle: 'Your photo stays private',
        privacyBody:
          'Photos are reviewed on the spot and are not saved. Please make sure the photo does not contain patient identity.',
      },
      analyzing: {
        title: 'Reviewing the photo',
        subtitle: 'This usually takes a few seconds.',
        steps: {
          preprocessing: 'Preparing the photo',
          features: 'Looking at details',
          graph: 'Comparing areas',
          grading: 'Estimating the level',
        },
        stepSubtitles: {
          preprocessing: 'Tidying the photo for review',
          features: 'Studying the fine details of the retina',
          graph: 'Checking how different areas relate',
          grading: 'Preparing the result and the suggested next step',
        },
      },
      result: {
        viewerTabs: {
          original: 'Original photo',
          preprocessed: 'Prepared photo',
          gradcam: 'Areas of attention',
          mscla: 'Fine details',
          graph: 'Area map',
        },
        viewerCaptions: {
          original: 'Your photo, exactly as uploaded.',
          preprocessed: 'The photo after automatic tidying. This is what the system looked at.',
          gradcam: 'Warmer colors mark the areas that influenced the result the most. This shows what the system looked at, not a confirmed finding.',
          mscla: 'Shows where the system noticed fine details. It is not an outline of findings.',
          graph: 'Dots are the areas that stood out the most, and lines connect areas that look alike.',
        },
        opacityLabel: 'Highlight strength',
        summaryTitle: 'Summary',
        summaryGradeLine: 'Estimated level',
        summaryMildLine: 'Mild stage alert',
        summaryYes: 'Yes',
        summaryNo: 'No',
        agreementLabel: 'Agreement between both assessments',
        agreementHigh: 'Consistent',
        agreementReview: 'Please review carefully',
        severityTitle: 'Severity level',
        binaryResultLabel: 'Alert result',
        binaryNotMildLabel: 'Not mild stage',
        binaryMildLabel: 'Mild stage',
        imageSectionTitle: 'Image analysis',
        imageSectionSubtitle: 'Each image below is the original output of its stage, shown exactly as produced. Nothing is edited on this website.',
        enlargeHint: 'Tap an image to enlarge',
        closeImage: 'Close',
        legendLow: 'Low',
        legendHigh: 'High',
        graphLegendNodes: 'Areas that stood out',
        graphLegendEdges: 'Areas that look alike',
        graphHoverHint: 'Hover over or tap a dot to see its level of attention',
        graphNodeLabel: 'Area',
        graphNodeAttention: 'Attention',
        predictedGradeLabel: 'Estimated level',
        confidenceLabel: 'System confidence',
        classBreakdownTitle: 'How confident the system is for each level',
        binaryCardTitle: 'Mild stage alert',
        binaryMildDetected: 'Possible mild stage',
        binaryNonMild: 'No mild stage alert',
        binaryMildExplain:
          'The mild stage score is above the chosen sensitivity. This is an alert for review, not a diagnosis, and some alerts will turn out to be unnecessary.',
        binaryNonMildExplain:
          'The mild stage score is below the chosen sensitivity. A low score does not rule out the mild stage, because some mild cases can be missed.',
        binaryScoreLabel: 'Mild stage score',
        recommendationTitle: 'Suggested next step',
        downloadPdf: 'Download report (PDF)',
        downloadingPdf: 'Preparing report...',
        analyzeAnother: 'Review another photo',
        retakePhoto: 'Retake photo',
        sourceFileLabel: 'Photo',
        sampleTag: 'Sample photo',
        uploadedTag: 'Uploaded photo',
        operatingTitle: 'Alert sensitivity',
        operatingHelp:
          'Choose how strict the early-stage alert should be. Higher sensitivity catches more mild cases, while lower sensitivity reduces extra double-checks on healthy eyes.',
        operatingRecall: 'Chance of catching mild signs',
        operatingPrecision: 'Accuracy of alerts',
        operatingSource:
          'Based on earlier test photos. Actual results may vary slightly depending on your camera.',
        operatingOptions: {
          argmax: {
            label: 'Balanced',
            note: 'Best for routine screening. Fewer false alarms on healthy eyes, though about 3 in 10 very subtle mild signs may not trigger an alert.',
          },
          sens85: {
            label: 'Sensitive',
            note: 'Best when you want extra caution so early signs are rarely missed. More photos will be flagged for a closer look, and roughly half may turn out normal upon exam.',
          },
          sens90: {
            label: 'Very sensitive',
            note: 'Most cautious setting to catch as many early signs as possible. Recommends the most follow-up checks so subtle changes are least likely to be overlooked.',
          },
        },
        mildScoreValue: 'Mild stage score',
        warnLowRes: 'This photo is small, so the result may be less reliable. A larger photo is recommended.',
        warnNoRetina: 'A clear retina was not found. This may not be a retinal photo, so please do not rely on this result.',
        limitationsTitle: 'Good to know',
        limitationsBody:
          'MildSight was developed with one collection of photos. Results on other cameras or in other conditions can differ, and it has not been validated clinically. The highlighted areas explain what the system looked at and do not confirm a finding.',
        camClassNote: 'Highlighted for',
        perfTitle: 'Performance metrics',
        perfPreprocessing: 'Photo preparation',
        perfFeatures: 'Detail extraction',
        perfGraphBuild: 'Area mapping',
        perfGnnForward: 'Pattern analysis',
        perfGradcam: 'Attention map',
        perfVisualization: 'Image rendering',
        perfTotal: 'Total time',
      },
    },
    pdf: {
      title: 'MildSight: Diabetic Retinopathy Screening Summary',
      subtitle: 'Screening support report (not a diagnosis)',
      generatedAt: 'Date',
      caseSource: 'Photo',
      predictedGrade: 'Estimated level',
      binaryHead: 'Mild stage alert',
      classDistribution: 'System confidence for each level',
      visualEvidence: 'Retinal photo',
      originalLabel: 'Original photo',
      gradcamLabel: 'Areas of attention',
      recommendationHeading: 'Suggested next step',
      disclaimerHeading: 'IMPORTANT NOTICE',
      footerNote: 'MildSight. Screening support only.',
    },
  },
  id: {
    meta: {
      productName: 'MildSight',
      tagline: 'Kenali penyakit mata diabetes lebih dini.',
      description:
        'MildSight membantu dokter membaca foto retina dan mengenali tanda awal penyakit mata akibat diabetes lebih cepat, agar pasien bisa dirujuk ke dokter mata tepat waktu. Unggah foto dan dapatkan hasil yang jelas dalam hitungan detik.',
    },
    nav: {
      home: 'Beranda',
      howItWorks: 'Cara kerja',
      why: 'Mengapa MildSight',
      cta: 'Coba sekarang',
      openMenu: 'Buka menu',
      closeMenu: 'Tutup menu',
      switchToDark: 'Ganti ke mode gelap',
      switchToLight: 'Ganti ke mode terang',
      themeLabel: 'Mode tampilan',
    },
    disclaimer: {
      label: 'Perlu diketahui',
      short: 'Alat ini membantu skrining dan bukan diagnosis medis. Silakan konsultasikan dengan dokter spesialis mata.',
      full: 'MildSight adalah alat bantu skrining. Alat ini tidak memberikan diagnosis medis. Setiap hasil harus ditinjau oleh dokter spesialis mata sebelum keputusan klinis diambil.',
    },
    grades: {
      0: {
        name: 'Tanpa retinopati',
        shortName: 'Tidak ada',
        description: 'Pada foto ini, sistem memperkirakan tidak ada tanda retinopati diabetik.',
        recommendation:
          'Tidak ada tanda yang disorot pada foto ini. Lanjutkan pemeriksaan mata rutin setiap tahun dan pemeriksaan gula darah berkala sesuai anjuran dokter yang merawat.',
        urgency: 'Kontrol rutin tahunan',
      },
      1: {
        name: 'Retinopati ringan',
        shortName: 'Ringan',
        description: 'Sistem memperkirakan kemungkinan perubahan awal tahap ringan pada foto ini.',
        recommendation:
          'Kemungkinan perubahan awal disorot. Jadwalkan pemeriksaan mata lengkap dengan dokter spesialis mata dalam 6 sampai 12 bulan, dan tinjau target gula darah serta tekanan darah bersama tim perawatan.',
        urgency: 'Disarankan ke dokter mata',
      },
      2: {
        name: 'Retinopati sedang',
        shortName: 'Sedang',
        description: 'Sistem memperkirakan kemungkinan tahap sedang pada foto ini. Mohon konfirmasi dengan dokter spesialis.',
        recommendation:
          'Hasil menunjukkan kemungkinan tahap sedang. Jadwalkan konsultasi dengan dokter spesialis mata dalam 3 sampai 6 bulan untuk konfirmasi dan pemantauan.',
        urgency: 'Segera periksakan',
      },
      3: {
        name: 'Retinopati berat',
        shortName: 'Berat',
        description: 'Sistem memperkirakan kemungkinan tahap berat pada foto ini. Perlu ditinjau dokter spesialis.',
        recommendation:
          'Hasil menunjukkan kemungkinan tahap berat. Mohon rujuk ke dokter spesialis mata dalam 2 sampai 4 minggu.',
        urgency: 'Rujukan mendesak',
      },
      4: {
        name: 'Retinopati lanjut',
        shortName: 'Lanjut',
        description: 'Sistem memperkirakan kemungkinan tahap lanjut pada foto ini. Perlu segera ditinjau dokter spesialis.',
        recommendation:
          'Hasil menunjukkan kemungkinan tahap lanjut yang dapat mengancam penglihatan. Mohon segera atur pemeriksaan oleh dokter spesialis mata.',
        urgency: 'Rujukan darurat',
      },
    },
    hero: {
      headline: 'Kenali penyakit mata diabetes lebih dini.',
      subheadline:
        'MildSight membantu tim medis menganalisis foto retina dengan lebih akurat, sehingga pasien yang menunjukkan tanda-tanda awal gangguan mata dapat segera dirujuk ke dokter spesialis mata.',
      ctaPrimary: 'Coba sekarang',
      ctaSecondary: 'Lihat cara kerja',
      slideHint: 'Ketuk gambar untuk melihat tampilan MildSight',
      slides: [
        { alt: 'Foto retina pasien', caption: '' },
        {
          alt: 'Foto retina yang sama dengan area yang disorot',
          caption: 'MildSight menyorot area retina yang perlu diperhatikan lebih saksama.',
        },
      ],
    },
    why: {
      heading: 'Mengapa klinik memilih MildSight',
      subheading:
        'Dibuat untuk klinik dan tim skrining yang sibuk dan membutuhkan pendapat kedua yang cepat, jelas, dan dapat diandalkan.',
      items: [
        {
          title: 'Tanda awal lebih cepat terlihat',
          description:
            'Perubahan awal sangat kecil dan mudah terlewat di hari yang padat. MildSight dirancang untuk memberi perhatian khusus pada tahap ini.',
        },
        {
          title: 'Hasil dalam hitungan detik',
          description: 'Unggah foto retina dan lihat hasil yang jelas dalam sekejap, tanpa pengaturan rumit dan tanpa pelatihan khusus.',
        },
        {
          title: 'Terlihat apa yang diperhatikan',
          description:
            'Setiap hasil disertai foto dengan area yang disorot, sehingga Anda bisa menilai sendiri apakah sistem melihat bagian yang tepat.',
        },
        {
          title: 'Siap dibagikan',
          description: 'Unduh laporan satu halaman yang rapi untuk dilampirkan pada rekam medis atau surat rujukan.',
        },
        {
          title: 'Privasi terjaga',
          description: 'Foto diperiksa saat itu juga dan tidak disimpan.',
        },
      ],
      highlightTitle: 'Tahap ringan adalah yang paling mudah terlewat',
      highlightBody:
        'Pada tahap awal, perubahan bisa berupa beberapa bintik yang sangat kecil. Mengenalinya lebih cepat memberi pasien lebih banyak waktu untuk melindungi penglihatannya.',
    },
    howItWorks: {
      heading: 'Empat langkah mudah',
      subheading: 'Dari foto sampai hasil hanya dalam beberapa saat.',
      steps: [
        {
          number: '01',
          title: 'Unggah foto retina',
          description: 'Tambahkan foto retina berwarna berformat JPG, PNG, atau TIFF, atau mulai dengan salah satu foto contoh.',
        },
        {
          number: '02',
          title: 'Disiapkan otomatis',
          description: 'MildSight merapikan foto untuk Anda. Tidak ada yang perlu diatur.',
        },
        {
          number: '03',
          title: 'Ditinjau secara cerdas',
          description: 'Sistem memperkirakan tingkat retinopati dan memberi peringatan tambahan untuk tahap ringan.',
        },
        {
          number: '04',
          title: 'Hasil yang jelas',
          description: 'Lihat area yang disorot, langkah lanjutan yang disarankan, lalu unduh laporannya.',
        },
      ],
    },
    finalCta: {
      heading: 'Lihat MildSight bekerja',
      subheading: 'Coba dengan foto contoh atau foto retina Anda sendiri yang sudah tanpa identitas pasien.',
      button: 'Coba sekarang',
    },
    footer: {
      tagline: 'Alat bantu skrining untuk mengenali penyakit mata diabetes lebih dini.',
      navigationTitle: 'Menu',
      languageTitle: 'Bahasa',
      themeTitle: 'Tampilan',
      backToTop: 'Kembali ke atas',
      copyright: '© 2026 MildSight. Hak cipta dilindungi.',
      institutionNote: 'Untuk pendidikan, penelitian, dan bantuan skrining.',
      institution: 'Institut Teknologi Sepuluh Nopember (ITS)',
    },
    tryIt: {
      pageTitle: 'Skrining retina',
      pageSubtitle: 'Unggah foto retina atau pilih foto contoh untuk melihat cara kerja MildSight.',
      backToHome: 'Kembali ke beranda',
      steps: {
        upload: 'Unggah',
        analyzing: 'Ditinjau',
        result: 'Hasil',
      },
      upload: {
        dropIdleTitle: 'Tarik foto retina ke sini',
        dropHoverTitle: 'Lepas untuk menambahkan foto',
        dropSub: 'atau pilih berkas dari perangkat Anda',
        browseButton: 'Pilih foto',
        formatsNote: 'JPG, PNG, atau TIFF, maksimal 10 MB',
        errorInvalidType: 'Jenis berkas ini tidak didukung. Silakan unggah foto retina berformat JPG, PNG, atau TIFF.',
        errorTooLarge: 'Ukuran berkas lebih dari 10 MB. Silakan pilih foto yang lebih kecil.',
        errorNotRetina:
          'Gambar ini tampaknya bukan foto retina mata. Silakan unggah foto fundus retina berwarna yang jelas.',
        errorApi: 'Terjadi kendala saat meninjau foto. Silakan coba lagi atau gunakan foto lain.',
        errorApiDown: 'Layanan peninjauan sedang tidak tersedia. Pastikan layanan sudah berjalan, lalu coba lagi.',
        readyTitle: 'Foto siap',
        changeFile: 'Ganti foto',
        startAnalysis: 'Mulai tinjau',
        samplesTitle: 'Atau coba foto contoh',
        samplesSubtitle: 'Tiga foto ilustrasi, bukan data pasien sungguhan.',
        useSampleAction: 'Tinjau contoh ini',
        privacyTitle: 'Foto Anda tetap privat',
        privacyBody:
          'Foto ditinjau saat itu juga dan tidak disimpan. Pastikan foto tidak memuat identitas pasien.',
      },
      analyzing: {
        title: 'Sedang meninjau foto',
        subtitle: 'Biasanya hanya butuh beberapa detik.',
        steps: {
          preprocessing: 'Menyiapkan foto',
          features: 'Mengamati detail',
          graph: 'Membandingkan area',
          grading: 'Memperkirakan tingkat',
        },
        stepSubtitles: {
          preprocessing: 'Merapikan foto untuk ditinjau',
          features: 'Mempelajari detail halus pada retina',
          graph: 'Memeriksa hubungan antar area',
          grading: 'Menyiapkan hasil dan langkah lanjutan yang disarankan',
        },
      },
      result: {
        viewerTabs: {
          original: 'Foto asli',
          preprocessed: 'Foto yang disiapkan',
          gradcam: 'Area perhatian',
          mscla: 'Detail halus',
          graph: 'Peta area',
        },
        viewerCaptions: {
          original: 'Foto Anda, persis seperti yang diunggah.',
          preprocessed: 'Foto setelah dirapikan otomatis. Inilah yang dilihat oleh sistem.',
          gradcam: 'Warna yang lebih hangat menandai area yang paling memengaruhi hasil. Ini menunjukkan apa yang diperhatikan sistem, bukan temuan yang sudah dipastikan.',
          mscla: 'Menunjukkan bagian yang menarik perhatian sistem karena detail halusnya. Ini bukan garis batas temuan.',
          graph: 'Titik adalah area yang paling menonjol, dan garis menghubungkan area yang tampak mirip.',
        },
        opacityLabel: 'Kekuatan sorotan',
        summaryTitle: 'Kesimpulan',
        summaryGradeLine: 'Perkiraan tingkat',
        summaryMildLine: 'Peringatan tahap ringan',
        summaryYes: 'Ya',
        summaryNo: 'Tidak',
        agreementLabel: 'Kesesuaian kedua penilaian',
        agreementHigh: 'Sejalan',
        agreementReview: 'Mohon ditinjau saksama',
        severityTitle: 'Tingkat keparahan',
        binaryResultLabel: 'Hasil peringatan',
        binaryNotMildLabel: 'Bukan tahap ringan',
        binaryMildLabel: 'Tahap ringan',
        imageSectionTitle: 'Analisis gambar',
        imageSectionSubtitle: 'Setiap gambar di bawah adalah keluaran asli dari tahapnya, ditampilkan apa adanya. Tidak ada yang diedit di website ini.',
        enlargeHint: 'Ketuk gambar untuk memperbesar',
        closeImage: 'Tutup',
        legendLow: 'Rendah',
        legendHigh: 'Tinggi',
        graphLegendNodes: 'Area yang menonjol',
        graphLegendEdges: 'Area yang tampak mirip',
        graphHoverHint: 'Arahkan atau ketuk sebuah titik untuk melihat tingkat perhatiannya',
        graphNodeLabel: 'Area',
        graphNodeAttention: 'Perhatian',
        predictedGradeLabel: 'Perkiraan tingkat',
        confidenceLabel: 'Keyakinan sistem',
        classBreakdownTitle: 'Keyakinan sistem untuk setiap tingkat',
        binaryCardTitle: 'Peringatan tahap ringan',
        binaryMildDetected: 'Kemungkinan tahap ringan',
        binaryNonMild: 'Tidak ada peringatan tahap ringan',
        binaryMildExplain:
          'Skor tahap ringan berada di atas kepekaan yang dipilih. Ini adalah peringatan untuk ditinjau, bukan diagnosis, dan sebagian peringatan bisa saja ternyata tidak perlu.',
        binaryNonMildExplain:
          'Skor tahap ringan berada di bawah kepekaan yang dipilih. Skor yang rendah tidak menyingkirkan tahap ringan, karena sebagian kasus ringan bisa terlewat.',
        binaryScoreLabel: 'Skor tahap ringan',
        recommendationTitle: 'Langkah lanjutan yang disarankan',
        downloadPdf: 'Unduh laporan (PDF)',
        downloadingPdf: 'Menyiapkan laporan...',
        analyzeAnother: 'Tinjau foto lain',
        retakePhoto: 'Ambil ulang foto',
        sourceFileLabel: 'Foto',
        sampleTag: 'Foto contoh',
        uploadedTag: 'Foto yang diunggah',
        operatingTitle: 'Kepekaan peringatan',
        operatingHelp:
          'Atur seberapa waspada sistem memberi peringatan tanda awal tahap ringan. Semakin peka, semakin kecil peluang kasus ringan terlewat, tetapi lebih banyak foto normal yang ikut disarankan untuk dicek ulang.',
        operatingRecall: 'Peluang tanda ringan terdeteksi',
        operatingPrecision: 'Ketepatan peringatan',
        operatingSource:
          'Angka di atas merupakan gambaran dari pengujian sebelumnya dan dapat sedikit berbeda tergantung kamera yang digunakan.',
        operatingOptions: {
          argmax: {
            label: 'Seimbang',
            note: 'Cocok untuk skrining rutin. Peringatan pada mata sehat lebih jarang terjadi, namun sekitar 3 dari 10 tanda awal yang sangat halus bisa belum memicu peringatan.',
          },
          sens85: {
            label: 'Peka',
            note: 'Cocok bila ingin lebih berhati-hati agar tanda awal tidak terlewat. Lebih banyak foto ditandai untuk diperiksa ulang, walau sekitar separuhnya bisa saja normal saat diperiksa dokter.',
          },
          sens90: {
            label: 'Sangat peka',
            note: 'Pilihan paling waspada untuk menangkap tanda awal sebanyak mungkin. Jumlah foto yang disarankan cek ulang paling banyak agar perubahan halus tidak terlewat.',
          },
        },
        mildScoreValue: 'Skor tahap ringan',
        warnLowRes: 'Foto ini berukuran kecil sehingga hasilnya bisa kurang andal. Disarankan memakai foto yang lebih besar.',
        warnNoRetina: 'Retina yang jelas tidak ditemukan. Ini mungkin bukan foto retina, sehingga hasil ini sebaiknya tidak dijadikan acuan.',
        limitationsTitle: 'Perlu diketahui',
        limitationsBody:
          'MildSight dikembangkan dengan satu kumpulan foto. Hasil pada kamera atau kondisi lain bisa berbeda, dan alat ini belum divalidasi secara klinis. Area yang disorot menjelaskan apa yang diperhatikan sistem dan bukan penegasan suatu temuan.',
        camClassNote: 'Disorot untuk',
        perfTitle: 'Waktu pemrosesan',
        perfPreprocessing: 'Persiapan foto',
        perfFeatures: 'Ekstraksi detail',
        perfGraphBuild: 'Pemetaan area',
        perfGnnForward: 'Analisis pola',
        perfGradcam: 'Peta perhatian',
        perfVisualization: 'Visualisasi gambar',
        perfTotal: 'Total waktu',
      },
    },
    pdf: {
      title: 'MildSight: Ringkasan Skrining Retinopati Diabetik',
      subtitle: 'Laporan bantuan skrining (bukan diagnosis)',
      generatedAt: 'Tanggal',
      caseSource: 'Foto',
      predictedGrade: 'Perkiraan tingkat',
      binaryHead: 'Peringatan tahap ringan',
      classDistribution: 'Keyakinan sistem untuk setiap tingkat',
      visualEvidence: 'Foto retina',
      originalLabel: 'Foto asli',
      gradcamLabel: 'Area perhatian',
      recommendationHeading: 'Langkah lanjutan yang disarankan',
      disclaimerHeading: 'PERHATIAN',
      footerNote: 'MildSight. Hanya sebagai bantuan skrining.',
    },
  },
};
