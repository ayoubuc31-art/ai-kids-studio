import React, { useState, useEffect } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  Youtube,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  Play,
  Settings,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  RefreshCw,
  Trash2,
  Edit3,
  ExternalLink,
  ShieldAlert,
  Globe,
  Lock,
  EyeOff,
  Filter,
  X,
  Layers,
  ArrowUpRight,
  Check
} from 'lucide-react';
import { StoryProject, Language, ScheduledPost } from '../types';

interface ContentCalendarProps {
  stories: StoryProject[];
  currentLang: Language;
  showToast: (msg: string) => void;
  onNavigateToYouTubeStudio?: () => void;
}

const TIMEZONES = [
  { id: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { id: 'EST', label: 'EST / EDT (US Eastern Time)' },
  { id: 'PST', label: 'PST / PDT (US Pacific Time)' },
  { id: 'GMT+3', label: 'GMT+3 (Riyadh, Cairo, Dubai)' },
  { id: 'CET', label: 'CET (Central European Time)' },
];

export const ContentCalendar: React.FC<ContentCalendarProps> = ({
  stories,
  currentLang,
  showToast,
  onNavigateToYouTubeStudio,
}) => {
  const isAr = currentLang === 'ar';

  // Persistent Scheduled Posts state
  const [scheduledPosts, setScheduledPosts] = useState<ScheduledPost[]>(() => {
    try {
      const saved = localStorage.getItem('ai_kids_studio_scheduled_posts');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error(e);
    }

    // Default sample scheduled posts for current month/week if none exist
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const in3Days = new Date(now);
    in3Days.setDate(in3Days.getDate() + 3);
    const in3DaysStr = in3Days.toISOString().split('T')[0];

    const pastDay = new Date(now);
    pastDay.setDate(pastDay.getDate() - 2);
    const pastDayStr = pastDay.toISOString().split('T')[0];

    return [
      {
        id: 'post_1',
        storyId: stories[0]?.id || 'story_sample_1',
        title: stories[0]?.storyTitle || (isAr ? 'الأرنب الشجاع والمزرعة السحرية' : 'Brave Bunny & The Magical Farm'),
        thumbnailUrl: stories[0]?.scenes?.find(s => s.imageUrl)?.imageUrl || 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=400&auto=format&fit=crop&q=80',
        publishDate: todayStr,
        publishTime: '18:00',
        timezone: 'GMT+3',
        visibility: 'public',
        isMadeForKids: true,
        autoPublish: true,
        status: 'scheduled',
        createdAt: Date.now() - 86400000,
      },
      {
        id: 'post_2',
        storyId: stories[1]?.id || 'story_sample_2',
        title: stories[1]?.storyTitle || (isAr ? 'رحلة الأسد الصغير في الفضاء' : 'Little Lion’s Space Adventure'),
        thumbnailUrl: stories[1]?.scenes?.find(s => s.imageUrl)?.imageUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400&auto=format&fit=crop&q=80',
        publishDate: tomorrowStr,
        publishTime: '15:30',
        timezone: 'EST',
        visibility: 'public',
        isMadeForKids: true,
        autoPublish: true,
        status: 'scheduled',
        createdAt: Date.now() - 43200000,
      },
      {
        id: 'post_3',
        storyId: stories[2]?.id || 'story_sample_3',
        title: stories[2]?.storyTitle || (isAr ? 'سر التنين اللطيف والقلعة السحرية' : 'The Friendly Dragon’s Secret'),
        thumbnailUrl: stories[2]?.scenes?.find(s => s.imageUrl)?.imageUrl || 'https://images.unsplash.com/photo-1563089145-599997674d42?w=400&auto=format&fit=crop&q=80',
        publishDate: in3DaysStr,
        publishTime: '20:00',
        timezone: 'GMT+3',
        visibility: 'unlisted',
        isMadeForKids: true,
        autoPublish: false,
        status: 'scheduled',
        createdAt: Date.now() - 200000,
      },
      {
        id: 'post_4',
        storyId: 'story_sample_4',
        title: isAr ? 'الأميرة وحصان القزح اللطيف' : 'The Princess & The Rainbow Pony',
        thumbnailUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=400&auto=format&fit=crop&q=80',
        publishDate: pastDayStr,
        publishTime: '12:00',
        timezone: 'UTC',
        visibility: 'public',
        isMadeForKids: true,
        autoPublish: true,
        status: 'published',
        videoUrl: 'https://youtu.be/yt_kids_99182',
        videoId: 'yt_kids_99182',
        createdAt: Date.now() - 172800000,
        publishedAt: Date.now() - 160000000,
      }
    ];
  });

  // Save to localStorage when changed
  useEffect(() => {
    try {
      localStorage.setItem('ai_kids_studio_scheduled_posts', JSON.stringify(scheduledPosts));
    } catch (e) {
      console.error(e);
    }
  }, [scheduledPosts]);

  // Calendar View Mode & Current Date Navigation
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'list'>('month');
  const [currentDate, setCurrentDate] = useState<Date>(new Date());

  // Search and Filters State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'scheduled' | 'published' | 'failed'>('all');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'public' | 'unlisted' | 'private'>('all');

  // Modal State for Schedule Editor
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<ScheduledPost | null>(null);

  // Form State in Modal
  const [formStoryId, setFormStoryId] = useState<string>('');
  const [formTitle, setFormTitle] = useState<string>('');
  const [formThumbnailUrl, setFormThumbnailUrl] = useState<string>('');
  const [formPublishDate, setFormPublishDate] = useState<string>(new Date().toISOString().split('T')[0]);
  const [formPublishTime, setFormPublishTime] = useState<string>('18:00');
  const [formTimezone, setFormTimezone] = useState<string>('GMT+3');
  const [formVisibility, setFormVisibility] = useState<'public' | 'unlisted' | 'private'>('public');
  const [formIsMadeForKids, setFormIsMadeForKids] = useState<boolean>(true);
  const [formAutoPublish, setFormAutoPublish] = useState<boolean>(true);

  // Background Auto-Publisher Interval Simulation
  const [isAutoChecking, setIsAutoChecking] = useState(false);

  const checkAndAutoPublish = async () => {
    setIsAutoChecking(true);
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];
    const currentHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    let updatedCount = 0;

    const newPosts = [...scheduledPosts];

    for (let i = 0; i < newPosts.length; i++) {
      const post = newPosts[i];
      if (post.status === 'scheduled' && post.autoPublish) {
        // Compare dates: if publishDate < todayStr or (publishDate === todayStr and publishTime <= currentHHMM)
        const isPastOrDue = post.publishDate < todayStr || (post.publishDate === todayStr && post.publishTime <= currentHHMM);

        if (isPastOrDue) {
          // Trigger publish
          newPosts[i] = { ...post, status: 'publishing' };
          setScheduledPosts([...newPosts]);

          try {
            // Call YouTube Proxy API
            const res = await fetch('/api/youtube/upload', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                title: post.title,
                description: `Official AI Kids Studio auto-published story video.\nScheduled for ${post.publishDate} ${post.publishTime}`,
                tags: ['ai kids', 'kids stories', 'animation', 'youtube shorts'],
                visibility: post.visibility,
                isMadeForKids: post.isMadeForKids,
                scheduledAt: `${post.publishDate}T${post.publishTime}:00Z`,
              }),
            });

            const data = await res.json();
            if (data.success) {
              newPosts[i] = {
                ...post,
                status: 'published',
                videoUrl: data.videoUrl,
                videoId: data.videoId,
                publishedAt: Date.now(),
              };
              updatedCount++;
              showToast(
                isAr
                  ? `🚀 تم نشر فيديو "${post.title.substring(0, 20)}..." تلقائياً على يوتيوب!`
                  : `🚀 Auto-published "${post.title.substring(0, 20)}..." to YouTube!`
              );
            } else {
              newPosts[i] = { ...post, status: 'failed', errorMessage: data.error || 'Upload error' };
            }
          } catch (err) {
            newPosts[i] = { ...post, status: 'failed', errorMessage: 'Network connection failed' };
          }
        }
      }
    }

    if (updatedCount > 0) {
      setScheduledPosts([...newPosts]);
    }
    setTimeout(() => setIsAutoChecking(false), 800);
  };

  // Run auto-publisher background timer every 15 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      checkAndAutoPublish();
    }, 15000);
    return () => clearInterval(timer);
  }, [scheduledPosts]);

  // Open modal to add or edit
  const handleOpenScheduleModal = (post?: ScheduledPost, defaultDateStr?: string) => {
    if (post) {
      setEditingPost(post);
      setFormStoryId(post.storyId);
      setFormTitle(post.title);
      setFormThumbnailUrl(post.thumbnailUrl);
      setFormPublishDate(post.publishDate);
      setFormPublishTime(post.publishTime);
      setFormTimezone(post.timezone);
      setFormVisibility(post.visibility);
      setFormIsMadeForKids(post.isMadeForKids);
      setFormAutoPublish(post.autoPublish);
    } else {
      setEditingPost(null);
      const defaultStory = stories[0];
      setFormStoryId(defaultStory?.id || '');
      setFormTitle(defaultStory?.storyTitle || '');
      setFormThumbnailUrl(
        defaultStory?.scenes?.find((s) => s.imageUrl)?.imageUrl ||
          'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=400&auto=format&fit=crop&q=80'
      );
      setFormPublishDate(defaultDateStr || new Date().toISOString().split('T')[0]);
      setFormPublishTime('18:00');
      setFormTimezone('GMT+3');
      setFormVisibility('public');
      setFormIsMadeForKids(true);
      setFormAutoPublish(true);
    }
    setIsModalOpen(true);
  };

  // Select a story from dropdown in modal
  const handleSelectStory = (storyId: string) => {
    setFormStoryId(storyId);
    const story = stories.find((s) => s.id === storyId);
    if (story) {
      setFormTitle(story.storyTitle);
      const thumb = story.scenes?.find((sc) => sc.imageUrl)?.imageUrl;
      if (thumb) setFormThumbnailUrl(thumb);
    }
  };

  // Save Schedule Handler
  const handleSaveSchedule = () => {
    if (!formTitle.trim()) {
      showToast(isAr ? 'يرجى اختيار عنوان القصة' : 'Please select or enter a story title');
      return;
    }

    if (editingPost) {
      const updated = scheduledPosts.map((p) =>
        p.id === editingPost.id
          ? {
              ...p,
              storyId: formStoryId,
              title: formTitle,
              thumbnailUrl: formThumbnailUrl,
              publishDate: formPublishDate,
              publishTime: formPublishTime,
              timezone: formTimezone,
              visibility: formVisibility,
              isMadeForKids: formIsMadeForKids,
              autoPublish: formAutoPublish,
              status: p.status === 'failed' ? 'scheduled' : p.status,
            }
          : p
      );
      setScheduledPosts(updated);
      showToast(isAr ? 'تم تحديث جدول النشر بنجاح 📅' : 'Schedule updated successfully! 📅');
    } else {
      const newPost: ScheduledPost = {
        id: 'post_' + Date.now(),
        storyId: formStoryId || 'story_' + Date.now(),
        title: formTitle,
        thumbnailUrl:
          formThumbnailUrl ||
          'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=400&auto=format&fit=crop&q=80',
        publishDate: formPublishDate,
        publishTime: formPublishTime,
        timezone: formTimezone,
        visibility: formVisibility,
        isMadeForKids: formIsMadeForKids,
        autoPublish: formAutoPublish,
        status: 'scheduled',
        createdAt: Date.now(),
      };
      setScheduledPosts([newPost, ...scheduledPosts]);
      showToast(isAr ? 'تمت جدولة الفيديو للنشر بنجاح! 🚀' : 'Video scheduled successfully! 🚀');
    }

    setIsModalOpen(false);
  };

  // Delete Scheduled Item
  const handleDeletePost = (id: string) => {
    setScheduledPosts(scheduledPosts.filter((p) => p.id !== id));
    showToast(isAr ? 'تم حذف الجدولة' : 'Schedule deleted');
    if (editingPost?.id === id) setIsModalOpen(false);
  };

  // Direct "Publish Now"
  const handlePublishNow = async (post: ScheduledPost) => {
    showToast(isAr ? 'جاري رفع الفيديو إلى يوتيوب استوديو...' : 'Uploading video to YouTube Studio...');

    setScheduledPosts(scheduledPosts.map((p) => (p.id === post.id ? { ...p, status: 'publishing' } : p)));

    try {
      const res = await fetch('/api/youtube/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: post.title,
          description: `Direct release via AI Kids Studio Auto-Publisher.\nScheduled: ${post.publishDate}`,
          tags: ['kids video', 'animation', 'ai story'],
          visibility: post.visibility,
          isMadeForKids: post.isMadeForKids,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setScheduledPosts(
          scheduledPosts.map((p) =>
            p.id === post.id
              ? {
                  ...p,
                  status: 'published',
                  videoUrl: data.videoUrl,
                  videoId: data.videoId,
                  publishedAt: Date.now(),
                }
              : p
          )
        );
        showToast(isAr ? '🎉 تم نشر الفيديو فوراً على يوتيوب بنجاح!' : '🎉 Published instantly to YouTube!');
        if (editingPost?.id === post.id) setIsModalOpen(false);
      }
    } catch (e) {
      setScheduledPosts(scheduledPosts.map((p) => (p.id === post.id ? { ...p, status: 'failed' } : p)));
      showToast(isAr ? 'فشل نشر الفيديو' : 'Failed to publish video');
    }
  };

  // Drag & Drop Handler for Calendar Grid
  const handleDragStart = (e: React.DragEvent, post: ScheduledPost) => {
    e.dataTransfer.setData('text/plain', post.id);
  };

  const handleDropOnDate = (e: React.DragEvent, targetDateStr: string) => {
    e.preventDefault();
    const postId = e.dataTransfer.getData('text/plain');
    if (!postId) return;

    const updated = scheduledPosts.map((p) => (p.id === postId ? { ...p, publishDate: targetDateStr } : p));
    setScheduledPosts(updated);
    showToast(
      isAr
        ? `تم تعديل تاريخ النشر إلى ${targetDateStr} 🗓️`
        : `Rescheduled publish date to ${targetDateStr} 🗓️`
    );
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  // Dashboard Metrics Calculation
  const todayStr = new Date().toISOString().split('T')[0];
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);

  const scheduledToday = scheduledPosts.filter((p) => p.publishDate === todayStr && p.status === 'scheduled').length;

  const scheduledThisWeek = scheduledPosts.filter((p) => {
    const d = new Date(p.publishDate);
    return d >= startOfWeek && d <= endOfWeek && p.status === 'scheduled';
  }).length;

  const scheduledThisMonth = scheduledPosts.filter((p) => {
    const d = new Date(p.publishDate);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).length;

  const totalPublished = scheduledPosts.filter((p) => p.status === 'published').length;
  const totalFailed = scheduledPosts.filter((p) => p.status === 'failed').length;

  // Filtered List
  const filteredPosts = scheduledPosts.filter((post) => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' ? true : post.status === statusFilter;
    const matchesVis = visibilityFilter === 'all' ? true : post.visibility === visibilityFilter;
    return matchesSearch && matchesStatus && matchesVis;
  });

  // Calendar Days Helper (Month View)
  const getDaysInMonth = (year: number, month: number) => {
    const date = new Date(year, month, 1);
    const days: { date: Date; dateStr: string; isCurrentMonth: boolean }[] = [];

    // Prev month padding
    const firstDayIndex = date.getDay();
    for (let i = firstDayIndex; i > 0; i--) {
      const prevDate = new Date(year, month, 1 - i);
      days.push({
        date: prevDate,
        dateStr: prevDate.toISOString().split('T')[0],
        isCurrentMonth: false,
      });
    }

    // Days in current month
    while (date.getMonth() === month) {
      const currentD = new Date(date);
      days.push({
        date: currentD,
        dateStr: currentD.toISOString().split('T')[0],
        isCurrentMonth: true,
      });
      date.setDate(date.getDate() + 1);
    }

    // Next month padding to fill 35 or 42 cells
    const remaining = (7 - (days.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const nextDate = new Date(year, month + 1, i);
      days.push({
        date: nextDate,
        dateStr: nextDate.toISOString().split('T')[0],
        isCurrentMonth: false,
      });
    }

    return days;
  };

  const currentYear = currentDate.getFullYear();
  const currentMonth = currentDate.getMonth();
  const monthDays = getDaysInMonth(currentYear, currentMonth);

  const monthNamesEn = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  const monthNamesAr = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];

  const daysOfWeekEn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daysOfWeekAr = ['الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  return (
    <div className="space-y-6 py-4 animate-fade-in text-slate-100">
      {/* Top Banner & Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-purple-950/60 to-slate-900 border border-purple-500/30 p-6 rounded-3xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center gap-2 text-pink-400">
            <CalendarIcon className="w-5 h-5 text-pink-400" />
            <span className="text-xs font-bold uppercase tracking-wider">
              {isAr ? 'نظام جدولة النشر التلقائي' : 'Auto Publishing Engine'}
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              {isAr ? 'يوتيوب API متصل' : 'YouTube Data API Active'}
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight">
            {isAr ? 'جدول المحتوى والنشر التلقائي' : 'Content Calendar & Auto Publish'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            {isAr
              ? 'خطط وجدول فيديوهات قصص الأطفال مع النشر التلقائي المباشر على قناتك في يوتيوب.'
              : 'Schedule stories & videos with automatic timed YouTube publishing and status tracking.'}
          </p>
        </div>

        <div className="flex items-center gap-2 relative z-10">
          <button
            onClick={checkAndAutoPublish}
            disabled={isAutoChecking}
            className="px-3.5 py-2.5 rounded-2xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-2 transition-all active:scale-95"
            title={isAr ? 'فحص وفحص النشر الآن' : 'Run Publisher Sync'}
          >
            <RefreshCw className={`w-3.5 h-3.5 text-pink-400 ${isAutoChecking ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">{isAr ? 'تحديث الفحص' : 'Sync Schedule'}</span>
          </button>

          <button
            onClick={() => handleOpenScheduleModal()}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:from-purple-500 hover:to-amber-400 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-purple-950/50 transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>{isAr ? 'جدولة فيديو جديد' : 'Schedule Video'}</span>
          </button>
        </div>
      </div>

      {/* DASHBOARD METRICS WIDGETS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {/* Today */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold">{isAr ? 'مجدول اليوم' : 'Today'}</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white">{scheduledToday}</div>
          <p className="text-[10px] text-slate-500">{isAr ? 'فيديوهات اليوم' : 'videos scheduled'}</p>
        </div>

        {/* This Week */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold">{isAr ? 'هذا الأسبوع' : 'This Week'}</span>
            <CalendarIcon className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-purple-300">{scheduledThisWeek}</div>
          <p className="text-[10px] text-slate-500">{isAr ? 'في الأيام السبعة القادمة' : 'upcoming 7 days'}</p>
        </div>

        {/* This Month */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold">{isAr ? 'هذا الشهر' : 'This Month'}</span>
            <Layers className="w-4 h-4 text-pink-400" />
          </div>
          <div className="text-2xl font-black text-pink-300">{scheduledThisMonth}</div>
          <p className="text-[10px] text-slate-500">{isAr ? 'إجمالي محتوى الشهر' : 'total monthly posts'}</p>
        </div>

        {/* Total Published */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold">{isAr ? 'تم النشر' : 'Published'}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">{totalPublished}</div>
          <p className="text-[10px] text-emerald-500/80">{isAr ? 'على يوتيوب بنجاح' : 'live on YouTube'}</p>
        </div>

        {/* Failed */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold">{isAr ? 'تعذر النشر' : 'Failed'}</span>
            <AlertTriangle className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl font-black text-red-400">{totalFailed}</div>
          <p className="text-[10px] text-red-500/80">{isAr ? 'يحتاج مراجعة' : 'needs attention'}</p>
        </div>
      </div>

      {/* TOOLBAR: SEARCH, FILTERS & VIEW MODE SWITCH */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-3xl space-y-3 shadow-xl">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3">
          {/* Month / Date Navigation */}
          <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-start">
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800">
              <button
                onClick={() => setCurrentDate(new Date(currentYear, currentMonth - 1, 1))}
                className="p-1.5 hover:bg-slate-800 rounded-xl text-slate-300 transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setCurrentDate(new Date())}
                className="px-3 py-1 text-xs font-bold text-purple-300 hover:text-white"
              >
                {isAr ? 'اليوم' : 'Today'}
              </button>
              <button
                onClick={() => setCurrentDate(new Date(currentYear, currentMonth + 1, 1))}
                className="p-1.5 hover:bg-slate-800 rounded-xl text-slate-300 transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <h2 className="text-base sm:text-lg font-black text-white px-2">
              {isAr ? monthNamesAr[currentMonth] : monthNamesEn[currentMonth]} {currentYear}
            </h2>
          </div>

          {/* View Mode Switcher */}
          <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-2xl border border-slate-800 w-full md:w-auto justify-center">
            {(['month', 'week', 'list'] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all capitalize ${
                  viewMode === mode ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
                }`}
              >
                {mode === 'month' ? (isAr ? 'شهري' : 'Month') : mode === 'week' ? (isAr ? 'أسبوعي' : 'Week') : (isAr ? 'قائمة' : 'List')}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-slate-800/80">
          <div className="sm:col-span-6 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isAr ? 'ابحث عن فيديو مجدول...' : 'Filter scheduled stories...'}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-purple-500"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none focus:border-purple-500"
            >
              <option value="all">{isAr ? 'كل الحالات' : 'All Statuses'}</option>
              <option value="scheduled">{isAr ? 'مجدول' : 'Scheduled'}</option>
              <option value="published">{isAr ? 'تم النشر' : 'Published'}</option>
              <option value="failed">{isAr ? 'تعذر النشر' : 'Failed'}</option>
            </select>
          </div>

          <div className="sm:col-span-3">
            <select
              value={visibilityFilter}
              onChange={(e) => setVisibilityFilter(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none focus:border-purple-500"
            >
              <option value="all">{isAr ? 'كل الخصوصية' : 'All Visibility'}</option>
              <option value="public">{isAr ? 'عام (Public)' : 'Public'}</option>
              <option value="unlisted">{isAr ? 'غير مدرج (Unlisted)' : 'Unlisted'}</option>
              <option value="private">{isAr ? 'خاص (Private)' : 'Private'}</option>
            </select>
          </div>
        </div>
      </div>

      {/* MONTHLY CALENDAR GRID VIEW */}
      {viewMode === 'month' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          {/* Days of week header */}
          <div className="grid grid-cols-7 bg-slate-950 border-b border-slate-800 text-center py-2.5 text-xs font-bold text-slate-400">
            {(isAr ? daysOfWeekAr : daysOfWeekEn).map((d) => (
              <div key={d}>{d}</div>
            ))}
          </div>

          {/* Days Cells */}
          <div className="grid grid-cols-7 auto-rows-fr bg-slate-950/40 divide-x divide-y divide-slate-800/60">
            {monthDays.map((dayObj, index) => {
              const dayPosts = filteredPosts.filter((p) => p.publishDate === dayObj.dateStr);
              const isToday = dayObj.dateStr === todayStr;

              return (
                <div
                  key={index}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDropOnDate(e, dayObj.dateStr)}
                  className={`min-h-[110px] sm:min-h-[130px] p-1.5 sm:p-2 space-y-1.5 transition-colors relative ${
                    dayObj.isCurrentMonth ? 'bg-slate-900/60' : 'bg-slate-950/40 text-slate-600'
                  } ${isToday ? 'ring-2 ring-purple-500/80 bg-purple-950/20' : 'hover:bg-slate-800/40'}`}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center ${
                        isToday ? 'bg-purple-600 text-white font-extrabold' : dayObj.isCurrentMonth ? 'text-slate-300' : 'text-slate-600'
                      }`}
                    >
                      {dayObj.date.getDate()}
                    </span>

                    <button
                      onClick={() => handleOpenScheduleModal(undefined, dayObj.dateStr)}
                      className="opacity-0 group-hover:opacity-100 hover:opacity-100 p-0.5 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                      title={isAr ? 'جدولة لهذا اليوم' : 'Add schedule'}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Scheduled Items in Cell */}
                  <div className="space-y-1 max-h-[100px] overflow-y-auto custom-scrollbar">
                    {dayPosts.map((post) => (
                      <div
                        key={post.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, post)}
                        onClick={() => handleOpenScheduleModal(post)}
                        className={`p-1.5 rounded-xl border text-[10px] font-semibold flex items-center gap-1.5 cursor-grab active:cursor-grabbing hover:scale-[1.02] transition-all shadow-sm ${
                          post.status === 'published'
                            ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-200'
                            : post.status === 'failed'
                            ? 'bg-red-950/40 border-red-500/30 text-red-200'
                            : post.status === 'publishing'
                            ? 'bg-purple-950/60 border-purple-500/50 text-purple-200 animate-pulse'
                            : 'bg-slate-950 border-slate-800 text-slate-200 hover:border-purple-500/50'
                        }`}
                      >
                        <img
                          src={post.thumbnailUrl}
                          alt=""
                          className="w-5 h-5 rounded-md object-cover bg-slate-900 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-bold leading-tight">{post.title}</p>
                          <div className="flex items-center justify-between text-[9px] text-slate-400 mt-0.5">
                            <span>{post.publishTime}</span>
                            <span className="uppercase text-[8px] px-1 rounded bg-slate-900 border border-slate-800">
                              {post.visibility.substring(0, 3)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WEEKLY CALENDAR VIEW */}
      {viewMode === 'week' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-4 shadow-2xl space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-7 gap-3">
            {monthDays.slice(0, 7).map((dayObj, i) => {
              const weekPosts = filteredPosts.filter((p) => p.publishDate === dayObj.dateStr);
              return (
                <div key={i} className="bg-slate-950 border border-slate-800/80 rounded-2xl p-3 space-y-3">
                  <div className="border-b border-slate-800 pb-2 flex items-center justify-between">
                    <span className="text-xs font-bold text-purple-300">
                      {daysOfWeekEn[i]} ({dayObj.date.getDate()})
                    </span>
                    <button
                      onClick={() => handleOpenScheduleModal(undefined, dayObj.dateStr)}
                      className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-bold"
                    >
                      +
                    </button>
                  </div>

                  <div className="space-y-2">
                    {weekPosts.length === 0 ? (
                      <p className="text-[10px] text-slate-600 text-center py-4">{isAr ? 'لا يوجد نشر' : 'No posts'}</p>
                    ) : (
                      weekPosts.map((post) => (
                        <div
                          key={post.id}
                          onClick={() => handleOpenScheduleModal(post)}
                          className="bg-slate-900 border border-slate-800 hover:border-purple-500 rounded-xl p-2 space-y-1.5 cursor-pointer transition-all"
                        >
                          <img src={post.thumbnailUrl} alt="" className="w-full h-16 rounded-lg object-cover" />
                          <h4 className="text-xs font-bold text-white line-clamp-1">{post.title}</h4>
                          <div className="flex items-center justify-between text-[10px] text-slate-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-400" />
                              {post.publishTime}
                            </span>
                            <span className="uppercase text-[9px] font-bold text-purple-300">{post.status}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* LIST VIEW TABLE */}
      {viewMode === 'list' && (
        <div className="bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-200">
              <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 text-[11px] uppercase">
                <tr>
                  <th className="p-3.5">{isAr ? 'الفيديو / القصة' : 'Story Video'}</th>
                  <th className="p-3.5">{isAr ? 'التاريخ والوقت' : 'Publish Date & Time'}</th>
                  <th className="p-3.5">{isAr ? 'النطاق / الخصوصية' : 'Visibility'}</th>
                  <th className="p-3.5">{isAr ? 'الحالة' : 'Status'}</th>
                  <th className="p-3.5 text-right">{isAr ? 'الإجراءات' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-slate-900/50">
                {filteredPosts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="text-center py-12 text-slate-500">
                      {isAr ? 'لا توجد منشورات مجدولة مضافة' : 'No scheduled posts found'}
                    </td>
                  </tr>
                ) : (
                  filteredPosts.map((post) => (
                    <tr key={post.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-3.5 flex items-center gap-3 min-w-[200px]">
                        <img
                          src={post.thumbnailUrl}
                          alt=""
                          className="w-10 h-10 rounded-xl object-cover bg-slate-950 border border-slate-800 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-white truncate max-w-xs">{post.title}</p>
                          <span className="text-[10px] text-slate-400">
                            {post.isMadeForKids ? (isAr ? 'مخصص للأطفال 🧒' : 'Made for Kids 🧒') : 'General'}
                          </span>
                        </div>
                      </td>

                      <td className="p-3.5 font-semibold text-slate-300 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <CalendarIcon className="w-3.5 h-3.5 text-purple-400" />
                          <span>{post.publishDate}</span>
                        </div>
                        <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-0.5">
                          <Clock className="w-3 h-3 text-amber-400" />
                          <span>{post.publishTime} ({post.timezone})</span>
                        </div>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-bold text-slate-300 uppercase flex items-center gap-1.5 w-max">
                          {post.visibility === 'public' && <Globe className="w-3 h-3 text-emerald-400" />}
                          {post.visibility === 'unlisted' && <EyeOff className="w-3 h-3 text-amber-400" />}
                          {post.visibility === 'private' && <Lock className="w-3 h-3 text-slate-400" />}
                          {post.visibility}
                        </span>
                      </td>

                      <td className="p-3.5 whitespace-nowrap">
                        {post.status === 'published' && (
                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-bold flex items-center gap-1 w-max">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            {isAr ? 'منشور على يوتيوب' : 'Published'}
                          </span>
                        )}
                        {post.status === 'scheduled' && (
                          <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[11px] font-bold flex items-center gap-1 w-max">
                            <Clock className="w-3.5 h-3.5 text-amber-400" />
                            {isAr ? 'مجدول للنشر' : 'Scheduled'}
                          </span>
                        )}
                        {post.status === 'publishing' && (
                          <span className="px-2.5 py-1 rounded-full bg-purple-500/20 border border-purple-500/40 text-purple-300 text-[11px] font-bold flex items-center gap-1 w-max animate-pulse">
                            <RefreshCw className="w-3.5 h-3.5 text-purple-400 animate-spin" />
                            {isAr ? 'جاري الرفع...' : 'Publishing...'}
                          </span>
                        )}
                        {post.status === 'failed' && (
                          <span className="px-2.5 py-1 rounded-full bg-red-500/15 border border-red-500/30 text-red-400 text-[11px] font-bold flex items-center gap-1 w-max">
                            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                            {isAr ? 'تعذر النشر' : 'Failed'}
                          </span>
                        )}
                      </td>

                      <td className="p-3.5 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {post.status === 'published' && post.videoUrl && (
                            <a
                              href={post.videoUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-red-400 hover:text-red-300 transition-all"
                              title="Watch on YouTube"
                            >
                              <Youtube className="w-4 h-4" />
                            </a>
                          )}

                          {post.status !== 'published' && (
                            <button
                              onClick={() => handlePublishNow(post)}
                              className="px-2.5 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-bold text-[11px] flex items-center gap-1 shadow-sm"
                            >
                              <Play className="w-3 h-3 fill-white" />
                              <span>{isAr ? 'انشر الآن' : 'Publish Now'}</span>
                            </button>
                          )}

                          <button
                            onClick={() => handleOpenScheduleModal(post)}
                            className="p-1.5 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all"
                            title="Edit"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          <button
                            onClick={() => handleDeletePost(post.id)}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all border border-red-500/20"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SCHEDULE EDITOR MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-lg bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <CalendarIcon className="w-4 h-4 text-pink-400" />
                <span>
                  {editingPost
                    ? (isAr ? 'تعديل جدول النشر' : 'Edit Publish Schedule')
                    : (isAr ? 'جدولة فيديو جديد للرفع' : 'Schedule Video Upload')}
                </span>
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Select Story */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">
                  {isAr ? 'اختر القصة / الفيديو للمشروع:' : 'Select Story Project:'}
                </label>
                <select
                  value={formStoryId}
                  onChange={(e) => handleSelectStory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-purple-500"
                >
                  <option value="">{isAr ? '-- اختر قصة من مشاريعك --' : '-- Choose a project --'}</option>
                  {stories.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.storyTitle} ({s.language.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              {/* Story Title */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">{isAr ? 'عنوان الفيديو:' : 'Video Title:'}</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder={isAr ? 'عنوان الفيديو لليوتيوب...' : 'YouTube Video Title...'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs text-white outline-none focus:border-purple-500"
                />
              </div>

              {/* Date & Time Row */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">{isAr ? 'تاريخ النشر:' : 'Publish Date:'}</label>
                  <input
                    type="date"
                    value={formPublishDate}
                    onChange={(e) => setFormPublishDate(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">{isAr ? 'وقت النشر:' : 'Publish Time:'}</label>
                  <input
                    type="time"
                    value={formPublishTime}
                    onChange={(e) => setFormPublishTime(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Timezone */}
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">{isAr ? 'المنطقة الزمنية:' : 'Timezone:'}</label>
                <select
                  value={formTimezone}
                  onChange={(e) => setFormTimezone(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-purple-500"
                >
                  {TIMEZONES.map((tz) => (
                    <option key={tz.id} value={tz.id}>
                      {tz.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Visibility & Made For Kids */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">{isAr ? 'مستوى الخصوصية:' : 'YouTube Visibility:'}</label>
                  <select
                    value={formVisibility}
                    onChange={(e) => setFormVisibility(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-purple-500"
                  >
                    <option value="public">{isAr ? 'عام (Public)' : 'Public'}</option>
                    <option value="unlisted">{isAr ? 'غير مدرج (Unlisted)' : 'Unlisted'}</option>
                    <option value="private">{isAr ? 'خاص (Private)' : 'Private'}</option>
                  </select>
                </div>

                <div className="flex flex-col justify-end">
                  <label className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex items-center justify-between cursor-pointer">
                    <span className="text-[11px] font-bold text-slate-300">{isAr ? 'مخصص للأطفال 🧒' : 'Made for Kids 🧒'}</span>
                    <input
                      type="checkbox"
                      checked={formIsMadeForKids}
                      onChange={(e) => setFormIsMadeForKids(e.target.checked)}
                      className="w-4 h-4 accent-purple-500 rounded"
                    />
                  </label>
                </div>
              </div>

              {/* Auto Publish Toggle */}
              <div className="p-3 bg-purple-950/30 border border-purple-500/30 rounded-2xl flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-xs font-extrabold text-purple-200 block">
                    {isAr ? 'تفعيل النشر التلقائي الذكي' : 'Enable Auto-Publisher'}
                  </span>
                  <span className="text-[10px] text-slate-400 block">
                    {isAr
                      ? 'سيتم النشر تلقائياً على يوتيوب فور حلول التاريخ المحدد'
                      : 'Automatically uploads to YouTube when date & time arrives'}
                  </span>
                </div>

                <input
                  type="checkbox"
                  checked={formAutoPublish}
                  onChange={(e) => setFormAutoPublish(e.target.checked)}
                  className="w-5 h-5 accent-pink-500 rounded cursor-pointer"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-between pt-3 border-t border-slate-800">
              {editingPost ? (
                <button
                  onClick={() => handleDeletePost(editingPost.id)}
                  className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold border border-red-500/20"
                >
                  {isAr ? 'حذف الجدولة' : 'Delete'}
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
                >
                  {isAr ? 'إلغاء' : 'Cancel'}
                </button>
                <button
                  onClick={handleSaveSchedule}
                  className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold shadow-lg shadow-purple-950"
                >
                  {isAr ? 'حفظ الجدولة' : 'Save Schedule'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
