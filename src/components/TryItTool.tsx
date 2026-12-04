import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  Eye,
  FileImage,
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
  type GraphNode,
  type OperatingKey,
  type ScreeningAnalysisResult,
} from '../utils/fundusProcessor';
import { downloadScreeningPdfReport } from '../utils/pdfReport';
import { Button, ClassBadge, ConfidenceBar, DisclaimerBanner } from './ui/Primitives';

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

  const [activeTab, setActiveTab] = useState<ViewerTab>('gradcam');
  const [overlayOpacity, setOverlayOpacity] = useState<number>(75);
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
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
      setHoveredNode(null);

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
        setOperatingKey(computed.defaultOperatingPoint);
        setActiveTab('gradcam');
        setOverlayOpacity(75);
        setStep('result');
      } catch (err) {
        timers.forEach((id) => window.clearTimeout(id));
        setStep('upload');
        setDropState('error');
        if (err instanceof AnalysisApiError) {
          setErrorMsg(
            err.kind === 'unreachable'
              ? t.tryIt.upload.errorApiDown
              : `${t.tryIt.upload.errorApi}${err.message ? ` (${err.message.slice(0, 160)})` : ''}`
          );
        } else {
          setErrorMsg(t.tryIt.upload.errorInvalidType);
        }
      }
    },
    [t.tryIt.upload.errorInvalidType, t.tryIt.upload.errorApi, t.tryIt.upload.errorApiDown]
  );

  const validateAndLoadFile = useCallback(
    (file: File, autoAnalyze = false) => {
      const isValidType = file.type === 'image/jpeg' || file.type === 'image/png';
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
    setResult(null);
    setHoveredNode(null);
    setProgress(0);
    setActiveAnalyzeStage(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleDownloadPdf = async () => {
    if (!result || downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      await downloadScreeningPdfReport(result, t, language);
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

  const showOpacityControl =
    activeTab === 'gradcam' || activeTab === 'mscla' || activeTab === 'graph';

  return (
    <main className="min-h-[calc(100vh-72px)] bg-gradient-to-b from-[#CAF0F8]/35 via-white to-white py-8 sm:py-12">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-7">
        {/* Top Back Link & Workspace Title */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0077B6] hover:text-[#03045E] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.tryIt.backToHome}</span>
            </button>
            <h1 className="text-[28px] leading-[36px] sm:text-[36px] sm:leading-[44px] font-bold tracking-tight text-[#03045E]">
              {t.tryIt.pageTitle}
            </h1>
            <p className="text-[15px] leading-[24px] text-[#4A5568] max-w-[660px]">
              {t.tryIt.pageSubtitle}
            </p>
          </div>

          {/* Step Indicator: Upload -> Analyzing -> Result */}
          <nav
            aria-label="Screening progress"
            className="flex items-center gap-2 sm:gap-3 bg-white border border-[#90E0EF] rounded-[14px] px-4 py-2.5 self-start sm:self-auto shrink-0"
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
                          ? 'bg-[#00B4D8] text-[#03045E]'
                          : isCurrent
                            ? 'bg-[#0077B6] text-white'
                            : 'bg-[#CAF0F8] text-[#4A5568]'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5" /> : s.num}
                    </span>
                    <span
                      className={`text-[13px] sm:text-[14px] font-semibold ${
                        isCurrent
                          ? 'text-[#03045E]'
                          : isCompleted
                            ? 'text-[#0077B6]'
                            : 'text-[#4A5568]'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {idx < stepItems.length - 1 && (
                    <span
                      aria-hidden="true"
                      className={`w-4 sm:w-7 h-[2px] rounded-full ${
                        idx < currentStepIdx ? 'bg-[#00B4D8]' : 'bg-[#CAF0F8]'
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
          <div className="space-y-8">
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
                  ? 'bg-[#FEF3C7]/60 border-[#D97706]'
                  : dropState === 'hover'
                    ? 'bg-[#90E0EF]/45 border-[#0077B6]'
                    : dropState === 'filled'
                      ? 'bg-white border-[#0077B6] border-solid shadow-[0_10px_30px_rgba(3,4,94,0.06)]'
                      : 'bg-[#CAF0F8]/70 border-[#00B4D8]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={(e) => {
                  const picked = e.target.files?.[0];
                  if (picked) validateAndLoadFile(picked, false);
                }}
              />

              {dropState === 'filled' && selectedImageUrl ? (
                /* Filled state preview before starting analysis */
                <div className="flex flex-col md:flex-row items-center gap-6 sm:gap-8">
                  <div className="w-48 h-48 sm:w-56 sm:h-56 rounded-[16px] overflow-hidden bg-[#03045E] border border-[#90E0EF] shrink-0">
                    <img
                      src={selectedImageUrl}
                      alt={selectedFileName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 space-y-4 text-center md:text-left">
                    <div className="space-y-1">
                      <p className="text-[13px] font-semibold text-[#0077B6]">
                        {t.tryIt.upload.readyTitle}
                      </p>
                      <p className="text-[20px] font-semibold text-[#03045E] break-all">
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
                        ? 'bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]'
                        : 'bg-white text-[#0077B6] border border-[#90E0EF] shadow-xs'
                    }`}
                  >
                    {dropState === 'error' ? (
                      <AlertTriangle className="w-7 h-7" />
                    ) : (
                      <Upload className="w-7 h-7" />
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <h2 className="text-[20px] sm:text-[22px] leading-[30px] font-semibold text-[#03045E]">
                      {dropState === 'hover'
                        ? t.tryIt.upload.dropHoverTitle
                        : t.tryIt.upload.dropIdleTitle}
                    </h2>
                    <p className="text-[15px] leading-[24px] text-[#4A5568]">
                      {t.tryIt.upload.dropSub}
                    </p>
                  </div>

                  {dropState === 'error' && errorMsg && (
                    <div
                      role="alert"
                      className="rounded-[12px] bg-[#FEF3C7] border border-[#F59E0B] px-4 py-3 text-[14px] font-medium text-[#92400E]"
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

                  <p className="text-[13px] leading-[20px] text-[#4A5568]">
                    {t.tryIt.upload.formatsNote}
                  </p>
                </div>
              )}
            </div>

            {/* Sample Fundus Images Row (3 Thumbnails) */}
            <section className="space-y-4">
              <div className="space-y-1">
                <h2 className="text-[20px] leading-[28px] font-semibold text-[#03045E]">
                  {t.tryIt.upload.samplesTitle}
                </h2>
                <p className="text-[14px] leading-[22px] text-[#4A5568]">
                  {t.tryIt.upload.samplesSubtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {SAMPLE_CASES.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    onClick={() => handleSelectSample(sample)}
                    className="group text-left rounded-[16px] bg-white border border-[#90E0EF] hover:border-[#0077B6] p-4 shadow-[0_6px_22px_rgba(3,4,94,0.04)] hover:shadow-[0_12px_28px_rgba(0,119,182,0.12)] transition-all duration-150 flex items-center gap-4 cursor-pointer"
                  >
                    <div className="w-20 h-20 rounded-[12px] overflow-hidden bg-[#03045E] shrink-0 border border-[#03045E]/10">
                      <img
                        src={sample.imageUrl}
                        alt={language === 'id' ? sample.titleId : sample.titleEn}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-[15px] leading-[22px] font-semibold text-[#03045E] truncate">
                        {language === 'id' ? sample.titleId : sample.titleEn}
                      </p>
                      <p className="text-[13px] leading-[19px] text-[#4A5568]">
                        {language === 'id' ? sample.subtitleId : sample.subtitleEn}
                      </p>
                      <p className="text-[13px] font-semibold text-[#0077B6] pt-0.5">
                        {t.tryIt.upload.useSampleAction} →
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </section>

            {/* Privacy Note */}
            <div className="rounded-[16px] bg-white border border-[#90E0EF] p-5 flex items-start gap-3.5">
              <ShieldCheck className="w-5 h-5 text-[#0077B6] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-[14px] font-semibold text-[#03045E]">
                  {t.tryIt.upload.privacyTitle}
                </p>
                <p className="text-[13px] leading-[20px] text-[#4A5568]">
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
          <div className="rounded-[20px] bg-white border border-[#90E0EF] shadow-[0_12px_36px_rgba(3,4,94,0.06)] p-6 sm:p-10">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              {/* Left Scanning Preview */}
              <div className="md:col-span-5 flex justify-center">
                <div className="relative w-full max-w-[300px] aspect-square rounded-[18px] overflow-hidden bg-[#03045E] border border-[#90E0EF]">
                  {selectedImageUrl && (
                    <img
                      src={selectedImageUrl}
                      alt={selectedFileName}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover opacity-85"
                    />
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
                    <h2 className="text-[22px] sm:text-[24px] leading-[32px] font-semibold text-[#03045E]">
                      {t.tryIt.analyzing.title}
                    </h2>
                    <span className="font-mono tabular-nums text-[18px] font-bold text-[#0077B6]">
                      {progress}%
                    </span>
                  </div>
                  <p className="text-[14px] leading-[22px] text-[#4A5568]">
                    {t.tryIt.analyzing.subtitle}
                  </p>
                </div>

                {/* Cyan Progress Bar */}
                <div
                  role="progressbar"
                  aria-valuenow={progress}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  className="w-full h-3 rounded-full bg-[#CAF0F8] overflow-hidden"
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
                            ? 'bg-[#CAF0F8]/65 border-[#00B4D8]'
                            : done
                              ? 'bg-white border-[#90E0EF]'
                              : 'bg-white/60 border-[#CAF0F8]'
                        }`}
                      >
                        <div className="shrink-0">
                          {done ? (
                            <CheckCircle2 className="w-5 h-5 text-[#0077B6]" />
                          ) : active ? (
                            <Loader2 className="w-5 h-5 text-[#0077B6] animate-spin" />
                          ) : (
                            <span className="w-5 h-5 rounded-full border-2 border-[#90E0EF] inline-block" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p
                            className={`text-[15px] font-semibold ${
                              active || done ? 'text-[#03045E]' : 'text-[#4A5568]'
                            }`}
                          >
                            {st.label}
                          </p>
                          <p className="text-[13px] leading-[19px] text-[#4A5568]">{st.sub}</p>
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
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* LEFT COLUMN: Interactive Fundus Viewer with 5 Tabs + Opacity Slider */}
            <div className="lg:col-span-7 rounded-[20px] bg-white border border-[#90E0EF] shadow-[0_10px_32px_rgba(3,4,94,0.05)] p-4 sm:p-6 space-y-5">
              {/* 5 Visualization Tabs */}
              <div
                role="tablist"
                aria-label="Retinal visualization layers"
                className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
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
                      className={`px-3.5 py-2 rounded-[10px] text-[13px] sm:text-[14px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] ${
                        active
                          ? 'bg-[#0077B6] text-white shadow-xs'
                          : 'bg-[#CAF0F8]/60 text-[#03045E] hover:bg-[#90E0EF]/70'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Square Darkroom Image Viewport */}
              <div className="relative aspect-square w-full rounded-[16px] overflow-hidden bg-[#03045E] border border-[#03045E]/15">
                {/* Base Layer: Original or Preprocessed */}
                <img
                  src={
                    activeTab === 'original' ? result.originalUrl : result.preprocessedUrl
                  }
                  alt={t.tryIt.result.viewerTabs[activeTab]}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover select-none"
                />

                {/* Grad-CAM Heatmap Overlay */}
                {activeTab === 'gradcam' && (
                  <img
                    src={result.gradcamUrl}
                    alt="Grad-CAM activation heatmap"
                    referrerPolicy="no-referrer"
                    style={{ opacity: overlayOpacity / 100 }}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-100"
                  />
                )}

                {/* MS-CLA Attention Overlay */}
                {activeTab === 'mscla' && (
                  <img
                    src={result.msclaUrl}
                    alt="MS-CLA multi-scale attention overlay"
                    referrerPolicy="no-referrer"
                    style={{ opacity: overlayOpacity / 100 }}
                    className="absolute inset-0 w-full h-full object-cover pointer-events-none transition-opacity duration-100"
                  />
                )}

                {/* Interactive GCN Graph Structure SVG Overlay */}
                {activeTab === 'graph' && (
                  <svg
                    viewBox="0 0 100 100"
                    style={{ opacity: Math.max(0.15, overlayOpacity / 100) }}
                    className="absolute inset-0 w-full h-full"
                    aria-label="Graph Convolutional Network lesion topology"
                  >
                    {/* Dark subtle wash to boost graph visibility */}
                    <rect width="100" height="100" fill="rgba(3,4,94,0.28)" />

                    {/* Edges */}
                    {result.graphEdges.map((edge) => {
                      const fromNode = result.graphNodes.find((n) => n.id === edge.from);
                      const toNode = result.graphNodes.find((n) => n.id === edge.to);
                      if (!fromNode || !toNode) return null;
                      return (
                        <line
                          key={`${edge.from}-${edge.to}`}
                          x1={fromNode.x}
                          y1={fromNode.y}
                          x2={toNode.x}
                          y2={toNode.y}
                          stroke="#90E0EF"
                          strokeWidth={0.45 + edge.strength * 0.65}
                          strokeOpacity={0.45 + edge.strength * 0.45}
                        />
                      );
                    })}

                    {/* Interactive Nodes */}
                    {result.graphNodes.map((node) => {
                      const isWarningNode =
                        node.kind === 'hemorrhage' || node.kind === 'exudate';
                      const isActive = hoveredNode?.id === node.id;
                      const fill = isWarningNode
                        ? '#F59E0B'
                        : node.kind === 'microaneurysm'
                          ? '#00B4D8'
                          : '#CAF0F8';
                      return (
                        <g
                          key={node.id}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredNode(node)}
                          onMouseLeave={() => setHoveredNode(null)}
                          onClick={() =>
                            setHoveredNode((prev) => (prev?.id === node.id ? null : node))
                          }
                        >
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={isActive ? 4.4 : 3.2}
                            fill={fill}
                            fillOpacity="0.28"
                          />
                          <circle
                            cx={node.x}
                            cy={node.y}
                            r={isActive ? 2.2 : 1.7}
                            fill={fill}
                            stroke="#FFFFFF"
                            strokeWidth="0.6"
                          />
                        </g>
                      );
                    })}
                  </svg>
                )}

                {/* Bottom Overlay Legend / Active Node Readout */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#03045E]/92 via-[#03045E]/65 to-transparent px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#CAF0F8]">
                  {activeTab === 'graph' ? (
                    hoveredNode ? (
                      <span className="font-semibold text-white">
                        {language === 'id' ? hoveredNode.labelId : hoveredNode.labelEn} ·{' '}
                        <span className="font-mono tabular-nums text-[#90E0EF]">
                          w={hoveredNode.weight.toFixed(2)}
                        </span>
                      </span>
                    ) : (
                      <span>{t.tryIt.result.graphHoverHint}</span>
                    )
                  ) : (
                    <span>
                      {t.tryIt.result.sourceFileLabel}:{' '}
                      <strong className="text-white font-semibold">{result.sourceName}</strong>
                    </span>
                  )}

                  {(activeTab === 'gradcam' || activeTab === 'mscla') && (
                    <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
                      <span className="font-mono text-[11px] text-[#90E0EF]">Low</span>
                      <span className="w-16 h-2 rounded-full bg-gradient-to-r from-[#0077B6] via-[#00B4D8] to-[#F59E0B]" />
                      <span className="font-mono text-[11px] text-white">High</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Opacity Slider Control (active for overlay views) */}
              {showOpacityControl && (
                <div className="rounded-[12px] bg-[#CAF0F8]/55 border border-[#90E0EF] px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3">
                  <label
                    htmlFor="overlay-opacity-slider"
                    className="text-[13px] font-semibold text-[#03045E] whitespace-nowrap"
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
                  <span className="font-mono tabular-nums text-[13px] font-semibold text-[#0077B6] w-10 text-right shrink-0">
                    {overlayOpacity}%
                  </span>
                </div>
              )}

              {/* Graph Legend when Graph tab active */}
              {activeTab === 'graph' && (
                <div className="flex flex-wrap items-center gap-4 text-[12px] text-[#4A5568]">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#00B4D8] border border-[#03045E]/30" />
                    {t.tryIt.result.graphLegendNodes} ({result.graphNodes.length})
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-4 h-0.5 bg-[#0077B6]" />
                    {t.tryIt.result.graphLegendEdges} ({result.graphEdges.length})
                  </span>
                </div>
              )}

              {/* Plain-Language Caption for Active Tab */}
              <p className="text-[14px] leading-[22px] text-[#4A5568]">
                {t.tryIt.result.viewerCaptions[activeTab]}
                {activeTab === 'gradcam' && (
                  <span className="font-mono text-[12px] text-[#0077B6]">
                    {' '}
                    ({t.tryIt.result.camClassNote}: {t.grades[result.camClass as DRGradeIndex].shortName})
                  </span>
                )}
              </p>
            </div>

            {/* RIGHT COLUMN: Clinical Result Card, 5 Confidence Bars, Mild vs Non-Mild Card, Guidance, PDF */}
            <div className="lg:col-span-5 space-y-5">
              {/* Primary Grade & 5-Class Distribution Card */}
              <div className="rounded-[20px] bg-white border border-[#90E0EF] shadow-[0_10px_32px_rgba(3,4,94,0.05)] p-6 space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[13px] font-semibold text-[#0077B6]">
                    <span>{t.tryIt.result.predictedGradeLabel}</span>
                    <span className="text-[#4A5568] font-medium">
                      {result.isSample ? t.tryIt.result.sampleTag : t.tryIt.result.uploadedTag}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <ClassBadge
                      grade={result.predictedGrade}
                      label={t.grades[result.predictedGrade].name}
                      size="lg"
                    />
                    <div className="text-right">
                      <p className="font-mono tabular-nums text-[28px] leading-[32px] font-bold text-[#03045E]">
                        {Math.round(result.probabilities[result.predictedGrade] * 100)}%
                      </p>
                      <p className="text-[12px] text-[#4A5568]">
                        {t.tryIt.result.confidenceLabel}
                      </p>
                    </div>
                  </div>

                  <p className="text-[14px] leading-[22px] text-[#4A5568]">
                    {t.grades[result.predictedGrade].description}
                  </p>
                </div>

                {/* 5 Horizontal Confidence Bars */}
                <div className="pt-5 border-t border-[#CAF0F8] space-y-3.5">
                  <h2 className="text-[15px] font-semibold text-[#03045E]">
                    {t.tryIt.result.classBreakdownTitle}
                  </h2>
                  <div className="space-y-3">
                    {([0, 1, 2, 3, 4] as DRGradeIndex[]).map((gIdx) => (
                      <ConfidenceBar
                        key={gIdx}
                        grade={gIdx}
                        label={t.grades[gIdx].name}
                        value={result.probabilities[gIdx]}
                        isPrimary={gIdx === result.predictedGrade}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Separate "Mild vs Non-Mild" Binary Indicator Card */}
              <div
                className={`rounded-[16px] border p-5 space-y-3 ${
                  result.mildFlag
                    ? 'bg-[#CAF0F8]/80 border-[#00B4D8]'
                    : 'bg-white border-[#90E0EF]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <h2 className="text-[14px] font-semibold text-[#0077B6]">
                    {t.tryIt.result.binaryCardTitle}
                  </h2>
                  <span className="font-mono tabular-nums text-[14px] font-bold text-[#03045E]">
                    {Math.round(result.mildProbability * 100)}%
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span
                    className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 ${
                      result.mildFlag
                        ? 'bg-[#0077B6] text-white'
                        : 'bg-[#CAF0F8] text-[#03045E]'
                    }`}
                  >
                    <Eye className="w-4 h-4" />
                  </span>
                  <p className="text-[17px] leading-[24px] font-bold text-[#03045E]">
                    {result.mildFlag
                      ? t.tryIt.result.binaryMildDetected
                      : t.tryIt.result.binaryNonMild}
                  </p>
                </div>

                <div className="w-full h-2 rounded-full bg-white overflow-hidden border border-[#90E0EF]/60">
                  <div
                    className="h-full rounded-full bg-[#0077B6] transition-all duration-300"
                    style={{ width: `${Math.round(result.mildProbability * 100)}%` }}
                  />
                </div>

                <p className="text-[13px] leading-[20px] text-[#4A5568]">
                  {result.mildFlag
                    ? t.tryIt.result.binaryMildExplain
                    : t.tryIt.result.binaryNonMildExplain}
                </p>
              </div>

              {/* Titik operasi: angka dari estimasi OOF, ditampilkan terbuka */}
              <div className="rounded-[16px] bg-white border border-[#90E0EF] p-5 space-y-3">
                <h2 className="text-[14px] font-semibold text-[#0077B6]">
                  {t.tryIt.result.operatingTitle}
                </h2>
                <p className="text-[13px] leading-[20px] text-[#4A5568]">
                  {t.tryIt.result.operatingHelp}
                </p>
                <div role="radiogroup" className="grid grid-cols-1 gap-2">
                  {(['argmax', 'sens85', 'sens90'] as OperatingKey[]).map((key) => {
                    const op = result.operatingPoints[key];
                    const active = operatingKey === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setOperatingKey(key)}
                        className={`text-left rounded-[12px] border px-3.5 py-2.5 cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#CAF0F8]/70 border-[#0077B6]'
                            : 'bg-white border-[#90E0EF] hover:bg-[#CAF0F8]/35'
                        }`}
                      >
                        <span className="flex flex-col gap-0.5">
                          <span className="text-[14px] font-semibold text-[#03045E]">
                            {language === 'id' ? op.label_id : op.label_en}
                          </span>
                          <span className="font-mono tabular-nums text-[12px] text-[#4A5568]">
                            {t.tryIt.result.operatingRecall} {op.nested_recall_mild.toFixed(2)} ·{' '}
                            {t.tryIt.result.operatingPrecision} {op.nested_precision_mild.toFixed(2)}
                          </span>
                        </span>
                        {active && (
                          <span className="block mt-1 text-[12.5px] leading-[19px] text-[#4A5568]">
                            {language === 'id' ? op.note_id : op.note_en}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[12px] leading-[18px] text-[#4A5568]">
                  {t.tryIt.result.mildScoreValue}:{' '}
                  <span className="font-mono tabular-nums font-semibold text-[#03045E]">
                    {result.mildProbability.toFixed(3)}
                  </span>{' '}
                  · {t.tryIt.result.operatingSource}
                </p>
              </div>

              {result.warnings.length > 0 && (
                <div className="rounded-[12px] border border-[#F59E0B] bg-[#FEF3C7]/60 px-4 py-3 space-y-1">
                  {result.warnings.map((w) => (
                    <p key={w} className="text-[13px] leading-[20px] text-[#92400E]">
                      {w === 'low_resolution' ? t.tryIt.result.warnLowRes : t.tryIt.result.warnNoRetina}
                    </p>
                  ))}
                </div>
              )}

              <div className="rounded-[12px] border border-[#90E0EF] bg-[#CAF0F8]/30 px-4 py-3 space-y-1">
                <h3 className="text-[13px] font-semibold text-[#03045E]">
                  {t.tryIt.result.limitationsTitle}
                </h3>
                <p className="text-[12.5px] leading-[19px] text-[#4A5568]">
                  {t.tryIt.result.limitationsBody}
                </p>
                <p className="text-[11.5px] leading-[17px] text-[#6B7280]">
                  {result.modelName} · {result.latencyMs} ms
                </p>
              </div>

              {/* Clinical Recommendation & Actions Card */}
              <div className="rounded-[16px] bg-white border border-[#90E0EF] p-6 space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-[15px] font-semibold text-[#03045E]">
                      {t.tryIt.result.recommendationTitle}
                    </h2>
                    <span
                      className={`text-[12px] font-semibold ${
                        result.predictedGrade >= 3 ? 'text-[#B45309]' : 'text-[#0077B6]'
                      }`}
                    >
                      {t.grades[result.predictedGrade].urgency}
                    </span>
                  </div>
                  <p className="text-[14px] leading-[23px] text-[#4A5568]">
                    {t.grades[result.predictedGrade].recommendation}
                  </p>
                </div>

                <div className="flex flex-col gap-3 pt-1">
                  <Button
                    variant="primary"
                    size="md"
                    fullWidth
                    disabled={downloadingPdf}
                    onClick={() => void handleDownloadPdf()}
                  >
                    <Download className="w-4 h-4" />
                    <span>
                      {downloadingPdf
                        ? t.tryIt.result.downloadingPdf
                        : t.tryIt.result.downloadPdf}
                    </span>
                  </Button>
                  <Button variant="secondary" size="md" fullWidth onClick={handleReset}>
                    <RefreshCw className="w-4 h-4" />
                    <span>{t.tryIt.result.analyzeAnother}</span>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
