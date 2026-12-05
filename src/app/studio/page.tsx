import React from 'react';
import { Metadata } from 'next';
import StudioClient from '@/components/studio/StudioClient';
import { getAllHardcodedMockTests, getAllHardcodedQuizzes, getAllHardcodedPracticeSets } from '@/lib/hardcoded-loader';
import { getAssessments } from '@/lib/firebase/assessment';
import { serializeTimestamps } from '@/lib/utils';

export const metadata: Metadata = {
    title: 'DeshExam Studio | সঠিক প্রস্তুতি, সফলতার পথে',
    description: 'DeshExam Studio — লাইভ ক্লাস, মক টেস্ট, কোর্সসমূহ ও 4K ভিডিও রেকর্ডিং স্টুডিও।',
};

export const dynamic = 'force-dynamic';

export default async function StudioPage() {
    const hardcodedMockTests = (getAllHardcodedMockTests() || []).map(t => ({ ...t, type: 'Mock Test' }));
    const hardcodedQuizzes = (getAllHardcodedQuizzes() || []).map(t => ({ ...t, type: 'Quiz' }));
    const hardcodedPracticeSets = (getAllHardcodedPracticeSets() || []).map(t => ({ ...t, type: 'Practice Set' }));

    let fbMockTests: any[] = [];
    let fbQuizzes: any[] = [];
    let fbPracticeSets: any[] = [];

    try {
        const [mocks, quizzes, practice] = await Promise.allSettled([
            getAssessments('mockTests'),
            getAssessments('quizzes'),
            getAssessments('practiceSets')
        ]);

        if (mocks.status === 'fulfilled' && Array.isArray(mocks.value)) {
            fbMockTests = mocks.value
                .filter((t: any) => t && t.status !== 'Draft')
                .map((t: any) => ({ ...t, type: 'Mock Test' }));
        }
        if (quizzes.status === 'fulfilled' && Array.isArray(quizzes.value)) {
            fbQuizzes = quizzes.value
                .filter((t: any) => t && t.status !== 'Draft')
                .map((t: any) => ({ ...t, type: 'Quiz' }));
        }
        if (practice.status === 'fulfilled' && Array.isArray(practice.value)) {
            fbPracticeSets = practice.value
                .filter((t: any) => t && t.status !== 'Draft')
                .map((t: any) => ({ ...t, type: 'Practice Set' }));
        }
    } catch (e) {
        console.error('Failed to load assessments from Firebase for studio:', e);
    }

    const combinedMap = new Map<string, any>();

    for (const t of [...fbMockTests, ...fbQuizzes, ...fbPracticeSets]) {
        const key = t.slug || t.id;
        if (key) combinedMap.set(key, t);
    }

    for (const t of [...hardcodedMockTests, ...hardcodedQuizzes, ...hardcodedPracticeSets]) {
        const key = t.slug || t.id;
        if (key && !combinedMap.has(key)) {
            combinedMap.set(key, t);
        }
    }

    const allAssessments = Array.from(combinedMap.values()).filter(t => {
        const qCount = (t.questions && t.questions.length) || (t.questionIds && t.questionIds.length) || t.questionCount || t.totalQuestions || 0;
        return qCount > 0;
    });

    const serializedAssessments = JSON.parse(JSON.stringify(serializeTimestamps(allAssessments)));

    return <StudioClient assessments={serializedAssessments} />;
}
