import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';

export interface FocusSectionBlock {
  heading?: string;
  body?: string;
  bullets?: string[];
  tone?: 'normal' | 'highlight' | 'warning';
  preformatted?: boolean;
}

export interface FocusDocument {
  id: string;
  categoryLabel?: string;
  subtitle?: string;
  title: string;
  mainText: string;
  blocks?: FocusSectionBlock[];
}

export type FocusContrastTheme = 'paper' | 'sepia' | 'night' | 'highContrast';
export type FocusLineHeight = 'compact' | 'comfortable' | 'relaxed';
export type FocusColumnWidth = 'narrow' | 'medium' | 'wide';

export interface FocusReaderPrefs {
  fontSize: number; // 15 | 17 | 19 | 21 | 23
  lineHeight: FocusLineHeight;
  contrastTheme: FocusContrastTheme;
  columnWidth: FocusColumnWidth;
}

const PREFS_STORAGE_KEY = 'hamrah_focus_prefs_v1';

const DEFAULT_PREFS: FocusReaderPrefs = {
  fontSize: 18,
  lineHeight: 'comfortable',
  contrastTheme: 'paper',
  columnWidth: 'medium',
};

function loadPrefs(darkModeDefault: boolean): FocusReaderPrefs {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FocusReaderPrefs>;
      return {
        fontSize:
          typeof parsed.fontSize === 'number' &&
          parsed.fontSize >= 15 &&
          parsed.fontSize <= 24
            ? parsed.fontSize
            : DEFAULT_PREFS.fontSize,
        lineHeight: parsed.lineHeight || DEFAULT_PREFS.lineHeight,
        contrastTheme:
          parsed.contrastTheme || (darkModeDefault ? 'night' : 'paper'),
        columnWidth: parsed.columnWidth || DEFAULT_PREFS.columnWidth,
      };
    }
  } catch {
    /* ignore storage parse errors */
  }
  return {
    ...DEFAULT_PREFS,
    contrastTheme: darkModeDefault ? 'night' : 'paper',
  };
}

interface FocusModeContextValue {
  isFocusOpen: boolean;
  items: FocusDocument[];
  activeIndex: number;
  prefs: FocusReaderPrefs;
  openFocusReader: (items: FocusDocument[], startIndex?: number) => void;
  openSingleFocusItem: (item: FocusDocument) => void;
  closeFocusReader: () => void;
  goToPrevItem: () => void;
  goToNextItem: () => void;
  updatePrefs: (patch: Partial<FocusReaderPrefs>) => void;
}

const FocusModeContext = createContext<FocusModeContextValue | null>(null);

export function FocusModeProvider({
  darkMode,
  children,
}: {
  darkMode: boolean;
  children: ReactNode;
}) {
  const [items, setItems] = useState<FocusDocument[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [prefs, setPrefs] = useState<FocusReaderPrefs>(() =>
    loadPrefs(darkMode)
  );

  const isFocusOpen = items.length > 0;

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
    } catch {
      /* ignore storage errors */
    }
  }, [prefs]);

  const openFocusReader = useCallback(
    (nextItems: FocusDocument[], startIndex = 0) => {
      if (nextItems.length === 0) return;
      const safeIndex = Math.max(0, Math.min(startIndex, nextItems.length - 1));
      setItems(nextItems);
      setActiveIndex(safeIndex);
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    []
  );

  const openSingleFocusItem = useCallback(
    (item: FocusDocument) => {
      openFocusReader([item], 0);
    },
    [openFocusReader]
  );

  const closeFocusReader = useCallback(() => {
    setItems([]);
    setActiveIndex(0);
  }, []);

  const goToPrevItem = useCallback(() => {
    setActiveIndex((idx) => (idx > 0 ? idx - 1 : idx));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const goToNextItem = useCallback(() => {
    setActiveIndex((idx) => (idx < items.length - 1 ? idx + 1 : idx));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [items.length]);

  const updatePrefs = useCallback((patch: Partial<FocusReaderPrefs>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  }, []);

  return (
    <FocusModeContext.Provider
      value={{
        isFocusOpen,
        items,
        activeIndex,
        prefs,
        openFocusReader,
        openSingleFocusItem,
        closeFocusReader,
        goToPrevItem,
        goToNextItem,
        updatePrefs,
      }}
    >
      {children}
    </FocusModeContext.Provider>
  );
}

export function useFocusMode() {
  const ctx = useContext(FocusModeContext);
  if (!ctx) {
    throw new Error('useFocusMode must be used within FocusModeProvider');
  }
  return ctx;
}
