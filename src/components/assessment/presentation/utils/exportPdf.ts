import domtoimage from "dom-to-image-more";
import jsPDF from "jspdf";

export interface SlideExportOptions {
  slideRef: React.RefObject<HTMLDivElement | null>;
  questions: any[];
  currentSlide: number;
  step: number;
  selectedOption: string | null;
  saveWithCorrectOption: boolean;
  setCurrentSlide: (idx: number) => void;
  setStep: (step: number) => void;
  setSelectedOption: (opt: string | null) => void;
}

export async function exportSlidesAsImage(
  opts: SlideExportOptions & {
    downloadAllSlides: boolean;
    setIsSavingImage: (v: boolean) => void;
  },
) {
  const {
    slideRef,
    questions,
    currentSlide,
    step,
    selectedOption,
    saveWithCorrectOption,
    downloadAllSlides,
    setCurrentSlide,
    setStep,
    setSelectedOption,
    setIsSavingImage,
  } = opts;

  setIsSavingImage(true);

  const originalSlide = currentSlide;
  const originalStep = step;
  const originalSelected = selectedOption;

  const captureSlide = async (slideIdx: number) => {
    setCurrentSlide(slideIdx);

    if (saveWithCorrectOption) {
      const q = questions[slideIdx];
      if (q && q.correctAnswer) {
        setStep(1);
        setSelectedOption(q.correctAnswer.toLowerCase().trim());
      } else {
        setStep(0);
        setSelectedOption(null);
      }
    } else {
      setStep(0);
      setSelectedOption(null);
    }

    // Wait for React to render the new state
    await new Promise((r) => setTimeout(r, 600));

    // Patch CSSStyleSheet.prototype.cssRules so cross-origin sheets
    // silently return [] instead of throwing SecurityError.
    const cssSheetProto = CSSStyleSheet.prototype;
    const origDescriptor = Object.getOwnPropertyDescriptor(
      cssSheetProto,
      "cssRules",
    )!;
    Object.defineProperty(cssSheetProto, "cssRules", {
      configurable: true,
      get() {
        try {
          return origDescriptor.get!.call(this);
        } catch {
          return [];
        }
      },
    });

    // Suppress the Status:404 warning for data-URI SVG backgrounds
    const origConsoleError = console.error;
    console.error = (...args: any[]) => {
      const msg = String(args[0] ?? "");
      if (msg.includes("Status:404") || msg.includes("data:image/svg+xml"))
        return;
      origConsoleError.apply(console, args);
    };

    try {
      const el = slideRef.current;
      if (!el) return;
      const scale = 2;
      const dataUrl = await domtoimage.toPng(el, {
        quality: 1,
        width: el.offsetWidth * scale,
        height: el.offsetHeight * scale,
        style: {
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          width: `${el.offsetWidth}px`,
          height: `${el.offsetHeight}px`,
        },
        filter: (node: Node) => {
          return (node as Element).tagName !== "CANVAS";
        },
      });
      const qText =
        questions[slideIdx]?.questionText
          ?.replace(/[^a-zA-Z0-9\u0980-\u09FF\s]/g, "")
          .trim()
          .substring(0, 50) || `slide-${slideIdx + 1}`;
      const suffix = saveWithCorrectOption ? "with_answer" : "question";
      const link = document.createElement("a");
      link.download = `${qText}_${suffix}.png`;
      link.href = dataUrl;
      link.click();
    } catch (e) {
      origConsoleError(`Failed to save image for slide ${slideIdx + 1}:`, e);
    } finally {
      Object.defineProperty(cssSheetProto, "cssRules", origDescriptor);
      console.error = origConsoleError;
    }
  };

  try {
    if (downloadAllSlides) {
      for (let i = 0; i < questions.length; i++) {
        await captureSlide(i);
      }
    } else {
      await captureSlide(currentSlide);
    }
  } finally {
    setCurrentSlide(originalSlide);
    setStep(originalStep);
    setSelectedOption(originalSelected);
    setIsSavingImage(false);
  }
}

export async function exportSlidesAsPdf(
  opts: SlideExportOptions & {
    chapterName?: string;
    setIsGeneratingPdf: (v: boolean) => void;
  },
) {
  const {
    slideRef,
    questions,
    currentSlide,
    step,
    selectedOption,
    saveWithCorrectOption,
    chapterName,
    setCurrentSlide,
    setStep,
    setSelectedOption,
    setIsGeneratingPdf,
  } = opts;

  setIsGeneratingPdf(true);

  const originalSlide = currentSlide;
  const originalStep = step;
  const originalSelected = selectedOption;

  try {
    const pdf = new jsPDF("landscape", "mm", "a4");
    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    const cssSheetProto = CSSStyleSheet.prototype;
    const origDescriptor = Object.getOwnPropertyDescriptor(
      cssSheetProto,
      "cssRules",
    )!;
    Object.defineProperty(cssSheetProto, "cssRules", {
      configurable: true,
      get() {
        try {
          return origDescriptor.get!.call(this);
        } catch {
          return [];
        }
      },
    });

    const origConsoleError = console.error;
    console.error = (...args: any[]) => {
      const msg = String(args[0] ?? "");
      if (msg.includes("Status:404") || msg.includes("data:image/svg+xml"))
        return;
      origConsoleError.apply(console, args);
    };

    for (let i = 0; i < questions.length; i++) {
      setCurrentSlide(i);

      if (saveWithCorrectOption) {
        const q = questions[i];
        if (q && q.correctAnswer) {
          setStep(1);
          setSelectedOption(q.correctAnswer.toLowerCase().trim());
        } else {
          setStep(0);
          setSelectedOption(null);
        }
      } else {
        setStep(0);
        setSelectedOption(null);
      }

      await new Promise((r) => setTimeout(r, 600));

      const el = slideRef.current;
      if (!el) continue;

      const scale = 2;
      const dataUrl = await domtoimage.toPng(el, {
        quality: 1,
        width: el.offsetWidth * scale,
        height: el.offsetHeight * scale,
        style: {
          transform: `scale(${scale})`,
          transformOrigin: "top left",
          width: `${el.offsetWidth}px`,
          height: `${el.offsetHeight}px`,
        },
        filter: (node: Node) => (node as Element).tagName !== "CANVAS",
      });

      if (i > 0) pdf.addPage();
      pdf.addImage(dataUrl, "PNG", 0, 0, pageWidth, pageHeight);
    }

    pdf.save(`${chapterName || "DeshExam-Presentation"}.pdf`);

    Object.defineProperty(cssSheetProto, "cssRules", origDescriptor);
    console.error = origConsoleError;
  } catch (error) {
    console.error("Error generating PDF:", error);
  } finally {
    setCurrentSlide(originalSlide);
    setStep(originalStep);
    setSelectedOption(originalSelected);
    setIsGeneratingPdf(false);
  }
}
