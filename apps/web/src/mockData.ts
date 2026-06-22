export interface SocialAccount {
  id: string;
  platform: 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x';
  username: string;
  avatar: string;
  status: 'connected' | 'token_expired' | 'permission_missing' | 'disconnected';
  followers: number;
  lastSynced: string;
}

export interface PostDestination {
  platform: 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x';
  status: 'success' | 'failed' | 'processing' | 'retrying' | 'scheduled' | 'draft' | 'queued';
  error?: string;
  publishedUrl?: string;
}

export interface Post {
  id: string;
  title: string;
  caption: string;
  firstComment?: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  mediaName: string;
  mediaSize: string;
  mediaDuration?: string;
  platforms: ('facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x')[];
  status: 'draft' | 'scheduled' | 'queued' | 'processing' | 'partially_completed' | 'completed' | 'failed';
  scheduledTime: string;
  createdBy: string;
  destinations: PostDestination[];
  createdAt: string;
}

export interface QueueJob {
  id: string;
  postId: string;
  postTitle: string;
  platform: 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x';
  status: 'queued' | 'processing' | 'failed' | 'success' | 'retrying';
  attempt: number;
  maxAttempts: number;
  createdAt: string;
  updatedAt: string;
  error?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  user: string;
  action: string;
  details: string;
  status: 'success' | 'error' | 'warning' | 'info';
}

export interface GalleryItem {
  id: string;
  name: string;
  url: string;
  type: 'image' | 'video';
  size: string;
  resolution?: string;
  duration?: string;
  createdAt: string;
}

// Pre-seeded high fidelity mock data
export const INITIAL_SOCIAL_ACCOUNTS: SocialAccount[] = [
  {
    id: 'sa_1',
    platform: 'tiktok',
    username: '@shopwise_affiliate',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    status: 'connected',
    followers: 128400,
    lastSynced: '10 mins ago',
  },
  {
    id: 'sa_2',
    platform: 'instagram',
    username: 'shopwise.co',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    status: 'token_expired',
    followers: 45200,
    lastSynced: '2 days ago',
  },
  {
    id: 'sa_3',
    platform: 'youtube',
    username: 'Shopwise Reviews',
    avatar: 'https://images.unsplash.com/photo-1607990283143-e81e7a2c93ab?w=150&auto=format&fit=crop&q=80',
    status: 'permission_missing',
    followers: 8900,
    lastSynced: '5 mins ago',
  },
  {
    id: 'sa_4',
    platform: 'x',
    username: '@ShopwiseCo',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    status: 'connected',
    followers: 15400,
    lastSynced: '1 hour ago',
  },
  {
    id: 'sa_5',
    platform: 'facebook',
    username: 'Shopwise Brand Page',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80',
    status: 'disconnected',
    followers: 67300,
    lastSynced: 'Never',
  }
];

export const INITIAL_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal_1',
    name: 'summer_collection_promo.mp4',
    url: 'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=600&auto=format&fit=crop&q=80',
    type: 'video',
    size: '14.2 MB',
    resolution: '1080x1920',
    duration: '0:15',
    createdAt: '2026-06-19 14:32'
  },
  {
    id: 'gal_2',
    name: 'aesthetic_lifestyle_office.jpg',
    url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&auto=format&fit=crop&q=80',
    type: 'image',
    size: '2.4 MB',
    resolution: '3840x2160',
    createdAt: '2026-06-19 12:15'
  },
  {
    id: 'gal_3',
    name: 'unboxing_vlog_main.mp4',
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    type: 'video',
    size: '42.8 MB',
    resolution: '1920x1080',
    duration: '1:02',
    createdAt: '2026-06-18 18:24'
  },
  {
    id: 'gal_4',
    name: 'new_arrivals_instagram_grid.jpg',
    url: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&auto=format&fit=crop&q=80',
    type: 'image',
    size: '1.8 MB',
    resolution: '2048x2048',
    createdAt: '2026-06-17 09:05'
  },
  {
    id: 'gal_5',
    name: 'team_meeting_behind_scenes.jpg',
    url: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80',
    type: 'image',
    size: '3.1 MB',
    resolution: '4032x3024',
    createdAt: '2026-06-16 16:40'
  },
  {
    id: 'gal_6',
    name: 'customer_review_tiktok_stitch.mp4',
    url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop&q=80',
    type: 'video',
    size: '18.7 MB',
    resolution: '1080x1920',
    duration: '0:30',
    createdAt: '2026-06-15 11:10'
  }
];

export const INITIAL_POSTS: Post[] = [
  {
    id: 'post_1',
    title: 'New Wireless Headphones Launch',
    caption: '🚀 Elevate your audio experience with our all-new SoundWave Wireless Headphones. Precision noise cancelling, 40-hour battery life, and spatial audio that puts you in the middle of your music. Link in bio to grab early bird 20% discount! 🎧✨\n\n#wirelessheadphones #audiophile #gadgetlaunch #soundwave #musiclovers',
    firstComment: '👇 Click the link in bio for the early bird discount! Stock is limited to the first 100 orders.',
    mediaUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80',
    mediaType: 'image',
    mediaName: 'aesthetic_lifestyle_office.jpg',
    mediaSize: '2.4 MB',
    platforms: ['instagram', 'x', 'facebook'],
    status: 'completed',
    scheduledTime: '2026-06-19 14:00',
    createdBy: 'Nono Cahyono',
    createdAt: '2026-06-19 10:00',
    destinations: [
      { platform: 'instagram', status: 'success', publishedUrl: 'https://instagram.com/p/Cjhf93j2' },
      { platform: 'x', status: 'success', publishedUrl: 'https://x.com/status/12984912' },
      { platform: 'facebook', status: 'success', publishedUrl: 'https://facebook.com/posts/102983' }
    ]
  },
  {
    id: 'post_2',
    title: 'TikTok Affiliate Product Showcase - Multi-device Charger',
    caption: 'Tired of carrying 5 different charging cables? 🔌 Check out this 3-in-1 folding magnetic charging dock. Charges your phone, watch, and earbuds all at once! Perfect for travel. Shop via the TikTok Shop link below! 🛍️👇\n\n#tiktokshop #affiliate #unboxing #travelhacks #techgadget',
    firstComment: 'Get it here: https://tiktok.shop/affiliate/3in1charger (25% off coupon active right now!)',
    mediaUrl: 'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=600&auto=format&fit=crop&q=80',
    mediaType: 'video',
    mediaName: 'summer_collection_promo.mp4',
    mediaSize: '14.2 MB',
    mediaDuration: '0:15',
    platforms: ['tiktok', 'instagram'],
    status: 'failed',
    scheduledTime: '2026-06-19 16:30',
    createdBy: 'Nono Cahyono',
    createdAt: '2026-06-19 11:30',
    destinations: [
      { platform: 'tiktok', status: 'failed', error: 'OAuth credentials expired (Token Expired). Re-authorization required.' },
      { platform: 'instagram', status: 'success', publishedUrl: 'https://instagram.com/p/Ch12n89' }
    ]
  },
  {
    id: 'post_3',
    title: 'Smart Office Productivity Tips',
    caption: 'Want to stay focused during long remote work sessions? 💻 Here are 3 simple desk adjustments that will boost your focus and save your posture. Check out the setup tips!\n\n1️⃣ Monitor at eye level\n2️⃣ Ergonomic keyboard alignment\n3️⃣ 20-20-20 rule for eye breaks\n\nSave this for later! 💾',
    firstComment: 'Which tip was most helpful? Let us know in the comments!',
    mediaUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&auto=format&fit=crop&q=80',
    mediaType: 'image',
    mediaName: 'aesthetic_lifestyle_office.jpg',
    mediaSize: '2.4 MB',
    platforms: ['instagram', 'x', 'youtube'],
    status: 'partially_completed',
    scheduledTime: '2026-06-19 21:00',
    createdBy: 'Nono Cahyono',
    createdAt: '2026-06-19 15:00',
    destinations: [
      { platform: 'instagram', status: 'success', publishedUrl: 'https://instagram.com/p/Cko998a' },
      { platform: 'x', status: 'success', publishedUrl: 'https://x.com/status/987163' },
      { platform: 'youtube', status: 'failed', error: 'Required permission "youtube.upload" is missing in current session.' }
    ]
  },
  {
    id: 'post_4',
    title: 'Customer Review compilation video',
    caption: 'Nothing makes us happier than hearing from our community! 🥰 Read what customers are saying about our next-gen products. Thank you for all the support!\n\n#customerreviews #smallbusiness #happycustomers #feedback #testimonial',
    firstComment: 'Share your own review using #ShopwiseLove to be featured in our next compilation!',
    mediaUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=600&auto=format&fit=crop&q=80',
    mediaType: 'video',
    mediaName: 'customer_review_tiktok_stitch.mp4',
    mediaSize: '18.7 MB',
    mediaDuration: '0:30',
    platforms: ['tiktok', 'instagram', 'facebook'],
    status: 'scheduled',
    scheduledTime: '2026-06-20 09:00',
    createdBy: 'Nono Cahyono',
    createdAt: '2026-06-19 16:00',
    destinations: [
      { platform: 'tiktok', status: 'scheduled' },
      { platform: 'instagram', status: 'scheduled' },
      { platform: 'facebook', status: 'scheduled' }
    ]
  },
  {
    id: 'post_5',
    title: 'Daily Tech News Flash',
    caption: 'Breaking: Major tech announcement scheduled for Monday morning. Here is what we expect:\n\n⚡ New M4-based computing hardware\n⚡ Enhanced spatial design capabilities\n⚡ Revamped software ecosystems\n\nStay tuned for live updates! 📱',
    mediaUrl: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&auto=format&fit=crop&q=80',
    mediaType: 'image',
    mediaName: 'new_arrivals_instagram_grid.jpg',
    mediaSize: '1.8 MB',
    platforms: ['x'],
    status: 'draft',
    scheduledTime: '2026-06-21 12:00',
    createdBy: 'Nono Cahyono',
    createdAt: '2026-06-19 17:00',
    destinations: [
      { platform: 'x', status: 'draft' }
    ]
  },
  {
    id: 'post_6',
    title: 'Behind the Scenes Vibe',
    caption: 'Team meetings at Shopwise are 90% creative brainstorm, 10% finding the perfect coffee blend ☕💡 Here is a peek inside our weekly session.',
    mediaUrl: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=600&auto=format&fit=crop&q=80',
    mediaType: 'image',
    mediaName: 'team_meeting_behind_scenes.jpg',
    mediaSize: '3.1 MB',
    platforms: ['instagram', 'facebook'],
    status: 'queued',
    scheduledTime: '2026-06-20 18:00',
    createdBy: 'Nono Cahyono',
    createdAt: '2026-06-19 17:30',
    destinations: [
      { platform: 'instagram', status: 'queued' },
      { platform: 'facebook', status: 'queued' }
    ]
  }
];

export const INITIAL_JOBS: QueueJob[] = [
  {
    id: 'job_4821',
    postId: 'post_2',
    postTitle: 'TikTok Affiliate Product Showcase - Multi-device Charger',
    platform: 'tiktok',
    status: 'failed',
    attempt: 3,
    maxAttempts: 3,
    createdAt: '2026-06-19 16:30:00',
    updatedAt: '2026-06-19 16:32:45',
    error: 'OAuth credentials expired (Token Expired). Re-authorization required.'
  },
  {
    id: 'job_4822',
    postId: 'post_3',
    postTitle: 'Smart Office Productivity Tips',
    platform: 'youtube',
    status: 'failed',
    attempt: 1,
    maxAttempts: 3,
    createdAt: '2026-06-19 21:00:00',
    updatedAt: '2026-06-19 21:01:12',
    error: 'Required permission "youtube.upload" is missing in current session.'
  },
  {
    id: 'job_4823',
    postId: 'post_6',
    postTitle: 'Behind the Scenes Vibe',
    platform: 'instagram',
    status: 'queued',
    attempt: 0,
    maxAttempts: 3,
    createdAt: '2026-06-20 18:00:00',
    updatedAt: '2026-06-20 18:00:00'
  },
  {
    id: 'job_4824',
    postId: 'post_6',
    postTitle: 'Behind the Scenes Vibe',
    platform: 'facebook',
    status: 'queued',
    attempt: 0,
    maxAttempts: 3,
    createdAt: '2026-06-20 18:00:00',
    updatedAt: '2026-06-20 18:00:00'
  }
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'log_1',
    timestamp: '2026-06-19 21:01:12',
    user: 'System Worker',
    action: 'Job Failed',
    details: 'Job #4822 (YouTube upload) failed. Permission missing: youtube.upload',
    status: 'error'
  },
  {
    id: 'log_2',
    timestamp: '2026-06-19 21:00:05',
    user: 'System Worker',
    action: 'Job Success',
    details: 'Job #4820 (Instagram post) completed successfully for Post #3',
    status: 'success'
  },
  {
    id: 'log_3',
    timestamp: '2026-06-19 17:30:12',
    user: 'Nono Cahyono',
    action: 'Create Post',
    details: 'Created draft post "Behind the Scenes Vibe"',
    status: 'info'
  },
  {
    id: 'log_4',
    timestamp: '2026-06-19 16:32:45',
    user: 'System Worker',
    action: 'Job Failed',
    details: 'Job #4821 (TikTok upload) failed after 3 attempts. Token Expired.',
    status: 'error'
  },
  {
    id: 'log_5',
    timestamp: '2026-06-19 15:42:01',
    user: 'Nono Cahyono',
    action: 'Media Upload',
    details: 'Uploaded "summer_collection_promo.mp4" (14.2 MB) to gallery',
    status: 'success'
  },
  {
    id: 'log_6',
    timestamp: '2026-06-19 12:10:00',
    user: 'Nono Cahyono',
    action: 'OAuth Connect',
    details: 'Connected X Account @ShopwiseCo successfully',
    status: 'success'
  },
  {
    id: 'log_7',
    timestamp: '2026-06-19 10:15:33',
    user: 'System Worker',
    action: 'Job Success',
    details: 'Job #4819 (X publish) completed successfully for Post #1',
    status: 'success'
  }
];

export const PLANS = [
  {
    id: 'plan_free',
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for exploring ContentPilot',
    features: [
      { text: '3 Social Accounts', active: true },
      { text: '10 Scheduled Posts / mo', active: true },
      { text: '50 MB Media Storage', active: true },
      { text: 'Basic AI Captions (5/mo)', active: true },
      { text: 'First Comment Automation', active: false },
      { text: 'Priority Queue Post Dispatch', active: false },
      { text: 'Multi-photo & Video support', active: false },
      { text: 'Agency Workspaces & Multi-user', active: false }
    ],
    cta: 'Current Plan',
    popular: false,
    active: true
  },
  {
    id: 'plan_creator',
    name: 'Creator',
    price: '$19',
    period: 'month',
    description: 'Best for solopreneurs & TikTok affiliates',
    features: [
      { text: '8 Social Accounts', active: true },
      { text: 'Unlimited Scheduled Posts', active: true },
      { text: '2 GB Media Storage', active: true },
      { text: 'Pro AI Captions (100/mo)', active: true },
      { text: 'First Comment Automation', active: true },
      { text: 'Priority Queue Post Dispatch', active: true },
      { text: 'Multi-photo & Video support', active: true },
      { text: 'Agency Workspaces & Multi-user', active: false }
    ],
    cta: 'Upgrade to Creator',
    popular: true,
    active: false
  },
  {
    id: 'plan_pro',
    name: 'Pro Partner',
    price: '$49',
    period: 'month',
    description: 'Best for growing brands & social marketers',
    features: [
      { text: '20 Social Accounts', active: true },
      { text: 'Unlimited Scheduled Posts', active: true },
      { text: '15 GB Media Storage', active: true },
      { text: 'Unlimited AI Captions (Powered by Claude)', active: true },
      { text: 'First Comment Automation & Templates', active: true },
      { text: 'Instant/Priority Queue Dispatch', active: true },
      { text: 'Full Media Optimization Engine', active: true },
      { text: 'Collaborator Approval Workflows', active: true }
    ],
    cta: 'Upgrade to Pro',
    popular: false,
    active: false
  },
  {
    id: 'plan_agency',
    name: 'Agency Edition',
    price: '$129',
    period: 'month',
    description: 'Designed for agencies managing multiple brands',
    features: [
      { text: 'Unlimited Social Accounts', active: true },
      { text: 'Unlimited Scheduled Posts & Queue', active: true },
      { text: '100 GB Media Storage', active: true },
      { text: 'Unlimited Teams & Sub-clients', active: true },
      { text: 'White-labeled Dashboards', active: true },
      { text: 'Advanced Analytics Reports', active: true },
      { text: 'Dedicated Account Manager', active: true },
      { text: 'Priority Support (24/7)', active: true }
    ],
    cta: 'Contact Sales (Coming Soon)',
    popular: false,
    active: false,
    comingSoon: true
  }
];

export const SYSTEM_HEALTH = {
  queueHealth: 98.4,
  postingSuccessRate: 94.6,
  providers: [
    { platform: 'tiktok', name: 'TikTok API', status: 'operational', delay: '124ms' },
    { platform: 'instagram', name: 'Meta Graph API', status: 'operational', delay: '180ms' },
    { platform: 'facebook', name: 'Facebook Page API', status: 'operational', delay: '145ms' },
    { platform: 'youtube', name: 'YouTube Data API', status: 'operational', delay: '210ms' },
    { platform: 'x', name: 'X API v2', status: 'operational', delay: '310ms' }
  ]
};

export const AI_TEMPLATES = [
  { id: 't1', name: 'High-Energy Promotional', tone: 'Excited', description: 'Great for launches, discount deals, and attention grabbing posts.' },
  { id: 't2', name: 'Educational Hook', tone: 'Professional', description: 'Numbered lists, hacks, and structured tips that provide value.' },
  { id: 't3', name: 'Short & Punchy Narrative', tone: 'Casual', description: 'Brief statement, a question, and 1-2 relevant hashtags.' },
  { id: 't4', name: 'Affiliate TikTok Loop Hook', tone: 'Persuasive', description: 'Focuses on pain points and solutions with strong CTA to click link.' }
];

// --- EXTENDED SaaS MODULE DATA ---

export interface WorkspaceSettings {
  country: string;
  timezone: string;
  language: string;
  currency: string;
  dateFormat: string;
  weekStartDay: string;
  isCountryLocked: boolean;
}

export interface AdminPlanConfig {
  id: string;
  name: string;
  priceUSD: number;
  priceIDR: number;
  quotaAccounts: Record<string, number>; // platform limits (e.g. instagram: 5, facebook: 10)
  quotaPosts: number;
  features: string[];
}

export interface AiApiConfig {
  provider: 'claude' | 'gemini' | 'openai';
  modelName: string;
  costPerThousandTokens: number;
  callsCount: number;
  totalCostUSD: number;
  rateLimitPerMinute: number;
  status: 'active' | 'rate_limited' | 'disabled';
}

export interface FraudLog {
  id: string;
  type: 'free_trial_abuse' | 'rapid_account_switching' | 'suspicious_reconnect' | 'multi_workspace_abuse';
  severity: 'low' | 'medium' | 'high';
  userEmail: string;
  details: string;
  timestamp: string;
  status: 'flagged' | 'resolved' | 'ignored';
}

export interface PlatformApiConfig {
  platform: 'facebook' | 'instagram' | 'tiktok' | 'youtube' | 'x';
  name: string;
  status: 'operational' | 'degraded' | 'major_outage';
  latency: string;
  errorRate: number;
  connectedAccountsCount: number;
}

export const INITIAL_WORKSPACE_SETTINGS: WorkspaceSettings = {
  country: 'Indonesia',
  timezone: 'Asia/Jakarta',
  language: 'English',
  currency: 'IDR',
  dateFormat: 'YYYY-MM-DD',
  weekStartDay: 'Monday',
  isCountryLocked: false
};

export const ADMIN_PLANS: AdminPlanConfig[] = [
  {
    id: 'plan_free',
    name: 'Free',
    priceUSD: 0,
    priceIDR: 0,
    quotaAccounts: { instagram: 1, facebook: 1, tiktok: 1, youtube: 0, x: 1, total: 3 },
    quotaPosts: 10,
    features: ['3 Social Accounts', '10 Scheduled Posts / mo', 'Basic AI Captions']
  },
  {
    id: 'plan_creator',
    name: 'Creator',
    priceUSD: 19,
    priceIDR: 280000,
    quotaAccounts: { instagram: 5, facebook: 5, tiktok: 3, youtube: 2, x: 3, total: 8 },
    quotaPosts: 100,
    features: ['8 Social Accounts', 'Unlimited Scheduled Posts', 'First Comment Automation']
  },
  {
    id: 'plan_pro',
    name: 'Pro Partner',
    priceUSD: 49,
    priceIDR: 720000,
    quotaAccounts: { instagram: 10, facebook: 10, tiktok: 8, youtube: 5, x: 8, total: 20 },
    quotaPosts: 1000,
    features: ['20 Social Accounts', 'Priority Queue Dispatch', 'Claude AI Captions']
  },
  {
    id: 'plan_agency',
    name: 'Agency Edition',
    priceUSD: 129,
    priceIDR: 1900000,
    quotaAccounts: { instagram: 99, facebook: 99, tiktok: 99, youtube: 99, x: 99, total: 999 },
    quotaPosts: 99999,
    features: ['Unlimited Social Accounts', 'White-labeled Dashboards', 'Dedicated Account Manager']
  }
];

export const INITIAL_AI_APIS: AiApiConfig[] = [
  {
    provider: 'claude',
    modelName: 'Claude 3.5 Sonnet',
    costPerThousandTokens: 0.015,
    callsCount: 8492,
    totalCostUSD: 127.38,
    rateLimitPerMinute: 200,
    status: 'active'
  },
  {
    provider: 'gemini',
    modelName: 'Gemini 1.5 Pro',
    costPerThousandTokens: 0.007,
    callsCount: 14201,
    totalCostUSD: 99.41,
    rateLimitPerMinute: 360,
    status: 'active'
  },
  {
    provider: 'openai',
    modelName: 'GPT-4o',
    costPerThousandTokens: 0.010,
    callsCount: 9320,
    totalCostUSD: 93.20,
    rateLimitPerMinute: 150,
    status: 'rate_limited'
  }
];

export const INITIAL_FRAUD_LOGS: FraudLog[] = [
  {
    id: 'frd_1',
    type: 'free_trial_abuse',
    severity: 'high',
    userEmail: 'spammer_99@gmail.com',
    details: 'Created 6 workspaces with matching credit cards under free trial promotion within 10 minutes.',
    timestamp: '2026-06-19 22:45',
    status: 'flagged'
  },
  {
    id: 'frd_2',
    type: 'rapid_account_switching',
    severity: 'medium',
    userEmail: 'affiliate_john@gmail.com',
    details: 'Switched session and logged into 5 different social platform profiles on TikTok within 3 minutes.',
    timestamp: '2026-06-19 21:12',
    status: 'flagged'
  },
  {
    id: 'frd_3',
    type: 'suspicious_reconnect',
    severity: 'low',
    userEmail: 'merchant_sales@company.id',
    details: 'OAuth tokens requested 18 times in 1 hour due to automatic API webhook sync exceptions.',
    timestamp: '2026-06-19 19:30',
    status: 'resolved'
  },
  {
    id: 'frd_4',
    type: 'multi_workspace_abuse',
    severity: 'high',
    userEmail: 'reseller_proxy@outlook.com',
    details: 'Connected 12 free-tier accounts sharing the same external Meta Business Manager Page ID.',
    timestamp: '2026-06-19 18:04',
    status: 'flagged'
  }
];

export const INITIAL_PLATFORM_APIS: PlatformApiConfig[] = [
  { platform: 'instagram', name: 'Meta Graph API (IG)', status: 'operational', latency: '180ms', errorRate: 0.12, connectedAccountsCount: 22 },
  { platform: 'facebook', name: 'Facebook Page API', status: 'operational', latency: '145ms', errorRate: 0.05, connectedAccountsCount: 14 },
  { platform: 'tiktok', name: 'TikTok Shop/OAuth API', status: 'operational', latency: '124ms', errorRate: 0.84, connectedAccountsCount: 35 },
  { platform: 'youtube', name: 'YouTube Data API v3', status: 'operational', latency: '210ms', errorRate: 0.32, connectedAccountsCount: 9 },
  { platform: 'x', name: '𝕏 API v2 (Premium)', status: 'degraded', latency: '490ms', errorRate: 4.82, connectedAccountsCount: 11 }
];

