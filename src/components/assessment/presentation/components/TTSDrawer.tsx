"use client";

import React from "react";
import { X, Volume2, Sliders, Key, Layers } from "lucide-react";
import { CLOUD_VOICES, TTSProvider } from "../../../../utils/cloudTTS";

export function TTSDrawer({
  availableVoices,
  azureRegion,
  azureTtsApiKey,
  elevenLabsApiKey,
  elevenLabsModel,
  googleTtsApiKey,
  isAutoPlayReadAloud,
  isYoutubeMode,
  lowCutFreq,
  noiseGateThreshold,
  questions,
  setAzureRegion,
  setAzureTtsApiKey,
  setElevenLabsApiKey,
  setElevenLabsModel,
  setGoogleTtsApiKey,
  setIsAutoPlayReadAloud,
  setIsYoutubeMode,
  setLowCutFreq,
  setNoiseGateThreshold,
  setShowAudioSettings,
  setTrebleBoost,
  setTtsAnimation,
  setTtsDelay,
  setTtsHighlightStyle,
  setTtsPitch,
  setTtsProvider,
  setTtsRate,
  setTtsReadCorrectAnswer,
  setTtsReadOptionLabels,
  setTtsReadParts,
  setTtsVoiceURI,
  setTtsVolume,
  setTtsWordHighlightColor,
  setTtsWordHighlightRadius,
  setTtsWordHighlightStyle,
  setUseCompressor,
  setYoutubeTimerDuration,
  showAudioSettings,
  step,
  trebleBoost,
  ttsAnimation,
  ttsDelay,
  ttsHighlightStyle,
  ttsPitch,
  ttsProvider,
  ttsRate,
  ttsReadCorrectAnswer,
  ttsReadOptionLabels,
  ttsReadParts,
  ttsVoiceURI,
  ttsVolume,
  ttsWordHighlightColor,
  ttsWordHighlightRadius,
  ttsWordHighlightStyle,
  useCompressor,
  youtubeTimerDuration,
}: any) {
  return (
    <>
      {/* Audio Settings Panel */}
      {showAudioSettings && (
        <div className="fixed bottom-24 right-4 md:right-8 bg-gray-900 border border-gray-700 rounded-2xl p-4 md:p-5 shadow-2xl z-[100000] w-[90vw] sm:w-80 md:w-96 animate-in slide-in-from-bottom-4 flex flex-col max-h-[75vh]">
          <div className="flex justify-between items-center mb-4 shrink-0">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sliders className="w-5 h-5 text-blue-400" />
              Audio Settings
            </h3>
            <button
              onClick={() => setShowAudioSettings(false)}
              className="text-gray-400 hover:text-white transition-colors bg-gray-800 hover:bg-gray-700 rounded-full p-1.5"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex flex-col gap-3 overflow-y-auto overscroll-contain [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-gray-600 [&::-webkit-scrollbar-thumb]:rounded-full hover:[&::-webkit-scrollbar-thumb]:bg-gray-500 pr-2 pb-2 flex-1 min-h-0">
            {/* Compressor */}
            <div className="flex items-start justify-between">
              <div>
                <div className="text-sm font-bold text-white">
                  Auto Volume Leveler
                </div>
                <div className="text-[10px] text-gray-400">
                  Balances loud and soft sounds
                </div>
              </div>
              <button
                onClick={() => setUseCompressor(!useCompressor)}
                className={`w-12 h-6 rounded-full transition-colors relative ${useCompressor ? "bg-blue-500" : "bg-gray-600"}`}
              >
                <div
                  className={`w-4 h-4 bg-white rounded-full absolute top-1 transition-transform ${useCompressor ? "left-7" : "left-1"}`}
                ></div>
              </button>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <div>
                  <div className="text-sm font-bold text-white">
                    Low-Cut Filter (AC/Fan)
                  </div>
                  <div className="text-[10px] text-gray-400">
                    Removes low rumble noise
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-blue-400">
                  {lowCutFreq} Hz
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="300"
                step="5"
                value={lowCutFreq}
                onChange={(e) => setLowCutFreq(Number(e.target.value))}
                className="w-full accent-blue-500 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <div>
                  <div className="text-sm font-bold text-white">
                    Treble Boost (Crispness)
                  </div>
                  <div className="text-[10px] text-gray-400">
                    Adds presence to voice
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-blue-400">
                  {trebleBoost} dB
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="10"
                step="1"
                value={trebleBoost}
                onChange={(e) => setTrebleBoost(Number(e.target.value))}
                className="w-full accent-blue-500 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <div>
                  <div className="text-sm font-bold text-white">
                    Noise Gate Threshold
                  </div>
                  <div className="text-[10px] text-gray-400">
                    Mutes mic when silent
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-blue-400">
                  {(noiseGateThreshold * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="0.1"
                step="0.01"
                value={noiseGateThreshold}
                onChange={(e) => setNoiseGateThreshold(Number(e.target.value))}
                className="w-full accent-blue-500 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            <div className="w-full h-px bg-gray-800 my-1 shrink-0"></div>

            <h4 className="text-sm font-bold text-white flex items-center gap-2 shrink-0">
              <Volume2 className="w-4 h-4 text-pink-400" />
              Text-To-Speech (TTS)
            </h4>

            {/* Auto Play Read Aloud */}
            <div className="flex items-center justify-between mt-1">
              <div>
                <div className="font-bold text-white">Auto Play</div>
                <div className="text-xs text-gray-400 mt-1">
                  Reads questions automatically
                </div>
              </div>
              <button
                onClick={() => setIsAutoPlayReadAloud(!isAutoPlayReadAloud)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isAutoPlayReadAloud ? "bg-pink-500" : "bg-gray-600"
                  }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isAutoPlayReadAloud ? "translate-x-6" : "translate-x-1"
                    }`}
                />
              </button>
            </div>

            {/* YouTube Auto-Pilot Mode */}
            <div className="flex items-center justify-between mt-1 border-t border-gray-800 pt-2">
              <div>
                <div className="text-sm font-bold text-white flex items-center gap-1">
                  <span className="text-red-500">▶</span> YouTube Timer
                </div>
                <div className="text-[10px] text-gray-400">
                  Suspense countdown before reveal
                </div>
              </div>
              <button
                onClick={() => setIsYoutubeMode(!isYoutubeMode)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isYoutubeMode ? "bg-red-500" : "bg-gray-600"
                  }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isYoutubeMode ? "translate-x-6" : "translate-x-1"
                    }`}
                />
              </button>
            </div>

            {/* YouTube Timer Duration */}
            {isYoutubeMode && (
              <div className="mt-2 bg-gray-800/50 p-2 rounded-lg border border-gray-700">
                <div className="flex justify-between items-center mb-1">
                  <div>
                    <div className="text-xs font-bold text-white">Timer Duration</div>
                  </div>
                  <span className="font-mono text-xs font-bold text-red-400">
                    {youtubeTimerDuration}s
                  </span>
                </div>
                <input
                  type="range"
                  min="3"
                  max="30"
                  step="1"
                  value={youtubeTimerDuration}
                  onChange={(e) => setYoutubeTimerDuration(Number(e.target.value))}
                  className="w-full accent-red-500 h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            )}

            {/* TTS Highlight Style */}
            <div className="flex items-center justify-between mt-1">
              <div>
                <div className="text-sm font-bold text-white">
                  Highlight Style
                </div>
                <div className="text-[10px] text-gray-400">
                  Background or Text
                </div>
              </div>
              <div className="flex bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setTtsHighlightStyle("bg")}
                  className={`px-3 py-1 text-xs font-bold rounded-md ${ttsHighlightStyle === "bg" ? "bg-pink-500 text-white" : "text-gray-300"}`}
                >
                  Block BG
                </button>
                <button
                  onClick={() => setTtsHighlightStyle("text")}
                  className={`px-3 py-1 text-xs font-bold rounded-md ${ttsHighlightStyle === "text" ? "bg-pink-500 text-white" : "text-gray-300"}`}
                >
                  Text Only
                </button>
              </div>
            </div>

            {/* TTS Animation Setting */}
            <div className="flex items-center justify-between mt-1">
              <div>
                <div className="text-sm font-bold text-white">Animation</div>
                <div className="text-[10px] text-gray-400">
                  Option card animation
                </div>
              </div>
              <select
                value={ttsAnimation}
                onChange={(e) => setTtsAnimation(e.target.value as any)}
                className="bg-gray-700 text-white text-xs font-bold rounded-lg px-2 py-1.5 focus:outline-none focus:ring-2 focus:ring-pink-500"
              >
                <option value="zoom">Zoom In</option>
                <option value="pulse">Pulse</option>
                <option value="bounce">Bounce</option>
                <option value="pop">Pop In</option>
                <option value="glow">Neon Glow</option>
                <option value="typewriter">Typewriter</option>
                <option value="shake">Shake</option>
                <option value="none">None</option>
              </select>
            </div>

            {/* Read Parts */}
            <div className="flex items-center justify-between mt-1">
              <div>
                <div className="text-sm font-bold text-white">Read Parts</div>
                <div className="text-[10px] text-gray-400">
                  What to read aloud
                </div>
              </div>
              <div className="flex bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setTtsReadParts("question")}
                  className={`px-2 py-1 text-[10px] font-bold rounded-md ${ttsReadParts === "question" ? "bg-pink-500 text-white" : "text-gray-300"}`}
                >
                  Q only
                </button>
                <button
                  onClick={() => setTtsReadParts("both")}
                  className={`px-2 py-1 text-[10px] font-bold rounded-md ${ttsReadParts === "both" ? "bg-pink-500 text-white" : "text-gray-300"}`}
                >
                  Both
                </button>
                <button
                  onClick={() => setTtsReadParts("options")}
                  className={`px-2 py-1 text-[10px] font-bold rounded-md ${ttsReadParts === "options" ? "bg-pink-500 text-white" : "text-gray-300"}`}
                >
                  Opts only
                </button>
              </div>
            </div>

            {/* Read Correct Answer */}
            <div className="flex items-center justify-between mt-1">
              <div>
                <div className="text-sm font-bold text-white">
                  Read Correct Answer
                </div>
                <div className="text-[10px] text-gray-400">
                  Reads correct answer after auto-play
                </div>
              </div>
              <button
                onClick={() => setTtsReadCorrectAnswer(!ttsReadCorrectAnswer)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${ttsReadCorrectAnswer ? "bg-pink-500" : "bg-gray-600"}`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${ttsReadCorrectAnswer ? "translate-x-[18px]" : "translate-x-1"}`}
                />
              </button>
            </div>

            {/* Read Option Labels (A/B/C/D) */}
            <div className="flex items-center justify-between mt-1">
              <div>
                <div className="text-sm font-bold text-white">
                  Read Option Labels
                </div>
                <div className="text-[10px] text-gray-400">
                  Read A / B / C / D before each option
                </div>
              </div>
              <button
                onClick={() => setTtsReadOptionLabels(!ttsReadOptionLabels)}
                className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${ttsReadOptionLabels ? "bg-pink-500" : "bg-gray-600"}`}
              >
                <span
                  className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${ttsReadOptionLabels ? "translate-x-[18px]" : "translate-x-1"}`}
                />
              </button>
            </div>

            {/* Word Highlight Section Divider */}
            <div className="w-full h-px bg-gray-700 my-1 shrink-0"></div>
            <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
              Word Highlight
            </div>

            {/* Highlight Style */}
            <div className="flex items-center justify-between mt-1">
              <div>
                <div className="text-sm font-bold text-white">Style</div>
                <div className="text-[10px] text-gray-400">
                  BG / Underline / Glow
                </div>
              </div>
              <div className="flex bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setTtsWordHighlightStyle("bg")}
                  className={`px-2 py-1 text-[10px] font-bold rounded-md ${ttsWordHighlightStyle === "bg" ? "bg-pink-500 text-white" : "text-gray-300"}`}
                >
                  BG
                </button>
                <button
                  onClick={() => setTtsWordHighlightStyle("underline")}
                  className={`px-2 py-1 text-[10px] font-bold rounded-md ${ttsWordHighlightStyle === "underline" ? "bg-pink-500 text-white" : "text-gray-300"}`}
                >
                  Line
                </button>
                <button
                  onClick={() => setTtsWordHighlightStyle("glow")}
                  className={`px-2 py-1 text-[10px] font-bold rounded-md ${ttsWordHighlightStyle === "glow" ? "bg-pink-500 text-white" : "text-gray-300"}`}
                >
                  Glow
                </button>
              </div>
            </div>

            {/* Highlight Color */}
            <div className="flex items-center justify-between mt-1">
              <div>
                <div className="text-sm font-bold text-white">
                  Highlight Color
                </div>
                <div className="text-[10px] text-gray-400">
                  Word highlight color
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                {[
                  "#facc15",
                  "#f87171",
                  "#34d399",
                  "#60a5fa",
                  "#a78bfa",
                  "#fb923c",
                ].map((color) => (
                  <button
                    key={color}
                    onClick={() => setTtsWordHighlightColor(color)}
                    className={`w-4 h-4 rounded-full border-2 transition-all ${ttsWordHighlightColor === color ? "border-white scale-125" : "border-transparent"}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
                <input
                  type="color"
                  value={ttsWordHighlightColor}
                  onChange={(e) => setTtsWordHighlightColor(e.target.value)}
                  className="w-5 h-5 rounded cursor-pointer bg-transparent border-0 p-0"
                  title="Custom"
                />
              </div>
            </div>

            {/* Border Radius (only for bg/glow) */}
            {ttsWordHighlightStyle !== "underline" && (
              <div>
                <div className="flex justify-between items-center mb-1">
                  <div>
                    <div className="text-sm font-bold text-white">
                      Corner Radius
                    </div>
                    <div className="text-[10px] text-gray-400">
                      Highlight roundness
                    </div>
                  </div>
                  <span className="font-mono text-xs font-bold text-pink-400">
                    {ttsWordHighlightRadius}px
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="20"
                  step="1"
                  value={ttsWordHighlightRadius}
                  onChange={(e) =>
                    setTtsWordHighlightRadius(Number(e.target.value))
                  }
                  className="w-full accent-pink-500 h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            )}

            {/* Volume */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <div>
                  <div className="text-sm font-bold text-white">TTS Volume</div>
                  <div className="text-[10px] text-gray-400">
                    Voice output level
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-pink-400">
                  {Math.round(ttsVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={ttsVolume}
                onChange={(e) => setTtsVolume(Number(e.target.value))}
                className="w-full accent-pink-500 h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Pitch */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <div>
                  <div className="text-sm font-bold text-white">
                    Voice Pitch
                  </div>
                  <div className="text-[10px] text-gray-400">
                    Low = deep, High = sharp
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-pink-400">
                  {ttsPitch.toFixed(1)}x
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={ttsPitch}
                onChange={(e) => setTtsPitch(Number(e.target.value))}
                className="w-full accent-pink-500 h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Delay Between Options */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <div>
                  <div className="text-sm font-bold text-white">
                    Option Delay
                  </div>
                  <div className="text-[10px] text-gray-400">
                    Pause between readings
                  </div>
                </div>
                <span className="font-mono text-xs font-bold text-pink-400">
                  {ttsDelay.toFixed(1)}s
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="3"
                step="0.1"
                value={ttsDelay}
                onChange={(e) => setTtsDelay(Number(e.target.value))}
                className="w-full accent-pink-500 h-1.5 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* TTS Provider Selection */}
            <div className="mt-2">
              <div className="flex justify-between items-center mb-2">
                <div>
                  <div className="font-bold text-white">
                    TTS Engine Provider
                  </div>
                  <div className="text-xs text-gray-400 mt-1">
                    Select voice engine (Cloud requires API key)
                  </div>
                </div>
              </div>
              <select
                className="w-full bg-gray-800 text-sm font-semibold text-gray-200 border border-gray-700 rounded-lg px-2 py-2 focus:outline-none focus:border-pink-500 mb-3"
                value={ttsProvider}
                onChange={(e) => {
                  const newProvider = e.target.value as TTSProvider;
                  setTtsProvider(newProvider);
                  if (newProvider === "browser") {
                    setTtsVoiceURI("bn-BD-network");
                  } else {
                    setTtsVoiceURI(
                      CLOUD_VOICES[
                        newProvider as keyof typeof CLOUD_VOICES
                      ]?.[0]?.id || "",
                    );
                  }
                }}
              >
                <option value="browser">
                  Browser Native (Free, Word Sync)
                </option>
                <option value="google">Google Cloud TTS (Premium)</option>
                <option value="azure">Microsoft Azure TTS (Premium)</option>
                <option value="elevenlabs">ElevenLabs (Ultra Premium)</option>
              </select>

              {/* API Key Inputs (Dynamic) */}
              {ttsProvider === "google" && (
                <div className="mb-3">
                  <div className="text-xs font-bold text-gray-300 mb-1 flex items-center gap-1">
                    <Key className="w-3 h-3" /> Google Cloud API Key
                  </div>
                  <input
                    type="password"
                    value={googleTtsApiKey}
                    onChange={(e) => setGoogleTtsApiKey(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full bg-gray-900 text-xs text-white border border-gray-700 rounded p-2 focus:outline-none focus:border-pink-500"
                  />
                </div>
              )}
              {ttsProvider === "azure" && (
                <div className="mb-3 space-y-2">
                  <div>
                    <div className="text-xs font-bold text-gray-300 mb-1 flex items-center gap-1">
                      <Key className="w-3 h-3" /> Azure Subscription Key
                    </div>
                    <input
                      type="password"
                      value={azureTtsApiKey}
                      onChange={(e) => setAzureTtsApiKey(e.target.value)}
                      placeholder="Your Azure Key"
                      className="w-full bg-gray-900 text-xs text-white border border-gray-700 rounded p-2 focus:outline-none focus:border-pink-500"
                    />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-gray-300 mb-1 flex items-center gap-1">
                      Azure Region (e.g., eastus, centralindia)
                    </div>
                    <input
                      type="text"
                      value={azureRegion}
                      onChange={(e) => setAzureRegion(e.target.value)}
                      className="w-full bg-gray-900 text-xs text-white border border-gray-700 rounded p-2 focus:outline-none focus:border-pink-500"
                    />
                  </div>
                </div>
              )}
              {ttsProvider === "elevenlabs" && (
                <div className="mb-3">
                  <div className="text-xs font-bold text-gray-300 mb-1 flex items-center gap-1">
                    <Key className="w-3 h-3" /> ElevenLabs API Key
                  </div>
                  <input
                    type="password"
                    value={elevenLabsApiKey}
                    onChange={(e) => setElevenLabsApiKey(e.target.value)}
                    placeholder="sk_..."
                    className="w-full bg-gray-900 text-xs text-white border border-gray-700 rounded p-2 focus:outline-none focus:border-pink-500 mb-2"
                  />
                  <div className="text-xs font-bold text-gray-300 mb-1 flex items-center gap-1">
                    <Layers className="w-3 h-3" /> ElevenLabs Model
                  </div>
                  <select
                    value={elevenLabsModel}
                    onChange={(e) => setElevenLabsModel(e.target.value)}
                    className="w-full bg-gray-900 text-xs text-white border border-gray-700 rounded p-2 focus:outline-none focus:border-pink-500"
                  >
                    <option value="eleven_multilingual_v3">
                      Multilingual v3 (Latest)
                    </option>
                    <option value="eleven_multilingual_v2">
                      Multilingual v2 (Best for Bengali)
                    </option>
                    <option value="eleven_turbo_v2_5">
                      Turbo v2.5 (Fastest)
                    </option>
                    <option value="eleven_monolingual_v1">
                      Monolingual v1 (English Only)
                    </option>
                  </select>
                </div>
              )}
            </div>

            {/* TTS Voice */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <div>
                  <div className="font-bold text-white">Voice Selection</div>
                </div>
              </div>
              <select
                className="w-full bg-gray-800 text-sm font-semibold text-gray-200 border border-gray-700 rounded-lg px-2 py-2 focus:outline-none focus:border-pink-500"
                value={ttsVoiceURI}
                onChange={(e) => setTtsVoiceURI(e.target.value)}
              >
                {ttsProvider === "browser" ? (
                  <>
                    <optgroup label="Auto (Network Voices)">
                      <option value="bn-BD-network">
                        Google বাংলা (Bangladesh) - Auto
                      </option>
                      <option value="bn-IN-network">
                        Google বাংলা (India) - Auto
                      </option>
                      <option value="en-US-network">
                        Google English (US) - Auto
                      </option>
                      <option value="en-GB-network">
                        Google English (UK) - Auto
                      </option>
                    </optgroup>
                    <optgroup label="System Installed Voices">
                      {availableVoices.map((voice: any) => (
                        <option key={voice.voiceURI} value={voice.voiceURI}>
                          {voice.name} ({voice.lang})
                        </option>
                      ))}
                    </optgroup>
                  </>
                ) : (
                  <optgroup
                    label={`${ttsProvider.toUpperCase()} Premium Voices`}
                  >
                    {CLOUD_VOICES[
                      ttsProvider as keyof typeof CLOUD_VOICES
                    ]?.map((voice: any) => (
                      <option key={voice.id} value={voice.id}>
                        {voice.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            {/* TTS Speed */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <div>
                  <div className="font-bold text-white">Reading Speed</div>
                </div>
                <span className="font-mono text-sm font-bold text-pink-400">
                  {ttsRate}x
                </span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={ttsRate}
                onChange={(e) => setTtsRate(parseFloat(e.target.value))}
                className="w-full accent-pink-500 h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>
        </div>
      )}

    </>
  );
}
