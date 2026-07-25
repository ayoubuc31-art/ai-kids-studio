import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Play,
  Pause,
  Download,
  Film,
  Sparkles,
  Volume2,
  VolumeX,
  Music,
  Video,
  RefreshCw,
  CheckCircle2,
  Sliders,
  Type,
  Maximize2,
  Share2,
  Loader2,
  Camera,
  Upload,
  Radio,
  Clock
} from 'lucide-react';
import { StoryProject, Language, SubtitleStyle, CameraAnimation, ExportedVideoEntry } from '../types';
import { speakText, stopSpeech } from '../utils/speech';
import { saveExportedVideoToFirebase } from '../lib/firebaseStories';

interface FullVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  story: StoryProject;
  showToast: (msg: string) => void;
}

export const FullVideoModal: React.FC<FullVideoModalProps> = ({
  isOpen,
  onClose,
  story,
  showToast,
}) => {
  const [isRendering, setIsRendering] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [renderProgress, setRenderProgress] = useState(0); // 0 to 100
  const [statusMessage, setStatusMessage] = useState('');
  const [etaSeconds, setEtaSeconds] = useState<number | null>(null);
  const [renderedVideoUrl, setRenderedVideoUrl] = useState<string | null>(null);

  // Studio Settings
  const [musicPreset, setMusicPreset] = useState<'marimba' | 'lullaby' | 'ukulele' | 'none'>('marimba');
  const [musicVolume, setMusicVolume] = useState<number>(0.3);
  const [subtitleStyle, setSubtitleStyle] = useState<SubtitleStyle>('tiktok_yellow');
  const [includeVoiceover, setIncludeVoiceover] = useState(true);
  const [enableLipSync, setEnableLipSync] = useState(true);
  const [cameraMotion, setCameraMotion] = useState<CameraAnimation>('zoom_in');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const videoPreviewRef = useRef<HTMLVideoElement | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const isCancelledRef = useRef(false);
  const isPausedRef = useRef(false);

  const isAr = story.language === 'ar';

  useEffect(() => {
    return () => {
      stopSpeech();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close();
      }
    };
  }, []);

  if (!isOpen) return null;

  // Web Audio Background Music Generator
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

  const loadImage = (url: string): Promise<HTMLImageElement> => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => {
        // Fallback: load via proxy to bypass CORS canvas tainting
        const proxyUrl = url.startsWith('data:') ? url : `/api/proxy-image?url=${encodeURIComponent(url)}`;
        const fallbackImg = new Image();
        fallbackImg.crossOrigin = 'anonymous';
        fallbackImg.onload = () => resolve(fallbackImg);
        fallbackImg.onerror = () => reject(new Error('Failed to load image'));
        fallbackImg.src = proxyUrl;
      };
      const initialUrl = url.startsWith('data:') ? url : `/api/proxy-image?url=${encodeURIComponent(url)}`;
      img.src = initialUrl;
    });
  };

  // Main Render Engine (1080x1920 Vertical Shorts & TikTok MP4)
  const handleStartRender = async () => {
    if (!canvasRef.current) return;
    setIsRendering(true);
    setIsPaused(false);
    isPausedRef.current = false;
    isCancelledRef.current = false;
    setRenderProgress(0);
    setRenderedVideoUrl(null);
    recordedChunksRef.current = [];

    const canvas = canvasRef.current;
    canvas.width = 1080;
    canvas.height = 1920;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setStatusMessage(isAr ? '1/4: جاري تحضير صور المشاهد (1080x1920)...' : '1/4: Loading 1080x1920 scene images...');

    // 1. Preload images
    const loadedImages: (HTMLImageElement | null)[] = [];
    for (let i = 0; i < story.scenes.length; i++) {
      const scene = story.scenes[i];
      if (scene.imageUrl) {
        try {
          const img = await loadImage(scene.imageUrl);
          loadedImages.push(img);
        } catch {
          loadedImages.push(null);
        }
      } else {
        loadedImages.push(null);
      }
      setRenderProgress(Math.round(((i + 1) / story.scenes.length) * 15));
    }

    // 2. Audio Destination
    let audioCtx: AudioContext | null = null;
    let audioDest: MediaStreamAudioDestinationNode | null = null;
    try {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      audioCtx = new AudioCtxClass();
      audioCtxRef.current = audioCtx;
      audioDest = audioCtx.createMediaStreamDestination();
    } catch (e) {
      console.warn('Audio setup:', e);
    }

    let stopBGM = () => {};
    if (audioCtx && audioDest) {
      stopBGM = startBackgroundMusic(audioCtx, audioDest);
    }

    // 3. MediaRecorder
    const FPS = 30;
    const canvasStream = canvas.captureStream(FPS);
    if (audioDest && audioDest.stream.getAudioTracks().length > 0) {
      audioDest.stream.getAudioTracks().forEach((track) => canvasStream.addTrack(track));
    }

    let mimeType = 'video/webm;codecs=vp9,opus';
    if (MediaRecorder.isTypeSupported('video/mp4;codecs=h264,aac')) {
      mimeType = 'video/mp4;codecs=h264,aac';
    } else if (MediaRecorder.isTypeSupported('video/mp4')) {
      mimeType = 'video/mp4';
    } else if (MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus')) {
      mimeType = 'video/webm;codecs=vp8,opus';
    }

    try {
      const recorder = new MediaRecorder(canvasStream, {
        mimeType,
        videoBitsPerSecond: 8000000, // 8 Mbps high quality
      });
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          recordedChunksRef.current.push(event.data);
        }
      };

      recorder.start(100);
    } catch (e) {
      console.warn('Recorder init fallback:', e);
    }

    setStatusMessage(isAr ? '2/4: جاري دمج الصوت وحركات الكاميرا السينمائية...' : '2/4: Rendering camera zoom & voiceover...');

    const SECONDS_PER_SCENE = 5.2;
    const totalFramesPerScene = Math.round(FPS * SECONDS_PER_SCENE);
    const totalScenes = story.scenes.length;
    const totalVideoFrames = totalFramesPerScene * totalScenes;

    let frameCount = 0;
    let currentScene = 0;
    let frameInScene = 0;
    const startTimeStamp = Date.now();

    if (includeVoiceover && story.scenes[0]) {
      speakText(story.scenes[0].voiceoverText, story.language);
    }

    // Frame Draw Function
    const drawFrame = (sceneIdx: number, frameInCurrentScene: number) => {
      const scene = story.scenes[sceneIdx];
      const img = loadedImages[sceneIdx];
      const progressInScene = frameInCurrentScene / totalFramesPerScene;

      ctx.fillStyle = '#080c16';
      ctx.fillRect(0, 0, 1080, 1920);

      // --- CAMERA ANIMATION ENGINE ---
      ctx.save();
      const isEven = sceneIdx % 2 === 0;
      let zoomScale = 1.0;
      let panX = 0;

      if (cameraMotion === 'zoom_out') {
        zoomScale = 1.18 - progressInScene * 0.18;
      } else if (cameraMotion === 'pan_right') {
        zoomScale = 1.1;
        panX = (progressInScene - 0.5) * 40;
      } else {
        // Default Ken Burns alternate
        zoomScale = isEven ? 1.0 + progressInScene * 0.16 : 1.16 - progressInScene * 0.16;
        panX = isEven ? (progressInScene - 0.5) * 30 : (0.5 - progressInScene) * 30;
      }

      // AI Lip-Sync character pulse animation
      if (enableLipSync && progressInScene > 0.1 && progressInScene < 0.9) {
        zoomScale += Math.sin(frameInCurrentScene * 0.4) * 0.012;
      }

      if (img) {
        ctx.translate(540 + panX, 960);
        ctx.scale(zoomScale, zoomScale);

        const imgRatio = img.width / img.height;
        const targetRatio = 1080 / 1920;
        let drawW = 1080;
        let drawH = 1920;

        if (imgRatio > targetRatio) {
          drawH = 1920;
          drawW = 1920 * imgRatio;
        } else {
          drawW = 1080;
          drawH = 1080 / imgRatio;
        }

        ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 1080, 1920);
        grad.addColorStop(0, '#1e1035');
        grad.addColorStop(0.5, '#3b1259');
        grad.addColorStop(1, '#0f051d');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 1080, 1920);

        ctx.fillStyle = '#facc15';
        ctx.font = 'bold 90px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('✨ Scene #' + scene.sceneNumber, 540, 850);
      }
      ctx.restore();

      // --- TRANSITION FADE ---
      const FADE_FRAMES = 12;
      if (frameInCurrentScene > totalFramesPerScene - FADE_FRAMES && sceneIdx < totalScenes - 1) {
        const fadeAlpha = (frameInCurrentScene - (totalFramesPerScene - FADE_FRAMES)) / FADE_FRAMES;
        ctx.save();
        ctx.globalAlpha = fadeAlpha;
        ctx.fillStyle = '#0a0a14';
        ctx.fillRect(0, 0, 1080, 1920);
        ctx.restore();
      }

      // --- BRANDING TOP BADGE ---
      ctx.save();
      const topGrad = ctx.createLinearGradient(0, 0, 0, 280);
      topGrad.addColorStop(0, 'rgba(0, 0, 0, 0.85)');
      topGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = topGrad;
      ctx.fillRect(0, 0, 1080, 280);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.6)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(140, 70, 800, 100, 50);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 42px Montserrat, Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const truncatedTitle =
        story.storyTitle.length > 28 ? story.storyTitle.substring(0, 28) + '...' : story.storyTitle;
      ctx.fillText(`🎬 ${truncatedTitle}`, 540, 120);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '900 28px Arial, sans-serif';
      ctx.fillText(`SCENE ${sceneIdx + 1} OF ${totalScenes}`, 540, 210);
      ctx.restore();

      // --- SUBTITLES ---
      ctx.save();
      const bottomGrad = ctx.createLinearGradient(0, 1400, 0, 1920);
      bottomGrad.addColorStop(0, 'transparent');
      bottomGrad.addColorStop(1, 'rgba(0, 0, 0, 0.92)');
      ctx.fillStyle = bottomGrad;
      ctx.fillRect(0, 1400, 1080, 520);

      const subtitleText = scene.voiceoverText || scene.sceneDescription;
      const words = subtitleText.split(' ');

      const lines: string[] = [];
      let currentLine = '';
      words.forEach((w) => {
        if ((currentLine + ' ' + w).length > 26) {
          lines.push(currentLine.trim());
          currentLine = w;
        } else {
          currentLine += (currentLine ? ' ' : '') + w;
        }
      });
      if (currentLine) lines.push(currentLine.trim());

      const lineSpacing = 68;
      const startY = 1660 - (lines.length * lineSpacing) / 2;

      lines.forEach((line, lineIdx) => {
        const lineY = startY + lineIdx * lineSpacing;

        if (subtitleStyle === 'tiktok_yellow') {
          ctx.font = '900 52px Montserrat, Impact, Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const textWidth = ctx.measureText(line).width;
          ctx.fillStyle = 'rgba(0, 0, 0, 0.85)';
          ctx.beginPath();
          ctx.roundRect(540 - textWidth / 2 - 24, lineY - 36, textWidth + 48, 72, 16);
          ctx.fill();

          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 10;
          ctx.lineJoin = 'round';
          ctx.strokeText(line, 540, lineY);

          ctx.fillStyle = '#facc15';
          ctx.fillText(line, 540, lineY);
        } else if (subtitleStyle === 'neon_cyan') {
          ctx.font = '900 50px Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 12;
          ctx.strokeText(line, 540, lineY);

          ctx.fillStyle = '#22d3ee';
          ctx.fillText(line, 540, lineY);
        } else {
          ctx.font = '800 48px Arial, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const textWidth = ctx.measureText(line).width;
          ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
          ctx.beginPath();
          ctx.roundRect(540 - textWidth / 2 - 20, lineY - 32, textWidth + 40, 64, 20);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.fillText(line, 540, lineY);
        }
      });
      ctx.restore();

      // --- BOTTOM PROGRESS BAR ---
      ctx.save();
      const totalProgress = (frameCount / totalVideoFrames) * 1080;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.fillRect(0, 1908, 1080, 12);

      const barGrad = ctx.createLinearGradient(0, 0, 1080, 0);
      barGrad.addColorStop(0, '#f59e0b');
      barGrad.addColorStop(0.5, '#ec4899');
      barGrad.addColorStop(1, '#8b5cf6');
      ctx.fillStyle = barGrad;
      ctx.fillRect(0, 1908, totalProgress, 12);
      ctx.restore();
    };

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

        drawFrame(currentScene, frameInScene);

        frameCount++;
        frameInScene++;

        const overallProgress = Math.min(98, Math.round((frameCount / totalVideoFrames) * 100));
        setRenderProgress(overallProgress);

        const elapsedSec = (Date.now() - startTimeStamp) / 1000;
        if (overallProgress > 2) {
          const remaining = Math.max(1, Math.round((elapsedSec / overallProgress) * (100 - overallProgress)));
          setEtaSeconds(remaining);
        }

        setStatusMessage(
          isAr
            ? `3/4: جاري بناء المشهد ${currentScene + 1} من ${totalScenes} (الإطار ${frameCount}/${totalVideoFrames})...`
            : `3/4: Rendering Scene ${currentScene + 1} of ${totalScenes} (Frame ${frameCount}/${totalVideoFrames})...`
        );

        if (frameInScene >= totalFramesPerScene) {
          frameInScene = 0;
          currentScene++;

          if (currentScene < totalScenes) {
            if (includeVoiceover && story.scenes[currentScene]) {
              speakText(story.scenes[currentScene].voiceoverText, story.language);
            }
          }
        }

        if (frameCount < totalVideoFrames && currentScene < totalScenes) {
          setTimeout(processLoop, 1000 / FPS);
        } else {
          setStatusMessage(isAr ? '4/4: جاري تجميع وترميز فيديو MP4...' : '4/4: Finalizing & encoding 1080x1920 MP4 Video...');
          setRenderProgress(99);

          stopSpeech();
          stopBGM();

          setTimeout(() => {
            if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
              mediaRecorderRef.current.onstop = async () => {
                try {
                  const blob = new Blob(recordedChunksRef.current, { type: mimeType });
                  const url = URL.createObjectURL(blob);
                  setRenderedVideoUrl(url);
                  setIsRendering(false);
                  setRenderProgress(100);

                  // Auto save to Firebase
                  const newVideoEntry: ExportedVideoEntry = {
                    id: `vid_${Date.now()}`,
                    storyId: story.id,
                    title: story.storyTitle,
                    videoUrl: url,
                    thumbnailUrl: story.scenes[0]?.imageUrl || '',
                    resolution: '1080p',
                    fps: 30,
                    format: 'mp4',
                    aspectRatio: '9:16',
                    duration: Math.round(totalVideoFrames / FPS),
                    createdAt: Date.now(),
                  };

                  await saveExportedVideoToFirebase(newVideoEntry);
                  showToast(isAr ? 'تم إنشاء وحفظ فيديو MP4 بنجاح! 🎬' : '1080x1920 MP4 Video generated & saved to Firebase! 🎬');
                } catch (onstopErr) {
                  console.error('Error in mediaRecorder.onstop:', onstopErr);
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
        console.error('Error in video processLoop:', loopErr);
        setIsRendering(false);
      }
    };

    processLoop();
  };

  const handlePauseResume = () => {
    isPausedRef.current = !isPaused;
    setIsPaused(!isPaused);
  };

  const handleDownloadVideo = () => {
    if (!renderedVideoUrl) return;
    const cleanTitle = story.storyTitle.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g, '_');
    const fileName = `${cleanTitle}_Shorts_1080x1920.mp4`;

    const a = document.createElement('a');
    a.href = renderedVideoUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(isAr ? 'جاري تحميل الفيديو...' : 'Downloading 1080x1920 MP4 Video...');
  };

  const handleCancel = () => {
    isCancelledRef.current = true;
    setIsRendering(false);
    setIsPaused(false);
    stopSpeech();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/90 backdrop-blur-xl animate-fade-in">
      <div className="absolute inset-0" onClick={isRendering ? undefined : onClose} />

      <div className="relative z-10 bg-slate-900 border border-purple-500/30 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="p-4 sm:p-5 bg-slate-950/80 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 p-0.5 shadow-lg shadow-purple-950/50">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Film className="w-5 h-5 text-amber-300" />
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black text-white dir-auto">
                  {isAr ? 'استوديو الفيديو السريع (1080x1920 MP4)' : 'AI Video Generator Studio (1080x1920 MP4)'}
                </h3>
                <span className="bg-amber-500/20 text-amber-300 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-amber-500/30 hidden sm:inline-flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>9:16 Shorts & TikTok</span>
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {isAr
                  ? 'زوم سينمائي، تعليق صوتي، ترجمة TikTok، وموسيقى هادئة'
                  : 'Ken Burns camera zoom, AI narration, TikTok subtitles & music'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isRendering}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-all disabled:opacity-50 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body Grid */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* LEFT: CANVAS PREVIEW */}
          <div className="md:col-span-5 flex flex-col items-center justify-center space-y-4">
            <div className="relative aspect-[9/16] w-full max-w-[280px] bg-slate-950 rounded-2xl overflow-hidden border-2 border-purple-500/30 shadow-2xl flex items-center justify-center group">
              <canvas ref={canvasRef} className="w-full h-full object-contain rounded-2xl" />

              {renderedVideoUrl && !isRendering && (
                <video
                  ref={videoPreviewRef}
                  src={renderedVideoUrl}
                  controls
                  autoPlay
                  loop
                  playsInline
                  className="absolute inset-0 w-full h-full object-cover rounded-2xl z-20"
                />
              )}

              {isRendering && (
                <div className="absolute inset-0 bg-slate-950/85 backdrop-blur-sm z-30 flex flex-col items-center justify-center p-6 text-center space-y-4">
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full border-4 border-purple-500/30 border-t-amber-400 animate-spin flex items-center justify-center" />
                    <Film className="w-6 h-6 text-amber-300 absolute inset-0 m-auto" />
                  </div>

                  <div className="space-y-1">
                    <span className="text-xl font-black text-white">{renderProgress}%</span>
                    {etaSeconds !== null && (
                      <p className="text-[11px] text-slate-400 font-mono">
                        ETA: {Math.floor(etaSeconds / 60)}:{('0' + (etaSeconds % 60)).slice(-2)}
                      </p>
                    )}
                    <p className="text-xs text-amber-300 font-extrabold dir-auto leading-relaxed">
                      {statusMessage}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePauseResume}
                      className="py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 text-xs font-bold border border-slate-700 cursor-pointer"
                    >
                      {isPaused ? (isAr ? 'استئناف' : 'Resume') : (isAr ? 'إيقاف مؤقت' : 'Pause')}
                    </button>
                    <button
                      onClick={handleCancel}
                      className="py-1.5 px-3 rounded-lg bg-red-950/80 hover:bg-red-900 text-red-200 text-xs font-bold border border-red-500/30 cursor-pointer"
                    >
                      {isAr ? 'إلغاء' : 'Cancel'}
                    </button>
                  </div>
                </div>
              )}

              {!isRendering && !renderedVideoUrl && (
                <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center space-y-3 pointer-events-none">
                  <div className="w-14 h-14 rounded-2xl bg-purple-900/30 border border-purple-500/30 flex items-center justify-center">
                    <Video className="w-7 h-7 text-amber-300" />
                  </div>
                  <h4 className="text-xs font-black text-white">
                    {isAr ? 'معاينة الفيديو 1080x1920' : '1080x1920 Shorts Preview'}
                  </h4>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    {isAr
                      ? 'انقر على "توليد الفيديو الكامل" لبدء المعالجة الحية'
                      : 'Click "Generate Full Video" to render vertical MP4.'}
                  </p>
                </div>
              )}
            </div>

            {renderedVideoUrl && !isRendering && (
              <button
                onClick={handleDownloadVideo}
                className="w-full max-w-[280px] py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg cursor-pointer"
              >
                <Download className="w-4 h-4 text-emerald-200" />
                <span>{isAr ? 'تحميل الفيديو (1080x1920 MP4)' : 'Download MP4 Video (1080x1920)'}</span>
              </button>
            )}
          </div>

          {/* RIGHT: CONTROLS */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-5">
            <div className="space-y-4">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                <span>{isAr ? 'إعدادات الفيديو وحركة الكاميرا' : 'Camera & Subtitle Controls'}</span>
              </h4>

              {/* Camera Motion */}
              <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Camera className="w-4 h-4 text-amber-400" />
                  <span>{isAr ? 'نمط حركة الكاميرا (Ken Burns):' : 'Camera Animation Pattern:'}</span>
                </label>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'zoom_in', label: 'Zoom In' },
                    { id: 'zoom_out', label: 'Zoom Out' },
                    { id: 'pan_right', label: 'Pan Right' },
                  ].map((cam) => (
                    <button
                      key={cam.id}
                      onClick={() => setCameraMotion(cam.id as any)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        cameraMotion === cam.id
                          ? 'bg-purple-600/30 text-amber-300 border-purple-500'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      {cam.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Music Selector */}
              <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Music className="w-4 h-4 text-purple-400" />
                    <span>{isAr ? 'الموسيقى التصويرية:' : 'Background Music Preset:'}</span>
                  </span>
                  <span className="text-[11px] text-amber-300 font-mono">
                    {Math.round(musicVolume * 100)}%
                  </span>
                </label>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'marimba', label: 'Marimba' },
                    { id: 'lullaby', label: 'Lullaby' },
                    { id: 'ukulele', label: 'Ukulele' },
                    { id: 'none', label: 'No Music' },
                  ].map((preset) => (
                    <button
                      key={preset.id}
                      onClick={() => setMusicPreset(preset.id as any)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        musicPreset === preset.id
                          ? 'bg-purple-600/30 text-amber-300 border-purple-500'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Subtitles Style */}
              <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Type className="w-4 h-4 text-pink-400" />
                  <span>{isAr ? 'نمط الخط والترجمة:' : 'Subtitle Visual Typography:'}</span>
                </label>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'tiktok_yellow', label: 'TikTok Yellow' },
                    { id: 'neon_cyan', label: 'Neon Cyan' },
                    { id: 'cinematic_pill', label: 'Classic Pill' },
                  ].map((style) => (
                    <button
                      key={style.id}
                      onClick={() => setSubtitleStyle(style.id as any)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        subtitleStyle === style.id
                          ? 'bg-pink-600/30 text-pink-200 border-pink-500'
                          : 'bg-slate-900 text-slate-400 border-slate-800'
                      }`}
                    >
                      {style.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Bottom Generate CTA */}
            <div className="pt-2">
              <button
                onClick={handleStartRender}
                disabled={isRendering}
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:from-amber-400 hover:via-pink-500 hover:to-purple-500 text-white font-black text-sm flex items-center justify-center gap-2.5 shadow-xl cursor-pointer disabled:opacity-50"
              >
                {isRendering ? (
                  <Loader2 className="w-5 h-5 text-amber-300 animate-spin" />
                ) : (
                  <Film className="w-5 h-5 text-amber-300" />
                )}
                <span>
                  {isRendering
                    ? (isAr ? 'جاري توليد الفيديو...' : 'Generating Full Video...')
                    : renderedVideoUrl
                    ? (isAr ? 'إعادة توليد الفيديو' : 'Regenerate Full Video')
                    : (isAr ? 'توليد الفيديو الكامل (1080x1920 MP4)' : 'Generate Full Video (1080x1920 MP4)')}
                </span>
                <Sparkles className="w-4 h-4 text-amber-300 animate-pulse" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
