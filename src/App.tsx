import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookMarked,
  BookOpen,
  BookX,
  CalendarDays,
  CheckSquare,
  Dumbbell,
  FileCheck2,
  FileText,
  FileUp,
  Gavel,
  GraduationCap,
  Home,
  Languages,
  Layers,
  MessageSquare,
  Moon,
  NotebookPen,
  PenTool,
  Scale,
  SearchCheck,
  Sun,
  User,
  Users,
  Wrench,
} from 'lucide-react';
import AboutCreatorSection, {
  CreatorContactInfo,
} from './components/AboutCreatorSection';
import AiChatSection from './components/AiChatSection';
import AnalysisSection from './components/AnalysisSection';
import BrandLogo from './components/BrandLogo';
import CourseSourcesSection from './components/CourseSourcesSection';
import CourtSimulatorSection from './components/CourtSimulatorSection';
import DashboardSection, { LawStatus } from './components/DashboardSection';
import ExamBankPracticeSection from './components/ExamBankPracticeSection';
import FamousJuristsSection from './components/FamousJuristsSection';
import FlashcardsSection from './components/FlashcardsSection';
import FocusReaderView from './components/FocusReaderView';
import LatinDictionarySection from './components/LatinDictionarySection';
import LawBooksLibrarySection from './components/LawBooksLibrarySection';
import LawsSection from './components/LawsSection';
import LearningResourcesSection from './components/LearningResourcesSection';
import MistakesSection from './components/MistakesSection';
import NotesSection, { PersonalNote } from './components/NotesSection';
import NotesUploadSection, {
  GeneratedFlashcardItem,
  GeneratedQuestionItem,
} from './components/NotesUploadSection';
import PlannerSection from './components/PlannerSection';
import QuizSection, { ExamResultRecord } from './components/QuizSection';
import RulingsSection from './components/RulingsSection';
import TemplatesSection from './components/TemplatesSection';
import TermsSection, { TermStatus } from './components/TermsSection';
import TopicPracticeSection, {
  TopicConceptAggregate,
} from './components/TopicPracticeSection';
import WritingWorkshopSection, {
  WritingHistoryEntry,
} from './components/WritingWorkshopSection';
import { LAWS_LIBRARY } from './data/lawsData';
import { BarExamQuestion } from './data/scenariosData';
import { LEGAL_TERMS } from './data/termsData';
import {
  CourtHistoryEntry,
  DailyChallengeState,
  LEITNER_INTERVAL_DAYS,
  LeitnerLevel,
  LeitnerQuestionRecord,
  MistakeEntry,
  SimilarPracticeQuestion,
  WeakPointItem,
} from './types/studyProgress';
import {
  FocusModeProvider,
  useFocusMode,
} from './context/FocusModeContext';
import { toPersianDigits } from './utils/persian';

export type MainTab =
  | 'dashboard'
  | 'terms'
  | 'laws'
  | 'flashcards'
  | 'latin'
  | 'courseSources'
  | 'resources'
  | 'jurists'
  | 'books'
  | 'quiz'
  | 'topicPractice'
  | 'examBankPractice'
  | 'court'
  | 'writing'
  | 'analysis'
  | 'mistakes'
  | 'upload'
  | 'chat'
  | 'notes'
  | 'planner'
  | 'rulings'
  | 'templates'
  | 'about';

type NavGroupId = 'home' | 'study' | 'practice' | 'tools';

interface SectionDef {
  id: MainTab;
  group: NavGroupId;
  label: string;
  shortLabel: string;
  icon: typeof Home;
}

const ALL_SECTIONS: SectionDef[] = [
  { id: 'dashboard', group: 'home', label: 'داشبورد (خانه)', shortLabel: 'داشبورد', icon: Home },

  // گروه مطالعه
  { id: 'terms', group: 'study', label: 'اصطلاحات حقوقی', shortLabel: 'اصطلاحات', icon: BookOpen },
  { id: 'laws', group: 'study', label: 'کتابخانه قوانین', shortLabel: 'قوانین', icon: Scale },
  { id: 'flashcards', group: 'study', label: 'فلش‌کارت هوشمند', shortLabel: 'فلش‌کارت', icon: Layers },
  { id: 'latin', group: 'study', label: 'واژه‌نامه لاتین', shortLabel: 'لاتین', icon: Languages },
  { id: 'courseSources', group: 'study', label: 'کتابخانه منابع درسی', shortLabel: 'منابع درسی', icon: BookMarked },

  // گروه تمرین
  { id: 'quiz', group: 'practice', label: 'آزمون شبیه‌ساز', shortLabel: 'آزمون', icon: CheckSquare },
  { id: 'topicPractice', group: 'practice', label: 'تمرین موضوعی', shortLabel: 'تمرین موضوعی', icon: BarChart3 },
  { id: 'examBankPractice', group: 'practice', label: 'تمرین آزمون', shortLabel: 'تمرین آزمون', icon: FileCheck2 },
  { id: 'court', group: 'practice', label: 'شبیه‌سازی دادگاه', shortLabel: 'دادگاه', icon: Gavel },
  { id: 'writing', group: 'practice', label: 'کارگاه نگارش', shortLabel: 'کارگاه نگارش', icon: PenTool },
  { id: 'analysis', group: 'practice', label: 'تحلیل حقوقی', shortLabel: 'تحلیل', icon: SearchCheck },
  { id: 'mistakes', group: 'practice', label: 'دفتر اشتباهات', shortLabel: 'دفتر اشتباهات', icon: BookX },

  // گروه ابزار و کتابخانه
  { id: 'resources', group: 'tools', label: 'منابع من', shortLabel: 'منابع من', icon: GraduationCap },
  { id: 'jurists', group: 'tools', label: 'حقوقدانان مشهور', shortLabel: 'حقوقدانان مشهور', icon: Users },
  { id: 'books', group: 'tools', label: 'کتابخانه کتاب‌های حقوقی', shortLabel: 'کتابخانه کتاب‌ها', icon: BookOpen },
  { id: 'upload', group: 'tools', label: 'آپلود جزوه', shortLabel: 'آپلود جزوه', icon: FileUp },
  { id: 'chat', group: 'tools', label: 'پرسش و پاسخ', shortLabel: 'چت حقوقی', icon: MessageSquare },
  { id: 'notes', group: 'tools', label: 'یادداشت من', shortLabel: 'یادداشت', icon: NotebookPen },
  { id: 'planner', group: 'tools', label: 'برنامه هفتگی', shortLabel: 'برنامه', icon: CalendarDays },
  { id: 'rulings', group: 'tools', label: 'آرای وحدت رویه', shortLabel: 'آرای دیوان', icon: Gavel },
  { id: 'templates', group: 'tools', label: 'قرارداد و دادخواست', shortLabel: 'قرارداد و دادخواست', icon: FileText },
  { id: 'about', group: 'tools', label: 'درباره سازنده', shortLabel: 'درباره سازنده', icon: User },
];

const NAV_GROUPS: {
  id: NavGroupId;
  label: string;
  defaultTab: MainTab;
  icon: typeof Home;
}[] = [
  { id: 'home', label: 'خانه', defaultTab: 'dashboard', icon: Home },
  { id: 'study', label: 'مطالعه', defaultTab: 'terms', icon: BookOpen },
  { id: 'practice', label: 'تمرین', defaultTab: 'quiz', icon: Dumbbell },
  { id: 'tools', label: 'ابزار', defaultTab: 'upload', icon: Wrench },
];

const STORAGE_KEYS = {
  termStatuses: 'hamrah_term_statuses_v2',
  legacyStatuses: 'hoghoogh_term_statuses_v1',
  lawStatuses: 'hamrah_law_statuses_v2',
  examHistory: 'hamrah_exam_history_v2',
  srWeights: 'hamrah_sr_weights_v2',
  notes: 'hoghoogh_personal_notes_v1',
  courses: 'hoghoogh_planner_courses_v1',
  completedDays: 'hoghoogh_planner_done_v1',
  darkMode: 'hamrah_dark_mode_v2',
  customQuizQuestions: 'hamrah_custom_quiz_v1',
  customFlashcards: 'hamrah_custom_flashcards_v1',
  writingHistory: 'hamrah_writing_history_v1',
  leitnerMap: 'hamrah_leitner_v1',
  mistakes: 'hamrah_mistakes_v1',
  courtHistory: 'hamrah_court_history_v1',
  weakPoints: 'hamrah_weak_points_v1',
  topicStats: 'hamrah_topic_stats_v1',
  creatorContact: 'hamrah_creator_contact_v1',
  dailyChallenge: 'hamrah_daily_challenge_v1',
};

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateKey(date = new Date()): string {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(prev);
}

function getLocalDayIndex(date = new Date()): number {
  return Math.floor(
    new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() /
      86400000
  );
}

function pickDailyItems(
  dayIndex: number,
  termStatuses: Record<string, TermStatus>,
  lawStatuses: Record<string, LawStatus>
): { termId: string; lawId: string } {
  const unlearnedTerms = LEGAL_TERMS.filter(
    (t) => termStatuses[t.id] !== 'learned'
  );
  const termPool = unlearnedTerms.length > 0 ? unlearnedTerms : LEGAL_TERMS;
  const pickedTerm = termPool[(dayIndex * 7) % termPool.length] ?? LEGAL_TERMS[0];

  const shortLawsBase = LAWS_LIBRARY.filter((l) => l.simpleText.length <= 210);
  const shortPool =
    shortLawsBase.length > 0
      ? shortLawsBase
      : [...LAWS_LIBRARY]
          .sort((a, b) => a.simpleText.length - b.simpleText.length)
          .slice(0, Math.max(10, Math.ceil(LAWS_LIBRARY.length / 2)));
  const unreviewedShort = shortPool.filter(
    (l) => lawStatuses[l.id] !== 'reviewed'
  );
  const lawPool = unreviewedShort.length > 0 ? unreviewedShort : shortPool;
  const pickedLaw = lawPool[(dayIndex * 5) % lawPool.length] ?? LAWS_LIBRARY[0];

  return { termId: pickedTerm.id, lawId: pickedLaw.id };
}

function syncDailyChallengeForToday(
  raw: Partial<DailyChallengeState> | null,
  termStatuses: Record<string, TermStatus>,
  lawStatuses: Record<string, LawStatus>
): DailyChallengeState {
  const now = new Date();
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getYesterdayDateKey(now);
  const dayIndex = getLocalDayIndex(now);

  const lastCompletedDate = raw?.lastCompletedDate ?? null;
  const isStreakAlive =
    lastCompletedDate === todayKey || lastCompletedDate === yesterdayKey;
  const normalizedStreak = isStreakAlive ? raw?.streakCount ?? 0 : 0;

  if (raw && raw.todayDate === todayKey && raw.todayTermId && raw.todayLawId) {
    const validTerm = LEGAL_TERMS.some((t) => t.id === raw.todayTermId);
    const validLaw = LAWS_LIBRARY.some((l) => l.id === raw.todayLawId);
    if (validTerm && validLaw) {
      return {
        streakCount: normalizedStreak,
        totalPoints: raw.totalPoints ?? 0,
        lastCompletedDate,
        completedDates: raw.completedDates ?? [],
        todayDate: todayKey,
        todayTermId: raw.todayTermId,
        todayLawId: raw.todayLawId,
        todayTermDone: Boolean(raw.todayTermDone),
        todayLawDone: Boolean(raw.todayLawDone),
      };
    }
  }

  const picked = pickDailyItems(dayIndex, termStatuses, lawStatuses);
  return {
    streakCount: normalizedStreak,
    totalPoints: raw?.totalPoints ?? 0,
    lastCompletedDate,
    completedDates: raw?.completedDates ?? [],
    todayDate: todayKey,
    todayTermId: picked.termId,
    todayLawId: picked.lawId,
    todayTermDone: false,
    todayLawDone: false,
  };
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore storage quota errors */
  }
}

function AppShell({
  darkMode,
  setDarkMode,
}: {
  darkMode: boolean;
  setDarkMode: React.Dispatch<React.SetStateAction<boolean>>;
}) {
  const { isFocusOpen } = useFocusMode();
  const [activeTab, setActiveTab] = useState<MainTab>('dashboard');
  const [focusedTermId, setFocusedTermId] = useState<string | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const [termStatuses, setTermStatuses] = useState<Record<string, TermStatus>>(() => {
    const current = loadJson<Record<string, TermStatus> | null>(
      STORAGE_KEYS.termStatuses,
      null
    );
    if (current) return current;
    return loadJson<Record<string, TermStatus>>(STORAGE_KEYS.legacyStatuses, {});
  });

  const [lawStatuses, setLawStatuses] = useState<Record<string, LawStatus>>(() =>
    loadJson(STORAGE_KEYS.lawStatuses, {})
  );

  const [examHistory, setExamHistory] = useState<ExamResultRecord[]>(() =>
    loadJson(STORAGE_KEYS.examHistory, [])
  );

  const [srWeights, setSrWeights] = useState<Record<string, number>>(() =>
    loadJson(STORAGE_KEYS.srWeights, {})
  );

  const [notes, setNotes] = useState<PersonalNote[]>(() => {
    const raw = loadJson<PersonalNote[]>(STORAGE_KEYS.notes, []);
    return raw.map((n) => ({
      ...n,
      refType: n.refType || 'none',
      refId: n.refId || '',
    }));
  });

  const [selectedCourses, setSelectedCourses] = useState<string[]>(() =>
    loadJson(STORAGE_KEYS.courses, ['madani1', 'moghaddameh', 'madani3'])
  );

  const [completedDays, setCompletedDays] = useState<Record<string, boolean>>(() =>
    loadJson(STORAGE_KEYS.completedDays, {})
  );

  const [customQuizQuestions, setCustomQuizQuestions] = useState<
    GeneratedQuestionItem[]
  >(() => loadJson(STORAGE_KEYS.customQuizQuestions, []));

  const [customFlashcards, setCustomFlashcards] = useState<
    GeneratedFlashcardItem[]
  >(() => loadJson(STORAGE_KEYS.customFlashcards, []));

  const [writingHistory, setWritingHistory] = useState<WritingHistoryEntry[]>(() =>
    loadJson(STORAGE_KEYS.writingHistory, [])
  );

  const [leitnerMap, setLeitnerMap] = useState<
    Record<string, LeitnerQuestionRecord>
  >(() => loadJson(STORAGE_KEYS.leitnerMap, {}));

  const [mistakes, setMistakes] = useState<MistakeEntry[]>(() =>
    loadJson(STORAGE_KEYS.mistakes, [])
  );

  const [courtHistory, setCourtHistory] = useState<CourtHistoryEntry[]>(() =>
    loadJson(STORAGE_KEYS.courtHistory, [])
  );

  const [weakPoints, setWeakPoints] = useState<WeakPointItem[]>(() =>
    loadJson(STORAGE_KEYS.weakPoints, [])
  );

  const [topicConceptStats, setTopicConceptStats] = useState<
    Record<string, TopicConceptAggregate>
  >(() => loadJson(STORAGE_KEYS.topicStats, {}));

  const [creatorContact, setCreatorContact] = useState<CreatorContactInfo>(() =>
    loadJson(STORAGE_KEYS.creatorContact, { email: '', telegram: '' })
  );

  const [dailyChallenge, setDailyChallenge] = useState<DailyChallengeState>(() => {
    const saved = loadJson<Partial<DailyChallengeState> | null>(
      STORAGE_KEYS.dailyChallenge,
      null
    );
    return syncDailyChallengeForToday(saved, termStatuses, lawStatuses);
  });

  const [lastTabByGroup, setLastTabByGroup] = useState<Record<NavGroupId, MainTab>>({
    home: 'dashboard',
    study: 'terms',
    practice: 'quiz',
    tools: 'upload',
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveJson(STORAGE_KEYS.darkMode, darkMode);
  }, [darkMode]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.termStatuses, termStatuses);
  }, [termStatuses]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.lawStatuses, lawStatuses);
  }, [lawStatuses]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.examHistory, examHistory);
  }, [examHistory]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.srWeights, srWeights);
  }, [srWeights]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.notes, notes);
  }, [notes]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.courses, selectedCourses);
  }, [selectedCourses]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.completedDays, completedDays);
  }, [completedDays]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.customQuizQuestions, customQuizQuestions);
  }, [customQuizQuestions]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.customFlashcards, customFlashcards);
  }, [customFlashcards]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.writingHistory, writingHistory);
  }, [writingHistory]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.leitnerMap, leitnerMap);
  }, [leitnerMap]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.mistakes, mistakes);
  }, [mistakes]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.courtHistory, courtHistory);
  }, [courtHistory]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.weakPoints, weakPoints);
  }, [weakPoints]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.topicStats, topicConceptStats);
  }, [topicConceptStats]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.creatorContact, creatorContact);
  }, [creatorContact]);

  useEffect(() => {
    saveJson(STORAGE_KEYS.dailyChallenge, dailyChallenge);
  }, [dailyChallenge]);

  const activeSection = ALL_SECTIONS.find((s) => s.id === activeTab)!;
  const activeGroup = activeSection.group;
  const currentGroupSubTabs = ALL_SECTIONS.filter(
    (s) => s.group === activeGroup && s.group !== 'home'
  );

  const switchTab = (tab: MainTab) => {
    const target = ALL_SECTIONS.find((s) => s.id === tab);
    if (target) {
      setLastTabByGroup((prev) => ({ ...prev, [target.group]: tab }));
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectGroup = (groupId: NavGroupId) => {
    const targetTab = lastTabByGroup[groupId];
    switchTab(targetTab);
  };

  const handleToggleTermStatus = (id: string, nextStatus: TermStatus) => {
    setTermStatuses((prev) => {
      const next = { ...prev };
      if (next[id] === nextStatus) {
        delete next[id];
      } else {
        next[id] = nextStatus;
      }
      return next;
    });
  };

  const handleMarkTermLearned = (id: string) => {
    setTermStatuses((prev) => ({ ...prev, [id]: 'learned' }));
  };

  const handleToggleLawStatus = (id: string, nextStatus: LawStatus) => {
    setLawStatuses((prev) => {
      const next = { ...prev };
      if (next[id] === nextStatus) {
        delete next[id];
      } else {
        next[id] = nextStatus;
      }
      return next;
    });
  };

  const handleMarkLawReviewed = (id: string) => {
    setLawStatuses((prev) => ({ ...prev, [id]: 'reviewed' }));
  };

  const handleJumpToTerm = (termId: string) => {
    setFocusedTermId(termId);
    switchTab('terms');
  };

  const handleRecordExam = (record: ExamResultRecord) => {
    setExamHistory((prev) => [record, ...prev].slice(0, 20));
  };

  const handleUpdateSrWeight = (cardId: string, known: boolean) => {
    setSrWeights((prev) => {
      const cur = prev[cardId] ?? 0;
      const nextVal = known ? Math.max(0, cur - 1) : Math.min(5, cur + 2);
      return { ...prev, [cardId]: nextVal };
    });
  };

  const handleSaveNote = (
    payload: Omit<PersonalNote, 'id' | 'updatedAt'>,
    editId?: string
  ) => {
    const nowLabel = new Date().toLocaleDateString('fa-IR');
    if (editId) {
      setNotes((prev) =>
        prev.map((n) =>
          n.id === editId ? { ...n, ...payload, updatedAt: nowLabel } : n
        )
      );
    } else {
      const newNote: PersonalNote = {
        id: `note_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        ...payload,
        updatedAt: nowLabel,
      };
      setNotes((prev) => [newNote, ...prev]);
    }
  };

  const handleDeleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const handleToggleCourse = (courseId: string) => {
    setSelectedCourses((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const handleToggleDayDone = (dayId: string) => {
    setCompletedDays((prev) => ({ ...prev, [dayId]: !prev[dayId] }));
  };

  const handleSaveGeneratedStudyBundle = (payload: {
    questions: GeneratedQuestionItem[];
    flashcards: GeneratedFlashcardItem[];
  }) => {
    setCustomQuizQuestions((prev) => [...payload.questions, ...prev].slice(0, 80));
    setCustomFlashcards((prev) => [...payload.flashcards, ...prev].slice(0, 80));
  };

  const handleSaveWritingEntry = (entry: WritingHistoryEntry) => {
    setWritingHistory((prev) => [entry, ...prev].slice(0, 40));
  };

  const handleDeleteWritingEntry = (id: string) => {
    setWritingHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRecordMistake = (
    payload: Omit<MistakeEntry, 'wrongCount' | 'recordedAt'>
  ) => {
    const nowLabel = new Date().toLocaleDateString('fa-IR');
    setMistakes((prev) => {
      const existingIdx = prev.findIndex((m) => m.id === payload.id);
      if (existingIdx >= 0) {
        const existing = prev[existingIdx];
        const updated: MistakeEntry = {
          ...existing,
          ...payload,
          wrongCount: existing.wrongCount + 1,
          recordedAt: nowLabel,
        };
        return [updated, ...prev.filter((_, i) => i !== existingIdx)];
      }
      const created: MistakeEntry = {
        ...payload,
        wrongCount: 1,
        recordedAt: nowLabel,
      };
      return [created, ...prev].slice(0, 80);
    });
  };

  const handleRecordQuizAttempt = (
    results: Array<{
      question: BarExamQuestion;
      chosenIndex: number | undefined;
      isCorrect: boolean;
    }>
  ) => {
    const now = Date.now();
    const DAY_MS = 24 * 60 * 60 * 1000;

    setLeitnerMap((prev) => {
      const next = { ...prev };
      results.forEach(({ question, isCorrect }) => {
        const current = next[question.id];
        const curLevel: LeitnerLevel = current ? current.level : 1;
        const nextLevel: LeitnerLevel = isCorrect
          ? (Math.min(5, (current ? curLevel : 0) + 1) as LeitnerLevel)
          : 1;
        const intervalDays = LEITNER_INTERVAL_DAYS[nextLevel];

        next[question.id] = {
          questionId: question.id,
          question: question.question,
          options: question.options,
          correctIndex: question.correctIndex,
          explanation: question.explanation,
          source: question.source,
          level: nextLevel,
          nextReviewAt: now + intervalDays * DAY_MS,
          lastReviewedAt: now,
        };
      });
      return next;
    });

    // ثبت همه پاسخ‌های غلط در دفتر اشتباهات
    results.forEach(({ question, chosenIndex, isCorrect }) => {
      if (!isCorrect && chosenIndex !== undefined) {
        handleRecordMistake({
          id: `quiz:${question.id}`,
          origin: 'آزمونک',
          sourceRef: question.source,
          question: question.question,
          chosenAnswer: question.options[chosenIndex] || 'گزینه نامشخص',
          correctAnswer: question.options[question.correctIndex] || '',
          ruleExplanation: question.explanation,
        });
      }
    });
  };

  const handleUpdateMistakeAnalysis = (
    id: string,
    payload: { mistakeReason: string; similarQuestion: SimilarPracticeQuestion }
  ) => {
    setMistakes((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...payload } : m))
    );
  };

  const handleMasterMistake = (id: string) => {
    setMistakes((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSaveCourtEntry = (entry: CourtHistoryEntry) => {
    setCourtHistory((prev) => [entry, ...prev].slice(0, 30));
  };

  const handleDeleteCourtEntry = (id: string) => {
    setCourtHistory((prev) => prev.filter((item) => item.id !== id));
  };

  const handleRecordTopicResults = (
    results: Array<{ concept: string; isCorrect: boolean }>
  ) => {
    setTopicConceptStats((prev) => {
      const next = { ...prev };
      results.forEach(({ concept, isCorrect }) => {
        const cur = next[concept] ?? { correct: 0, total: 0 };
        next[concept] = {
          correct: cur.correct + (isCorrect ? 1 : 0),
          total: cur.total + 1,
        };
      });
      return next;
    });
  };

  const handleAddWeakPoint = (item: WeakPointItem) => {
    setWeakPoints((prev) =>
      prev.some((w) => w.id === item.id) ? prev : [item, ...prev].slice(0, 50)
    );
  };

  const handleRemoveWeakPoint = (id: string) => {
    setWeakPoints((prev) => prev.filter((w) => w.id !== id));
  };

  const handleCompleteDailyChallengeStep = (step: 'term' | 'law') => {
    const now = new Date();
    const todayKey = getLocalDateKey(now);
    const yesterdayKey = getYesterdayDateKey(now);

    setDailyChallenge((prev) => {
      const current = syncDailyChallengeForToday(prev, termStatuses, lawStatuses);
      const nextTermDone = step === 'term' ? true : current.todayTermDone;
      const nextLawDone = step === 'law' ? true : current.todayLawDone;

      if (step === 'term') {
        setTermStatuses((ts) => ({ ...ts, [current.todayTermId]: 'learned' }));
      } else {
        setLawStatuses((ls) => ({ ...ls, [current.todayLawId]: 'reviewed' }));
      }

      const bothDone = nextTermDone && nextLawDone;
      const alreadyAwardedToday = current.lastCompletedDate === todayKey;

      if (bothDone && !alreadyAwardedToday) {
        const nextStreak =
          current.lastCompletedDate === yesterdayKey
            ? current.streakCount + 1
            : 1;
        return {
          ...current,
          todayTermDone: nextTermDone,
          todayLawDone: nextLawDone,
          streakCount: nextStreak,
          totalPoints: current.totalPoints + 10,
          lastCompletedDate: todayKey,
          completedDates: [
            todayKey,
            ...current.completedDates.filter((d) => d !== todayKey),
          ].slice(0, 60),
        };
      }

      return {
        ...current,
        todayTermDone: nextTermDone,
        todayLawDone: nextLawDone,
      };
    });
  };

  const learnedTermsCount = LEGAL_TERMS.filter(
    (t) => termStatuses[t.id] === 'learned'
  ).length;
  const reviewedLawsCount = LAWS_LIBRARY.filter(
    (l) => lawStatuses[l.id] === 'reviewed'
  ).length;

  return (
    <>
      <FocusReaderView />
      <div
        aria-hidden={isFocusOpen}
        className={
          isFocusOpen
            ? 'hidden'
            : 'legal-shell relative min-h-dvh pb-[calc(68px+env(safe-area-inset-bottom,0px)+18px)] lg:pb-8'
        }
      >
        {/* الگوی بسیار محو ستون‌های دادگاه و ترازو با شفافیت ۳٪ در پس‌زمینه */}
        <div
          aria-hidden="true"
          className="justice-watermark pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden"
        >
          <svg
            viewBox="0 0 360 280"
            className="h-[520px] w-[520px] text-[#1B2A4A] dark:text-[#C9A96E]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.35"
          >
            {/* سنتوری و پایه ستون‌های دادگاه */}
            <path d="M38 66 L180 22 L322 66 Z" />
            <line x1="46" y1="74" x2="314" y2="74" />
            <line x1="34" y1="248" x2="326" y2="248" />
            <line x1="48" y1="238" x2="312" y2="238" />
            {/* ستون چپ */}
            <rect x="64" y="74" width="22" height="164" />
            <line x1="71" y1="80" x2="71" y2="232" />
            <line x1="79" y1="80" x2="79" y2="232" />
            {/* ستون راست */}
            <rect x="274" y="74" width="22" height="164" />
            <line x1="281" y1="80" x2="281" y2="232" />
            <line x1="289" y1="80" x2="289" y2="232" />
            {/* ترازوی عدالت در مرکز */}
            <line x1="180" y1="88" x2="180" y2="224" />
            <line x1="148" y1="224" x2="212" y2="224" />
            <line x1="126" y1="114" x2="234" y2="114" />
            <circle cx="180" cy="95" r="6" />
            <path d="M126 114 L110 162 L142 162 Z" />
            <path d="M106 162 Q126 178 146 162" />
            <path d="M234 114 L218 162 L250 162 Z" />
            <path d="M214 162 Q234 178 254 162" />
          </svg>
        </div>

        {/* هدر رسمی سرمه‌ای تیره با خط طلایی ۲px */}
        <header className="sticky top-0 z-30 h-16 border-b-2 border-[#C9A96E] bg-[#1B2A4A] shadow-[0_2px_8px_rgba(0,0,0,0.08)] dark:bg-[#0D1B2A] dark:shadow-none">
          <div className="mx-auto flex h-full max-w-[1000px] items-center justify-between gap-3 px-4">
            <button
              type="button"
              onClick={() => switchTab('dashboard')}
              className="flex shrink-0 items-center transition-opacity hover:opacity-90"
            >
              <BrandLogo variant="header" />
            </button>

            <div className="flex items-center gap-2.5 sm:gap-3">
              {/* نوار پیشرفت دایره‌ای بسیار کوچک برای اصطلاحات یادگرفته‌شده */}
              <button
                type="button"
                onClick={() => switchTab('terms')}
                title={`اصطلاحات یادگرفته‌شده: ${toPersianDigits(learnedTermsCount)} از ${toPersianDigits(LEGAL_TERMS.length)}`}
                aria-label={`پیشرفت اصطلاحات: ${toPersianDigits(learnedTermsCount)} از ${toPersianDigits(LEGAL_TERMS.length)} اصطلاح یادگرفته‌شده`}
                className="flex items-center gap-1.5 rounded-full px-1.5 py-1 transition-colors hover:bg-white/10"
              >
                <svg
                  viewBox="0 0 28 28"
                  className="h-6 w-6 -rotate-90"
                  aria-hidden="true"
                >
                  <circle
                    cx="14"
                    cy="14"
                    r="11"
                    fill="none"
                    stroke="rgba(201, 169, 110, 0.24)"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="14"
                    cy="14"
                    r="11"
                    fill="none"
                    stroke="#C9A96E"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 11}
                    strokeDashoffset={
                      2 *
                      Math.PI *
                      11 *
                      (1 -
                        (LEGAL_TERMS.length > 0
                          ? learnedTermsCount / LEGAL_TERMS.length
                          : 0))
                    }
                    className="transition-[stroke-dashoffset] duration-300 ease-out"
                  />
                </svg>
                <span className="tabular-nums text-[11px] font-bold text-white/90">
                  {toPersianDigits(learnedTermsCount)}
                  <span className="text-white/55">/{toPersianDigits(LEGAL_TERMS.length)}</span>
                </span>
              </button>

              <button
                type="button"
                onClick={() => switchTab('about')}
                className="truncate text-[13px] font-medium text-[#C9A96E] transition-opacity hover:underline"
              >
                بنیامین انصاری
              </button>

              <button
                type="button"
                onClick={() => setDarkMode((prev) => !prev)}
                aria-label={darkMode ? 'تغییر به حالت روشن' : 'تغییر به حالت تاریک'}
                title={darkMode ? 'حالت روشن' : 'حالت تاریک'}
                className="flex h-9 w-9 items-center justify-center rounded-[10px] border border-[#C9A96E]/35 text-[#C9A96E] transition-colors hover:bg-white/10"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </header>

        {/* بدنه اصلی با حداکثر عرض ۷۲۰px وسط‌چین */}
        <div className="relative z-10 mx-auto flex max-w-[1000px] justify-center gap-6 px-4 pt-5">
          <aside
            aria-label="فهرست بخش‌های برنامه"
            className="hidden w-[228px] shrink-0 lg:block"
          >
            <nav className="sticky top-[80px] space-y-3 rounded-[16px] border border-[rgba(201,169,110,0.28)] bg-white p-3.5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:bg-[#1E1E1E] dark:shadow-none">
              {NAV_GROUPS.map((grp) => {
                const items = ALL_SECTIONS.filter((s) => s.group === grp.id);
                return (
                  <div key={grp.id}>
                    <div className="mb-1 px-2 text-[11px] font-bold tracking-[0.3px] text-[#6B6B6B] dark:text-[#A3A3A3]">
                      {grp.label}
                    </div>
                    <div className="space-y-0.5">
                      {items.map((sec) => {
                        const Icon = sec.icon;
                        const active = activeTab === sec.id;
                        return (
                          <button
                            key={sec.id}
                            type="button"
                            onClick={() => switchTab(sec.id)}
                            className={`flex min-h-[38px] w-full items-center gap-2.5 rounded-[10px] px-3 text-right text-xs font-medium transition-colors ${
                              active
                                ? 'border-r-2 border-[#C9A96E] bg-[#F5F3EE] font-bold text-[#1B2A4A] dark:bg-[#262626] dark:text-[#C9A96E]'
                                : 'text-[#6B6B6B] hover:bg-[#F5F3EE] hover:text-[#1B2A4A] dark:text-[#A3A3A3] dark:hover:bg-[#262626] dark:hover:text-[#E0E0E0]'
                            }`}
                          >
                            <Icon className="h-4 w-4 shrink-0" />
                            <span className="truncate">{sec.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </nav>
          </aside>

          <main className="min-w-0 w-full max-w-[720px] flex-1 space-y-6 pb-6">
          {/* خط نازک طلایی ۱px به عنوان جداکننده ظریف در بالای هر صفحه */}
          <div
            aria-hidden="true"
            className="h-px w-full bg-gradient-to-l from-transparent via-[#C9A96E]/65 to-transparent"
          />

          {/* زیرمنوی هر گروه (مطالعه / تمرین / ابزار) با خط طلایی زیر تب فعال */}
          {currentGroupSubTabs.length > 0 && (
            <div
              aria-label="زیرمنوی بخش"
              className="flex gap-1 overflow-x-auto rounded-[16px] border border-[rgba(201,169,110,0.28)] bg-white p-1.5 shadow-[0_2px_8px_rgba(0,0,0,0.04)] dark:bg-[#1E1E1E] dark:shadow-none"
            >
              {currentGroupSubTabs.map((sub) => {
                const Icon = sub.icon;
                const active = activeTab === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => switchTab(sub.id)}
                    className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-[10px] px-3 text-xs transition-colors ${
                      active
                        ? 'tab-gold-underline bg-[#F5F3EE] font-bold text-[#1B2A4A] dark:bg-[#262626] dark:text-[#C9A96E]'
                        : 'font-medium text-[#6B6B6B] hover:bg-[#F5F3EE] hover:text-[#1B2A4A] dark:text-[#A3A3A3] dark:hover:bg-[#262626] dark:hover:text-[#E0E0E0]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="whitespace-nowrap">{sub.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          )}

          {activeTab === 'dashboard' && (
            <DashboardSection
              termStatuses={termStatuses}
              lawStatuses={lawStatuses}
              examHistory={examHistory}
              weeklyCompletedDays={completedDays}
              weakPoints={weakPoints}
              dailyChallenge={dailyChallenge}
              onCompleteDailyStep={handleCompleteDailyChallengeStep}
              onRemoveWeakPoint={handleRemoveWeakPoint}
              onMarkTermLearned={handleMarkTermLearned}
              onMarkLawReviewed={handleMarkLawReviewed}
              onNavigate={(tab) => switchTab(tab)}
            />
          )}

          {activeTab === 'terms' && (
            <TermsSection
              statuses={termStatuses}
              focusedTermId={focusedTermId}
              onClearFocus={() => setFocusedTermId(null)}
              onToggleStatus={handleToggleTermStatus}
            />
          )}

          {activeTab === 'laws' && (
            <LawsSection
              lawStatuses={lawStatuses}
              onToggleLawStatus={handleToggleLawStatus}
              onJumpToTerm={handleJumpToTerm}
            />
          )}

          {activeTab === 'analysis' && (
            <AnalysisSection
              onJumpToTerm={handleJumpToTerm}
              onRecordMistake={handleRecordMistake}
            />
          )}

          {activeTab === 'quiz' && (
            <QuizSection
              examHistory={examHistory}
              customQuestions={customQuizQuestions}
              leitnerMap={leitnerMap}
              mistakesCount={mistakes.length}
              onRecordExam={handleRecordExam}
              onRecordQuizAttempt={handleRecordQuizAttempt}
              onGoToMistakes={() => switchTab('mistakes')}
            />
          )}

          {activeTab === 'topicPractice' && (
            <TopicPracticeSection
              weakPoints={weakPoints}
              conceptStats={topicConceptStats}
              onRecordTopicResults={handleRecordTopicResults}
              onAddWeakPoint={handleAddWeakPoint}
            />
          )}

          {activeTab === 'examBankPractice' && <ExamBankPracticeSection />}

          {activeTab === 'courseSources' && <CourseSourcesSection />}

          {activeTab === 'court' && (
            <CourtSimulatorSection
              history={courtHistory}
              onSaveEntry={handleSaveCourtEntry}
              onDeleteEntry={handleDeleteCourtEntry}
            />
          )}

          {activeTab === 'mistakes' && (
            <MistakesSection
              mistakes={mistakes}
              onUpdateMistakeAnalysis={handleUpdateMistakeAnalysis}
              onMasterMistake={handleMasterMistake}
              onGoToQuiz={() => switchTab('quiz')}
            />
          )}

          {activeTab === 'writing' && (
            <WritingWorkshopSection
              history={writingHistory}
              onSaveEntry={handleSaveWritingEntry}
              onDeleteEntry={handleDeleteWritingEntry}
            />
          )}

          {activeTab === 'flashcards' && (
            <FlashcardsSection
              termStatuses={termStatuses}
              srWeights={srWeights}
              customFlashcards={customFlashcards}
              onUpdateSrWeight={handleUpdateSrWeight}
              onGoToTerms={() => switchTab('terms')}
            />
          )}

          {activeTab === 'latin' && <LatinDictionarySection />}

          {activeTab === 'resources' && (
            <LearningResourcesSection
              onOpenJurists={() => switchTab('jurists')}
              onOpenBooks={() => {
                setSelectedBookId(null);
                switchTab('books');
              }}
            />
          )}

          {activeTab === 'jurists' && (
            <FamousJuristsSection
              onOpenBookDetail={(bookId) => {
                setSelectedBookId(bookId);
                switchTab('books');
              }}
            />
          )}

          {activeTab === 'books' && (
            <LawBooksLibrarySection
              selectedBookId={selectedBookId}
              onSelectBook={setSelectedBookId}
              onBackToJurists={() => switchTab('jurists')}
            />
          )}

          {activeTab === 'upload' && (
            <NotesUploadSection
              savedQuestionsCount={customQuizQuestions.length}
              savedFlashcardsCount={customFlashcards.length}
              onSaveToApp={handleSaveGeneratedStudyBundle}
              onGoToQuiz={() => switchTab('quiz')}
              onGoToFlashcards={() => switchTab('flashcards')}
            />
          )}

          {activeTab === 'notes' && (
            <NotesSection
              notes={notes}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
            />
          )}

          {activeTab === 'planner' && (
            <PlannerSection
              selectedCourses={selectedCourses}
              onToggleCourse={handleToggleCourse}
              completedDays={completedDays}
              onToggleDayDone={handleToggleDayDone}
              onResetWeekProgress={() => setCompletedDays({})}
              onJumpToTab={(t) => switchTab(t)}
            />
          )}

          {activeTab === 'chat' && <AiChatSection />}

          {activeTab === 'rulings' && <RulingsSection />}

          {activeTab === 'templates' && <TemplatesSection />}

          {activeTab === 'about' && (
            <AboutCreatorSection
              contactInfo={creatorContact}
              onSaveContact={setCreatorContact}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((prev) => !prev)}
            />
          )}
        </main>
      </div>

      {/* فوتر باریک و لوکس در پایین همه صفحات */}
      <footer className="relative z-10 mx-auto mt-6 max-w-[720px] px-4 pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(201,169,110,0.4)] pt-4 text-xs text-[#6B6B6B] dark:text-[#A3A3A3]">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <button
              type="button"
              onClick={() => switchTab('dashboard')}
              className="transition-opacity hover:opacity-85"
            >
              <BrandLogo variant="footer" />
            </button>
            <span aria-hidden="true" className="text-[#C9A96E]">·</span>
            <span>ساخته‌شده توسط بنیامین انصاری — © ۱۴۰۵</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => switchTab('about')}
              className="font-semibold text-[#1B2A4A] hover:underline dark:text-[#C9A96E]"
            >
              درباره سازنده
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('about');
                setLastTabByGroup((prev) => ({ ...prev, tools: 'about' }));
                window.setTimeout(() => {
                  const el = document.getElementById('creator-contact');
                  if (el) {
                    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  }
                }, 80);
              }}
              className="font-semibold text-[#1B2A4A] hover:underline dark:text-[#C9A96E]"
            >
              تماس
            </button>
          </div>
        </div>
      </footer>

      {/* منوی پایین مینیمال: فقط آیکون خطی ۲۲px + نقطه طلایی ۶px زیر آیکون فعال */}
      <nav
        aria-label="منوی اصلی همراه حقوق"
        className="fixed right-0 bottom-0 left-0 z-40 h-[calc(64px+env(safe-area-inset-bottom,0px))] border-t border-[rgba(201,169,110,0.22)] bg-white pb-[env(safe-area-inset-bottom,0px)] shadow-[0_-2px_8px_rgba(0,0,0,0.04)] lg:hidden dark:bg-[#1E1E1E] dark:shadow-none"
      >
        <div className="mx-auto grid h-16 max-w-[720px] grid-cols-4 items-center px-2">
          {NAV_GROUPS.map((grp) => {
            const Icon = grp.icon;
            const active = activeGroup === grp.id;
            return (
              <button
                key={grp.id}
                type="button"
                onClick={() => handleSelectGroup(grp.id)}
                aria-label={grp.label}
                title={grp.label}
                className={`relative flex h-full min-h-[48px] flex-col items-center justify-center gap-1.5 transition-colors ${
                  active
                    ? 'text-[#1B2A4A] dark:text-[#C9A96E]'
                    : 'text-[#9E9E9E] hover:text-[#1B2A4A] dark:text-[#7A7A7A] dark:hover:text-[#E0E0E0]'
                }`}
              >
                <Icon
                  className="h-[22px] w-[22px] shrink-0"
                  strokeWidth={active ? 2 : 1.75}
                />
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full transition-opacity ${
                    active ? 'bg-[#C9A96E] opacity-100' : 'opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </div>
      </nav>
      </div>
    </>
  );
}

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() =>
    loadJson(STORAGE_KEYS.darkMode, false)
  );

  return (
    <FocusModeProvider darkMode={darkMode}>
      <AppShell darkMode={darkMode} setDarkMode={setDarkMode} />
    </FocusModeProvider>
  );
}
