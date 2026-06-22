import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Calendar,
  Layers,
  Share2,
  Image,
  FileText,
  BarChart3,
  Settings,
  UserPlus,
  LogOut,
  Sun,
  Moon,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  RefreshCw,
  Plus,
  X,
  UploadCloud,
  ChevronRight,
  ChevronLeft,
  CalendarDays,
  ExternalLink,
  Trash2,
  Play,
  Eye,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Check,
  Clock,
  Menu,
  Activity,
  Zap,
  Info,
  Sliders,
  DollarSign,
  Globe
} from 'lucide-react';

import {
  INITIAL_SOCIAL_ACCOUNTS,
  INITIAL_GALLERY_ITEMS,
  INITIAL_POSTS,
  INITIAL_JOBS,
  INITIAL_ACTIVITY_LOGS,
  PLANS,
  SYSTEM_HEALTH,
  AI_TEMPLATES,
  INITIAL_WORKSPACE_SETTINGS,
  ADMIN_PLANS,
  INITIAL_AI_APIS,
  INITIAL_FRAUD_LOGS,
  INITIAL_PLATFORM_APIS
} from './mockData';

import type {
  Post,
  SocialAccount,
  QueueJob,
  ActivityLog,
  GalleryItem,
  WorkspaceSettings,
  AdminPlanConfig,
  AiApiConfig,
  FraudLog,
  PlatformApiConfig
} from './mockData';

function App() {
  // --- STATE SYSTEM ---
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [currentScreen, setCurrentScreen] = useState<string>('login');
  const [currentUser, setCurrentUser] = useState<{ email: string; name: string; avatar: string; plan: string } | null>(null);
  
  // App Data (Loaded from Mock Data, can be manipulated in prototype)
  const [posts, setPosts] = useState<Post[]>(INITIAL_POSTS);
  const [jobs, setJobs] = useState<QueueJob[]>(INITIAL_JOBS);
  const [socialAccounts, setSocialAccounts] = useState<SocialAccount[]>(INITIAL_SOCIAL_ACCOUNTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(INITIAL_GALLERY_ITEMS);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(INITIAL_ACTIVITY_LOGS);
  const [currentPlan, setCurrentPlan] = useState<string>('plan_free');
  
  // Simulation and Demo States
  const [simulatedState, setSimulatedState] = useState<'normal' | 'loading' | 'empty' | 'error'>('normal');
  const [toasts, setToasts] = useState<{ id: string; type: 'success' | 'error' | 'warning' | 'info'; title: string; message: string }[]>([]);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<string>('all'); // Posts list tab filter
  const [activeSettingsTab, setActiveSettingsTab] = useState<string>('profile');
  
  // Selection and Detail Modals
  const [selectedMediaId, setSelectedMediaId] = useState<string | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [connectModalOpen, setConnectModalOpen] = useState<boolean>(false);
  const [connectingPlatform, setConnectingPlatform] = useState<'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x' | null>(null);
  const [oauthStep, setOauthStep] = useState<number>(0); // 0 = closed, 1 = consent, 2 = success
  const [upgradeModalOpen, setUpgradeModalOpen] = useState<boolean>(false);
  const [checkoutStep, setCheckoutStep] = useState<number>(1); // 1 = details, 2 = processing, 3 = success
  const [selectedCheckoutPlan, setSelectedCheckoutPlan] = useState<string>('plan_creator');

  // Wizard Flow States (Step 1-6)
  const [wizardStep, setWizardStep] = useState<number>(1);
  const [wizardPlatforms, setWizardPlatforms] = useState<('facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x')[]>(['instagram', 'tiktok']);
  const [wizardMedia, setWizardMedia] = useState<GalleryItem | null>(null);
  const [wizardCaption, setWizardCaption] = useState<string>('');
  const [wizardFirstComment, setWizardFirstComment] = useState<string>('');
  const [wizardCommentEnabled, setWizardCommentEnabled] = useState<boolean>(false);
  const [wizardScheduledType, setWizardScheduledType] = useState<'now' | 'queue' | 'future'>('future');
  const [wizardScheduledTime, setWizardScheduledTime] = useState<string>('2026-06-20 10:00');
  const [aiPromptInput, setAiPromptInput] = useState<string>('Create a short teaser about a summer sale launch');
  const [aiSelectedTone, setAiSelectedTone] = useState<string>('t1');
  const [isGeneratingCaption, setIsGeneratingCaption] = useState<boolean>(false);
  const [previewPlatform, setPreviewPlatform] = useState<'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x'>('instagram');

  // Post Detail Simulation State
  const [retryingDestinations, setRetryingDestinations] = useState<Record<string, boolean>>({});

  // --- NEW WORKSPACE & SUPERADMIN PORTAL STATES ---
  const [workspaceSettings, setWorkspaceSettings] = useState<WorkspaceSettings>(INITIAL_WORKSPACE_SETTINGS);
  const [hasPaidAtLeastOnce, setHasPaidAtLeastOnce] = useState<boolean>(false);
  
  // Admin Portal state variables
  const [adminPlans, setAdminPlans] = useState<AdminPlanConfig[]>(ADMIN_PLANS);
  const [aiApis, setAiApis] = useState<AiApiConfig[]>(INITIAL_AI_APIS);
  const [fraudLogs, setFraudLogs] = useState<FraudLog[]>(INITIAL_FRAUD_LOGS);
  const [platformApis, setPlatformApis] = useState<PlatformApiConfig[]>(INITIAL_PLATFORM_APIS);
  const [adminActiveTab, setAdminActiveTab] = useState<string>('plans'); // plans, payments, ai-api, platform-api, onboarding, fraud
  
  // Connect account limit alert trigger
  const [accountLimitReachedPlatform, setAccountLimitReachedPlatform] = useState<string | null>(null);
  
  // First comment wizard step 4 states
  const [firstCommentCount, setFirstCommentCount] = useState<number>(3);
  const [isGeneratingComments, setIsGeneratingComments] = useState<boolean>(false);
  const [commentSuggestions, setCommentSuggestions] = useState<string[]>([]);
  const [selectedSuggestions, setSelectedSuggestions] = useState<string[]>([]);
  const [firstCommentDelay, setFirstCommentDelay] = useState<number>(5); // in minutes
  
  // Timezone scheduling states
  const [wizardScheduledTimezone, setWizardScheduledTimezone] = useState<string>('Asia/Jakarta');

  // Mobile sidebar state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState<boolean>(false);

  // Sync dark theme class on document body
  useEffect(() => {
    const body = document.body;
    if (theme === 'dark') {
      body.classList.add('dark');
      body.style.backgroundColor = '#0b0f19'; // dark slate
    } else {
      body.classList.remove('dark');
      body.style.backgroundColor = '#f8fafc'; // light slate
    }
  }, [theme]);

  // Toast Dispatcher Helper
  const addToast = (title: string, message: string, type: 'success' | 'error' | 'warning' | 'info' = 'success') => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, title, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  // Switch Theme Toggle
  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light');
    addToast('Theme Switched', `Switched to ${theme === 'light' ? 'Dark' : 'Light'} Mode`, 'info');
  };

  // --- ACTIONS & FLOW SIMULATIONS ---

  // FLOW 1: Auth + Post Creation Flow
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentUser({
      email: 'creator@contentpilot.ai',
      name: 'Nono Cahyono',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      plan: currentPlan === 'plan_free' ? 'Free Starter' : PLANS.find(p => p.id === currentPlan)?.name || 'Pro Partner'
    });
    addToast('Welcome Back!', 'Login successful. Session authorized.', 'success');
    setCurrentScreen('dashboard');
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    addToast('Account Created', 'Verification email sent. Please check your inbox.', 'success');
    setCurrentScreen('login');
  };

  const handleStartCreatePost = () => {
    setWizardStep(1);
    setWizardPlatforms(['instagram', 'tiktok']);
    setWizardMedia(gallery[0]); // default preset
    setWizardCaption('');
    setWizardFirstComment('');
    setWizardCommentEnabled(false);
    setWizardScheduledType('future');
    setWizardScheduledTime('2026-06-20 14:00');
    setCurrentScreen('wizard-step1');
  };

  const handleGenerateAICaption = () => {
    setIsGeneratingCaption(true);
    setTimeout(() => {
      let promptText = '';
      const template = AI_TEMPLATES.find(t => t.id === aiSelectedTone);
      const tone = template ? template.tone : 'Excited';
      
      if (aiPromptInput) {
        promptText = `✨ AI-Generated Caption [Tone: ${tone}] ✨\n\n${aiPromptInput} is here! 🚀 Custom details designed for you. Check out the latest updates and let us know what you think.\n\n👇 Drop your thoughts below!\n\n#launch #productivity #creative #marketing #digital`;
      } else {
        promptText = `🔥 Introducing our newest reveal! Made with premium styling and design. Elevate your daily routine today. Click link in bio to learn more!\n\n#lifestyle #design #newrelease`;
      }

      setWizardCaption(promptText);
      setIsGeneratingCaption(false);
      addToast('Caption Generated', 'AI successfully generated a caption matching your prompt.', 'success');
    }, 1500);
  };

  const handleFinishWizard = () => {
    // Add post to state
    const newPostId = `post_${posts.length + 1}`;
    const newPost: Post = {
      id: newPostId,
      title: wizardCaption.split('\n')[0].substring(0, 40) || 'New Scheduled Post',
      caption: wizardCaption || 'Placeholder caption text from wizard.',
      firstComment: wizardCommentEnabled ? wizardFirstComment : undefined,
      mediaUrl: wizardMedia ? wizardMedia.url : gallery[0].url,
      mediaType: wizardMedia ? wizardMedia.type : 'image',
      mediaName: wizardMedia ? wizardMedia.name : 'media_upload.jpg',
      mediaSize: wizardMedia ? wizardMedia.size : '1.5 MB',
      platforms: wizardPlatforms,
      status: wizardScheduledType === 'now' ? 'queued' : 'scheduled',
      scheduledTime: wizardScheduledTime,
      createdBy: currentUser?.name || 'Nono Cahyono',
      createdAt: new Date().toISOString().split('T')[0] + ' ' + new Date().toTimeString().split(' ')[0],
      destinations: wizardPlatforms.map(p => ({
        platform: p,
        status: wizardScheduledType === 'now' ? 'queued' : 'scheduled'
      }))
    };

    setPosts([newPost, ...posts]);

    // Seed background queue jobs if scheduled now
    if (wizardScheduledType === 'now') {
      const newJobs: QueueJob[] = wizardPlatforms.map((platform) => ({
        id: `job_${Math.floor(Math.random() * 9000) + 1000}`,
        postId: newPostId,
        postTitle: newPost.title,
        platform,
        status: 'queued',
        attempt: 0,
        maxAttempts: 3,
        createdAt: newPost.createdAt,
        updatedAt: newPost.createdAt
      }));
      setJobs(prev => [...newJobs, ...prev]);

      // Add to logs
      const log: ActivityLog = {
        id: `log_${Math.random().toString(36).substring(2, 9)}`,
        timestamp: newPost.createdAt,
        user: currentUser?.name || 'Nono Cahyono',
        action: 'Post Dispatched',
        details: `Post "${newPost.title}" placed in system dispatcher queue for ${wizardPlatforms.join(', ')}.`,
        status: 'info'
      };
      setActivityLogs(prev => [log, ...prev]);
    }

    setCurrentScreen('wizard-success');
    addToast('Post Scheduled', 'Post added to calendar and queue.', 'success');
  };

  // FLOW 2: Retry Failed Destination in Post Detail
  const handleRetryDestination = (postId: string, platform: 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x') => {
    const key = `${postId}_${platform}`;
    setRetryingDestinations(prev => ({ ...prev, [key]: true }));

    // Simulate Job retrying for 2 seconds
    setTimeout(() => {
      setPosts(prevPosts => 
        prevPosts.map(p => {
          if (p.id === postId) {
            const updatedDests = p.destinations.map(d => {
              if (d.platform === platform) {
                return { ...d, status: 'success' as const, error: undefined };
              }
              return d;
            });
            // recalculate post status
            const allSuccess = updatedDests.every(d => d.status === 'success');
            const newStatus = allSuccess ? 'completed' as const : 'partially_completed' as const;
            
            return {
              ...p,
              status: newStatus,
              destinations: updatedDests
            };
          }
          return p;
        })
      );

      // Add log
      const log: ActivityLog = {
        id: `log_${Math.random().toString(36).substring(2, 9)}`,
        timestamp: 'Just now',
        user: 'System Worker',
        action: 'Publish Success',
        details: `Retry successful for Post #${postId.split('_')[1]} on platform: ${platform}`,
        status: 'success'
      };
      setActivityLogs(prev => [log, ...prev]);

      setRetryingDestinations(prev => ({ ...prev, [key]: false }));
      addToast('Retry Success', `Post successfully published to ${platform}!`, 'success');
    }, 2000);
  };

  // Connect platform slot limits config helper
  const getPlatformLimit = (platform: string) => {
    if (currentPlan === 'plan_free') return 1;
    if (currentPlan === 'plan_creator') return 5;
    if (currentPlan === 'plan_pro') return 15;
    return 50; // agency
  };

  const getPlatformConnectedCount = (platform: string) => {
    return socialAccounts.filter(a => a.platform === platform && a.status === 'connected').length;
  };

  // FLOW 3: Connect Account OAuth Flow
  const handleStartConnectAccount = (platform: 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x') => {
    const connectedCount = socialAccounts.filter(a => a.status === 'connected').length;
    const planLimit = adminPlans.find(p => p.id === currentPlan)?.quotaAccounts || 2;
    const platformLimit = getPlatformLimit(platform);
    const platformCount = getPlatformConnectedCount(platform);

    if (platformCount >= platformLimit || connectedCount >= planLimit) {
      setAccountLimitReachedPlatform(platform);
      addToast('Slot Quota Reached', `Your subscription plan limits prevent adding more ${platform.toUpperCase()} profiles.`, 'warning');
      return;
    }

    setConnectingPlatform(platform);
    setOauthStep(1); // open consent popup layout
    setConnectModalOpen(true);
  };

  const handleOAuthConsent = () => {
    setOauthStep(2); // processing redirect screen
    setTimeout(() => {
      // Connect in state
      setSocialAccounts(prevAccounts => 
        prevAccounts.map(acc => {
          if (acc.platform === connectingPlatform) {
            return {
              ...acc,
              status: 'connected' as const,
              username: acc.username === 'Disconnected' ? `@shopwise_${connectingPlatform}` : acc.username,
              lastSynced: 'Just now'
            };
          }
          return acc;
        })
      );

      // Add activity log
      const log: ActivityLog = {
        id: `log_${Math.random().toString(36).substring(2, 9)}`,
        timestamp: 'Just now',
        user: currentUser?.name || 'Nono Cahyono',
        action: 'OAuth Success',
        details: `Connected ${connectingPlatform?.toUpperCase()} account authorization successfully.`,
        status: 'success'
      };
      setActivityLogs(prev => [log, ...prev]);

      setConnectModalOpen(false);
      setOauthStep(0);
      addToast('Account Connected', `${connectingPlatform ? connectingPlatform.toUpperCase() : 'Social'} account has been linked successfully!`, 'success');
    }, 1500);
  };

  // FLOW 4: Retry Failed Queue Job
  const handleRetryJob = (jobId: string) => {
    setJobs(prevJobs => 
      prevJobs.map(j => {
        if (j.id === jobId) {
          return { ...j, status: 'retrying' as const, attempt: j.attempt + 1 };
        }
        return j;
      })
    );

    addToast('Retrying Job', `Job #${jobId.split('_')[1] || jobId} has been re-dispatched to workers.`, 'info');

    // Simulate completion
    setTimeout(() => {
      setJobs(prevJobs => 
        prevJobs.map(j => {
          if (j.id === jobId) {
            return { ...j, status: 'success' as const, error: undefined };
          }
          return j;
        })
      );

      // find the job and update corresponding post destination to success
      const job = jobs.find(j => j.id === jobId);
      if (job) {
        setPosts(prevPosts => 
          prevPosts.map(p => {
            if (p.id === job.postId) {
              const updatedDests = p.destinations.map(d => {
                if (d.platform === job.platform) {
                  return { ...d, status: 'success' as const, error: undefined };
                }
                return d;
              });
              const allSuccess = updatedDests.every(d => d.status === 'success');
              const newStatus = allSuccess ? 'completed' as const : 'partially_completed' as const;
              
              return {
                ...p,
                status: newStatus,
                destinations: updatedDests
              };
            }
            return p;
          })
        );
      }

      // Add log
      const log: ActivityLog = {
        id: `log_${Math.random().toString(36).substring(2, 9)}`,
        timestamp: 'Just now',
        user: 'Queue Dispatcher',
        action: 'Job Completed',
        details: `Queue Job #${jobId} completed successfully on platform ${job?.platform || 'social'}.`,
        status: 'success'
      };
      setActivityLogs(prev => [log, ...prev]);

      addToast('Job Completed', `Job #${jobId} finished posting!`, 'success');
    }, 2500);
  };

  // Gallery Upload Simulation
  const handleMockGalleryUpload = () => {
    addToast('Uploading Media', 'Extracting metadata & generating thumbnails...', 'info');
    setTimeout(() => {
      const newMedia: GalleryItem = {
        id: `gal_${gallery.length + 1}`,
        name: `new_creator_media_${gallery.length + 1}.jpg`,
        url: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?w=600&auto=format&fit=crop&q=80',
        type: 'image',
        size: '1.2 MB',
        resolution: '1920x1080',
        createdAt: 'Just now'
      };
      setGallery([newMedia, ...gallery]);
      addToast('Upload Complete', 'Media added to your ContentPilot library.', 'success');
    }, 1500);
  };

  // Checkout Upgrade Flow
  const handleUpgradePlan = (planId: string) => {
    setSelectedCheckoutPlan(planId);
    setCheckoutStep(1);
    setUpgradeModalOpen(true);
  };

  const handleProcessUpgrade = () => {
    setCheckoutStep(2); // processing
    setTimeout(() => {
      setCheckoutStep(3); // success
      setCurrentPlan(selectedCheckoutPlan);
      setHasPaidAtLeastOnce(true);
      setWorkspaceSettings(prev => ({ ...prev, isCountryLocked: true }));
      if (currentUser) {
        setCurrentUser({
          ...currentUser,
          plan: ADMIN_PLANS.find(p => p.id === selectedCheckoutPlan)?.name || 'Pro Partner'
        });
      }
      const paymentProvider = workspaceSettings.country === 'Indonesia' ? 'Midtrans / Xendit' : 'Paddle / Lemon Squeezy';
      const formattedPrice = getPlanPrice(selectedCheckoutPlan);
      addToast('Plan Upgraded', `Thank you! You are now subscribed to the ${ADMIN_PLANS.find(p => p.id === selectedCheckoutPlan)?.name} plan. Billing region is set to ${workspaceSettings.country} via ${paymentProvider}.`, 'success');

      // Add audit log for payment compliance
      const log: ActivityLog = {
        id: `log_pay_${Math.random().toString(36).substring(2, 9)}`,
        timestamp: 'Just now',
        user: currentUser?.name || 'Nono Cahyono',
        action: 'PAYMENT SUCCESS',
        details: `Subscribed to ${selectedCheckoutPlan} (${formattedPrice}) via ${paymentProvider}. Workspace country ${workspaceSettings.country} is now locked.`,
        status: 'success'
      };
      setActivityLogs(prev => [log, ...prev]);
    }, 2000);
  };

  // --- RENDERING VIEWS ---

  // Helper to fetch status badge colors
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
      case 'success':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300 inline-flex items-center gap-1"><Check className="w-3 h-3" /> Completed</span>;
      case 'failed':
      case 'error':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 inline-flex items-center gap-1"><AlertCircle className="w-3 h-3" /> Failed</span>;
      case 'queued':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 inline-flex items-center gap-1"><Clock className="w-3 h-3" /> Queued</span>;
      case 'processing':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300 inline-flex items-center gap-1"><RefreshCw className="w-3 h-3 animate-spin" /> Processing</span>;
      case 'retrying':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 inline-flex items-center gap-1"><RefreshCw className="w-3 h-3 animate-spin" /> Retrying</span>;
      case 'scheduled':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 inline-flex items-center gap-1"><CalendarDays className="w-3 h-3" /> Scheduled</span>;
      case 'partially_completed':
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 inline-flex items-center gap-1"><AlertTriangle className="w-3 h-3" /> Partial</span>;
      case 'draft':
      default:
        return <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300 inline-flex items-center gap-1">Draft</span>;
    }
  };

  // Helper for Platform Icons
  const getPlatformIcon = (platform: string, _size: number = 4) => {
    switch (platform) {
      case 'facebook':
        return <span className="inline-flex items-center justify-center p-1 rounded-md bg-blue-600 text-white font-bold text-xs w-6 h-6">f</span>;
      case 'instagram':
        return <span className="inline-flex items-center justify-center p-1 rounded-md bg-gradient-to-tr from-yellow-500 via-red-500 to-purple-600 text-white font-bold text-xs w-6 h-6">📸</span>;
      case 'tiktok':
        return <span className="inline-flex items-center justify-center p-1 rounded-md bg-black text-white font-bold text-[10px] w-6 h-6">🎵</span>;
      case 'youtube':
        return <span className="inline-flex items-center justify-center p-1 rounded-md bg-red-600 text-white font-bold text-xs w-6 h-6">▶️</span>;
      case 'x':
        return <span className="inline-flex items-center justify-center p-1 rounded-md bg-slate-900 text-white font-bold text-xs w-6 h-6 dark:bg-slate-800">𝕏</span>;
      default:
        return null;
    }
  };

  const getPlanPrice = (planId: string) => {
    const adminPlan = adminPlans.find(p => p.id === planId);
    if (!adminPlan) return '$0';
    if (workspaceSettings.country === 'Indonesia') {
      if (adminPlan.priceIDR === 0) return 'Rp 0';
      return `Rp ${adminPlan.priceIDR.toLocaleString('id-ID')}`;
    } else {
      if (adminPlan.priceUSD === 0) return '$0';
      return `$${adminPlan.priceUSD}`;
    }
  };

  // Global Simulator State Renderer wrapper
  const renderStateWrapper = (content: React.ReactNode) => {
    if (simulatedState === 'loading') {
      return (
        <div className="w-full py-16 px-4 flex flex-col items-center justify-center space-y-6">
          <div className="flex items-center space-x-3">
            <RefreshCw className="w-8 h-8 text-indigo-600 dark:text-indigo-400 animate-spin" />
            <span className="text-lg font-medium text-slate-600 dark:text-slate-300">Simulating Skeleton Loading...</span>
          </div>
          <div className="w-full max-w-4xl space-y-4">
            <div className="h-8 bg-slate-200 dark:bg-slate-800 rounded-lg w-1/3 animate-pulse" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
              <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
              <div className="h-32 bg-slate-200 dark:bg-slate-800 rounded-xl animate-pulse" />
            </div>
            <div className="h-64 bg-slate-200 dark:bg-slate-800 rounded-2xl animate-pulse" />
          </div>
        </div>
      );
    }
    if (simulatedState === 'empty') {
      return (
        <div className="w-full py-20 text-center flex flex-col items-center justify-center space-y-4 bg-white dark:bg-slate-900 rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 p-8 shadow-sm">
          <Layers className="w-16 h-16 text-slate-400 dark:text-slate-600 stroke-[1.2]" />
          <h3 className="text-xl font-semibold text-slate-800 dark:text-slate-200">No Content Found</h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-md">
            This dashboard layout is currently empty. Switch back to "Normal State" in the Interactive Simulator Panel to display seed prototype records.
          </p>
          <button 
            onClick={() => setSimulatedState('normal')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-medium shadow-sm transition"
          >
            Reset Simulator State
          </button>
        </div>
      );
    }
    if (simulatedState === 'error') {
      return (
        <div className="w-full py-16 text-center flex flex-col items-center justify-center space-y-4 bg-red-50 dark:bg-red-950/20 rounded-2xl border border-red-200 dark:border-red-900/50 p-8">
          <AlertTriangle className="w-16 h-16 text-red-500 animate-bounce" />
          <h3 className="text-xl font-semibold text-red-800 dark:text-red-200">Simulation Error Response</h3>
          <p className="text-red-600 dark:text-red-400 max-w-md text-sm">
            Simulated Error Code 500: Database failed to complete the current transaction. This allows developers to audit the screen crash interface.
          </p>
          <div className="flex gap-4">
            <button 
              onClick={() => setSimulatedState('normal')}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium shadow-sm transition"
            >
              Recover Normal State
            </button>
            <button 
              onClick={() => addToast('Retry Dispatched', 'Attempting database reconnect...', 'info')}
              className="px-4 py-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300 rounded-lg text-sm font-medium transition"
            >
              Trigger Network Retry
            </button>
          </div>
        </div>
      );
    }
    return content;
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Toast Notification Container */}
      <div className="fixed top-4 right-4 z-50 flex flex-col space-y-2 max-w-md w-full">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`p-4 rounded-xl border shadow-lg flex gap-3 transform translate-y-0 transition-all duration-300 ${
              t.type === 'success'
                ? 'bg-green-50 border-green-200 text-green-900 dark:bg-green-950/80 dark:border-green-900 dark:text-green-100'
                : t.type === 'error'
                ? 'bg-red-50 border-red-200 text-red-900 dark:bg-red-950/80 dark:border-red-900 dark:text-red-100'
                : t.type === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-900 dark:bg-amber-950/80 dark:border-amber-900 dark:text-amber-100'
                : 'bg-indigo-50 border-indigo-200 text-indigo-900 dark:bg-indigo-950/80 dark:border-indigo-900 dark:text-indigo-100'
            }`}
          >
            {t.type === 'success' && <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400 shrink-0" />}
            {t.type === 'error' && <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 shrink-0" />}
            {t.type === 'warning' && <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" />}
            {t.type === 'info' && <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" />}
            <div>
              <h4 className="font-semibold text-sm">{t.title}</h4>
              <p className="text-xs mt-1 opacity-90">{t.message}</p>
            </div>
            <button
              onClick={() => setToasts((prev) => prev.filter((toast) => toast.id !== t.id))}
              className="ml-auto hover:opacity-75"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {/* --- AUTH VIEWS --- */}
      {(currentScreen === 'login' || currentScreen === 'register') && (
        <div className="flex-1 flex flex-col md:flex-row bg-slate-900 text-white min-h-screen">
          {/* Decorative Panel */}
          <div className="md:w-1/2 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-950 p-12 flex flex-col justify-between relative overflow-hidden">
            {/* Grid Pattern overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]" />
            <div className="absolute top-1/4 -left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[100px]" />
            <div className="absolute bottom-1/4 -right-1/4 w-96 h-96 bg-indigo-500/25 rounded-full blur-[100px]" />

            <div className="relative z-10 flex items-center space-x-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/50">
                <Share2 className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight">ContentPilot</span>
            </div>

            <div className="relative z-10 space-y-6 max-w-lg my-auto">
              <span className="px-3 py-1 bg-indigo-500/10 text-indigo-300 rounded-full border border-indigo-500/30 text-xs font-semibold uppercase tracking-wider inline-block">
                Now in Public Beta
              </span>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight leading-tight">
                Automate your <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">Social Engine</span> with AI
              </h1>
              <p className="text-slate-300 text-lg leading-relaxed">
                Connect TikTok, Meta Graph, X, and YouTube. Write captions, automate first comment links, and watch your automated queue run without double postings.
              </p>

              {/* Quick Login Presets Helper */}
              <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl space-y-3">
                <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Fast UAT Demo Quick-Fill Presets</h4>
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={() => {
                      addToast('Preset Loaded', 'Demo credentials loaded. Click Sign In.', 'info');
                    }}
                    className="px-3 py-1.5 bg-indigo-950/80 border border-indigo-800 hover:bg-indigo-900/80 text-xs font-medium rounded-lg transition"
                  >
                    👤 Nono (TikTok Affiliate)
                  </button>
                  <button
                    onClick={() => {
                      setCurrentPlan('plan_pro');
                      addToast('Pro Preset Configured', 'Limits expanded to Pro Partner tier.', 'info');
                    }}
                    className="px-3 py-1.5 bg-purple-950/80 border border-purple-800 hover:bg-purple-900/80 text-xs font-medium rounded-lg transition"
                  >
                    ⚡ Upgrade Demo Plan to Pro
                  </button>
                </div>
              </div>
            </div>

            <div className="relative z-10 flex justify-between text-xs text-slate-500 border-t border-slate-800/80 pt-6">
              <span>© 2026 ContentPilot Inc.</span>
              <div className="flex gap-4">
                <a href="#" className="hover:underline">Privacy Policy</a>
                <a href="#" className="hover:underline">Support System</a>
              </div>
            </div>
          </div>

          {/* Form Panel */}
          <div className="md:w-1/2 bg-slate-950 p-8 md:p-24 flex items-center justify-center">
            <div className="w-full max-w-md space-y-8">
              {currentScreen === 'login' ? (
                <>
                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold tracking-tight">Welcome back</h2>
                    <p className="text-slate-400">Enter your credentials to manage your auto-posts</p>
                  </div>

                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-400 uppercase">Email Address</label>
                      <input
                        type="email"
                        required
                        defaultValue="creator@contentpilot.ai"
                        className="w-full px-4 py-3 bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-white outline-none transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-semibold text-slate-400 uppercase">Password</label>
                        <a href="#" className="text-xs text-indigo-400 hover:underline">Forgot password?</a>
                      </div>
                      <input
                        type="password"
                        required
                        defaultValue="••••••••"
                        className="w-full px-4 py-3 bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-white outline-none transition"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl font-semibold tracking-wide transition shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2"
                    >
                      <span>Sign In to ContentPilot</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  <div className="text-center">
                    <p className="text-sm text-slate-400">
                      New to our platform?{' '}
                      <button
                        onClick={() => setCurrentScreen('register')}
                        className="text-indigo-400 hover:underline font-semibold"
                      >
                        Create an Account
                      </button>
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-2">
                    <h2 className="text-3xl font-bold tracking-tight">Create your account</h2>
                    <p className="text-slate-400">Start auto-posting with custom first comment hooks</p>
                  </div>

                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-400 uppercase">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="Nono Cahyono"
                        className="w-full px-4 py-3 bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-white outline-none transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-400 uppercase">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="creator@contentpilot.ai"
                        className="w-full px-4 py-3 bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-white outline-none transition"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-400 uppercase">Password</label>
                      <input
                        type="password"
                        required
                        placeholder="Min. 8 characters"
                        className="w-full px-4 py-3 bg-slate-900 border border-slate-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 rounded-xl text-white outline-none transition"
                      />
                    </div>

                    <div className="flex items-center space-x-2 py-2">
                      <input type="checkbox" required id="agree" className="rounded border-slate-800 bg-slate-900 text-indigo-600 focus:ring-indigo-500" />
                      <label htmlFor="agree" className="text-xs text-slate-400">
                        I agree to the Terms of Service & Privacy Policy rules.
                      </label>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl font-semibold tracking-wide transition shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2"
                    >
                      <span>Register Account</span>
                      <UserPlus className="w-4 h-4" />
                    </button>
                  </form>

                  <div className="text-center">
                    <p className="text-sm text-slate-400">
                      Already have an account?{' '}
                      <button
                        onClick={() => setCurrentScreen('login')}
                        className="text-indigo-400 hover:underline font-semibold"
                      >
                        Sign In instead
                      </button>
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- DASHBOARD WRAPPER LAYOUT (SIDEBAR & HEADER) --- */}
      {currentScreen !== 'login' && currentScreen !== 'register' && (
        <div className="flex-1 flex flex-col md:flex-row relative">
          
          {/* Sidebar Left Navigation */}
          <aside className={`md:w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between z-30 transition-transform duration-200 absolute md:relative inset-y-0 left-0 ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
          }`}>
            <div className="flex flex-col flex-1 overflow-y-auto">
              
              {/* App Identity */}
              <div className="h-16 flex items-center justify-between px-6 border-b border-slate-100 dark:border-slate-800">
                <div className="flex items-center space-x-2">
                  <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center shadow-md shadow-indigo-600/30">
                    <Share2 className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="font-bold text-lg text-slate-900 dark:text-white tracking-tight">ContentPilot</span>
                </div>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="md:hidden p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Current User Quick Badge */}
              <div className="p-4 mx-3 my-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-100 dark:border-slate-800/80 flex items-center gap-3">
                <img
                  src={currentUser?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"}
                  alt="avatar"
                  className="w-10 h-10 rounded-full border-2 border-indigo-500/30 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">{currentUser?.name || 'Nono Cahyono'}</h4>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    <span className="text-[10px] text-indigo-600 dark:text-indigo-400 font-medium truncate uppercase tracking-wider">{currentUser?.plan || 'Free Starter'}</span>
                  </div>
                </div>
              </div>

              {/* Main Links */}
              <nav className="flex-1 px-3 space-y-1">
                {[
                  { id: 'dashboard', label: 'Dashboard Overview', icon: LayoutDashboard },
                  { id: 'calendar', label: 'Calendar Grid', icon: Calendar },
                  { id: 'queue', label: 'Queue Monitor', icon: Layers },
                  { id: 'social', label: 'Social Accounts', icon: Share2 },
                  { id: 'gallery', label: 'Gallery Library', icon: Image },
                  { id: 'posts', label: 'Post Scheduling', icon: FileText },
                  { id: 'usage', label: 'Usage Metrics', icon: BarChart3 },
                  { id: 'subscription', label: 'Subscription Plan', icon: DollarSign },
                  { id: 'activity-logs', label: 'Audit / Activity Logs', icon: Activity },
                  { id: 'settings', label: 'Settings Control', icon: Settings },
                ].map((item) => {
                  const Icon = item.icon;
                  const isActive = currentScreen === item.id || 
                                   (item.id === 'posts' && currentScreen.startsWith('post-')) ||
                                   (item.id === 'queue' && currentScreen.startsWith('job-')) ||
                                   (item.id === 'dashboard' && currentScreen.startsWith('wizard-'));
                  return (
                    <button
                      key={item.id}
                      onClick={() => {
                        setCurrentScreen(item.id);
                        setIsMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400'
                          : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-600 dark:text-indigo-400' : ''}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>

              {/* Superadmin Portal Access */}
              <div className="pt-2 px-3 border-t border-slate-100 dark:border-slate-850 mt-2">
                <span className="px-3 text-[9px] font-bold text-slate-400 block uppercase tracking-wider mb-1">System Controls</span>
                <button
                  onClick={() => {
                    setCurrentScreen('admin');
                    setIsMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center space-x-3 px-3 py-2 rounded-xl text-sm font-semibold transition-all ${
                    currentScreen === 'admin'
                      ? 'bg-purple-50 text-purple-650 dark:bg-purple-950/40 dark:text-purple-400 border border-purple-200/50 dark:border-purple-900/50'
                      : 'text-slate-600 dark:text-slate-450 hover:bg-slate-150 dark:hover:bg-slate-800/40'
                  }`}
                >
                  <ShieldCheck className={`w-4 h-4 ${currentScreen === 'admin' ? 'text-purple-650 dark:text-purple-400' : ''}`} />
                  <span className="flex-1 text-left">Superadmin Portal</span>
                  <span className="px-1.5 py-0.5 rounded text-[8px] bg-purple-650 text-white font-bold uppercase scale-90">Root</span>
                </button>
              </div>

              {/* Fast Action */}
              <div className="p-3">
                <button
                  onClick={handleStartCreatePost}
                  className="w-full py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl text-xs font-semibold shadow-md shadow-indigo-600/20 transition flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Create New Post</span>
                </button>
              </div>
            </div>

            {/* Logout Footer */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
              <button
                onClick={toggleTheme}
                className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                title="Toggle Light/Dark Theme"
              >
                {theme === 'dark' ? <Sun className="w-4.5 h-4.5 text-yellow-400" /> : <Moon className="w-4.5 h-4.5" />}
              </button>
              <button
                onClick={() => {
                  setCurrentUser(null);
                  setCurrentScreen('login');
                  addToast('Signed Out', 'You have successfully logged out.', 'info');
                }}
                className="flex items-center gap-1 text-xs text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 px-3 py-2 rounded-xl font-medium transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Log Out</span>
              </button>
            </div>
          </aside>

          {/* Main Area */}
          <main className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-slate-950 transition-colors duration-150 overflow-y-auto">
            
            {/* Top Bar Header */}
            <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 z-20 sticky top-0">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setIsMobileMenuOpen(true)}
                  className="md:hidden p-2 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg"
                >
                  <Menu className="w-5 h-5" />
                </button>
                <div className="hidden sm:flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Pilot Console</span>
                  <span>/</span>
                  <span className="capitalize">{currentScreen.replace('-', ' ')}</span>
                </div>
              </div>

              {/* Action Indicators */}
              <div className="flex items-center space-x-4">
                {/* Theme Selector directly in top-bar */}
                <button
                  onClick={toggleTheme}
                  className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  {theme === 'dark' ? <Sun className="w-4 h-4 text-yellow-400" /> : <Moon className="w-4 h-4" />}
                </button>

                {/* Simulated notifications */}
                <div className="relative">
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 animate-ping"></span>
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500"></span>
                  <button 
                    onClick={() => addToast('System Health Warning', 'TikTok credentials require periodic validation.', 'warning')}
                    className="p-2 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl"
                  >
                    🔔
                  </button>
                </div>

                {/* Current Profile Avatar */}
                <div 
                  onClick={() => setCurrentScreen('settings')}
                  className="flex items-center space-x-2 cursor-pointer p-1 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition"
                >
                  <img
                    src={currentUser?.avatar || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"}
                    alt="avatar"
                    className="w-8 h-8 rounded-full object-cover"
                  />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 hidden md:inline">{currentUser?.name || 'Nono'}</span>
                </div>
              </div>
            </header>

            {/* Screen Content Wrapper */}
            <div className="p-6 max-w-[1400px] w-full mx-auto space-y-6 flex-1">
              
              {renderStateWrapper(
                <>
                  {/* --- 3. DASHBOARD OVERVIEW --- */}
                  {currentScreen === 'dashboard' && (
                    <div className="space-y-6">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Workspace Overview</h1>
                          <p className="text-slate-500 dark:text-slate-400 text-sm">Real-time metrics, queue health and provider synchronization.</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => {
                              addToast('Refreshing', 'Synchronizing with social API endpoints...', 'info');
                            }}
                            className="p-2.5 text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button
                            onClick={handleStartCreatePost}
                            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-indigo-600/10 transition flex items-center gap-1.5"
                          >
                            <Plus className="w-4 h-4" />
                            <span>Schedule Post</span>
                          </button>
                        </div>
                      </div>

                      {/* Stats cards row */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                          { title: 'Posts Used (Month)', val: `${posts.filter(p=>p.status==='completed').length + 3} / ${currentPlan === 'plan_free' ? '10' : 'Unlimited'}`, detail: 'Limit resets in 12 days', color: 'indigo', pct: 60 },
                          { title: 'Connected Accounts', val: `${socialAccounts.filter(a=>a.status==='connected').length} / 5`, detail: 'Instagram & YouTube need action', color: 'purple', pct: 40 },
                          { title: 'Gallery Storage', val: '56.4 MB', detail: `Using ${(56.4 / (currentPlan === 'plan_free' ? 50 : 2000) * 100).toFixed(1)}% of allowance`, color: 'emerald', pct: currentPlan === 'plan_free' ? 92 : 2.8 },
                          { title: 'AI Requests Run', val: '4 / 100', detail: 'Claude AI generation ready', color: 'amber', pct: 4 }
                        ].map((stat, i) => (
                          <div key={i} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative overflow-hidden">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">{stat.title}</span>
                            <div className="flex items-baseline space-x-2 mt-2">
                              <span className="text-2xl font-bold text-slate-900 dark:text-white">{stat.val}</span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{stat.detail}</p>
                            
                            {/* Linear progress bar */}
                            <div className="w-full bg-slate-100 dark:bg-slate-800 h-1.5 rounded-full mt-4 overflow-hidden">
                              <div
                                style={{ width: `${stat.pct}%` }}
                                className={`h-full rounded-full ${
                                  stat.pct > 90 ? 'bg-red-500' : stat.color === 'indigo' ? 'bg-indigo-600' : stat.color === 'purple' ? 'bg-purple-600' : 'bg-emerald-500'
                                }`}
                              />
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Main Graph Grid */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* Circular Success rate & Provider health */}
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                          <div>
                            <h3 className="font-semibold text-slate-900 dark:text-white">Posting Success Rate</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Total automated dispatcher success gauge</p>
                          </div>
                          
                          {/* Radial gauge mock */}
                          <div className="my-6 flex flex-col items-center justify-center">
                            <div className="relative w-36 h-36 flex items-center justify-center">
                              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                                <path
                                  className="text-slate-100 dark:text-slate-800"
                                  strokeWidth="3.5"
                                  stroke="currentColor"
                                  fill="none"
                                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                                <path
                                  className="text-indigo-600 dark:text-indigo-400"
                                  strokeDasharray="94.6, 100"
                                  strokeWidth="3.5"
                                  strokeLinecap="round"
                                  stroke="currentColor"
                                  fill="none"
                                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                              </svg>
                              <div className="absolute flex flex-col items-center">
                                <span className="text-3xl font-extrabold text-slate-900 dark:text-white">94.6%</span>
                                <span className="text-[10px] text-green-500 font-semibold tracking-wide uppercase">Operational</span>
                              </div>
                            </div>
                            <div className="flex gap-4 text-xs font-medium text-slate-500 dark:text-slate-400 mt-2">
                              <div className="flex items-center gap-1">
                                <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 block"></span> Success (54)
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="w-2.5 h-2.5 rounded-full bg-red-500 block"></span> Failed (3)
                              </div>
                            </div>
                          </div>

                          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex items-center justify-between text-xs">
                            <span className="text-slate-500 dark:text-slate-400">Total processed jobs: 57</span>
                            <button onClick={() => setCurrentScreen('queue')} className="text-indigo-600 dark:text-indigo-400 font-semibold hover:underline">View Queue logs →</button>
                          </div>
                        </div>

                        {/* Health Indicators and Queue Health */}
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-center">
                              <h3 className="font-semibold text-slate-900 dark:text-white">API Connection Health</h3>
                              <span className="px-2 py-0.5 text-[10px] font-semibold bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300 rounded-full">All Green</span>
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Status of linked platform developers channels</p>
                          </div>

                          <div className="my-4 space-y-3">
                            {SYSTEM_HEALTH.providers.map((p, idx) => (
                              <div key={idx} className="flex justify-between items-center py-1.5 border-b border-slate-50 dark:border-slate-800 last:border-0">
                                <div className="flex items-center space-x-2">
                                  {getPlatformIcon(p.platform, 3.5)}
                                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">{p.name}</span>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <span className="text-[10px] text-slate-400">{p.delay}</span>
                                  <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                                </div>
                              </div>
                            ))}
                          </div>

                          <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl flex items-center justify-between text-xs">
                            <div className="flex items-center gap-1.5">
                              <ShieldCheck className="w-4 h-4 text-emerald-500" />
                              <span className="font-medium text-slate-700 dark:text-slate-300">OAuth Security Guard:</span>
                            </div>
                            <span className="text-slate-500 dark:text-slate-400 font-semibold">Active</span>
                          </div>
                        </div>

                        {/* Upcoming Dispatch Schedule */}
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                          <div>
                            <h3 className="font-semibold text-slate-900 dark:text-white">Upcoming Post Queue</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Next posts in queue waiting to be processed</p>
                          </div>

                          <div className="my-4 space-y-3 flex-1">
                            {posts.filter(p => p.status === 'scheduled' || p.status === 'queued').slice(0, 3).map((p, idx) => (
                              <div key={idx} className="p-3 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl space-y-1.5 cursor-pointer hover:border-indigo-500 transition" onClick={() => { setSelectedPostId(p.id); setCurrentScreen('post-detail'); }}>
                                <div className="flex justify-between items-center">
                                  <span className="font-medium text-xs text-slate-800 dark:text-slate-200 truncate max-w-[150px]">{p.title}</span>
                                  <div className="flex space-x-1">
                                    {p.platforms.map((plat) => (
                                      <span key={plat} className="scale-75 -mx-1">{getPlatformIcon(plat)}</span>
                                    ))}
                                  </div>
                                </div>
                                <div className="flex justify-between items-center text-[10px] text-slate-400">
                                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {p.scheduledTime}</span>
                                  <span className="font-medium text-indigo-500">{p.status === 'queued' ? 'Processing soon' : 'Ready'}</span>
                                </div>
                              </div>
                            ))}
                            {posts.filter(p => p.status === 'scheduled' || p.status === 'queued').length === 0 && (
                              <div className="py-6 text-center text-xs text-slate-400">No upcoming schedules. Post wizard is empty.</div>
                            )}
                          </div>

                          <button onClick={() => setCurrentScreen('calendar')} className="w-full py-2 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-350 transition flex items-center justify-center gap-1">
                            <CalendarDays className="w-3.5 h-3.5" />
                            <span>View Calendar Grid</span>
                          </button>
                        </div>
                      </div>

                      {/* Queue Health, Recent activities list */}
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* Queue health chart */}
                        <div className="lg:col-span-2 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                          <div className="flex justify-between items-center mb-6">
                            <div>
                              <h3 className="font-semibold text-slate-900 dark:text-white">Active Queue Health</h3>
                              <p className="text-xs text-slate-500 dark:text-slate-400">Worker health status (last 24 hours)</p>
                            </div>
                            <span className="text-sm font-bold text-green-500">{SYSTEM_HEALTH.queueHealth}% Delivery uptime</span>
                          </div>
                          
                          {/* Mini simulated bar graph */}
                          <div className="h-40 flex items-end justify-between gap-2.5 pt-4">
                            {[96, 98, 97, 95, 99, 94, 98, 97, 99, 100, 98, 99, 97, 96, 98, 99, 95, 98, 99, 98, 97, 99, 100, 98].map((h, i) => (
                              <div key={i} className="flex-1 flex flex-col items-center group relative">
                                <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-950 text-white text-[9px] px-1.5 py-0.5 rounded font-mono z-15">
                                  {h}%
                                </div>
                                <div 
                                  style={{ height: `${h}%` }}
                                  className="w-full bg-indigo-500/20 group-hover:bg-indigo-500 rounded-t-sm transition-all"
                                />
                                <span className="text-[8px] text-slate-400 mt-2 font-mono">{i % 4 === 0 ? `${i}h` : ''}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Recent Activity Log */}
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
                          <div>
                            <h3 className="font-semibold text-slate-900 dark:text-white">Workspace Operations Log</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400">Recent audits of user & system activities</p>
                          </div>

                          <div className="my-4 space-y-3.5 flex-1">
                            {activityLogs.slice(0, 4).map((log, idx) => (
                              <div key={idx} className="flex gap-3 text-xs">
                                <div className="mt-0.5 shrink-0">
                                  {log.status === 'success' && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                                  {log.status === 'error' && <AlertCircle className="w-4 h-4 text-red-500" />}
                                  {log.status === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-500" />}
                                  {log.status === 'info' && <Info className="w-4 h-4 text-indigo-500" />}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="flex justify-between items-center">
                                    <span className="font-semibold text-slate-800 dark:text-slate-200">{log.action}</span>
                                    <span className="text-[9px] text-slate-400">{log.timestamp}</span>
                                  </div>
                                  <p className="text-slate-500 dark:text-slate-400 text-[11px] truncate mt-0.5">{log.details}</p>
                                </div>
                              </div>
                            ))}
                          </div>

                          <button onClick={() => setCurrentScreen('activity-logs')} className="w-full py-2 border border-slate-200 dark:border-slate-850 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-semibold rounded-xl text-slate-700 dark:text-slate-350 transition flex items-center justify-center gap-1">
                            <span>Browse All Logs</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* --- 4. CALENDAR DASHBOARD --- */}
                  {currentScreen === 'calendar' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Calendar Dashboard</h1>
                          <p className="text-slate-500 dark:text-slate-400 text-sm">Visual post distribution and date planning wizard.</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button className="p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1">
                            <ChevronLeft className="w-3.5 h-3.5" /> Prev
                          </button>
                          <span className="font-semibold text-sm px-2 text-slate-800 dark:text-slate-200">June 2026</span>
                          <button className="p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 flex items-center gap-1">
                            Next <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Calendar Grid */}
                      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        
                        {/* Days of Week headers */}
                        <div className="grid grid-cols-7 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 py-3 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          <div>Mon</div>
                          <div>Tue</div>
                          <div>Wed</div>
                          <div>Thu</div>
                          <div>Fri</div>
                          <div>Sat</div>
                          <div>Sun</div>
                        </div>

                        {/* Month dates */}
                        <div className="grid grid-cols-7 grid-rows-5 min-h-[550px] divide-x divide-y divide-slate-100 dark:divide-slate-800">
                          {/* We pad the first 6 days (June 1, 2026 is Monday) */}
                          {Array.from({ length: 30 }).map((_, i) => {
                            const day = i + 1;
                            // Find posts scheduled/completed on this day (e.g. 19th and 20th of June 2026)
                            const dayPosts = posts.filter(p => {
                              const date = p.scheduledTime.split(' ')[0];
                              return date === `2026-06-${day < 10 ? '0' + day : day}`;
                            });

                            return (
                              <div key={i} className="p-3 hover:bg-slate-50 dark:hover:bg-slate-850/50 transition flex flex-col justify-between group cursor-pointer relative"
                                onClick={() => {
                                  // Quick add on this date
                                  setWizardScheduledTime(`2026-06-${day < 10 ? '0' + day : day} 12:00`);
                                  handleStartCreatePost();
                                }}
                              >
                                <span className={`text-xs font-bold ${day === 19 ? 'text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950 w-6 h-6 flex items-center justify-center rounded-full' : 'text-slate-400 dark:text-slate-500'}`}>{day}</span>
                                
                                <div className="space-y-1 mt-2">
                                  {dayPosts.map((p, pidx) => (
                                    <div 
                                      key={pidx} 
                                      onClick={(e) => {
                                        e.stopPropagation(); // prevent adding post modal trigger
                                        setSelectedPostId(p.id);
                                        setCurrentScreen('post-detail');
                                      }}
                                      className={`p-1.5 rounded-lg text-[10px] font-semibold border truncate max-w-full hover:shadow-sm ${
                                        p.status === 'completed'
                                          ? 'bg-green-50 border-green-200 text-green-800 dark:bg-green-950/40 dark:border-green-900/60 dark:text-green-300'
                                          : p.status === 'failed'
                                          ? 'bg-red-50 border-red-200 text-red-800 dark:bg-red-950/40 dark:border-red-900/60 dark:text-red-300'
                                          : p.status === 'queued' || p.status === 'processing'
                                          ? 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950/40 dark:border-blue-900/60 dark:text-blue-300'
                                          : 'bg-indigo-50 border-indigo-200 text-indigo-800 dark:bg-indigo-950/40 dark:border-indigo-900/60 dark:text-indigo-300'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between">
                                        <span className="truncate">{p.title}</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>

                                {/* Floating plus for adding posts on hover */}
                                <span className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 text-indigo-600 dark:text-indigo-400 p-0.5 bg-indigo-50 dark:bg-indigo-950 rounded-md transition duration-150">
                                  <Plus className="w-3.5 h-3.5" />
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* --- 5. QUEUE MONITOR --- */}
                  {currentScreen === 'queue' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Queue Monitor & Dispatcher</h1>
                          <p className="text-slate-500 dark:text-slate-400 text-sm">Background worker tracking, dead-letter jobs, and manual re-queuing.</p>
                        </div>
                        <button
                          onClick={() => {
                            addToast('Re-dispatch run', 'Manually triggered scheduler workers check.', 'info');
                          }}
                          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold transition flex items-center gap-1.5 shadow-sm"
                        >
                          <RefreshCw className="w-4 h-4" />
                          <span>Re-dispatch Dead Jobs</span>
                        </button>
                      </div>

                      {/* Widgets Row */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                        {[
                          { label: 'Active Jobs in Queue', count: jobs.filter(j=>j.status==='queued').length, color: 'blue' },
                          { label: 'Jobs In Execution', count: jobs.filter(j=>j.status==='processing' || j.status==='retrying').length, color: 'yellow' },
                          { label: 'Dead Letter (Failed) Jobs', count: jobs.filter(j=>j.status==='failed').length, color: 'red' },
                          { label: 'Accumulated Retries', count: jobs.reduce((acc, curr) => acc + curr.attempt, 0), color: 'purple' }
                        ].map((qstat, idx) => (
                          <div key={idx} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block">{qstat.label}</span>
                            <span className="text-3xl font-extrabold text-slate-900 dark:text-white mt-2 block">{qstat.count}</span>
                          </div>
                        ))}
                      </div>

                      {/* Job Table */}
                      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center flex-wrap gap-4">
                          <h3 className="font-semibold text-slate-950 dark:text-white">Redis Execution Jobs</h3>
                          <div className="flex gap-2">
                            <select className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-350 outline-none">
                              <option>All Platforms</option>
                              <option>TikTok</option>
                              <option>Instagram</option>
                              <option>X</option>
                            </select>
                            <select className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg text-xs font-semibold text-slate-700 dark:text-slate-350 outline-none">
                              <option>All Statuses</option>
                              <option>Queued</option>
                              <option>Failed</option>
                            </select>
                          </div>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                                <th className="p-4">Job ID</th>
                                <th className="p-4">Platform</th>
                                <th className="p-4">Post Link Info</th>
                                <th className="p-4">Attempt Status</th>
                                <th className="p-4">Enqueued At</th>
                                <th className="p-4">API Exception</th>
                                <th className="p-4 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                              {jobs.map((job) => (
                                <tr key={job.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/30 transition text-slate-700 dark:text-slate-300">
                                  <td className="p-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">{job.id}</td>
                                  <td className="p-4 flex items-center gap-2 mt-1">{getPlatformIcon(job.platform)} <span className="capitalize">{job.platform}</span></td>
                                  <td className="p-4 max-w-[200px] truncate cursor-pointer hover:underline text-indigo-500 font-bold" onClick={() => { setSelectedPostId(job.postId); setCurrentScreen('post-detail'); }}>
                                    {job.postTitle}
                                  </td>
                                  <td className="p-4">
                                    <div className="flex items-center space-x-2">
                                      {getStatusBadge(job.status)}
                                      <span className="text-[10px] text-slate-400">({job.attempt}/{job.maxAttempts})</span>
                                    </div>
                                  </td>
                                  <td className="p-4 text-slate-400">{job.createdAt}</td>
                                  <td className="p-4 max-w-[220px] truncate text-red-500 font-mono text-[10px]" title={job.error}>
                                    {job.error || <span className="text-slate-400">—</span>}
                                  </td>
                                  <td className="p-4 text-right">
                                    <div className="flex justify-end gap-2">
                                      {job.status === 'failed' && (
                                        <button
                                          onClick={() => handleRetryJob(job.id)}
                                          className="p-1 px-2.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-400 font-semibold rounded-lg transition"
                                        >
                                          Retry
                                        </button>
                                      )}
                                      <button 
                                        onClick={() => { setSelectedJobId(job.id); }}
                                        className="p-1 px-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-lg transition"
                                      >
                                        Inspect
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Job detail modal */}
                      {selectedJobId && (() => {
                        const job = jobs.find(j => j.id === selectedJobId);
                        if (!job) return null;
                        return (
                          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-40">
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
                              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                <div className="flex items-center gap-2">
                                  <Layers className="w-5 h-5 text-indigo-500" />
                                  <h3 className="font-bold text-slate-900 dark:text-white">Job Detail: {job.id}</h3>
                                </div>
                                <button onClick={() => setSelectedJobId(null)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition">
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                              <div className="p-6 space-y-4 text-sm">
                                <div className="grid grid-cols-2 gap-4">
                                  <div>
                                    <span className="text-xs font-semibold text-slate-400 block uppercase">Target Post</span>
                                    <span className="font-bold text-slate-800 dark:text-slate-200">{job.postTitle}</span>
                                  </div>
                                  <div>
                                    <span className="text-xs font-semibold text-slate-400 block uppercase">Destination Platform</span>
                                    <span className="flex items-center gap-1 mt-1 capitalize font-medium">{getPlatformIcon(job.platform)} {job.platform}</span>
                                  </div>
                                  <div>
                                    <span className="text-xs font-semibold text-slate-400 block uppercase">Execution State</span>
                                    <span className="mt-1 block">{getStatusBadge(job.status)}</span>
                                  </div>
                                  <div>
                                    <span className="text-xs font-semibold text-slate-400 block uppercase">Dispatch Attempts</span>
                                    <span className="font-mono text-slate-800 dark:text-slate-200">{job.attempt} / {job.maxAttempts}</span>
                                  </div>
                                </div>

                                <div className="border-t border-slate-100 dark:border-slate-850 pt-4 space-y-2">
                                  <span className="text-xs font-semibold text-slate-400 block uppercase">Developer Console Logs / Stderr</span>
                                  <div className="p-3 bg-slate-950 text-emerald-400 font-mono text-[10px] rounded-xl overflow-x-auto max-h-40 space-y-1">
                                    <div>[2026-06-19 21:00:00] [INFO] Worker #04: Initializing request channel to {job.platform.toUpperCase()} api sandbox</div>
                                    <div>[2026-06-19 21:00:01] [INFO] Worker #04: Payload bundle successfully packed. Media attachment ID: asset_94103</div>
                                    {job.error ? (
                                      <>
                                        <div className="text-red-400">[2026-06-19 21:00:02] [EXCEPTION] Server returned response 401 Unauthorized: Invalid Scope credentials</div>
                                        <div className="text-red-400">[2026-06-19 21:00:02] [FATAL] Stacktrace error description: {job.error}</div>
                                      </>
                                    ) : (
                                      <div className="text-green-400">[2026-06-19 21:00:03] [SUCCESS] Published successfully. ID: res_t188241038</div>
                                    )}
                                  </div>
                                </div>
                              </div>
                              <div className="p-6 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
                                <button onClick={() => setSelectedJobId(null)} className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition">Close Detail</button>
                                {job.status === 'failed' && (
                                  <button
                                    onClick={() => {
                                      handleRetryJob(job.id);
                                      setSelectedJobId(null);
                                    }}
                                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold transition"
                                  >
                                    Retry Job Execution
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* --- 6. SOCIAL ACCOUNTS --- */}
                  {currentScreen === 'social' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Social Accounts</h1>
                          <p className="text-slate-500 dark:text-slate-400 text-sm">OAuth integrations, scopes approval, and session verification.</p>
                        </div>
                      </div>

                      {/* Accounts Cards Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {socialAccounts.map((acc) => {
                          const isConnected = acc.status === 'connected';
                          const isExpired = acc.status === 'token_expired';
                          const isMissing = acc.status === 'permission_missing';

                          return (
                            <div key={acc.id} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
                              <div className="flex justify-between items-start">
                                <div className="flex items-center gap-3">
                                  {getPlatformIcon(acc.platform, 5)}
                                  <div>
                                    <h3 className="font-bold text-slate-950 dark:text-white text-sm capitalize">
                                      {acc.platform} ({getPlatformConnectedCount(acc.platform)}/{getPlatformLimit(acc.platform)})
                                    </h3>
                                    <span className="text-xs text-slate-450">{acc.username}</span>
                                  </div>
                                </div>
                                <div className="text-right">
                                  {isConnected && <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300">Connected</span>}
                                  {isExpired && <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-yellow-100 text-yellow-800 dark:bg-yellow-950 dark:text-yellow-300 inline-flex items-center gap-1">⚠️ Token Expired</span>}
                                  {isMissing && <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-orange-100 text-orange-850 dark:bg-orange-950 dark:text-orange-300 inline-flex items-center gap-1">🔒 Scope Lock</span>}
                                  {acc.status === 'disconnected' && <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400">Disconnected</span>}
                                </div>
                              </div>

                              <div className="p-3 bg-slate-50 dark:bg-slate-950 rounded-xl space-y-1 text-xs">
                                <div className="flex justify-between">
                                  <span className="text-slate-400">Audience:</span>
                                  <span className="font-semibold text-slate-800 dark:text-slate-200">{isConnected ? `${acc.followers.toLocaleString()} fans` : '—'}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-slate-400">API Sync Interval:</span>
                                  <span className="text-slate-800 dark:text-slate-200 font-medium">{acc.lastSynced}</span>
                                </div>
                              </div>

                              {/* Warning indicators block */}
                              {isExpired && (
                                <div className="p-3 bg-amber-50 dark:bg-amber-950/20 border border-amber-200/50 dark:border-amber-900/50 rounded-xl flex gap-2 text-xs text-amber-800 dark:text-amber-300">
                                  <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                                  <p className="text-[11px] leading-snug">The platform API session expired. Auto-posting is currently blocked. Re-authentication is required.</p>
                                </div>
                              )}
                              {isMissing && (
                                <div className="p-3 bg-orange-50 dark:bg-orange-950/20 border border-orange-200/50 dark:border-orange-900/50 rounded-xl flex gap-2 text-xs text-orange-800 dark:text-orange-350">
                                  <AlertCircle className="w-4 h-4 shrink-0 text-orange-655" />
                                  <p className="text-[11px] leading-snug">We lack video upload scopes (`youtube.upload`). Go to re-connect and approve all permissions checklist items.</p>
                                </div>
                              )}

                              <div className="flex justify-between items-center pt-2">
                                <div className="text-[10px] text-slate-400">
                                  {isConnected && 'Status: Verified'}
                                  {(isExpired || isMissing) && 'Status: Suspended'}
                                  {acc.status === 'disconnected' && 'Status: Not Linked'}
                                </div>
                                <div className="flex gap-2">
                                  {isConnected ? (
                                    <>
                                      <button 
                                        onClick={() => addToast('API Synced', 'Connection verification test succeeded.', 'success')}
                                        className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-350 text-xs font-semibold rounded-lg transition"
                                      >
                                        Sync
                                      </button>
                                      <button 
                                        onClick={() => {
                                          setSocialAccounts(prev => prev.map(a => a.id === acc.id ? { ...a, status: 'disconnected', username: 'Disconnected' } : a));
                                          addToast('Account Disconnected', `Unlinked ${acc.platform} integration.`, 'info');
                                        }}
                                        className="px-2.5 py-1.5 bg-red-50 hover:bg-red-100 dark:bg-red-950/30 text-red-600 dark:text-red-400 text-xs font-semibold rounded-lg transition"
                                      >
                                        Disconnect
                                      </button>
                                    </>
                                  ) : (
                                    <button
                                      onClick={() => handleStartConnectAccount(acc.platform)}
                                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-lg transition shadow-sm inline-flex items-center gap-1"
                                    >
                                      <Zap className="w-3 h-3" />
                                      <span>{acc.status === 'disconnected' ? 'Link Account' : 'Re-connect OAuth'}</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* API Sandbox Modal Simulation */}
                      {connectModalOpen && connectingPlatform && (
                        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-40">
                          <div className="bg-slate-900 border border-slate-800 text-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 font-sans">
                            <div className="p-6 border-b border-slate-800 flex justify-between items-center">
                              <span className="font-mono text-slate-500 text-xs font-semibold uppercase">OAuth 2.0 Integration Console</span>
                              <button onClick={() => setConnectModalOpen(false)} className="text-slate-400 hover:text-white">
                                <X className="w-4 h-4" />
                              </button>
                            </div>

                            {oauthStep === 1 ? (
                              <div className="p-6 space-y-6 text-center">
                                <div className="flex items-center justify-center gap-3">
                                  <div className="w-12 h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">CP</div>
                                  <div className="h-0.5 w-12 bg-slate-700 relative">
                                    <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-xs">🔒</span>
                                  </div>
                                  <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl shadow-lg bg-slate-950">{getPlatformIcon(connectingPlatform, 6)}</div>
                                </div>

                                <div className="space-y-2">
                                  <h3 className="font-bold text-lg">Approve Authorization</h3>
                                  <p className="text-xs text-slate-400 leading-relaxed px-4">
                                    ContentPilot is requesting permission to access your profile statistics, publish assets, and write replies on your behalf.
                                  </p>
                                </div>

                                <div className="bg-slate-950 p-4 rounded-xl text-left text-xs text-slate-400 space-y-2">
                                  <span className="font-semibold uppercase text-slate-500 tracking-wider text-[10px]">Permission Checklist:</span>
                                  <div className="flex items-center gap-2">
                                    <input type="checkbox" defaultChecked disabled className="rounded text-indigo-600 bg-slate-900 border-slate-800" />
                                    <span>Read public profile credentials info</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <input type="checkbox" defaultChecked disabled className="rounded text-indigo-600 bg-slate-900 border-slate-800" />
                                    <span>Write video / photo content directly</span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <input type="checkbox" defaultChecked disabled className="rounded text-indigo-600 bg-slate-900 border-slate-800" />
                                    <span>Auto post replies and comments validation</span>
                                  </div>
                                </div>

                                <div className="flex gap-3 pt-2">
                                  <button onClick={() => setConnectModalOpen(false)} className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-750 text-xs font-semibold rounded-xl transition">
                                    Cancel Request
                                  </button>
                                  <button 
                                    onClick={handleOAuthConsent}
                                    className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold rounded-xl transition shadow-md shadow-indigo-600/25"
                                  >
                                    Approve and Authorize
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <div className="p-6 py-10 text-center space-y-4">
                                <div className="w-16 h-16 bg-green-950/60 text-green-400 rounded-full flex items-center justify-center mx-auto border border-green-900">
                                  <Check className="w-8 h-8" />
                                </div>
                                <h3 className="font-bold text-lg">OAuth Callback Processing...</h3>
                                <p className="text-xs text-slate-400">Verifying session tokens, retrieving auth keys, and synchronizing profile...</p>
                                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden">
                                  <div className="bg-green-500 h-full w-4/5 animate-pulse rounded-full" />
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* --- 8. GALLERY GRID --- */}
                  {currentScreen === 'gallery' && (
                    <div className="space-y-6">
                      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Media Gallery</h1>
                          <p className="text-slate-500 dark:text-slate-400 text-sm">Assets database, file metadata extraction, and quick wizard integration.</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={handleMockGalleryUpload}
                            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-indigo-600/10 transition flex items-center gap-1.5"
                          >
                            <UploadCloud className="w-4 h-4" />
                            <span>Upload Media</span>
                          </button>
                        </div>
                      </div>

                      {/* Dropzone mockup */}
                      <div 
                        onClick={handleMockGalleryUpload}
                        className="py-8 px-6 text-center border-2 border-dashed border-slate-350 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-850/30 transition cursor-pointer flex flex-col items-center justify-center space-y-2 shadow-sm"
                      >
                        <UploadCloud className="w-10 h-10 text-indigo-500 animate-bounce" />
                        <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">Drag and Drop Media File here</h4>
                        <p className="text-xs text-slate-400">Supports MP4, MOV, JPG, PNG up to 100 MB. Click to select a file from device.</p>
                      </div>

                      {/* Filter Controls */}
                      <div className="flex items-center justify-between flex-wrap gap-4">
                        <div className="flex gap-2">
                          {['all', 'image', 'video'].map((type) => (
                            <button
                              key={type}
                              onClick={() => addToast('Filter Media', `Selected type: ${type}`, 'info')}
                              className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg text-xs font-semibold capitalize hover:bg-slate-50 dark:hover:bg-slate-850 text-slate-700 dark:text-slate-350"
                            >
                              {type}s
                            </button>
                          ))}
                        </div>
                        <span className="text-xs text-slate-450">{gallery.length} items stored in library</span>
                      </div>

                      {/* Gallery Cards Grid */}
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-6">
                        {gallery.map((media) => (
                          <div key={media.id} className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col group relative">
                            <div className="aspect-square bg-slate-950 relative overflow-hidden flex items-center justify-center cursor-pointer" onClick={() => setSelectedMediaId(media.id)}>
                              <img src={media.url} alt={media.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-300" />
                              
                              {/* Media Type pill / Play symbol */}
                              {media.type === 'video' ? (
                                <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur-md rounded-md text-[10px] font-bold text-white flex items-center gap-1">
                                  <Play className="w-3 h-3 text-white fill-white" /> {media.duration}
                                </span>
                              ) : (
                                <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/70 backdrop-blur-md rounded-md text-[10px] font-bold text-white flex items-center gap-1">
                                  🖼️ Image
                                </span>
                              )}

                              <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                                <button 
                                  onClick={(e) => { e.stopPropagation(); setSelectedMediaId(media.id); }}
                                  className="p-1.5 bg-white text-slate-900 rounded-lg hover:bg-indigo-50"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setWizardMedia(media);
                                    setWizardStep(3); // deep link to AI caption generation
                                    setCurrentScreen('wizard-step3');
                                    addToast('Wizard Initiated', 'Selected media loaded into caption creator.', 'info');
                                  }}
                                  className="p-1.5 bg-white text-slate-900 rounded-lg hover:bg-indigo-50"
                                  title="Create Post from here"
                                >
                                  <Sparkles className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            <div className="p-3.5 space-y-1.5">
                              <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-xs truncate" title={media.name}>{media.name}</h4>
                              <div className="flex justify-between items-center text-[10px] text-slate-450">
                                <span>{media.size}</span>
                                {media.resolution && <span>{media.resolution}</span>}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Detail Modal */}
                      {selectedMediaId && (() => {
                        const media = gallery.find(g => g.id === selectedMediaId);
                        if (!media) return null;
                        return (
                          <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 z-40">
                            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150">
                              <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center">
                                <h3 className="font-bold text-slate-900 dark:text-white truncate">Media Inspect: {media.name}</h3>
                                <button onClick={() => setSelectedMediaId(null)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                                  <X className="w-4 h-4" />
                                </button>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2">
                                <div className="bg-slate-950 p-4 flex items-center justify-center aspect-square">
                                  <img src={media.url} alt={media.name} className="max-h-[300px] object-contain rounded-lg" />
                                </div>
                                <div className="p-6 space-y-4 text-xs">
                                  <div>
                                    <span className="font-semibold text-slate-400 block uppercase">Filename</span>
                                    <span className="font-bold text-sm text-slate-800 dark:text-slate-200 block truncate">{media.name}</span>
                                  </div>
                                  <div>
                                    <span className="font-semibold text-slate-400 block uppercase">Dimension Details</span>
                                    <span className="text-slate-850 dark:text-slate-200 font-semibold text-sm">{media.resolution || 'Standard Vector Resolution'}</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-4">
                                    <div>
                                      <span className="font-semibold text-slate-400 block uppercase">File Size</span>
                                      <span className="text-slate-850 dark:text-slate-200 font-semibold">{media.size}</span>
                                    </div>
                                    <div>
                                      <span className="font-semibold text-slate-400 block uppercase">Format type</span>
                                      <span className="text-slate-850 dark:text-slate-200 font-semibold uppercase">{media.type}</span>
                                    </div>
                                  </div>
                                  <div>
                                    <span className="font-semibold text-slate-400 block uppercase">Uploaded Date</span>
                                    <span className="text-slate-850 dark:text-slate-200 font-semibold">{media.createdAt}</span>
                                  </div>

                                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex gap-2">
                                    <button 
                                      onClick={() => {
                                        setGallery(prev => prev.filter(g => g.id !== media.id));
                                        setSelectedMediaId(null);
                                        addToast('Asset Deleted', 'Removed item from local library cache.', 'info');
                                      }}
                                      className="flex-1 py-2 bg-red-50 hover:bg-red-100 dark:bg-red-950/30 text-red-650 font-bold border border-red-200/50 dark:border-red-900/30 rounded-xl transition flex items-center justify-center gap-1"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" /> Remove file
                                    </button>
                                    <button
                                      onClick={() => {
                                        setWizardMedia(media);
                                        setWizardStep(3); // deep link to AI caption generation
                                        setCurrentScreen('wizard-step3');
                                        setSelectedMediaId(null);
                                        addToast('Wizard Initiated', 'Selected media loaded into caption creator.', 'info');
                                      }}
                                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition flex items-center justify-center gap-1 shadow-sm shadow-indigo-600/20"
                                    >
                                      <Sparkles className="w-3.5 h-3.5" /> Compose post
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}

                  {/* --- 10. POSTS LIST --- */}
                  {currentScreen === 'posts' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Scheduled Posts Library</h1>
                          <p className="text-slate-500 dark:text-slate-400 text-sm">Organize scheduled queue pipelines, inspect failures, and clone drafts.</p>
                        </div>
                        <button
                          onClick={handleStartCreatePost}
                          className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-sm font-semibold shadow-md shadow-indigo-600/10 transition flex items-center gap-1.5"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Create Post</span>
                        </button>
                      </div>

                      {/* Post Status Tabs Selector */}
                      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto">
                        {[
                          { id: 'all', label: 'All Posts' },
                          { id: 'draft', label: 'Drafts' },
                          { id: 'scheduled', label: 'Scheduled' },
                          { id: 'queued', label: 'Queued' },
                          { id: 'processing', label: 'Processing' },
                          { id: 'partially_completed', label: 'Partial Success' },
                          { id: 'completed', label: 'Completed' },
                          { id: 'failed', label: 'Failed' },
                        ].map((tab) => (
                          <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`px-4 py-3 text-xs font-semibold border-b-2 whitespace-nowrap transition-all ${
                              activeTab === tab.id
                                ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                : 'border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-450 dark:hover:text-slate-200'
                            }`}
                          >
                            {tab.label} ({tab.id === 'all' ? posts.length : posts.filter(p => p.status === tab.id).length})
                          </button>
                        ))}
                      </div>

                      {/* Post List Table */}
                      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                                <th className="p-4">Media</th>
                                <th className="p-4">Compose details / Caption title</th>
                                <th className="p-4">Target Socials</th>
                                <th className="p-4">Publish Status</th>
                                <th className="p-4">Scheduled Date</th>
                                <th className="p-4">Creator</th>
                                <th className="p-4 text-right">Row actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                              {posts
                                .filter(p => activeTab === 'all' || p.status === activeTab)
                                .map((post) => (
                                  <tr key={post.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/30 transition text-slate-700 dark:text-slate-350">
                                    <td className="p-4">
                                      <div className="w-10 h-10 bg-slate-100 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800">
                                        <img src={post.mediaUrl} alt="" className="w-full h-full object-cover" />
                                      </div>
                                    </td>
                                    <td className="p-4 max-w-[280px]">
                                      <span className="font-bold text-slate-850 dark:text-slate-200 truncate block">{post.title}</span>
                                      <span className="text-[11px] text-slate-400 block truncate mt-0.5">{post.caption}</span>
                                    </td>
                                    <td className="p-4">
                                      <div className="flex gap-1">
                                        {post.platforms.map((plat) => (
                                          <span key={plat}>{getPlatformIcon(plat)}</span>
                                        ))}
                                      </div>
                                    </td>
                                    <td className="p-4">{getStatusBadge(post.status)}</td>
                                    <td className="p-4 text-slate-400">
                                      <div className="flex items-center gap-1 font-mono text-[10px]">
                                        <Clock className="w-3.5 h-3.5" /> {post.scheduledTime}
                                      </div>
                                    </td>
                                    <td className="p-4 text-slate-400">{post.createdBy}</td>
                                    <td className="p-4 text-right">
                                      <div className="flex justify-end gap-1.5">
                                        <button 
                                          onClick={() => { setSelectedPostId(post.id); setCurrentScreen('post-detail'); }}
                                          className="p-1 px-2.5 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950 dark:hover:bg-indigo-900 text-indigo-600 dark:text-indigo-400 font-semibold rounded-lg transition"
                                        >
                                          View Info
                                        </button>
                                        <button 
                                          onClick={() => {
                                            // Clone Post
                                            const clone: Post = {
                                              ...post,
                                              id: `post_${posts.length + 1}`,
                                              title: `Clone of - ${post.title}`,
                                              status: 'draft',
                                              scheduledTime: '2026-06-25 12:00'
                                            };
                                            setPosts([clone, ...posts]);
                                            addToast('Post Cloned', 'Created new draft from selection.', 'success');
                                          }}
                                          className="p-1 px-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-lg text-slate-700 dark:text-slate-350 transition"
                                          title="Clone Post"
                                        >
                                          Clone
                                        </button>
                                      </div>
                                    </td>
                                  </tr>
                                ))}
                              {posts.filter(p => activeTab === 'all' || p.status === activeTab).length === 0 && (
                                <tr>
                                  <td colSpan={7} className="text-center py-8 text-slate-400 font-semibold">
                                    No posts fit the current status tab filter.
                                  </td>
                                </tr>
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* --- 11. POST DETAIL --- */}
                  {currentScreen === 'post-detail' && (() => {
                    const post = posts.find(p => p.id === selectedPostId);
                    if (!post) {
                      return <div className="text-center py-10">Select a valid post record.</div>;
                    }

                    return (
                      <div className="space-y-6">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => setCurrentScreen('posts')}
                            className="p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-xl text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 flex items-center gap-1"
                          >
                            <ChevronLeft className="w-3.5 h-3.5" /> Back to Posts List
                          </button>
                          <span className="text-slate-400">/</span>
                          <span className="font-semibold text-sm truncate">Post Details: #{post.id.split('_')[1]}</span>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                          
                          {/* Post Data Card */}
                          <div className="lg:col-span-2 space-y-6">
                            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                              <div className="flex justify-between items-start flex-wrap gap-4 border-b border-slate-100 dark:border-slate-850 pb-4">
                                <div>
                                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{post.title}</h2>
                                  <span className="text-xs text-slate-400 block mt-1">Scheduled for: {post.scheduledTime} (Created: {post.createdAt})</span>
                                </div>
                                <div className="flex gap-2">
                                  {getStatusBadge(post.status)}
                                </div>
                              </div>

                              {/* Caption details */}
                              <div className="space-y-2">
                                <span className="text-xs font-bold text-slate-450 block uppercase">AI Caption Body</span>
                                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850/60 font-medium text-sm text-slate-850 dark:text-slate-200 leading-relaxed whitespace-pre-line">
                                  {post.caption}
                                </div>
                              </div>

                              {/* First Comment detail */}
                              {post.firstComment && (
                                <div className="space-y-2">
                                  <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                                    <CheckCircle2 className="w-4 h-4" />
                                    <span className="text-xs font-bold block uppercase">Automated First Comment Link:</span>
                                  </div>
                                  <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-xl border border-indigo-100/50 dark:border-indigo-900/30 text-xs text-indigo-900 dark:text-indigo-200 font-semibold font-mono">
                                    {post.firstComment}
                                  </div>
                                </div>
                              )}

                              {/* Media Thumbnail */}
                              <div className="space-y-2">
                                <span className="text-xs font-bold text-slate-450 block uppercase">Media Attachment Details</span>
                                <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-850/60 flex items-center gap-4">
                                  <img src={post.mediaUrl} alt="" className="w-16 h-16 rounded-xl object-cover border border-slate-200 dark:border-slate-850 shrink-0" />
                                  <div className="min-w-0 flex-1">
                                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-250 truncate block">{post.mediaName}</span>
                                    <span className="text-[10px] text-slate-400 block mt-0.5">{post.mediaSize} • {post.mediaType.toUpperCase()}</span>
                                  </div>
                                  <button onClick={() => { setGallery(prev => [ { id: `g_${Date.now()}`, name: post.mediaName, url: post.mediaUrl, type: post.mediaType, size: post.mediaSize, createdAt: 'Just now' }, ...prev ]); addToast('Saved to Library', 'Media saved to library.', 'success'); }} className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition">Save to Library</button>
                                </div>
                              </div>
                            </div>

                            {/* Execution Logs per destination */}
                            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                              <h3 className="font-bold text-slate-900 dark:text-white">API Destination Handshake Channels</h3>
                              
                              <div className="space-y-3.5">
                                {post.destinations.map((dest, idx) => {
                                  const key = `${post.id}_${dest.platform}`;
                                  const isRetrying = retryingDestinations[key];

                                  return (
                                    <div key={idx} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-850 rounded-xl flex items-center justify-between flex-wrap gap-4">
                                      <div className="flex items-center gap-3">
                                        {getPlatformIcon(dest.platform, 5.5)}
                                        <div>
                                          <span className="font-semibold text-xs text-slate-800 dark:text-slate-200 block capitalize">{dest.platform}</span>
                                          {dest.publishedUrl && (
                                            <a href={dest.publishedUrl} target="_blank" className="text-[10px] text-indigo-500 hover:underline font-mono inline-flex items-center gap-1 mt-0.5">
                                              <span>{dest.publishedUrl}</span> <ExternalLink className="w-2.5 h-2.5" />
                                            </a>
                                          )}
                                          {dest.error && (
                                            <span className="text-[10px] text-red-500 font-semibold font-mono block mt-0.5">{dest.error}</span>
                                          )}
                                        </div>
                                      </div>

                                      <div className="flex items-center gap-3">
                                        {isRetrying ? (
                                          <span className="px-2 py-0.5 text-xs bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-semibold rounded-full flex items-center gap-1.5">
                                            <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Dispatching...
                                          </span>
                                        ) : (
                                          getStatusBadge(dest.status)
                                        )}

                                        {dest.status === 'failed' && !isRetrying && (
                                          <button
                                            onClick={() => handleRetryDestination(post.id, dest.platform)}
                                            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold shadow-sm transition inline-flex items-center gap-1"
                                          >
                                            <RefreshCw className="w-3 h-3" />
                                            <span>Retry API Post</span>
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          {/* Social iPhone Post Preview Panel (High Fidelity!) */}
                          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col items-center">
                            <span className="text-xs font-bold text-slate-450 block uppercase mb-4 w-full">Smartphone Live Preview</span>
                            
                            {/* iPhone Mock Wrapper */}
                            <div className="w-full max-w-[280px] aspect-[9/18.5] border-[6px] border-slate-950 dark:border-slate-800 rounded-[36px] bg-slate-950 relative overflow-hidden shadow-2xl">
                              {/* iPhone Speaker Notch */}
                              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-4.5 bg-slate-950 rounded-b-2xl z-20 flex justify-center items-center">
                                <span className="w-8 h-1 bg-slate-800 rounded-full"></span>
                              </div>

                              {/* Preview Screen */}
                              <div className="w-full h-full text-white overflow-y-auto pt-6 text-left relative text-xs">
                                
                                {/* Dynamic App Mock header per platform */}
                                <div className="p-3 border-b border-white/10 flex items-center gap-2 bg-slate-900">
                                  <div className="w-6 h-6 rounded-full bg-slate-850 flex items-center justify-center font-bold text-[10px] text-slate-400">@</div>
                                  <div>
                                    <span className="font-bold block text-[10px]">shopwise_affiliate</span>
                                    <span className="text-[8px] text-slate-500">Sponsored Ad posting</span>
                                  </div>
                                </div>

                                {/* Post Image Preview */}
                                <div className="w-full aspect-square bg-slate-850 relative">
                                  <img src={post.mediaUrl} alt="" className="w-full h-full object-cover" />
                                </div>

                                {/* Actions Mock bar */}
                                <div className="p-3 flex justify-between text-base">
                                  <div className="flex gap-3">
                                    <span>❤️</span>
                                    <span>💬</span>
                                    <span>✈️</span>
                                  </div>
                                  <span>📥</span>
                                </div>

                                {/* Captions Preview */}
                                <div className="px-3 pb-4 space-y-1.5 text-[11px] leading-relaxed">
                                  <p>
                                    <span className="font-bold mr-1">shopwise_affiliate</span>
                                    {post.caption}
                                  </p>
                                  {post.firstComment && (
                                    <div className="p-2 bg-white/5 border border-white/10 rounded-lg text-[10px] mt-2">
                                      <span className="font-bold block text-[9px] text-indigo-400">📌 Pin Comment Auto-Hook:</span>
                                      <p className="text-slate-350">{post.firstComment}</p>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* --- 12. CREATE POST WIZARD STEP 1-6 --- */}
                  {currentScreen.startsWith('wizard-step') && (
                    <div className="space-y-6">
                      
                      {/* Wizard Header Stepper */}
                      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                        <div className="flex justify-between items-center">
                          <h2 className="text-xl font-bold text-slate-900 dark:text-white">Compose Multi-Platform Dispatch</h2>
                          <button 
                            onClick={() => {
                              if (confirm('Cancel composing post? Unsaved text will be lost.')) {
                                setCurrentScreen('dashboard');
                              }
                            }}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-550 dark:text-slate-400"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Stepper Progress bar */}
                        <div className="grid grid-cols-6 gap-2">
                          {[
                            { step: 1, label: 'Select platforms' },
                            { step: 2, label: 'Media upload' },
                            { step: 3, label: 'Caption generate' },
                            { step: 4, label: 'First comments' },
                            { step: 5, label: 'Cross previews' },
                            { step: 6, label: 'Schedule schedule' },
                          ].map((s) => (
                            <div key={s.step} className="space-y-2">
                              <div className={`h-1.5 rounded-full ${s.step <= wizardStep ? 'bg-indigo-600' : 'bg-slate-100 dark:bg-slate-800'}`} />
                              <span className={`text-[10px] font-semibold hidden sm:block ${s.step === wizardStep ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'}`}>
                                Step {s.step}: {s.label}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* STEP 1: Select Platforms */}
                      {wizardStep === 1 && (
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                          <div className="text-center max-w-md mx-auto space-y-1">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Select Dispatch Social Channels</h3>
                            <p className="text-xs text-slate-500">Pick platforms to push this media asset simultaneously. Captions optimize dynamically.</p>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6 max-w-4xl mx-auto pt-4">
                            {[
                              { platform: 'tiktok' as const, label: 'TikTok Shop / Affiliate', info: '@shopwise_affiliate' },
                              { platform: 'instagram' as const, label: 'Instagram Graph', info: 'shopwise.co' },
                              { platform: 'facebook' as const, label: 'Facebook Brand Page', info: 'Shopwise Page' },
                              { platform: 'youtube' as const, label: 'YouTube Shorts', info: 'Shopwise Reviews' },
                              { platform: 'x' as const, label: '𝕏 (formerly Twitter)', info: '@ShopwiseCo' }
                            ].map((item) => {
                              const isSelected = wizardPlatforms.includes(item.platform);
                              const account = socialAccounts.find(a => a.platform === item.platform);
                              const isDisconnected = account?.status === 'disconnected';

                              return (
                                <div
                                  key={item.platform}
                                  onClick={() => {
                                    if (isDisconnected) {
                                      handleStartConnectAccount(item.platform);
                                      return;
                                    }
                                    if (isSelected) {
                                      setWizardPlatforms(wizardPlatforms.filter(p => p !== item.platform));
                                    } else {
                                      setWizardPlatforms([...wizardPlatforms, item.platform]);
                                    }
                                  }}
                                  className={`p-5 rounded-2xl border text-center cursor-pointer transition flex flex-col justify-between items-center space-y-4 relative ${
                                    isSelected
                                      ? 'border-indigo-650 bg-indigo-50/20 dark:border-indigo-500 dark:bg-indigo-950/20'
                                      : 'border-slate-200 bg-white dark:border-slate-850 dark:bg-slate-900 hover:border-slate-350 dark:hover:border-slate-800'
                                  }`}
                                >
                                  <div className="relative">
                                    {getPlatformIcon(item.platform, 7)}
                                    {isSelected && (
                                      <span className="absolute -top-1 -right-1 w-4 h-4 bg-indigo-600 rounded-full flex items-center justify-center text-[8px] text-white">✓</span>
                                    )}
                                  </div>
                                  <div>
                                    <h4 className="font-bold text-xs capitalize text-slate-850 dark:text-slate-200">{item.label}</h4>
                                    <span className="text-[10px] text-slate-400 mt-1 block truncate max-w-[120px]">{isDisconnected ? '⚠️ Not Linked' : account?.username}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>

                          <div className="flex justify-end pt-6 border-t border-slate-100 dark:border-slate-850 max-w-4xl mx-auto">
                            <button
                              disabled={wizardPlatforms.length === 0}
                              onClick={() => setWizardStep(2)}
                              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center gap-1"
                            >
                              <span>Proceed to Media Upload</span> <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 2: Upload or Pick Media */}
                      {wizardStep === 2 && (
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                          <div className="text-center max-w-md mx-auto space-y-1">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Choose Post Media Asset</h3>
                            <p className="text-xs text-slate-500">Pick from existing workspace folders or drag a new clip into dispatcher pipeline.</p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
                            
                            {/* Upload card option */}
                            <div 
                              onClick={handleMockGalleryUpload}
                              className="border-2 border-dashed border-slate-300 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-700 rounded-2xl flex flex-col items-center justify-center p-8 text-center cursor-pointer bg-slate-50 dark:bg-slate-950 transition"
                            >
                              <UploadCloud className="w-12 h-12 text-indigo-500 mb-3 animate-bounce" />
                              <h4 className="font-bold text-sm text-slate-850 dark:text-slate-250">Drop New Media File</h4>
                              <p className="text-xs text-slate-450 mt-1">Upload JPEG, PNG or MP4 clips from system drive. Metadata will auto extract.</p>
                            </div>

                            {/* Select from gallery section */}
                            <div className="space-y-3">
                              <span className="text-xs font-bold text-slate-450 block uppercase">Pick from Gallery Library</span>
                              
                              <div className="grid grid-cols-3 gap-3 max-h-56 overflow-y-auto p-1 border border-slate-200 dark:border-slate-850 rounded-xl">
                                {gallery.map((g) => (
                                  <div
                                    key={g.id}
                                    onClick={() => setWizardMedia(g)}
                                    className={`aspect-square rounded-lg overflow-hidden relative cursor-pointer border-2 transition ${
                                      wizardMedia?.id === g.id ? 'border-indigo-600 scale-95 shadow-lg' : 'border-transparent hover:scale-95'
                                    }`}
                                  >
                                    <img src={g.url} alt="" className="w-full h-full object-cover" />
                                    {g.type === 'video' && <span className="absolute bottom-1 right-1 text-[8px] bg-black/70 text-white font-bold p-0.5 rounded">🎬 {g.duration}</span>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>

                          {/* Selected preview bar */}
                          {wizardMedia && (
                            <div className="p-4 bg-indigo-50/20 dark:bg-indigo-950/20 border border-indigo-100/50 dark:border-indigo-900/30 rounded-xl flex items-center justify-between max-w-5xl mx-auto">
                              <div className="flex items-center gap-3">
                                <img src={wizardMedia.url} alt="" className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-800" />
                                <div>
                                  <span className="text-xs font-bold text-indigo-650 dark:text-indigo-400 block truncate max-w-[200px]">{wizardMedia.name}</span>
                                  <span className="text-[10px] text-slate-455">{wizardMedia.size} • {wizardMedia.type.toUpperCase()}</span>
                                </div>
                              </div>
                              <span className="text-xs bg-indigo-600 text-white font-bold px-2 py-0.5 rounded">Active Asset</span>
                            </div>
                          )}

                          <div className="flex justify-between pt-6 border-t border-slate-100 dark:border-slate-850 max-w-5xl mx-auto">
                            <button
                              onClick={() => setWizardStep(1)}
                              className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-150 dark:hover:bg-slate-800 transition"
                            >
                              Back
                            </button>
                            <button
                              disabled={!wizardMedia}
                              onClick={() => setWizardStep(3)}
                              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition disabled:opacity-50 inline-flex items-center gap-1"
                            >
                              <span>Proceed to Write Caption</span> <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 3: Generate Caption */}
                      {wizardStep === 3 && (
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                          <div className="text-center max-w-md mx-auto space-y-1">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI Caption Synthesizer</h3>
                            <p className="text-xs text-slate-500">Provide bullet points or utilize optimized templates. Claude AI formats caption instantly.</p>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
                            
                            {/* AI assistant Form */}
                            <div className="lg:col-span-1 bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-850 space-y-4">
                              <div className="flex items-center gap-1 text-indigo-650 dark:text-indigo-400">
                                <Sparkles className="w-4 h-4 text-indigo-500 animate-spin" />
                                <span className="text-xs font-bold uppercase tracking-wider">AI Prompt Synthesizer</span>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">Input context details</label>
                                <textarea
                                  value={aiPromptInput}
                                  onChange={(e) => setAiPromptInput(e.target.value)}
                                  placeholder="E.g., soundwave noise cancelling headphones sale..."
                                  className="w-full p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 rounded-lg text-xs outline-none text-slate-800 dark:text-slate-200 h-20"
                                />
                              </div>

                              <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">Select Target Tone</label>
                                <div className="space-y-2 max-h-40 overflow-y-auto">
                                  {AI_TEMPLATES.map((t) => (
                                    <div
                                      key={t.id}
                                      onClick={() => setAiSelectedTone(t.id)}
                                      className={`p-2.5 rounded-xl border text-[11px] cursor-pointer transition ${
                                        aiSelectedTone === t.id
                                          ? 'border-indigo-600 bg-indigo-50/20 dark:border-indigo-500 dark:bg-indigo-950/20'
                                          : 'border-slate-200 bg-white dark:border-slate-850 dark:bg-slate-900'
                                      }`}
                                    >
                                      <div className="flex justify-between font-bold text-slate-850 dark:text-slate-200">
                                        <span>{t.name}</span>
                                        <span className="text-indigo-500 font-mono">[{t.tone}]</span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <button
                                type="button"
                                disabled={isGeneratingCaption}
                                onClick={handleGenerateAICaption}
                                className="w-full py-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center justify-center gap-1.5"
                              >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>{isGeneratingCaption ? 'Generating AI text...' : 'Generate AI Caption'}</span>
                              </button>
                            </div>

                            {/* Caption Text editor */}
                            <div className="lg:col-span-2 space-y-4">
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-slate-450 block uppercase">Final Caption (Editable)</span>
                                <span className="text-[10px] text-slate-400">{wizardCaption.length} characters</span>
                              </div>
                              
                              <textarea
                                value={wizardCaption}
                                onChange={(e) => setWizardCaption(e.target.value)}
                                placeholder="Finalize your caption details manually here..."
                                className="w-full p-4 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-850 focus:border-indigo-500 rounded-2xl text-xs outline-none text-slate-800 dark:text-slate-200 h-64 font-medium leading-relaxed font-mono"
                              />
                            </div>
                          </div>

                          <div className="flex justify-between pt-6 border-t border-slate-100 dark:border-slate-850 max-w-5xl mx-auto">
                            <button
                              onClick={() => setWizardStep(2)}
                              className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-150 dark:hover:bg-slate-800 transition"
                            >
                              Back
                            </button>
                            <button
                              disabled={!wizardCaption}
                              onClick={() => setWizardStep(4)}
                              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition disabled:opacity-50 inline-flex items-center gap-1"
                            >
                              <span>Configure First Comment</span> <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 4: Configure First Comments */}
                      {wizardStep === 4 && (
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                          <div className="text-center max-w-md mx-auto space-y-1">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Anti-Spam First Comment Hook</h3>
                            <p className="text-xs text-slate-500">Auto publish link or CTA comment instantly to bypass shadowban algorithms on social links.</p>
                          </div>

                          <div className="max-w-2xl mx-auto space-y-6">
                            
                            {/* Toggle checkbox */}
                            <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl flex items-center justify-between">
                              <div className="space-y-1 pr-4">
                                <span className="font-bold text-sm text-slate-850 dark:text-slate-200 block">Enable Automated First Comment</span>
                                <p className="text-[11px] text-slate-400">If active, system posts this link comments instantly after publishing.</p>
                              </div>
                              <input
                                type="checkbox"
                                checked={wizardCommentEnabled}
                                onChange={(e) => setWizardCommentEnabled(e.target.checked)}
                                className="w-9 h-5 rounded-full text-indigo-650 bg-slate-900 border-slate-800 focus:ring-indigo-500 focus:ring-offset-slate-900 scale-125"
                              />
                            </div>

                            {/* Comment Input */}
                            {wizardCommentEnabled && (
                              <div className="space-y-4 text-slate-800 dark:text-slate-250 font-semibold">
                                
                                {/* Plan features limit warning check */}
                                {currentPlan === 'plan_free' ? (
                                  <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-150/40 dark:border-indigo-900/40 rounded-xl text-xs space-y-3">
                                    <div className="flex items-center gap-2">
                                      <Zap className="w-4 h-4 text-purple-650 animate-pulse" />
                                      <span className="font-bold text-slate-800 dark:text-slate-200">Claude AI Comment Variation Synthesizer</span>
                                    </div>
                                    <p className="text-[11px] text-slate-550 dark:text-slate-400 font-medium">
                                      Your current <strong>Free Starter</strong> plan lacks access to automated comment variations and publication delay limits. Upgrade to a premium plan to unlock it.
                                    </p>
                                    <button 
                                      type="button"
                                      onClick={() => {
                                        if (confirm('Navigate to subscriptions settings? Composing details will not be lost.')) {
                                          setCurrentScreen('subscription');
                                        }
                                      }}
                                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-755 text-white font-bold rounded-lg text-[10px] transition shadow"
                                    >
                                      Upgrade Plan Features
                                    </button>
                                  </div>
                                ) : (
                                  <div className="p-4 bg-purple-50/40 dark:bg-purple-950/20 border border-purple-150/40 dark:border-purple-900/40 rounded-xl text-xs space-y-4 text-slate-805 dark:text-slate-350">
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-purple-750 dark:text-purple-400 flex items-center gap-1.5">
                                        <Sparkles className="w-4 h-4 text-purple-500 animate-spin" /> Claude AI Comment Engine
                                      </span>
                                      <span className="px-1.5 py-0.5 rounded text-[8px] bg-purple-600 text-white font-bold uppercase tracking-wider">PRO API Active</span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Number of variations to synth</label>
                                        <select 
                                          value={firstCommentCount}
                                          onChange={(e) => setFirstCommentCount(parseInt(e.target.value))}
                                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded outline-none font-bold text-slate-800 dark:text-slate-205"
                                        >
                                          <option value="3">3 suggestions (Claude-3.5-Sonnet)</option>
                                          <option value="5">5 suggestions (Claude-3.5-Sonnet)</option>
                                          <option value="10">10 suggestions (Max limit)</option>
                                        </select>
                                      </div>

                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Publish Delay scheduler</label>
                                        <select 
                                          value={firstCommentDelay}
                                          onChange={(e) => setFirstCommentDelay(parseInt(e.target.value))}
                                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded outline-none font-bold text-slate-805 dark:text-slate-205"
                                        >
                                          <option value="0">0 minutes (Post immediately with video)</option>
                                          <option value="2">2 minutes queue spacing delay</option>
                                          <option value="5">5 minutes spacing delay (Recommended)</option>
                                          <option value="10">10 minutes anti-shadowban delay</option>
                                        </select>
                                      </div>
                                    </div>

                                    <div>
                                      <button
                                        type="button"
                                        disabled={isGeneratingComments}
                                        onClick={() => {
                                          setIsGeneratingComments(true);
                                          addToast('AI Engine Synthesizing', 'Claude is generating comments variations...', 'info');
                                          setTimeout(() => {
                                            setIsGeneratingComments(false);
                                            setCommentSuggestions([
                                              `👇 Click here for discount details coupon: https://shopwise.co/earlybird (Code: WIZARD26) 🎁`,
                                              `Grab this hot product deal coupon: https://shopwise.co/earlybird (Ships free to Jakarta & US) 🛍️`,
                                              `🔥 Get 30% off coupon code at checkout: https://shopwise.co/earlybird`
                                            ]);
                                            addToast('Variations Synthed', 'Successfully output 3 variations code.', 'success');
                                          }, 1000);
                                        }}
                                        className="w-full py-1.5 bg-purple-655 hover:bg-purple-750 text-white rounded-lg text-[10px] font-bold transition flex items-center justify-center gap-1.5"
                                      >
                                        <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                                        <span>{isGeneratingComments ? 'Connecting to Anthropic API...' : 'Synthesize variations with Claude'}</span>
                                      </button>
                                    </div>

                                    {commentSuggestions.length > 0 && (
                                      <div className="space-y-2 pt-1 animate-in zoom-in-95 duration-150">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase block">Select AI generated Variation Option:</label>
                                        <div className="space-y-2">
                                          {commentSuggestions.map((sug, idx) => (
                                            <div 
                                              key={idx}
                                              onClick={() => {
                                                setWizardFirstComment(sug);
                                                addToast('Variation Selected', `Drafted variation Option ${idx+1}.`, 'success');
                                              }}
                                              className={`p-2.5 rounded-lg border text-left cursor-pointer transition text-[11px] ${
                                                wizardFirstComment === sug
                                                  ? 'border-purple-600 bg-purple-50/20 dark:border-purple-500 dark:bg-purple-950/20'
                                                  : 'border-slate-205 bg-white dark:border-slate-855 dark:bg-slate-900 hover:border-slate-350 text-slate-805 dark:text-slate-300'
                                              }`}
                                            >
                                              <span className="font-bold text-purple-600 dark:text-purple-400 block text-[9px] mb-0.5">Variation {idx + 1}</span>
                                              <p className="text-slate-850 dark:text-slate-355 font-normal leading-relaxed">{sug}</p>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )}

                                <div className="space-y-2">
                                  <div className="flex justify-between items-center">
                                    <label className="text-xs font-bold text-slate-450 block uppercase">First Comment Content Draft</label>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setWizardFirstComment('👇 Grab the discount coupon link here: https://shopwise.co/earlybird (Active for first 100 orders only!) 🛍️✨');
                                        addToast('Preset Comment Loaded', 'Loaded affiliate links text', 'info');
                                      }}
                                      className="text-[10px] text-indigo-655 dark:text-indigo-400 hover:underline font-semibold"
                                    >
                                      Load affiliate template preset
                                    </button>
                                  </div>
                                  <textarea
                                    value={wizardFirstComment}
                                    onChange={(e) => setWizardFirstComment(e.target.value)}
                                    placeholder="Write your CTA message, affiliate coupon link, or details here..."
                                    className="w-full p-4 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-850 focus:border-indigo-500 rounded-2xl text-xs outline-none text-slate-805 dark:text-slate-200 h-28 font-medium font-mono"
                                  />
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="flex justify-between pt-6 border-t border-slate-100 dark:border-slate-850 max-w-2xl mx-auto">
                            <button
                              onClick={() => setWizardStep(3)}
                              className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-150 dark:hover:bg-slate-800 transition"
                            >
                              Back
                            </button>
                            <button
                              onClick={() => setWizardStep(5)}
                              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition inline-flex items-center gap-1"
                            >
                              <span>Proceed to Previews</span> <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 5: Preview Per Platform */}
                      {wizardStep === 5 && (
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                          <div className="text-center max-w-md mx-auto space-y-1">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Cross-Platform Previews</h3>
                            <p className="text-xs text-slate-500">Inspect device rendering mockup per platform channel tab before schedule dispatch.</p>
                          </div>

                          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
                            
                            {/* Platform preview selection tabs */}
                            <div className="lg:col-span-1 space-y-3 bg-slate-50 dark:bg-slate-950 p-5 rounded-2xl border border-slate-100 dark:border-slate-850">
                              <span className="text-xs font-bold text-slate-450 block uppercase">Social Channels Selected</span>
                              <div className="space-y-2">
                                {wizardPlatforms.map((plat) => (
                                  <div
                                    key={plat}
                                    onClick={() => setPreviewPlatform(plat)}
                                    className={`p-3 rounded-xl border text-xs cursor-pointer transition flex items-center justify-between ${
                                      previewPlatform === plat
                                        ? 'border-indigo-600 bg-indigo-50/20 dark:border-indigo-500 dark:bg-indigo-950/20'
                                        : 'border-slate-200 bg-white dark:border-slate-850 dark:bg-slate-900'
                                    }`}
                                  >
                                    <div className="flex items-center gap-2">
                                      {getPlatformIcon(plat, 4)}
                                      <span className="capitalize font-semibold">{plat} View</span>
                                    </div>
                                    <span className="text-[10px] text-slate-400">Ready</span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {/* Phone Mock rendering preview */}
                            <div className="lg:col-span-2 flex flex-col items-center">
                              
                              {/* iPhone Mock Wrapper */}
                              <div className="w-full max-w-[270px] aspect-[9/18.5] border-[6px] border-slate-950 dark:border-slate-800 rounded-[32px] bg-slate-950 relative overflow-hidden shadow-2xl">
                                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-950 rounded-b-2xl z-20 flex justify-center items-center">
                                  <span className="w-8 h-0.5 bg-slate-800 rounded-full"></span>
                                </div>

                                <div className="w-full h-full text-white overflow-y-auto pt-6 text-left relative text-xs">
                                  <div className="p-3 border-b border-white/10 flex items-center gap-2 bg-slate-900">
                                    <span className="font-bold text-[10px] capitalize">@{currentUser?.name.toLowerCase().replace(' ', '_') || 'shopwise'}</span>
                                  </div>

                                  <div className="w-full aspect-square bg-slate-850 relative">
                                    {wizardMedia && <img src={wizardMedia.url} alt="" className="w-full h-full object-cover" />}
                                  </div>

                                  {/* Actions */}
                                  <div className="p-2.5 flex justify-between text-base">
                                    <div className="flex gap-2.5">
                                      <span>❤️</span>
                                      <span>💬</span>
                                      <span>✈️</span>
                                    </div>
                                    <span>📥</span>
                                  </div>

                                  {/* Text details */}
                                  <div className="px-3 pb-4 space-y-1.5 text-[10px] leading-relaxed">
                                    <p>
                                      <span className="font-bold mr-1">@{currentUser?.name.toLowerCase().replace(' ', '_') || 'shopwise'}</span>
                                      {wizardCaption || 'No caption configured.'}
                                    </p>
                                    {wizardCommentEnabled && wizardFirstComment && (
                                      <div className="p-2 bg-white/5 border border-white/10 rounded-lg text-[9px] mt-1.5">
                                        <span className="font-bold block text-[8px] text-indigo-400">📌 First Comment Pin:</span>
                                        <p className="text-slate-350">{wizardFirstComment}</p>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-between pt-6 border-t border-slate-100 dark:border-slate-850 max-w-5xl mx-auto">
                            <button
                              onClick={() => setWizardStep(4)}
                              className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-150 dark:hover:bg-slate-800 transition"
                            >
                              Back
                            </button>
                            <button
                              onClick={() => setWizardStep(6)}
                              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-md transition inline-flex items-center gap-1"
                            >
                              <span>Proceed to Scheduling</span> <ChevronRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* STEP 6: Schedule Post options */}
                      {wizardStep === 6 && (
                        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
                          <div className="text-center max-w-md mx-auto space-y-1">
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Schedule Dispatch Options</h3>
                            <p className="text-xs text-slate-500">Dispatch instantly to active workers queue, add to default spacing slots, or pick a custom date.</p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto pt-4">
                            {[
                              { type: 'now' as const, title: 'Publish Instantly Now', desc: 'Push directly to Redis queue pipeline. Worker dispatches immediately.', badge: 'Immediate' },
                              { type: 'queue' as const, title: 'Add to System Queue Slot', desc: 'Finds the next empty automation time slot inside scheduler queue.', badge: 'Optimized Time' },
                              { type: 'future' as const, title: 'Select Specific Date/Time', desc: 'Specify calendar date and minute intervals for publication.', badge: 'Manual' }
                            ].map((item) => (
                              <div
                                key={item.type}
                                onClick={() => setWizardScheduledType(item.type)}
                                className={`p-5 rounded-2xl border text-left cursor-pointer transition flex flex-col justify-between space-y-4 ${
                                  wizardScheduledType === item.type
                                    ? 'border-indigo-650 bg-indigo-50/20 dark:border-indigo-500 dark:bg-indigo-950/20'
                                    : 'border-slate-200 bg-white dark:border-slate-850 dark:bg-slate-900 hover:border-slate-350 dark:hover:border-slate-800'
                                }`}
                              >
                                <div className="flex justify-between items-center">
                                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                    wizardScheduledType === item.type ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-650 dark:bg-slate-800'
                                  }`}>{item.badge}</span>
                                  <input type="radio" checked={wizardScheduledType === item.type} readOnly className="text-indigo-600 focus:ring-indigo-500" />
                                </div>
                                <div className="space-y-1">
                                  <h4 className="font-bold text-xs text-slate-850 dark:text-slate-200">{item.title}</h4>
                                  <p className="text-[10px] text-slate-450 leading-relaxed">{item.desc}</p>
                                </div>
                              </div>
                            ))}
                          </div>

                          {/* Specific Date & Timezone selector block */}
                          {wizardScheduledType === 'future' && (
                            <div className="p-5 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl max-w-xl mx-auto space-y-4 animate-in slide-in-from-top-4 duration-150 text-xs font-semibold text-slate-805 dark:text-slate-350">
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <CalendarDays className="w-4 h-4 text-indigo-500" />
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Scheduled Publication Date</span>
                                  </div>
                                  <input
                                    type="text"
                                    value={wizardScheduledTime}
                                    onChange={(e) => setWizardScheduledTime(e.target.value)}
                                    className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-lg text-xs font-mono font-bold outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-200"
                                  />
                                </div>

                                <div className="space-y-1">
                                  <div className="flex items-center gap-2 mb-1">
                                    <Globe className="w-4 h-4 text-purple-500" />
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">Target Timezone</span>
                                  </div>
                                  <select
                                    value={wizardScheduledTimezone}
                                    onChange={(e) => {
                                      setWizardScheduledTimezone(e.target.value);
                                      addToast('Timezone Adjusted', `Queue slots aligned to ${e.target.value}`, 'info');
                                    }}
                                    className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-205 dark:border-slate-800 rounded-lg text-xs font-semibold outline-none focus:border-indigo-500 text-slate-800 dark:text-slate-200"
                                  >
                                    <option value="Asia/Jakarta">Asia/Jakarta (UTC+07:00) 🇮🇩</option>
                                    <option value="Asia/Singapore">Asia/Singapore (UTC+08:00) 🇸🇬</option>
                                    <option value="America/New_York">America/New_York (UTC-05:00) 🇺🇸</option>
                                    <option value="Europe/London">Europe/London (UTC+00:00) 🇬🇧</option>
                                    <option value="UTC">UTC (Coordinated Universal Time)</option>
                                  </select>
                                </div>
                              </div>

                              {/* UTC Live Preview Details */}
                              <div className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-850 rounded-xl space-y-1">
                                <div className="flex justify-between items-center text-[10px] text-slate-400">
                                  <span>Simulated Worker UTC Run:</span>
                                  <span className="font-bold text-slate-800 dark:text-slate-200">Aligned</span>
                                </div>
                                <div className="flex justify-between items-center font-mono">
                                  <span className="text-slate-400">Workspace time:</span>
                                  <span className="text-slate-800 dark:text-slate-200 font-bold">{wizardScheduledTime} ({wizardScheduledTimezone.split('/')[1] || wizardScheduledTimezone})</span>
                                </div>
                                <div className="flex justify-between items-center font-mono">
                                  <span className="text-slate-400">UTC System Time:</span>
                                  <span className="text-indigo-650 dark:text-indigo-400 font-bold">
                                    {(() => {
                                      try {
                                        // Simple preview offset simulation
                                        const hoursDiff = 
                                          wizardScheduledTimezone === 'Asia/Jakarta' ? 7 :
                                          wizardScheduledTimezone === 'Asia/Singapore' ? 8 :
                                          wizardScheduledTimezone === 'America/New_York' ? -5 :
                                          wizardScheduledTimezone === 'Europe/London' ? 0 : 0;
                                        
                                        const datePart = wizardScheduledTime.split(' ')[0];
                                        const timePart = wizardScheduledTime.split(' ')[1] || '00:00';
                                        const [h, m] = timePart.split(':').map(Number);
                                        
                                        let utcHour = h - hoursDiff;
                                        let dayOffset = 0;
                                        if (utcHour < 0) {
                                          utcHour += 24;
                                          dayOffset = -1;
                                        } else if (utcHour >= 24) {
                                          utcHour -= 24;
                                          dayOffset = 1;
                                        }
                                        
                                        const utcHourStr = utcHour.toString().padStart(2, '0');
                                        return `${datePart} ${utcHourStr}:${m.toString().padStart(2, '0')} UTC (Offset ${hoursDiff >= 0 ? '+' + hoursDiff : hoursDiff}h)`;
                                      } catch (err) {
                                        return `${wizardScheduledTime} UTC`;
                                      }
                                    })()}
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}

                          <div className="flex justify-between pt-6 border-t border-slate-100 dark:border-slate-850 max-w-4xl mx-auto">
                            <button
                              onClick={() => setWizardStep(5)}
                              className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-150 dark:hover:bg-slate-800 transition"
                            >
                              Back
                            </button>
                            <button
                              onClick={handleFinishWizard}
                              className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-bold rounded-xl shadow-md transition inline-flex items-center gap-1"
                            >
                              <Check className="w-4 h-4" />
                              <span>{wizardScheduledType === 'now' ? 'Dispatch Post Now' : 'Schedule Queue Post'}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* --- 18. SCHEDULE SUCCESS --- */}
                  {currentScreen === 'wizard-success' && (
                    <div className="max-w-md mx-auto py-12 text-center space-y-6">
                      <div className="w-20 h-20 bg-green-50 dark:bg-green-950/40 text-green-500 dark:text-green-400 rounded-full flex items-center justify-center mx-auto border-2 border-green-200 dark:border-green-900 animate-in zoom-in duration-200">
                        <CheckCircle2 className="w-10 h-10 stroke-[2.5]" />
                      </div>

                      <div className="space-y-2">
                        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Post Dispatched Successfully!</h2>
                        <p className="text-xs text-slate-500 px-4">
                          The media file was uploaded, meta information extracted, and the jobs enqueued in the Redis server.
                        </p>
                      </div>

                      <div className="p-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl text-left text-xs space-y-2">
                        <span className="font-semibold text-slate-400 block uppercase">Schedule Summary</span>
                        <div className="flex justify-between border-b border-slate-50 dark:border-slate-850 pb-1">
                          <span className="text-slate-500">Destination Social Channels:</span>
                          <div className="flex gap-1">
                            {wizardPlatforms.map(p => <span key={p} className="scale-75 -mx-0.5">{getPlatformIcon(p)}</span>)}
                          </div>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-500">Target Time Slot:</span>
                          <span className="font-mono font-bold text-slate-850 dark:text-slate-250">
                            {wizardScheduledType === 'now' ? 'Immediate dispatch run' : wizardScheduledTime}
                          </span>
                        </div>
                      </div>

                      <div className="flex gap-3">
                        <button
                          onClick={() => setCurrentScreen('dashboard')}
                          className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-300 text-xs font-semibold rounded-xl transition"
                        >
                          Go to Dashboard
                        </button>
                        <button
                          onClick={handleStartCreatePost}
                          className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl transition shadow-md shadow-indigo-600/20"
                        >
                          Create Another Post
                        </button>
                      </div>
                    </div>
                  )}

                  {/* --- 19. USAGE DASHBOARD --- */}
                  {currentScreen === 'usage' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Workspace Usage Limits</h1>
                          <p className="text-slate-500 dark:text-slate-400 text-sm">Monitor storage quotas, AI caption requests usage, and social slots details.</p>
                        </div>
                      </div>

                      {/* Quota details cards */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* Storage card */}
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-450 block uppercase">Media Storage Consumption</span>
                            <span className="text-xs font-bold text-slate-900 dark:text-white">56.4 MB / {currentPlan === 'plan_free' ? '50 MB' : '2 GB'}</span>
                          </div>

                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-3.5 rounded-full overflow-hidden relative">
                            <div 
                              style={{ width: `${currentPlan === 'plan_free' ? 100 : 2.8}%` }}
                              className={`h-full rounded-full ${currentPlan === 'plan_free' ? 'bg-red-500' : 'bg-indigo-650'}`}
                            />
                          </div>

                          {currentPlan === 'plan_free' && (
                            <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200/50 dark:border-red-900/50 rounded-xl flex gap-2 text-xs text-red-800 dark:text-red-300">
                              <AlertTriangle className="w-4 h-4 shrink-0 text-red-600" />
                              <p className="text-[11px] leading-snug">
                                **Storage Limit Exceeded!** You are using 56.4 MB of your 50 MB Free tier allocation. Future video clip uploads will fail.
                              </p>
                            </div>
                          )}

                          <button onClick={() => handleUpgradePlan('plan_creator')} className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-bold text-slate-700 dark:text-slate-300 rounded-xl transition">
                            Expand Storage Allowance
                          </button>
                        </div>

                        {/* AI requests card */}
                        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold text-slate-450 block uppercase">AI Caption API Requests</span>
                            <span className="text-xs font-bold text-slate-900 dark:text-white">4 / {currentPlan === 'plan_free' ? '5' : '100'} calls</span>
                          </div>

                          <div className="w-full bg-slate-100 dark:bg-slate-800 h-3.5 rounded-full overflow-hidden relative">
                            <div 
                              style={{ width: `${currentPlan === 'plan_free' ? 80 : 4}%` }}
                              className="h-full bg-purple-650 rounded-full"
                            />
                          </div>

                          <div className="p-3 bg-indigo-50/50 dark:bg-indigo-950/20 rounded-xl text-xs text-indigo-900 dark:text-indigo-300">
                            <p className="text-[11px]">Limits reset on July 1st, 2026. Pro captions are powered by Anthropic Claude Sonnet API.</p>
                          </div>

                          <button onClick={() => handleUpgradePlan('plan_creator')} className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-xs font-bold text-slate-700 dark:text-slate-300 rounded-xl transition">
                            Unlock Unlimited AI Captions
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* --- 20. SUBSCRIPTION MANAGEMENT --- */}
                  {currentScreen === 'subscription' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Subscription Management</h1>
                          <p className="text-slate-500 dark:text-slate-400 text-sm">Review available premium SaaS tiers, compare features checklists, and upgrade billing.</p>
                        </div>
                      </div>

                      {/* Pricing Tier Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {PLANS.map((plan) => {
                          const isActive = plan.id === currentPlan;
                          return (
                            <div
                              key={plan.id}
                              className={`bg-white dark:bg-slate-900 rounded-2xl border p-6 flex flex-col justify-between relative overflow-hidden shadow-sm ${
                                isActive
                                  ? 'border-indigo-650 ring-2 ring-indigo-500/20'
                                  : 'border-slate-250 dark:border-slate-850'
                              }`}
                            >
                              {plan.popular && (
                                <span className="absolute top-3 right-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-[9px] px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">
                                  Popular
                                </span>
                              )}

                              <div className="space-y-4">
                                <div>
                                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base">{plan.name}</h3>
                                  <p className="text-xs text-slate-500 mt-1">{plan.description}</p>
                                </div>

                                <div className="flex items-baseline space-x-1">
                                  <span className="text-3xl font-black text-slate-900 dark:text-white">{getPlanPrice(plan.id)}</span>
                                  <span className="text-slate-500 text-xs font-semibold">/{plan.period}</span>
                                </div>

                                <div className="border-t border-slate-100 dark:border-slate-850 pt-4 space-y-2">
                                  {plan.features.map((f, idx) => (
                                    <div key={idx} className="flex items-start gap-2 text-xs">
                                      <span className={f.active ? 'text-green-500 shrink-0' : 'text-slate-300 dark:text-slate-700 shrink-0'}>
                                        {f.active ? '✓' : '✕'}
                                      </span>
                                      <span className={f.active ? 'text-slate-700 dark:text-slate-300' : 'text-slate-400 line-through decoration-slate-300 dark:decoration-slate-800'}>
                                        {f.text}
                                      </span>
                                    </div>
                                  ))}
                                </div>
                              </div>

                              <button
                                disabled={plan.comingSoon}
                                onClick={() => {
                                  if (isActive) return;
                                  handleUpgradePlan(plan.id);
                                }}
                                className={`w-full py-2.5 mt-6 text-xs font-semibold rounded-xl transition ${
                                  isActive
                                    ? 'bg-green-500 text-white cursor-default'
                                    : plan.comingSoon
                                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed dark:bg-slate-850'
                                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-600/10'
                                }`}
                              >
                                {isActive ? 'Current active Plan' : plan.cta}
                              </button>
                            </div>
                          );
                        })}
                      </div>

                      {/* Localized Checkout Simulation Modal */}
                      {upgradeModalOpen && (
                        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-45">
                          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl animate-in fade-in zoom-in-95 duration-150 text-slate-800 dark:text-white">
                            <div className="p-6 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center">
                              <div className="flex items-center gap-2">
                                <DollarSign className="w-5 h-5 text-indigo-500" />
                                <h3 className="font-bold text-slate-900 dark:text-white">
                                  {workspaceSettings.country === 'Indonesia' ? 'Midtrans / Xendit Gateway' : 'Paddle / Lemon Squeezy Merchant Checkout'}
                                </h3>
                              </div>
                              <button onClick={() => setUpgradeModalOpen(false)} className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg text-slate-500">
                                <X className="w-4 h-4" />
                              </button>
                            </div>

                            {checkoutStep === 1 && (
                              <div className="p-6 space-y-4">
                                <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-xl border border-slate-100 dark:border-slate-850">
                                  <span className="text-[10px] text-slate-400 uppercase tracking-wide block">Selected plan</span>
                                  <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-1 capitalize">{ADMIN_PLANS.find(p=>p.id===selectedCheckoutPlan)?.name} subscription</h4>
                                  <div className="flex items-baseline gap-1 mt-1">
                                    <span className="text-xl font-extrabold text-indigo-650 dark:text-indigo-400">{getPlanPrice(selectedCheckoutPlan)}</span>
                                    <span className="text-xs text-slate-400">/ month ({workspaceSettings.country === 'Indonesia' ? 'IDR Localization' : 'USD Billing'})</span>
                                  </div>
                                </div>

                                {workspaceSettings.country === 'Indonesia' ? (
                                  <div className="space-y-3">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Pilih Metode Pembayaran (Indonesia Only)</span>
                                    <div className="grid grid-cols-2 gap-2">
                                      <button className="p-2 border border-indigo-550 bg-indigo-50/20 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-400 rounded-xl text-left text-xs font-semibold">
                                        🏦 Xendit Virtual Account
                                        <span className="block text-[8px] text-slate-455">BCA, Mandiri, BNI</span>
                                      </button>
                                      <button className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl text-left text-xs font-semibold hover:border-slate-350 dark:hover:border-slate-750">
                                        📱 Midtrans QRIS / GoPay
                                        <span className="block text-[8px] text-slate-455">Scan QR code instantly</span>
                                      </button>
                                    </div>
                                    <div className="space-y-1 pt-1">
                                      <label className="text-[10px] font-bold text-slate-400 uppercase">Nama Lengkap Pembayar</label>
                                      <input type="text" defaultValue="Nono Cahyono" className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs outline-none" />
                                    </div>
                                  </div>
                                ) : (
                                  <div className="space-y-3">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase block">Choose Checkout Provider (International)</span>
                                    <div className="grid grid-cols-2 gap-2">
                                      <button className="p-2 border border-indigo-550 bg-indigo-50/20 dark:bg-indigo-950/20 text-indigo-650 dark:text-indigo-400 rounded-xl text-left text-xs font-semibold">
                                        💳 Paddle Checkout
                                        <span className="block text-[8px] text-slate-455">Credit Card & VAT</span>
                                      </button>
                                      <button className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl text-left text-xs font-semibold hover:border-slate-350 dark:hover:border-slate-750">
                                        🍋 Lemon Squeezy PayPal
                                        <span className="block text-[8px] text-slate-455">One-click Paypal checkout</span>
                                      </button>
                                    </div>
                                    <div className="space-y-2 pt-1">
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Cardholder Name</label>
                                        <input type="text" defaultValue="Nono Cahyono" className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs outline-none" />
                                      </div>
                                      <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase">Credit Card Details</label>
                                        <input type="text" placeholder="4111 2222 3333 4444" className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg text-xs outline-none font-mono" />
                                      </div>
                                    </div>
                                  </div>
                                )}

                                <button
                                  onClick={handleProcessUpgrade}
                                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold transition shadow-md shadow-indigo-600/20"
                                >
                                  {workspaceSettings.country === 'Indonesia' ? 'Bayar Sekarang via Midtrans/Xendit' : 'Authorize Secure Charge via Paddle'}
                                </button>
                              </div>
                            )}

                            {checkoutStep === 2 && (
                              <div className="p-6 py-10 text-center space-y-4">
                                <div className="w-12 h-12 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin mx-auto" />
                                <h4 className="font-bold text-sm">Processing Checkout Payment...</h4>
                                <p className="text-xs text-slate-400">Connecting to secure gateway. Do not reload page.</p>
                              </div>
                            )}

                            {checkoutStep === 3 && (
                              <div className="p-6 text-center space-y-4">
                                <div className="w-16 h-16 bg-green-50 dark:bg-green-950/40 text-green-500 rounded-full flex items-center justify-center mx-auto border border-green-200 dark:border-green-900">
                                  <Check className="w-8 h-8" />
                                </div>
                                <h4 className="font-bold text-slate-900 dark:text-white">Upgrade success!</h4>
                                <p className="text-xs text-slate-400">Welcome to Creator tier limits. Your workspace has been expanded instantly.</p>
                                <button onClick={() => setUpgradeModalOpen(false)} className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-350 text-xs font-bold rounded-xl transition">
                                  Close billing receipt
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* --- 21. SETTINGS CONTROL --- */}
                  {currentScreen === 'settings' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Workspace Settings</h1>
                          <p className="text-slate-500 dark:text-slate-400 text-sm">Adjust developer APIs endpoints, configure billing details, and edit profiles.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        
                        {/* Settings Sub-navigation Tabs */}
                        <div className="lg:col-span-1 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col space-y-1">
                          {[
                            { id: 'profile', label: 'User Profile' },
                            { id: 'workspace', label: 'Workspace Settings' },
                            { id: 'security', label: 'Security & Encryption' },
                            { id: 'developers', label: 'Developer Webhooks' }
                          ].map((t) => (
                            <button
                              key={t.id}
                              onClick={() => setActiveSettingsTab(t.id)}
                              className={`w-full text-left px-3 py-2 rounded-xl text-xs font-semibold transition ${
                                activeSettingsTab === t.id
                                  ? 'bg-indigo-550 text-indigo-650 dark:bg-indigo-950/40 dark:text-indigo-400'
                                  : 'text-slate-550 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800/50'
                              }`}
                            >
                              {t.label}
                            </button>
                          ))}
                        </div>

                        {/* Settings view content */}
                        <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                          
                          {activeSettingsTab === 'workspace' && (
                            <form 
                              onSubmit={(e) => { 
                                e.preventDefault(); 
                                addToast('Workspace Saved', 'Workspace localization settings saved successfully.', 'success'); 
                                
                                const log: ActivityLog = {
                                  id: `log_ws_${Math.random().toString(36).substring(2, 9)}`,
                                  timestamp: 'Just now',
                                  user: currentUser?.name || 'Nono Cahyono',
                                  action: 'SETTINGS UPDATE',
                                  details: `Updated workspace settings: country=${workspaceSettings.country}, timezone=${workspaceSettings.timezone}, currency=${workspaceSettings.currency}, language=${workspaceSettings.language}`,
                                  status: 'success'
                                };
                                setActivityLogs(prev => [log, ...prev]);
                              }} 
                              className="space-y-6 text-xs font-semibold"
                            >
                              <div>
                                <h3 className="font-bold text-sm text-slate-900 dark:text-white block border-b border-slate-50 dark:border-slate-850 pb-2">Workspace Settings</h3>
                                <p className="text-[11px] text-slate-400 font-medium mt-1">Configure default timezone, currency, date formatting, and payment region rules.</p>
                              </div>
                              
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                                    Country Region {workspaceSettings.isCountryLocked && <span className="text-red-500 font-normal">🔒 Locked</span>}
                                  </label>
                                  <select 
                                    value={workspaceSettings.country}
                                    disabled={workspaceSettings.isCountryLocked}
                                    onChange={(e) => {
                                      const country = e.target.value;
                                      const currency = country === 'Indonesia' ? 'IDR' : 'USD';
                                      setWorkspaceSettings(prev => ({
                                        ...prev,
                                        country,
                                        currency
                                      }));
                                      addToast('Region Switcher', `Set currency to ${currency} and payment providers to ${country === 'Indonesia' ? 'Midtrans/Xendit' : 'Paddle/Lemon Squeezy'}.`, 'info');
                                    }}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:border-indigo-500 disabled:opacity-65"
                                  >
                                    <option value="Indonesia">Indonesia</option>
                                    <option value="United States">United States (International)</option>
                                    <option value="Singapore">Singapore (International)</option>
                                    <option value="Japan">Japan (International)</option>
                                  </select>
                                  {workspaceSettings.isCountryLocked ? (
                                    <span className="text-[9px] text-amber-500 block font-normal">🔒 Tax region locked after first billing transaction.</span>
                                  ) : (
                                    <span className="text-[9px] text-slate-400 block font-normal">Locks currency to IDR / USD & payment gateways. Lock triggers on payment.</span>
                                  )}
                                </div>

                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase">Billing Currency</label>
                                  <input 
                                    type="text" 
                                    value={workspaceSettings.currency === 'IDR' ? 'IDR (Rp)' : 'USD ($)'}
                                    disabled 
                                    className="w-full px-3 py-2 bg-slate-100 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 rounded-lg outline-none opacity-70 font-bold"
                                  />
                                  <span className="text-[9px] text-slate-400 block font-normal">Automatic conversion: IDR for Indonesia, USD for other regions.</span>
                                </div>

                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase">Default Timezone</label>
                                  <select 
                                    value={workspaceSettings.timezone}
                                    onChange={(e) => {
                                      const tz = e.target.value;
                                      setWorkspaceSettings(prev => ({ ...prev, timezone: tz }));
                                      setWizardScheduledTimezone(tz);
                                    }}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:border-indigo-500"
                                  >
                                    <option value="Asia/Jakarta">Asia/Jakarta (UTC+7)</option>
                                    <option value="America/New_York">America/New_York (UTC-5)</option>
                                    <option value="Europe/London">Europe/London (UTC+0)</option>
                                    <option value="Asia/Singapore">Asia/Singapore (UTC+8)</option>
                                  </select>
                                </div>

                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase">Workspace Language</label>
                                  <select 
                                    value={workspaceSettings.language}
                                    onChange={(e) => setWorkspaceSettings(prev => ({ ...prev, language: e.target.value }))}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:border-indigo-500"
                                  >
                                    <option value="id">Bahasa Indonesia</option>
                                    <option value="en">English (US)</option>
                                    <option value="es">Español</option>
                                    <option value="ja">日本語</option>
                                  </select>
                                </div>

                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase">Date Format</label>
                                  <select 
                                    value={workspaceSettings.dateFormat}
                                    onChange={(e) => setWorkspaceSettings(prev => ({ ...prev, dateFormat: e.target.value }))}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:border-indigo-500"
                                  >
                                    <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                                    <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                                    <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                                  </select>
                                </div>

                                <div className="space-y-1.5">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase">Week Starts On</label>
                                  <select 
                                    value={workspaceSettings.weekStartDay}
                                    onChange={(e) => setWorkspaceSettings(prev => ({ ...prev, weekStartDay: e.target.value }))}
                                    className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:border-indigo-500"
                                  >
                                    <option value="Monday">Monday</option>
                                    <option value="Sunday">Sunday</option>
                                  </select>
                                </div>
                              </div>

                              <div className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-xl space-y-2">
                                <span className="font-bold text-slate-850 dark:text-slate-200 block text-xs">Payment Gateway Integration Routing:</span>
                                <div className="flex gap-4 flex-wrap text-[11px] font-normal text-slate-650 dark:text-slate-400">
                                  {workspaceSettings.country === 'Indonesia' ? (
                                    <>
                                      <div className="flex items-center gap-1.5"><span className="text-green-500 font-bold">✓</span> Midtrans Gateway (Live QRIS)</div>
                                      <div className="flex items-center gap-1.5"><span className="text-green-500 font-bold">✓</span> Xendit Gateway (Live VA APIs)</div>
                                      <div className="flex items-center gap-1.5 text-slate-400 line-through">Paddle Checkout (Ineligible)</div>
                                      <div className="flex items-center gap-1.5 text-slate-400 line-through">Lemon Squeezy (Ineligible)</div>
                                    </>
                                  ) : (
                                    <>
                                      <div className="flex items-center gap-1.5 text-slate-400 line-through">Midtrans Gateway (Ineligible)</div>
                                      <div className="flex items-center gap-1.5 text-slate-400 line-through">Xendit Gateway (Ineligible)</div>
                                      <div className="flex items-center gap-1.5"><span className="text-green-500 font-bold">✓</span> Paddle Checkout (Live Card API)</div>
                                      <div className="flex items-center gap-1.5"><span className="text-green-500 font-bold">✓</span> Lemon Squeezy (Live Merchant)</div>
                                    </>
                                  )}
                                </div>
                              </div>

                              <div className="flex justify-end gap-3 border-t border-slate-100 dark:border-slate-850 pt-4">
                                <button type="submit" className="px-5 py-2 bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl font-bold transition shadow-md shadow-indigo-600/10">
                                  Save Workspace Configuration
                                </button>
                              </div>
                            </form>
                          )}

                          {activeSettingsTab === 'profile' && (
                            <form onSubmit={(e) => { e.preventDefault(); addToast('Settings Saved', 'Profile settings updated.', 'success'); }} className="space-y-4 text-xs font-semibold">
                              <h3 className="font-bold text-sm text-slate-900 dark:text-white block mb-4 border-b border-slate-50 dark:border-slate-850 pb-2">Profile Information</h3>
                              
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase">First / Last name</label>
                                  <input type="text" defaultValue="Nono Cahyono" className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:border-indigo-500" />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase">Work timezone</label>
                                  <select defaultValue="Asia/Jakarta" className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:border-indigo-500">
                                    <option value="Asia/Jakarta">Jakarta (GMT+07:00)</option>
                                    <option value="America/New_York">New York (EST)</option>
                                    <option value="Europe/London">London (GMT)</option>
                                  </select>
                                </div>
                              </div>

                              <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-400 uppercase">Workplace Email Address</label>
                                <input type="email" defaultValue="creator@contentpilot.ai" className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none focus:border-indigo-500" />
                              </div>

                              <button type="submit" className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold transition shadow-sm">
                                Save Profile Changes
                              </button>
                            </form>
                          )}

                          {activeSettingsTab === 'security' && (
                            <div className="space-y-4 text-xs">
                              <h3 className="font-bold text-sm text-slate-900 dark:text-white block border-b border-slate-50 dark:border-slate-850 pb-2">Developer Token Encryption</h3>
                              
                              <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/20 border border-indigo-150/50 dark:border-indigo-900/30 rounded-xl space-y-2">
                                <span className="font-bold text-indigo-700 dark:text-indigo-400">OAuth Database Guard:</span>
                                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-350">
                                  All refresh tokens for Facebook, X, TikTok, and YouTube channels are encrypted at rest using AES-256 GCM logic.
                                </p>
                              </div>

                              <button onClick={() => addToast('Encryption Key Rotated', 'Regenerated GCM secrets block.', 'success')} className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-350 border border-slate-200 dark:border-slate-800 rounded-xl font-bold transition flex items-center gap-1.5">
                                <RefreshCw className="w-3.5 h-3.5" />
                                <span>Rotate Token Encryption Keys</span>
                              </button>
                            </div>
                          )}

                          {activeSettingsTab === 'developers' && (
                            <div className="space-y-4 text-xs font-semibold">
                              <h3 className="font-bold text-sm text-slate-900 dark:text-white block border-b border-slate-50 dark:border-slate-850 pb-2">Webhook endpoints</h3>
                              <p className="text-[11px] text-slate-400 font-medium">Get notifications about queue post failure run instantly in your developer channel.</p>

                              <div className="space-y-3.5">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase">Target webhook endpoint URL</label>
                                  <input type="text" placeholder="https://api.mybrand.co/webhooks/contentpilot" className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none font-mono text-[10px]" />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-bold text-slate-400 uppercase">Webhook Secret Key</label>
                                  <div className="p-2.5 bg-slate-950 text-slate-400 font-mono text-[10px] rounded-lg border border-slate-800 flex justify-between items-center">
                                    <span>whsec_Kjhg8934Lkjhsdf09312</span>
                                    <button onClick={() => { navigator.clipboard.writeText('whsec_Kjhg8934Lkjhsdf09312'); addToast('Copied', 'Webhook Secret copied to clipboard', 'info'); }} className="text-indigo-400 font-bold hover:underline">Copy</button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* --- 22. AUDIT / ACTIVITY LOGS --- */}
                  {currentScreen === 'activity-logs' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <div>
                          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Workspace Operations Audit</h1>
                          <p className="text-slate-500 dark:text-slate-400 text-sm">Browse security handshakes, client updates, and dispatcher responses.</p>
                        </div>
                      </div>

                      {/* Log view component */}
                      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
                        <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center flex-wrap gap-4">
                          <input type="text" placeholder="Search logs details..." className="px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-lg text-xs outline-none focus:border-indigo-500 max-w-xs w-full" />
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                                <th className="p-4">Timestamp</th>
                                <th className="p-4">User</th>
                                <th className="p-4">Action</th>
                                <th className="p-4">Operation Description</th>
                                <th className="p-4">Badge</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                              {activityLogs.map((log) => (
                                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-850/30 transition text-slate-700 dark:text-slate-350">
                                  <td className="p-4 font-mono text-[10px] text-slate-400">{log.timestamp}</td>
                                  <td className="p-4 font-semibold text-slate-800 dark:text-slate-250">{log.user}</td>
                                  <td className="p-4 font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px]">{log.action}</td>
                                  <td className="p-4 text-slate-500 dark:text-slate-400">{log.details}</td>
                                  <td className="p-4">
                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                      log.status === 'success' ? 'bg-green-100 text-green-800 dark:bg-green-950 dark:text-green-300' :
                                      log.status === 'error' ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300' :
                                      log.status === 'warning' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                                      'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                    }`}>{log.status}</span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* --- 23. SUPERADMIN PORTAL --- */}
                  {currentScreen === 'admin' && (
                    <div className="space-y-6">
                      <div className="flex justify-between items-center flex-wrap gap-4">
                        <div>
                          <div className="flex items-center gap-2">
                            <ShieldCheck className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">Superadmin Portal</h1>
                            <span className="px-2 py-0.5 text-[9px] font-bold bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-300 rounded border border-purple-200 dark:border-purple-900 uppercase">System Root Console</span>
                          </div>
                          <p className="text-slate-550 dark:text-slate-400 text-sm mt-1">Configure global plan limits, localization pricing currencies, AI API credential tokens, and fraud prevention settings.</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
                        {/* Sub tabs nav */}
                        <div className="lg:col-span-1 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col space-y-1">
                          {[
                            { id: 'plans', label: 'Plan Configurations', desc: 'Configure pricing & quotas' },
                            { id: 'payments', label: 'Payment Gateways', desc: 'Midtrans, Paddle, etc.' },
                            { id: 'ai-api', label: 'AI API Configurations', desc: 'Claude & Gemini keys' },
                            { id: 'fraud', label: 'Fraud Detection Logs', desc: 'Region hopping audits' }
                          ].map((t) => (
                            <button
                              key={t.id}
                              onClick={() => setAdminActiveTab(t.id)}
                              className={`w-full text-left p-3 rounded-xl transition flex flex-col ${
                                adminActiveTab === t.id
                                  ? 'bg-purple-550/10 text-purple-750 dark:bg-purple-950/40 dark:text-purple-400 border border-purple-100 dark:border-purple-900/50'
                                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/40'
                              }`}
                            >
                              <span className="text-xs font-bold">{t.label}</span>
                              <span className="text-[9px] opacity-80 font-normal">{t.desc}</span>
                            </button>
                          ))}
                        </div>

                        {/* Content */}
                        <div className="lg:col-span-3 bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
                          
                          {/* TAB 1: PLAN MANAGEMENT */}
                          {adminActiveTab === 'plans' && (
                            <div className="space-y-6">
                              <div className="flex justify-between items-center border-b border-slate-50 dark:border-slate-850 pb-3">
                                <div>
                                  <h3 className="font-bold text-base text-slate-900 dark:text-white">Plan Management & Localized Quotas</h3>
                                  <p className="text-[11px] text-slate-400 font-medium">Control subscription feature unlocks, allowed account limits, and dual currency settings.</p>
                                </div>
                                <button 
                                  onClick={() => addToast('Plan Config Reset', 'Restored default blueprint settings.', 'info')}
                                  className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-150 dark:hover:bg-slate-800 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-350 transition"
                                >
                                  Reset Defaults
                                </button>
                              </div>

                              <div className="space-y-4">
                                {adminPlans.map((plan) => (
                                  <div key={plan.id} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl space-y-3">
                                    <div className="flex justify-between items-start flex-wrap gap-2">
                                      <div>
                                        <span className="text-xs font-bold text-slate-900 dark:text-white uppercase tracking-wider">{plan.name}</span>
                                        <p className="text-[10px] text-slate-400 font-normal">{plan.description}</p>
                                      </div>
                                      <span className="px-2 py-0.5 rounded text-[8px] bg-slate-200 dark:bg-slate-800 font-bold text-slate-700 dark:text-slate-300 font-mono uppercase">{plan.id}</span>
                                    </div>

                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-semibold pt-1">
                                      <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400 uppercase">Price (USD)</label>
                                        <div className="flex items-center gap-1">
                                          <span className="text-slate-500 font-mono">$</span>
                                          <input 
                                            type="number" 
                                            value={plan.priceUsd} 
                                            onChange={(e) => {
                                              const val = parseFloat(e.target.value) || 0;
                                              setAdminPlans(prev => prev.map(p => p.id === plan.id ? { ...p, priceUsd: val } : p));
                                            }}
                                            className="w-full px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded font-mono font-bold outline-none"
                                          />
                                        </div>
                                      </div>

                                      <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400 uppercase">Price (IDR / Rupiah)</label>
                                        <div className="flex items-center gap-1">
                                          <span className="text-slate-500 font-mono">Rp</span>
                                          <input 
                                            type="number" 
                                            value={plan.priceIdr} 
                                            onChange={(e) => {
                                              const val = parseFloat(e.target.value) || 0;
                                              setAdminPlans(prev => prev.map(p => p.id === plan.id ? { ...p, priceIdr: val } : p));
                                            }}
                                            className="w-full px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-805 rounded font-mono font-bold outline-none"
                                          />
                                        </div>
                                      </div>

                                      <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400 uppercase">Max Account Slots</label>
                                        <input 
                                          type="number" 
                                          value={plan.quotaAccounts} 
                                          onChange={(e) => {
                                            const val = parseInt(e.target.value) || 0;
                                            setAdminPlans(prev => prev.map(p => p.id === plan.id ? { ...p, quotaAccounts: val } : p));
                                          }}
                                          className="w-full px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded font-mono font-bold outline-none"
                                        />
                                      </div>

                                      <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400 uppercase">Max Storage Quota</label>
                                        <input 
                                          type="text" 
                                          value={plan.quotaStorage} 
                                          onChange={(e) => {
                                            const val = e.target.value;
                                            setAdminPlans(prev => prev.map(p => p.id === plan.id ? { ...p, quotaStorage: val } : p));
                                          }}
                                          className="w-full px-2 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded font-bold outline-none"
                                        />
                                      </div>
                                    </div>

                                    {/* Feature toggles */}
                                    <div className="pt-2 flex gap-3 flex-wrap">
                                      <label className="flex items-center gap-1.5 cursor-pointer text-[10px] text-slate-605 dark:text-slate-350">
                                        <input 
                                          type="checkbox" 
                                          checked={plan.features.includes('AI Caption Generation')} 
                                          onChange={(e) => {
                                            const active = e.target.checked;
                                            setAdminPlans(prev => prev.map(p => {
                                              if (p.id === plan.id) {
                                                const feats = active 
                                                  ? [...p.features, 'AI Caption Generation']
                                                  : p.features.filter(f => f !== 'AI Caption Generation');
                                                return { ...p, features: feats };
                                              }
                                              return p;
                                            }));
                                          }}
                                          className="rounded border-slate-300 dark:border-slate-800 text-purple-600 focus:ring-purple-500 scale-90"
                                        />
                                        <span>AI Caption Gen</span>
                                      </label>
                                      <label className="flex items-center gap-1.5 cursor-pointer text-[10px] text-slate-605 dark:text-slate-350">
                                        <input 
                                          type="checkbox" 
                                          checked={plan.features.includes('First Comment Automation')} 
                                          onChange={(e) => {
                                            const active = e.target.checked;
                                            setAdminPlans(prev => prev.map(p => {
                                              if (p.id === plan.id) {
                                                const feats = active 
                                                  ? [...p.features, 'First Comment Automation']
                                                  : p.features.filter(f => f !== 'First Comment Automation');
                                                return { ...p, features: feats };
                                              }
                                              return p;
                                            }));
                                          }}
                                          className="rounded border-slate-300 dark:border-slate-800 text-purple-600 focus:ring-purple-500 scale-90"
                                        />
                                        <span>First-Comment Auto</span>
                                      </label>
                                      <label className="flex items-center gap-1.5 cursor-pointer text-[10px] text-slate-605 dark:text-slate-350">
                                        <input 
                                          type="checkbox" 
                                          checked={plan.features.includes('Priority Support')} 
                                          onChange={(e) => {
                                            const active = e.target.checked;
                                            setAdminPlans(prev => prev.map(p => {
                                              if (p.id === plan.id) {
                                                const feats = active 
                                                  ? [...p.features, 'Priority Support']
                                                  : p.features.filter(f => f !== 'Priority Support');
                                                return { ...p, features: feats };
                                              }
                                              return p;
                                            }));
                                          }}
                                          className="rounded border-slate-300 dark:border-slate-800 text-purple-600 focus:ring-purple-500 scale-90"
                                        />
                                        <span>Priority 24/7 SLA</span>
                                      </label>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <button 
                                onClick={() => addToast('Plan Changes Saved', 'Updated plan localized templates dynamically.', 'success')}
                                className="w-full py-2 bg-purple-650 hover:bg-purple-750 text-white rounded-xl text-xs font-bold transition shadow-md shadow-purple-650/20"
                              >
                                Save Localized Plan configurations
                              </button>
                            </div>
                          )}

                          {/* TAB 2: PAYMENT GATEWAYS */}
                          {adminActiveTab === 'payments' && (
                            <div className="space-y-6 text-xs font-semibold">
                              <div className="border-b border-slate-50 dark:border-slate-850 pb-3">
                                <h3 className="font-bold text-base text-slate-900 dark:text-white">Payment gateway Routing & Merchants</h3>
                                <p className="text-[11px] text-slate-400 font-medium">Manage sandbox keys and activation states for localized payment processors.</p>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Indonesia side */}
                                <div className="space-y-4 border border-slate-200 dark:border-slate-850 p-4 rounded-xl">
                                  <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-850 dark:text-slate-250">🇮🇩 Indonesian Gateways</span>
                                    <span className="px-2 py-0.5 rounded text-[8px] bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 font-bold uppercase">IDR Segment</span>
                                  </div>

                                  <div className="space-y-3 pt-2">
                                    <div className="space-y-1">
                                      <div className="flex justify-between items-center">
                                        <label className="text-[10px] text-slate-400 uppercase font-bold">Midtrans QRIS API Key</label>
                                        <span className="text-[9px] text-emerald-500 font-normal">Active (Sandbox)</span>
                                      </div>
                                      <input type="text" defaultValue="SB-Mid-server-Kjhsdf8934Lkjhs" className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded font-mono text-[10px] outline-none" />
                                    </div>

                                    <div className="space-y-1">
                                      <div className="flex justify-between items-center">
                                        <label className="text-[10px] text-slate-400 uppercase font-bold">Xendit Virtual Accounts API Key</label>
                                        <span className="text-[9px] text-slate-400 font-normal">Disabled</span>
                                      </div>
                                      <input type="text" defaultValue="xnd_development_KJhsdkjfh8234689234" className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded font-mono text-[10px] outline-none opacity-50" disabled />
                                    </div>
                                  </div>
                                </div>

                                {/* International side */}
                                <div className="space-y-4 border border-slate-200 dark:border-slate-850 p-4 rounded-xl">
                                  <div className="flex justify-between items-center">
                                    <span className="text-xs font-bold text-slate-850 dark:text-slate-250">🌐 International Gateways</span>
                                    <span className="px-2 py-0.5 rounded text-[8px] bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-bold uppercase">USD Segment</span>
                                  </div>

                                  <div className="space-y-3 pt-2">
                                    <div className="space-y-1">
                                      <div className="flex justify-between items-center">
                                        <label className="text-[10px] text-slate-400 uppercase font-bold">Paddle Checkout API Key</label>
                                        <span className="text-[9px] text-emerald-500 font-normal">Active (Production)</span>
                                      </div>
                                      <input type="text" defaultValue="live_paddle_api_key_827341829471928" className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded font-mono text-[10px] outline-none" />
                                    </div>

                                    <div className="space-y-1">
                                      <div className="flex justify-between items-center">
                                        <label className="text-[10px] text-slate-400 uppercase font-bold">Lemon Squeezy Merchant Secret</label>
                                        <span className="text-[9px] text-emerald-500 font-normal">Active (Sandbox)</span>
                                      </div>
                                      <input type="text" defaultValue="whsec_ls_Kjhsdf8934Lkjhsdf0931" className="w-full px-3 py-1.5 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-805 rounded font-mono text-[10px] outline-none" />
                                    </div>
                                  </div>
                                </div>
                              </div>

                              <button 
                                onClick={() => addToast('Gateways Configuration Saved', 'Credential parameters updated.', 'success')}
                                className="w-full py-2 bg-purple-650 hover:bg-purple-750 text-white rounded-xl text-xs font-bold transition shadow-md shadow-purple-650/20"
                              >
                                Save Gateways Credentials
                              </button>
                            </div>
                          )}

                          {/* TAB 3: AI API */}
                          {adminActiveTab === 'ai-api' && (
                            <div className="space-y-6 text-xs font-semibold">
                              <div className="border-b border-slate-50 dark:border-slate-850 pb-3">
                                <h3 className="font-bold text-base text-slate-900 dark:text-white">AI Language Models & Webhooks API keys</h3>
                                <p className="text-[11px] text-slate-400 font-medium">Inject Anthropic Claude and Google Gemini API keys to generate captions and first comment auto-replies.</p>
                              </div>

                              <div className="space-y-4">
                                {aiApis.map((api) => (
                                  <div key={api.provider} className="p-4 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl space-y-3">
                                    <div className="flex justify-between items-center">
                                      <span className="text-xs font-bold text-slate-850 dark:text-slate-200 capitalize">{api.provider} Integration API</span>
                                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${
                                        api.status === 'active' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : 'bg-slate-200 text-slate-700 dark:bg-slate-850'
                                      } uppercase`}>{api.status}</span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                      <div className="space-y-1">
                                        <label className="text-[10px] text-slate-400 uppercase">Provider API Token</label>
                                        <input 
                                          type="text" 
                                          value={api.key} 
                                          onChange={(e) => {
                                            const val = e.target.value;
                                            setAiApis(prev => prev.map(a => a.provider === api.provider ? { ...a, key: val } : a));
                                          }}
                                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-805 rounded font-mono text-[10px] outline-none" 
                                        />
                                      </div>
                                      <div className="space-y-1">
                                        <label className="text-[10px] text-slate-400 uppercase">Default Model Engine</label>
                                        <input 
                                          type="text" 
                                          value={api.model} 
                                          onChange={(e) => {
                                            const val = e.target.value;
                                            setAiApis(prev => prev.map(a => a.provider === api.provider ? { ...a, model: val } : a));
                                          }}
                                          className="w-full px-3 py-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-805 rounded text-[10px] outline-none" 
                                        />
                                      </div>
                                    </div>

                                    <div className="flex justify-between items-center pt-1.5 border-t border-slate-200 dark:border-slate-800">
                                      <span className="text-[10px] text-slate-400 font-normal">Active token: key elements encrypted inside secure vault store.</span>
                                      <button 
                                        onClick={() => {
                                          addToast('API Ping OK', `${api.provider.toUpperCase()} connection test returned HTTP 200 OK.`, 'success');
                                        }}
                                        className="px-2.5 py-1 bg-white hover:bg-slate-100 dark:bg-slate-900 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-[10px] font-bold rounded transition"
                                      >
                                        Test API Connection ping
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              <button 
                                onClick={() => addToast('AI APIs Updated', 'Configurations successfully stored in secure keys vault.', 'success')}
                                className="w-full py-2 bg-purple-650 hover:bg-purple-750 text-white rounded-xl text-xs font-bold transition shadow-md shadow-purple-650/20"
                              >
                                Save AI APIs configurations
                              </button>
                            </div>
                          )}

                          {/* TAB 4: FRAUD logs */}
                          {adminActiveTab === 'fraud' && (
                            <div className="space-y-6">
                              <div className="flex justify-between items-center border-b border-slate-50 dark:border-slate-850 pb-3">
                                <div>
                                  <h3 className="font-bold text-base text-slate-900 dark:text-white">Fraud Prevention & Region Audit</h3>
                                  <p className="text-[11px] text-slate-400 font-medium">Detect multi-currency arbitrage attempts, automated card stuffing, and unauthorized country hopping.</p>
                                </div>
                                <div className="flex gap-2">
                                  <button 
                                    onClick={() => {
                                      const newLog: FraudLog = {
                                        id: `fraud_${Math.random().toString(36).substring(2, 9)}`,
                                        timestamp: 'Just now',
                                        userId: 'usr_2391023',
                                        action: 'GEOLOCATION_MISMATCH',
                                        details: 'IP registered in Singapore (USD), billing region selected Indonesia (IDR)',
                                        severity: 'high'
                                      };
                                      setFraudLogs(prev => [newLog, ...prev]);
                                      addToast('Simulated Alert', 'Region hopping attempt logged successfully.', 'warning');
                                    }}
                                    className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 hover:bg-slate-150 dark:hover:bg-slate-800 rounded-lg text-[10px] font-bold text-slate-600 dark:text-slate-350 transition"
                                  >
                                    Simulate Region Hop
                                  </button>
                                  <button 
                                    onClick={() => {
                                      setFraudLogs([]);
                                      addToast('Logs Cleared', 'Emptied fraud detection list records.', 'info');
                                    }}
                                    className="px-3 py-1.5 border border-red-200 dark:border-red-950 text-red-650 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg text-[10px] font-bold transition"
                                  >
                                    Clear Audits
                                  </button>
                                </div>
                              </div>

                              <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl overflow-hidden">
                                {fraudLogs.length === 0 ? (
                                  <div className="p-8 text-center text-slate-400 text-xs font-semibold">
                                    No fraud risk logs reported. Guard is actively monitoring gateway checkouts.
                                  </div>
                                ) : (
                                  <div className="overflow-x-auto text-xs">
                                    <table className="w-full border-collapse text-left">
                                      <thead>
                                        <tr className="bg-slate-105 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-855 text-slate-400 uppercase font-bold text-[9px]">
                                          <th className="p-3">Timestamp</th>
                                          <th className="p-3">User ID</th>
                                          <th className="p-3">Incident Action</th>
                                          <th className="p-3">Incident Details</th>
                                          <th className="p-3">Risk Level</th>
                                        </tr>
                                      </thead>
                                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-350 font-medium">
                                        {fraudLogs.map((log) => (
                                          <tr key={log.id} className="hover:bg-slate-100/50 dark:hover:bg-slate-900/50 transition">
                                            <td className="p-3 font-mono text-[10px] text-slate-400">{log.timestamp}</td>
                                            <td className="p-3 font-mono text-[10px] text-slate-800 dark:text-slate-250">{log.userId}</td>
                                            <td className="p-3 font-bold text-slate-900 dark:text-white uppercase tracking-wider text-[10px]">{log.action}</td>
                                            <td className="p-3 text-[11px] text-slate-500 dark:text-slate-450">{log.details}</td>
                                            <td className="p-3">
                                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                                                log.severity === 'high' ? 'bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300 animate-pulse' :
                                                log.severity === 'medium' ? 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300' :
                                                'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300'
                                              }`}>{log.severity}</span>
                                            </td>
                                          </tr>
                                        ))}
                                      </tbody>
                                    </table>
                                  </div>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </main>
        </div>
      )}

      {/* Account Limit Reached Upgrade Plan CTA Modal */}
      {accountLimitReachedPlatform && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-45 animate-in fade-in duration-150">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl p-6 text-center space-y-4 text-slate-850 dark:text-white">
            <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/40 text-amber-500 rounded-full flex items-center justify-center mx-auto border border-amber-200 dark:border-amber-900">
              <Zap className="w-6 h-6 animate-pulse" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-white text-lg">Platform Quota Limit Reached</h3>
            <p className="text-xs text-slate-550 dark:text-slate-400 leading-relaxed">
              You have reached your {currentPlan === 'plan_free' ? 'Free Starter' : 'current subscription'} slot limit for <strong>{accountLimitReachedPlatform.toUpperCase()}</strong> accounts. 
              Upgrade to a premium plan to manage more profiles and unlock advanced auto-comment automation.
            </p>
            
            <div className="bg-slate-50 dark:bg-slate-950 p-3 rounded-xl border border-slate-100 dark:border-slate-850 text-left text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Current connected:</span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{getPlatformConnectedCount(accountLimitReachedPlatform)} / {getPlatformLimit(accountLimitReachedPlatform)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Upgrade to Creator Plan:</span>
                <span className="font-bold text-indigo-650 dark:text-indigo-400">Up to 5 accounts each</span>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button onClick={() => setAccountLimitReachedPlatform(null)} className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-350 text-xs font-bold rounded-xl transition">
                Dismiss
              </button>
              <button 
                onClick={() => {
                  setAccountLimitReachedPlatform(null);
                  setCurrentScreen('subscription');
                }}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl transition shadow-md shadow-indigo-600/25"
              >
                Upgrade Subscription
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- COLLAPSIBLE INTERACTIVE SIMULATOR CONTROL PANEL --- */}
      <div className={`fixed bottom-4 left-4 z-40 bg-white dark:bg-slate-900 border border-slate-250 dark:border-slate-850 rounded-2xl shadow-2xl max-w-sm w-full transition-transform duration-200 overflow-hidden ${
        isSimulatorOpen ? 'translate-y-0 shadow-indigo-500/10' : 'translate-y-[calc(100%-48px)]'
      }`}>
        {/* Toggle header */}
        <div 
          onClick={() => setIsSimulatorOpen(!isSimulatorOpen)}
          className="p-3.5 bg-gradient-to-r from-indigo-900 to-slate-950 text-white flex justify-between items-center cursor-pointer select-none"
        >
          <div className="flex items-center gap-1.5">
            <Sliders className="w-4 h-4 text-indigo-400 animate-spin" />
            <span className="font-bold text-xs uppercase tracking-wider">UX Architect Simulator</span>
          </div>
          <span className="text-xs font-semibold text-indigo-455">
            {isSimulatorOpen ? 'Collapse [−]' : 'Expand Simulator Panel [+]'}
          </span>
        </div>

        {/* Simulator controls details */}
        <div className="p-5 space-y-4 max-h-[380px] overflow-y-auto text-xs">
          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
            Use this panel to instantly jump between the sitemap screens or force global application states (Loading, Empty, API Exceptions).
          </p>

          {/* Screen Jumper Dropdown */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 block uppercase">Prototype Screen Jumper</label>
            <select
              value={currentScreen}
              onChange={(e) => {
                const val = e.target.value;
                if (val.startsWith('wizard-')) {
                  const stepNum = parseInt(val.split('-step')[1] || '1');
                  setWizardStep(stepNum);
                }
                setCurrentScreen(val);
              }}
              className="w-full p-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg outline-none text-slate-800 dark:text-slate-200 font-medium"
            >
              <optgroup label="Authentication View">
                <option value="login">1. Login Screen</option>
                <option value="register">2. Register Screen</option>
              </optgroup>
              <optgroup label="Main Console Views">
                <option value="dashboard">3. Dashboard Overview</option>
                <option value="calendar">4. Calendar Dashboard</option>
                <option value="queue">5. Queue Monitor</option>
                <option value="social">6. Social Accounts</option>
                <option value="gallery">8. Gallery Grid</option>
                <option value="posts">10. Posts List</option>
                <option value="usage">19. Usage Dashboard</option>
                <option value="subscription">20. Subscription Management</option>
                <option value="activity-logs">22. Activity Logs</option>
                <option value="settings">21. Settings Control</option>
              </optgroup>
              <optgroup label="Create Post Wizard">
                <option value="wizard-step1">12. Wizard Step 1: Platforms</option>
                <option value="wizard-step2">13. Wizard Step 2: Upload</option>
                <option value="wizard-step3">14. Wizard Step 3: AI Caption</option>
                <option value="wizard-step4">15. Wizard Step 4: First Comment</option>
                <option value="wizard-step5">16. Wizard Step 5: Mobile Preview</option>
                <option value="wizard-step6">17. Wizard Step 6: Scheduler</option>
                <option value="wizard-success">18. Wizard Schedule Success</option>
              </optgroup>
            </select>
          </div>

          {/* Global Simulated States */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 block uppercase">Forced State Simulation</label>
            <div className="grid grid-cols-4 gap-1">
              {[
                { id: 'normal', label: 'Normal' },
                { id: 'loading', label: 'Loading' },
                { id: 'empty', label: 'Empty' },
                { id: 'error', label: 'Error 500' }
              ].map((s) => (
                <button
                  key={s.id}
                  onClick={() => setSimulatedState(s.id as any)}
                  className={`p-1.5 rounded text-[10px] font-semibold border transition ${
                    simulatedState === s.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 text-slate-750 dark:bg-slate-950 dark:text-slate-350 border-slate-200 dark:border-slate-800'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>

          {/* Social connection simulators */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-400 block uppercase">OAuth Connection Status Simulation</label>
            <div className="grid grid-cols-2 gap-1.5">
              <button 
                onClick={() => {
                  setSocialAccounts(prev => prev.map(a => a.platform === 'tiktok' ? { ...a, status: 'token_expired' } : a));
                  addToast('TikTok Connection Expired', 'Simulating Token Expired error.', 'warning');
                }}
                className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 rounded-lg text-left"
              >
                Expired TikTok Token
              </button>
              <button 
                onClick={() => {
                  setSocialAccounts(prev => prev.map(a => a.platform === 'youtube' ? { ...a, status: 'permission_missing' } : a));
                  addToast('YouTube Scope Lock', 'Simulating Permission Missing lock.', 'warning');
                }}
                className="p-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-950 rounded-lg text-left"
              >
                Missing YouTube Scope
              </button>
            </div>
          </div>

          {/* Toast Notification Simulation Trigger */}
          <div className="space-y-1">
            <label className="text-[10px] font-bold text-slate-400 block uppercase">Manual Toast Trigger</label>
            <div className="flex gap-2">
              <button 
                onClick={() => addToast('UAT Success', 'Mock posting job successful.', 'success')}
                className="px-2 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded text-[10px] font-bold flex-1"
              >
                Success
              </button>
              <button 
                onClick={() => addToast('UAT Error', 'API connection dropped.', 'error')}
                className="px-2 py-1.5 bg-red-500 hover:bg-red-600 text-white rounded text-[10px] font-bold flex-1"
              >
                Error
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
