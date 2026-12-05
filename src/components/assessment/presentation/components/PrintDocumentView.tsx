"use client";

import React from "react";
import { Check } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { remarkPluginsList, rehypePluginsList } from "../utils/markdownPlugins";
import { getOptionLabel, toBanglaNumber } from "../data/localeMaps";
import { getWatermarkSvg } from "../utils/watermark";
import { ColorfulTaxonomy } from "./YouTubeBrandingOverlay";
import { MetallicScrew } from "./MetallicScrew";

export function PrintDocumentView({
  displayTitle,
  displayTaxonomy,
  bgOpacity,
  bgTheme,
  customBgColor,
  getBgThemeClasses,
  getBgThemeOverlayClasses,
  headerTitleAlign,
  isDarkMode,
  isExpEnabled,
  isManualExpOpen,
  isPrintAsList,
  isPrintBothVersions,
  isPrintWithAnswers,
  optBgColor,
  optTextColor,
  optionsLayout,
  q,
  qBgColor,
  qTextColor,
  questions,
  showHeader,
  showLogo,
  step,
  uiLang,
  wmOpacity,
  wmSize,
  wmSpacing,
  wmText,
  wmVisible,
}: any) {
  return (
    <>
      <div
        className="print-only hidden print:block w-full bg-white text-black relative z-[999999]"
        style={{ WebkitPrintColorAdjust: "exact", printColorAdjust: "exact" }}
      >
        {questions.map((q: any, idx: number) => {
          const parsedOptions = (() => {
            if (!q.options) return [];
            try {
              return typeof q.options === "string"
                ? JSON.parse(q.options)
                : q.options;
            } catch (e) {
              return [];
            }
          })();
          const opts =
            parsedOptions.length > 0
              ? parsedOptions
              : (() => {
                const arr = [
                  { key: "a", text: q.options?.a || "" },
                  { key: "b", text: q.options?.b || "" },
                  { key: "c", text: q.options?.c || "" },
                  { key: "d", text: q.options?.d || "" },
                ];
                if (q.options?.e) arr.push({ key: "e", text: q.options.e });
                return arr.filter((x: any) => x.text);
              })();

          const renderQuestion = (isAnswerKey: boolean) => {
            const showHighlight =
              isAnswerKey || (isPrintWithAnswers && !isPrintBothVersions);
            const keyPrefix = isAnswerKey ? `ak-${idx}` : `test-${idx}`;

            return (
              <div
                key={keyPrefix}
                className={`w-full ${isPrintAsList ? "py-8" : "h-[100vh]"} flex items-center justify-center select-none font-sans ${isPrintAsList ? "" : "overflow-hidden"} transition-colors duration-500 ${isDarkMode ? "dark bg-gray-900" : "bg-[#f8fbff]"}`}
                style={{
                  pageBreakAfter: isPrintAsList ? "auto" : "always",
                  pageBreakInside: "avoid",
                }}
              >
                {/* Main Presentation Area Only (No side banners) */}
                <div
                  style={{ backgroundColor: bgTheme === "solid" ? customBgColor : undefined }}
                  className={`responsive-fonts relative w-full ${isPrintAsList ? "" : "h-full"} ${getBgThemeClasses()} flex flex-col shadow-2xl ${isPrintAsList ? "" : "overflow-hidden"} z-10 transition-colors duration-500`}
                >
                  {bgTheme !== "video" && (
                    <div
                      className={`absolute inset-0 z-0 pointer-events-none transition-opacity duration-300 ${getBgThemeOverlayClasses()}`}
                      style={{ opacity: bgOpacity / 100 }}
                    />
                  )}

                  <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
                    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-200/30 blur-[100px]"></div>
                    <div className="absolute bottom-[-10%] right-[-5%] w-[50%] h-[50%] rounded-full bg-pink-200/30 blur-[100px]"></div>
                    <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] rounded-full bg-purple-200/30 blur-[80px]"></div>
                    <div
                      className="absolute top-0 left-0 w-full h-full"
                      style={{
                        backgroundImage:
                          "radial-gradient(rgba(99, 102, 241, 0.06) 2px, transparent 2px)",
                        backgroundSize: "32px 32px",
                        opacity: 0.8,
                      }}
                    ></div>
                    {!isAnswerKey && (
                      <>
                        <div className="absolute top-[15%] right-[-5%] w-72 h-72 rounded-full border-[1px] border-indigo-200/40 opacity-60"></div>
                        <div className="absolute top-[18%] right-[-2%] w-56 h-56 rounded-full border-[1px] border-purple-200/40 opacity-60"></div>
                        <div className="absolute bottom-[20%] left-[5%] w-48 h-48 rounded-full border-[1px] border-pink-200/40 opacity-60"></div>
                      </>
                    )}
                  </div>

                  {wmVisible && wmText && (
                    <div
                      className="absolute inset-0 pointer-events-none z-0 overflow-hidden"
                      style={{
                        backgroundImage: getWatermarkSvg(
                          wmSpacing,
                          wmSize,
                          wmOpacity,
                          wmText,
                          isDarkMode,
                        ),
                        backgroundRepeat: "repeat",
                      }}
                    />
                  )}

                  {/* Header */}
                  {showHeader &&
                    (isPrintAsList ? (
                      <div
                        className={
                          isAnswerKey
                            ? "shrink-0 bg-gradient-to-r from-green-50 via-white to-indigo-50 border-b border-green-100/50 flex flex-row justify-between items-center w-full z-30 shadow-sm relative px-6 py-4 !print-color-adjust-exact"
                            : "shrink-0 bg-gradient-to-r from-indigo-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 border-b border-indigo-100/50 dark:border-gray-700/50 flex flex-row justify-between items-center w-full z-30 shadow-sm relative px-6 py-4 !print-color-adjust-exact"
                        }
                      >
                        <div className="flex items-center gap-3 w-1/3">
                          {showLogo && (
                            <img
                              src="/icons/icon-192x192.png"
                              alt="DeshExam"
                              className="h-10 w-auto object-contain drop-shadow-sm rounded-full bg-white p-1"
                            />
                          )}
                          <div className="flex flex-col justify-center">
                            <span className="font-extrabold text-indigo-950 dark:text-gray-100 leading-tight text-lg">
                              DESH EXAM
                            </span>
                            <span className="text-indigo-800/80 dark:text-gray-400 font-bold tracking-widest uppercase mt-0.5 text-[10px]">
                              Learn • Practice • Succeed
                            </span>
                          </div>
                        </div>
                        <div
                          className={`flex-1 w-full px-6 flex flex-col justify-center ${isPrintAsList || headerTitleAlign === "left" ? "items-start text-left" : headerTitleAlign === "right" ? "items-end text-right" : "items-center text-center"}`}
                        >
                          <h1 className="font-extrabold text-indigo-950 dark:text-gray-100 tracking-tight text-lg">
                            {displayTitle}
                          </h1>
                          {displayTaxonomy && (
                            <div className="font-extrabold tracking-wider uppercase mt-1 text-xs">
                              <ColorfulTaxonomy
                                text={displayTaxonomy}
                                isDark={true}
                              />
                            </div>
                          )}
                        </div>
                        <div className="flex items-center justify-end shrink-0 w-1/3">
                          <div
                            className={
                              isAnswerKey
                                ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-full font-extrabold tracking-widest shadow-md flex items-center justify-center whitespace-nowrap px-6 py-2 text-sm !print-color-adjust-exact"
                                : "bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-full font-extrabold tracking-widest shadow-md flex items-center justify-center whitespace-nowrap px-6 py-2 text-sm !print-color-adjust-exact"
                            }
                          >
                            {isAnswerKey ? "ANSWER KEY" : "MOCK TEST"}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div
                        className={`shrink-0 w-full px-4 sm:px-6 md:px-8 py-3 md:py-4 flex items-center justify-between border-b relative z-30 transition-colors duration-300 shadow-sm ${bgTheme === "video"
                          ? "bg-black/40 border-white/10 backdrop-blur-md"
                          : isDarkMode
                            ? "bg-[#111827] border-gray-800"
                            : "bg-[#7c3aed] border-purple-600"
                          } !print-color-adjust-exact`}
                      >
                        <div className="flex items-center gap-3 w-1/3">
                          {showLogo && (
                            <div className="relative">
                              <div className="absolute inset-0 bg-white rounded-full blur-md opacity-20"></div>
                              <img
                                src="/icons/icon-192x192.png"
                                alt="DeshExam"
                                className="h-10 md:h-12 w-auto object-contain drop-shadow-lg relative z-10 rounded-full bg-white p-1"
                              />
                            </div>
                          )}
                          <div className="flex flex-col justify-center">
                            <span
                              className={`font-black leading-none text-lg md:text-xl ${bgTheme === "video" ? "text-white drop-shadow-md" : isDarkMode ? "text-white" : "text-white"}`}
                            >
                              DESH EXAM
                            </span>
                            <span
                              className={`font-bold tracking-[0.2em] uppercase mt-1 text-[8px] md:text-[9px] ${bgTheme === "video" ? "text-white/80" : isDarkMode ? "text-gray-400" : "text-purple-200"}`}
                            >
                              Learn • Practice • Succeed
                            </span>
                          </div>
                        </div>
                        <div
                          className={`flex-1 w-full px-2 flex flex-col justify-center items-center text-center`}
                        >
                          <h1
                            className={`font-extrabold tracking-tight text-base md:text-lg lg:text-xl line-clamp-1 ${bgTheme === "video" ? "text-white drop-shadow-md" : isDarkMode ? "text-white" : "text-white"}`}
                          >
                            {displayTitle}
                          </h1>
                          {displayTaxonomy && (
                            <div
                              className={`font-extrabold tracking-wider uppercase mt-1 text-[10px] md:text-xs text-amber-300 drop-shadow-sm`}
                            >
                              <ColorfulTaxonomy text={displayTaxonomy} />
                            </div>
                          )}
                        </div>
                        <div className="flex flex-row items-center justify-end gap-2 shrink-0 w-1/3"></div>
                      </div>
                    ))}

                  {/* Question & Options */}
                  <div
                    className={`flex-1 w-full relative flex flex-col ${isPrintAsList ? "px-12 py-10 z-10 items-start justify-start" : "items-center justify-center gap-8 z-10"}`}
                  >
                    {isPrintAsList ? (
                      <div
                        className={`w-full max-w-full rounded-3xl p-12 shadow-[0_20px_50px_rgba(0,0,0,0.1)] backdrop-blur-sm border transition-all duration-500 relative z-20 ${qBgColor.startsWith("#") ? "" : qBgColor} border-white/20 dark:border-gray-700/50`}
                        style={{
                          backgroundColor: qBgColor.startsWith("#")
                            ? qBgColor
                            : undefined,
                          boxShadow: isDarkMode
                            ? "0 20px 40px -10px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.1)"
                            : "0 20px 40px -10px rgba(0,0,0,0.1), inset 0 1px 0 rgba(255,255,255,0.5)",
                          backgroundImage: `linear-gradient(to right, ${isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"} 1px, transparent 1px), linear-gradient(to bottom, ${isDarkMode ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.04)"} 1px, transparent 1px)`,
                          backgroundSize: "24px 24px",
                        }}
                      >
                        <div className="flex items-start gap-4 mb-12 border-b border-gray-200/50 dark:border-gray-700/50 pb-10">
                          <div className="flex items-center gap-4 shrink-0">
                            <span
                              className={`font-black text-[32px] bg-clip-text text-transparent bg-gradient-to-br drop-shadow-sm ${isAnswerKey ? "from-green-600 to-emerald-600" : "from-indigo-600 to-purple-600 dark:from-indigo-400 dark:to-purple-400"}`}
                            >
                              Q{idx + 1}.
                            </span>
                          </div>
                          <div className="flex-1 w-full relative pt-1">
                            <div
                              className={`prose max-w-none prose-p:font-black font-black text-[32px] leading-snug ${qTextColor !== "default" ? "text-[var(--q-color)]" : "text-gray-900 dark:text-gray-100"} [&_*]:!text-[32px] [&_*]:!leading-snug [&>p]:m-0`}
                              style={
                                {
                                  "--q-color":
                                    qTextColor !== "default"
                                      ? qTextColor
                                      : undefined,
                                } as React.CSSProperties
                              }
                            >
                              <ReactMarkdown
                                remarkPlugins={remarkPluginsList}
                                rehypePlugins={rehypePluginsList}
                              >
                                {q.questionText}
                              </ReactMarkdown>
                            </div>
                            {q.statements && q.statements.length > 0 && (
                              <div className="mt-6 flex flex-col gap-1.5 w-full pl-6 border-l-4 border-gray-300 dark:border-gray-600">
                                {q.statements.map(
                                  (stmt: string, sIdx: number) => (
                                    <div
                                      key={sIdx}
                                      className="prose max-w-none prose-p:font-bold font-bold text-[26px] leading-[1] text-gray-700 dark:text-gray-300 [&_*]:!text-[26px] [&_*]:!leading-[1] [&>p]:m-0"
                                    >
                                      <ReactMarkdown
                                        remarkPlugins={remarkPluginsList}
                                        rehypePlugins={rehypePluginsList}
                                      >
                                        {stmt}
                                      </ReactMarkdown>
                                    </div>
                                  ),
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        <div
                          className={
                            optionsLayout === "grid"
                              ? "grid grid-cols-2 gap-x-12 gap-y-10"
                              : `flex flex-col gap-8 w-full`
                          }
                        >
                          {opts.map((opt: any, oIdx: number) => {
                            const optLetter = getOptionLabel(opt.key, uiLang);
                            const colorThemes = [
                              {
                                border: "border-[#4285F4]/50",
                                bg: "bg-white dark:bg-gray-800",
                                letterBg: "bg-[#4285F4]/75",
                                letterText: "text-white",
                              },
                              {
                                border: "border-[#34A853]/50",
                                bg: "bg-white dark:bg-gray-800",
                                letterBg: "bg-[#34A853]/75",
                                letterText: "text-white",
                              },
                              {
                                border: "border-[#F9AB00]/50",
                                bg: "bg-white dark:bg-gray-800",
                                letterBg: "bg-[#F9AB00]/75",
                                letterText: "text-white",
                              },
                              {
                                border: "border-[#EA4335]/50",
                                bg: "bg-white dark:bg-gray-800",
                                letterBg: "bg-[#EA4335]/75",
                                letterText: "text-white",
                              },
                              {
                                border: "border-[#9C27B0]/50",
                                bg: "bg-white dark:bg-gray-800",
                                letterBg: "bg-[#9C27B0]/75",
                                letterText: "text-white",
                              },
                            ];
                            const theme =
                              colorThemes[oIdx % colorThemes.length];

                            const isCorrect =
                              q.correctAnswer &&
                              q.correctAnswer.toLowerCase().includes(opt.key);
                            const printContainerClass =
                              showHighlight && isCorrect
                                ? `flex items-center gap-5 py-2 px-3 rounded-xl border-2 border-[#34A853] bg-[#f0fdf4] min-h-[50px] !print-color-adjust-exact`
                                : `flex items-center gap-5 py-2 px-3 rounded-xl border-2 shadow-[0_4px_12px_rgba(0,0,0,0.04)] ${optBgColor === "default" ? theme.bg : optBgColor.startsWith("#") ? "" : optBgColor} ${theme.border} min-h-[50px]`;
                            const printLetterClass =
                              showHighlight && isCorrect
                                ? `shrink-0 w-14 h-14 flex items-center justify-center rounded-full text-2xl font-black bg-[#34A853] text-white !print-color-adjust-exact`
                                : `shrink-0 w-14 h-14 flex items-center justify-center rounded-full text-2xl font-black ${theme.letterBg} ${theme.letterText}`;

                            return (
                              <div
                                key={opt.key}
                                className={printContainerClass}
                                style={{
                                  backgroundColor:
                                    optBgColor !== "default" &&
                                      optBgColor.startsWith("#")
                                      ? optBgColor
                                      : undefined,
                                }}
                              >
                                <div className={printLetterClass}>
                                  {optLetter}
                                </div>
                                <div
                                  className={`prose dark:prose-invert max-w-none font-bold text-[24px] flex items-center [&_*]:!text-[24px] [&_*]:!leading-tight [&_*]:!m-0 ${optTextColor !== "default" ? "text-[var(--opt-color)] [&_*]:!text-[var(--opt-color)]" : "text-black dark:text-gray-100"}`}
                                  style={
                                    {
                                      "--opt-color":
                                        optTextColor !== "default"
                                          ? optTextColor
                                          : undefined,
                                    } as React.CSSProperties
                                  }
                                >
                                  <ReactMarkdown
                                    remarkPlugins={remarkPluginsList}
                                    rehypePlugins={rehypePluginsList}
                                  >
                                    {opt.text}
                                  </ReactMarkdown>
                                </div>
                                {showHighlight && isCorrect && (
                                  <div className="shrink-0 text-white bg-[#34A853] rounded-full p-1.5 shadow-sm ml-auto !print-color-adjust-exact">
                                    <Check className="w-7 h-7 stroke-[3]" />
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="w-full flex flex-col items-center flex-1 !print-color-adjust-exact mt-8">
                        <div
                          className={`flex flex-col items-center justify-center gap-4 w-[94%] sm:w-full min-w-[300px] md:min-w-[600px] max-w-4xl xl:max-w-5xl min-h-[120px] md:min-h-[160px] md:max-h-[260px] mx-auto mt-1 md:mt-1 transition-all duration-300 relative z-10 rounded-t-2xl rounded-b-[0.5rem] border shadow-[0_8px_32px_rgba(0,0,0,0.10)] p-6 md:p-8 md:px-10 ${qBgColor !== "transparent" ? `${qBgColor.startsWith("#") ? "" : qBgColor} border-gray-200/50 dark:border-gray-700/50` : "bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-gray-100/80 dark:border-slate-700/40"} !print-color-adjust-exact`}
                          style={
                            {
                              containerType: "inline-size",
                              backgroundColor: qBgColor.startsWith("#")
                                ? qBgColor
                                : undefined,
                              "--q-size": (() => {
                                const hasStmts =
                                  q.statements && q.statements.length > 0;
                                const stmtLines = q.statements
                                  ? q.statements.length
                                  : 0;
                                const stmtLen = q.statements
                                  ? q.statements.join(" ").length
                                  : 0;
                                const tLen =
                                  (q.questionText?.length || 0) + stmtLen;
                                const multiplier = tLen <= 45 ? 1.6 : 2.8;
                                if (hasStmts) {
                                  return `min(calc(var(--base-q-size) * 0.85), calc((min(94vw, 1000px) - 120px) * ${multiplier} / ${Math.max(1, tLen)}))`;
                                }
                                return `min(var(--base-q-size), calc((min(94vw, 1000px) - 120px) * ${multiplier} / ${Math.max(1, tLen)}))`;
                              })(),
                              "--q-color":
                                qTextColor !== "default"
                                  ? qTextColor
                                  : undefined,
                              borderTopColor:
                                bgTheme === "video"
                                  ? "rgba(255,255,255,0.4)"
                                  : [
                                    "#6366f1",
                                    "#3b82f6",
                                    "#10b981",
                                    "#f43f5e",
                                    "#f59e0b",
                                    "#a855f7",
                                  ][idx % 6],
                              borderTopWidth: "4px",
                              ...(qBgColor !== "transparent" &&
                                bgTheme === "dots"
                                ? {
                                  backgroundImage: `radial-gradient(${isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"} 1.5px, transparent 1.5px)`,
                                  backgroundSize: "16px 16px",
                                }
                                : qBgColor !== "transparent" &&
                                  bgTheme === "grid"
                                  ? {
                                    backgroundImage: `linear-gradient(to right, ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"} 1px, transparent 1px), linear-gradient(to bottom, ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"} 1px, transparent 1px)`,
                                    backgroundSize: "16px 16px",
                                  }
                                  : {
                                    backgroundImage: "none",
                                    backgroundSize: "auto",
                                  }),
                            } as unknown as React.CSSProperties
                          }
                        >
                          <div className="absolute -top-8 md:-top-10 left-1/2 -translate-x-1/2 flex items-center justify-center z-20 !print-color-adjust-exact">
                            <div
                              className={`w-16 h-16 md:w-20 md:h-20 flex items-center justify-center rounded-full shadow-xl border-2 backdrop-blur-md font-black text-3xl md:text-5xl ${bgTheme === "video"
                                ? "bg-black/50 border-white/30 text-white"
                                : `${[
                                  "from-indigo-600 to-violet-600 dark:from-indigo-500 dark:to-violet-500",
                                  "from-blue-600 to-cyan-600 dark:from-blue-500 dark:to-cyan-500",
                                  "from-emerald-600 to-teal-600 dark:from-emerald-500 dark:to-teal-500",
                                  "from-rose-600 to-pink-600 dark:from-rose-500 dark:to-pink-500",
                                  "from-amber-500 to-orange-500 dark:from-amber-400 dark:to-orange-500",
                                  "from-fuchsia-600 to-purple-600 dark:from-fuchsia-500 dark:to-purple-500",
                                ][idx % 6]
                                } bg-gradient-to-tr border-white dark:border-slate-800 text-white`
                                }`}
                            >
                              {uiLang === "bn"
                                ? toBanglaNumber(idx + 1)
                                : idx + 1}
                            </div>
                          </div>
                          <div className="absolute top-2.5 md:top-3.5 left-4 md:left-8 flex items-center gap-2 md:gap-2.5 z-20 pointer-events-none select-none !print-color-adjust-exact">
                            <MetallicScrew rotation={15} />
                            <MetallicScrew rotation={68} />
                            <MetallicScrew rotation={125} />
                          </div>
                          <div className="absolute top-2.5 md:top-3.5 right-4 md:right-8 flex items-center gap-2 md:gap-2.5 z-20 pointer-events-none select-none !print-color-adjust-exact">
                            <MetallicScrew rotation={35} />
                            <MetallicScrew rotation={95} />
                            <MetallicScrew rotation={155} />
                          </div>
                          <div
                            className={`prose dark:prose-invert max-w-none w-full prose-p:font-extrabold text-[length:var(--q-size)] leading-relaxed text-left font-extrabold [&_*]:!text-[length:var(--q-size)] [&_*]:!leading-relaxed [&_*]:!m-0 ${qTextColor !== "default" ? "text-[var(--q-color)] [&_*]:!text-[var(--q-color)] drop-shadow-sm [&_*]:!drop-shadow-sm" : bgTheme === "video" ? "text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] [&_*]:!text-white [&_*]:!drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" : "text-slate-900 dark:text-white [&_*]:!text-slate-900 dark:[&_*]:!text-white"}`}
                          >
                            <ReactMarkdown
                              remarkPlugins={remarkPluginsList}
                              rehypePlugins={rehypePluginsList}
                            >
                              {q.questionText}
                            </ReactMarkdown>
                          </div>
                          {q.statements && q.statements.length > 0 && (
                            <div className="mt-4 mb-2 flex flex-col gap-1 w-full pl-4 md:pl-8 border-l-4 border-gray-300 dark:border-gray-600 self-start">
                              {q.statements.map(
                                (stmt: string, sIdx: number) => (
                                  <div
                                    key={sIdx}
                                    className={`prose dark:prose-invert max-w-none w-full prose-p:font-bold text-[calc(var(--q-size)*0.85)] leading-[1] text-left font-bold [&_*]:!text-[calc(var(--q-size)*0.85)] [&_*]:!leading-[1] [&_*]:!m-0 ${qTextColor !== "default" ? "text-[var(--q-color)] [&_*]:!text-[var(--q-color)]" : "text-slate-700 dark:text-gray-300 [&_*]:!text-slate-700 dark:[&_*]:!text-gray-300"}`}
                                  >
                                    <ReactMarkdown
                                      remarkPlugins={remarkPluginsList}
                                      rehypePlugins={rehypePluginsList}
                                    >
                                      {stmt}
                                    </ReactMarkdown>
                                  </div>
                                ),
                              )}
                            </div>
                          )}
                        </div>

                        <div className="relative w-full max-w-[1200px] flex justify-center mt-6 md:mt-8 mb-4 mx-auto !print-color-adjust-exact">
                          <div
                            className={
                              optionsLayout === "grid"
                                ? "grid grid-cols-2 gap-x-6 gap-y-6 w-[94%] sm:w-full max-w-4xl xl:max-w-5xl mx-auto"
                                : "flex flex-col gap-y-3 w-[94%] sm:w-full max-w-4xl xl:max-w-5xl mx-auto"
                            }
                          >
                            {(() => {
                              const maxOptLen =
                                opts.length > 0
                                  ? Math.max(
                                    ...opts.map(
                                      (o: any) => o.text?.length || 0,
                                    ),
                                  )
                                  : 1;
                              if (
                                (step >= 2 && q.explanation && isExpEnabled) ||
                                isManualExpOpen
                              )
                                return null;
                              return opts.map((opt: any, oIdx: number) => {
                                const isCorrect =
                                  q.correctAnswer &&
                                  q.correctAnswer
                                    .toLowerCase()
                                    .includes(opt.key);
                                const optLetter = getOptionLabel(
                                  opt.key,
                                  uiLang,
                                );
                                const showCorrect = showHighlight && isCorrect;

                                const colorThemes = [
                                  {
                                    border: "border-[#4285F4]/50",
                                    bg: "bg-white dark:bg-gray-800",
                                    letterBg: "bg-[#4285F4]",
                                    letterText: "text-white",
                                  }, // Blue
                                  {
                                    border: "border-[#34A853]/50",
                                    bg: "bg-white dark:bg-gray-800",
                                    letterBg: "bg-[#34A853]",
                                    letterText: "text-white",
                                  }, // Green
                                  {
                                    border: "border-[#F9AB00]/50",
                                    bg: "bg-white dark:bg-gray-800",
                                    letterBg: "bg-[#F9AB00]",
                                    letterText: "text-white",
                                  }, // Yellow/Orange
                                  {
                                    border: "border-[#EA4335]/50",
                                    bg: "bg-white dark:bg-gray-800",
                                    letterBg: "bg-[#EA4335]",
                                    letterText: "text-white",
                                  }, // Red
                                  {
                                    border: "border-[#9C27B0]/50",
                                    bg: "bg-white dark:bg-gray-800",
                                    letterBg: "bg-[#9C27B0]",
                                    letterText: "text-white",
                                  }, // Purple
                                ];
                                const theme =
                                  colorThemes[oIdx % colorThemes.length];

                                const bgClass =
                                  optBgColor === "default"
                                    ? theme.bg
                                    : optBgColor.startsWith("#")
                                      ? ""
                                      : optBgColor;
                                let containerClasses = `flex items-center gap-3 md:gap-4 py-2 md:py-2 px-4 md:px-5 rounded-xl border-2 transition-all duration-200 shadow-[0_4px_12px_rgba(0,0,0,0.04)] relative z-10 select-none ${bgClass} ${theme.border} !print-color-adjust-exact`;
                                let letterClasses = `shrink-0 w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-full font-black transition-colors duration-300 ${theme.letterBg} ${theme.letterText} !print-color-adjust-exact`;

                                if (showCorrect) {
                                  containerClasses = `flex items-center gap-3 md:gap-4 py-2 md:py-2 px-4 md:px-5 rounded-xl border-2 ring-4 ring-[#34A853]/30 bg-[#f0fdf4] dark:bg-[#064e3b] border-[#34A853] z-10 relative select-none !print-color-adjust-exact`;
                                  letterClasses = `shrink-0 w-10 h-10 md:w-11 md:h-11 flex items-center justify-center rounded-full font-black transition-colors duration-300 bg-[#34A853] text-white !print-color-adjust-exact`;
                                }

                                return (
                                  <div
                                    key={opt.key}
                                    className="flex flex-col gap-2 w-full relative !print-color-adjust-exact"
                                  >
                                    <div
                                      className={containerClasses}
                                      style={{
                                        containerType: "inline-size",
                                        backgroundColor:
                                          optBgColor !== "default" &&
                                            optBgColor.startsWith("#")
                                            ? optBgColor
                                            : undefined,
                                        ...(bgTheme === "dots"
                                          ? {
                                            backgroundImage: `radial-gradient(${isDarkMode ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.06)"} 1.5px, transparent 1.5px)`,
                                            backgroundSize: "12px 12px",
                                          }
                                          : bgTheme === "grid"
                                            ? {
                                              backgroundImage: `linear-gradient(to right, ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"} 1px, transparent 1px), linear-gradient(to bottom, ${isDarkMode ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.05)"} 1px, transparent 1px)`,
                                              backgroundSize: "12px 12px",
                                            }
                                            : {
                                              backgroundImage: "none",
                                              backgroundSize: "auto",
                                            }),
                                      }}
                                    >
                                      <div className={letterClasses}>
                                        {optLetter}
                                      </div>
                                      <div
                                        className={`prose dark:prose-invert max-w-none w-full leading-snug flex-1 font-bold text-[length:min(calc(var(--q-size)*0.85),calc((min(45vw,500px)-100px)*1.2/${Math.max(1, maxOptLen)}))] [&_*]:!text-[length:min(calc(var(--q-size)*0.85),calc((min(45vw,500px)-100px)*1.2/${Math.max(1, maxOptLen)}))] [&_*]:!leading-snug [&_*]:!m-0 [&_*]:whitespace-nowrap [&_*]:overflow-hidden [&_*]:text-ellipsis ${optTextColor !== "default" ? "text-[var(--opt-color)] [&_*]:!text-[var(--opt-color)]" : "text-slate-800 dark:text-slate-100"}`}
                                        style={
                                          {
                                            "--opt-color":
                                              optTextColor !== "default"
                                                ? optTextColor
                                                : undefined,
                                          } as React.CSSProperties
                                        }
                                      >
                                        <ReactMarkdown
                                          remarkPlugins={remarkPluginsList}
                                          rehypePlugins={rehypePluginsList}
                                        >
                                          {opt.text}
                                        </ReactMarkdown>
                                      </div>
                                      {showCorrect && (
                                        <div className="shrink-0 text-white bg-[#34A853] rounded-full p-1 shadow-sm ml-auto z-10 !print-color-adjust-exact">
                                          <Check className="w-5 h-5 md:w-6 md:h-6 stroke-[3]" />
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {!isPrintAsList && (
                    <div
                      className={`shrink-0 w-full px-4 sm:px-6 md:px-8 py-3 flex items-center justify-between relative z-30 transition-colors duration-300 ${bgTheme === "video" ? "bg-black/40 border-t border-white/10 backdrop-blur-md" : isDarkMode ? "bg-[#111827] border-t border-gray-800" : "bg-[#7c3aed] border-t border-purple-600"} !print-color-adjust-exact`}
                    >
                      <div className="text-white/90 text-sm font-medium tracking-wide !print-color-adjust-exact">
                        © DeshExam.app
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          };

          return (
            <React.Fragment key={idx}>
              {renderQuestion(false)}
              {isPrintBothVersions && renderQuestion(true)}
            </React.Fragment>
          );
        })}
      </div>

    </>
  );
}
