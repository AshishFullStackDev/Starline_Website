import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  ShieldCheck,
  Trophy,
  BookOpen,
  Search,
  Lock,
  Image as ImageIcon,
  MapPin,
  Settings,
  QrCode,
  Download,
  BarChart3
} from 'lucide-react';
import {
  adminCreateQuestion,
  adminDeleteQuestion,
  adminDeleteTournament,
  adminDeleteVenue,
  adminFetchMedia,
  adminImportQuestions,
  adminToggleCategory,
  adminToggleClass,
  adminUpdateQuestion,
  adminUpdateSettings,
  adminUploadMedia,
  adminUpsertTournament,
  adminUpsertVenue,
  fetchAdminOverview,
  fetchVenueQr
} from '../api/quizApi';
import {
  AdminOverviewResponse,
  DifficultyLevel,
  QuizMediaItem,
  QuizQuestionFull,
  QuizSettings,
  TournamentMeta,
  VenueMeta,
  VenueType
} from '../types';
import { useAuth } from '../context/AuthContext';

type AdminTab = 'questions' | 'media' | 'venues' | 'tournaments' | 'settings';

export function AdminPage() {
  const { user, isAdmin, getIdToken, loginWithGoogle } = useAuth();
  const [adminSecret, setAdminSecret] = useState<string>('');
  const [unlockedBySecret, setUnlockedBySecret] = useState(false);

  const [tab, setTab] = useState<AdminTab>('questions');
  const [overview, setOverview] = useState<AdminOverviewResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  // Questions Filters
  const [filterCat, setFilterCat] = useState('all');
  const [filterClass, setFilterClass] = useState('all');
  const [filterVenue, setFilterVenue] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  // Question CRUD Form
  const [editingQuestion, setEditingQuestion] = useState<QuizQuestionFull | null>(null);
  const [showQForm, setShowQForm] = useState(false);
  const [formCategory, setFormCategory] = useState('education');
  const [formClass, setFormClass] = useState<number>(8);
  const [formVenueId, setFormVenueId] = useState<string>('');
  const [formSubject, setFormSubject] = useState('Mathematics');
  const [formTopic, setFormTopic] = useState('');
  const [formImageUrl, setFormImageUrl] = useState('');
  const [formQuestion, setFormQuestion] = useState('');
  const [formOptA, setFormOptA] = useState('');
  const [formOptB, setFormOptB] = useState('');
  const [formOptC, setFormOptC] = useState('');
  const [formOptD, setFormOptD] = useState('');
  const [formCorrect, setFormCorrect] = useState(0);
  const [formExplanation, setFormExplanation] = useState('');
  const [formDifficulty, setFormDifficulty] = useState<DifficultyLevel>('Medium');

  // Bulk Import
  const [showImport, setShowImport] = useState(false);
  const [importFormat, setImportFormat] = useState<'csv' | 'json'>('csv');
  const [importData, setImportData] = useState('');

  // Media Library
  const [mediaUploaded, setMediaUploaded] = useState<QuizMediaItem[]>([]);
  const [mediaBuiltIn, setMediaBuiltIn] = useState<QuizMediaItem[]>([]);
  const [mediaLabel, setMediaLabel] = useState('');

  // Venues & QR
  const [editingVenue, setEditingVenue] = useState<Partial<VenueMeta> | null>(null);
  const [venueAdminEmailsText, setVenueAdminEmailsText] = useState('');
  const [qrPreview, setQrPreview] = useState<{ slug: string; venueName: string; svg: string; pngDataUrl: string; targetUrl: string } | null>(null);

  // Tournaments
  const [editingTournament, setEditingTournament] = useState<Partial<TournamentMeta> | null>(null);

  // Settings
  const [settingsDraft, setSettingsDraft] = useState<QuizSettings | null>(null);

  useEffect(() => {
    document.title = 'Admin & Venue Console | Quiz Arena – Starline Adventures';
  }, []);

  const loadOverview = useCallback(async () => {
    if (!isAdmin && !unlockedBySecret) return;
    setLoading(true);
    setError(null);
    try {
      const token = user ? await getIdToken() : null;
      const res = await fetchAdminOverview(
        {
          category: filterCat,
          classLevel: filterClass,
          venueId: filterVenue,
          search,
          page,
          limit: 20
        },
        token,
        adminSecret || undefined
      );
      setOverview(res);
      setSettingsDraft(res.settings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Admin authorization failed.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, unlockedBySecret, user, getIdToken, filterCat, filterClass, filterVenue, search, page, adminSecret]);

  const loadMedia = useCallback(async () => {
    if (!isAdmin && !unlockedBySecret) return;
    try {
      const token = user ? await getIdToken() : null;
      const res = await adminFetchMedia(token, adminSecret || undefined);
      setMediaUploaded(res.uploaded || []);
      setMediaBuiltIn(res.builtIn || []);
    } catch {}
  }, [isAdmin, unlockedBySecret, user, getIdToken, adminSecret]);

  useEffect(() => {
    void loadOverview();
    void loadMedia();
  }, [loadOverview, loadMedia]);

  const isPlatformAdmin = overview?.adminRole === 'platform';

  const openCreateForm = () => {
    setEditingQuestion(null);
    setFormCategory('education');
    setFormClass(8);
    setFormVenueId(overview?.managedVenueIds?.[0] || '');
    setFormSubject('Mathematics');
    setFormTopic('');
    setFormImageUrl('');
    setFormQuestion('');
    setFormOptA('');
    setFormOptB('');
    setFormOptC('');
    setFormOptD('');
    setFormCorrect(0);
    setFormExplanation('');
    setFormDifficulty('Medium');
    setShowQForm(true);
  };

  const openEditForm = (q: QuizQuestionFull) => {
    setEditingQuestion(q);
    setFormCategory(q.category);
    setFormClass(q.classLevel || 8);
    setFormVenueId(q.venueId || '');
    setFormSubject(q.subject);
    setFormTopic(q.topic || '');
    setFormImageUrl(q.imageUrl || '');
    setFormQuestion(q.question);
    setFormOptA(q.options[0] || '');
    setFormOptB(q.options[1] || '');
    setFormOptC(q.options[2] || '');
    setFormOptD(q.options[3] || '');
    setFormCorrect(q.correctAnswer);
    setFormExplanation(q.explanation);
    setFormDifficulty(q.difficulty);
    setShowQForm(true);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setError(null);
    try {
      const token = user ? await getIdToken() : null;
      const payload: Partial<QuizQuestionFull> = {
        category: formCategory,
        board: formCategory === 'education' ? 'Maharashtra State Board' : undefined,
        classLevel: formCategory === 'education' ? formClass : undefined,
        venueId: formVenueId || undefined,
        imageUrl: formImageUrl.trim() || undefined,
        subject: formSubject,
        topic: formTopic || 'General',
        question: formQuestion,
        options: [formOptA, formOptB, formOptC, formOptD],
        correctAnswer: formCorrect,
        explanation: formExplanation,
        difficulty: formDifficulty,
        published: true,
      };
      if (editingQuestion) {
        await adminUpdateQuestion(editingQuestion.id, payload, token, adminSecret || undefined);
        setStatusMsg(`Updated question ${editingQuestion.id}.`);
      } else {
        await adminCreateQuestion(payload, token, adminSecret || undefined);
        setStatusMsg('New question added to bank.');
      }
      setShowQForm(false);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save question.');
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    setStatusMsg(null);
    setError(null);
    try {
      const token = user ? await getIdToken() : null;
      await adminDeleteQuestion(id, token, adminSecret || undefined);
      setStatusMsg(`Deleted question ${id}.`);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete question.');
    }
  };

  const handleBulkImport = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    setError(null);
    try {
      const token = user ? await getIdToken() : null;
      const res = await adminImportQuestions(
        { format: importFormat, data: importData, defaultVenueId: overview?.managedVenueIds?.[0] },
        token,
        adminSecret || undefined
      );
      setStatusMsg(`Imported ${res.imported} questions (${res.skipped} skipped).`);
      if (res.imported > 0) setImportData('');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Import failed.');
    }
  };

  const handleMediaFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setStatusMsg(null);
    if (file.size > 2 * 1024 * 1024) {
      setError('Image must be 2MB or smaller.');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const token = user ? await getIdToken() : null;
        const res = await adminUploadMedia(
          { dataUrl: String(reader.result || ''), label: mediaLabel.trim() || file.name },
          token,
          adminSecret || undefined
        );
        setMediaLabel('');
        setStatusMsg(`Uploaded media: ${res.media.url}`);
        await loadMedia();
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Media upload failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveVenue = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVenue) return;
    setError(null);
    setStatusMsg(null);
    try {
      const token = user ? await getIdToken() : null;
      const adminEmails = venueAdminEmailsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      await adminUpsertVenue(
        { ...editingVenue, adminEmails },
        token,
        adminSecret || undefined
      );
      setStatusMsg(`Saved venue "${editingVenue.name}".`);
      setEditingVenue(null);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save venue.');
    }
  };

  const handleShowVenueQr = async (slug: string) => {
    try {
      const qr = await fetchVenueQr(slug);
      setQrPreview(qr);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'QR generation failed.');
    }
  };

  const handleSaveTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTournament) return;
    setError(null);
    setStatusMsg(null);
    try {
      const token = user ? await getIdToken() : null;
      await adminUpsertTournament(editingTournament, token, adminSecret || undefined);
      setStatusMsg(`Saved tournament "${editingTournament.title}".`);
      setEditingTournament(null);
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save tournament.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsDraft) return;
    setError(null);
    setStatusMsg(null);
    try {
      const token = user ? await getIdToken() : null;
      const res = await adminUpdateSettings(settingsDraft, token, adminSecret || undefined);
      setSettingsDraft(res.settings);
      setStatusMsg('Platform timers, scoring, and badge rules saved.');
      await loadOverview();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save settings.');
    }
  };

  if (!isAdmin && !unlockedBySecret) {
    return (
      <div className="max-w-lg mx-auto rounded-3xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-8 space-y-5 text-center">
        <div className="w-12 h-12 rounded-2xl bg-[#FFEBD6] text-[#E8771F] flex items-center justify-center mx-auto">
          <Lock className="w-6 h-6" />
        </div>
        <h1 className="font-display text-2xl font-extrabold text-[#1A1A1A] dark:text-white">
          Platform &amp; Venue Admin Access
        </h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Authorized Starline platform admins and partner venue managers can manage questions, QR portals, media assets, and tournaments.
        </p>

        {!user ? (
          <button
            type="button"
            onClick={() => void loginWithGoogle()}
            className="w-full py-3 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white font-semibold text-sm cursor-pointer"
          >
            Sign In with Authorized Google Account
          </button>
        ) : (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200">
            Signed in as <strong>{user.email}</strong> (no admin role assigned).
          </div>
        )}

        <div className="pt-3 border-t border-neutral-200 dark:border-neutral-800 text-left space-y-2">
          <label htmlFor="admin-secret-input" className="block text-xs font-semibold text-neutral-600 dark:text-neutral-300">
            Or unlock with Server Admin Secret:
          </label>
          <div className="flex gap-2">
            <input
              id="admin-secret-input"
              type="password"
              value={adminSecret}
              onChange={(e) => setAdminSecret(e.target.value)}
              placeholder="Enter QUIZ_ADMIN_SECRET"
              className="flex-1 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-sm text-[#1A1A1A] dark:text-white"
            />
            <button
              type="button"
              onClick={() => setUnlockedBySecret(Boolean(adminSecret.trim()))}
              className="px-4 py-2 rounded-xl bg-[#1A1A1A] dark:bg-[#E8771F] text-white text-xs font-bold cursor-pointer"
            >
              Unlock
            </button>
          </div>
        </div>

        <Link to="/" className="inline-block text-xs font-semibold text-[#E8771F] hover:underline">
          ← Return to Arena Hub
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="rounded-3xl bg-[#1A1A1A] text-white p-6 sm:p-8 border border-neutral-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-bold uppercase tracking-wider text-[#FFEBD6] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#E8771F]" />
            {overview?.adminRole === 'venue' ? 'Venue Administrator Console' : 'Platform Administrator Console'}
          </div>
          <h1 className="font-display text-3xl font-extrabold mt-1">Control Center</h1>
          <p className="text-xs text-neutral-400 mt-1">
            {user?.email ? `Authenticated as ${user.email}` : 'Unlocked via server admin secret'}
            {overview?.adminRole === 'venue' ? ` · Managed Venues: ${overview.managedVenueIds.join(', ')}` : ''}
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-3">
            <div className="text-[11px] text-neutral-400">Questions</div>
            <div className="font-mono text-xl font-bold text-[#E8771F] tabular-nums">
              {overview?.stats.totalQuestions ?? 0}
            </div>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-3">
            <div className="text-[11px] text-neutral-400">Venues</div>
            <div className="font-mono text-xl font-bold text-emerald-400 tabular-nums">
              {overview?.stats.totalVenues ?? 0}
            </div>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-3">
            <div className="text-[11px] text-neutral-400">Tournaments</div>
            <div className="font-mono text-xl font-bold text-white tabular-nums">
              {overview?.stats.totalTournaments ?? 0}
            </div>
          </div>
          <div className="rounded-xl bg-white/5 border border-white/10 px-4 py-3">
            <div className="text-[11px] text-neutral-400">Attempts</div>
            <div className="font-mono text-xl font-bold text-[#FFEBD6] tabular-nums">
              {overview?.stats.totalResults ?? 0}
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ['questions', 'Questions & Import', BookOpen],
            ['media', 'Media Library', ImageIcon],
            ['venues', 'Venues & QR Codes', MapPin],
            ['tournaments', 'Tournaments', Trophy],
            ['settings', 'Arenas, Settings & Analytics', Settings],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
              tab === id
                ? 'bg-[#E8771F] border-[#E8771F] text-white'
                : 'bg-white dark:bg-[#222222] border-neutral-200 dark:border-neutral-800 text-neutral-700 dark:text-neutral-200 hover:border-[#E8771F]'
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 text-sm text-emerald-800 dark:text-emerald-300 font-medium">
          {statusMsg}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 text-sm text-red-700 dark:text-red-300 font-medium">
          {error}
        </div>
      )}

      {/* TAB 1: QUESTIONS & IMPORT */}
      {tab === 'questions' && (
        <section className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <select
                value={filterCat}
                onChange={(e) => { setFilterCat(e.target.value); setPage(1); }}
                className="rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white"
              >
                <option value="all">All Arenas</option>
                {(overview?.categories || []).map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>

              <select
                value={filterClass}
                onChange={(e) => { setFilterClass(e.target.value); setPage(1); }}
                className="rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white"
              >
                <option value="all">All Classes</option>
                {[5, 6, 7, 8, 9, 10].map((cls) => (
                  <option key={cls} value={String(cls)}>Class {cls}</option>
                ))}
              </select>

              <select
                value={filterVenue}
                onChange={(e) => { setFilterVenue(e.target.value); setPage(1); }}
                className="rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-semibold text-[#1A1A1A] dark:text-white"
              >
                <option value="all">All Venues</option>
                {(overview?.venues || []).map((v) => (
                  <option key={v.id} value={v.id}>{v.name}</option>
                ))}
              </select>

              <div className="relative">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Search ID, question..."
                  className="pl-9 pr-3 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] text-xs text-[#1A1A1A] dark:text-white w-52"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setShowImport((v) => !v)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-bold cursor-pointer"
              >
                <Upload className="w-4 h-4 text-[#E8771F]" />
                Bulk Import
              </button>
              <button
                type="button"
                onClick={openCreateForm}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white text-xs font-bold cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Question
              </button>
            </div>
          </div>

          {showImport && (
            <form onSubmit={handleBulkImport} className="rounded-2xl border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base">Bulk CSV / JSON Importer</h3>
                <button type="button" onClick={() => setShowImport(false)} className="text-xs text-neutral-500 cursor-pointer">Close</button>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-xs">
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input type="radio" checked={importFormat === 'csv'} onChange={() => setImportFormat('csv')} /> CSV
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer font-semibold">
                  <input type="radio" checked={importFormat === 'json'} onChange={() => setImportFormat('json')} /> JSON
                </label>
                <input
                  type="file"
                  accept=".csv,.json"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setImportFormat(file.name.endsWith('.json') ? 'json' : 'csv');
                    const reader = new FileReader();
                    reader.onload = () => setImportData(String(reader.result || ''));
                    reader.readAsText(file);
                  }}
                />
              </div>
              <textarea
                required
                rows={6}
                value={importData}
                onChange={(e) => setImportData(e.target.value)}
                placeholder="category,classLevel,subject,topic,question,optionA,optionB,optionC,optionD,correctAnswer,explanation,difficulty"
                className="w-full rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] p-3 font-mono text-xs"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer">
                Validate &amp; Import Batch
              </button>
            </form>
          )}

          {showQForm && (
            <form onSubmit={handleSaveQuestion} className="rounded-2xl border border-[#E8771F]/40 bg-[#FFEBD6]/30 dark:bg-neutral-900 p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-lg">
                  {editingQuestion ? `Edit Question: ${editingQuestion.id}` : 'Add New Question'}
                </h3>
                <button type="button" onClick={() => setShowQForm(false)} className="text-xs font-semibold text-neutral-500 cursor-pointer">
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Arena</label>
                  <select value={formCategory} onChange={(e) => setFormCategory(e.target.value)} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs">
                    {(overview?.categories || []).map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                {formCategory === 'education' && (
                  <div>
                    <label className="block text-xs font-semibold mb-1">Class (5–10)</label>
                    <select value={formClass} onChange={(e) => setFormClass(Number(e.target.value))} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs">
                      {[5, 6, 7, 8, 9, 10].map((c) => (
                        <option key={c} value={c}>Class {c}</option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold mb-1">Subject / Subtopic</label>
                  <input type="text" required value={formSubject} onChange={(e) => setFormSubject(e.target.value)} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Difficulty</label>
                  <select value={formDifficulty} onChange={(e) => setFormDifficulty(e.target.value as DifficultyLevel)} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs">
                    <option value="Easy">Easy</option>
                    <option value="Medium">Medium</option>
                    <option value="Hard">Hard</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Topic Tag</label>
                  <input type="text" value={formTopic} onChange={(e) => setFormTopic(e.target.value)} placeholder="e.g., Landmarks" className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Optional Venue Tag</label>
                  <select value={formVenueId} onChange={(e) => setFormVenueId(e.target.value)} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs">
                    {isPlatformAdmin && <option value="">Global (All Venues)</option>}
                    {(overview?.venues || []).map((v) => (
                      <option key={v.id} value={v.id}>{v.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Image URL (optional)</label>
                  <input type="text" value={formImageUrl} onChange={(e) => setFormImageUrl(e.target.value)} placeholder="/images/... or /api/quiz/media/..." className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Question Text</label>
                <textarea required rows={2} value={formQuestion} onChange={(e) => setFormQuestion(e.target.value)} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-sm" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input type="text" required placeholder="Option A" value={formOptA} onChange={(e) => setFormOptA(e.target.value)} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                <input type="text" required placeholder="Option B" value={formOptB} onChange={(e) => setFormOptB(e.target.value)} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                <input type="text" required placeholder="Option C" value={formOptC} onChange={(e) => setFormOptC(e.target.value)} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                <input type="text" required placeholder="Option D" value={formOptD} onChange={(e) => setFormOptD(e.target.value)} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">Correct Answer</label>
                  <select value={formCorrect} onChange={(e) => setFormCorrect(Number(e.target.value))} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs">
                    <option value={0}>Option A (1st)</option>
                    <option value={1}>Option B (2nd)</option>
                    <option value={2}>Option C (3rd)</option>
                    <option value={3}>Option D (4th)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Explanation</label>
                  <input type="text" required value={formExplanation} onChange={(e) => setFormExplanation(e.target.value)} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                </div>
              </div>

              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer">
                {editingQuestion ? 'Update Question' : 'Save New Question'}
              </button>
            </form>
          )}

          <div className="space-y-3">
            {loading && !overview ? (
              <div className="h-32 rounded-xl bg-neutral-100 dark:bg-neutral-800 animate-pulse" />
            ) : (
              (overview?.questions || []).map((q) => (
                <div key={q.id} className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1 min-w-0">
                    <div className="text-xs font-mono text-neutral-500 dark:text-neutral-400">
                      {q.id} · {q.category}{q.classLevel ? ` · C${q.classLevel}` : ''}{q.venueId ? ` · Venue:${q.venueId}` : ''} · {q.subject} · {q.difficulty}
                    </div>
                    <div className="text-sm font-semibold text-[#1A1A1A] dark:text-white">{q.question}</div>
                    <div className="text-xs text-emerald-600 dark:text-emerald-400">Answer: {q.options[q.correctAnswer]}</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button type="button" onClick={() => openEditForm(q)} className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-[#E8771F] cursor-pointer" aria-label={`Edit ${q.id}`}>
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button type="button" onClick={() => void handleDeleteQuestion(q.id)} className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 hover:border-red-500 text-red-600 cursor-pointer" aria-label={`Delete ${q.id}`}>
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {overview?.pagination && (
            <div className="flex items-center justify-between text-xs pt-2">
              <span className="text-neutral-500 tabular-nums">
                Page {overview.pagination.page} of {overview.pagination.totalPages} ({overview.pagination.total} matching)
              </span>
              <div className="flex gap-2">
                <button type="button" disabled={page <= 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-40 cursor-pointer">Prev</button>
                <button type="button" disabled={page >= overview.pagination.totalPages} onClick={() => setPage((p) => p + 1)} className="px-3 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 disabled:opacity-40 cursor-pointer">Next</button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* TAB 2: MEDIA LIBRARY */}
      {tab === 'media' && (
        <section className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-neutral-100 dark:border-neutral-800 pb-5">
            <div>
              <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
                Quiz Media &amp; Visual Bank
              </h2>
              <p className="text-xs text-neutral-500 mt-1">
                Upload custom PNG, JPEG, or WEBP visuals (max 2MB) or copy built-in Starline photo URLs for Picture Quizzes and Venue Logos.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={mediaLabel}
                onChange={(e) => setMediaLabel(e.target.value)}
                placeholder="Label (optional)"
                className="rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
              />
              <label className="px-4 py-2 rounded-xl bg-[#E8771F] hover:bg-[#FF4500] text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5" />
                Upload Image
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => void handleMediaFileUpload(e)} className="hidden" />
              </label>
            </div>
          </div>

          {mediaUploaded.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Uploaded Assets ({mediaUploaded.length})</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
                {mediaUploaded.map((m) => (
                  <div key={m.id} className="rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden bg-neutral-50 dark:bg-neutral-900">
                    <img src={m.url} alt={m.label} referrerPolicy="no-referrer" className="w-full h-24 object-cover" />
                    <div className="p-2 space-y-1">
                      <div className="text-[11px] font-semibold truncate">{m.label}</div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(m.url).catch(() => {});
                          setStatusMsg(`Copied URL: ${m.url}`);
                        }}
                        className="text-[11px] font-bold text-[#E8771F] cursor-pointer"
                      >
                        Copy URL
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-neutral-500">Starline Built-In Gallery ({mediaBuiltIn.length})</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {mediaBuiltIn.slice(0, 24).map((m) => (
                <div key={m.id} className="rounded-xl border border-neutral-200 dark:border-neutral-800 overflow-hidden bg-neutral-50 dark:bg-neutral-900">
                  <img src={m.url} alt={m.label} referrerPolicy="no-referrer" className="w-full h-24 object-cover" />
                  <div className="p-2 space-y-1">
                    <div className="text-[11px] font-semibold truncate">{m.label}</div>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(m.url).catch(() => {});
                        setStatusMsg(`Copied URL: ${m.url}`);
                      }}
                      className="text-[11px] font-bold text-[#E8771F] cursor-pointer"
                    >
                      Copy URL
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* TAB 3: VENUES & QR CODES */}
      {tab === 'venues' && (
        <section className="space-y-6">
          <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
                Partner Venues &amp; Scannable QR Portals
              </h2>
              {isPlatformAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingVenue({
                      name: '',
                      slug: '',
                      type: 'resort',
                      location: '',
                      welcomeMessage: '',
                      accentColor: '#E8771F',
                      logoUrl: '/images/logo/logo.jpeg',
                      linkedCategories: ['resort-hotel', 'fun-entertainment'],
                      guestPlayEnabled: true,
                      published: true
                    });
                    setVenueAdminEmailsText('');
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Add Venue
                </button>
              )}
            </div>

            {editingVenue && (
              <form onSubmit={handleSaveVenue} className="rounded-2xl border border-[#E8771F]/40 bg-[#FFEBD6]/25 dark:bg-neutral-900 p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base">
                    {editingVenue.id ? `Edit Venue: ${editingVenue.name}` : 'Create Partner Venue'}
                  </h3>
                  <button type="button" onClick={() => setEditingVenue(null)} className="text-xs text-neutral-500 cursor-pointer">Cancel</button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input type="text" required placeholder="Venue Name" value={editingVenue.name || ''} onChange={(e) => setEditingVenue({ ...editingVenue, name: e.target.value })} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                  <input type="text" placeholder="URL Slug (e.g. kokan-resort)" value={editingVenue.slug || ''} disabled={Boolean(editingVenue.id)} onChange={(e) => setEditingVenue({ ...editingVenue, slug: e.target.value })} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs disabled:opacity-60" />
                  <select value={editingVenue.type || 'resort'} onChange={(e) => setEditingVenue({ ...editingVenue, type: e.target.value as VenueType })} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs">
                    <option value="resort">Resort / Hotel</option>
                    <option value="agro-tourism">Agro-Tourism Farm</option>
                    <option value="adventure-park">Adventure Park</option>
                    <option value="school">School Campus</option>
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input type="text" placeholder="Location" value={editingVenue.location || ''} onChange={(e) => setEditingVenue({ ...editingVenue, location: e.target.value })} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                  <input type="text" placeholder="Logo URL (/images/...)" value={editingVenue.logoUrl || ''} onChange={(e) => setEditingVenue({ ...editingVenue, logoUrl: e.target.value })} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                  <input type="text" placeholder="Accent Hex (#E8771F)" value={editingVenue.accentColor || '#E8771F'} onChange={(e) => setEditingVenue({ ...editingVenue, accentColor: e.target.value })} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-mono" />
                </div>
                <textarea rows={2} placeholder="Welcome message shown to guests after scanning QR" value={editingVenue.welcomeMessage || ''} onChange={(e) => setEditingVenue({ ...editingVenue, welcomeMessage: e.target.value })} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                {isPlatformAdmin && (
                  <input
                    type="text"
                    placeholder="Venue Admin Emails (comma-separated)"
                    value={venueAdminEmailsText}
                    onChange={(e) => setVenueAdminEmailsText(e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs"
                  />
                )}
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer">
                  Save Venue
                </button>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(overview?.venues || []).map((v) => (
                <div key={v.id} className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase text-[#E8771F]">{v.type.replace('-', ' ')}</div>
                      <div className="font-display font-bold text-base text-[#1A1A1A] dark:text-white">{v.name}</div>
                      <div className="text-xs text-neutral-500">{v.location}</div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => void handleShowVenueQr(v.slug)} className="px-2.5 py-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-xs font-bold inline-flex items-center gap-1 cursor-pointer">
                        <QrCode className="w-3.5 h-3.5 text-[#E8771F]" /> QR
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingVenue(v);
                          setVenueAdminEmailsText((v.adminEmails || []).join(', '));
                        }}
                        className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer"
                        aria-label={`Edit ${v.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {isPlatformAdmin && (
                        <button
                          type="button"
                          onClick={async () => {
                            const token = user ? await getIdToken() : null;
                            await adminDeleteVenue(v.id, token, adminSecret || undefined);
                            setStatusMsg(`Deleted venue ${v.name}`);
                            await loadOverview();
                          }}
                          className="p-1.5 rounded-lg border border-neutral-200 dark:border-neutral-700 text-red-600 cursor-pointer"
                          aria-label={`Delete ${v.name}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="text-[11px] text-neutral-500">
                    Portal URL: <Link to={`/venue/${v.slug}`} className="text-[#E8771F] underline">/quiz-arena/venue/{v.slug}</Link>
                  </div>
                </div>
              ))}
            </div>

            {qrPreview && (
              <div className="rounded-2xl border border-[#E8771F]/40 bg-white dark:bg-[#1A1A1A] p-6 flex flex-col sm:flex-row items-center gap-6">
                <div className="w-40 h-40 bg-white p-2 rounded-xl border border-neutral-200 shrink-0 [&>svg]:w-full [&>svg]:h-full" dangerouslySetInnerHTML={{ __html: qrPreview.svg }} />
                <div className="space-y-2">
                  <div className="font-display font-bold text-lg text-[#1A1A1A] dark:text-white">
                    QR Poster: {qrPreview.venueName}
                  </div>
                  <div className="text-xs font-mono text-neutral-500 break-all">{qrPreview.targetUrl}</div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <a
                      href={qrPreview.pngDataUrl}
                      download={`${qrPreview.slug}-qr.png`}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold"
                    >
                      <Download className="w-4 h-4" /> Download High-Res PNG
                    </a>
                    <button type="button" onClick={() => setQrPreview(null)} className="px-4 py-2 rounded-xl border border-neutral-300 dark:border-neutral-700 text-xs font-semibold cursor-pointer">
                      Close Preview
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* TAB 4: TOURNAMENTS */}
      {tab === 'tournaments' && (
        <section className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
              Tournaments &amp; Cups Management
            </h2>
            <button
              type="button"
              onClick={() =>
                setEditingTournament({
                  title: '',
                  description: '',
                  category: 'adventure-park',
                  venueId: overview?.managedVenueIds?.[0] || '',
                  questionCount: 15,
                  secondsPerQuestion: 25,
                  status: 'live',
                  published: true
                })
              }
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Tournament
            </button>
          </div>

          {editingTournament && (
            <form onSubmit={handleSaveTournament} className="rounded-2xl border border-[#E8771F]/40 bg-[#FFEBD6]/25 dark:bg-neutral-900 p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display font-bold text-base">
                  {editingTournament.id ? 'Edit Tournament' : 'New Tournament'}
                </h3>
                <button type="button" onClick={() => setEditingTournament(null)} className="text-xs text-neutral-500 cursor-pointer">Cancel</button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input type="text" required placeholder="Tournament Title" value={editingTournament.title || ''} onChange={(e) => setEditingTournament({ ...editingTournament, title: e.target.value })} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                <select value={editingTournament.category || 'adventure-park'} onChange={(e) => setEditingTournament({ ...editingTournament, category: e.target.value })} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs">
                  {(overview?.categories || []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <select value={editingTournament.status || 'live'} onChange={(e) => setEditingTournament({ ...editingTournament, status: e.target.value as 'live' | 'upcoming' | 'ended' })} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs">
                  <option value="live">Live</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="ended">Ended</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input type="number" min={5} max={100} value={editingTournament.questionCount || 15} onChange={(e) => setEditingTournament({ ...editingTournament, questionCount: Number(e.target.value) })} placeholder="Questions" className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                <input type="number" min={8} max={120} value={editingTournament.secondsPerQuestion || 25} onChange={(e) => setEditingTournament({ ...editingTournament, secondsPerQuestion: Number(e.target.value) })} placeholder="Seconds/Q" className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
                <select value={editingTournament.venueId || ''} onChange={(e) => setEditingTournament({ ...editingTournament, venueId: e.target.value || null })} className="rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs">
                  {isPlatformAdmin && <option value="">Global Event</option>}
                  {(overview?.venues || []).map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </div>
              <textarea rows={2} placeholder="Description" value={editingTournament.description || ''} onChange={(e) => setEditingTournament({ ...editingTournament, description: e.target.value })} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs" />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer">Save Tournament</button>
            </form>
          )}

          <div className="space-y-3">
            {(overview?.tournaments || []).map((t) => (
              <div key={t.id} className="p-4 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold uppercase text-[#E8771F]">{t.status} · {t.category}</div>
                  <div className="font-display font-bold text-base text-[#1A1A1A] dark:text-white">{t.title}</div>
                  <div className="text-xs text-neutral-500">{t.questionCount} Qs · {t.secondsPerQuestion}s/Q · {t.participantCount || 0} participants</div>
                </div>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setEditingTournament(t)} className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 cursor-pointer" aria-label={`Edit ${t.title}`}>
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      const token = user ? await getIdToken() : null;
                      await adminDeleteTournament(t.id, token, adminSecret || undefined);
                      setStatusMsg(`Deleted tournament ${t.title}`);
                      await loadOverview();
                    }}
                    className="p-2 rounded-lg border border-neutral-200 dark:border-neutral-700 text-red-600 cursor-pointer"
                    aria-label={`Delete ${t.title}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 5: ARENAS, SETTINGS & ANALYTICS */}
      {tab === 'settings' && (
        <section className="space-y-6">
          {/* Participation Analytics */}
          <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-[#E8771F]" />
              Participation by Gaming Arena
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              {(overview?.categories || []).map((c) => (
                <div key={c.id} className="p-3.5 rounded-xl border border-neutral-200 dark:border-neutral-800">
                  <div className="text-xs font-semibold text-neutral-500 truncate">{c.name}</div>
                  <div className="font-mono text-2xl font-bold text-[#E8771F] mt-1 tabular-nums">
                    {overview?.analytics?.categoryBreakdown?.[c.id] || 0}
                  </div>
                  <div className="text-[11px] text-neutral-400">plays recorded</div>
                </div>
              ))}
            </div>
          </div>

          {isPlatformAdmin && settingsDraft && (
            <form onSubmit={handleSaveSettings} className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-5">
              <h2 className="font-display text-xl font-bold text-[#1A1A1A] dark:text-white">
                Global Mode Timers, Scoring &amp; Badge Rules
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {Object.entries(settingsDraft.timers).map(([modeKey, sec]) => (
                  <div key={modeKey}>
                    <label className="block text-xs font-semibold capitalize mb-1">{modeKey.replace('-', ' ')} (s)</label>
                    <input
                      type="number"
                      min={5}
                      max={180}
                      value={sec}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          timers: { ...settingsDraft.timers, [modeKey]: Number(e.target.value) }
                        })
                      }
                      className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-mono"
                    />
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <div>
                  <label className="block text-xs font-semibold mb-1">Points per Correct</label>
                  <input type="number" min={1} max={10} value={settingsDraft.pointsPerCorrect} onChange={(e) => setSettingsDraft({ ...settingsDraft, pointsPerCorrect: Number(e.target.value) })} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Quiz Master Min Quizzes</label>
                  <input type="number" min={1} max={50} value={settingsDraft.badgeRules.quizMasterMinQuizzes} onChange={(e) => setSettingsDraft({ ...settingsDraft, badgeRules: { ...settingsDraft.badgeRules, quizMasterMinQuizzes: Number(e.target.value) } })} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Knowledge Expert Pts</label>
                  <input type="number" min={10} max={5000} value={settingsDraft.badgeRules.knowledgeExpertPoints} onChange={(e) => setSettingsDraft({ ...settingsDraft, badgeRules: { ...settingsDraft.badgeRules, knowledgeExpertPoints: Number(e.target.value) } })} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-mono" />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Daily Streak Target (d)</label>
                  <input type="number" min={2} max={30} value={settingsDraft.badgeRules.dailyStreakTarget} onChange={(e) => setSettingsDraft({ ...settingsDraft, badgeRules: { ...settingsDraft.badgeRules, dailyStreakTarget: Number(e.target.value) } })} className="w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-[#1A1A1A] px-3 py-2 text-xs font-mono" />
                </div>
              </div>

              <button type="submit" className="px-5 py-2.5 rounded-xl bg-[#E8771F] text-white text-xs font-bold cursor-pointer">
                Save Platform Settings
              </button>
            </form>
          )}

          {isPlatformAdmin && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-3">
                <h3 className="font-display text-lg font-bold">Arena Publication Status</h3>
                {(overview?.categories || []).map((cat) => (
                  <div key={cat.id} className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                    <div>
                      <div className="text-sm font-bold">{cat.name}</div>
                      <div className="text-xs text-neutral-500">{cat.questionCount} questions</div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        const token = user ? await getIdToken() : null;
                        await adminToggleCategory(cat.id, { published: !cat.published }, token, adminSecret || undefined);
                        await loadOverview();
                      }}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${cat.published ? 'bg-emerald-600 text-white' : 'bg-neutral-200 dark:bg-neutral-700'}`}
                    >
                      {cat.published ? 'Published' : 'Paused'}
                    </button>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl bg-white dark:bg-[#222222] border border-neutral-200 dark:border-neutral-800 p-6 space-y-3">
                <h3 className="font-display text-lg font-bold">Education Arena Class Banks</h3>
                {[5, 6, 7, 8, 9, 10].map((cls) => {
                  const pub = overview?.classPublished?.[String(cls)] !== false;
                  return (
                    <div key={cls} className="p-3 rounded-xl border border-neutral-200 dark:border-neutral-800 flex items-center justify-between">
                      <div className="text-sm font-bold">Class {cls} (Maharashtra Board)</div>
                      <button
                        type="button"
                        onClick={async () => {
                          const token = user ? await getIdToken() : null;
                          await adminToggleClass(cls, !pub, token, adminSecret || undefined);
                          await loadOverview();
                        }}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${pub ? 'bg-emerald-600 text-white' : 'bg-neutral-200 dark:bg-neutral-700'}`}
                      >
                        {pub ? 'Published' : 'Paused'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
