'use client';

import React, { useState, useMemo, useEffect } from 'react';
import StudioLayout, { StudioNavTab } from './StudioLayout';
import StudioDashboardView from './views/StudioDashboardView';
import StudioLiveClassView from './views/StudioLiveClassView';
import StudioCardGrid from './StudioCardGrid';
import StudioStats from './StudioStats';
import StudioBroadcastConsole from './StudioBroadcastConsole';
import StudioCameraAudioMixer from './StudioCameraAudioMixer';
import StudioScreenRecorder from './StudioScreenRecorder';
import StudioGraphicsBranding from './StudioGraphicsBranding';
import StudioVault from './StudioVault';
import StudioPlayer from './player/StudioPlayer';
import StudioAutoVideoModal from './exporter/StudioAutoVideoModal';
import { DEFAULT_STUDIO_QUESTIONS } from './player/questions';
import PresentationOverlay from '@/components/assessment/PresentationOverlay';
import type { StudioTest } from './player/types';
import {
    STUDIO_THEMES,
    STUDIO_RECORDING_QUALITIES,
    getStudioQuestionCount,
    getStudioTaxonomyTitle,
    type StudioBgTheme,
    type StudioRecordingQuality,
} from '@/lib/studio';
import { toBn } from '@/lib/wb-board';
import { Search, Layers, Radio, Video, Mic, Palette, FolderOpen, Film } from 'lucide-react';

export default function StudioClient({ assessments }: { assessments: any[] }) {
    const [currentTab, setCurrentTab] = useState<StudioNavTab>('dashboard');
    const [search, setSearch] = useState('');
    const [selectedType, setSelectedType] = useState<string>('all');
    const [theme, setTheme] = useState<StudioBgTheme>('grid');
    const [recording, setRecording] = useState<StudioRecordingQuality>('high');

    // Player modal states
    const [active, setActive] = useState<{ test: StudioTest; questions: any[] } | null>(null);
    const [overlayActive, setOverlayActive] = useState<any | null>(null);
    const [exportTarget, setExportTarget] = useState<{
        test: StudioTest;
        rawTest: any;
        questions: any[];
    } | null>(null);
    const [isLoadingPlayer, setIsLoadingPlayer] = useState(false);

    // Filter tests
    const filteredTests = useMemo(() => {
        const q = search.trim().toLowerCase();
        return assessments.filter((t) => {
            const matchesSearch =
                !q ||
                (t.title || '').toLowerCase().includes(q) ||
                (t.subjectId || '').toLowerCase().includes(q) ||
                (t.chapter || '').toLowerCase().includes(q);
            const matchesType = selectedType === 'all' || (t.type || 'Mock Test') === selectedType;
            return matchesSearch && matchesType;
        });
    }, [assessments, search, selectedType]);

    const taxonomyLine = (test: any, fields: string[]) =>
        fields
            .map((f) => getStudioTaxonomyTitle(test[f], test.language) || test[f])
            .filter(Boolean)
            .join(' • ');

    const toStudioTest = (test: any): StudioTest => ({
        title: test.title,
        slug: test.slug || test.id,
        type: test.type || 'Mock Test',
        classLine: taxonomyLine(test, ['boardId', 'classId', 'subjectId']),
        topicLine: taxonomyLine(test, ['textbookId', 'chapterId', 'topicId']),
        language: test.language,
        durationMin: test.durationMin ?? test.timeLimitMin ?? undefined,
        totalMarks: test.totalMarks ?? undefined,
        negativeMarking: test.negativeMarking ?? undefined,
        difficulty: test.difficulty ?? test.level ?? undefined,
    });

    const resolveTestQuestions = async (test: any): Promise<any[]> => {
        if (test?.questions && test.questions.length > 0) {
            return test.questions;
        }
        if (test?.questionIds && test.questionIds.length > 0) {
            setIsLoadingPlayer(true);
            try {
                const { getQuestionsByIds } = await import('@/lib/firebase/question-bank');
                const questions = await getQuestionsByIds(test.questionIds);
                if (questions && questions.length > 0) return questions;
            } catch (e) {
                console.error('Failed to load questions', e);
            } finally {
                setIsLoadingPlayer(false);
            }
        }
        return DEFAULT_STUDIO_QUESTIONS;
    };

    // Launch into full Studio Pro Quiz Player (16:9 Landscape / 9:16 Vertical)
    const handlePresent = async (test: any) => {
        const studioTest = toStudioTest(test || {});
        const questions = await resolveTestQuestions(test);
        setActive({ test: studioTest, questions });
    };

    // Launch into full PresentationOverlay (Whiteboard, Math, Live Draw, Confetti, TTS)
    const handleLaunchOverlay = async (test: any) => {
        const questions = await resolveTestQuestions(test);
        setOverlayActive({ ...(test || {}), questions });
    };

    // Launch client-side Auto MP4 Video Generator (zero localhost, zero screen recording)
    const handleAutoVideo = async (test: any) => {
        const studioTest = toStudioTest(test || {});
        const questions = await resolveTestQuestions(test);
        setExportTarget({
            test: studioTest,
            rawTest: test || {},
            questions,
        });
    };

    return (
        <StudioLayout currentTab={currentTab} onSelectTab={setCurrentTab}>
            {/* View 1: Main Dashboard (Image 1) */}
            {currentTab === 'dashboard' && (
                <StudioDashboardView
                    tests={assessments}
                    onStartTest={handlePresent}
                    onSwitchToLive={() => setCurrentTab('live_class')}
                    onSwitchToMockTests={() => setCurrentTab('mock_tests')}
                />
            )}

            {/* View 2: Live Class Studio Stage (Image 2) */}
            {currentTab === 'live_class' && (
                <StudioLiveClassView
                    onOpenQuiz={() => handlePresent(assessments[0] || {})}
                    onOpenMockTest={() => handlePresent(assessments[0] || {})}
                />
            )}

            {/* View 3: Mock Tests & Assessments List */}
            {currentTab === 'mock_tests' && (
                <div className="flex flex-col gap-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-3xl border border-white/10 bg-[#0b1528] shadow-xl">
                        <div>
                            <h2 className="text-xl md:text-2xl font-black text-white">
                                📝 সকল মক টেস্ট ও কুইজ প্রশ্নব্যাংক
                            </h2>
                            <p className="text-xs md:text-sm text-slate-400 mt-1">
                                ফুল প্রেজেন্টেশন মোড, স্টুডিও প্লেয়ার বা স্ক্রিন রেকর্ডিং ছাড়াই সরাসরি অটো MP4 ভিডিও বানান
                            </p>
                        </div>
                        <button
                            onClick={() => handleAutoVideo(filteredTests[0] || assessments[0] || {})}
                            disabled={isLoadingPlayer}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-500 px-4 py-2.5 text-xs md:text-sm font-black text-slate-950 shadow-lg hover:brightness-105 transition-all disabled:opacity-60"
                        >
                            <Film className="h-4 w-4" />
                            অটো MP4 জেনারেটর
                        </button>
                    </div>

                    {/* Search & Filter pills */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="মক টেস্ট বা বিষয় খুঁজুন…"
                                className="w-full rounded-2xl border border-white/10 bg-black/40 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-amber-400 focus:outline-none"
                            />
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {(['all', 'Mock Test', 'Quiz', 'Practice Set'] as const).map((t) => (
                                <button
                                    key={t}
                                    onClick={() => setSelectedType(t)}
                                    className={`rounded-full border px-3.5 py-2 text-xs font-bold transition-all ${
                                        selectedType === t
                                            ? 'border-amber-400 bg-amber-400 text-slate-950 shadow-md'
                                            : 'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/20'
                                    }`}
                                >
                                    {t === 'all' ? 'সব টেস্ট' : t}
                                </button>
                            ))}
                        </div>
                    </div>

                    <StudioCardGrid
                        tests={filteredTests}
                        loading={isLoadingPlayer}
                        onPresent={handlePresent}
                        onLaunchOverlay={handleLaunchOverlay}
                        onAutoVideo={handleAutoVideo}
                    />
                </div>
            )}

            {/* View 4: Courses & Study Material */}
            {(currentTab === 'courses' || currentTab === 'study_material') && (
                <div className="flex flex-col gap-6">
                    <div className="p-5 rounded-3xl border border-white/10 bg-[#0b1528] shadow-xl">
                        <h2 className="text-xl md:text-2xl font-black text-white">
                            🎓 {currentTab === 'courses' ? 'কোর্সসমূহ' : 'স্টাডি ম্যাটেরিয়াল'}
                        </h2>
                        <p className="text-xs md:text-sm text-slate-400 mt-1">
                            পশ্চিমবঙ্গ ও সর্বভারতীয় প্রতিযোগিতামূলক পরীক্ষার পূর্ণাঙ্গ প্রস্তুতি কোর্স ও অধ্যায়ভিত্তিক স্টাডি ম্যাটেরিয়াল
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        {[
                            { title: 'পশ্চিমবঙ্গের ইতিহাস ও সংস্কৃতি', lectures: '50+ লেকচার', hours: '8 ঘণ্টা', tag: 'WBCS Special' },
                            { title: 'ভারতের সংবিধান ও রাষ্ট্রব্যবস্থা', lectures: '60+ লেকচার', hours: '10 ঘণ্টা', tag: 'Polity Pro' },
                            { title: 'ভারতের ও পশ্চিমবঙ্গের ভূগোল', lectures: '70+ লেকচার', hours: '12 ঘণ্টা', tag: 'Geography Master' },
                            { title: 'সাধারণ বিজ্ঞান ও প্রযুক্তি', lectures: '45+ লেকচার', hours: '7 ঘণ্টা', tag: 'Science & Tech' },
                            { title: 'পাটিগণিত ও যুক্তিনির্ভর রিজনিং', lectures: '80+ লেকচার', hours: '15 ঘণ্টা', tag: 'Math & Reasoning' },
                            { title: 'সাম্প্রতিক ঘটনাবলী ও জিকে (Current Affairs)', lectures: '30+ লেকচার', hours: '5 ঘণ্টা', tag: 'GK Monthly' },
                        ].map((c, i) => (
                            <div key={i} className="rounded-2xl border border-white/10 bg-[#0b1528] p-5 shadow-xl flex flex-col justify-between">
                                <div>
                                    <span className="text-[10px] font-black uppercase text-amber-300 bg-amber-400/10 border border-amber-400/20 px-2 py-0.5 rounded-md">
                                        {c.tag}
                                    </span>
                                    <h3 className="text-base font-bold text-white mt-2 leading-snug">{c.title}</h3>
                                    <div className="mt-2 text-xs text-slate-400 flex items-center gap-3">
                                        <span>▶ {c.lectures}</span>
                                        <span>⏱️ {c.hours}</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleLaunchOverlay(assessments[0] || { title: c.title, type: 'Mock Test' })}
                                    className="mt-4 w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs flex items-center justify-center gap-1 shadow transition-transform active:scale-95"
                                >
                                    কোর্সে যোগ দিন ➔
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* View 5: Revision & Progress */}
            {(currentTab === 'revision' || currentTab === 'progress') && (
                <div className="flex flex-col gap-6">
                    <div className="p-5 rounded-3xl border border-white/10 bg-[#0b1528] shadow-xl">
                        <h2 className="text-xl md:text-2xl font-black text-white">
                            📊 {currentTab === 'progress' ? 'আমার অগ্রগতি ও বিশ্লেষণ' : 'রিভিশন প্ল্যান'}
                        </h2>
                        <p className="text-xs md:text-sm text-slate-400 mt-1">
                            আপনার প্রতিটি পরীক্ষার স্কোর, দুর্বল বিষয় এবং পরবর্তী রিভিশনের তারিখ
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div className="rounded-3xl border border-white/10 bg-[#0b1528] p-5 shadow-xl text-center flex flex-col items-center justify-center">
                            <span className="text-4xl font-black text-amber-400">72%</span>
                            <span className="text-sm font-bold text-white mt-1">সামগ্রিক নির্ভুলতা</span>
                            <span className="text-xs text-slate-400 mt-1">১২টি মক টেস্ট সম্পন্ন</span>
                        </div>
                        <div className="rounded-3xl border border-white/10 bg-[#0b1528] p-5 shadow-xl text-center flex flex-col items-center justify-center">
                            <span className="text-4xl font-black text-emerald-400">85%</span>
                            <span className="text-sm font-bold text-white mt-1">ইতিহাস ও সংবিধান</span>
                            <span className="text-xs text-slate-400 mt-1">সর্বোচ্চ পারফর্মেন্স ক্যাটাগরি</span>
                        </div>
                        <div className="rounded-3xl border border-white/10 bg-[#0b1528] p-5 shadow-xl text-center flex flex-col items-center justify-center">
                            <span className="text-4xl font-black text-blue-400">7 দিন</span>
                            <span className="text-sm font-bold text-white mt-1">ধারাবাহিক স্টাডি স্ট্রিক</span>
                            <span className="text-xs text-slate-400 mt-1">র‍্যাংক: টপ ১০%</span>
                        </div>
                    </div>
                </div>
            )}

            {/* View 6: Notes Download Vault */}
            {currentTab === 'notes' && (
                <StudioVault />
            )}

            {/* View 7: Studio Production Settings & Controls */}
            {currentTab === 'settings' && (
                <div className="flex flex-col gap-6">
                    <div className="p-5 rounded-3xl border border-white/10 bg-[#0b1528] shadow-xl">
                        <h2 className="text-xl md:text-2xl font-black text-white">
                            ⚙️ স্টুডিও প্রোডাকশন ও ব্রডকাস্ট কন্ট্রোল সেটিংস
                        </h2>
                        <p className="text-xs md:text-sm text-slate-400 mt-1">
                            OBS Studio, YouTube Live, ওয়েবক্যাম, অডিও ফিল্টার এবং 4K রেকর্ডিং সেটআপ
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <StudioCameraAudioMixer />
                        <StudioGraphicsBranding />
                    </div>

                    <div className="mt-4">
                        <StudioBroadcastConsole
                            tests={assessments}
                            onLaunchOverlay={handleLaunchOverlay}
                            onLaunchPlayer={handlePresent}
                        />
                    </div>
                </div>
            )}

            {/* Auto MP4 Video Generator Modal */}
            {exportTarget && (
                <StudioAutoVideoModal
                    test={exportTarget.rawTest}
                    questions={exportTarget.questions}
                    onClose={() => setExportTarget(null)}
                />
            )}

            {/* Studio Pro Player Modal */}
            {active && (
                <StudioPlayer
                    questions={active.questions}
                    test={active.test}
                    theme={theme}
                    recordingQuality={recording}
                    onClose={() => setActive(null)}
                    onThemeChange={setTheme}
                    onRecordingQualityChange={setRecording}
                />
            )}

            {/* Complete PresentationOverlay (with Whiteboard, Camera, TTS, Analytics, Confetti) */}
            {overlayActive && (
                <div className="fixed inset-0 z-[120] overflow-hidden bg-gray-950">
                    <PresentationOverlay
                        questions={overlayActive.questions}
                        classLine={overlayActive.title || 'DeshExam Studio'}
                        chapterName={overlayActive.chapter || overlayActive.title || 'DeshExam Studio'}
                        topicName={overlayActive.topic || overlayActive.type || 'মক টেস্ট'}
                        testLanguage={overlayActive.language}
                        autoStart={true}
                        durationMin={overlayActive.durationMin}
                        totalMarks={overlayActive.totalMarks}
                        negativeMarking={overlayActive.negativeMarking}
                        typeLabel={overlayActive.type || 'Mock Test'}
                        onClose={() => setOverlayActive(null)}
                    />
                </div>
            )}
        </StudioLayout>
    );
}
