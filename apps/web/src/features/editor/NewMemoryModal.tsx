'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Maximize2, 
  Minimize2, 
  Play, 
  Pause, 
  Trash2, 
  Camera,
  List,
  ListOrdered,
  Loader2,
  LocateFixed
} from 'lucide-react';
import { db, DbMemory, DbMediaItem, syncMemoriesToLocalStorage } from '../../lib/db';
import { detectLocationAndWeather } from '../../lib/locationWeather';
import { useAppStore } from '../../stores/useAppStore';
import { useAudioRecorder, formatSeconds } from '../../hooks/useAudioRecorder';
import { AudioPlayerCard } from '../../components/AudioPlayerCard';

export interface FormDataType {
  title: string;
  content: string;
  mood: string;
  moodIcon: string;
  moodScore: number;
  tags: string[];
  image: string | null;
  date: string;
  location: string;
  lat?: number;
  lng?: number;
  weather: string;
  weatherIcon: string;
  weatherDetailed: string;
}

export const initialFormState: FormDataType = {
  title: '',
  content: '',
  mood: 'Serene & Joyful',
  moodIcon: '☀️',
  moodScore: 4,
  tags: [],
  image: null,
  date: new Date().toISOString(),
  location: '',
  lat: undefined,
  lng: undefined,
  weather: '',
  weatherIcon: '',
  weatherDetailed: '',
};

const INSPIRATIONAL_PROMPTS = [
  'What gave you an unexpected sense of gratitude today?',
  'Describe a quiet sound or scent you noticed this afternoon.',
  'What is one gentle intention you wish to hold for tomorrow?',
  'What was a small moment of beauty that caught you off guard?',
  'How did you care for your energy and peace today?',
];

interface NewMemoryModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSave?: (entry: any) => void;
}

export const NewMemoryModal: React.FC<NewMemoryModalProps> = ({
  isOpen: propsIsOpen,
  onClose: propsOnClose,
  onSave: propsOnSave,
}) => {
  const { isNewMemoryModalOpen, closeEditorModal } = useAppStore();
  const isOpen = propsIsOpen !== undefined ? propsIsOpen : isNewMemoryModalOpen;
  const handleClose = propsOnClose || closeEditorModal;

  // Form state
  const [formData, setFormData] = useState<FormDataType>(initialFormState);
  const [tagsInput, setTagsInput] = useState('');

  // Inspirational prompt banner (ephemeral, not saved to content)
  const [showPromptBanner, setShowPromptBanner] = useState(true);
  const [promptIndex, setPromptIndex] = useState(0);

  // Audio Recorder Hook
  const {
    isRecording,
    recordingSeconds,
    audioData,
    startRecording,
    stopRecording,
    clearAudio,
  } = useAudioRecorder();

  // Zen mode & UI state
  const [isZenMode, setIsZenMode] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const editorContentRef = useRef<HTMLDivElement>(null);

  // AI Voice-to-Reflection state
  const [isAiProcessing, setIsAiProcessing] = useState(false);
  const [aiProcessingStep, setAiProcessingStep] = useState<string>('');
  const [aiError, setAiError] = useState<string | null>(null);

  // Automatic location & live weather detection state
  const [isDetectingContext, setIsDetectingContext] = useState(false);
  const detectRunIdRef = useRef(0);

  const runContextDetection = async (forceOverwrite = false) => {
    const runId = ++detectRunIdRef.current;
    setIsDetectingContext(true);
    try {
      const ctx = await detectLocationAndWeather();
      if (detectRunIdRef.current !== runId) return;
      if (ctx.status !== 'unavailable') {
        setFormData((prev) => ({
          ...prev,
          location: forceOverwrite || !prev.location.trim() ? ctx.location : prev.location,
          lat: ctx.lat ?? prev.lat,
          lng: ctx.lng ?? prev.lng,
          weather: forceOverwrite || !prev.weather.trim() ? ctx.weather : prev.weather,
          weatherIcon:
            forceOverwrite || !prev.weatherIcon ? ctx.weatherIcon : prev.weatherIcon,
          weatherDetailed:
            forceOverwrite || !prev.weatherDetailed
              ? ctx.weatherDetailed
              : prev.weatherDetailed,
        }));
      }
    } finally {
      if (detectRunIdRef.current === runId) {
        setIsDetectingContext(false);
      }
    }
  };

  const handleGenerateFromVoice = async () => {
    if (isAiProcessing) return;

    let blob = audioData?.blob;
    if (!blob && audioData?.url) {
      try {
        const res = await fetch(audioData.url);
        blob = await res.blob();
      } catch (e) {
        console.warn('Could not retrieve audio blob from URL:', e);
      }
    }

    if (!blob) {
      setAiError('Please record an audio reflection first before generating insights.');
      return;
    }

    setAiError(null);
    setIsAiProcessing(true);
    setAiProcessingStep('Transcribing audio & synthesizing reflection...');

    try {
      const formDataToSend = new FormData();
      formDataToSend.append('audio', blob, 'voice-reflection.webm');

      const response = await fetch('/api/ai/transcribe-reflect', {
        method: 'POST',
        body: formDataToSend,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze voice reflection.');
      }

      // Map returned mood
      const moodMap: Record<string, { mood: string; moodIcon: string; moodScore: number }> = {
        'Sunny & Warm': { mood: 'Sunny & Warm', moodIcon: '☀️', moodScore: 4 },
        'Serene & Joyful': { mood: 'Serene & Joyful', moodIcon: '☀️', moodScore: 4 },
        'Luminous & Inspired': { mood: 'Luminous & Inspired', moodIcon: '✨', moodScore: 5 },
        'Cloudy & Pensive': { mood: 'Cloudy & Pensive', moodIcon: '🌤️', moodScore: 3 },
        'Grounding & Centered': { mood: 'Grounding & Centered', moodIcon: '🌱', moodScore: 3 },
        'Overcast & Reflective': { mood: 'Overcast & Reflective', moodIcon: '☁️', moodScore: 2 },
        'Overcast & Slow': { mood: 'Overcast & Slow', moodIcon: '☁️', moodScore: 2 },
        'Rainy & Melancholic': { mood: 'Rainy & Melancholic', moodIcon: '🌧️', moodScore: 1 },
        'Heavy Thoughts': { mood: 'Heavy Thoughts', moodIcon: '🌧️', moodScore: 1 },
      };

      const moodInfo = moodMap[data.mood] || {
        mood: data.mood || 'Sunny & Warm',
        moodIcon: '☀️',
        moodScore: 4,
      };

      const rawContent: string = data.content || '';
      const tags: string[] = Array.isArray(data.tags) ? data.tags : [];

      setFormData((prev) => ({
        ...prev,
        title: data.title || prev.title,
        content: rawContent,
        mood: moodInfo.mood,
        moodIcon: moodInfo.moodIcon,
        moodScore: moodInfo.moodScore,
        tags,
      }));

      setTagsInput(tags.map((t) => (t.startsWith('#') ? t : `#${t}`)).join(', '));

      // Hydrate contentEditable editor with styled blockquote elements
      if (editorContentRef.current) {
        const lines = rawContent.split('\n');
        const htmlParts: string[] = [];
        let currentPara: string[] = [];

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('>')) {
            if (currentPara.length > 0) {
              htmlParts.push(`<div>${currentPara.join(' ')}</div>`);
              currentPara = [];
            }
            const quoteContent = trimmed.replace(/^>\s*/, '');
            htmlParts.push(
              `<blockquote class="border-l-2 border-[var(--border-subtle)] pl-3 italic text-[var(--text-main)] font-serif text-sm my-2">${quoteContent}</blockquote>`
            );
          } else if (trimmed === '') {
            if (currentPara.length > 0) {
              htmlParts.push(`<div>${currentPara.join(' ')}</div>`);
              currentPara = [];
            }
          } else {
            currentPara.push(trimmed);
          }
        }
        if (currentPara.length > 0) {
          htmlParts.push(`<div>${currentPara.join(' ')}</div>`);
        }

        editorContentRef.current.innerHTML = htmlParts.join('<br/>');
      }
    } catch (err: any) {
      console.error('Voice-to-reflection error:', err);
      const rawMsg = String(err?.message || '');
      const looksLikeRawUpstreamError =
        rawMsg.startsWith('{') ||
        /\b(503|429|500|502|504|404)\b|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|Timeout/i.test(rawMsg);
      setAiError(
        looksLikeRawUpstreamError || !rawMsg
          ? 'Voice AI is temporarily busy—your audio recording is still saved, or try again in a moment.'
          : rawMsg
      );
    } finally {
      setIsAiProcessing(false);
      setAiProcessingStep('');
    }
  };

  // Cycle prompt helper
  const cycleNextPrompt = () => {
    setPromptIndex((prev) => (prev + 1) % INSPIRATIONAL_PROMPTS.length);
  };

  const activePrompt = INSPIRATIONAL_PROMPTS[promptIndex] || INSPIRATIONAL_PROMPTS[0]!;

  // Lifecycle: Reset form state when modal opens (isOpen transitions from false to true)
  const prevIsOpenRef = useRef(false);
  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      setFormData({
        ...initialFormState,
        date: new Date().toISOString(),
      });
      setTagsInput('');
      setShowPromptBanner(true);
      clearAudio();
      setIsZenMode(false);
      setIsAiProcessing(false);
      setAiProcessingStep('');
      setAiError(null);
      if (editorContentRef.current) {
        editorContentRef.current.innerHTML = '';
      }
      runContextDetection(true);
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen]);

  if (!isOpen) return null;

  // Close & Cancel Reset handler
  const handleCloseAndReset = () => {
    setFormData({
      ...initialFormState,
      date: new Date().toISOString(),
    });
    setTagsInput('');
    clearAudio();
    setIsAiProcessing(false);
    setAiProcessingStep('');
    setAiError(null);
    if (editorContentRef.current) {
      editorContentRef.current.innerHTML = '';
    }
    handleClose();
  };

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setFormData((prev) => ({ ...prev, image: event.target?.result as string }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Rich Text Formatting Commands
  const handleFormatCommand = (command: string) => {
    if (editorContentRef.current) {
      editorContentRef.current.focus();
      document.execCommand(command, false);
      setFormData((prev) => ({ ...prev, content: editorContentRef.current?.innerHTML || '' }));
    }
  };

  // User Quotation Blockquote Handler
  const handleQuoteClick = () => {
    const editor = editorContentRef.current;
    if (!editor) return;
    editor.focus();

    const selection = window.getSelection();
    if (selection && selection.rangeCount > 0) {
      const range = selection.getRangeAt(0);
      const selectedText = range.toString().trim();

      const blockquote = document.createElement('blockquote');
      blockquote.className = 'border-l-2 border-[var(--border-subtle)] pl-3 italic text-[var(--text-main)] font-serif text-sm my-2';
      blockquote.textContent = selectedText || 'A quiet pause in the afternoon...';

      range.deleteContents();
      range.insertNode(blockquote);

      // Create a newline after blockquote so user can continue writing naturally
      const br = document.createElement('br');
      blockquote.parentNode?.insertBefore(br, blockquote.nextSibling);

      range.setStartAfter(br);
      range.setEndAfter(br);
      selection.removeAllRanges();
      selection.addRange(range);

      setFormData((prev) => ({ ...prev, content: editor.innerHTML }));
    }
  };

  const handleSave = async () => {
    const nowIso = new Date().toISOString();
    const cleanLocation = formData.location.trim();
    const editorHtml = editorContentRef.current?.innerHTML || formData.content || '';

    // Process editor HTML to formatted plain text, preserving inline blockquotes and line breaks
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = editorHtml;

    // Convert each <blockquote> into markdown blockquote lines in exact inline chronological order
    tempDiv.querySelectorAll('blockquote').forEach((bq) => {
      const bqText = (bq.textContent || bq.innerText || '').trim();
      const quoteLines = bqText.split('\n').map((l) => `> ${l.trim()}`).join('\n');
      const textNode = document.createTextNode(`\n${quoteLines}\n`);
      bq.replaceWith(textNode);
    });

    // Preserve line breaks for manual breaks (<br>) and block elements (p, div, li, tr)
    tempDiv.querySelectorAll('br').forEach((br) => {
      br.replaceWith(document.createTextNode('\n'));
    });
    tempDiv.querySelectorAll('p, div, li, tr').forEach((el) => {
      el.appendChild(document.createTextNode('\n'));
    });

    const fullContent = (tempDiv.textContent || tempDiv.innerText || '')
      .replace(/\r\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    // Use real detected coordinates when available (never fake San Francisco coordinates)
    const lat = typeof formData.lat === 'number' && Number.isFinite(formData.lat) ? formData.lat : undefined;
    const lng = typeof formData.lng === 'number' && Number.isFinite(formData.lng) ? formData.lng : undefined;

    const finalTags = (tagsInput ? tagsInput.split(',') : formData.tags)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));

    const memoryId = `entry-${Date.now()}`;

    const cleanWeather = formData.weather
      .trim()
      .replace(/^(\d+°[CF]\s+)\1+/i, '$1');
    const cleanWeatherDetailed =
      cleanWeather && cleanLocation && (!formData.weatherDetailed || formData.weather !== cleanWeather)
        ? `${cleanWeather} · ${cleanLocation}`
        : formData.weatherDetailed || cleanWeather;

    const newMemory: DbMemory = {
      id: memoryId,
      userId: 'user-1',
      title: formData.title.trim() || 'Gentle Reflection',
      content: fullContent.trim() || editorHtml.trim(),
      quote: undefined,
      date: nowIso,
      entryDate: nowIso,
      createdAt: nowIso,
      updatedAt: nowIso,
      weather: cleanWeather,
      weatherDetailed: cleanWeatherDetailed || undefined,
      weatherIcon: formData.weatherIcon || (cleanWeather ? '🌤️' : undefined),
      location: cleanLocation,
      lat,
      lng,
      mood: `${formData.moodIcon} ${formData.mood}`,
      moodScore: formData.moodScore,
      moodDetailed: `${formData.moodScore * 20}% Mindful Clarity`,
      paragraphs: fullContent.split(/\n\s*\n/).filter(Boolean),
      tags: finalTags.length > 0 ? finalTags : ['#reflection'],
      image: formData.image || undefined,
      photos: formData.image ? [formData.image] : [],
      isFavorite: false,
      isEncrypted: true,
      audio: audioData
        ? {
            duration: audioData.formattedDuration,
            totalSeconds: audioData.duration,
            title: 'Voice Reflection',
            blob: audioData.blob,
          }
        : undefined,
    };

    try {
      // 1. Insert memory into Dexie IndexedDB
      await db.memories.add(newMemory);

      // 2. If photo is attached, insert into mediaVault
      if (formData.image) {
        const mediaRecord: DbMediaItem = {
          id: `media-${Date.now()}`,
          title: formData.title.trim() || 'Memory Snapshot',
          date: nowIso,
          dateCaptured: nowIso,
          location: cleanLocation || 'Private Vault',
          locationName: cleanLocation ? `${cleanLocation} • Just now` : 'Just now',
          coords:
            typeof lat === 'number' && typeof lng === 'number'
              ? `${Math.abs(lat).toFixed(4)}° ${lat >= 0 ? 'N' : 'S'}, ${Math.abs(lng).toFixed(4)}° ${
                  lng >= 0 ? 'E' : 'W'
                }`
              : undefined,
          camera: 'Web / Client Upload',
          lens: 'Standard Capture',
          image: formData.image,
          url: formData.image,
          thumbnailUrl: formData.image,
          isFavorite: false,
          linkedMemoryId: memoryId,
          entryId: memoryId,
        };
        await db.mediaVault.add(mediaRecord);
      }

      // Sync to crash-proof localStorage mirror immediately after Dexie write resolves
      await syncMemoriesToLocalStorage();

      // 3. Background semantic embedding generation for Semantic Memory Echoes (Pilar 2)
      const textToEmbed = `${newMemory.title}\n${newMemory.content}\n${newMemory.tags.join(' ')}`;
      setTimeout(async () => {
        try {
          const { generateEmbedding } = await import('../../lib/embeddings');
          const embedding = await generateEmbedding(textToEmbed);
          if (embedding && embedding.length > 0) {
            await db.memories.update(memoryId, { embedding });
            await syncMemoriesToLocalStorage();
            console.log(`[Aetheria Echoes] Generated and stored embedding for memory ${memoryId}`);
          }
        } catch (embedErr) {
          console.warn('[Aetheria Echoes] Background embedding generation failed:', embedErr);
        }
      }, 0);
    } catch (err) {
      console.error('Failed to save to Dexie IndexedDB:', err);
    }

    propsOnSave?.(newMemory);

    // Form State Reset Lifecycle: Reset state on successful save
    setFormData({
      ...initialFormState,
      date: new Date().toISOString(),
    });
    setTagsInput('');
    clearAudio();
    setIsAiProcessing(false);
    setAiProcessingStep('');
    setAiError(null);
    if (editorContentRef.current) {
      editorContentRef.current.innerHTML = '';
    }
    handleClose();
  };

  return (
    <div className="fixed inset-0 bg-black/55 backdrop-blur-xs z-50 flex items-end md:items-center justify-center p-0 md:p-4 select-none">
      {/* Hidden file input for photos */}
      <input
        type="file"
        ref={photoInputRef}
        onChange={handlePhotoSelect}
        accept="image/*"
        className="hidden"
      />

      {/* Modal Container */}
      <div
        className={`bg-[var(--bg-card)] border-t md:border border-[var(--border-subtle)] w-full max-w-2xl rounded-t-3xl md:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] md:max-h-[90vh] slide-up safe-bottom transition-all duration-300 ${
          isZenMode ? 'zen-mode-active' : ''
        }`}
      >
        {/* Drag handle for mobile */}
        <div className="md:hidden w-10 h-1 rounded-full bg-[var(--border-subtle)] mx-auto mt-2.5 mb-1 shrink-0" />

        {/* 1. Modal Header Actions */}
        <div className="sticky top-0 z-20 shrink-0 p-3.5 sm:p-4 px-4 sm:px-6 border-b border-[var(--border-subtle)] flex items-center justify-between bg-[var(--bg-sidebar)]">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-[var(--text-main)]">New Memory</span>
            <span className="text-[10px] sm:text-[11px] bg-[var(--accent-soft)] text-[var(--accent)] px-2 py-0.5 rounded-full font-medium">
              IndexedDB • Local E2EE
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setIsZenMode(!isZenMode)}
              title="Toggle Zen Mode"
              className="p-1.5 rounded-xl hover:bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-main)] transition-all cursor-pointer"
            >
              {isZenMode ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              onClick={handleCloseAndReset}
              title="Close modal"
              className="text-[var(--text-muted)] hover:text-[var(--text-main)] p-1.5 rounded-xl hover:bg-[var(--bg-base)] transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 2. Interactive Metadata Tags */}
        <div className="sticky top-[52px] z-10 shrink-0 px-4 sm:px-6 py-2.5 sm:py-3 bg-[var(--bg-base)] border-b border-[var(--border-subtle)] flex flex-wrap items-center gap-2 text-xs no-scrollbar">
          {/* Date Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-main)] shrink-0">
            <span>📅</span>
            <input
              type="text"
              value={formData.date ? new Date(formData.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Today'}
              onChange={(e) => setFormData((prev) => ({ ...prev, date: e.target.value }))}
              className="bg-transparent border-none focus:outline-none text-xs w-28 text-[var(--text-main)]"
            />
          </div>

          {/* Weather Badge */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-main)] shrink-0">
            <span>{formData.weatherIcon || '🌤️'}</span>
            <input
              type="text"
              value={formData.weather}
              onChange={(e) => setFormData((prev) => ({ ...prev, weather: e.target.value }))}
              placeholder={isDetectingContext ? 'Detecting weather...' : 'Weather (optional)'}
              className="bg-transparent border-none focus:outline-none text-xs w-32 text-[var(--text-main)] placeholder-[var(--text-muted)]"
            />
          </div>

          {/* Location Badge + Refresh Pin Button */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--bg-card)] border border-[var(--border-subtle)] text-[var(--text-main)] shrink-0">
            <span>📍</span>
            <input
              type="text"
              value={formData.location}
              onChange={(e) => setFormData((prev) => ({ ...prev, location: e.target.value }))}
              placeholder={isDetectingContext ? 'Detecting location...' : 'Add location...'}
              className="bg-transparent border-none focus:outline-none text-xs w-32 text-[var(--text-main)] placeholder-[var(--text-muted)]"
            />
            <button
              type="button"
              onClick={() => runContextDetection(true)}
              disabled={isDetectingContext}
              title="Refresh Location & Weather"
              className="p-0.5 rounded-md text-[var(--text-muted)] hover:text-[var(--accent)] transition-colors cursor-pointer disabled:opacity-50"
            >
              {isDetectingContext ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <LocateFixed className="w-3 h-3" />
              )}
            </button>
          </div>

          {isDetectingContext && (
            <span className="text-[11px] text-[var(--text-muted)] italic flex items-center gap-1 shrink-0">
              Detecting location &amp; weather...
            </span>
          )}

          {/* Mood Selector */}
          <div className="flex items-center gap-1 ml-auto shrink-0">
            <span className="text-[var(--text-muted)] mr-1 hidden sm:inline">Mood:</span>
            {[
              { score: 1, emoji: '🌧️', label: 'Heavy Thoughts' },
              { score: 2, emoji: '☁️', label: 'Overcast & Slow' },
              { score: 3, emoji: '🌱', label: 'Grounding & Centered' },
              { score: 4, emoji: '☀️', label: 'Serene & Joyful' },
              { score: 5, emoji: '✨', label: 'Luminous & Inspired' },
            ].map((m) => (
              <button
                key={m.score}
                type="button"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    moodScore: m.score,
                    mood: m.label,
                    moodIcon: m.emoji,
                  }))
                }
                className={`p-1 text-sm rounded-lg cursor-pointer transition-all ${
                  formData.moodScore === m.score
                    ? 'bg-[var(--accent-soft)] ring-1 ring-[var(--accent)] scale-110'
                    : 'hover:bg-[var(--bg-card)]'
                }`}
              >
                {m.emoji}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Editor Body Container */}
        <div id="editor-body-container" className="p-4 sm:p-6 flex-1 min-h-0 overflow-y-auto space-y-3.5">
          {/* Title Input */}
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
            disabled={isAiProcessing}
            placeholder="Give this moment a gentle title..."
            className={`w-full bg-transparent text-base sm:text-lg font-semibold placeholder-[var(--text-muted)] focus:outline-none border-b border-transparent focus:border-[var(--accent)] pb-1.5 text-[var(--text-main)] transition-opacity duration-300 ${
              isAiProcessing ? 'opacity-40 pointer-events-none' : ''
            }`}
          />

          {/* Rich Text Toolbar */}
          <div className="flex items-center gap-1 sm:gap-1.5 border-b border-[var(--border-subtle)] pb-2 text-xs text-[var(--text-muted)] overflow-x-auto no-scrollbar">
            {/* Bold */}
            <button
              type="button"
              title="Bold"
              onClick={() => handleFormatCommand('bold')}
              className="px-2 py-1 rounded-lg hover:bg-[var(--bg-base)] font-bold text-[var(--text-main)] cursor-pointer"
            >
              B
            </button>
            {/* Italic */}
            <button
              type="button"
              title="Italic"
              onClick={() => handleFormatCommand('italic')}
              className="px-2 py-1 rounded-lg hover:bg-[var(--bg-base)] italic text-[var(--text-main)] font-serif cursor-pointer"
            >
              /
            </button>
            {/* Underline */}
            <button
              type="button"
              title="Underline"
              onClick={() => handleFormatCommand('underline')}
              className="px-2 py-1 rounded-lg hover:bg-[var(--bg-base)] underline text-[var(--text-main)] cursor-pointer"
            >
              U
            </button>

            <span className="w-px h-4 bg-[var(--border-subtle)] mx-0.5" />

            {/* Bulleted List */}
            <button
              type="button"
              title="Bulleted list"
              onClick={() => handleFormatCommand('insertUnorderedList')}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-base)] text-[var(--text-main)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <List className="w-4 h-4" />
            </button>

            {/* Numbered List */}
            <button
              type="button"
              title="Numbered list"
              onClick={() => handleFormatCommand('insertOrderedList')}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-base)] text-[var(--text-main)] hover:text-[var(--accent)] transition-colors cursor-pointer"
            >
              <ListOrdered className="w-4 h-4" />
            </button>

            {/* Editorial Blockquote Button */}
            <button
              type="button"
              title="Editorial Quote block"
              onClick={handleQuoteClick}
              className="p-1.5 rounded-lg hover:bg-[var(--bg-base)] text-[var(--text-main)] hover:text-[var(--accent)] transition-colors cursor-pointer font-serif font-bold text-sm leading-none"
            >
              "
            </button>

            <span className="w-px h-4 bg-[var(--border-subtle)] mx-0.5" />

            {/* Audio Recording Toggle Button */}
            {isRecording ? (
              <button
                type="button"
                onClick={stopRecording}
                className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-500 border border-rose-500/30 font-medium flex items-center gap-1.5 shrink-0 transition-all cursor-pointer animate-pulse"
                title="Stop recording"
              >
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                <span className="text-xs font-mono font-semibold">
                  Recording ({formatSeconds(recordingSeconds)}) - Tap to Stop
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={startRecording}
                title="Record Audio Voice Memo"
                className="px-2.5 py-1 rounded-lg hover:bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-main)] flex items-center gap-1.5 shrink-0 transition-all cursor-pointer"
              >
                <span className="text-sm">🎙️</span>
                <span className="text-xs">Record Audio</span>
              </button>
            )}

            {/* Prompt Button (Toggles ephemeral banner) */}
            <button
              type="button"
              onClick={() => setShowPromptBanner(!showPromptBanner)}
              title="Toggle inspirational prompt"
              className={`px-2.5 py-1 rounded-lg hover:bg-[var(--bg-base)] text-[var(--accent)] shrink-0 font-medium flex items-center gap-1 cursor-pointer transition-colors ${
                showPromptBanner ? 'bg-[var(--accent-soft)]' : ''
              }`}
            >
              <span>💡 Prompt</span>
            </button>

            {/* Add Photo Button */}
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              className="px-2.5 py-1 rounded-lg hover:bg-[var(--bg-base)] text-[var(--text-muted)] hover:text-[var(--text-main)] shrink-0 flex items-center gap-1.5 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5 text-[var(--accent)]" />
              <span>{formData.image ? 'Change Photo' : '📷 Add Photo'}</span>
            </button>
          </div>

          {/* Ephemeral Inspirational Prompt Banner (Above Content Input, NOT inserted into text) */}
          {showPromptBanner && (
            <div className="flex items-center justify-between p-3 rounded-xl bg-[var(--accent-soft)]/25 border-l-4 border-[var(--accent)] my-2 animate-fade-in select-none">
              <p className="text-xs italic text-[var(--accent)] font-medium">
                "{activePrompt}"
              </p>
              <button
                type="button"
                onClick={cycleNextPrompt}
                className="text-[10px] text-[var(--accent)] hover:underline font-mono ml-3 shrink-0 cursor-pointer"
                title="Cycle next reflection prompt"
              >
                Cycle Prompt ↺
              </button>
            </div>
          )}

          {/* Photo Thumbnail Preview if attached */}
          {formData.image && (
            <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-[var(--border-subtle)] group">
              <img src={formData.image} alt="Memory Snapshot" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => setFormData((prev) => ({ ...prev, image: null }))}
                className="absolute top-2 right-2 p-1.5 bg-black/60 rounded-full text-white text-xs hover:bg-black/90 cursor-pointer"
                title="Remove photo"
              >
                ✕
              </button>
            </div>
          )}

          {/* Audio Preview Card (when audioData exists) */}
          {audioData && (
            <AudioPlayerCard
              audio={audioData}
              onDelete={() => {
                setAiError(null);
                clearAudio();
              }}
              onAutoFill={handleGenerateFromVoice}
              isAutoFilling={isAiProcessing}
            />
          )}

          {/* Friendly AI Error Banner (preserves recorded audio) */}
          {aiError && !isAiProcessing && (
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-800 dark:text-amber-200 my-2">
              <span className="leading-relaxed">{aiError}</span>
              <div className="flex items-center gap-2 shrink-0">
                {audioData && (
                  <button
                    type="button"
                    onClick={handleGenerateFromVoice}
                    className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-900 dark:text-amber-100 font-medium cursor-pointer transition-colors"
                  >
                    Retry
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setAiError(null)}
                  className="p-1 text-amber-700/80 dark:text-amber-200/70 hover:text-amber-900 dark:hover:text-amber-100 cursor-pointer"
                  aria-label="Dismiss voice AI message"
                >
                  ✕
                </button>
              </div>
            </div>
          )}

          {/* AI Processing Banner */}
          {isAiProcessing && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-[var(--accent-soft)]/20 border border-[var(--accent)]/20 text-xs text-[var(--accent)] animate-pulse my-2 select-none">
              <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              <span>{aiProcessingStep || 'Transcribing audio & synthesizing reflection...'}</span>
            </div>
          )}

          {/* Editable Content Area with Editorial Blockquote Support */}
          <div
            ref={editorContentRef}
            contentEditable={!isAiProcessing}
            suppressContentEditableWarning
            onInput={() => {
              if (editorContentRef.current) {
                setFormData((prev) => ({
                  ...prev,
                  content: editorContentRef.current!.innerHTML,
                }));
              }
            }}
            className={`w-full min-h-[140px] sm:min-h-[180px] text-xs sm:text-sm text-[var(--text-main)] focus:outline-none leading-relaxed transition-all p-2.5 rounded-xl border border-transparent focus:border-[var(--accent)]/30 ${
              isAiProcessing ? 'opacity-40 pointer-events-none bg-[var(--accent-soft)]/5' : ''
            }`}
            data-placeholder="Write with calm clarity..."
          />

          {/* Bottom Tags Input */}
          <div className="pt-1">
            <label className="text-[11px] text-[var(--text-muted)] block mb-1 font-medium">
              Tags (separated by comma):
            </label>
            <input
              type="text"
              value={tagsInput}
              disabled={isAiProcessing}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="#calm, #reflection, #gratitude"
              className={`w-full bg-[var(--bg-base)] border border-[var(--border-subtle)] rounded-xl px-3 py-1.5 text-xs text-[var(--accent)] focus:outline-none focus:border-[var(--accent)] transition-opacity ${
                isAiProcessing ? 'opacity-40 pointer-events-none' : ''
              }`}
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="shrink-0 sticky bottom-0 z-20 p-3 sm:p-4 px-4 sm:px-6 border-t border-[var(--border-subtle)] bg-[var(--bg-sidebar)] flex items-center justify-between">
          <span className="text-[11px] text-[var(--text-muted)] hidden sm:flex items-center gap-1.5">
            <span className="text-emerald-500">🔒</span>
            Encrypted client-side (AES-256)
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              type="button"
              onClick={handleCloseAndReset}
              className="px-3.5 py-2 rounded-xl text-xs font-medium hover:bg-[var(--bg-base)] text-[var(--text-muted)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="flex-1 sm:flex-initial px-5 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] active:scale-95 text-[var(--accent-contrast)] text-xs font-semibold rounded-xl shadow-sm flex items-center justify-center gap-1.5 transition-all cursor-pointer"
            >
              <span>🔒 Save Reflection</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
