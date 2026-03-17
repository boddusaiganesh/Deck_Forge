// Deck Types
export interface Deck {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  thumbnail_url?: string;
  theme: ThemeConfig;
  cards: Card[];
  metadata: Record<string, unknown>;
  card_count: number;
  is_deleted: boolean;
  deleted_at?: string;
  version: number;
  created_at: string;
  updated_at: string;
}

export interface Card {
  id: string;
  deck_id: string;
  order: number;
  layout: CardLayout;
  background: CardBackground;
  blocks: Block[];
  speaker_notes: string;
  transition: Transition;
  metadata: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export type CardLayout =
  | 'full'
  | 'two-column'
  | 'two-column-wide-left'
  | 'two-column-wide-right'
  | 'hero-image-right'
  | 'hero-image-left'
  | 'hero-image-full'
  | 'three-column'
  | 'columns-2'
  | 'columns-3'
  | 'columns-4';

export interface CardBackground {
  type: 'solid' | 'gradient' | 'image';
  value: string;
  opacity?: number;
}

export interface Transition {
  type: 'fade' | 'slide' | 'zoom' | 'none';
  duration: number;
  direction?: 'left' | 'right' | 'up' | 'down';
}

// Block Types
export type BlockType =
  | 'heading'
  | 'text'
  | 'bullet_list'
  | 'numbered_list'
  | 'image'
  | 'chart'
  | 'stat_card'
  | 'quote'
  | 'callout'
  | 'table'
  | 'timeline'
  | 'comparison'
  | 'embed'
  | 'code'
  | 'equation'
  | 'divider'
  | 'button'
  | 'columns'
  | 'video';

export interface Block {
  id: string;
  card_id: string;
  type: BlockType;
  content: BlockContent;
  style: BlockStyle;
  order: number;
  column?: number;
  created_at: string;
  updated_at: string;
}

export interface BlockContent {
  // Heading
  level?: 1 | 2 | 3 | 4;
  text?: string;
  subtitle?: string;

  // Text
  html?: string;

  // Bullet/Numbered List
  items?: ListItem[];

  // Image
  url?: string;
  search_query?: string;
  alt?: string;
  caption?: string;
  source?: 'upload' | 'unsplash' | 'ai_generated' | 'placeholder';

  // Chart
  chart_type?: 'bar' | 'line' | 'pie' | 'doughnut' | 'radar' | 'area';
  chart_data?: ChartData;
  chart_options?: Record<string, unknown>;

  // Stat Card
  stats?: StatItem[];

  // Quote
  quote_text?: string;
  quote_author?: string;

  // Callout
  variant?: 'info' | 'warning' | 'success' | 'error' | 'tip';
  callout_title?: string;
  callout_text?: string;

  // Table
  headers?: string[];
  rows?: string[][];

  // Timeline
  timeline_items?: TimelineItem[];

  // Comparison
  comparison_columns?: ComparisonColumn[];

  // Embed
  embed_url?: string;
  embed_html?: string;

  // Code
  code_language?: string;
  code_content?: string;

  // Equation
  equation_latex?: string;

  // Video
  video_url?: string;
  video_provider?: 'youtube' | 'vimeo' | 'upload';

  // Columns
  column_blocks?: Block[][];

  // Button
  button_text?: string;
  button_url?: string;
  button_variant?: 'primary' | 'secondary' | 'outline';

  // Generic
  [key: string]: unknown;
}

export interface ListItem {
  text: string;
  icon?: string;
}

export interface StatItem {
  value: string;
  label: string;
  icon?: string;
  change?: string;
  change_type?: 'positive' | 'negative' | 'neutral';
}

export interface TimelineItem {
  date: string;
  title: string;
  description?: string;
}

export interface ComparisonColumn {
  title: string;
  items: string[];
  highlighted?: boolean;
}

export interface ChartData {
  labels: string[];
  datasets: ChartDataset[];
}

export interface ChartDataset {
  label: string;
  values: number[];
  color?: string;
}

export interface BlockStyle {
  alignment?: 'left' | 'center' | 'right';
  padding?: number;
  margin?: number;
  background?: string;
  border_radius?: number;
  border?: string;
  [key: string]: unknown;
}

// Theme Types
export interface ThemeConfig {
  id: string;
  name: string;
  colors: ThemeColors;
  fonts: ThemeFonts;
  effects?: ThemeEffects;
}

export interface ThemeColors {
  background: string;
  surface: string;
  primary: string;
  secondary: string;
  accent: string;
  text_primary: string;
  text_secondary: string;
  text_muted: string;
  border: string;
  success: string;
  warning: string;
  error: string;
}

export interface ThemeFonts {
  heading: string;
  body: string;
  mono: string;
}

export interface ThemeEffects {
  shadows?: boolean;
  gradients?: boolean;
  animations?: boolean;
}

// User Types
export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  plan: UserPlan;
  auth_provider: AuthProvider;
  preferences: UserPreferences;
  created_at: string;
  updated_at: string;
  last_login_at?: string;
}

export type UserPlan = 'free' | 'pro' | 'team' | 'enterprise';

export type AuthProvider = 'email' | 'google' | 'github';

export interface UserPreferences {
  theme?: 'light' | 'dark' | 'system';
  auto_save?: boolean;
  default_model?: string;
  [key: string]: unknown;
}

// Generation Types
export interface GenerationConfig {
  topic: string;
  num_cards: number;
  audience: string;
  tone?: 'formal' | 'casual' | 'inspirational' | 'technical';
  style?: string;
  context?: string;
  include_images?: boolean;
  model?: string;
}

export interface OutlineItem {
  id: string;
  title: string;
  description: string;
  suggested_layout: CardLayout;
  suggested_blocks: BlockType[];
  key_points: string[];
  order: number;
  enabled: boolean;
}

export interface GenerationProgress {
  status: 'idle' | 'outline' | 'generating' | 'images' | 'complete' | 'error';
  current_card: number;
  total_cards: number;
  message: string;
  error?: string;
}

// API Types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface ApiError {
  detail: string;
  code?: string;
  field?: string;
}

// Sharing Types
export interface DeckShare {
  id: string;
  deck_id: string;
  share_id: string;
  created_by: string;
  is_public: boolean;
  password_hash?: string;
  allow_duplication: boolean;
  allow_comments: boolean;
  custom_slug?: string;
  seo_title?: string;
  seo_description?: string;
  og_image_url?: string;
  expires_at?: string;
  created_at: string;
}

export interface ShareConfig {
  is_public: boolean;
  password?: string;
  allow_duplication: boolean;
  allow_comments: boolean;
  expires_at?: string;
}

// Collaboration Types
export interface Collaborator {
  id: string;
  deck_id: string;
  user_id: string;
  user: User;
  role: CollaboratorRole;
  invited_by: string;
  invited_at: string;
  accepted_at?: string;
}

export type CollaboratorRole = 'owner' | 'editor' | 'viewer' | 'commenter';

// Comment Types
export interface Comment {
  id: string;
  deck_id: string;
  card_id: string;
  block_id?: string;
  user_id: string;
  user?: User;
  parent_id?: string;
  text: string;
  resolved: boolean;
  created_at: string;
  updated_at: string;
  replies?: Comment[];
}

// Analytics Types
export interface DeckAnalytics {
  total_views: number;
  unique_viewers: number;
  avg_duration_seconds: number;
  card_analytics: CardAnalytics[];
  daily_views: DailyView[];
  top_referrers: ReferrerData[];
  geographic: GeoData[];
  engagement_funnel: FunnelData;
}

export interface CardAnalytics {
  card_id: string;
  card_order: number;
  views: number;
  avg_time_seconds: number;
  drop_off_rate: number;
}

export interface DailyView {
  date: string;
  views: number;
}

export interface ReferrerData {
  referrer: string;
  views: number;
}

export interface GeoData {
  country: string;
  country_code: string;
  views: number;
}

export interface FunnelData {
  started: number;
  completed: number;
  drop_off_rate: number;
}

// Template Types
export interface Template {
  id: string;
  name: string;
  description?: string;
  category: string;
  thumbnail_url?: string;
  theme: ThemeConfig;
  outline: OutlineItem[];
  is_premium: boolean;
  usage_count: number;
  created_by?: string;
  is_public: boolean;
  created_at: string;
}

// Export Types
export type ExportFormat = 'pptx' | 'pdf' | 'html' | 'images';

export interface ExportJob {
  id: string;
  deck_id: string;
  format: ExportFormat;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress: number;
  download_url?: string;
  expires_at?: string;
  created_at: string;
}

// Media Types
export interface Media {
  id: string;
  user_id: string;
  filename: string;
  url: string;
  file_type: string;
  file_size: number;
  width?: number;
  height?: number;
  source: 'upload' | 'unsplash' | 'ai_generated' | 'import';
  ai_prompt?: string;
  created_at: string;
}

// Toast Types
export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}
