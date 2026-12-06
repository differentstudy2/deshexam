'use client';

import React, { useState, useMemo, useEffect, useCallback } from 'react';
import StudioLayout, { StudioNavTab } from './StudioLayout';
import StudioDashboardView from './views/StudioDashboardView';
import StudioMockTestsView from './views/StudioMockTestsView';
import StudioLiveClassView from './views/StudioLiveClassView';
import StudioYouTubeLivePanel from './views/StudioYouTubeLivePanel';
import StudioSettingsView from './views/StudioSettingsView';
import StudioPlayer from './player/StudioPlayer';
import StudioAutoVideoModal from './exporter/StudioAutoVideoModal';
import { DEFAULT_STUDIO_QUESTIONS } from './player/questions';
import PresentationOverlay from '@/components/assessment/PresentationOverlay';
import type { StudioTest } from './player/types';
import {
    getStudioTaxonomyTitle,
    type StudioBgTheme,
    type StudioRecordingQuality,
} from '@/lib/studio';

const VALID_TABS: StudioNavTab[] = ['dashboard', 'mock_tests', 'live_class', 'settings'];

export default function StudioClient({ assessments }: { assessments: any[] }) {
    const [currentTab, setCurrentTab] = useState<StudioNavTab>('dashboard');
    const [search, setSearch] = useState('');
    const [selectedType, setSelectedType] = useState<string>('all');
    const [theme, setTheme] = useState<StudioBgTheme>('grid');
    const [recording, setRecording] = useState<StudioRecordingQuality>('high');

    // Sync active tab with URL query (?tab=...) so refresh & back button preserve tab
    useEffect(() => {
        const readTabFromUrl = () => {
            const params = new URLSearchParams(window.location.search);
            const t = params.get('tab') as StudioNavTab | null;
            if (t && VALID_TABS.includes(t)) {
                setCurrentTab(t);
            } else {
                setCurrentTab('dashboard');
            }
        };
        readTabFromUrl();
        window.addEventListener('popstate', readTabFromUrl);
        return () => window.removeEventListener('popstate', readTabFromUrl);
    }, []);

    const handleSelectTab = useCallback((tab: StudioNavTab) => {
        setCurrentTab(tab);
        if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            if (tab === 'dashboard') {
                url.searchParams.delete('tab');
            } else {
                url.searchParams.set('tab', tab);
            }
            window.history.pushState({}, '', url.toString());
        }
    }, []);

    // Player & Export modal states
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
                (t.subject || '').toLowerCase().includes(q) ||
                (t.chapter || '').toLowerCase().includes(q);
            const matchesType = selectedType === 'all' || (t.type || 'Mock Test') === selectedType;
            return matchesSearch && matchesType;
        });
    }, [assessments, search, selectedType]);

    const taxonomyLine = (test: any, keys: string[]): string | undefined => {
        const parts = keys.map((k) => getStudioTaxonomyTitle(test?.[k])).filter(Boolean);
        return parts.length ? parts.join(' • ') : undefined;
    };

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

    const handlePresent = async (test: any) => {
        const studioTest = toStudioTest(test || {});
        const questions = await resolveTestQuestions(test);
        setActive({ test: studioTest, questions });
    };

    const handleLaunchOverlay = async (test: any) => {
        const questions = await resolveTestQuestions(test);
        setOverlayActive({ ...(test || {}), questions });
    };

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
        <StudioLayout
            currentTab={currentTab}
            onSelectTab={handleSelectTab}
            search={search}
            onSearchChange={(val) => {
                setSearch(val);
                if (val.trim() && currentTab !== 'mock_tests') {
                    handleSelectTab('mock_tests');
                }
            }}
            onQuickAutoVideo={() => handleAutoVideo(filteredTests[0] || assessments[0] || {})}
        >
            {currentTab === 'dashboard' && (
                <StudioDashboardView
                    tests={assessments}
                    onStartTest={handlePresent}
                    onLaunchOverlay={handleLaunchOverlay}
                    onAutoVideo={handleAutoVideo}
                    onSwitchToLive={() => handleSelectTab('live_class')}
                    onSwitchToMockTests={() => handleSelectTab('mock_tests')}
                />
            )}

            {currentTab === 'mock_tests' && (
                <StudioMockTestsView
                    tests={filteredTests}
                    search={search}
                    onSearchChange={setSearch}
                    selectedType={selectedType}
                    onSelectedTypeChange={setSelectedType}
                    loading={isLoadingPlayer}
                    onPresent={handlePresent}
                    onLaunchOverlay={handleLaunchOverlay}
                    onAutoVideo={handleAutoVideo}
                />
            )}

            {currentTab === 'live_class' && (
                <div className="flex flex-col gap-6">
                    <StudioYouTubeLivePanel />
                    <StudioLiveClassView
                        onOpenQuiz={() => handlePresent(assessments[0] || {})}
                        onOpenMockTest={() => handlePresent(assessments[0] || {})}
                    />
                </div>
            )}

            {currentTab === 'settings' && (
                <StudioSettingsView
                    assessments={assessments}
                    onLaunchOverlay={handleLaunchOverlay}
                    onLaunchPlayer={handlePresent}
                />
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

            {/* Complete PresentationOverlay */}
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
