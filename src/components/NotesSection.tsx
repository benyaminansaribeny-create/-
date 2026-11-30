import { FormEvent, useMemo, useState } from 'react';
import { Maximize2, Pencil, Search, Trash2, X } from 'lucide-react';
import { useFocusMode } from '../context/FocusModeContext';
import { LAWS_LIBRARY } from '../data/lawsData';
import { LEGAL_TERMS } from '../data/termsData';
import { normalizePersian, toPersianDigits } from '../utils/persian';

export interface PersonalNote {
  id: string;
  title: string;
  content: string;
  refType: 'none' | 'term' | 'law';
  refId: string;
  updatedAt: string;
}

interface NotesSectionProps {
  notes: PersonalNote[];
  onSaveNote: (
    note: Omit<PersonalNote, 'id' | 'updatedAt'>,
    editId?: string
  ) => void;
  onDeleteNote: (id: string) => void;
}

export default function NotesSection({
  notes,
  onSaveNote,
  onDeleteNote,
}: NotesSectionProps) {
  const { openFocusReader } = useFocusMode();
  const [editId, setEditId] = useState('');
  const [title, setTitle] = useState('');
  const [refKey, setRefKey] = useState(''); // '' | 'term:id' | 'law:id'
  const [content, setContent] = useState('');
  const [query, setQuery] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const refLabelMap = useMemo(() => {
    const map: Record<string, string> = {};
    LEGAL_TERMS.forEach((t) => {
      map[`term:${t.id}`] = `اصطلاح: ${t.term}`;
    });
    LAWS_LIBRARY.forEach((l) => {
      map[`law:${l.id}`] = `${l.articleNumber} ${l.lawName}`;
    });
    return map;
  }, []);

  const filteredNotes = useMemo(() => {
    const q = normalizePersian(query);
    if (!q) return notes;
    return notes.filter((n) => {
      const refText = n.refId ? refLabelMap[`${n.refType}:${n.refId}`] || '' : '';
      return normalizePersian(`${n.title} ${n.content} ${refText}`).includes(q);
    });
  }, [notes, query, refLabelMap]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    let refType: 'none' | 'term' | 'law' = 'none';
    let refId = '';
    if (refKey.startsWith('term:')) {
      refType = 'term';
      refId = refKey.slice(5);
    } else if (refKey.startsWith('law:')) {
      refType = 'law';
      refId = refKey.slice(4);
    }

    onSaveNote(
      {
        title: title.trim(),
        content: content.trim(),
        refType,
        refId,
      },
      editId || undefined
    );

    setEditId('');
    setTitle('');
    setRefKey('');
    setContent('');
  };

  return (
    <section aria-labelledby="heading-notes">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h1 id="heading-notes" className="text-xl font-bold text-[#132238] dark:text-[#e6eef9]">
          یادداشت‌های من
        </h1>
        <span className="tabular-nums text-xs text-[#6c7f99] dark:text-[#94a8c4]">
          {toPersianDigits(notes.length)} یادداشت ذخیره‌شده
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[360px_1fr] lg:items-start">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#dce5f0] bg-white p-4.5 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]"
        >
          <h2 className="mb-3 text-base font-bold text-[#132238] dark:text-[#e6eef9]">
            {editId ? 'ویرایش یادداشت' : 'ثبت یادداشت جدید'}
          </h2>

          <div className="mb-3">
            <label
              htmlFor="note-title"
              className="mb-1 block text-xs font-semibold text-[#475b75] dark:text-[#94a8c4]"
            >
              عنوان یادداشت
            </label>
            <input
              id="note-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="مثلاً: نکات مهم ماده ۱۹۰"
              className="min-h-[44px] w-full rounded-xl border border-[#dce5f0] bg-[#f5f8fc] px-3 text-sm text-[#132238] focus:border-[#1d5fd6] focus:outline-none dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#e6eef9]"
            />
          </div>

          <div className="mb-3">
            <label
              htmlFor="note-ref"
              className="mb-1 block text-xs font-semibold text-[#475b75] dark:text-[#94a8c4]"
            >
              اتصال به اصطلاح یا ماده قانونی (اختیاری)
            </label>
            <select
              id="note-ref"
              value={refKey}
              onChange={(e) => setRefKey(e.target.value)}
              className="min-h-[44px] w-full rounded-xl border border-[#dce5f0] bg-[#f5f8fc] px-3 text-sm text-[#132238] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#e6eef9]"
            >
              <option value="">بدون اتصال خاص</option>
              <optgroup label="اصطلاحات حقوقی">
                {LEGAL_TERMS.map((t) => (
                  <option key={t.id} value={`term:${t.id}`}>
                    اصطلاح: {t.term}
                  </option>
                ))}
              </optgroup>
              <optgroup label="مواد قانونی">
                {LAWS_LIBRARY.map((l) => (
                  <option key={l.id} value={`law:${l.id}`}>
                    {l.articleNumber} {l.lawName} ({l.title})
                  </option>
                ))}
              </optgroup>
            </select>
          </div>

          <div className="mb-4">
            <label
              htmlFor="note-content"
              className="mb-1 block text-xs font-semibold text-[#475b75] dark:text-[#94a8c4]"
            >
              متن یادداشت
            </label>
            <textarea
              id="note-content"
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="نکات کلاس یا خلاصه خودتان را بنویسید..."
              className="min-h-[120px] w-full rounded-xl border border-[#dce5f0] bg-[#f5f8fc] p-3 text-sm leading-7 text-[#132238] focus:border-[#1d5fd6] focus:outline-none dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#e6eef9]"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              className="min-h-[44px] flex-1 rounded-xl bg-[#1d5fd6] px-4 text-sm font-semibold text-white hover:bg-[#174eb4]"
            >
              {editId ? 'ثبت تغییرات' : 'ذخیره یادداشت'}
            </button>
            {editId && (
              <button
                type="button"
                onClick={() => {
                  setEditId('');
                  setTitle('');
                  setRefKey('');
                  setContent('');
                }}
                className="min-h-[44px] rounded-xl border border-[#dce5f0] px-4 text-sm font-semibold text-[#475b75] dark:border-[#2c3f5e] dark:text-[#cbd5e1]"
              >
                انصراف
              </button>
            )}
          </div>
        </form>

        <div className="space-y-3">
          {notes.length > 0 && (
            <div className="relative flex items-center">
              <Search className="pointer-events-none absolute right-3.5 h-4 w-4 text-[#6c7f99]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="جستجو در یادداشت‌های شخصی..."
                aria-label="جستجو در یادداشت‌ها"
                className="min-h-[44px] w-full rounded-xl border border-[#dce5f0] bg-white pr-10 pl-10 text-sm text-[#132238] placeholder:text-[#6c7f99] focus:border-[#1d5fd6] focus:outline-none dark:border-[#24344d] dark:bg-[#131e30] dark:text-[#e6eef9]"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="پاک کردن جستجو"
                  className="absolute left-1.5 flex min-h-[34px] min-w-[34px] items-center justify-center rounded-lg text-[#6c7f99]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          )}

          {filteredNotes.length === 0 ? (
            <div className="rounded-2xl border border-[#dce5f0] bg-white px-5 py-9 text-center dark:border-[#24344d] dark:bg-[#131e30]">
              <p className="mb-1 font-semibold text-[#132238] dark:text-[#e6eef9]">
                {notes.length === 0
                  ? 'هنوز یادداشتی ثبت نکرده‌اید'
                  : 'یادداشتی با این جستجو پیدا نشد'}
              </p>
              <p className="text-sm text-[#475b75] dark:text-[#94a8c4]">
                یادداشت‌های شما با اتصال به اصطلاحات یا مواد قانونی در مرورگر ذخیره می‌شوند.
              </p>
            </div>
          ) : (
            filteredNotes.map((note, noteIdx) => {
              const linkedLabel =
                note.refType !== 'none' && note.refId
                  ? refLabelMap[`${note.refType}:${note.refId}`]
                  : undefined;
              const confirming = deletingId === note.id;

              const handleOpenFocus = () => {
                const focusItems = filteredNotes.map((n) => {
                  const nRef =
                    n.refType !== 'none' && n.refId
                      ? refLabelMap[`${n.refType}:${n.refId}`]
                      : undefined;
                  return {
                    id: n.id,
                    categoryLabel: nRef
                      ? `یادداشت شخصی · ${nRef}`
                      : 'یادداشت شخصی',
                    subtitle: n.updatedAt,
                    title: n.title,
                    mainText: n.content,
                  };
                });
                openFocusReader(focusItems, noteIdx);
              };

              return (
                <article
                  key={note.id}
                  className="rounded-2xl border border-[#dce5f0] bg-white p-4.5 shadow-xs dark:border-[#24344d] dark:bg-[#131e30]"
                >
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs text-[#6c7f99] dark:text-[#94a8c4]">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>{note.updatedAt}</span>
                      {linkedLabel && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-semibold text-[#1d5fd6] dark:text-[#6ea2ff]">
                            {linkedLabel}
                          </span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleOpenFocus}
                      className="flex min-h-[28px] items-center gap-1 rounded-lg border border-[#dce5f0] bg-[#f5f8fc] px-2 text-[11px] font-semibold text-[#475b75] hover:border-[#1d5fd6] hover:text-[#1d5fd6] dark:border-[#2c3f5e] dark:bg-[#1a283f] dark:text-[#b6c5dc] dark:hover:border-[#6ea2ff] dark:hover:text-[#6ea2ff]"
                    >
                      <Maximize2 className="h-3 w-3" />
                      <span>حالت مطالعه</span>
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenFocus}
                    className="mb-2 text-right text-base font-bold text-[#132238] hover:text-[#1d5fd6] dark:text-[#e6eef9] dark:hover:text-[#6ea2ff]"
                  >
                    {note.title}
                  </button>
                  <p className="mb-3 whitespace-pre-wrap text-sm leading-7 text-[#475b75] dark:text-[#d5e0f0]">
                    {note.content}
                  </p>

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#dce5f0] pt-3 dark:border-[#24344d]">
                    {confirming ? (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteNote(note.id);
                            setDeletingId(null);
                          }}
                          className="min-h-[40px] rounded-xl border border-[#f3c1c1] bg-[#fdf0f0] px-3 text-xs font-semibold text-[#bf2d2d] dark:border-[#6e2a2a] dark:bg-[#381616] dark:text-[#f87171]"
                        >
                          تایید حذف
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingId(null)}
                          className="min-h-[40px] rounded-xl border border-[#dce5f0] px-3 text-xs font-semibold text-[#475b75] dark:border-[#2c3f5e] dark:text-[#cbd5e1]"
                        >
                          انصراف
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditId(note.id);
                            setTitle(note.title);
                            setRefKey(
                              note.refType !== 'none' && note.refId
                                ? `${note.refType}:${note.refId}`
                                : ''
                            );
                            setContent(note.content);
                          }}
                          className="flex min-h-[40px] items-center gap-1 rounded-xl border border-[#dce5f0] px-3 text-xs font-semibold text-[#475b75] hover:bg-[#eef3fa] dark:border-[#2c3f5e] dark:text-[#cbd5e1] dark:hover:bg-[#1a283f]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>ویرایش</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingId(note.id)}
                          className="flex min-h-[40px] items-center gap-1 rounded-xl border border-[#dce5f0] px-3 text-xs font-semibold text-[#bf2d2d] hover:bg-[#fdf0f0] dark:border-[#2c3f5e] dark:text-[#f87171] dark:hover:bg-[#381616]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>حذف</span>
                        </button>
                      </>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
}
