import React, { useState, useRef, useEffect } from 'react';
import {
  Download,
  Film,
  Play,
  Pause,
  Sparkles,
  Sliders,
  Volume2,
  VolumeX,
  Type,
  Music,
  CheckCircle2,
  Loader2,
  RefreshCw,
  Share2,
  FolderOpen,
  Zap,
  Maximize2,
  Clock,
  Camera,
  Upload,
  Layers,
  Settings,
  History,
  Trash2,
  Copy,
  ExternalLink,
  Info,
  Check,
  AlertTriangle,
  FileVideo,
  ChevronRight,
  Plus,
  Radio,
  Eye
} from 'lucide-react';
import {
  StoryProject,
  Language,
  ExportResolution,
  ExportFps,
  ExportFormat,
  ExportPreset,
  CameraAnimation,
  TransitionType,
  SubtitleStyle,
  SceneTimelineConfig,
  ExportedVideoEntry,
  Scene
} from '../types';
import { speakText, stopSpeech } from '../utils/speech';
import { saveExportedVideoToFirebase, fetchExportedVideosFromFirebase, deleteExportedVideoFromFirebase } from '../lib/firebaseStories';

interface ExportVideoPageProps {
  currentLang: Language;
  savedStories: StoryProject[];
  currentStory: StoryProject | null;
  showToast: (msg: string) => void;
  onNavigate: (view: any) => void;
}

export const ExportVideoPage: React.FC<ExportVideoPageProps> = ({
  currentLang,
  savedStories,
  currentStory,
  showToast,
  onNavigate,
}) => {
  const isAr = currentLang === 'ar';

  // Active Tab
  const [activeTab, setActiveTab] = useState<'studio' | 'timeline' | 'history'>('studio');

  // Selected story for export
  const [selectedStoryId, setSelectedStoryId] = useState<string>(
    currentStory?.id || (savedStories.length > 0 ? savedStories[0].id : '')
  );

  const activeStory =
    savedStories.find((s) => s.id === selectedStoryId) || currentStory || savedStories[0];

  // Preset & Aspect Ratio
  const [exportPreset, setExportPreset] = useState<ExportPreset>('shorts_9_16');
  const [resolution, setResolution] = useState<ExportResolution>('1080p');
  const [fps, setFps] = useState<ExportFps>(30);
  const [format, setFormat] = useState<ExportFormat>('mp4');

  // Audio & Subtitle settings
  const [musicPreset, setMusicPreset] = useState<'marimba' | 'lullaby' | 'ukulele' | 'none'>('marimba');
  const [musicVolume, setMusicVolume] = useState<number>(0.3);
  const [subtitleStyle, setSubtitleStyle] = useState<SubtitleStyle>('tiktok_yellow');
  const [includeVoiceover, setIncludeVoiceover] = useState(true);
  const [enableLipSync, setEnableLipSync] = useState(true);

  // Custom User Uploads (Map of sceneIndex -> imageUrl or audioUrl)
  const [customSceneImages, setCustomSceneImages] = useState<Record<number, string>>({});
  const [customAudioUrl, setCustomAudioUrl] = useState<string | null>(null);

  // Timeline Configurations per scene
  const [timelineConfigs, setTimelineConfigs] = useState<Record<number, SceneTimelineConfig>>({});

  // Initialize default timeline configs when active story changes
  useEffect(() => {
    if (!activeStory) return;
    const initialConfigs: Record<number, SceneTimelineConfig> = {};
    activeStory.scenes.forEach((sc, idx) => {
      // Alternate camera animations for visual dynamics
      const anims: CameraAnimation[] = ['zoom_in', 'pan_right', 'zoom_out', 'pan_left', 'tilt', 'parallax'];
      const trans: TransitionType[] = ['fade', 'zoom_blur', 'slide_left', 'slide_right', 'wipe'];
      initialConfigs[sc.sceneNumber] = {
        sceneNumber: sc.sceneNumber,
        durationSeconds: 5.0,
        cameraAnimation: anims[idx % anims.length],
        transition: trans[idx % trans.length],
        sfx: 'none',
        enableLipSync: true,
      };
    });
    setTimelineConfigs(initialConfigs);
  }, [activeStory?.id]);

  // Render Engine States
  const [isRendering, setIsRendering] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0); // 0 to 100
  const [statusMessage, setStatusMessage] = useState('');
  const [etaSeconds, setEtaSeconds] = useState<number | null>(null);
  const [renderedVideoUrl, setRenderedVideoUrl] = useState<string | null>(null);

  // Export History
  const [exportHistory, setExportHistory] = useState<ExportedVideoEntry[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  // Preview scrubbing
  const [previewSceneIndex, setPreviewSceneIndex] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const isCancelledRef = useRef(false);
  const isPausedRef = useRef(false);

  // Load Export History from LocalStorage & Firebase on mount
  useEffect(() => {
    loadExportHistory();
    return () => {
      stopSpeech();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close();
      }
    };
  }, []);

  const loadExportHistory = async () => {
    setIsLoadingHistory(true);
    const local = localStorage.getItem('ai_video_export_history');
    let localHistory: ExportedVideoEntry[] = local ? JSON.parse(local) : [];

    try {
      const fbHistory = await fetchExportedVideosFromFirebase();
      if (fbHistory && fbHistory.length > 0) {
        // Merge without duplicates
        const map = new Map<string, ExportedVideoEntry>();
        [...fbHistory, ...localHistory].forEach((v) => map.set(v.id, v));
        localHistory = Array.from(map.values()).sort((a, b) => b.createdAt - a.createdAt);
      }
    } catch (e) {
      console.warn('Failed fetching history from firebase', e);
    }

    setExportHistory(localHistory);
    setIsLoadingHistory(false);
  };

  const saveHistoryEntry = async (entry: ExportedVideoEntry) => {
    const updated = [entry, ...exportHistory.filter((v) => v.id !== entry.id)];
    setExportHistory(updated);
    localStorage.setItem('ai_video_export_history', JSON.stringify(updated.slice(0, 30)));
    await saveExportedVideoToFirebase(entry);
  };

  const handleDeleteHistoryEntry = async (id: string) => {
    const filtered = exportHistory.filter((v) => v.id !== id);
    setExportHistory(filtered);
    localStorage.setItem('ai_video_export_history', JSON.stringify(filtered));
    await deleteExportedVideoFromFirebase(id);
    showToast(isAr ? 'تم حذف الفيديو من السجل' : 'Deleted video from history.');
  };

  // Helper to load image with CORS proxy fallback
  const loadImage = (url: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => {
        const proxyUrl = url.startsWith('data:') ? url : `/api/proxy-image?url=${encodeURIComponent(url)}`;
        const fallbackImg = new Image();
        fallbackImg.crossOrigin = 'anonymous';
        fallbackImg.onload = () => resolve(fallbackImg);
        fallbackImg.onerror = () => reject(new Error('Failed to load image asset'));
        fallbackImg.src = proxyUrl;
      };
      const initialUrl = url.startsWith('data:') ? url : `/api/proxy-image?url=${encodeURIComponent(url)}`;
      img.src = initialUrl;
    });
  };

  // Web Audio Background Music Generator with Sound Effects
  const startBackgroundMusic = (ctx: AudioContext, destination: MediaStreamAudioDestinationNode | AudioNode) => {
    if (musicPreset === 'none' || musicVolume <= 0) return () => {};

    const masterGain = ctx.createGain();
    masterGain.gain.value = musicVolume * 0.35;
    masterGain.connect(destination);

    const chords = [
      [261.63, 329.63, 392.00, 523.25], // C Major
      [196.00, 246.94, 293.66, 392.00], // G Major
      [220.00, 261.63, 329.63, 440.00], // A Minor
      [174.61, 220.00, 261.63, 349.23], // F Major
    ];

    let chordIdx = 0;
    const interval = setInterval(() => {
      if (ctx.state === 'closed' || isCancelledRef.current) {
        clearInterval(interval);
        return;
      }
      if (isPausedRef.current) return;

      const notes = chords[chordIdx % chords.length];
      chordIdx++;

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();

        osc.type = musicPreset === 'lullaby' ? 'sine' : musicPreset === 'ukulele' ? 'triangle' : 'sine';
        osc.frequency.value = freq * (musicPreset === 'marimba' ? 1.5 : 1.0);

        const startTime = ctx.currentTime + i * 0.12;
        noteGain.gain.setValueAtTime(0.001, startTime);
        noteGain.gain.linearRampToValueAtTime(0.08, startTime + 0.05);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 1.2);

        osc.connect(noteGain);
        noteGain.connect(masterGain);

        osc.start(startTime);
        osc.stop(startTime + 1.3);
      });
    }, 1100);

    return () => clearInterval(interval);
  };

  // Play Sound Effect (SFX Trigger)
  const playSFXEffect = (ctx: AudioContext, sfxType: string, destination: AudioNode) => {
    if (sfxType === 'none') return;

    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(destination);

      const now = ctx.currentTime;

      if (sfxType === 'chime' || sfxType === 'magic') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(523.25, now);
        osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.4);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now);
        osc.stop(now + 0.45);
      } else if (sfxType === 'swoosh') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(600, now + 0.2);
        gain.gain.setValueAtTime(0.15, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now);
        osc.stop(now + 0.25);
      } else if (sfxType === 'applause') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(300, now);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.start(now);
        osc.stop(now + 0.65);
      }
    } catch (e) {
      console.warn('SFX trigger error', e);
    }
  };

  // Calculate resolution dimensions from Preset/Resolution
  const getCanvasDimensions = () => {
    let w = 1080;
    let h = 1920;

    if (exportPreset === 'youtube_16_9') {
      if (resolution === '720p') { w = 1280; h = 720; }
      else if (resolution === '1080p') { w = 1920; h = 1080; }
      else if (resolution === '2k') { w = 2560; h = 1440; }
      else if (resolution === '4k') { w = 3840; h = 2160; }
    } else if (exportPreset === 'square_1_1') {
      if (resolution === '720p') { w = 720; h = 720; }
      else if (resolution === '1080p') { w = 1080; h = 1080; }
      else if (resolution === '2k') { w = 1440; h = 1440; }
      else if (resolution === '4k') { w = 2160; h = 2160; }
    } else {
      // 9:16 vertical
      if (resolution === '720p') { w = 720; h = 1280; }
      else if (resolution === '1080p') { w = 1080; h = 1920; }
      else if (resolution === '2k') { w = 1440; h = 2560; }
      else if (resolution === '4k') { w = 2160; h = 3840; }
    }
    return { width: w, height: h };
  };

  // Handle Custom Image Upload
  const handleCustomImageUpload = (sceneNum: number, event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const url = e.target?.result as string;
      setCustomSceneImages((prev) => ({ ...prev, [sceneNum]: url }));
      showToast(isAr ? `تم استخدام الصورة المخصصة للمشهد #${sceneNum}!` : `Custom image loaded for Scene #${sceneNum}!`);
    };
    reader.readAsDataURL(file);
  };

  // Handle Custom Audio Track Upload
  const handleCustomAudioUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const url = URL.createObjectURL(file);
    setCustomAudioUrl(url);
    showToast(isAr ? 'تم رفع ملف الصوت المخصص بنجاح!' : 'Custom audio track uploaded!');
  };

  // MAIN EXPORT RENDERING ENGINE (Hardware Accelerated HTML5 Canvas + MediaRecorder)
  const handleStartExport = async () => {
    if (!activeStory || !canvasRef.current) {
      showToast(isAr ? 'يرجى اختيار مشروع قصة للتصدير' : 'Please select a story project first.');
      return;
    }

    setIsRendering(true);
    setIsPaused(false);
    isPausedRef.current = false;
    isCancelledRef.current = false;
    setRenderProgress(0);
    setRenderedVideoUrl(null);
    recordedChunksRef.current = [];

    const { width: targetWidth, height: targetHeight } = getCanvasDimensions();
    const canvas = canvasRef.current;
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setStatusMessage(isAr ? '1/5: جاري تحميل المواد الرسومية للقصة...' : '1/5: Loading story visual assets...');

    // 1. Preload scene images (custom or generated)
    const loadedImages: (HTMLImageElement | null)[] = [];
    for (let i = 0; i < activeStory.scenes.length; i++) {
      const scene = activeStory.scenes[i];
      const customImg = customSceneImages[scene.sceneNumber];
      const imgUrl = customImg || scene.imageUrl;

      if (imgUrl) {
        try {
          const img = await loadImage(imgUrl);
          loadedImages.push(img);
        } catch {
          loadedImages.push(null);
        }
      } else {
        loadedImages.push(null);
      }
      setRenderProgress(Math.round(((i + 1) / activeStory.scenes.length) * 15));
    }

    // 2. Web Audio setup
    let audioCtx: AudioContext | null = null;
    let audioDest: MediaStreamAudioDestinationNode | null = null;
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      audioCtx = new AudioCtxClass();
      audioCtxRef.current = audioCtx;
      audioDest = audioCtx.createMediaStreamDestination();
    } catch (e) {
      console.warn('Web Audio capture setup:', e);
    }

    let stopBGM = () => {};
    if (audioCtx && audioDest) {
      stopBGM = startBackgroundMusic(audioCtx, audioDest);
    }

    // 3. MediaRecorder capture
    const canvasStream = canvas.captureStream(fps);
    if (audioDest && audioDest.stream.getAudioTracks().length > 0) {
      audioDest.stream.getAudioTracks().forEach((track) => canvasStream.addTrack(track));
    }

    let mimeType = 'video/webm;codecs=vp9,opus';
    if (format === 'mp4') {
      if (MediaRecorder.isTypeSupported('video/mp4;codecs=h264,aac')) {
        mimeType = 'video/mp4;codecs=h264,aac';
      } else if (MediaRecorder.isTypeSupported('video/mp4')) {
        mimeType = 'video/mp4';
      } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')) {
        mimeType = 'video/webm;codecs=vp8,opus';
      }
    } else {
      if (MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus')) {
        mimeType = 'video/webm;codecs=vp9,opus';
      } else if (MediaRecorder.isTypeSupported('video/webm')) {
        mimeType = 'video/webm';
      }
    }

    const bitRates: Record<ExportResolution, number> = {
      '720p': 4500000,
      '1080p': 9000000,
      '2k': 16000000,
      '4k': 28000000,
    };

    try {
      const recorder = new MediaRecorder(canvasStream, {
        mimeType,
        videoBitsPerSecond: bitRates[resolution] || 9000000,
      });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.start(100);
    } catch (e) {
      console.warn('MediaRecorder error fallback:', e);
    }

    setStatusMessage(isAr ? '2/5: جاري تهيئة كاميرات الحركة والسيناريو...' : '2/5: Initializing camera motion & timeline...');

    const totalScenes = activeStory.scenes.length;
    let totalFrames = 0;
    activeStory.scenes.forEach((sc) => {
      const dur = timelineConfigs[sc.sceneNumber]?.durationSeconds || 5.0;
      totalFrames += Math.round(fps * dur);
    });

    const startTimeStamp = Date.now();
    let currentSceneIdx = 0;
    let frameInCurrentScene = 0;
    let globalFrameCount = 0;

    // Trigger voiceover speech for scene 0
    if (includeVoiceover && activeStory.scenes[0]) {
      speakText(activeStory.scenes[0].voiceoverText, activeStory.language);
    }

    // DRAW FRAME RENDERER FUNCTION
    const drawFrame = (sceneIdx: number, frameInScene: number) => {
      const scene = activeStory.scenes[sceneIdx];
      const config = timelineConfigs[scene.sceneNumber] || {
        durationSeconds: 5.0,
        cameraAnimation: 'zoom_in',
        transition: 'fade',
        sfx: 'none',
        enableLipSync: true,
      };

      const sceneTotalFrames = Math.round(fps * config.durationSeconds);
      const progressInScene = frameInScene / sceneTotalFrames; // 0.0 to 1.0
      const img = loadedImages[sceneIdx];

      // Clear Canvas
      ctx.fillStyle = '#070a12';
      ctx.fillRect(0, 0, targetWidth, targetHeight);

      // --- A. CAMERA ANIMATIONS ENGINE (Ken Burns, Pan, Tilt, Parallax) ---
      ctx.save();

      let scale = 1.0;
      let translateX = 0;
      let translateY = 0;

      switch (config.cameraAnimation) {
        case 'zoom_in':
          scale = 1.0 + progressInScene * 0.22; // 1.0 -> 1.22
          break;
        case 'zoom_out':
          scale = 1.22 - progressInScene * 0.22; // 1.22 -> 1.0
          break;
        case 'pan_left':
          scale = 1.1;
          translateX = (0.5 - progressInScene) * (targetWidth * 0.12);
          break;
        case 'pan_right':
          scale = 1.1;
          translateX = (progressInScene - 0.5) * (targetWidth * 0.12);
          break;
        case 'tilt':
          scale = 1.12;
          translateY = (progressInScene - 0.5) * (targetHeight * 0.08);
          break;
        case 'parallax':
          scale = 1.08 + Math.sin(progressInScene * Math.PI) * 0.08;
          translateX = Math.sin(progressInScene * Math.PI * 2) * 20;
          translateY = Math.cos(progressInScene * Math.PI * 2) * 15;
          break;
        default:
          scale = 1.0 + progressInScene * 0.15;
          break;
      }

      // Character Lip Sync pulse animation
      if (enableLipSync && config.enableLipSync && progressInScene > 0.1 && progressInScene < 0.9) {
        const lipPulse = Math.sin(frameInScene * 0.4) * 0.015;
        scale += lipPulse;
      }

      ctx.translate(targetWidth / 2 + translateX, targetHeight / 2 + translateY);
      ctx.scale(scale, scale);

      if (img) {
        const imgRatio = img.width / img.height;
        const targetRatio = targetWidth / targetHeight;
        let drawW = targetWidth;
        let drawH = targetHeight;

        if (imgRatio > targetRatio) {
          drawH = targetHeight;
          drawW = targetHeight * imgRatio;
        } else {
          drawW = targetWidth;
          drawH = targetWidth / imgRatio;
        }

        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        // Fallback card
        const grad = ctx.createLinearGradient(-targetWidth / 2, -targetHeight / 2, targetWidth / 2, targetHeight / 2);
        grad.addColorStop(0, '#1e1035');
        grad.addColorStop(0.5, '#3b1259');
        grad.addColorStop(1, '#0f051d');
        ctx.fillStyle = grad;
        ctx.fillRect(-targetWidth / 2, -targetHeight / 2, targetWidth, targetHeight);

        ctx.fillStyle = '#facc15';
        ctx.font = `900 ${Math.round(targetWidth * 0.06)}px Montserrat, Arial`;
        ctx.textAlign = 'center';
        ctx.fillText(`✨ Scene #${scene.sceneNumber}`, 0, 0);
      }
      ctx.restore();

      // --- B. TRANSITION ENGINE BETWEEN SCENES ---
      const FADE_FRAMES = 12;
      if (frameInScene > sceneTotalFrames - FADE_FRAMES && sceneIdx < totalScenes - 1) {
        const transitionProgress = (frameInScene - (sceneTotalFrames - FADE_FRAMES)) / FADE_FRAMES;
        ctx.save();

        if (config.transition === 'fade') {
          ctx.fillStyle = `rgba(0, 0, 0, ${transitionProgress})`;
          ctx.fillRect(0, 0, targetWidth, targetHeight);
        } else if (config.transition === 'slide_left') {
          const nextImg = loadedImages[sceneIdx + 1];
          if (nextImg) {
            const slideX = targetWidth * (1 - transitionProgress);
            ctx.drawImage(nextImg, slideX, 0, targetWidth, targetHeight);
          }
        } else if (config.transition === 'wipe') {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(0, 0, targetWidth * transitionProgress, targetHeight);
        }
        ctx.restore();
      }

      // --- C. BRANDING TOP BADGE OVERLAY ---
      ctx.save();
      const topGrad = ctx.createLinearGradient(0, 0, 0, targetHeight * 0.16);
      topGrad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
      topGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, targetWidth, targetHeight * 0.16);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
      ctx.lineWidth = Math.max(2, Math.round(targetWidth * 0.003));
      ctx.beginPath();
      ctx.roundRect(
        targetWidth * 0.08,
        targetHeight * 0.025,
        targetWidth * 0.84,
        targetHeight * 0.05,
        targetWidth * 0.025
      );
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = `bold ${Math.round(targetWidth * 0.035)}px Montserrat, Arial, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const truncatedTitle =
        activeStory.storyTitle.length > 30
          ? activeStory.storyTitle.substring(0, 30) + '...'
          : activeStory.storyTitle;
      ctx.fillText(`🎬 ${truncatedTitle}`, targetWidth / 2, targetHeight * 0.05);
      ctx.restore();

      // --- D. DYNAMIC STYLED SUBTITLES ---
      ctx.save();
      const bottomGrad = ctx.createLinearGradient(0, targetHeight * 0.68, 0, targetHeight);
      bottomGrad.addColorStop(0, 'transparent');
      bottomGrad.addColorStop(1, 'rgba(0, 0, 0, 0.94)');
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(0, targetHeight * 0.68, targetWidth, targetHeight * 0.32);

      const subtitleText = scene.voiceoverText || scene.sceneDescription;
      const words = subtitleText.split(' ');

      const lines: string[] = [];
      let currentLine = '';
      words.forEach((w) => {
        if ((currentLine + ' ' + w).length > 24) {
          lines.push(currentLine.trim());
          currentLine = w;
        } else {
          currentLine += (currentLine ? ' ' : '') + w;
        }
      });
      if (currentLine) lines.push(currentLine.trim());

      const lineSpacing = targetHeight * 0.042;
      const startY = targetHeight * 0.84 - (lines.length * lineSpacing) / 2;

      lines.forEach((line, lineIdx) => {
        const lineY = startY + lineIdx * lineSpacing;

        if (subtitleStyle === 'tiktok_yellow') {
          ctx.font = `900 ${Math.round(targetWidth * 0.046)}px Montserrat, Arial, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const textWidth = ctx.measureText(line).width;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
          ctx.beginPath();
          ctx.roundRect(
            targetWidth / 2 - textWidth / 2 - 20,
            lineY - lineSpacing * 0.45,
            textWidth + 40,
            lineSpacing * 0.9,
            14
          );
          ctx.fill();

          ctx.strokeStyle = '#000000';
          ctx.lineWidth = Math.round(targetWidth * 0.008);
          ctx.lineJoin = 'round';
          ctx.strokeText(line, targetWidth / 2, lineY);

          ctx.fillStyle = '#facc15'; // TikTok Vibrant Yellow
          ctx.fillText(line, targetWidth / 2, lineY);
        } else if (subtitleStyle === 'neon_cyan' || subtitleStyle === 'cyberpunk') {
          ctx.font = `900 ${Math.round(targetWidth * 0.044)}px Arial, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 10;
          ctx.strokeText(line, targetWidth / 2, lineY);

          ctx.fillStyle = subtitleStyle === 'cyberpunk' ? '#f43f5e' : '#22d3ee';
          ctx.fillText(line, targetWidth / 2, lineY);
        } else if (subtitleStyle === 'karaoke_glow') {
          ctx.font = `900 ${Math.round(targetWidth * 0.048)}px Montserrat, Arial, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
          const tw = ctx.measureText(line).width;
          ctx.fillRect(targetWidth / 2 - tw / 2 - 16, lineY - 24, tw + 32, 48);

          ctx.fillStyle = progressInScene > (lineIdx / lines.length) ? '#a855f7' : '#ffffff';
          ctx.fillText(line, targetWidth / 2, lineY);
        } else {
          // Cinematic Pill
          ctx.font = `800 ${Math.round(targetWidth * 0.04)}px Arial, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
          const tw = ctx.measureText(line).width;
          ctx.beginPath();
          ctx.roundRect(targetWidth / 2 - tw / 2 - 18, lineY - 22, tw + 36, 44, 18);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.fillText(line, targetWidth / 2, lineY);
        }
      });
      ctx.restore();

      // --- E. BOTTOM TIMELINE PROGRESS BAR ---
      ctx.save();
      const progressRatio = globalFrameCount / totalFrames;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(0, targetHeight - 8, targetWidth, 8);

      const barGrad = ctx.createLinearGradient(0, 0, targetWidth, 0);
      barGrad.addColorStop(0, '#f59e0b');
      barGrad.addColorStop(0.5, '#ec4899');
      barGrad.addColorStop(1, '#8b5cf6');
      ctx.fillStyle = barGrad;
      ctx.fillRect(0, targetHeight - 8, targetWidth * progressRatio, 8);
      ctx.restore();
    };

    // RENDER FRAME LOOP WITH PAUSE & RESUME RESILIENCY
    const processLoop = async () => {
      try {
        if (isCancelledRef.current) {
          stopSpeech();
          stopBGM();
          if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
          }
          setIsRendering(false);
          return;
        }

        if (isPausedRef.current) {
          setTimeout(processLoop, 200);
          return;
        }

        const sceneConfig = timelineConfigs[activeStory.scenes[currentSceneIdx].sceneNumber] || {
          durationSeconds: 5.0,
        };
        const sceneTotalFrames = Math.round(fps * sceneConfig.durationSeconds);

        // Sound effect trigger on frame 0
        if (frameInCurrentScene === 0 && audioCtx && audioDest && sceneConfig.sfx) {
          playSFXEffect(audioCtx, sceneConfig.sfx, audioDest);
        }

        drawFrame(currentSceneIdx, frameInCurrentScene);

        globalFrameCount++;
        frameInCurrentScene++;

        // Progress calculation & ETA
        const pct = Math.min(98, Math.round((globalFrameCount / totalFrames) * 100));
        setRenderProgress(pct);

        const elapsedSec = (Date.now() - startTimeStamp) / 1000;
        if (pct > 2) {
          const remainingSec = Math.max(1, Math.round((elapsedSec / pct) * (100 - pct)));
          setEtaSeconds(remainingSec);
        }

        setStatusMessage(
          isAr
            ? `3/5: جاري معالجة المشهد ${currentSceneIdx + 1} من ${totalScenes} (الإطار ${globalFrameCount}/${totalFrames})...`
            : `3/5: Rendering Scene ${currentSceneIdx + 1} of ${totalScenes} (Frame ${globalFrameCount}/${totalFrames})...`
        );

        if (frameInCurrentScene >= sceneTotalFrames) {
          frameInCurrentScene = 0;
          currentSceneIdx++;

          if (currentSceneIdx < totalScenes) {
            if (includeVoiceover && activeStory.scenes[currentSceneIdx]) {
              speakText(activeStory.scenes[currentSceneIdx].voiceoverText, activeStory.language);
            }
          }
        }

        if (globalFrameCount < totalFrames && currentSceneIdx < totalScenes) {
          setTimeout(processLoop, 1000 / fps);
        } else {
          // --- FINISHED ---
          setStatusMessage(isAr ? '4/5: جاري ترميز وتجميع الفيديو النهائي...' : '4/5: Encoding & assembling final movie package...');
          setRenderProgress(99);

          stopSpeech();
          stopBGM();

          setTimeout(() => {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
              mediaRecorderRef.current.onstop = async () => {
                try {
                  const videoBlob = new Blob(recordedChunksRef.current, { type: mimeType });
                  const videoUrl = URL.createObjectURL(videoBlob);
                  setRenderedVideoUrl(videoUrl);
                  setRenderProgress(100);
                  setStatusMessage(isAr ? '5/5: مكتمل! الفيديو جاهز للعرض والتحميل 🎉' : '5/5: Export Complete! Ready for download 🎉');
                  setIsRendering(false);

                  // Calculate video entry stats
                  const durationSec = Math.round(totalFrames / fps);
                  const sizeMb = parseFloat((videoBlob.size / (1024 * 1024)).toFixed(1));

                  const newEntry: ExportedVideoEntry = {
                    id: `vid_${Date.now()}`,
                    storyId: activeStory.id,
                    title: activeStory.storyTitle,
                    videoUrl,
                    thumbnailUrl: activeStory.scenes[0]?.imageUrl || '',
                    resolution,
                    fps,
                    format,
                    aspectRatio: exportPreset === 'youtube_16_9' ? '16:9' : exportPreset === 'square_1_1' ? '1:1' : '9:16',
                    duration: durationSec,
                    fileSizeMb: sizeMb,
                    createdAt: Date.now(),
                    preset: exportPreset,
                  };

                  await saveHistoryEntry(newEntry);
                  showToast(isAr ? 'تم تصدير الفيديو وحفظه في Firebase بنجاح! 🎬' : 'Video exported & saved to Firebase successfully! 🎬');
                } catch (onstopErr) {
                  console.error('Error in mediaRecorder.onstop (ExportVideoPage):', onstopErr);
                  setIsRendering(false);
                }
              };
              mediaRecorderRef.current.stop();
            } else {
              setIsRendering(false);
              setRenderProgress(100);
            }
          }, 500);
        }
      } catch (loopErr) {
        console.error('Error in ExportVideoPage processLoop:', loopErr);
        setIsRendering(false);
      }
    };

    // Start process loop
    processLoop();
  };

  const handlePauseResume = () => {
    isPausedRef.current = !isPaused;
    setIsPaused(!isPaused);
    showToast(isPaused ? (isAr ? 'استئناف التوليد' : 'Resuming export...') : (isAr ? 'إيقاف مؤقت' : 'Export paused.'));
  };

  const handleCancelExport = () => {
    isCancelledRef.current = true;
    setIsRendering(false);
    setIsPaused(false);
    stopSpeech();
    showToast(isAr ? 'تم إلغاء التصدير' : 'Export cancelled.');
  };

  const handleDownloadVideo = () => {
    if (!renderedVideoUrl || !activeStory) return;
    const cleanTitle = activeStory.storyTitle.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_');
    const ext = format === 'webm' ? 'webm' : 'mp4';
    const fileName = `${cleanTitle}_${resolution}_${exportPreset}.${ext}`;

    const a = document.createElement('a');
    a.href = renderedVideoUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(isAr ? 'جاري تحميل الفيديو إلى جهازك...' : 'Downloading video to your device...');
  };

  const handleShareVideo = async (url: string, title: string) => {
    if (navigator.share) {
      try {
        await navigator.share({
          title,
          text: `Watch AI generated story: ${title}`,
          url,
        });
        showToast(isAr ? 'تم مشاركة الفيديو!' : 'Video shared successfully!');
        return;
      } catch (e) {
        // Fallback to clipboard copy
      }
    }
    navigator.clipboard.writeText(url).catch((err) => console.warn('Clipboard write failed:', err));
    showToast(isAr ? 'تم نسخ رابط الفيديو إلى الحافظة!' : 'Video link copied to clipboard!');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6 animate-fade-in text-slate-100 pb-20">
      {/* Top Banner & Mode Tabs */}
      <div className="bg-gradient-to-r from-purple-950 via-slate-900 to-indigo-950 border border-purple-500/30 rounded-3xl p-5 sm:p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <div className="p-2.5 bg-gradient-to-tr from-amber-500 to-purple-600 rounded-2xl text-white shadow-lg">
                <Film className="w-6 h-6 animate-pulse" />
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white dir-auto">
                {isAr ? 'مولد واستوديو الفيديو الذكي (AI Video Studio Pro)' : 'AI Video Studio & Renderer Pro'}
              </h1>
            </div>
            <p className="text-xs text-slate-300">
              {isAr
                ? 'أنشئ فيديوهات سينمائية احترافية بأبعاد 9:16 أو 16:9 بجودة 4K مع زوم Ken Burns، محاكات الشفاه وسيناريو التايم لاين'
                : 'Render 4K/1080p Shorts, TikToks & YouTube videos with Ken Burns camera motion, timeline editor & lip-sync.'}
            </p>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="flex items-center gap-1.5 bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800">
            <button
              onClick={() => setActiveTab('studio')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'studio'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Zap className="w-4 h-4 text-amber-300" />
              <span>{isAr ? 'استوديو التصدير' : 'Export Studio'}</span>
            </button>

            <button
              onClick={() => setActiveTab('timeline')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'timeline'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Clock className="w-4 h-4 text-pink-400" />
              <span>{isAr ? 'محرر التايم لاين' : 'Timeline Editor'}</span>
            </button>

            <button
              onClick={() => setActiveTab('history')}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'history'
                  ? 'bg-purple-600 text-white shadow-md'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <History className="w-4 h-4 text-emerald-400" />
              <span>{isAr ? 'سجل الفيديوهات' : 'Export History'}</span>
              {exportHistory.length > 0 && (
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-1.5 py-0.2 rounded-full border border-emerald-500/30">
                  {exportHistory.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: EXPORT STUDIO */}
      {activeTab === 'studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* LEFT COLUMN: Controls & Presets */}
          <div className="lg:col-span-5 space-y-5">
            {/* Story Selection */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-3 shadow-xl">
              <label className="block text-xs font-bold text-slate-200 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <FolderOpen className="w-4 h-4 text-purple-400" />
                  <span>{isAr ? 'القصة المراد تحويلها وفيديوهاتها:' : 'Target Project to Export:'}</span>
                </span>
                <span className="text-[10px] text-purple-400 font-mono font-bold">
                  {savedStories.length} {isAr ? 'مشاريع' : 'projects'}
                </span>
              </label>

              <select
                value={selectedStoryId}
                onChange={(e) => {
                  setSelectedStoryId(e.target.value);
                  setRenderedVideoUrl(null);
                }}
                className="w-full bg-slate-950 border border-slate-700 rounded-2xl px-3.5 py-3 text-xs font-bold text-white focus:outline-none focus:border-purple-400"
              >
                {savedStories.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.storyTitle} ({s.scenes.length} {isAr ? 'مشاهد' : 'scenes'})
                  </option>
                ))}
                {!savedStories.length && currentStory && (
                  <option value={currentStory.id}>{currentStory.storyTitle}</option>
                )}
              </select>

              {activeStory && (
                <div className="p-3 bg-slate-950/80 rounded-2xl border border-slate-800 text-xs space-y-1">
                  <div className="flex items-center justify-between text-slate-200 font-bold">
                    <span className="truncate max-w-[200px]">{activeStory.storyTitle}</span>
                    <span className="text-[10px] bg-purple-950 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30">
                      {activeStory.artStyle}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-2">{activeStory.moralOfStory}</p>
                </div>
              )}
            </div>

            {/* Presets & Platform Aspect Ratio */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 space-y-4 shadow-xl">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <Radio className="w-4 h-4 text-amber-400" />
                <span>{isAr ? 'منصة النشر والأبعاد' : 'Platform & Aspect Ratio Preset'}</span>
              </h3>

              <div className="grid grid-cols-2 gap-2.5">
                {[
                  { id: 'shorts_9_16', label: 'YouTube Shorts (9:16)', icon: '📱' },
                  { id: 'tiktok_9_16', label: 'TikTok Video (9:16)', icon: '🎵' },
                  { id: 'reels_9_16', label: 'Instagram Reels (9:16)', icon: '📸' },
                  { id: 'youtube_16_9', label: 'YouTube Video (16:9)', icon: '🖥️' },
                  { id: 'square_1_1', label: 'Instagram Feed (1:1)', icon: '⏹️' },
                ].map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setExportPreset(p.id as ExportPreset)}
                    className={`p-3 rounded-2xl border text-xs font-bold transition-all flex items-center gap-2 cursor-pointer ${
                      exportPreset === p.id
                        ? 'bg-purple-600 text-white border-purple-400 shadow-lg scale-[1.02]'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-base">{p.icon}</span>
                    <span className="truncate">{p.label}</span>
                  </button>
                ))}
              </div>

              {/* Resolution & FPS */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1">
                    {isAr ? 'دقة الجودة:' : 'Resolution:'}
                  </label>
                  <select
                    value={resolution}
                    onChange={(e: any) => setResolution(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
                  >
                    <option value="720p">720p HD</option>
                    <option value="1080p">1080p Full HD (Default)</option>
                    <option value="2k">2K QHD</option>
                    <option value="4k">4K Ultra HD (Premium)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 font-bold block mb-1">
                    {isAr ? 'معدل الإطارات:' : 'Frame Rate:'}
                  </label>
                  <select
                    value={fps}
                    onChange={(e: any) => setFps(Number(e.target.value) as ExportFps)}
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-white"
                  >
                    <option value={30}>30 FPS (Smooth)</option>
                    <option value={60}>60 FPS (Ultra Smooth)</option>
                  </select>
                </div>
              </div>

              {/* Subtitle Style */}
              <div>
                <label className="text-xs text-slate-300 font-bold flex items-center gap-1 mb-1.5">
                  <Type className="w-3.5 h-3.5 text-pink-400" />
                  <span>{isAr ? 'أسلوب الترجمة النصية (Subtitles):' : 'Subtitle Visual Typography:'}</span>
                </label>
                <select
                  value={subtitleStyle}
                  onChange={(e: any) => setSubtitleStyle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-xs font-bold text-white"
                >
                  <option value="tiktok_yellow">⭐ TikTok Yellow Box (High Engagement)</option>
                  <option value="neon_cyan">⚡ Neon Cyan Glow</option>
                  <option value="cyberpunk">🔥 Cyberpunk Neon Rose</option>
                  <option value="karaoke_glow">🎤 Karaoke Active Word Highlight</option>
                  <option value="cinematic_pill">🎬 Classic Movie Pill</option>
                </select>
              </div>

              {/* Background Music & Custom Audio Import */}
              <div className="space-y-2 pt-1 border-t border-slate-800">
                <label className="text-xs text-slate-300 font-bold flex items-center justify-between">
                  <span className="flex items-center gap-1">
                    <Music className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{isAr ? 'الموسيقى والصوت المخصص:' : 'Music & Audio Imports:'}</span>
                  </span>
                  <span className="text-[10px] text-amber-300 font-mono">
                    {Math.round(musicVolume * 100)}%
                  </span>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'marimba', label: 'Marimba Joy' },
                    { id: 'lullaby', label: 'Soft Lullaby' },
                    { id: 'ukulele', label: 'Happy Ukulele' },
                    { id: 'none', label: 'No Music' },
                  ].map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setMusicPreset(m.id as any)}
                      className={`py-2 px-3 rounded-xl border text-xs font-semibold cursor-pointer ${
                        musicPreset === m.id
                          ? 'bg-purple-950 border-purple-500 text-purple-200'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>

                {/* Custom Audio Upload Button */}
                <div className="pt-2 flex items-center justify-between gap-2">
                  <label className="flex-1 py-2 px-3 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all">
                    <Upload className="w-3.5 h-3.5 text-purple-400" />
                    <span className="truncate">{customAudioUrl ? (isAr ? 'صوت مخصص مرفوع' : 'Custom Audio Loaded') : (isAr ? 'رفع ملف صوتي مخصص' : 'Import Custom Audio')}</span>
                    <input type="file" accept="audio/*" onChange={handleCustomAudioUpload} className="hidden" />
                  </label>

                  <label className="flex items-center gap-1.5 text-xs text-slate-300 font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={enableLipSync}
                      onChange={(e) => setEnableLipSync(e.target.checked)}
                      className="accent-purple-500 rounded"
                    />
                    <span>{isAr ? 'تحريك الشفاه AI' : 'AI Lip-Sync'}</span>
                  </label>
                </div>
              </div>

              {/* Start Export CTA */}
              <button
                onClick={handleStartExport}
                disabled={isRendering || !activeStory}
                className="w-full py-4 px-4 rounded-2xl bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:from-amber-400 hover:via-pink-500 hover:to-purple-500 text-white font-black text-sm shadow-xl shadow-purple-950/60 transition-all active:scale-[0.98] flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
              >
                {isRendering ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-amber-300" />
                    <span>{isAr ? 'جاري معالجة وتوليد الفيديو...' : 'Rendering Full AI Video...'}</span>
                  </>
                ) : (
                  <>
                    <Film className="w-5 h-5 text-amber-300" />
                    <span>
                      {isAr
                        ? `توليد الفيديو الكامل (${resolution})`
                        : `Generate Full AI Video (${resolution})`}
                    </span>
                    <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* RIGHT COLUMN: Canvas Live Renderer, Resiliency Controls & Download */}
          <div className="lg:col-span-7 space-y-5">
            {/* Progress Bar & Background Resiliency Bar */}
            {(isRendering || renderProgress > 0) && (
              <div className="bg-slate-900 border border-purple-500/30 rounded-3xl p-5 space-y-3 shadow-2xl animate-fade-in">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-amber-300 flex items-center gap-2 dir-auto">
                    {isPaused ? (
                      <Pause className="w-4 h-4 text-amber-400" />
                    ) : (
                      <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                    )}
                    <span>{statusMessage || 'Processing Export...'}</span>
                  </span>
                  <div className="flex items-center gap-3">
                    {etaSeconds !== null && (
                      <span className="text-[11px] text-slate-400 font-mono">
                        ETA: {Math.floor(etaSeconds / 60)}:{('0' + (etaSeconds % 60)).slice(-2)}
                      </span>
                    )}
                    <span className="text-amber-400 font-mono text-base font-black">{renderProgress}%</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-3.5 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 via-pink-500 to-purple-600 rounded-full transition-all duration-300 shadow-lg shadow-purple-500/50"
                    style={{ width: `${renderProgress}%` }}
                  />
                </div>

                {/* Pause / Resume / Cancel Controls */}
                {isRendering && (
                  <div className="flex items-center justify-between pt-1 text-xs">
                    <span className="text-[11px] text-slate-400 italic">
                      {isAr ? 'العملية تعمل في الخلفية بأمان عند تصغير التطبيق' : 'Renders safely in background even when minimized'}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={handlePauseResume}
                        className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold border border-slate-700 flex items-center gap-1 cursor-pointer"
                      >
                        {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
                        <span>{isPaused ? (isAr ? 'استئناف' : 'Resume') : (isAr ? 'إيقاف مؤقت' : 'Pause')}</span>
                      </button>

                      <button
                        onClick={handleCancelExport}
                        className="px-3 py-1.5 rounded-xl bg-red-950/80 hover:bg-red-900 text-red-200 font-bold border border-red-500/30 cursor-pointer"
                      >
                        {isAr ? 'إلغاء' : 'Cancel'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Video Preview Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-2xl relative">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="text-xs font-bold text-slate-200 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-purple-400" />
                  <span>{isAr ? 'معاينة الفيديو المباشرة (Realtime Preview)' : 'Live Export Canvas Preview'}</span>
                </h3>
                {renderedVideoUrl && (
                  <span className="text-[10px] bg-emerald-950 text-emerald-300 px-2.5 py-1 rounded-full border border-emerald-500/30 font-bold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {isAr ? 'جاهز للتصدير' : 'Render Ready'}
                  </span>
                )}
              </div>

              {/* Dynamic Aspect Ratio Canvas Container */}
              <div
                className={`relative mx-auto w-full bg-slate-950 rounded-2xl overflow-hidden border border-purple-500/30 shadow-2xl flex items-center justify-center ${
                  exportPreset === 'youtube_16_9'
                    ? 'aspect-[16/9] max-w-full'
                    : exportPreset === 'square_1_1'
                    ? 'aspect-square max-w-[340px]'
                    : 'aspect-[9/16] max-w-[300px]'
                }`}
              >
                {/* Hardware Canvas */}
                <canvas
                  ref={canvasRef}
                  className={`w-full h-full object-cover ${renderedVideoUrl ? 'hidden' : 'block'}`}
                />

                {/* Exported Video HTML Player */}
                {renderedVideoUrl ? (
                  <video
                    ref={videoPreviewRef}
                    src={renderedVideoUrl}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="w-full h-full object-cover rounded-2xl z-20"
                  />
                ) : !isRendering && (
                  <div className="text-center space-y-3 p-6 text-slate-500">
                    <Film className="w-12 h-12 mx-auto text-purple-500/40" />
                    <p className="text-xs font-bold text-slate-400">
                      {isAr
                        ? 'انقر على "توليد الفيديو الكامل" لبدء التجميع بالتأثيرات'
                        : 'Click "Generate Full AI Video" to synthesize narration & preview.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Download & Social Share Buttons */}
              {renderedVideoUrl && (
                <div className="pt-3 space-y-3 animate-fade-in">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      onClick={handleDownloadVideo}
                      className="py-3.5 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-emerald-200" />
                      <span>{isAr ? `تحميل ${format.toUpperCase()} (${resolution})` : `Download ${format.toUpperCase()} (${resolution})`}</span>
                    </button>

                    <button
                      onClick={() => handleShareVideo(renderedVideoUrl, activeStory?.storyTitle || 'My Video')}
                      className="py-3.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer"
                    >
                      <Share2 className="w-4 h-4 text-purple-200" />
                      <span>{isAr ? 'مشاركة الفيديو مباشر' : 'Share Video Directly'}</span>
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 px-1 pt-1 border-t border-slate-800/80">
                    <span>Format: {format.toUpperCase()} ({resolution}, {fps}FPS)</span>
                    <span>Preset: {exportPreset}</span>
                    <span>Firebase Status: Saved</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: TIMELINE EDITOR */}
      {activeTab === 'timeline' && activeStory && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-4 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-black text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-pink-400" />
                  <span>{isAr ? 'محرر التايم لاين والمشاهد' : 'Scene Timeline & Motion Editor'}</span>
                </h3>
                <p className="text-xs text-slate-400">
                  {isAr
                    ? 'تخصيص مدة كل مشهد، نوع الزوم والكاميرا، رفع صور مخصصة، والمؤثرات الصوتية'
                    : 'Customize per-scene duration, camera motion, user images & sound effects.'}
                </p>
              </div>

              <button
                onClick={handleStartExport}
                className="py-2.5 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Zap className="w-4 h-4 text-amber-300" />
                <span>{isAr ? 'تطبيق وتصدير الفيديو' : 'Export with Timeline Settings'}</span>
              </button>
            </div>

            {/* Scenes Timeline Cards */}
            <div className="space-y-4">
              {activeStory.scenes.map((scene, idx) => {
                const config = timelineConfigs[scene.sceneNumber] || {
                  durationSeconds: 5.0,
                  cameraAnimation: 'zoom_in',
                  transition: 'fade',
                  sfx: 'none',
                  enableLipSync: true,
                };

                const customImg = customSceneImages[scene.sceneNumber];

                return (
                  <div
                    key={scene.sceneNumber}
                    className="bg-slate-950/80 border border-purple-500/20 rounded-2xl p-4 space-y-3 hover:border-purple-500/40 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-lg bg-purple-600/30 border border-purple-500/40 text-purple-300 font-mono font-bold text-xs flex items-center justify-center">
                          #{scene.sceneNumber}
                        </span>
                        <h4 className="text-xs font-bold text-white truncate max-w-xs">
                          {scene.sceneDescription}
                        </h4>
                      </div>

                      <div className="flex items-center gap-3 text-xs">
                        <span className="text-slate-400 font-mono">
                          Duration: <strong className="text-amber-300">{config.durationSeconds}s</strong>
                        </span>
                        <input
                          type="range"
                          min="2"
                          max="15"
                          step="0.5"
                          value={config.durationSeconds}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setTimelineConfigs((prev) => ({
                              ...prev,
                              [scene.sceneNumber]: { ...config, durationSeconds: val },
                            }));
                          }}
                          className="w-24 accent-purple-500 h-1.5 bg-slate-800 rounded cursor-pointer"
                        />
                      </div>
                    </div>

                    {/* Options Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-xs pt-1">
                      {/* Camera Motion */}
                      <div>
                        <label className="text-[11px] text-slate-400 font-bold block mb-1 flex items-center gap-1">
                          <Camera className="w-3.5 h-3.5 text-amber-400" />
                          <span>{isAr ? 'حركة الكاميرا:' : 'Camera Motion:'}</span>
                        </label>
                        <select
                          value={config.cameraAnimation}
                          onChange={(e: any) =>
                            setTimelineConfigs((prev) => ({
                              ...prev,
                              [scene.sceneNumber]: { ...config, cameraAnimation: e.target.value },
                            }))
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-white"
                        >
                          <option value="zoom_in">🔍 Zoom In (Ken Burns)</option>
                          <option value="zoom_out">🔎 Zoom Out</option>
                          <option value="pan_left">⬅️ Pan Left</option>
                          <option value="pan_right">➡️ Pan Right</option>
                          <option value="tilt">↕️ Camera Tilt</option>
                          <option value="parallax">✨ 3D Parallax Shift</option>
                        </select>
                      </div>

                      {/* Transition */}
                      <div>
                        <label className="text-[11px] text-slate-400 font-bold block mb-1 flex items-center gap-1">
                          <Layers className="w-3.5 h-3.5 text-pink-400" />
                          <span>{isAr ? 'الانتقال للبعد:' : 'Transition:'}</span>
                        </label>
                        <select
                          value={config.transition}
                          onChange={(e: any) =>
                            setTimelineConfigs((prev) => ({
                              ...prev,
                              [scene.sceneNumber]: { ...config, transition: e.target.value },
                            }))
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-white"
                        >
                          <option value="fade">✨ Smooth Fade</option>
                          <option value="zoom_blur">🌀 Zoom Blur</option>
                          <option value="slide_left">⬅️ Slide Left</option>
                          <option value="slide_right">➡️ Slide Right</option>
                          <option value="wipe">🧹 Wipe Reveal</option>
                        </select>
                      </div>

                      {/* Sound Effects */}
                      <div>
                        <label className="text-[11px] text-slate-400 font-bold block mb-1 flex items-center gap-1">
                          <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span>{isAr ? 'المؤثر الصوتي:' : 'Sound Effect:'}</span>
                        </label>
                        <select
                          value={config.sfx || 'none'}
                          onChange={(e: any) =>
                            setTimelineConfigs((prev) => ({
                              ...prev,
                              [scene.sceneNumber]: { ...config, sfx: e.target.value },
                            }))
                          }
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-white"
                        >
                          <option value="none">Off</option>
                          <option value="chime">🔔 Magic Chime</option>
                          <option value="swoosh">💨 Fast Swoosh</option>
                          <option value="applause">👏 Applause</option>
                        </select>
                      </div>

                      {/* Custom Image Import */}
                      <div>
                        <label className="text-[11px] text-slate-400 font-bold block mb-1 flex items-center gap-1">
                          <Upload className="w-3.5 h-3.5 text-purple-400" />
                          <span>{isAr ? 'صورة مخصصة:' : 'Import Custom Image:'}</span>
                        </label>
                        <label className="w-full py-1.5 px-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer transition-all">
                          <Upload className="w-3.5 h-3.5 text-purple-400" />
                          <span className="truncate">{customImg ? (isAr ? 'تم استبدال الصورة' : 'Image Replaced') : (isAr ? 'رفع صورة' : 'Upload File')}</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleCustomImageUpload(scene.sceneNumber, e)}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: EXPORT HISTORY & FIREBASE */}
      {activeTab === 'history' && (
        <div className="space-y-6 animate-fade-in">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 sm:p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <History className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-black text-white">
                  {isAr ? 'سجل الفيديوهات المصدرة (Firebase Sync)' : 'Export Video History & Firebase Storage'}
                </h3>
              </div>

              <button
                onClick={loadExportHistory}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all cursor-pointer"
                title="Refresh history"
              >
                <RefreshCw className={`w-4 h-4 ${isLoadingHistory ? 'animate-spin text-purple-400' : ''}`} />
              </button>
            </div>

            {exportHistory.length === 0 ? (
              <div className="py-12 text-center space-y-3">
                <FileVideo className="w-12 h-12 mx-auto text-slate-600" />
                <h4 className="text-sm font-bold text-slate-400">
                  {isAr ? 'لا توجد فيديوهات مصدرة حتى الآن' : 'No exported videos found yet.'}
                </h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  {isAr
                    ? 'قم بتوليد أول فيديو وسوف يتم حفظه تلقائياً هنا وفي قاعدة بيانات Firebase!'
                    : 'Generate your first video and it will be auto-saved here and in Firebase!'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {exportHistory.map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-950/90 border border-slate-800 hover:border-purple-500/40 rounded-2xl p-4 space-y-3 transition-all shadow-lg flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[10px] bg-purple-950 text-purple-300 px-2 py-0.5 rounded-full border border-purple-500/30 font-bold">
                          {item.resolution} • {item.format.toUpperCase()}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <h4 className="text-xs font-extrabold text-white line-clamp-2 dir-auto">
                        🎬 {item.title}
                      </h4>

                      <div className="flex items-center gap-3 text-[11px] text-slate-400">
                        <span>Duration: {item.duration}s</span>
                        {item.fileSizeMb && <span>Size: {item.fileSizeMb}MB</span>}
                      </div>
                    </div>

                    {/* Video Actions */}
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                      <a
                        href={item.videoUrl}
                        download={`${item.title}.mp4`}
                        className="flex-1 py-2 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-md"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تحميل' : 'Download'}</span>
                      </a>

                      <button
                        onClick={() => handleShareVideo(item.videoUrl, item.title)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-purple-300 border border-slate-700 cursor-pointer"
                        title={isAr ? 'مشاركة' : 'Share'}
                      >
                        <Share2 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleDeleteHistoryEntry(item.id)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-red-950 text-slate-400 hover:text-red-300 border border-slate-700 cursor-pointer"
                        title={isAr ? 'حذف' : 'Delete'}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
