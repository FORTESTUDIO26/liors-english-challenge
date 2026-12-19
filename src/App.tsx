import { lazy, Suspense, type ReactNode } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider, useApp } from './hooks/useApp';
import { AppLayout } from './layouts/AppLayout';
import { Welcome } from './screens/Welcome';
import { Home } from './screens/Home';
import { Spinner, Toasts } from './components/ui';
import { UpdatePrompt } from './components/PwaPrompts';

// screens loaded on demand keep the first load small
const RunScreen = lazy(() => import('./features/runner/RunScreen').then((m) => ({ default: m.RunScreen })));
const Vocab = lazy(() => import('./features/vocabulary/VocabScreens').then((m) => ({ default: m.VocabHome })));
const VocabPage = lazy(() => import('./features/vocabulary/VocabScreens').then((m) => ({ default: m.VocabPageScreen })));
const Flashcards = lazy(() => import('./features/vocabulary/VocabScreens').then((m) => ({ default: m.Flashcards })));
const Spelling = lazy(() => import('./features/vocabulary/VocabScreens').then((m) => ({ default: m.SpellingMenu })));
const Confusables = lazy(() => import('./features/vocabulary/VocabScreens').then((m) => ({ default: m.ConfusablesScreen })));
const Pronouns = lazy(() => import('./features/pronouns/PronounScreens').then((m) => ({ default: m.PronounsHome })));
const Dice = lazy(() => import('./features/pronouns/PronounScreens').then((m) => ({ default: m.DiceGame })));
const Grammar = lazy(() => import('./features/grammar/GrammarScreens').then((m) => ({ default: m.GrammarLesson })));
const Enrichment = lazy(() => import('./features/grammar/GrammarScreens').then((m) => ({ default: m.EnrichmentScreen })));
const Writing = lazy(() => import('./features/writing/WritingScreens').then((m) => ({ default: m.WritingHome })));
const FreeWriting = lazy(() => import('./features/writing/WritingScreens').then((m) => ({ default: m.FreeWriting })));
const Passages = lazy(() => import('./features/listening/PassageScreens').then((m) => ({ default: m.PassageList })));
const Player = lazy(() => import('./features/listening/PassageScreens').then((m) => ({ default: m.PassagePlayer })));
const ExamHub = lazy(() => import('./features/exams/ExamScreens').then((m) => ({ default: m.ExamHub })));
const ExamRun = lazy(() => import('./features/exams/ExamScreens').then((m) => ({ default: m.ExamRun })));
const ExamResult = lazy(() => import('./features/exams/ExamScreens').then((m) => ({ default: m.ExamResult })));
const LearnHub = lazy(() => import('./screens/Hubs').then((m) => ({ default: m.LearnHub })));
const PracticeHub = lazy(() => import('./screens/Hubs').then((m) => ({ default: m.PracticeHub })));
const Mistakes = lazy(() => import('./screens/Hubs').then((m) => ({ default: m.MistakesScreen })));
const Phonics = lazy(() => import('./screens/Hubs').then((m) => ({ default: m.PhonicsScreen })));
const Profile = lazy(() => import('./screens/Profile').then((m) => ({ default: m.ProfileScreen })));
const Achievements = lazy(() => import('./screens/Profile').then((m) => ({ default: m.AchievementsScreen })));
const Lesson = lazy(() => import('./features/lessons/LessonPlayer').then((m) => ({ default: m.LessonScreen })));
const Parents = lazy(() => import('./screens/Parents').then((m) => ({ default: m.ParentsScreen })));

function RequireProfile({ children }: { children: ReactNode }) {
  const { profile } = useApp();
  const loc = useLocation();
  if (!profile) return <Navigate to="/welcome" replace state={{ from: loc.pathname }} />;
  return <>{children}</>;
}

function NotFound() {
  return <Navigate to="/" replace />;
}

function AppRoutes() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="/welcome" element={<Welcome />} />
        <Route
          element={
            <RequireProfile>
              <AppLayout />
            </RequireProfile>
          }
        >
          <Route index element={<Home />} />
          <Route path="learn" element={<LearnHub />} />
          <Route path="practice" element={<PracticeHub />} />
          <Route path="run/:kind" element={<RunScreen />} />
          <Route path="vocab" element={<Vocab />} />
          <Route path="vocab/confusables" element={<Confusables />} />
          <Route path="vocab/:page" element={<VocabPage />} />
          <Route path="vocab/:page/cards" element={<Flashcards />} />
          <Route path="vocab/:page/spelling" element={<Spelling />} />
          <Route path="pronouns" element={<Pronouns />} />
          <Route path="pronouns/dice" element={<Dice />} />
          <Route path="grammar" element={<Grammar />} />
          <Route path="enrichment" element={<Enrichment />} />
          <Route path="phonics" element={<Phonics />} />
          <Route path="writing" element={<Writing />} />
          <Route path="writing/free" element={<FreeWriting />} />
          <Route path="listening" element={<Passages kind="listening" />} />
          <Route path="listening/:id" element={<Player kind="listening" />} />
          <Route path="reading" element={<Passages kind="reading" />} />
          <Route path="reading/:id" element={<Player kind="reading" />} />
          <Route path="mistakes" element={<Mistakes />} />
          <Route path="exam" element={<ExamHub />} />
          <Route path="exam/:id" element={<ExamRun />} />
          <Route path="exam/:id/result" element={<ExamResult />} />
          <Route path="profile" element={<Profile />} />
          <Route path="achievements" element={<Achievements />} />
          <Route path="parents" element={<Parents />} />
          <Route path="lesson/:id" element={<Lesson />} />
          <Route path="*" element={<NotFound />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <AppProvider>
      <HashRouter>
        <AppRoutes />
        <Toasts />
        <UpdatePrompt />
      </HashRouter>
    </AppProvider>
  );
}
