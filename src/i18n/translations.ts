export type Language = 'en' | 'id';

export type DRGradeIndex = 0 | 1 | 2 | 3 | 4;

export interface TranslationContent {
  meta: {
    productName: string;
    tagline: string;
  };
  nav: {
    home: string;
    howItWorks: string;
    technology: string;
    research: string;
    tryIt: string;
    cta: string;
    openMenu: string;
    closeMenu: string;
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
    kicker: string;
    headline: string;
    subheadline: string;
    ctaPrimary: string;
    ctaSecondary: string;
    mockupTitle: string;
    mockupConfidence: string;
    mockupOverlayOn: string;
    mockupOverlayOff: string;
    mockupMildFlagLabel: string;
    mockupMildFlagValue: string;
    mockupRegionNote: string;
    trustNote: string;
  };
  problem: {
    sectionLabel: string;
    heading: string;
    stats: {
      value: string;
      label: string;
      detail: string;
    }[];
    mildInsightTitle: string;
    mildInsightBody: string;
  };
  howItWorks: {
    sectionLabel: string;
    heading: string;
    subheading: string;
    steps: {
      number: string;
      title: string;
      description: string;
    }[];
  };
  technology: {
    sectionLabel: string;
    heading: string;
    subheading: string;
    interactiveHint: string;
    stages: {
      id: string;
      step: string;
      title: string;
      shortCaption: string;
      detail: string;
      subItems?: string[];
    }[];
    outputsTitle: string;
    outputFiveClass: string;
    outputFiveClassDesc: string;
    outputBinary: string;
    outputBinaryDesc: string;
  };
  explainability: {
    sectionLabel: string;
    heading: string;
    caption: string;
    cards: {
      id: 'preprocessed' | 'gradcam' | 'mscla';
      title: string;
      subtitle: string;
      description: string;
    }[];
  };
  performance: {
    sectionLabel: string;
    heading: string;
    subheading: string;
    datasetNote: string;
    benchmarkNotice: string;
    chartTitle: string;
    chartSubtitle: string;
    legendOurs: string;
    legendBaseline: string;
    metrics: {
      mildRecall: string;
      accuracy: string;
      auc: string;
      qwk: string;
    };
    metricHints: {
      mildRecall: string;
      accuracy: string;
      auc: string;
      qwk: string;
    };
  };
  teaser: {
    sectionLabel: string;
    heading: string;
    subheading: string;
    dropTitle: string;
    dropSub: string;
    browseBtn: string;
    openToolBtn: string;
    privacyShort: string;
  };
  research: {
    sectionLabel: string;
    heading: string;
    institution: string;
    department: string;
    projectTitle: string;
    projectSummary: string;
    publicationMeta: string;
    teamHeading: string;
    members: {
      initials: string;
      name: string;
      role: string;
      affiliation: string;
      focus: string;
    }[];
  };
  faq: {
    sectionLabel: string;
    heading: string;
    items: {
      question: string;
      answer: string;
    }[];
  };
  finalCta: {
    heading: string;
    subheading: string;
    button: string;
  };
  footer: {
    tagline: string;
    navigationTitle: string;
    resourcesTitle: string;
    languageTitle: string;
    backToTop: string;
    copyright: string;
    institutionNote: string;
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
      graphLegendNodes: string;
      graphLegendEdges: string;
      graphHoverHint: string;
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
      sourceFileLabel: string;
      sampleTag: string;
      uploadedTag: string;
      operatingTitle: string;
      operatingHelp: string;
      operatingRecall: string;
      operatingPrecision: string;
      operatingSource: string;
      mildScoreValue: string;
      warnLowRes: string;
      warnNoRetina: string;
      limitationsTitle: string;
      limitationsBody: string;
      camClassNote: string;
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
      tagline: 'Catch mild diabetic retinopathy earlier.',
    },
    nav: {
      home: 'Home',
      howItWorks: 'How it works',
      technology: 'Technology',
      research: 'Research',
      tryIt: 'Try it',
      cta: 'Try it now',
      openMenu: 'Open navigation menu',
      closeMenu: 'Close navigation menu',
    },
    disclaimer: {
      label: 'Clinical Screening Notice',
      short:
        'This tool supports screening and is not a medical diagnosis. Consult an ophthalmologist.',
      full: 'MildSight is an AI-assisted screening support prototype developed for research and clinical triage support. It does not provide a medical diagnosis. Always consult a qualified ophthalmologist for definitive evaluation and treatment.',
    },
    grades: {
      0: {
        name: 'No DR',
        shortName: 'No DR',
        description: 'No visible signs of diabetic retinopathy detected.',
        recommendation:
          'No retinal lesions consistent with diabetic retinopathy were flagged. Maintain routine annual dilated eye examinations and regular glycemic monitoring as advised by your physician.',
        urgency: 'Routine annual follow-up',
      },
      1: {
        name: 'Mild NPDR',
        shortName: 'Mild',
        description: 'Subtle microaneurysms detected in the retinal microvasculature.',
        recommendation:
          'Early microvascular signs consistent with Mild Non-Proliferative Diabetic Retinopathy were flagged. Schedule a comprehensive evaluation with an ophthalmologist within 6 to 12 months and review blood glucose and blood pressure targets with your care team.',
        urgency: 'Ophthalmology review recommended',
      },
      2: {
        name: 'Moderate NPDR',
        shortName: 'Moderate',
        description: 'Multiple microaneurysms and retinal hemorrhages detected.',
        recommendation:
          'Findings suggest Moderate Non-Proliferative Diabetic Retinopathy. Arrange an ophthalmologist consultation within 3 to 6 months for clinical grading and monitoring for macular edema.',
        urgency: 'Prompt clinical evaluation',
      },
      3: {
        name: 'Severe NPDR',
        shortName: 'Severe',
        description: 'Extensive intraretinal hemorrhages and vascular changes flagged.',
        recommendation:
          'High-risk retinal features consistent with Severe Non-Proliferative Diabetic Retinopathy were detected. Seek prompt referral to a retina specialist or ophthalmologist within 2 to 4 weeks to assess progression risk.',
        urgency: 'Urgent ophthalmology referral',
      },
      4: {
        name: 'Proliferative DR',
        shortName: 'Proliferative',
        description: 'Signs of neovascularization or advanced retinal damage flagged.',
        recommendation:
          'Critical vision-threatening features consistent with Proliferative Diabetic Retinopathy were detected. Arrange immediate ophthalmologist evaluation to determine appropriate clinical intervention.',
        urgency: 'Immediate specialist referral',
      },
    },
    hero: {
      kicker: 'AI-Assisted Retinal Screening · Early NPDR Focus',
      headline: 'Catch mild diabetic retinopathy earlier.',
      subheadline:
        'An explainable retinal screening tool designed to highlight subtle microaneurysms in Mild NPDR—helping primary care and eye screening teams prioritize timely ophthalmology referrals.',
      ctaPrimary: 'Try it now',
      ctaSecondary: 'See how it works',
      mockupTitle: 'Screening Preview · Macular Region',
      mockupConfidence: 'Illustrative preview',
      mockupOverlayOn: 'Grad-CAM overlay on',
      mockupOverlayOff: 'Original fundus',
      mockupMildFlagLabel: 'Mild vs Non-Mild Head',
      mockupMildFlagValue: 'Example layout only',
      mockupRegionNote: 'Grad-CAM example from the model · not a diagnosis',
      trustNote: 'Screening support only · Not a medical diagnosis · Research from ITS Surabaya',
    },
    problem: {
      sectionLabel: 'Clinical Challenge',
      heading: 'Why early screening matters before vision changes begin',
      stats: [
        {
          value: '537M+',
          label: 'Adults living with diabetes worldwide',
          detail: 'Illustrative IDF global estimate; projected to rise steadily across Southeast Asia.',
        },
        {
          value: '~1 in 3',
          label: 'Develop diabetic retinopathy',
          detail: 'Many remain asymptomatic during early microvascular stages without fundus screening.',
        },
        {
          value: '>90%',
          label: 'Severe vision loss is preventable',
          detail: 'Timely detection and ophthalmology follow-up dramatically reduce blindness risk.',
        },
      ],
      mildInsightTitle: 'Why Mild NPDR is the hardest stage to catch',
      mildInsightBody:
        'Mild non-proliferative diabetic retinopathy often presents with only a handful of tiny pinpoint microaneurysms—sometimes only a few pixels wide in a standard fundus photograph—making it easy to overlook in high-volume screening.',
    },
    howItWorks: {
      sectionLabel: 'Screening Workflow',
      heading: 'How it works in four clear steps',
      subheading:
        'Designed to integrate smoothly into retinal screening workflows with transparent visual evidence at every stage.',
      steps: [
        {
          number: '01',
          title: 'Upload fundus image',
          description:
            'Drop a standard color retinal fundus photograph in JPG or PNG format, or select a sample case.',
        },
        {
          number: '02',
          title: 'Smart preprocessing',
          description:
            'Black camera borders are cropped, the image is padded to a square and resized to 384 × 384 RGB, exactly as during training.',
        },
        {
          number: '03',
          title: 'AI grading',
          description:
            'Our multitask VGG19 + MS-CLA + GCN architecture predicts both the 5-level DR grade and a dedicated Mild NPDR alert.',
        },
        {
          number: '04',
          title: 'Explainable result',
          description:
            'Inspect Grad-CAM heatmaps, MS-CLA attention regions, and retinal lesion graphs alongside a downloadable PDF summary.',
        },
      ],
    },
    technology: {
      sectionLabel: 'Model Architecture',
      heading: 'Built specifically to notice tiny, distributed lesions',
      subheading:
        'Instead of relying on a single black-box classifier, MildSight combines contrast-focused preprocessing, multi-scale lesion attention, and graph reasoning.',
      interactiveHint: 'Select any stage below to inspect its role in the screening pipeline.',
      stages: [
        {
          id: 'input',
          step: '01',
          title: 'Fundus Image',
          shortCaption: 'Raw color retinal photograph from a fundus camera.',
          detail:
            'Accepts standard 2D RGB color fundus images across varying camera fields of view and lighting conditions.',
        },
        {
          id: 'preprocess',
          step: '02',
          title: 'Preprocessing',
          shortCaption: 'Auto-crop, square padding, 384 × 384 RGB.',
          detail:
            'Removes black camera borders, pads the retina to a square, and resizes it to 384 × 384 RGB with ImageNet normalization. No contrast enhancement is applied, so the model sees the same input as in training.',
          subItems: ['Auto-crop', 'Square padding', '384 × 384 RGB'],
        },
        {
          id: 'vgg19',
          step: '03',
          title: 'VGG19 Backbone',
          shortCaption: 'Extracts hierarchical vascular and retinal texture features.',
          detail:
            'A fine-tuned VGG19 convolutional encoder produces multi-resolution feature maps capturing fine pinpoint spots as well as broader vascular patterns.',
        },
        {
          id: 'mscla',
          step: '04',
          title: 'MS-CLA',
          shortCaption: 'Multi-Scale Cross-Lesion Attention focuses on micro-lesions.',
          detail:
            'Multi-Scale Cross-Lesion Attention weighs small local anomalies against surrounding retinal context so subtle microaneurysms are not drowned out by normal background tissue.',
        },
        {
          id: 'gcn',
          step: '05',
          title: 'GCN',
          shortCaption: 'Graph Convolutional Network models spatial lesion links.',
          detail:
            'Represents salient retinal regions as graph nodes and propagates contextual information across spatial edges to distinguish isolated artifacts from true diabetic lesions.',
        },
      ],
      outputsTitle: 'Multitask Learning Outputs',
      outputFiveClass: '5-Level DR Grade',
      outputFiveClassDesc:
        'Classifies severity across ICDR levels: No DR, Mild, Moderate, Severe, and Proliferative.',
      outputBinary: 'Mild vs Non-Mild Flag',
      outputBinaryDesc:
        'Auxiliary binary head dedicated to boosting sensitivity for hard-to-spot Mild NPDR cases.',
    },
    explainability: {
      sectionLabel: 'Visual Transparency',
      heading: 'See what the AI looked at.',
      caption:
        'Every screening result pairs its predicted grade with visual maps so clinicians can verify whether attention aligns with genuine retinal findings.',
      cards: [
        {
          id: 'preprocessed',
          title: 'Preprocessed image',
          subtitle: 'Auto-crop · pad · 384 px RGB',
          description:
            'Enhances micro-vascular contrast and normalizes uneven camera illumination so pinpoint microaneurysms stand out clearly.',
        },
        {
          id: 'gradcam',
          title: 'Grad-CAM heatmap',
          subtitle: 'Spatial class activation',
          description:
            'Highlights which retinal regions contributed most strongly to the predicted diabetic retinopathy severity level.',
        },
        {
          id: 'mscla',
          title: 'MS-CLA attention map',
          subtitle: 'Multi-scale lesion focus',
          description:
            'Visualizes fine-scale cross-lesion attention weights locked onto localized microaneurysm clusters near the macula.',
        },
      ],
    },
    performance: {
      sectionLabel: 'Validation Benchmarks',
      heading: 'Measured with a focus on Mild NPDR recall',
      subheading:
        'Standard accuracy alone can hide missed early cases. MildSight tracks Mild NPDR recall alongside overall grading agreement.',
      datasetNote: 'APTOS 2019 5-fold out-of-fold; cross-domain tests on Messidor-2 are reported separately.',
      benchmarkNotice:
        'Placeholder benchmark figures shown for interface preview; replace with final published thesis metrics.',
      chartTitle: 'Multitask MS-CLA + GCN vs. VGG19 Baseline',
      chartSubtitle: 'Comparative evaluation scores across benchmark cohorts (preview values)',
      legendOurs: 'MildSight (MS-CLA + GCN)',
      legendBaseline: 'VGG19 Baseline',
      metrics: {
        mildRecall: 'Mild Recall',
        accuracy: 'Accuracy',
        auc: 'ROC-AUC',
        qwk: 'Quadratic Weighted Kappa',
      },
      metricHints: {
        mildRecall: 'Sensitivity on Grade 1 cases',
        accuracy: '5-class overall accuracy',
        auc: 'Macro one-vs-rest AUC',
        qwk: 'Ordinal clinical agreement',
      },
    },
    teaser: {
      sectionLabel: 'Interactive Screening Tool',
      heading: 'Try MildSight directly in your browser',
      subheading:
        'Upload a de-identified fundus photograph or explore curated sample cases to inspect preprocessing, Grad-CAM heatmaps, MS-CLA attention, and graph structure.',
      dropTitle: 'Drop a fundus image here to start screening',
      dropSub: 'Supports JPG and PNG up to 10 MB · Processed locally for preview',
      browseBtn: 'Browse file',
      openToolBtn: 'Open screening tool',
      privacyShort: 'Images are never permanently stored. Screening support only.',
    },
    research: {
      sectionLabel: 'Academic Research',
      heading: 'Research & Team',
      institution: 'Institut Teknologi Sepuluh Nopember (ITS)',
      department: 'Department of Informatics · Intelligent Medical Imaging Research',
      projectTitle:
        'Early Detection of Mild Diabetic Retinopathy via Multi-Scale Cross-Lesion Attention and Graph Convolutional Multitask Learning',
      projectSummary:
        'Developed as a dedicated biomedical AI research initiative at ITS Surabaya to address class imbalance and subtle lesion visibility in early-stage diabetic retinopathy screening.',
      publicationMeta: 'Surabaya, Indonesia · Data: APTOS 2019 (training), DDR, IDRiD, Messidor-2 (cross-domain)',
      teamHeading: 'Research Team',
      members: [
        {
          initials: 'DR',
          name: 'Lead Researcher',
          role: 'Principal Investigator & Model Developer',
          affiliation: 'Institut Teknologi Sepuluh Nopember (ITS)',
          focus: 'Retinal preprocessing, MS-CLA attention, GCN multitask modeling',
        },
        {
          initials: 'S1',
          name: 'Academic Supervisor I',
          role: 'Primary Research Supervisor',
          affiliation: 'Institut Teknologi Sepuluh Nopember (ITS)',
          focus: 'Computer vision, medical image analysis, explainable AI',
        },
        {
          initials: 'S2',
          name: 'Academic Supervisor II',
          role: 'Co-Supervisor',
          affiliation: 'Institut Teknologi Sepuluh Nopember (ITS)',
          focus: 'Deep learning architectures, clinical validation methodology',
        },
      ],
    },
    faq: {
      sectionLabel: 'Common Questions',
      heading: 'Frequently asked questions',
      items: [
        {
          question: 'Is this a medical diagnosis?',
          answer:
            'No. MildSight is a clinical screening support and research tool—not a medical diagnosis. Any output, whether No DR or Severe NPDR, must be reviewed and confirmed by a qualified ophthalmologist before any clinical decision is made.',
        },
        {
          question: 'Why does MildSight focus specifically on Mild NPDR?',
          answer:
            'Mild NPDR is the earliest visible stage of diabetic retinopathy and the optimal window for preventive intervention. Because it often appears as only a few tiny microaneurysms, conventional classifiers frequently misclassify Mild NPDR as No DR. MildSight adds MS-CLA attention, a graph convolutional network, and an auxiliary Mild vs Non-Mild head to improve early sensitivity.',
        },
        {
          question: 'What kind of images work best with the tool?',
          answer:
            'Standard circular color retinal fundus photographs captured with a tabletop or portable fundus camera in JPG or PNG format work best. Blurry, heavily overexposed, or non-fundus images may reduce reliability.',
        },
        {
          question: 'How is image privacy handled when I test the tool?',
          answer:
            'In this web screening preview, your uploaded image is processed directly in your browser session and is not saved to a database or shared with third parties. Always remove patient-identifying metadata before uploading any medical photograph.',
        },
        {
          question: 'What do Grad-CAM, MS-CLA, and Graph Structure show?',
          answer:
            'Grad-CAM highlights broad regions influencing the severity grade, MS-CLA focuses more tightly on multi-scale lesion candidates like microaneurysms, and the Graph Structure shows how the Graph Convolutional Network connects salient retinal regions spatially.',
        },
      ],
    },
    finalCta: {
      heading: 'Explore explainable retinal screening in seconds',
      subheading:
        'Test MildSight with sample clinical cases or your own de-identified fundus photograph.',
      button: 'Try it now',
    },
    footer: {
      tagline: 'Explainable AI screening support for earlier detection of mild diabetic retinopathy.',
      navigationTitle: 'Navigation',
      resourcesTitle: 'Research',
      languageTitle: 'Language',
      backToTop: 'Back to top',
      copyright: '© 2026 MildSight Research Prototype · Institut Teknologi Sepuluh Nopember (ITS).',
      institutionNote: 'For educational, research, and screening-support demonstration purposes.',
    },
    tryIt: {
      pageTitle: 'Retinal Screening Tool',
      pageSubtitle:
        'Upload a color fundus photograph or choose a sample case to preview MildSight’s explainable grading workflow.',
      backToHome: 'Back to overview',
      steps: {
        upload: 'Upload',
        analyzing: 'Analyzing',
        result: 'Result',
      },
      upload: {
        dropIdleTitle: 'Drag and drop a fundus image here',
        dropHoverTitle: 'Release to load fundus image',
        dropSub: 'or select a file from your device',
        browseButton: 'Browse file',
        formatsNote: 'Accepted formats: JPG, PNG · Maximum size 10 MB',
        errorInvalidType: 'Unsupported file format. Please upload a JPG or PNG retinal fundus image.',
        errorTooLarge: 'File is larger than 10 MB. Please choose a smaller JPG or PNG image.',
        errorApi: 'The analysis server returned an error. Please try again or use a different image.',
        errorApiDown: 'The analysis server is not reachable. Start the backend (see backend/README.md) and try again.',
        readyTitle: 'Image ready for screening',
        changeFile: 'Change image',
        startAnalysis: 'Start screening analysis',
        samplesTitle: 'Or use a sample fundus image',
        samplesSubtitle: 'Select one of three illustrative images (not verified patient data) to run the model live',
        useSampleAction: 'Analyze sample',
        privacyTitle: 'Session-only local processing',
        privacyBody:
          'Uploaded fundus images remain in your local browser session for preview and are not permanently stored. Please ensure images contain no personal patient identifiers.',
      },
      analyzing: {
        title: 'Analyzing retinal fundus image',
        subtitle: 'Running preprocessing, attention mapping, and multitask DR classification',
        steps: {
          preprocessing: 'Preprocessing',
          features: 'Extracting features',
          graph: 'Building graph',
          grading: 'Grading',
        },
        stepSubtitles: {
          preprocessing: 'Auto-crop, square padding & 384 px RGB',
          features: 'VGG19 multi-resolution feature maps',
          graph: 'MS-CLA attention & GCN lesion topology',
          grading: '5-level ICDR grade + Mild binary head',
        },
      },
      result: {
        viewerTabs: {
          original: 'Original',
          preprocessed: 'Preprocessed',
          gradcam: 'Grad-CAM',
          mscla: 'MS-CLA attention',
          graph: 'Graph structure',
        },
        viewerCaptions: {
          original:
            'Unmodified color retinal fundus photograph inside the standardized circular viewing frame.',
          preprocessed:
            'The exact model input: black borders cropped, padded to a square, resized to 384 × 384 RGB. No contrast enhancement is applied.',
          gradcam:
            'Grad-CAM on the last VGG19 block (12 × 12 grid) for the predicted class. It shows where the model’s score is most sensitive, not verified lesion locations.',
          mscla:
            'Magnitude of the MS-CLA output features (24 × 24 grid). It reflects where the attention module responds strongly; it is not a lesion segmentation.',
          graph:
            'The real 576-node graph, showing the 14 nodes with the largest GCN feature magnitude. Edges are kNN-8 cosine similarity in feature space, so they can connect distant regions.',
        },
        opacityLabel: 'Overlay opacity',
        graphLegendNodes: 'Top graph nodes (feature magnitude)',
        graphLegendEdges: 'kNN-8 feature-similarity edges',
        graphHoverHint: 'Hover or tap a node to see its relative feature magnitude',
        predictedGradeLabel: 'Predicted DR Grade',
        confidenceLabel: 'Softmax probability (not calibrated)',
        classBreakdownTitle: 'Confidence across 5 DR grades',
        binaryCardTitle: 'Mild vs Non-Mild Indicator',
        binaryMildDetected: 'Mild NPDR Flagged',
        binaryNonMild: 'Non-Mild Pattern',
        binaryMildExplain:
          'The Mild score is at or above the selected operating point. This is a screening flag, not a diagnosis, and false alarms are expected.',
        binaryNonMildExplain:
          'The Mild score is below the selected operating point. A lower score does not rule out Mild NPDR; some Mild cases are missed at every operating point.',
        binaryScoreLabel: 'Mild score (mean of 5-class Mild probability and binary head)',
        recommendationTitle: 'Clinical Screening Guidance',
        downloadPdf: 'Download report (PDF)',
        downloadingPdf: 'Generating PDF...',
        analyzeAnother: 'Analyze another image',
        sourceFileLabel: 'Input source',
        sampleTag: 'Sample case',
        uploadedTag: 'Uploaded image',
        operatingTitle: 'Operating point',
        operatingHelp: 'Choose how sensitive the Mild flag should be. Higher sensitivity catches more Mild cases but raises false alarms.',
        operatingRecall: 'Mild recall',
        operatingPrecision: 'Mild precision',
        operatingSource: 'Estimated from APTOS 2019 5-fold out-of-fold predictions (nested threshold). The web model is a re-trained fold 0, so values can shift.',
        mildScoreValue: 'Mild score',
        warnLowRes: 'The image is small (shorter side under 256 px). Predictions on low-resolution images are less reliable.',
        warnNoRetina: 'No clear retinal area was detected. This may not be a color fundus photograph, and the output should be ignored.',
        limitationsTitle: 'Limitations of this model',
        limitationsBody: 'Trained on APTOS 2019 only. On other cameras and datasets (DDR, IDRiD, Messidor-2) performance dropped clearly in our cross-domain tests. Not clinically validated. Grad-CAM, MS-CLA, and graph views explain the model, not the disease.',
        camClassNote: 'Grad-CAM class',
      },
    },
    pdf: {
      title: 'MildSight — Diabetic Retinopathy Screening Summary',
      subtitle: 'Explainable AI Screening Support Report (Non-Diagnostic)',
      generatedAt: 'Generated',
      caseSource: 'Image Source',
      predictedGrade: 'Predicted DR Severity Grade',
      binaryHead: 'Mild vs Non-Mild Multitask Branch',
      classDistribution: '5-Class Confidence Distribution',
      visualEvidence: 'Retinal Visual Evidence',
      originalLabel: 'Original Fundus',
      gradcamLabel: 'Grad-CAM Heatmap Overlay',
      recommendationHeading: 'Recommended Follow-Up',
      disclaimerHeading: 'IMPORTANT MEDICAL DISCLAIMER',
      footerNote:
        'MildSight Research Prototype · Institut Teknologi Sepuluh Nopember (ITS) · Screening Support Only',
    },
  },
  id: {
    meta: {
      productName: 'MildSight',
      tagline: 'Deteksi retinopati diabetik ringan lebih dini.',
    },
    nav: {
      home: 'Beranda',
      howItWorks: 'Cara kerja',
      technology: 'Teknologi',
      research: 'Riset',
      tryIt: 'Coba alat',
      cta: 'Coba sekarang',
      openMenu: 'Buka menu navigasi',
      closeMenu: 'Tutup menu navigasi',
    },
    disclaimer: {
      label: 'Pemberitahuan Skrining Klinis',
      short:
        'Alat ini mendukung skrining dan bukan merupakan diagnosis medis. Konsultasikan dengan dokter spesialis mata.',
      full: 'MildSight adalah prototipe pendukung skrining berbasis AI yang dikembangkan untuk riset dan bantuan triase klinis. Alat ini tidak memberikan diagnosis medis. Selalu konsultasikan dengan dokter spesialis mata untuk evaluasi dan penanganan pasti.',
    },
    grades: {
      0: {
        name: 'Tidak Ada DR',
        shortName: 'Tidak DR',
        description: 'Tidak ditemukan tanda retinopati diabetik yang tampak.',
        recommendation:
          'Tidak ada lesi retina yang mengarah pada retinopati diabetik yang terdeteksi. Pertahankan pemeriksaan mata rutin tahunan serta pemantauan gula darah berkala sesuai anjuran dokter.',
        urgency: 'Kontrol rutin tahunan',
      },
      1: {
        name: 'NPDR Ringan',
        shortName: 'Ringan',
        description: 'Mikroaneurisma halus terdeteksi pada mikrovaskular retina.',
        recommendation:
          'Tanda mikrovaskular awal yang konsisten dengan Retinopati Diabetik Non-Proliferatif Ringan (Mild NPDR) terdeteksi. Jadwalkan pemeriksaan komprehensif dengan dokter spesialis mata dalam 6 hingga 12 bulan serta evaluasi kendali gula darah dan tekanan darah.',
        urgency: 'Disarankan evaluasi dokter mata',
      },
      2: {
        name: 'NPDR Sedang',
        shortName: 'Sedang',
        description: 'Beberapa mikroaneurisma dan perdarahan retina terdeteksi.',
        recommendation:
          'Temuan mengarah pada Retinopati Diabetik Non-Proliferatif Sedang. Rencanakan konsultasi dokter spesialis mata dalam 3 hingga 6 bulan untuk penilaian klinis dan pemantauan edema makula.',
        urgency: 'Evaluasi klinis segera dijadwalkan',
      },
      3: {
        name: 'NPDR Berat',
        shortName: 'Berat',
        description: 'Perdarahan intraretina luas dan perubahan pembuluh darah terdeteksi.',
        recommendation:
          'Fitur retina berisiko tinggi yang konsisten dengan NPDR Berat terdeteksi. Segera lakukan rujukan ke dokter spesialis mata atau subspesialis retina dalam 2 hingga 4 minggu untuk menilai risiko progresivitas.',
        urgency: 'Rujukan dokter mata segera',
      },
      4: {
        name: 'DR Proliferatif',
        shortName: 'Proliferatif',
        description: 'Tanda neovaskularisasi atau kerusakan retina lanjut terdeteksi.',
        recommendation:
          'Temuan kritis yang berpotensi mengancam penglihatan dan mengarah pada Retinopati Diabetik Proliferatif terdeteksi. Segera jadwalkan evaluasi dokter spesialis mata tanpa penundaan untuk penanganan klinis yang sesuai.',
        urgency: 'Rujukan spesialis segera',
      },
    },
    hero: {
      kicker: 'Skrining Retina Berbasis AI · Fokus NPDR Ringan',
      headline: 'Deteksi retinopati diabetik ringan lebih dini.',
      subheadline:
        'Alat skrining retina yang dapat dijelaskan untuk menyoroti mikroaneurisma halus pada NPDR Ringan—membantu layanan primer dan tim skrining memprioritaskan rujukan dokter mata tepat waktu.',
      ctaPrimary: 'Coba sekarang',
      ctaSecondary: 'Lihat cara kerjanya',
      mockupTitle: 'Pratinjau Skrining · Area Makula',
      mockupConfidence: 'Pratinjau ilustrasi',
      mockupOverlayOn: 'Overlay Grad-CAM aktif',
      mockupOverlayOff: 'Citra fundus asli',
      mockupMildFlagLabel: 'Cabang Ringan vs Non-Ringan',
      mockupMildFlagValue: 'Contoh tata letak saja',
      mockupRegionNote: 'Contoh Grad-CAM dari model · bukan diagnosis',
      trustNote: 'Pendukung skrining saja · Bukan diagnosis medis · Riset ITS Surabaya',
    },
    problem: {
      sectionLabel: 'Tantangan Klinis',
      heading: 'Mengapa skrining dini penting sebelum gangguan penglihatan muncul',
      stats: [
        {
          value: '537 Jt+',
          label: 'Orang dewasa hidup dengan diabetes di dunia',
          detail: 'Estimasi ilustrasi IDF global; terus meningkat signifikan di Asia Tenggara.',
        },
        {
          value: '~1 dari 3',
          label: 'Mengalami retinopati diabetik',
          detail: 'Banyak penderita tidak merasakan gejala pada tahap awal tanpa pemeriksaan fundus.',
        },
        {
          value: '>90%',
          label: 'Kebutaan berat dapat dicegah',
          detail: 'Deteksi dini dan tindak lanjut dokter mata secara drastis menurunkan risiko kebutaan.',
        },
      ],
      mildInsightTitle: 'Mengapa NPDR Ringan menjadi tahap tersulit untuk dideteksi',
      mildInsightBody:
        'Retinopati diabetik non-proliferatif ringan sering kali hanya menampilkan beberapa titik mikroaneurisma yang sangat kecil—terkadang hanya beberapa piksel pada foto fundus standar—sehingga mudah terlewat saat skrining bervolume tinggi.',
    },
    howItWorks: {
      sectionLabel: 'Alur Skrining',
      heading: 'Cara kerja dalam empat langkah jelas',
      subheading:
        'Dirancang agar mudah menyatu dalam alur skrining retina dengan bukti visual yang transparan di setiap tahap.',
      steps: [
        {
          number: '01',
          title: 'Unggah citra fundus',
          description:
            'Unggah foto fundus retina berwarna standar dalam format JPG atau PNG, atau pilih citra sampel.',
        },
        {
          number: '02',
          title: 'Prapemrosesan cerdas',
          description:
            'Tepi hitam kamera dipotong, citra di-pad menjadi persegi lalu diubah ke RGB 384 × 384, persis seperti saat pelatihan.',
        },
        {
          number: '03',
          title: 'Klasifikasi AI',
          description:
            'Arsitektur multitask VGG19 + MS-CLA + GCN memprediksi 5 tingkat keparahan DR sekaligus penanda khusus NPDR Ringan.',
        },
        {
          number: '04',
          title: 'Hasil yang dapat dijelaskan',
          description:
            'Tinjau peta panas Grad-CAM, peta atensi MS-CLA, dan struktur graf lesi bersama ringkasan laporan PDF.',
        },
      ],
    },
    technology: {
      sectionLabel: 'Arsitektur Model',
      heading: 'Dirancang khusus untuk menangkap lesi kecil yang tersebar',
      subheading:
        'Alih-alih mengandalkan klasifikasi kotak hitam tunggal, MildSight menggabungkan prapemrosesan kontras, atensi lintas-lesi multi-skala, dan penalaran graf.',
      interactiveHint: 'Pilih tahap mana saja di bawah untuk melihat perannya dalam alur skrining.',
      stages: [
        {
          id: 'input',
          step: '01',
          title: 'Citra Fundus',
          shortCaption: 'Foto retina berwarna asli dari kamera fundus.',
          detail:
            'Menerima citra fundus warna RGB 2D standar dengan variasi sudut pandang kamera dan pencahayaan.',
        },
        {
          id: 'preprocess',
          step: '02',
          title: 'Prapemrosesan',
          shortCaption: 'Auto-crop, pad persegi, RGB 384 × 384.',
          detail:
            'Menghilangkan tepi hitam kamera, mem-pad retina menjadi persegi, lalu mengubahnya ke RGB 384 × 384 dengan normalisasi ImageNet. Tidak ada peningkatan kontras, sehingga model melihat masukan yang sama seperti saat pelatihan.',
          subItems: ['Auto-crop', 'Pad persegi', 'RGB 384 × 384'],
        },
        {
          id: 'vgg19',
          step: '03',
          title: 'Backbone VGG19',
          shortCaption: 'Mengekstraksi fitur tekstur retina dan pembuluh darah.',
          detail:
            'Encoder konvolusional VGG19 yang disetel ulang menghasilkan peta fitur multi-resolusi untuk menangkap titik halus maupun pola vaskular luas.',
        },
        {
          id: 'mscla',
          step: '04',
          title: 'MS-CLA',
          shortCaption: 'Multi-Scale Cross-Lesion Attention memfokuskan lesi mikro.',
          detail:
            'Multi-Scale Cross-Lesion Attention menimbang anomali lokal kecil terhadap konteks retina sekitar agar mikroaneurisma halus tidak tenggelam oleh jaringan normal.',
        },
        {
          id: 'gcn',
          step: '05',
          title: 'GCN',
          shortCaption: 'Graph Convolutional Network memodelkan relasi spasial lesi.',
          detail:
            'Merepresentasikan area retina menonjol sebagai simpul graf dan menyebarkan informasi spasial antar simpul untuk membedakan artefak dari lesi diabetik nyata.',
        },
      ],
      outputsTitle: 'Keluaran Pembelajaran Multitask',
      outputFiveClass: 'Klasifikasi 5 Tingkat DR',
      outputFiveClassDesc:
        'Mengelompokkan keparahan sesuai skala ICDR: Tidak DR, Ringan, Sedang, Berat, dan Proliferatif.',
      outputBinary: 'Penanda Ringan vs Non-Ringan',
      outputBinaryDesc:
        'Cabang biner khusus untuk meningkatkan sensitivitas deteksi pada kasus NPDR Ringan yang sulit dikenali.',
    },
    explainability: {
      sectionLabel: 'Transparansi Visual',
      heading: 'Lihat apa yang diamati oleh AI.',
      caption:
        'Setiap hasil skrining memadukan prediksi tingkat keparahan dengan peta visual agar tenaga klinis dapat memverifikasi kesesuaian fokus AI terhadap temuan retina.',
      cards: [
        {
          id: 'preprocessed',
          title: 'Citra hasil prapemrosesan',
          subtitle: 'Auto-crop · pad · 384 px RGB',
          description:
            'Meningkatkan kontras mikrovaskular dan menyetarakan pencahayaan kamera agar titik mikroaneurisma terlihat lebih tegas.',
        },
        {
          id: 'gradcam',
          title: 'Peta panas Grad-CAM',
          subtitle: 'Aktivasi kelas spasial',
          description:
            'Menyoroti area retina yang memberikan kontribusi terbesar terhadap prediksi tingkat keparahan retinopati diabetik.',
        },
        {
          id: 'mscla',
          title: 'Peta atensi MS-CLA',
          subtitle: 'Fokus lesi multi-skala',
          description:
            'Menampilkan bobot atensi lintas-lesi skala halus yang mengunci klaster mikroaneurisma di sekitar area makula.',
        },
      ],
    },
    performance: {
      sectionLabel: 'Tolok Ukur Validasi',
      heading: 'Diukur dengan fokus pada recall NPDR Ringan',
      subheading:
        'Akurasi keseluruhan saja dapat menutupi kasus tahap awal yang terlewat. MildSight memantau recall NPDR Ringan berdampingan dengan kesesuaian klasifikasi.',
      datasetNote: 'OOF 5 fold APTOS 2019; uji lintas domain Messidor-2 dilaporkan terpisah.',
      benchmarkNotice:
        'Angka pratinjau tolok ukur ditampilkan untuk demonstrasi antarmuka; ganti dengan metrik publikasi akhir penelitian.',
      chartTitle: 'Multitask MS-CLA + GCN dibanding Baseline VGG19',
      chartSubtitle: 'Perbandingan skor evaluasi pada dataset tolok ukur (nilai pratinjau)',
      legendOurs: 'MildSight (MS-CLA + GCN)',
      legendBaseline: 'Baseline VGG19',
      metrics: {
        mildRecall: 'Recall NPDR Ringan',
        accuracy: 'Akurasi',
        auc: 'ROC-AUC',
        qwk: 'Quadratic Weighted Kappa',
      },
      metricHints: {
        mildRecall: 'Sensitivitas pada kasus Kelas 1',
        accuracy: 'Akurasi keseluruhan 5 kelas',
        auc: 'Macro AUC one-vs-rest',
        qwk: 'Kesesuaian ordinal klinis',
      },
    },
    teaser: {
      sectionLabel: 'Alat Skrining Interaktif',
      heading: 'Coba MildSight langsung di browser Anda',
      subheading:
        'Unggah foto fundus tanpa identitas pasien atau jelajahi citra sampel klinis untuk memeriksa prapemrosesan, peta panas Grad-CAM, atensi MS-CLA, dan struktur graf.',
      dropTitle: 'Seret dan lepas citra fundus di sini untuk mulai skrining',
      dropSub: 'Mendukung format JPG dan PNG hingga 10 MB · Diproses lokal untuk pratinjau',
      browseBtn: 'Pilih berkas',
      openToolBtn: 'Buka alat skrining',
      privacyShort: 'Citra tidak disimpan secara permanen. Hanya untuk dukungan skrining.',
    },
    research: {
      sectionLabel: 'Riset Akademik',
      heading: 'Riset & Tim',
      institution: 'Institut Teknologi Sepuluh Nopember (ITS)',
      department: 'Departemen Teknik Informatika · Riset Pencitraan Medis Cerdas',
      projectTitle:
        'Deteksi Dini Retinopati Diabetik Ringan melalui Multi-Scale Cross-Lesion Attention dan Pembelajaran Multitask Graph Convolutional Network',
      projectSummary:
        'Dikembangkan sebagai inisiatif riset AI biomedis di ITS Surabaya untuk mengatasi ketimpangan kelas serta rendahnya visibilitas lesi halus pada skrining retinopati diabetik tahap awal.',
      publicationMeta: 'Surabaya, Indonesia · Data: APTOS 2019 (pelatihan), DDR, IDRiD, Messidor-2 (lintas domain)',
      teamHeading: 'Tim Peneliti',
      members: [
        {
          initials: 'DR',
          name: 'Peneliti Utama',
          role: 'Peneliti & Pengembang Model',
          affiliation: 'Institut Teknologi Sepuluh Nopember (ITS)',
          focus: 'Prapemrosesan retina, atensi MS-CLA, pemodelan multitask GCN',
        },
        {
          initials: 'S1',
          name: 'Dosen Pembimbing I',
          role: 'Pembimbing Utama Riset',
          affiliation: 'Institut Teknologi Sepuluh Nopember (ITS)',
          focus: 'Visi komputer, analisis citra medis, AI yang dapat dijelaskan',
        },
        {
          initials: 'S2',
          name: 'Dosen Pembimbing II',
          role: 'Co-Pembimbing Riset',
          affiliation: 'Institut Teknologi Sepuluh Nopember (ITS)',
          focus: 'Arsitektur deep learning, metodologi validasi klinis',
        },
      ],
    },
    faq: {
      sectionLabel: 'Pertanyaan Umum',
      heading: 'Pertanyaan yang sering diajukan',
      items: [
        {
          question: 'Apakah ini merupakan diagnosis medis?',
          answer:
            'Tidak. MildSight adalah alat pendukung skrining dan prototipe riset—bukan diagnosis medis. Setiap hasil, baik Tidak Ada DR maupun NPDR Berat, harus ditinjau dan dikonfirmasi oleh dokter spesialis mata sebelum mengambil keputusan klinis apa pun.',
        },
        {
          question: 'Mengapa MildSight berfokus khusus pada NPDR Ringan?',
          answer:
            'NPDR Ringan adalah tahap awal retinopati diabetik yang tampak dan merupakan jendela terbaik untuk pencegahan dini. Karena sering hanya berupa beberapa titik mikroaneurisma sangat kecil, model standar kerap mengklasifikasikannya sebagai Tidak Ada DR. MildSight menambahkan atensi MS-CLA, jaringan konvolusi graf, serta cabang biner Ringan vs Non-Ringan untuk meningkatkan sensitivitas awal.',
        },
        {
          question: 'Jenis citra retina apa yang paling sesuai untuk alat ini?',
          answer:
            'Foto fundus retina berwarna berbentuk melingkar standar yang diambil dengan kamera fundus meja maupun portabel dalam format JPG atau PNG memberikan hasil paling optimal. Citra buram, terlalu terang, atau bukan foto fundus dapat menurunkan keandalan.',
        },
        {
          question: 'Bagaimana privasi citra saya dijaga saat mencoba alat ini?',
          answer:
            'Pada pratinjau skrining web ini, citra yang Anda unggah diproses langsung di sesi browser lokal dan tidak disimpan di basis data atau dibagikan ke pihak ketiga. Pastikan untuk menghapus informasi identitas pasien sebelum mengunggah citra medis.',
        },
        {
          question: 'Apa arti visualisasi Grad-CAM, MS-CLA, dan Struktur Graf?',
          answer:
            'Grad-CAM menyoroti area luas yang memengaruhi prediksi keparahan, MS-CLA memfokuskan kandidat lesi mikro multi-skala seperti mikroaneurisma, sedangkan Struktur Graf memperlihatkan bagaimana Graph Convolutional Network menghubungkan area retina yang menonjol secara spasial.',
        },
      ],
    },
    finalCta: {
      heading: 'Jelajahi skrining retina yang transparan dalam hitungan detik',
      subheading:
        'Uji MildSight menggunakan citra sampel klinis atau foto fundus tanpa identitas pasien milik Anda.',
      button: 'Coba sekarang',
    },
    footer: {
      tagline:
        'Pendukung skrining berbasis AI yang dapat dijelaskan untuk deteksi retinopati diabetik ringan lebih dini.',
      navigationTitle: 'Navigasi',
      resourcesTitle: 'Riset',
      languageTitle: 'Bahasa',
      backToTop: 'Kembali ke atas',
      copyright: '© 2026 Prototipe Riset MildSight · Institut Teknologi Sepuluh Nopember (ITS).',
      institutionNote: 'Ditujukan untuk keperluan edukasi, riset, dan demonstrasi pendukung skrining.',
    },
    tryIt: {
      pageTitle: 'Alat Skrining Retina',
      pageSubtitle:
        'Unggah foto fundus berwarna atau pilih citra sampel untuk melihat alur klasifikasi dan visualisasi MildSight.',
      backToHome: 'Kembali ke beranda',
      steps: {
        upload: 'Unggah',
        analyzing: 'Menganalisis',
        result: 'Hasil',
      },
      upload: {
        dropIdleTitle: 'Seret dan lepas citra fundus di sini',
        dropHoverTitle: 'Lepaskan untuk memuat citra fundus',
        dropSub: 'atau pilih berkas dari perangkat Anda',
        browseButton: 'Pilih berkas',
        formatsNote: 'Format didukung: JPG, PNG · Ukuran maksimal 10 MB',
        errorInvalidType:
          'Format berkas tidak didukung. Mohon unggah citra fundus retina berformat JPG atau PNG.',
        errorTooLarge: 'Ukuran berkas melebihi 10 MB. Mohon pilih citra JPG atau PNG yang lebih kecil.',
        errorApi: 'Server analisis mengembalikan kesalahan. Coba lagi atau gunakan gambar lain.',
        errorApiDown: 'Server analisis tidak dapat dijangkau. Jalankan backend (lihat backend/README.md) lalu coba lagi.',
        readyTitle: 'Citra siap untuk skrining',
        changeFile: 'Ganti citra',
        startAnalysis: 'Mulai analisis skrining',
        samplesTitle: 'Atau gunakan citra fundus sampel',
        samplesSubtitle: 'Pilih salah satu dari tiga citra ilustrasi (bukan data pasien terverifikasi) untuk menjalankan model secara langsung',
        useSampleAction: 'Analisis sampel',
        privacyTitle: 'Pemrosesan lokal khusus sesi ini',
        privacyBody:
          'Citra fundus yang diunggah hanya diproses dalam sesi browser Anda untuk pratinjau dan tidak disimpan secara permanen. Pastikan citra tidak memuat identitas pribadi pasien.',
      },
      analyzing: {
        title: 'Menganalisis citra fundus retina',
        subtitle: 'Menjalankan prapemrosesan, pemetaan atensi, dan klasifikasi multitask DR',
        steps: {
          preprocessing: 'Prapemrosesan',
          features: 'Ekstraksi fitur',
          graph: 'Membangun graf',
          grading: 'Klasifikasi',
        },
        stepSubtitles: {
          preprocessing: 'Auto-crop, pad persegi & RGB 384 px',
          features: 'Peta fitur multi-resolusi VGG19',
          graph: 'Atensi MS-CLA & topologi lesi GCN',
          grading: 'Klasifikasi 5 tingkat ICDR + cabang biner Ringan',
        },
      },
      result: {
        viewerTabs: {
          original: 'Asli',
          preprocessed: 'Prapemrosesan',
          gradcam: 'Grad-CAM',
          mscla: 'Atensi MS-CLA',
          graph: 'Struktur graf',
        },
        viewerCaptions: {
          original:
            'Foto fundus retina berwarna asli dalam bingkai pengamatan melingkar terstandar.',
          preprocessed:
            'Masukan persis model: tepi hitam dipotong, di-pad menjadi persegi, diubah ke RGB 384 × 384. Tidak ada peningkatan kontras.',
          gradcam:
            'Grad-CAM pada blok terakhir VGG19 (grid 12 × 12) untuk kelas prediksi. Peta ini menunjukkan area yang paling memengaruhi skor model, bukan lokasi lesi yang terverifikasi.',
          mscla:
            'Besaran fitur keluaran MS-CLA (grid 24 × 24). Peta ini menunjukkan area yang direspons kuat oleh modul atensi, bukan segmentasi lesi.',
          graph:
            'Graf sebenarnya dengan 576 node; ditampilkan 14 node dengan besaran fitur GCN terbesar. Sisi adalah kemiripan kosinus kNN-8 di ruang fitur, sehingga dapat menghubungkan area yang berjauhan.',
        },
        opacityLabel: 'Opasitas overlay',
        graphLegendNodes: 'Node graf teratas (besaran fitur)',
        graphLegendEdges: 'Sisi kemiripan fitur kNN-8',
        graphHoverHint: 'Arahkan kursor atau ketuk node untuk melihat besaran fitur relatifnya',
        predictedGradeLabel: 'Prediksi Tingkat DR',
        confidenceLabel: 'Probabilitas softmax (belum dikalibrasi)',
        classBreakdownTitle: 'Distribusi keyakinan 5 tingkat DR',
        binaryCardTitle: 'Indikator Ringan vs Non-Ringan',
        binaryMildDetected: 'NPDR Ringan Terdeteksi',
        binaryNonMild: 'Pola Non-Ringan',
        binaryMildExplain:
          'Skor Ringan berada pada atau di atas titik operasi yang dipilih. Ini penanda skrining, bukan diagnosis, dan alarm palsu memang diharapkan.',
        binaryNonMildExplain:
          'Skor Ringan berada di bawah titik operasi yang dipilih. Skor rendah tidak menyingkirkan NPDR Ringan; sebagian kasus Ringan terlewat di setiap titik operasi.',
        binaryScoreLabel: 'Skor Ringan (rata-rata probabilitas Ringan 5 kelas dan head biner)',
        recommendationTitle: 'Panduan Tindak Lanjut Skrining',
        downloadPdf: 'Unduh laporan (PDF)',
        downloadingPdf: 'Membuat PDF...',
        analyzeAnother: 'Analisis citra lain',
        sourceFileLabel: 'Sumber citra',
        sampleTag: 'Kasus sampel',
        uploadedTag: 'Citra unggahan',
        operatingTitle: 'Titik operasi',
        operatingHelp: 'Pilih seberapa sensitif penanda Ringan. Sensitivitas lebih tinggi menangkap lebih banyak kasus Ringan tetapi menambah alarm palsu.',
        operatingRecall: 'Recall Ringan',
        operatingPrecision: 'Presisi Ringan',
        operatingSource: 'Diestimasi dari prediksi out-of-fold 5 fold APTOS 2019 (ambang bersarang). Model web adalah fold 0 yang dilatih ulang, sehingga nilai dapat bergeser.',
        mildScoreValue: 'Skor Ringan',
        warnLowRes: 'Citra kecil (sisi terpendek di bawah 256 px). Prediksi pada citra beresolusi rendah kurang andal.',
        warnNoRetina: 'Area retina yang jelas tidak terdeteksi. Ini mungkin bukan foto fundus berwarna, dan hasilnya sebaiknya diabaikan.',
        limitationsTitle: 'Keterbatasan model ini',
        limitationsBody: 'Dilatih hanya pada APTOS 2019. Pada kamera dan dataset lain (DDR, IDRiD, Messidor-2) performa menurun jelas pada uji lintas domain kami. Belum divalidasi secara klinis. Tampilan Grad-CAM, MS-CLA, dan graf menjelaskan model, bukan penyakitnya.',
        camClassNote: 'Kelas Grad-CAM',
      },
    },
    pdf: {
      title: 'MildSight — Ringkasan Skrining Retinopati Diabetik',
      subtitle: 'Laporan Pendukung Skrining AI yang Dapat Dijelaskan (Non-Diagnostik)',
      generatedAt: 'Dibuat pada',
      caseSource: 'Sumber Citra',
      predictedGrade: 'Prediksi Tingkat Keparahan DR',
      binaryHead: 'Cabang Multitask Ringan vs Non-Ringan',
      classDistribution: 'Distribusi Keyakinan 5 Kelas',
      visualEvidence: 'Bukti Visual Retina',
      originalLabel: 'Fundus Asli',
      gradcamLabel: 'Overlay Peta Panas Grad-CAM',
      recommendationHeading: 'Saran Tindak Lanjut',
      disclaimerHeading: 'PEMBERITAHUAN MEDIS PENTING',
      footerNote:
        'Prototipe Riset MildSight · Institut Teknologi Sepuluh Nopember (ITS) · Hanya untuk Dukungan Skrining',
    },
  },
};
