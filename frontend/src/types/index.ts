// DeckForge TypeScript Types
// Complete type definitions matching the architecture plan

// ─── CORE DATA TYPES ─────────────────────────────────────────────────────────

export interface User {
  id: string;
  email: string;
  name: string;
  avatar_url?: string;
  plan: 'free' | 'pro' | 'team' | 'enterprise';
  auth_provider?: 'email' | 'google' | 'github';
  preferences?: UserPreferences;
  email_verified?: boolean;
  onboarding_completed?: boolean;
  created_at?: string;
  updated_at?: string;
  last_login_at?: string;
}

export interface UserPreferences {
  default_theme?: string;
  default_model?: string;
  default_audience?: string;
  keyboard_shortcuts?: boolean;
  auto_save?: boolean;
  language?: string;
  use_case?: string;
  experience?: string;
  [key: string]: unknown;
}

// ─── DECK / PRESENTATION TYPES ───────────────────────────────────────────────

export interface Deck {
  id: string;
  user_id?: string;
  title: string;
  description?: string;
  thumbnail_url?: string;
  topic?: string;
  audience?: string;
  style?: string;
  theme: ThemeConfig | string;
  mode?: 'template' | 'presentation';
  slides?: Card[];
  cards?: Card[];
  metadata?: Record<string, unknown>;
  sharing?: SharingConfig;
  card_count?: number;
  is_public?: boolean;
  is_deleted?: boolean;
  is_pinned?: boolean;
  is_favorited?: boolean;
  version?: number;
  share_id?: string;
  created_at?: string;
  updated_at?: string;
  deleted_at?: string;
}

export interface SharingConfig {
  is_public?: boolean;
  share_id?: string;
  password?: string;
  allow_duplication?: boolean;
  allow_comments?: boolean;
  custom_domain?: string;
  seo_title?: string;
  seo_description?: string;
  og_image_url?: string;
}

// ─── CARD TYPES (Cards = Slides) ──────────────────────────────────────────────

export interface Card {
  id: string;
  deck_id?: string;
  order: number;
  layout: CardLayout;
  background: CardBackground;
  blocks: Block[];
  speaker_notes: string;
  transition: Transition;
  metadata: Record<string, unknown>;
  created_at?: string;
  updated_at?: string;
}

export type CardLayout = 
  | 'full'
  | 'two-column'
  | 'two-column-wide-left'
  | 'two-column-wide-right'
  | 'three-column'
  | 'hero-image-left'
  | 'hero-image-right'
  | 'hero-image-top'
  | 'hero-image-bottom'
  | 'hero-image-full'
  | 'columns-2'
  | 'columns-3'
  | 'columns-4'
  | 'blank';

export interface CardBackground {
  type: 'solid' | 'gradient' | 'image' | 'pattern' | 'video';
  value: string;
  opacity?: number;
  overlay?: string;
}

export interface Transition {
  type: 'fade' | 'slide' | 'zoom' | 'flip' | 'none';
  duration?: number;
  direction?: 'left' | 'right' | 'up' | 'down';
}

// ─── BLOCK TYPES ──────────────────────────────────────────────────────────────

export type BlockType = 
  | 'heading'
  | 'text'
  | 'bulleted-list'
  | 'numbered-list'
  | 'image'
  | 'ai-image'
  | 'video'
  | 'embed'
  | 'chart'
  | 'table'
  | 'code'
  | 'quote'
  | 'callout'
  | 'divider'
  | 'spacer'
  | 'icon-grid'
  | 'stat'
  | 'timeline'
  | 'comparison'
  | 'button'
  | 'columns'
  | 'equation'
  | 'ai';

export interface Block {
  id: string;
  card_id?: string;
  type: BlockType;
  content: string;
  properties: Record<string, any>;
  style: BlockStyle;
  order: number;
  created_at?: string;
  updated_at?: string;
}

export interface BlockStyle {
  alignment?: 'left' | 'center' | 'right';
  padding?: number;
  margin?: number;
  background?: string;
  border_radius?: number;
  border?: string;
  max_width?: string;
  custom_class?: string;
  [key: string]: unknown;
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
  fit?: 'cover' | 'contain' | 'fill';
  border_radius?: string;
  source?: 'upload' | 'unsplash' | 'ai_generated' | 'placeholder';
  ai_prompt?: string;
  
  // Video
  video_url?: string;
  video_provider?: 'youtube' | 'vimeo' | 'upload';
  
  // Embed
  embed_url?: string;
  embed_html?: string;
  embed_type?: 'youtube' | 'vimeo' | 'figma' | 'loom' | 'twitter' | 'codepen' | 'google_maps' | 'airtable' | 'notion' | 'generic';
  aspect_ratio?: string;
  
  // Chart
  chart_type?: 'bar' | 'line' | 'pie' | 'doughnut' | 'radar' | 'area';
  chart_data?: ChartData;
  chart_options?: Record<string, unknown>;
  
  // Stat Card
  stats?: StatItem[];
  
  // Quote
  quote_text?: string;
  quote_author?: string;
  quote_style?: 'simple' | 'large' | 'bordered';
  
  // Callout
  variant?: 'info' | 'warning' | 'success' | 'error' | 'tip';
  callout_title?: string;
  callout_text?: string;
  icon?: string;
  
  // Table
  headers?: string[];
  rows?: string[][];
  striped?: boolean;
  bordered?: boolean;
  highlight_header?: boolean;
  
  // Timeline
  timeline_items?: TimelineItem[];
  orientation?: 'horizontal' | 'vertical';
  
  // Comparison
  comparison_columns?: ComparisonColumn[];
  
  // Code
  code_language?: string;
  code_content?: string;
  show_line_numbers?: boolean;
  highlight_lines?: number[];
  
  // Equation
  equation_latex?: string;
  display_mode?: boolean;
  
  // Columns
  column_blocks?: Block[][];
  
  // Button
  button_text?: string;
  button_url?: string;
  button_variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  button_size?: 'sm' | 'md' | 'lg';
  
  // Generic
  [key: string]: unknown;
}

export interface ListItem {
  text: string;
  icon?: string;
  sub_items?: string[];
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
  icon?: string;
}

export interface ComparisonColumn {
  title: string;
  subtitle?: string;
  items: string[];
  highlighted?: boolean;
  price?: string;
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

// ─── THEME TYPES ──────────────────────────────────────────────────────────────

export interface ThemeConfig {
  id: string;
  name: string;
  colors: ThemeColors;
  fonts: ThemeFonts;
  mode: 'dark' | 'light';
  effects?: ThemeEffects;
  gradients?: string[];
  card?: {
    background?: string;
    border_radius?: string;
    shadow?: string;
    padding?: string;
  };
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

// ─── GENERATION TYPES ────────────────────────────────────────────────────────

export interface GenerationConfig {
  topic: string;
  num_cards?: number;
  audience?: string;
  tone?: 'formal' | 'casual' | 'inspirational' | 'technical';
  style?: string;
  context?: string;
  include_images?: boolean;
  include_charts?: boolean;
  include_speaker_notes?: boolean;
  model?: string;
  language?: string;
}

export interface OutlineItem {
  id: string;
  title: string;
  description: string;
  suggested_layout: CardLayout;
  suggested_blocks: BlockType[];
  key_points?: string[];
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

// ─── API TYPES ───────────────────────────────────────────────────────────────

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

export interface AuthResponse {
  access_token: string;
  refresh_token?: string;
  token_type: string;
  user: User;
}

// ─── SHARING TYPES ──────────────────────────────────────────────────────────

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
  allow_duplication?: boolean;
  allow_comments?: boolean;
  expires_at?: string;
}

export interface ShareResponse {
  share_url: string;
  share_id: string;
  has_password: boolean;
}

// ─── COLLABORATION TYPES ─────────────────────────────────────────────────────

export interface Collaborator {
  id: string;
  deck_id: string;
  user_id: string;
  user?: User;
  role: CollaboratorRole;
  invited_by: string;
  invited_at: string;
  accepted_at?: string;
  online?: boolean;
  cursor_position?: {
    card_id: string;
    block_id: string;
  };
}

export type CollaboratorRole = 'owner' | 'editor' | 'viewer' | 'commenter';

// ─── COMMENT TYPES ─────────────────────────────────────────────────────────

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

// ─── ANALYTICS TYPES ────────────────────────────────────────────────────────

export interface DeckAnalytics {
  total_views: number;
  unique_viewers: number;
  avg_duration_seconds: number;
  card_analytics: CardAnalytics[];
  daily_views: DailyView[];
  top_referrers: ReferrerData[];
  geographic: GeoData[];
  engagement_funnel?: FunnelData;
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
  source: string;
  count: number;
}

export interface GeoData {
  country: string;
  country_code?: string;
  count: number;
}

export interface FunnelData {
  started: number;
  completed: number;
  drop_off_rate: number;
}

// ─── TEMPLATE TYPES ─────────────────────────────────────────────────────────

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

// ─── EXPORT TYPES ───────────────────────────────────────────────────────────

export type ExportFormat = 'pptx' | 'pdf' | 'html' | 'png' | 'jpg';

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

// ─── MEDIA TYPES ────────────────────────────────────────────────────────────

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

export interface ImageSearchResult {
  id: string;
  url: string;
  thumb?: string;
  alt: string;
  attribution?: {
    name: string;
    link: string;
  };
  source: 'unsplash';
  width: number;
  height: number;
}

// ─── TOAST TYPES ────────────────────────────────────────────────────────────

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

// ─── NOTIFICATION TYPES ────────────────────────────────────────────────────

export interface Notification {
  id: string;
  type: 'comment' | 'invite' | 'export_ready' | 'billing';
  title: string;
  body?: string;
  link?: string;
  read: boolean;
  created_at: string;
}

// ─── VERSION TYPES ─────────────────────────────────────────────────────────

export interface Version {
  id: string;
  version_id: string;
  presentation_id: string;
  slides_json?: string;
  slides?: Card[];
  action: string;
  author: string;
  diff_summary?: string;
  version_number?: number;
  change_description?: string;
  created_at: string;
}

// ─── SEARCH TYPES ───────────────────────────────────────────────────────────

export interface SearchResults {
  decks: DeckListItem[];
  templates: Template[];
}

export interface DeckListItem {
  id: string;
  title: string;
  description?: string;
  thumbnail_url?: string;
  card_count: number;
  is_public: boolean;
  is_pinned?: boolean;
  is_favorited?: boolean;
  updated_at?: string;
}

// ─── AUTO-SAVE TYPES ───────────────────────────────────────────────────────

export interface AutoSaveState {
  status: 'saved' | 'saving' | 'unsaved' | 'error' | 'offline';
  lastSavedAt: Date | null;
  retryCount: number;
}

// ─── SLASH COMMAND TYPES ────────────────────────────────────────────────────

export interface SlashCommand {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: 'basic' | 'media' | 'data' | 'layout' | 'callouts' | 'advanced' | 'ai' | 'typography';
  command: string;
  shortcut?: string;
}

export interface SlashCommandCategory {
  category: string;
  items: SlashCommand[];
}

// ─── GENERATION TYPES ────────────────────────────────────────────────────────

export interface GenerationOutline {
  title: string;
  description?: string;
  items: OutlineItem[];
}

export interface GenerationStatus {
  status: 'idle' | 'outline' | 'generating' | 'images' | 'complete' | 'error';
  currentCard: number;
  totalCards: number;
  message: string;
  error?: string;
}

export interface AIGenerationOptions {
  instruction: string;
  cardContent?: string;
  currentContent?: string;
}

export interface AIEditOptions {
  instruction: string;
  cardContent?: string;
  currentContent?: string;
}

// ─── UTILITY TYPES ─────────────────────────────────────────────────────────

export type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type Omit<T, K extends keyof T> = Pick<T, Exclude<keyof T, K>>;
