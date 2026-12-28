export type StoryPublishStatus = "draft" | "published" | "archived";
export type StoryMediaType = "image" | "video";
export type StoryBgTheme = "white" | "ivory" | "linen";
export type StoryUploadFolder =
  | "stories/covers"
  | "stories/images"
  | "stories/videos"
  | "reels/thumbnails"
  | "reels/videos";

export type LinkedProductSummary = {
  id: string;
  slug: string;
  title: string;
  image: string;
  price: number;
  compareAtPrice?: number;
  inStock: boolean;
  published: boolean;
  href: string;
};

export type StoryReviewCard = {
  author: string;
  rating: number;
  title: string;
  body: string;
  displayDate: string;
};

export type StoryItem = {
  id: string;
  categoryId: string;
  categoryName?: string;
  title: string;
  mediaType: StoryMediaType;
  mediaUrl: string;
  thumbnailUrl: string;
  description: string;
  sortOrder: number;
  status: StoryPublishStatus;
  startsAt: string | null;
  endsAt: string | null;
  productIds: string[];
  products: LinkedProductSummary[];
  review?: StoryReviewCard;
  createdAt?: string;
  updatedAt?: string;
};

export type StoryCategory = {
  id: string;
  name: string;
  slug: string;
  coverImageUrl: string;
  description: string;
  sortOrder: number;
  status: StoryPublishStatus;
  startsAt: string | null;
  endsAt: string | null;
  stories: StoryItem[];
  storyCount?: number;
  createdAt?: string;
  updatedAt?: string;
};

export type ShoppableReel = {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  thumbnailUrl: string;
  categoryId: string | null;
  categoryName?: string;
  durationSeconds: number | null;
  featured: boolean;
  showOnHomepage: boolean;
  sortOrder: number;
  status: StoryPublishStatus;
  startsAt: string | null;
  endsAt: string | null;
  productIds: string[];
  products: LinkedProductSummary[];
  createdAt?: string;
  updatedAt?: string;
};

export type HomepageStorySettings = {
  enabled: boolean;
  storiesHeading: string;
  reelsHeading: string;
  subtitle: string;
  maxVisibleReels: number;
  backgroundTheme: StoryBgTheme;
  showStories: boolean;
  showReels: boolean;
  autoplay: boolean;
  showControls: boolean;
  updatedAt?: string;
};

export const DEFAULT_STORY_SETTINGS: HomepageStorySettings = {
  enabled: true,
  storiesHeading: "Stories",
  reelsHeading: "Watch & Buy",
  subtitle: "",
  maxVisibleReels: 8,
  backgroundTheme: "white",
  showStories: true,
  showReels: true,
  autoplay: true,
  showControls: true,
};

export type StoriesStorefrontPayload = {
  settings: HomepageStorySettings;
  categories: StoryCategory[];
  reels: ShoppableReel[];
};

export type StoriesAdminSnapshot = {
  settings: HomepageStorySettings;
  categories: StoryCategory[];
  stories: StoryItem[];
  reels: ShoppableReel[];
  availableProducts: LinkedProductSummary[];
  backendStatus: {
    configured: boolean;
    schemaReady: boolean;
    authenticated: boolean;
    isAdmin: boolean;
    message: string;
  };
};
