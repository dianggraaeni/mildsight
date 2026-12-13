import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Download,
  Eye,
  FileImage,
  Flame,
  Home,
  Image as ImageIcon,
  Layers,
  ListChecks,
  Maximize2,
  Network,
  SlidersHorizontal,
  Stethoscope,
  X,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import type { DRGradeIndex, Language, TranslationContent } from '../i18n/translations';
import { SAMPLE_CASES, type SampleCase } from '../data/samples';
import {
  analyzeFundusImage,
  AnalysisApiError,
  type OperatingKey,
  type ScreeningAnalysisResult,
} from '../utils/fundusProcessor';
import { downloadScreeningPdfReport } from '../utils/pdfReport';
import { Button, ConfidenceBar, DisclaimerBanner, GRADE_STYLES } from './ui/Primitives';

interface TryItToolProps {
  language: Language;
  t: TranslationContent;
  initialFile: File | null;
  onClearInitialFile: () => void;
  onBackToLanding: () => void;
}

type ToolStep = 'upload' | 'analyzing' | 'result';
type DropzoneState = 'empty' | 'hover' | 'error' | 'filled';
type ViewerTab = 'original' | 'preprocessed' | 'gradcam' | 'mscla' | 'graph';

export function TryItTool({
  language,
  t,
  initialFile,
  onClearInitialFile,
  onBackToLanding,
}: TryItToolProps) {
  const [step, setStep] = useState<ToolStep>('upload');
  const [dropState, setDropState] = useState<DropzoneState>('empty');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [selectedFileName, setSelectedFileName] = useState<string>('');
  const [selectedSample, setSelectedSample] = useState<SampleCase | undefined>(undefined);

  const [progress, setProgress] = useState<number>(0);
  const [activeAnalyzeStage, setActiveAnalyzeStage] = useState<number>(0);
  const [rawResult, setResult] = useState<ScreeningAnalysisResult | null>(null);
  const [operatingKey, setOperatingKey] = useState<OperatingKey>('argmax');
  // Penanda Ringan mengikuti titik operasi terpilih; semua angka lain apa adanya dari model.
  const result: ScreeningAnalysisResult | null = rawResult
    ? { ...rawResult, mildFlag: rawResult.operatingPoints[operatingKey].mildFlag }
    : null;

  const [activeTab, setActiveTab] = useState<ViewerTab>('original');
  const [overlayOpacity, setOverlayOpacity] = useState<number>(75);
  const [sensitivityOpen, setSensitivityOpen] = useState<boolean>(false);
  const [zoomImage, setZoomImage] = useState<{ src: string; title: string } | null>(null);
  const [previewError, setPreviewError] = useState<boolean>(false);
  const [downloadingPdf, setDownloadingPdf] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const cleanupObjectUrl = () => {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      cleanupObjectUrl();
    };
  }, []);

  const runAnalysisPipeline = useCallback(
    async (imageUrl: string, fileName: string, sample?: SampleCase) => {
      setStep('analyzing');
      setProgress(8);
      setActiveAnalyzeStage(0);

      // Kirim citra ke backend model (hasil nyata) sambil menampilkan progres bertahap
      const analysisPromise = analyzeFundusImage(imageUrl, fileName, sample);

      const stageSchedule = [
        { delay: 350, pct: 28, stage: 0 },
        { delay: 900, pct: 54, stage: 1 },
        { delay: 1450, pct: 80, stage: 2 },
        { delay: 1950, pct: 96, stage: 3 },
      ];

      const timers = stageSchedule.map((item) =>
        window.setTimeout(() => {
          setProgress(item.pct);
          setActiveAnalyzeStage(item.stage);
        }, item.delay)
      );

      try {
        const [computed] = await Promise.all([
          analysisPromise,
          new Promise((resolve) => window.setTimeout(resolve, 900)),
        ]);

        timers.forEach((id) => window.clearTimeout(id));
        setProgress(100);
        setActiveAnalyzeStage(4);
        setResult(computed);
        setActiveTab('original');
        setOverlayOpacity(75);
        setSensitivityOpen(false);
        setStep('result');
      } catch (err) {
        timers.forEach((id) => window.clearTimeout(id));
        setStep('upload');
        setDropState('error');
        if (err instanceof AnalysisApiError) {
          setErrorMsg(
            err.kind === 'not_retina'
              ? t.tryIt.upload.errorNotRetina
              : err.kind === 'unreachable'
                ? t.tryIt.upload.errorApiDown
                : `${t.tryIt.upload.errorApi}${err.message ? ` (${err.message.slice(0, 160)})` : ''}`
          );
        } else {
          setErrorMsg(t.tryIt.upload.errorInvalidType);
        }
      }
    },
    [
      t.tryIt.upload.errorInvalidType,
      t.tryIt.upload.errorNotRetina,
      t.tryIt.upload.errorApi,
      t.tryIt.upload.errorApiDown,
    ]
  );

  const validateAndLoadFile = useCallback(
    (file: File, autoAnalyze = false) => {
      const validMimeTypes = ['image/jpeg', 'image/png', 'image/tiff', 'image/x-tiff'];
      const hasValidExt = /\.(jpe?g|png|tiff?)$/i.test(file.name);
      const isValidType = validMimeTypes.includes(file.type) || hasValidExt;
      if (!isValidType) {
        setDropState('error');
        setErrorMsg(t.tryIt.upload.errorInvalidType);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        setDropState('error');
        setErrorMsg(t.tryIt.upload.errorTooLarge);
        return;
      }

      cleanupObjectUrl();
      const objUrl = URL.createObjectURL(file);
      objectUrlRef.current = objUrl;

      setSelectedImageUrl(objUrl);
      setSelectedFileName(file.name);
      setSelectedSample(undefined);
      setPreviewError(false);
      setErrorMsg(null);
      setDropState('filled');

      if (autoAnalyze) {
        void runAnalysisPipeline(objUrl, file.name, undefined);
      }
    },
    [runAnalysisPipeline, t.tryIt.upload.errorInvalidType, t.tryIt.upload.errorTooLarge]
  );

  // If user dropped a file from the Landing Page teaser, run it immediately
  useEffect(() => {
    if (initialFile) {
      validateAndLoadFile(initialFile, true);
      onClearInitialFile();
    }
  }, [initialFile, onClearInitialFile, validateAndLoadFile]);

  const handleSelectSample = (sample: SampleCase) => {
    cleanupObjectUrl();
    setSelectedImageUrl(sample.imageUrl);
    setSelectedFileName(language === 'id' ? sample.titleId : sample.titleEn);
    setSelectedSample(sample);
    setPreviewError(false);
    setErrorMsg(null);
    setDropState('filled');
    void runAnalysisPipeline(
      sample.imageUrl,
      language === 'id' ? sample.titleId : sample.titleEn,
      sample
    );
  };

  const handleReset = () => {
    cleanupObjectUrl();
    setStep('upload');
    setDropState('empty');
    setErrorMsg(null);
    setSelectedImageUrl(null);
    setSelectedFileName('');
    setSelectedSample(undefined);
    setPreviewError(false);
    setResult(null);
    setSensitivityOpen(false);
    setZoomImage(null);
    setProgress(0);
    setActiveAnalyzeStage(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSelectSensitivity = (key: OperatingKey) => {
    if (operatingKey === key) {
      setSensitivityOpen(false);
    } else {
      setOperatingKey(key);
    }
  };

  const handleDownloadPdf = async () => {
    if (!result || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadScreeningPdfReport(result, t, language, operatingKey);
    } finally {
      setDownloadingPdf(false);
    }
  };

  const stepItems: { key: ToolStep; num: string; label: string }[] = [
    { key: 'upload', num: '1', label: t.tryIt.steps.upload },
    { key: 'analyzing', num: '2', label: t.tryIt.steps.analyzing },
    { key: 'result', num: '3', label: t.tryIt.steps.result },
  ];
  const stepIndexMap: Record<ToolStep, number> = { upload: 0, analyzing: 1, result: 2 };
  const currentStepIdx = stepIndexMap[step];

  const analyzeStages = [
    {
      label: t.tryIt.analyzing.steps.preprocessing,
      sub: t.tryIt.analyzing.stepSubtitles.preprocessing,
    },
    {
      label: t.tryIt.analyzing.steps.features,
      sub: t.tryIt.analyzing.stepSubtitles.features,
    },
    {
      label: t.tryIt.analyzing.steps.graph,
      sub: t.tryIt.analyzing.stepSubtitles.graph,
    },
    {
      label: t.tryIt.analyzing.steps.grading,
      sub: t.tryIt.analyzing.stepSubtitles.grading,
    },
  ];

  const viewerTabs: { id: ViewerTab; label: string }[] = [
    { id: 'original', label: t.tryIt.result.viewerTabs.original },
    { id: 'preprocessed', label: t.tryIt.result.viewerTabs.preprocessed },
    { id: 'gradcam', label: t.tryIt.result.viewerTabs.gradcam },
    { id: 'mscla', label: t.tryIt.result.viewerTabs.mscla },
    { id: 'graph', label: t.tryIt.result.viewerTabs.graph },
  ];
  const showOpacityControl = activeTab === 'gradcam' || activeTab === 'mscla';

  const summaryGrade: DRGradeIndex = result
    ? result.mildFlag && result.predictedGrade <= 1
      ? 1
      : result.predictedGrade
    : 0;
  const summaryHeadline = result
    ? result.mildFlag && result.predictedGrade <= 1
      ? t.tryIt.result.binaryMildDetected
      : t.grades[result.predictedGrade].name
    : '';
  const agree = result ? (result.predictedGrade === 1) === result.mildFlag : true;
  const sortedGrades: DRGradeIndex[] = result
    ? ([0, 1, 2, 3, 4] as DRGradeIndex[]).sort((x, y) => result.probabilities[y] - result.probabilities[x])
    : [];
  const imageCards = result
    ? [
        { id: 'original', title: t.tryIt.result.viewerTabs.original, caption: t.tryIt.result.viewerCaptions.original, src: result.originalUrl, Icon: ImageIcon, span: 'lg:col-span-2' },
        { id: 'preprocessed', title: t.tryIt.result.viewerTabs.preprocessed, caption: t.tryIt.result.viewerCaptions.preprocessed, src: result.preprocessedUrl, Icon: SlidersHorizontal, span: 'lg:col-span-2' },
        { id: 'gradcam', title: t.tryIt.result.viewerTabs.gradcam, caption: t.tryIt.result.viewerCaptions.gradcam, src: result.gradcamBlendUrl, Icon: Flame, span: 'lg:col-span-2' },
        { id: 'mscla', title: t.tryIt.result.viewerTabs.mscla, caption: t.tryIt.result.viewerCaptions.mscla, src: result.msclaBlendUrl, Icon: Layers, span: 'lg:col-span-3' },
        { id: 'graph', title: t.tryIt.result.viewerTabs.graph, caption: t.tryIt.result.viewerCaptions.graph, src: result.graphRenderUrl, Icon: Network, span: 'lg:col-span-3' },
      ]
    : [];

  useEffect(() => {
    if (!zoomImage) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomImage(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomImage]);

  return (
    <main className="min-h-[calc(100vh-72px)] bg-gradient-to-b from-pale/35 via-page to-page py-8 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Top Back Link & Workspace Title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <button
              type="button"
              onClick={onBackToLanding}
              className="group inline-flex items-center gap-2 rounded-full bg-surface border border-soft px-4 py-2 text-[14px] font-semibold text-ink shadow-[0_4px_14px_rgba(3,4,94,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#00B4D8] hover:bg-pale/60 hover:shadow-[0_8px_20px_rgba(0,119,182,0.2)] active:scale-95 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B4D8]"
            >
              <span className="w-7 h-7 rounded-full bg-[#0077B6] text-white flex items-center justify-center transition-transform duration-200 group-hover:scale-110">
                <Home className="w-3.5 h-3.5" />
              </span>
              <span>{t.tryIt.backToHome}</span>
            </button>
            <h1 className="text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px] font-bold tracking-tight text-ink">
              {t.tryIt.pageTitle}
            </h1>
            <p className="text-[15px] leading-[24px] text-body max-w-[660px]">
              {t.tryIt.pageSubtitle}
            </p>
          </div>

          {/* Step Indicator: Upload -> Analyzing -> Result */}
          <nav
            aria-label={t.tryIt.pageTitle}
            className="flex items-center gap-2 sm:gap-3 bg-surface border border-soft rounded-[14px] px-4 py-2.5 self-start sm:self-auto shrink-0"
          >
            {stepItems.map((s, idx) => {
              const isCompleted = idx < currentStepIdx;
              const isCurrent = idx === currentStepIdx;
              return (
                <React.Fragment key={s.key}>
                  <div className="flex items-center gap-2 whitespace-nowrap">
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[12px] font-bold font-mono tabular-nums ${
                        isCompleted
                          ? 'bg-[#00B4D8] text-ink'
                          : isCurrent
                            ? 'bg-[#0077B6] text-white'
                            : 'bg-pale text-body'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.num}
                    </span>
                    <span
                      className={`text-[13px] sm:text-[14px] font-semibold ${
                        isCurrent
                          ? 'text-ink'
                          : isCompleted
                            ? 'text-brand'
                            : 'text-body'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {idx < stepItems.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`w-4 sm:w-7 h-[2px] rounded-full ${
                        idx < currentStepIdx ? 'bg-[#00B4D8]' : 'bg-pale'
                      }`}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </nav>
        </div>

        {/* Persistent Medical Disclaimer Banner */}
        <DisclaimerBanner label={t.disclaimer.label} text={t.disclaimer.short} />

        {/* ================================================================= */}
        {/*                          STATE 1: UPLOAD                          */}
        {/* ================================================================= */}
        {step === 'upload' && (
          <div className="space-y-6">
            {/* Baris atas konsisten: Filter kepekaan peringatan di kiri atas */}
            <div className="space-y-3">
              <div className="flex items-center justify-start">
                <button
                  type="button"
                  onClick={() => setSensitivityOpen((prev) => !prev)}
                  aria-expanded={sensitivityOpen}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] border text-[13px] sm:text-[14px] font-semibold transition-all duration-200 cursor-pointer min-h-[40px] ${
                    sensitivityOpen
                      ? 'bg-pale border-[#0077B6] text-ink ring-2 ring-[#0077B6]/25'
                      : 'bg-surface border-soft text-ink hover:bg-pale/50 hover:border-[#00B4D8]'
                  }`}
                >
                  <SlidersHorizontal className="w-4 h-4 text-brand shrink-0" />
                  <span>
                    {t.tryIt.result.operatingTitle}:{' '}
                    <strong className="text-brand">
                      {t.tryIt.result.operatingOptions[operatingKey].label}
                    </strong>
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-body transition-transform duration-200 ${
                      sensitivityOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>

              <AnimatePresence initial={false}>
                {sensitivityOpen && (
                  <motion.div
                    key="upload-sensitivity-filter"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-[16px] bg-pale/35 border border-soft p-4 sm:p-5 space-y-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <h2 className="text-[14px] font-bold text-ink">
                            {t.tryIt.result.operatingTitle}
                          </h2>
                          <p className="text-[13px] leading-[20px] text-body">
                            {t.tryIt.result.operatingHelp}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSensitivityOpen(false)}
                          aria-label={t.tryIt.result.closeImage}
                          className="w-8 h-8 rounded-[8px] inline-flex items-center justify-center text-body hover:text-ink hover:bg-surface/80 transition-colors cursor-pointer shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div role="radiogroup" className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {(['argmax', 'sens85', 'sens90'] as OperatingKey[]).map((key) => {
                          const opt = t.tryIt.result.operatingOptions[key];
                          const active = operatingKey === key;
                          const activeStyles: Record<OperatingKey, string> = {
                            argmax: 'bg-[#0077B6] border-[#0077B6] text-white shadow-md',
                            sens85: 'bg-amber-500 border-amber-500 text-white shadow-md',
                            sens90: 'bg-red-600 border-red-600 text-white shadow-md',
                          };
                          const stats: Record<OperatingKey, { recall: number; precision: number }> = {
                            argmax: { recall: 70, precision: 70 },
                            sens85: { recall: 85, precision: 51 },
                            sens90: { recall: 87, precision: 50 },
                          };
                          return (
                            <button
                              key={key}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => handleSelectSensitivity(key)}
                              className={`text-left rounded-[12px] border px-3.5 py-3 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 ${
                                active
                                  ? activeStyles[key]
                                  : 'bg-surface/85 border-soft text-ink hover:bg-surface hover:border-[#00B4D8]'
                              }`}
                            >
                              <span className="block text-[14px] font-bold">{opt.label}</span>
                              <span
                                className={`block mt-1 text-[12px] leading-[18px] ${
                                  active ? 'text-white/90' : 'text-body'
                                }`}
                              >
                                {t.tryIt.result.operatingRecall}:{' '}
                                <strong className={active ? 'text-white' : 'text-ink'}>
                                  {stats[key].recall}%
                                </strong>
                              </span>
                              <span
                                className={`block text-[12px] leading-[18px] ${
                                  active ? 'text-white/90' : 'text-body'
                                }`}
                              >
                                {t.tryIt.result.operatingPrecision}:{' '}
                                <strong className={active ? 'text-white' : 'text-ink'}>
                                  {stats[key].precision}%
                                </strong>
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="rounded-[10px] bg-surface/80 border border-soft/70 px-3.5 py-2.5 space-y-0.5">
                        <p className="text-[13px] leading-[19px] font-medium text-ink">
                          {t.tryIt.result.operatingOptions[operatingKey].note}
                        </p>
                        <p className="text-[12px] leading-[18px] text-body">
                          {t.tryIt.result.operatingSource}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Main Dropzone Card supporting Empty, Hover, Error, Filled states */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                if (dropState !== 'filled') setDropState('hover');
              }}
              onDragLeave={() => {
                if (dropState === 'hover') {
                  setDropState(selectedImageUrl ? 'filled' : 'empty');
                }
              }}
              onDrop={(e) => {
                e.preventDefault();
                const dropped = e.dataTransfer.files?.[0];
                if (dropped) {
                  validateAndLoadFile(dropped, false);
                } else {
                  setDropState(selectedImageUrl ? 'filled' : 'empty');
                }
              }}
              className={`rounded-[16px] border-2 border-dashed p-6 sm:p-10 transition-all duration-150 ${
                dropState === 'error'
                  ? 'bg-amber-50 border-amber-500 dark:bg-amber-500/10'
                  : dropState === 'hover'
                    ? 'bg-soft/45 border-[#0077B6]'
                    : dropState === 'filled'
                      ? 'bg-surface border-[#0077B6] border-solid shadow-[0_10px_30px_rgba(3,4,94,0.06)]'
                      : 'bg-pale/70 border-[#00B4D8]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/tiff,.tif,.tiff"
                className="hidden"
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  if (picked) validateAndLoadFile(picked, false);
                }}
              />

              {dropState === 'filled' && selectedImageUrl ? (
                /* Filled state preview before starting analysis */
                <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-8">
                  <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-[16px] overflow-hidden bg-[#03045E] border border-soft shrink-0 flex items-center justify-center">
                    {!previewError ? (
                      <img
                        src={selectedImageUrl}
                        alt={selectedFileName}
                        referrerPolicy="no-referrer"
                        onError={() => setPreviewError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-[#CAF0F8] p-4 text-center">
                        <FileImage className="w-10 h-10 text-[#90E0EF]" />
                        <span className="text-[12px] font-medium break-all line-clamp-2">
                          {selectedFileName}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 space-y-4 text-center md:text-left">
                    <div className="space-y-1">
                      <p className="text-[13px] font-semibold text-brand">
                        {t.tryIt.upload.readyTitle}
                      </p>
                      <p className="text-[20px] font-semibold text-ink break-all">
                        {selectedFileName}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                      <Button
                        variant="primary"
                        size="lg"
                        onClick={() =>
                          void runAnalysisPipeline(
                            selectedImageUrl,
                            selectedFileName,
                            selectedSample
                          )
                        }
                      >
                        <Eye className="w-4 h-4" />
                        <span>{t.tryIt.upload.startAnalysis}</span>
                      </Button>
                      <Button
                        variant="secondary"
                        size="lg"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        {t.tryIt.upload.changeFile}
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                /* Empty / Hover / Error Dropzone Content */
                <div className="max-w-[520px] mx-auto text-center space-y-5 py-4">
                  <div
                    className={`w-16 h-16 mx-auto rounded-[16px] flex items-center justify-center ${
                      dropState === 'error'
                        ? 'bg-amber-100 text-amber-700 border border-amber-500 dark:bg-amber-500/20 dark:text-amber-300'
                        : 'bg-surface text-brand border border-soft shadow-xs'
                    }`}
                  >
                    {dropState === 'error' ? (
                      <AlertTriangle className="w-7 h-7" />
                    ) : (
                      <Upload className="w-7 h-7" />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-[20px] sm:text-[22px] leading-[30px] font-semibold text-ink">
                      {dropState === 'hover'
                        ? t.tryIt.upload.dropHoverTitle
                        : t.tryIt.upload.dropIdleTitle}
                    </h2>
                    <p className="text-[15px] leading-[24px] text-body">
                      {t.tryIt.upload.dropSub}
                    </p>
                  </div>

                  {dropState === 'error' && errorMsg && (
                    <div
                      role="alert"
                      className="rounded-[12px] bg-amber-50 border border-amber-500 px-4 py-3 text-[14px] font-medium text-amber-900 dark:bg-amber-500/10 dark:text-amber-200"
                    >
                      {errorMsg}
                    </div>
                  )}

                  <div className="pt-1">
                    <Button
                      variant="primary"
                      size="lg"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <FileImage className="w-4 h-4" />
                      <span>{t.tryIt.upload.browseButton}</span>
                    </Button>
                  </div>

                  <p className="text-[13px] leading-[20px] text-body">
                    {t.tryIt.upload.formatsNote}
                  </p>
                </div>
              )}
            </div>

            {/* Sample Fundus Images Row (3 Thumbnails) */}
            <section className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-[20px] leading-[28px] font-semibold text-ink">
                  {t.tryIt.upload.samplesTitle}
                </h2>
                <p className="text-[14px] leading-[22px] text-body">
                  {t.tryIt.upload.samplesSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {SAMPLE_CASES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className="group text-left rounded-[16px] bg-surface border border-soft hover:bg-gradient-to-br hover:from-pale hover:via-[#E3F8FD] hover:to-surface dark:hover:from-[#183E61] dark:hover:via-[#142F4D] dark:hover:to-surface hover:border-[#00B4D8] p-4 shadow-[0_6px_22px_rgba(3,4,94,0.04)] hover:shadow-[0_14px_32px_rgba(0,180,216,0.25),inset_0_0_24px_rgba(0,180,216,0.15)] transition-all duration-200 flex items-center gap-4 cursor-pointer hover:-translate-y-0.5"
                  >
                    <div className="w-20 h-20 rounded-[12px] overflow-hidden bg-[#03045E] shrink-0 border border-ink/10">
                      <img
                        src={sample.imageUrl}
                        alt={language === 'id' ? sample.titleId : sample.titleEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-[15px] leading-[22px] font-semibold text-ink truncate">
                        {language === 'id' ? sample.titleId : sample.titleEn}
                      </p>
                      <p className="text-[13px] leading-[19px] text-body">
                        {language === 'id' ? sample.subtitleId : sample.subtitleEn}
                      </p>
                      <p className="text-[13px] font-semibold text-brand pt-0.5">
                        {t.tryIt.upload.useSampleAction}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Privacy Note */}
            <div className="rounded-[16px] bg-surface border border-soft p-5 flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-brand shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[14px] font-semibold text-ink">
                  {t.tryIt.upload.privacyTitle}
                </p>
                <p className="text-[13px] leading-[20px] text-body">
                  {t.tryIt.upload.privacyBody}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/*                        STATE 2: ANALYZING                         */}
        {/* ================================================================= */}
        {step === 'analyzing' && (
          <div className="rounded-[20px] bg-surface border border-soft shadow-[0_12px_36px_rgba(3,4,94,0.06)] p-6 sm:p-10">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              {/* Left Scanning Preview */}
              <div className="md:col-span-5 flex justify-center">
                <div className="relative w-full max-w-[300px] aspect-square rounded-[18px] overflow-hidden bg-[#03045E] border border-soft">
                  {selectedImageUrl && !previewError ? (
                    <img
                      src={selectedImageUrl}
                      alt={selectedFileName}
                      referrerPolicy="no-referrer"
                      onError={() => setPreviewError(true)}
                      className="w-full h-full object-cover opacity-85"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Eye className="w-14 h-14 text-[#90E0EF]/70" />
                    </div>
                  )}
                  {/* Smooth cyan scanning sweep */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-transparent via-[#00B4D8]/35 to-transparent h-1/3 animate-scan-sweep pointer-events-none"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#03045E]/90 to-transparent px-4 py-3 text-center">
                    <span className="font-mono tabular-nums text-[12px] font-medium text-[#CAF0F8]">
                      {selectedFileName}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Progress Bar & 4 Pipeline Stage Labels */}
              <div className="md:col-span-7 space-y-6">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-4">
                    <h2 className="text-[22px] sm:text-[24px] leading-[32px] font-semibold text-ink">
                      {t.tryIt.analyzing.title}
                    </h2>
                    <span className="font-mono tabular-nums text-[18px] font-bold text-brand">
                      {progress}%
                    </span>
                  </div>
                  <p className="text-[14px] leading-[22px] text-body">
                    {t.tryIt.analyzing.subtitle}
                  </p>
                </div>

                {/* Cyan Progress Bar */}
                <div
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="w-full h-3 rounded-full bg-pale overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-[#00B4D8] transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                {/* 4 Sequential Stage Labels */}
                <ol className="space-y-3">
                  {analyzeStages.map((st, idx) => {
                    const done = idx < activeAnalyzeStage;
                    const active = idx === activeAnalyzeStage;
                    return (
                      <li
                        key={st.label}
                        className={`rounded-[12px] px-4 py-3 border flex items-center gap-3.5 transition-colors ${
                          active
                            ? 'bg-pale/65 border-[#00B4D8]'
                            : done
                              ? 'bg-surface border-soft'
                              : 'bg-surface/60 border-pale'
                        }`}
                      >
                        <div className="shrink-0">
                          {done ? (
                            <CheckCircle2 className="w-5 h-5 text-brand" />
                          ) : active ? (
                            <Loader2 className="w-5 h-5 text-brand animate-spin" />
                          ) : (
                            <span className="w-5 h-5 rounded-full border-2 border-soft inline-block" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p
                            className={`text-[15px] font-semibold ${
                              active || done ? 'text-ink' : 'text-body'
                            }`}
                          >
                            {st.label}
                          </p>
                          <p className="text-[13px] leading-[19px] text-body">{st.sub}</p>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================= */}
        {/*                          STATE 3: RESULT                          */}
        {/* ================================================================= */}
        {step === 'result' && result && (
          <div className="space-y-6">
            {result.warnings.length > 0 && (
              <div className="rounded-[14px] border border-amber-400 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 space-y-1">
                {result.warnings.map((w) => (
                  <p key={w} className="text-[14px] leading-[21px] text-amber-900 dark:text-amber-200">
                    {w === 'low_resolution' ? t.tryIt.result.warnLowRes : t.tryIt.result.warnNoRetina}
                  </p>
                ))}
              </div>
            )}

            {/* ======================== FOTO INPUT & LAYER INTERAKTIF ======================== */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="rounded-[20px] bg-surface border border-soft shadow-[0_10px_30px_rgba(3,4,94,0.06)] p-5 sm:p-6 space-y-5"
            >
              {/* Toolbar atas: Filter kepekaan di kiri, Tab layer di tengah, Ambil ulang foto di kanan */}
              <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3">
                {/* Kiri: Pengaturan filter kepekaan */}
                <div className="flex items-center justify-start shrink-0">
                  <button
                    type="button"
                    onClick={() => setSensitivityOpen((prev) => !prev)}
                    aria-expanded={sensitivityOpen}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] border text-[13px] sm:text-[14px] font-semibold transition-all duration-200 cursor-pointer min-h-[40px] ${
                      sensitivityOpen
                        ? 'bg-pale border-[#0077B6] text-ink ring-2 ring-[#0077B6]/25'
                        : 'bg-surface border-soft text-ink hover:bg-pale/50 hover:border-[#00B4D8]'
                    }`}
                  >
                    <SlidersHorizontal className="w-4 h-4 text-brand shrink-0" />
                    <span>
                      {t.tryIt.result.operatingTitle}:{' '}
                      <strong className="text-brand">
                        {t.tryIt.result.operatingOptions[operatingKey].label}
                      </strong>
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-body transition-transform duration-200 ${
                        sensitivityOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {/* Tengah: 5 Tab layer */}
                <div
                  role="tablist"
                  aria-label={t.tryIt.result.viewerTabs.original}
                  className="flex flex-wrap items-center justify-start xl:justify-center gap-1.5 flex-1"
                >
                  {viewerTabs.map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        type="button"
                        aria-selected={active}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-3 py-2 rounded-[10px] text-[13px] font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                          active
                            ? 'bg-[#0077B6] text-white shadow-md'
                            : 'bg-pale/60 text-ink hover:bg-soft/70'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* Kanan: Retake photo */}
                <div className="flex items-center justify-start xl:justify-end shrink-0">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[10px] border border-soft bg-surface text-ink hover:bg-pale/60 hover:border-[#00B4D8] text-[13px] sm:text-[14px] font-semibold transition-all duration-200 cursor-pointer min-h-[40px] hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <Camera className="w-4 h-4 text-brand shrink-0" />
                    <span>{t.tryIt.result.retakePhoto}</span>
                  </button>
                </div>
              </div>

              {/* Panel filter kepekaan peringatan */}
              <AnimatePresence initial={false}>
                {sensitivityOpen && (
                  <motion.div
                    key="sensitivity-filter"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <div className="rounded-[16px] bg-pale/35 border border-soft p-4 sm:p-5 space-y-3.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-0.5">
                          <h2 className="text-[14px] font-bold text-ink">
                            {t.tryIt.result.operatingTitle}
                          </h2>
                          <p className="text-[13px] leading-[20px] text-body">
                            {t.tryIt.result.operatingHelp}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setSensitivityOpen(false)}
                          aria-label={t.tryIt.result.closeImage}
                          className="w-8 h-8 rounded-[8px] inline-flex items-center justify-center text-body hover:text-ink hover:bg-surface/80 transition-colors cursor-pointer shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <div role="radiogroup" className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        {(['argmax', 'sens85', 'sens90'] as OperatingKey[]).map((key) => {
                          const op = result.operatingPoints[key];
                          const text = t.tryIt.result.operatingOptions[key];
                          const active = operatingKey === key;
                          const activeStyles: Record<OperatingKey, string> = {
                            argmax: 'bg-[#0077B6] border-[#0077B6] text-white shadow-md',
                            sens85: 'bg-amber-500 border-amber-500 text-white shadow-md',
                            sens90: 'bg-red-600 border-red-600 text-white shadow-md',
                          };
                          return (
                            <button
                              key={key}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => handleSelectSensitivity(key)}
                              className={`text-left rounded-[12px] border px-3.5 py-3 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 ${
                                active
                                  ? activeStyles[key]
                                  : 'bg-surface/85 border-soft text-ink hover:bg-surface hover:border-[#00B4D8]'
                              }`}
                            >
                              <span className="block text-[14px] font-bold">
                                {text.label}
                              </span>
                              <span
                                className={`block mt-1 text-[12px] leading-[18px] ${
                                  active ? 'text-white/90' : 'text-body'
                                }`}
                              >
                                {t.tryIt.result.operatingRecall}:{' '}
                                <strong className={active ? 'text-white' : 'text-ink'}>
                                  {Math.round(op.nested_recall_mild * 100)}%
                                </strong>
                              </span>
                              <span
                                className={`block text-[12px] leading-[18px] ${
                                  active ? 'text-white/90' : 'text-body'
                                }`}
                              >
                                {t.tryIt.result.operatingPrecision}:{' '}
                                <strong className={active ? 'text-white' : 'text-ink'}>
                                  {Math.round(op.nested_precision_mild * 100)}%
                                </strong>
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="rounded-[10px] bg-surface/80 border border-soft/70 px-3.5 py-2.5 space-y-0.5">
                        <p className="text-[13px] leading-[19px] font-medium text-ink">
                          {t.tryIt.result.operatingOptions[operatingKey].note}
                        </p>
                        <p className="text-[12px] leading-[18px] text-body">
                          {t.tryIt.result.operatingSource}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="relative aspect-square w-full max-w-[520px] mx-auto rounded-[18px] overflow-hidden bg-[#03045E] border border-[#03045E]/15">
                <img
                  src={
                    activeTab === 'original'
                      ? result.originalUrl
                      : activeTab === 'graph'
                        ? result.graphRenderUrl
                        : result.preprocessedUrl
                  }
                  alt={t.tryIt.result.viewerTabs[activeTab]}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover select-none"
                />

                {activeTab === 'gradcam' && (
                  <img
                    src={result.gradcamUrl}
                    alt={t.tryIt.result.viewerTabs.gradcam}
                    referrerPolicy="no-referrer"
                    style={{ opacity: overlayOpacity / 100 }}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-100"
                  />
                )}

                {activeTab === 'mscla' && (
                  <img
                    src={result.msclaUrl}
                    alt={t.tryIt.result.viewerTabs.mscla}
                    referrerPolicy="no-referrer"
                    style={{ opacity: overlayOpacity / 100 }}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-100"
                  />
                )}

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#03045E]/92 via-[#03045E]/65 to-transparent px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#CAF0F8]">
                  <span className="truncate max-w-[65%]">
                    {t.tryIt.result.sourceFileLabel}:{' '}
                    <strong className="text-white font-semibold">{result.sourceName}</strong>
                  </span>

                  {(activeTab === 'gradcam' || activeTab === 'mscla') && (
                    <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                      <span className="text-[11px] text-[#90E0EF]">{t.tryIt.result.legendLow}</span>
                      <span className="w-16 h-2 rounded-full bg-gradient-to-r from-[#0077B6] via-[#00B4D8] to-[#F59E0B]" />
                      <span className="text-[11px] text-white">{t.tryIt.result.legendHigh}</span>
                    </div>
                  )}
                </div>
              </div>

              {showOpacityControl && (
                <div className="max-w-[520px] mx-auto rounded-[12px] bg-pale/55 border border-soft px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3">
                  <label
                    htmlFor="overlay-opacity-slider"
                    className="text-[13px] font-semibold text-ink whitespace-nowrap"
                  >
                    {t.tryIt.result.opacityLabel}
                  </label>
                  <input
                    id="overlay-opacity-slider"
                    type="range"
                    min={0}
                    max={100}
                    value={overlayOpacity}
                    onChange={(e) => setOverlayOpacity(Number(e.target.value))}
                    className="mildsight-slider flex-1"
                  />
                  <span className="font-mono tabular-nums text-[13px] font-semibold text-brand w-10 text-right shrink-0">
                    {overlayOpacity}%
                  </span>
                </div>
              )}

              <p className="max-w-[520px] mx-auto text-[14px] leading-[22px] text-body">
                {t.tryIt.result.viewerCaptions[activeTab]}
                {activeTab === 'gradcam' && (
                  <span className="font-semibold text-brand">
                    {' '}
                    ({t.tryIt.result.camClassNote} {t.grades[result.camClass as DRGradeIndex].shortName.toLowerCase()})
                  </span>
                )}
              </p>
            </motion.section>

            {/* ============================ KESIMPULAN ============================ */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className={`rounded-[20px] border border-l-[8px] p-5 sm:p-7 shadow-[0_10px_30px_rgba(3,4,94,0.07)] ${GRADE_STYLES[summaryGrade].card} ${GRADE_STYLES[summaryGrade].accent}`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="inline-flex items-center gap-2 text-[14px] font-semibold text-ink">
                  <Stethoscope className="w-4 h-4" />
                  {t.tryIt.result.summaryTitle}
                </p>
                <span className="text-[12px] font-medium text-body">
                  {result.isSample ? t.tryIt.result.sampleTag : t.tryIt.result.uploadedTag}
                </span>
              </div>

              <h2
                className={`mt-3 text-[28px] leading-[34px] sm:text-[34px] sm:leading-[40px] font-bold tracking-tight ${GRADE_STYLES[summaryGrade].text}`}
              >
                {summaryHeadline}
              </h2>
              <p className="mt-2 text-[15px] leading-[24px] text-ink/85 max-w-[720px]">
                {t.grades[summaryGrade].description}
              </p>

              <dl className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { k: t.tryIt.result.summaryGradeLine, v: t.grades[result.predictedGrade].name },
                  {
                    k: t.tryIt.result.summaryMildLine,
                    v: result.mildFlag ? t.tryIt.result.summaryYes : t.tryIt.result.summaryNo,
                  },
                  {
                    k: t.tryIt.result.agreementLabel,
                    v: agree ? t.tryIt.result.agreementHigh : t.tryIt.result.agreementReview,
                  },
                ].map((row) => (
                  <div key={row.k} className="rounded-[12px] bg-surface/80 border border-ink/10 px-4 py-3">
                    <dt className="text-[12px] text-body">{row.k}</dt>
                    <dd className="text-[15px] font-semibold text-ink">{row.v}</dd>
                  </div>
                ))}
              </dl>
            </motion.section>

            {/* ===================== DUA PENILAIAN: TINGKAT DAN TAHAP RINGAN ===================== */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {/* ---- Tingkat keparahan ---- */}
              <motion.section
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08 }}
                className="rounded-[20px] bg-surface border border-soft border-l-[6px] border-l-[#0077B6] shadow-[0_10px_30px_rgba(3,4,94,0.06)] p-5 sm:p-6 space-y-5 flex flex-col"
              >
                <h2 className="inline-flex items-center gap-2 text-[16px] font-bold text-ink">
                  <ListChecks className="w-5 h-5 text-brand" />
                  {t.tryIt.result.severityTitle}
                </h2>

                <div
                  className={`rounded-[16px] px-5 py-5 text-center ${GRADE_STYLES[result.predictedGrade].solid}`}
                >
                  <p className="text-[13px] opacity-90">{t.tryIt.result.predictedGradeLabel}</p>
                  <p className="text-[28px] leading-[34px] font-bold mt-0.5">
                    {t.grades[result.predictedGrade].name}
                  </p>
                  <p className="text-[13px] opacity-90 mt-1">
                    {t.tryIt.result.confidenceLabel}:{' '}
                    <strong className="font-mono tabular-nums">
                      {Math.round(result.probabilities[result.predictedGrade] * 100)}%
                    </strong>
                  </p>
                </div>

                <div className="space-y-3.5">
                  {sortedGrades.map((gIdx) => (
                    <ConfidenceBar
                      key={gIdx}
                      grade={gIdx}
                      label={t.grades[gIdx].name}
                      value={result.probabilities[gIdx]}
                      isPrimary={gIdx === result.predictedGrade}
                    />
                  ))}
                </div>
              </motion.section>

              {/* ---- Peringatan tahap ringan ---- */}
              <motion.section
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.16 }}
                className="rounded-[20px] bg-surface border border-soft border-l-[6px] border-l-[#00B4D8] shadow-[0_10px_30px_rgba(3,4,94,0.06)] p-5 sm:p-6 space-y-5 flex flex-col"
              >
                <h2 className="inline-flex items-center gap-2 text-[16px] font-bold text-ink">
                  <ShieldCheck className="w-5 h-5 text-brand" />
                  {t.tryIt.result.binaryCardTitle}
                </h2>

                <div
                  className={`rounded-[16px] px-5 py-5 text-center ${
                    result.mildFlag ? GRADE_STYLES[1].solid : GRADE_STYLES[0].solid
                  }`}
                >
                  <p className="text-[13px] opacity-90">{t.tryIt.result.binaryResultLabel}</p>
                  <p className="text-[28px] leading-[34px] font-bold mt-0.5">
                    {result.mildFlag
                      ? t.tryIt.result.binaryMildLabel
                      : t.tryIt.result.binaryNotMildLabel}
                  </p>
                </div>

                <div className="space-y-3.5">
                  <ConfidenceBar
                    grade={1}
                    label={t.tryIt.result.binaryMildLabel}
                    value={result.mildProbability}
                    isPrimary={result.mildFlag}
                  />
                  <ConfidenceBar
                    grade={0}
                    label={t.tryIt.result.binaryNotMildLabel}
                    value={1 - result.mildProbability}
                    isPrimary={!result.mildFlag}
                  />
                </div>

                <p className="text-[14px] leading-[22px] text-body">
                  {result.mildFlag
                    ? t.tryIt.result.binaryMildExplain
                    : t.tryIt.result.binaryNonMildExplain}
                </p>
              </motion.section>
            </div>

            {/* ============================== ANALISIS GAMBAR ============================== */}
            <section className="rounded-[20px] bg-surface border border-soft shadow-[0_10px_30px_rgba(3,4,94,0.06)] p-5 sm:p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="inline-flex items-center gap-2 text-[18px] font-bold text-ink">
                  <ImageIcon className="w-5 h-5 text-brand" />
                  {t.tryIt.result.imageSectionTitle}
                </h2>
                <p className="text-[14px] leading-[22px] text-body max-w-[760px]">
                  {t.tryIt.result.imageSectionSubtitle}
                </p>
                <p className="text-[12px] text-brand font-medium">{t.tryIt.result.enlargeHint}</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
                {imageCards.map((card, idx) => (
                  <motion.div
                    key={card.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.05 * idx }}
                    whileHover={{ y: -4 }}
                    className={`rounded-[16px] bg-surface border border-soft hover:bg-gradient-to-br hover:from-pale hover:via-[#E3F8FD] hover:to-surface dark:hover:from-[#183E61] dark:hover:via-[#142F4D] dark:hover:to-surface hover:border-[#00B4D8] hover:shadow-[0_16px_36px_rgba(0,180,216,0.26),inset_0_0_26px_rgba(0,180,216,0.15)] transition-all duration-200 overflow-hidden flex flex-col ${card.span}`}
                  >
                    <div className="px-4 pt-3.5 pb-2.5 flex items-center justify-between gap-2">
                      <p className="inline-flex items-center gap-2 text-[14px] font-semibold text-ink">
                        <card.Icon className="w-4 h-4 text-brand" />
                        {card.title}
                      </p>
                      <Maximize2 className="w-3.5 h-3.5 text-body" aria-hidden="true" />
                    </div>
                    <button
                      type="button"
                      onClick={() => setZoomImage({ src: card.src, title: card.title })}
                      aria-label={`${card.title}. ${t.tryIt.result.enlargeHint}`}
                      className="px-3 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00B4D8] rounded-[12px]"
                    >
                      <span className="block aspect-square w-full rounded-[12px] overflow-hidden bg-[#03045E]">
                        <img
                          src={card.src}
                          alt={card.title}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover select-none transition-transform duration-500 hover:scale-105"
                        />
                      </span>
                    </button>
                    <p className="m-3 rounded-[10px] bg-pale/50 border-l-[3px] border-[#00B4D8] px-3 py-2 text-[12.5px] leading-[19px] text-body flex-1">
                      {card.caption}
                    </p>
                  </motion.div>
                ))}
              </div>

              <div className="flex items-center gap-2 text-[12px] text-body" aria-hidden="true">
                <span>{t.tryIt.result.legendLow}</span>
                <span className="w-24 h-2 rounded-full bg-gradient-to-r from-[#0077B6] via-[#00B4D8] to-[#F59E0B]" />
                <span>{t.tryIt.result.legendHigh}</span>
              </div>
            </section>

            {/* ============================ WAKTU PEMROSESAN ============================ */}
            <motion.section
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="rounded-[20px] bg-surface border border-soft shadow-[0_10px_30px_rgba(3,4,94,0.06)] p-5 sm:p-6 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="inline-flex items-center gap-2 text-[17px] font-bold text-ink">
                  <Clock className="w-5 h-5 text-brand" />
                  {t.tryIt.result.perfTitle}
                </h2>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 items-stretch">
                {[
                  { label: t.tryIt.result.perfPreprocessing, ms: result.timings.preprocessingMs },
                  { label: t.tryIt.result.perfFeatures, ms: result.timings.cnnFeaturesMs },
                  { label: t.tryIt.result.perfGraphBuild, ms: result.timings.graphBuildingMs },
                  { label: t.tryIt.result.perfGnnForward, ms: result.timings.gnnForwardMs },
                  { label: t.tryIt.result.perfGradcam, ms: result.timings.gradcamMs },
                  { label: t.tryIt.result.perfVisualization, ms: result.timings.visualizationMs },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-[14px] bg-pale/35 border border-soft/80 px-3.5 py-3 flex flex-col justify-between gap-1 transition-all duration-200 hover:-translate-y-0.5 hover:bg-gradient-to-br hover:from-pale hover:via-[#DDF6FC] hover:to-surface dark:hover:from-[#183E61] dark:hover:via-[#142F4D] dark:hover:to-surface hover:border-[#00B4D8] hover:shadow-[0_10px_24px_rgba(0,180,216,0.24),inset_0_0_20px_rgba(0,180,216,0.16)]"
                  >
                    <p className="text-[11.5px] leading-[16px] font-medium text-body truncate" title={metric.label}>
                      {metric.label}
                    </p>
                    <p className="font-mono tabular-nums text-[15px] xl:text-[16px] leading-[22px] font-bold text-ink whitespace-nowrap">
                      {metric.ms.toFixed(2)} ms
                    </p>
                  </div>
                ))}

                <div className="col-span-2 sm:col-span-2 lg:col-span-1 rounded-[14px] bg-[#03045E] dark:bg-[#0077B6] text-white px-3.5 py-3 flex flex-col justify-between gap-1 shadow-[0_8px_22px_rgba(3,4,94,0.18)]">
                  <p className="text-[11.5px] leading-[16px] font-medium text-[#CAF0F8] truncate">
                    {t.tryIt.result.perfTotal}
                  </p>
                  <p className="font-mono tabular-nums text-[15px] xl:text-[16px] leading-[22px] font-bold whitespace-nowrap">
                    {result.timings.totalMs.toFixed(2)} ms
                  </p>
                </div>
              </div>
            </motion.section>

            {/* ============================== LANGKAH LANJUTAN ============================== */}
            <section
              className={`rounded-[20px] border p-5 sm:p-6 space-y-4 ${
                GRADE_STYLES[result.predictedGrade].card
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-[16px] font-bold text-ink">{t.tryIt.result.recommendationTitle}</h2>
                <span
                  className={`inline-flex items-center gap-1.5 text-[13px] font-bold ${
                    GRADE_STYLES[result.predictedGrade].text
                  }`}
                >
                  <span className={`w-2.5 h-2.5 rounded-full ${GRADE_STYLES[result.predictedGrade].dot}`} />
                  {t.grades[result.predictedGrade].urgency}
                </span>
              </div>
              <p className="text-[15px] leading-[24px] text-ink/90">
                {t.grades[result.predictedGrade].recommendation}
              </p>
            </section>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                variant="primary"
                size="lg"
                className="sm:flex-1"
                disabled={downloadingPdf}
                onClick={() => void handleDownloadPdf()}
              >
                <Download className="w-4 h-4" />
                <span>{downloadingPdf ? t.tryIt.result.downloadingPdf : t.tryIt.result.downloadPdf}</span>
              </Button>
              <Button variant="secondary" size="lg" className="sm:flex-1" onClick={handleReset}>
                <RefreshCw className="w-4 h-4" />
                <span>{t.tryIt.result.analyzeAnother}</span>
              </Button>
            </div>

            {/* Gambar diperbesar */}
            <AnimatePresence>
              {zoomImage && (
                <motion.div
                  key="zoom"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setZoomImage(null)}
                  role="dialog"
                  aria-modal="true"
                  aria-label={zoomImage.title}
                  className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
                >
                  <motion.div
                    initial={{ scale: 0.92 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0.92 }}
                    onClick={(e) => e.stopPropagation()}
                    className="relative max-w-[min(92vw,820px)] w-full"
                  >
                    <img
                      src={zoomImage.src}
                      alt={zoomImage.title}
                      className="w-full max-h-[82vh] object-contain rounded-[16px] bg-[#03045E]"
                    />
                    <p className="mt-3 text-center text-[15px] font-semibold text-white">{zoomImage.title}</p>
                    <button
                      type="button"
                      onClick={() => setZoomImage(null)}
                      aria-label={t.tryIt.result.closeImage}
                      className="absolute -top-3 -right-3 w-10 h-10 rounded-full bg-white text-[#03045E] shadow-lg flex items-center justify-center cursor-pointer hover:scale-110 transition-transform"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>
    </main>
  );
}
