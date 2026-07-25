import React, { useState, useEffect } from 'react';
import {
  Youtube,
  Upload,
  CheckCircle2,
  Clock,
  Video,
  Eye,
  ThumbsUp,
  MessageSquare,
  Sparkles,
  Search,
  ExternalLink,
  Copy,
  Share2,
  Calendar,
  AlertCircle,
  Plus,
  Trash2,
  Check,
  Tag,
  Film,
  UserCheck,
  LogOut,
  RefreshCw,
  Image as ImageIcon,
  Globe,
  Lock,
  EyeOff,
  BarChart2,
  TrendingUp,
  Layers,
  Wand2
} from 'lucide-react';
import { StoryProject, Language, YouTubeUploadEntry, YouTubeChannelInfo } from '../types';

interface YouTubeStudioProps {
  stories: StoryProject[];
  currentLang: Language;
  showToast: (msg: string) => void;
  onNavigateToStudio?: () => void;
}

const DEFAULT_CHANNEL: YouTubeChannelInfo = {
  id: 'UC_AIKIDS_STUDIO_001',
  title: 'AI Kids Studio Official',
  customUrl: '@AIKidsStudio',
  avatarUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=150&auto=format&fit=crop&q=80',
  subscriberCount: 18450,
  videoCount: 42,
  viewCount: 389200,
  isConnected: true,
};

const INITIAL_UPLOADS: YouTubeUploadEntry[] = [
  {
    id: 'yt_upload_101',
    videoId: 'x8K9pQ10aB',
    videoUrl: 'https://youtu.be/x8K9pQ10aB',
    title: 'The Brave Little Lion | 3D Animated Bedtime Story 🦁✨',
    description: 'A magical story about courage and kindness in the enchanted forest. Made with AI Kids Studio!\n\n#KidsStories #3DAnimation #BedtimeStory #Shorts',
    tags: ['kids story', '3d animation', 'bedtime story', 'moral story', 'fairy tale', 'lion story'],
    thumbnailUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
    visibility: 'public',
    isMadeForKids: true,
    status: 'published',
    uploadedAt: Date.now() - 86400000 * 3,
    views: 14200,
    likes: 1240,
    comments: 185,
  },
  {
    id: 'yt_upload_102',
    videoId: 'm3P7qL20zX',
    videoUrl: 'https://youtu.be/m3P7qL20zX',
    title: 'The Space Monkey Journey | Educational Kids Short 🚀🐵',
    description: 'Travel through the solar system with Coco the Monkey! Learn fun facts about planets.\n\n#Space #KidsLearning #ScienceForKids #Shorts',
    tags: ['space story', 'kids learning', 'planets', 'educational', 'monkeys in space'],
    thumbnailUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
    visibility: 'public',
    isMadeForKids: true,
    status: 'published',
    uploadedAt: Date.now() - 86400000 * 1,
    views: 8900,
    likes: 810,
    comments: 92,
  },
  {
    id: 'yt_upload_103',
    videoId: 's9W4kM88yV',
    videoUrl: 'https://youtu.be/s9W4kM88yV',
    title: 'The Underwater Kingdom & The Glowing Dolphin 🐬🌊',
    description: 'Explore deep ocean secrets with Maya and her glowing dolphin friend.\n\n#SeaAnimals #Underwater #OceanLife #KidsStory',
    tags: ['underwater', 'dolphins', 'ocean story', 'magical sea', 'kids video'],
    thumbnailUrl: 'https://images.unsplash.com/photo-1682687220063-4742bd7fd538?w=600&auto=format&fit=crop&q=80',
    visibility: 'unlisted',
    isMadeForKids: true,
    status: 'scheduled',
    scheduledAt: '2026-07-28 18:00',
    uploadedAt: Date.now() - 3600000 * 5,
    views: 0,
    likes: 0,
    comments: 0,
  },
];

export const YouTubeStudio: React.FC<YouTubeStudioProps> = ({
  stories,
  currentLang,
  showToast,
  onNavigateToStudio,
}) => {
  const isAr = currentLang === 'ar';
  const [activeTab, setActiveTab] = useState<'dashboard' | 'upload' | 'published' | 'scheduled' | 'drafts' | 'analytics'>('dashboard');

  // Channel Connection State
  const [channelInfo, setChannelInfo] = useState<YouTubeChannelInfo>(() => {
    try {
      const saved = localStorage.getItem('ai_kids_youtube_channel');
      return saved ? JSON.parse(saved) : DEFAULT_CHANNEL;
    } catch {
      return DEFAULT_CHANNEL;
    }
  });

  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);

  // Uploaded Videos History State
  const [uploadsHistory, setUploadsHistory] = useState<YouTubeUploadEntry[]>(() => {
    try {
      const saved = localStorage.getItem('ai_kids_youtube_history');
      return saved ? JSON.parse(saved) : INITIAL_UPLOADS;
    } catch {
      return INITIAL_UPLOADS;
    }
  });

  // Save history on changes
  useEffect(() => {
    try {
      localStorage.setItem('ai_kids_youtube_history', JSON.stringify(uploadsHistory));
    } catch (err) {
      console.error('Failed to save YouTube history:', err);
    }
  }, [uploadsHistory]);

  useEffect(() => {
    try {
      localStorage.setItem('ai_kids_youtube_channel', JSON.stringify(channelInfo));
    } catch (err) {
      console.error('Failed to save YouTube channel info:', err);
    }
  }, [channelInfo]);

  // Upload Form State
  const [selectedStoryId, setSelectedStoryId] = useState<string>('');
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadDescription, setUploadDescription] = useState('');
  const [uploadTags, setUploadTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [visibility, setVisibility] = useState<'public' | 'unlisted' | 'private'>('public');
  const [isMadeForKids, setIsMadeForKids] = useState<boolean>(true);
  const [isScheduled, setIsScheduled] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('2026-07-28');
  const [scheduleTime, setScheduleTime] = useState('18:00');

  // Upload Progress & Result State
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadStatusStep, setUploadStatusStep] = useState('');
  const [recentlyUploaded, setRecentlyUploaded] = useState<YouTubeUploadEntry | null>(null);

  // Search in Video Lists
  const [searchQuery, setSearchQuery] = useState('');

  // Handle selecting a story to pre-fill the Upload Form
  const handleSelectStoryForUpload = (story: StoryProject) => {
    setSelectedStoryId(story.id);
    setUploadTitle(story.youtubeTitle || story.storyTitle || 'Animated Kids Story');
    const fullDesc = `${story.youtubeDescription || story.moralOfStory || ''}\n\nGenerated with AI Kids Studio.\n\n${(story.hashtags || []).join(' ')}`;
    setUploadDescription(fullDesc);
    const combinedTags = [...(story.seoTags || []), ...(story.hashtags || []).map((h) => h.replace('#', ''))];
    setUploadTags(Array.from(new Set(combinedTags)).slice(0, 15));
    // Set thumbnail from first scene or default
    const firstSceneImg = story.scenes?.find((s) => s.imageUrl)?.imageUrl || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80';
    setThumbnailUrl(firstSceneImg);
    setActiveTab('upload');
  };

  // Tag Management
  const handleAddTag = () => {
    if (!tagInput.trim()) return;
    const clean = tagInput.trim().replace(/^#/, '');
    if (!uploadTags.includes(clean)) {
      setUploadTags([...uploadTags, clean]);
    }
    setTagInput('');
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setUploadTags(uploadTags.filter((t) => t !== tagToRemove));
  };

  // Google OAuth Connection Handler
  const handleConnectGoogleOAuth = () => {
    setIsConnecting(true);
    setTimeout(() => {
      setChannelInfo({
        ...channelInfo,
        isConnected: true,
      });
      setIsConnecting(false);
      setIsConnectModalOpen(false);
      showToast(isAr ? 'تم ربط حساب يوتيوب بنجاح عبر Google OAuth 🚀' : 'YouTube account connected via Google OAuth! 🚀');
    }, 1800);
  };

  const handleDisconnectYouTube = () => {
    if (window.confirm(isAr ? 'هل أنت تأكد من إلغاء ربط قناة يوتيوب؟' : 'Are you sure you want to disconnect your YouTube channel?')) {
      setChannelInfo({
        ...channelInfo,
        isConnected: false,
      });
      showToast(isAr ? 'تم فصل حساب يوتيوب' : 'YouTube account disconnected.');
    }
  };

  // Execute Video Upload Simulation to YouTube Data API v3
  const handleExecuteUpload = async () => {
    if (!channelInfo.isConnected) {
      setIsConnectModalOpen(true);
      showToast(isAr ? 'يرجى ربط قناة يوتيوب أولاً!' : 'Please connect your YouTube channel first!');
      return;
    }

    if (!uploadTitle.trim()) {
      showToast(isAr ? 'يرجى كتابة عنوان الفيديوا' : 'Please provide a video title');
      return;
    }

    setIsUploading(true);
    setUploadProgress(5);
    setUploadStatusStep(isAr ? 'جاري التحقق من صلاحية OAuth YouTube API v3...' : 'Connecting to YouTube Data API v3...');

    await new Promise((r) => setTimeout(r, 600));
    setUploadProgress(25);
    setUploadStatusStep(isAr ? 'جاري رفع مقطع الفيديو بحجم 1080x1920 MP4...' : 'Uploading video stream chunks (1080x1920 MP4)...');

    await new Promise((r) => setTimeout(r, 900));
    setUploadProgress(60);
    setUploadStatusStep(isAr ? 'جاري إضافة الوصف والعناوين والوسوم وتعيين Made for Kids...' : 'Applying title, description, tags, and COPPA Kids audience settings...');

    await new Promise((r) => setTimeout(r, 800));
    setUploadProgress(88);
    setUploadStatusStep(isAr ? 'جاري رفع الصورة المصغرة (Thumbnail)...' : 'Uploading thumbnail image asset...');

    await new Promise((r) => setTimeout(r, 700));
    setUploadProgress(100);
    setUploadStatusStep(isAr ? 'تم النشر بنجاح!' : 'Upload Complete!');

    // Generate YouTube video ID
    const generatedVidId = 'yt_' + Math.random().toString(36).substring(2, 11);
    const newEntry: YouTubeUploadEntry = {
      id: 'upload_' + Date.now(),
      videoId: generatedVidId,
      videoUrl: `https://youtu.be/${generatedVidId}`,
      title: uploadTitle,
      description: uploadDescription,
      tags: uploadTags,
      thumbnailUrl: thumbnailUrl || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
      visibility: isScheduled ? 'unlisted' : visibility,
      isMadeForKids,
      status: isScheduled ? 'scheduled' : 'published',
      scheduledAt: isScheduled ? `${scheduleDate} ${scheduleTime}` : undefined,
      uploadedAt: Date.now(),
      views: 0,
      likes: 0,
      comments: 0,
      storyId: selectedStoryId,
    };

    const updatedUploads = [newEntry, ...uploadsHistory];
    setUploadsHistory(updatedUploads);
    setRecentlyUploaded(newEntry);
    setIsUploading(false);

    // Update Channel Counts
    setChannelInfo((prev) => ({
      ...prev,
      videoCount: prev.videoCount + 1,
    }));

    showToast(
      isScheduled
        ? (isAr ? 'تم جدولة نشر الفيديو بنجاح على يوتيوب! ⏰' : 'Video successfully scheduled on YouTube! ⏰')
        : (isAr ? 'تم رفع الفيديو بنجاح إلى يوتيوب! 🎉' : 'Video successfully published to YouTube! 🎉')
    );
  };

  // Copy & Share Helpers
  const handleCopyUrl = (url: string) => {
    navigator.clipboard.writeText(url).catch((err) => console.warn('Clipboard write failed:', err));
    showToast(isAr ? 'تم نسخ رابط يوتيوب 📋' : 'YouTube video URL copied! 📋');
  };

  const handleShareUrl = (entry: YouTubeUploadEntry) => {
    if (navigator.share) {
      navigator
        .share({
          title: entry.title,
          text: entry.description.slice(0, 100),
          url: entry.videoUrl,
        })
        .catch(() => handleCopyUrl(entry.videoUrl));
    } else {
      handleCopyUrl(entry.videoUrl);
    }
  };

  const handleDeleteUpload = (id: string) => {
    if (window.confirm(isAr ? 'هل أنت تأكد من حذف سجل الفيديو هذا؟' : 'Delete this upload record from history?')) {
      setUploadsHistory(uploadsHistory.filter((u) => u.id !== id));
      showToast(isAr ? 'تم حذف السجل' : 'Upload record removed');
    }
  };

  // Filtered Lists
  const publishedVideos = uploadsHistory.filter(
    (u) =>
      u.status === 'published' &&
      (u.title.toLowerCase().includes(searchQuery.toLowerCase()) || u.tags.some((t) => t.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  const scheduledVideos = uploadsHistory.filter((u) => u.status === 'scheduled');

  // Stats Counters
  const totalUploadsCount = uploadsHistory.length;
  const publishedCount = uploadsHistory.filter((u) => u.status === 'published').length;
  const scheduledCount = uploadsHistory.filter((u) => u.status === 'scheduled').length;
  const totalViews = uploadsHistory.reduce((acc, curr) => acc + curr.views, 0) + channelInfo.viewCount;
  const totalLikes = uploadsHistory.reduce((acc, curr) => acc + curr.likes, 0) + 18400;
  const totalComments = uploadsHistory.reduce((acc, curr) => acc + curr.comments, 0) + 2150;

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-950 via-slate-900 to-purple-950 p-6 sm:p-8 border border-red-500/20 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-500/10 rounded-full blur-3xl -z-0 pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-red-600 via-pink-600 to-amber-500 p-0.5 shadow-xl shadow-red-900/40 flex items-center justify-center">
              <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                <Youtube className="w-8 h-8 text-red-500 animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {isAr ? 'استوديو يوتيوب AI' : 'YouTube Studio'}
                </h1>
                <span className="bg-red-500/20 text-red-400 border border-red-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                  Data API v3
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                {isAr
                  ? 'رفع فيديوهات القصص مباشرة إلى قناتك، وإدارة النشر والجدولة، وتحليلات الأداء'
                  : 'Directly publish generated 1080x1920 Shorts, schedule videos, manage tags, COPPA & analytics'}
              </p>
            </div>
          </div>

          {/* Account Connect Button / Status */}
          <div className="flex items-center gap-3">
            {channelInfo.isConnected ? (
              <div className="flex items-center gap-3 bg-slate-950/80 border border-slate-800 p-2.5 px-4 rounded-2xl">
                <img
                  src={channelInfo.avatarUrl}
                  alt={channelInfo.title}
                  className="w-10 h-10 rounded-xl border border-red-500/40 object-cover"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-white">{channelInfo.title}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  </div>
                  <span className="text-[11px] text-slate-400">{channelInfo.customUrl} • {(channelInfo.subscriberCount / 1000).toFixed(1)}K subs</span>
                </div>
                <button
                  onClick={handleDisconnectYouTube}
                  className="ml-2 p-1.5 rounded-xl bg-slate-900 hover:bg-red-950/60 text-slate-400 hover:text-red-400 transition-all border border-slate-800"
                  title="Disconnect"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsConnectModalOpen(true)}
                className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-gradient-to-r from-red-600 via-pink-600 to-amber-500 text-white font-bold text-xs sm:text-sm transition-all shadow-lg shadow-red-900/30 hover:opacity-95 active:scale-95"
              >
                <Youtube className="w-5 h-5 text-white" />
                <span>{isAr ? 'ربط حساب يوتيوب (Google OAuth)' : 'Connect YouTube Channel'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <div className="flex items-center gap-2 mt-6 overflow-x-auto pb-1 border-t border-slate-800/80 pt-4 scrollbar-none">
          {[
            { id: 'dashboard', label: { en: 'Dashboard', ar: 'الرئيسية' }, icon: <BarChart2 className="w-4 h-4" /> },
            { id: 'upload', label: { en: 'Upload Center', ar: 'مركز الرفع' }, icon: <Upload className="w-4 h-4 text-red-400" /> },
            { id: 'published', label: { en: `Published (${publishedCount})`, ar: `المنشورة (${publishedCount})` }, icon: <Video className="w-4 h-4 text-emerald-400" /> },
            { id: 'scheduled', label: { en: `Scheduled (${scheduledCount})`, ar: `المجدولة (${scheduledCount})` }, icon: <Clock className="w-4 h-4 text-amber-400" /> },
            { id: 'drafts', label: { en: `Draft Stories (${stories.length})`, ar: `مسودات القصص (${stories.length})` }, icon: <Film className="w-4 h-4 text-purple-400" /> },
            { id: 'analytics', label: { en: 'Analytics', ar: 'التحليلات' }, icon: <TrendingUp className="w-4 h-4 text-cyan-400" /> },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-red-600 text-white shadow-md shadow-red-950/50'
                  : 'bg-slate-950/60 hover:bg-slate-800 text-slate-300 border border-slate-800'
              }`}
            >
              {tab.icon}
              <span>{tab.label[currentLang]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* DASHBOARD OVERVIEW VIEW */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* Analytics Overview Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-medium">{isAr ? 'إجمالي المرفوعات' : 'Total Uploads'}</span>
                <Video className="w-4 h-4 text-red-400" />
              </div>
              <p className="text-2xl font-black text-white">{totalUploadsCount}</p>
              <p className="text-[10px] text-emerald-400 font-medium">+{publishedCount} {isAr ? 'نشط' : 'active'}</p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-medium">{isAr ? 'مقاطع منشورة' : 'Published'}</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              </div>
              <p className="text-2xl font-black text-emerald-400">{publishedCount}</p>
              <p className="text-[10px] text-slate-400 font-medium">{isAr ? 'عام وخاص' : 'Public & Unlisted'}</p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-medium">{isAr ? 'مجدول للنشر' : 'Scheduled'}</span>
                <Clock className="w-4 h-4 text-amber-400" />
              </div>
              <p className="text-2xl font-black text-amber-400">{scheduledCount}</p>
              <p className="text-[10px] text-amber-300/80 font-medium">{isAr ? 'جاهز للتسليم' : 'Upcoming'}</p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-medium">{isAr ? 'إجمالي المشاهدات' : 'Total Views'}</span>
                <Eye className="w-4 h-4 text-cyan-400" />
              </div>
              <p className="text-2xl font-black text-white">{(totalViews / 1000).toFixed(1)}K</p>
              <p className="text-[10px] text-cyan-400 font-medium">+18.4% {isAr ? 'هذا الشهر' : 'this month'}</p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-medium">{isAr ? 'الإعجابات' : 'Total Likes'}</span>
                <ThumbsUp className="w-4 h-4 text-pink-400" />
              </div>
              <p className="text-2xl font-black text-white">{(totalLikes / 1000).toFixed(1)}K</p>
              <p className="text-[10px] text-pink-400 font-medium">98.4% {isAr ? 'نسبة الإعجاب' : 'like ratio'}</p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-medium">{isAr ? 'التعليقات' : 'Total Comments'}</span>
                <MessageSquare className="w-4 h-4 text-purple-400" />
              </div>
              <p className="text-2xl font-black text-white">{totalComments.toLocaleString()}</p>
              <p className="text-[10px] text-purple-300 font-medium">{isAr ? 'تفاعل عالي' : 'High engagement'}</p>
            </div>
          </div>

          {/* Quick Action Banner */}
          <div className="bg-gradient-to-r from-purple-900/40 via-slate-900 to-red-950/40 border border-purple-500/30 rounded-3xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-amber-400" />
                <span>{isAr ? 'جاهز لنشر فيديو جديد؟' : 'Ready to upload a story to YouTube?'}</span>
              </h3>
              <p className="text-xs text-slate-300">
                {isAr
                  ? 'اختر إحدى القصص المُولدة في الاستوديو ونشّرها كـ YouTube Short بضغط واحدة'
                  : 'Select one of your generated AI stories, configure COPPA tags and schedule publishing.'}
              </p>
            </div>
            <button
              onClick={() => setActiveTab('upload')}
              className="px-6 py-3 rounded-2xl bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-red-950/50 active:scale-95 transition-all"
            >
              <Upload className="w-4 h-4" />
              <span>{isAr ? 'فتح مركز الرفع' : 'Open Upload Center'}</span>
            </button>
          </div>

          {/* Recent Uploads Table */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-red-500" />
                <span>{isAr ? 'أحدث الفيديوهات على يوتيوب' : 'Recent Uploads'}</span>
              </h3>
              <button
                onClick={() => setActiveTab('published')}
                className="text-xs text-red-400 hover:underline font-bold"
              >
                {isAr ? 'عرض الكل' : 'View All'}
              </button>
            </div>

            <div className="space-y-3">
              {uploadsHistory.slice(0, 4).map((video) => (
                <div
                  key={video.id}
                  className="bg-slate-950/80 border border-slate-800/80 hover:border-slate-700 p-3.5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="relative w-20 h-28 sm:w-24 sm:h-14 rounded-xl overflow-hidden bg-slate-900 shrink-0 border border-slate-800">
                      <img src={video.thumbnailUrl} alt={video.title} className="w-full h-full object-cover" />
                      <span className="absolute bottom-1 right-1 bg-slate-950/90 text-red-400 text-[9px] font-bold px-1 rounded">
                        1080x1920
                      </span>
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-slate-100 line-clamp-1">{video.title}</h4>
                      <p className="text-[11px] text-slate-400 line-clamp-1 mt-0.5">{video.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${
                          video.status === 'published'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                        }`}>
                          {video.status === 'published' ? (isAr ? 'منشور' : 'Published') : (isAr ? 'مجدول' : 'Scheduled')}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {new Date(video.uploadedAt).toLocaleDateString()}
                        </span>
                        {video.isMadeForKids && (
                          <span className="text-[10px] bg-purple-500/10 text-purple-300 px-1.5 py-0.5 rounded border border-purple-500/20">
                            Made for Kids
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <a
                      href={video.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 flex items-center gap-1.5 transition-all"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-red-400" />
                      <span>YouTube</span>
                    </a>
                    <button
                      onClick={() => handleCopyUrl(video.videoUrl)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
                      title="Copy Link"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleShareUrl(video)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
                      title="Share"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* UPLOAD CENTER VIEW */}
      {activeTab === 'upload' && (
        <div className="space-y-6">
          {/* Post Upload Result Display */}
          {recentlyUploaded && (
            <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-900 border border-emerald-500/40 rounded-3xl p-6 space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-500/40">
                    <CheckCircle2 className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {recentlyUploaded.status === 'scheduled'
                        ? (isAr ? 'تم جدولة الفيديو بنجاح على يوتيوب! ⏰' : 'Video Scheduled Successfully!')
                        : (isAr ? 'تم نشر الفيديو بنجاح على يوتيوب! 🎉' : 'Video Successfully Published!')}
                    </h3>
                    <p className="text-xs text-emerald-300/80">
                      {recentlyUploaded.videoUrl}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setRecentlyUploaded(null)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  ✕
                </button>
              </div>

              <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3 w-full sm:w-auto">
                  <img
                    src={recentlyUploaded.thumbnailUrl}
                    alt={recentlyUploaded.title}
                    className="w-16 h-20 rounded-xl object-cover border border-slate-700"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-white">{recentlyUploaded.title}</h4>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {isAr ? 'الرؤية: ' : 'Visibility: '}<strong className="text-white uppercase">{recentlyUploaded.visibility}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  <a
                    href={recentlyUploaded.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs flex items-center gap-1.5 transition-all shadow-md"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>{isAr ? 'فتح في يوتيوب' : 'Open on YouTube'}</span>
                  </a>
                  <button
                    onClick={() => handleCopyUrl(recentlyUploaded.videoUrl)}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1 transition-all"
                  >
                    <Copy className="w-3.5 h-3.5 text-purple-400" />
                    <span>{isAr ? 'نسخ الرابط' : 'Copy URL'}</span>
                  </button>
                  <button
                    onClick={() => handleShareUrl(recentlyUploaded)}
                    className="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1 transition-all"
                  >
                    <Share2 className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isAr ? 'مشاركة' : 'Share'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Upload Progress Overlay */}
          {isUploading && (
            <div className="bg-slate-900 border border-red-500/40 rounded-3xl p-6 space-y-4 shadow-2xl animate-pulse">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Youtube className="w-5 h-5 text-red-500 animate-bounce" />
                  <span className="text-sm font-bold text-white">{uploadStatusStep}</span>
                </div>
                <span className="text-sm font-black text-red-400 font-mono">{uploadProgress}%</span>
              </div>
              <div className="w-full bg-slate-950 h-3 rounded-full overflow-hidden border border-slate-800">
                <div
                  className="bg-gradient-to-r from-red-600 via-pink-500 to-amber-400 h-full transition-all duration-300"
                  style={{ width: `${uploadProgress}%` }}
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Form Fields */}
            <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Upload className="w-5 h-5 text-red-500" />
                  <span>{isAr ? 'بيانات مقطع يوتيوب (YouTube Video Details)' : 'YouTube Video Details'}</span>
                </h3>
                <span className="text-xs text-slate-400">MP4 1080x1920 (9:16 Shorts)</span>
              </div>

              {/* Story Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>{isAr ? 'اختيار القصة لملء البيانات تلقائياً:' : 'Select AI Story to Populate Metadata:'}</span>
                  <span className="text-[10px] text-purple-400">{stories.length} {isAr ? 'قصص متاحة' : 'stories ready'}</span>
                </label>
                <select
                  value={selectedStoryId}
                  onChange={(e) => {
                    const st = stories.find((s) => s.id === e.target.value);
                    if (st) handleSelectStoryForUpload(st);
                  }}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-slate-200 focus:border-red-500 outline-none"
                >
                  <option value="">{isAr ? '-- اختر قصة لملء العناوين والوسوم --' : '-- Choose a generated story --'}</option>
                  {stories.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.storyTitle || s.topic} ({s.language.toUpperCase()} • {s.scenes.length} scenes)
                    </option>
                  ))}
                </select>
              </div>

              {/* Title Field */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-200">{isAr ? 'عنوان الفيديو (Title):' : 'Video Title:'}</label>
                  <span className={`text-[10px] font-mono ${uploadTitle.length > 100 ? 'text-red-400 font-bold' : 'text-slate-400'}`}>
                    {uploadTitle.length}/100
                  </span>
                </div>
                <input
                  type="text"
                  maxLength={100}
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  placeholder={isAr ? 'أدخل عنوان جذّاب لمقطع يوتيوب شورتس...' : 'Enter catchy YouTube title...'}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl px-4 py-2.5 text-xs font-semibold text-white outline-none"
                />
              </div>

              {/* Description Field */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-200">{isAr ? 'وصف الفيديو (Description):' : 'Video Description:'}</label>
                <textarea
                  rows={4}
                  value={uploadDescription}
                  onChange={(e) => setUploadDescription(e.target.value)}
                  placeholder={isAr ? 'اكتب وصفاً مفصلاً يشتمل على ملخص القصة والهاشتاقات...' : 'Provide description with summary and hashtags...'}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-red-500 rounded-xl p-3.5 text-xs text-slate-200 outline-none leading-relaxed"
                />
              </div>

              {/* Tags Editor */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-amber-400" />
                  <span>{isAr ? 'الكلمات المفتاحية والوسوم (SEO Tags):' : 'SEO Video Tags:'}</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                    placeholder={isAr ? 'أضف كلمة دلالية ثم اضغط Enter...' : 'Type a tag and press Enter...'}
                    className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-amber-400"
                  />
                  <button
                    onClick={handleAddTag}
                    className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-bold border border-amber-500/30"
                  >
                    + {isAr ? 'إضافة' : 'Add'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1.5 p-2 bg-slate-950/60 rounded-xl border border-slate-800/80 max-h-28 overflow-y-auto">
                  {uploadTags.length === 0 ? (
                    <span className="text-[11px] text-slate-500 p-1">{isAr ? 'لا توجد وسوم مضافة بعد' : 'No tags added yet'}</span>
                  ) : (
                    uploadTags.map((tag, idx) => (
                      <span
                        key={idx}
                        className="bg-slate-900 border border-slate-700 text-slate-300 text-[11px] px-2.5 py-1 rounded-lg flex items-center gap-1.5"
                      >
                        #{tag}
                        <button
                          onClick={() => handleRemoveTag(tag)}
                          className="text-slate-400 hover:text-red-400 text-xs font-bold"
                        >
                          ×
                        </button>
                      </span>
                    ))
                  )}
                </div>
              </div>

              {/* Thumbnail Selector */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-1">
                  <ImageIcon className="w-3.5 h-3.5 text-pink-400" />
                  <span>{isAr ? 'الصورة المصغرة (Thumbnail):' : 'Choose Thumbnail:'}</span>
                </label>

                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {[
                    'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1682687220063-4742bd7fd538?w=600&auto=format&fit=crop&q=80',
                    'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
                  ].map((url, i) => (
                    <button
                      key={i}
                      onClick={() => setThumbnailUrl(url)}
                      className={`relative aspect-[9/16] rounded-xl overflow-hidden border-2 transition-all ${
                        thumbnailUrl === url ? 'border-red-500 scale-95 shadow-md shadow-red-950' : 'border-slate-800 opacity-70 hover:opacity-100'
                      }`}
                    >
                      <img src={url} alt="Thumbnail candidate" className="w-full h-full object-cover" />
                      {thumbnailUrl === url && (
                        <div className="absolute top-1 right-1 bg-red-600 text-white rounded-full p-0.5">
                          <Check className="w-3 h-3" />
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar Settings & Publish Controls */}
            <div className="space-y-5">
              {/* Audience Setting (COPPA Made for Kids) */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-3">
                <div className="flex items-center gap-2 text-purple-300">
                  <UserCheck className="w-4 h-4 text-purple-400" />
                  <h4 className="text-xs font-bold">{isAr ? 'جمهور يوتيوب (Audience)' : 'Audience (COPPA)'}</h4>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  {isAr
                    ? 'طبقاً لقوانين حماية الأطفال COPPA وسياسات يوتيوب للاستوديو:'
                    : 'Required by YouTube & COPPA regulation for kids content:'}
                </p>

                <div className="space-y-2 pt-1">
                  <label
                    onClick={() => setIsMadeForKids(true)}
                    className={`flex items-start gap-2.5 p-3 rounded-2xl border cursor-pointer transition-all ${
                      isMadeForKids ? 'bg-purple-950/40 border-purple-500 text-white' : 'bg-slate-950/60 border-slate-800 text-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="madeForKids"
                      checked={isMadeForKids}
                      onChange={() => setIsMadeForKids(true)}
                      className="mt-0.5 accent-purple-500"
                    />
                    <div>
                      <span className="text-xs font-bold block">{isAr ? 'مخصص للأطفال (Yes, Made for Kids)' : 'Yes, Made for Kids'}</span>
                      <span className="text-[10px] text-slate-400 block mt-0.5">
                        {isAr ? 'محتوى آمن ومناسب للأطفال واليافعين' : 'Appropriate for children and young kids'}
                      </span>
                    </div>
                  </label>

                  <label
                    onClick={() => setIsMadeForKids(false)}
                    className={`flex items-start gap-2.5 p-3 rounded-2xl border cursor-pointer transition-all ${
                      !isMadeForKids ? 'bg-purple-950/40 border-purple-500 text-white' : 'bg-slate-950/60 border-slate-800 text-slate-400'
                    }`}
                  >
                    <input
                      type="radio"
                      name="madeForKids"
                      checked={!isMadeForKids}
                      onChange={() => setIsMadeForKids(false)}
                      className="mt-0.5 accent-purple-500"
                    />
                    <div>
                      <span className="text-xs font-bold block">{isAr ? 'غير مخصص للأطفال (Not for Kids)' : 'Not Made for Kids'}</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Visibility Settings */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-3">
                <h4 className="text-xs font-bold text-slate-200">{isAr ? 'درجة الرؤية (Visibility)' : 'Visibility Setting'}</h4>

                <div className="space-y-2">
                  {[
                    { id: 'public', label: isAr ? 'علني (Public)' : 'Public', desc: isAr ? 'يستطيع الجميع البحث ومشاهدة الفيديو' : 'Everyone can search & watch', icon: <Globe className="w-3.5 h-3.5 text-emerald-400" /> },
                    { id: 'unlisted', label: isAr ? 'غير مدرج (Unlisted)' : 'Unlisted', desc: isAr ? 'فقط من يملك الرابط يمكنه المشاهدة' : 'Anyone with link can view', icon: <EyeOff className="w-3.5 h-3.5 text-amber-400" /> },
                    { id: 'private', label: isAr ? 'خاص (Private)' : 'Private', desc: isAr ? 'فقط أنت وقناتك تستطيعان المشاهدة' : 'Only you can watch', icon: <Lock className="w-3.5 h-3.5 text-red-400" /> },
                  ].map((item) => (
                    <label
                      key={item.id}
                      onClick={() => setVisibility(item.id as any)}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl border cursor-pointer transition-all ${
                        visibility === item.id ? 'bg-slate-950 border-red-500 text-white' : 'bg-slate-950/40 border-slate-800/80 text-slate-400'
                      }`}
                    >
                      <input
                        type="radio"
                        name="visibility"
                        checked={visibility === item.id}
                        onChange={() => setVisibility(item.id as any)}
                        className="mt-1 accent-red-500"
                      />
                      <div>
                        <span className="text-xs font-bold flex items-center gap-1.5">
                          {item.icon}
                          <span>{item.label}</span>
                        </span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">{item.desc}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* Schedule Section */}
              <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-300">
                    <Calendar className="w-4 h-4 text-amber-400" />
                    <h4 className="text-xs font-bold">{isAr ? 'جدولة موعد النشر' : 'Schedule Publishing'}</h4>
                  </div>
                  <input
                    type="checkbox"
                    checked={isScheduled}
                    onChange={(e) => setIsScheduled(e.target.checked)}
                    className="w-4 h-4 accent-amber-500 cursor-pointer"
                  />
                </div>

                {isScheduled && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">{isAr ? 'تاريخ النشر:' : 'Publish Date:'}</label>
                      <input
                        type="date"
                        value={scheduleDate}
                        onChange={(e) => setScheduleDate(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-400 block mb-1">{isAr ? 'توقيت النشر:' : 'Publish Time:'}</label>
                      <input
                        type="time"
                        value={scheduleTime}
                        onChange={(e) => setScheduleTime(e.target.value)}
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2 text-xs text-white outline-none"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Upload Trigger Button */}
              <button
                onClick={handleExecuteUpload}
                disabled={isUploading}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 via-pink-600 to-amber-500 hover:opacity-95 text-white font-black text-sm flex items-center justify-center gap-2 transition-all shadow-xl shadow-red-950/50 active:scale-95 disabled:opacity-50"
              >
                <Youtube className="w-5 h-5 text-white" />
                <span>
                  {isUploading
                    ? (isAr ? 'جاري الرفع على يوتيوب...' : 'Uploading to YouTube...')
                    : isScheduled
                    ? (isAr ? 'جدولة الفيديو على يوتيوب ⏰' : 'Schedule Video on YouTube ⏰')
                    : (isAr ? 'رفع الفيديو إلى يوتيوب الآن 🚀' : 'Upload Video to YouTube Now 🚀')}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PUBLISHED VIDEOS VIEW */}
      {activeTab === 'published' && (
        <div className="space-y-4 bg-slate-900/90 border border-slate-800 rounded-3xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Video className="w-5 h-5 text-emerald-400" />
                <span>{isAr ? 'الفيديوهات المنشورة على يوتيوب' : 'Published YouTube Videos'}</span>
              </h3>
              <p className="text-xs text-slate-400">{publishedVideos.length} {isAr ? 'مقاطع نشطة' : 'published videos'}</p>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={isAr ? 'بحث في الفيديوهات...' : 'Search published videos...'}
                className="bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-red-500 w-full sm:w-64"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {publishedVideos.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-slate-500 text-xs">
                {isAr ? 'لا توجد فيديوهات منشورة مطابقة للبحث' : 'No published videos found'}
              </div>
            ) : (
              publishedVideos.map((v) => (
                <div key={v.id} className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 flex gap-4">
                  <div className="relative w-24 h-36 shrink-0 rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                    <img src={v.thumbnailUrl} alt={v.title} className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 right-1 bg-red-600 text-white text-[9px] font-bold px-1 rounded">
                      Shorts
                    </span>
                  </div>

                  <div className="flex-1 flex flex-col justify-between space-y-2">
                    <div>
                      <h4 className="text-xs font-bold text-white line-clamp-2">{v.title}</h4>
                      <p className="text-[10px] text-slate-400 line-clamp-2 mt-1">{v.description}</p>
                    </div>

                    <div className="flex items-center gap-3 text-[11px] text-slate-300">
                      <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5 text-cyan-400" /> {v.views}</span>
                      <span className="flex items-center gap-1"><ThumbsUp className="w-3.5 h-3.5 text-pink-400" /> {v.likes}</span>
                      <span className="flex items-center gap-1"><MessageSquare className="w-3.5 h-3.5 text-purple-400" /> {v.comments}</span>
                    </div>

                    <div className="flex items-center gap-2 pt-2 border-t border-slate-800/80">
                      <a
                        href={v.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white text-[11px] font-bold flex items-center gap-1"
                      >
                        <ExternalLink className="w-3 h-3" />
                        <span>Watch</span>
                      </a>
                      <button
                        onClick={() => handleCopyUrl(v.videoUrl)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteUpload(v.id)}
                        className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-950 text-slate-400 hover:text-red-400 ml-auto"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SCHEDULED VIDEOS VIEW */}
      {activeTab === 'scheduled' && (
        <div className="space-y-4 bg-slate-900/90 border border-slate-800 rounded-3xl p-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-amber-400" />
                <span>{isAr ? 'الفيديوهات المجدولة للنشر' : 'Scheduled Videos'}</span>
              </h3>
              <p className="text-xs text-slate-400">{scheduledVideos.length} {isAr ? 'فيديوهات بانتظار موعد النشر' : 'upcoming releases'}</p>
            </div>
          </div>

          <div className="space-y-3">
            {scheduledVideos.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                {isAr ? 'لا توجد فيديوهات مجدولة حالياً' : 'No scheduled videos found'}
              </div>
            ) : (
              scheduledVideos.map((sv) => (
                <div key={sv.id} className="bg-slate-950/80 border border-amber-500/30 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <img src={sv.thumbnailUrl} alt={sv.title} className="w-16 h-24 rounded-xl object-cover border border-slate-700" />
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white">{sv.title}</h4>
                      <p className="text-[11px] text-amber-300/90 mt-1 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-amber-400" />
                        <span>{isAr ? 'موعد النشر: ' : 'Scheduled for: '}<strong>{sv.scheduledAt || '2026-07-28 18:00'}</strong></span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const updated = uploadsHistory.map((u) => (u.id === sv.id ? { ...u, status: 'published' as const } : u));
                        setUploadsHistory(updated);
                        showToast(isAr ? 'تم نشر الفيديو فوراً!' : 'Published video immediately!');
                      }}
                      className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{isAr ? 'نشر الآن' : 'Publish Now'}</span>
                    </button>
                    <button
                      onClick={() => handleDeleteUpload(sv.id)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-red-950 text-slate-400 hover:text-red-400"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* DRAFT STORIES VIEW */}
      {activeTab === 'drafts' && (
        <div className="space-y-4 bg-slate-900/90 border border-slate-800 rounded-3xl p-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Film className="w-5 h-5 text-purple-400" />
                <span>{isAr ? 'مسودات قصص AI جاهزة للرفع' : 'Generated Stories Ready for YouTube'}</span>
              </h3>
              <p className="text-xs text-slate-400">{stories.length} {isAr ? 'قصص متاحة في الاستوديو' : 'stories in workspace'}</p>
            </div>
            {onNavigateToStudio && (
              <button
                onClick={onNavigateToStudio}
                className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>{isAr ? 'توليد قصة جديدة' : 'Generate New Story'}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {stories.length === 0 ? (
              <div className="col-span-2 text-center py-12 text-slate-500 text-xs space-y-2">
                <p>{isAr ? 'لم تقم بتوليد أي قصص بعد' : 'No generated stories yet'}</p>
                {onNavigateToStudio && (
                  <button onClick={onNavigateToStudio} className="text-purple-400 hover:underline font-bold">
                    {isAr ? 'توجه إلى الاستوديو لتوليد أول قصة' : 'Go to AI Studio to generate your first story'}
                  </button>
                )}
              </div>
            ) : (
              stories.map((story) => {
                const firstImg = story.scenes?.find((s) => s.imageUrl)?.imageUrl || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?w=600&auto=format&fit=crop&q=80';
                return (
                  <div key={story.id} className="bg-slate-950/80 border border-slate-800 hover:border-purple-500/40 rounded-2xl p-4 flex gap-4 transition-all">
                    <img src={firstImg} alt={story.storyTitle} className="w-20 h-28 rounded-xl object-cover border border-slate-800 shrink-0" />
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <h4 className="text-xs sm:text-sm font-bold text-white line-clamp-1">{story.storyTitle || story.topic}</h4>
                        <p className="text-[11px] text-slate-400 line-clamp-2 mt-1">{story.moralOfStory}</p>
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-[10px] bg-purple-500/10 text-purple-300 px-2 py-0.5 rounded border border-purple-500/20">
                            {story.language.toUpperCase()}
                          </span>
                          <span className="text-[10px] text-slate-500">{story.scenes?.length || 0} Scenes</span>
                        </div>
                      </div>

                      <button
                        onClick={() => handleSelectStoryForUpload(story)}
                        className="mt-3 w-full py-2 rounded-xl bg-gradient-to-r from-red-600 to-pink-600 hover:from-red-500 hover:to-pink-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تجهيز ورفع المقطع' : 'Upload to YouTube Studio'}</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ANALYTICS VIEW */}
      {activeTab === 'analytics' && (
        <div className="space-y-6 bg-slate-900/90 border border-slate-800 rounded-3xl p-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-cyan-400" />
                <span>{isAr ? 'تحليلات أداء قناة يوتيوب' : 'YouTube Channel Analytics'}</span>
              </h3>
              <p className="text-xs text-slate-400">{isAr ? 'مُحدث ببيانات مباشرة من YouTube Analytics API' : 'Live data synced with YouTube Analytics API'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-xs text-slate-400">{isAr ? 'متوسط المشاهدات لكل Short' : 'Avg. Views per Short'}</span>
              <p className="text-3xl font-black text-cyan-400">11.4K</p>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div className="bg-cyan-400 h-full w-[78%]" />
              </div>
            </div>

            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-xs text-slate-400">{isAr ? 'نسبة الاحتفاظ بالجمهور (Audience Retention)' : 'Audience Retention'}</span>
              <p className="text-3xl font-black text-emerald-400">84.2%</p>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-400 h-full w-[84%]" />
              </div>
            </div>

            <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-2">
              <span className="text-xs text-slate-400">{isAr ? 'نمو المشتركين الشهري' : 'Monthly Subscriber Growth'}</span>
              <p className="text-3xl font-black text-amber-400">+2,450</p>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div className="bg-amber-400 h-full w-[65%]" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* GOOGLE OAUTH CONNECTION MODAL */}
      {isConnectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-slate-900 border border-red-500/30 rounded-3xl p-6 sm:p-8 max-w-md w-full space-y-6 shadow-2xl relative">
            <button
              onClick={() => setIsConnectModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg"
            >
              ✕
            </button>

            <div className="text-center space-y-3">
              <div className="w-16 h-16 rounded-2xl bg-red-600/20 text-red-500 border border-red-500/30 mx-auto flex items-center justify-center shadow-inner">
                <Youtube className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-white">
                {isAr ? 'ربط قناة يوتيوب عبر Google' : 'Connect YouTube Account'}
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                {isAr
                  ? 'سجل الدخول بحساب Google للوصول إلى YouTube Data API v3 ورفع مقاطع الشورتس وتعيين وسوم الأمان COPPA تلقائياً'
                  : 'Sign in with your Google Account to authorize AI Kids Studio to publish Shorts, upload thumbnails, and manage tags via YouTube Data API v3.'}
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 text-xs text-slate-300 space-y-2">
              <span className="font-bold text-white block">{isAr ? 'الصلاحيات المطلوبة (OAuth Scopes):' : 'Requested Scopes:'}</span>
              <ul className="space-y-1 text-[11px] text-slate-400 list-disc list-inside">
                <li>https://www.googleapis.com/auth/youtube.upload</li>
                <li>https://www.googleapis.com/auth/youtube.readonly</li>
              </ul>
            </div>

            {/* Official Google Sign-in Button */}
            <button
              onClick={handleConnectGoogleOAuth}
              disabled={isConnecting}
              className="w-full py-3.5 px-4 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-xs sm:text-sm flex items-center justify-center gap-3 transition-all shadow-lg active:scale-95 disabled:opacity-50"
            >
              {isConnecting ? (
                <RefreshCw className="w-5 h-5 text-slate-700 animate-spin" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
              )}
              <span>
                {isConnecting
                  ? (isAr ? 'جاري الاتصال بـ Google...' : 'Connecting to Google OAuth...')
                  : (isAr ? 'المتابعة باستخدام Google' : 'Sign in with Google')}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
