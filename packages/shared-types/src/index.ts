// ─── Enums ────────────────────────────────────────────────────────────────────

export type ArtworkType = 'ORIGINAL' | 'PRINT';

export type ArtworkStatus = 'AVAILABLE' | 'SOLD' | 'RESERVED' | 'HIDDEN';

export type OrderStatus =
  | 'SIMULATED_HOLD'
  | 'AWAITING_LIVE_CAPTURE'
  | 'PAID'
  | 'FULFILLED'
  | 'CANCELLED';

export type CheckoutMode = 'simulated' | 'live_test' | 'live';

export type InquiryStatus = 'OPEN' | 'RESPONDED' | 'CLOSED';

export type SignalType = 'SHORTLIST' | 'VIEW' | 'INQUIRY';

export type SignalStatus = 'PENDING' | 'APPROVED' | 'ARCHIVED';

export type SyncStatus = 'IDLE' | 'RUNNING' | 'SUCCESS' | 'FAILED';

// ─── Artist ──────────────────────────────────────────────────────────────────

export interface ArtistDto {
  id: string;
  slug: string;
  name: string;
  bio: string | null;
  isFeatured: boolean;
  featuredRank: number | null;
  imageUrl: string | null;
  website: string | null;
  instagram: string | null;
  createdAt: string;
}

export interface CreateArtistDto {
  slug: string;
  name: string;
  bio?: string;
  isFeatured?: boolean;
  featuredRank?: number;
  imageUrl?: string;
  website?: string;
  instagram?: string;
}

export interface UpdateArtistDto extends Partial<CreateArtistDto> {}

// ─── Collection ───────────────────────────────────────────────────────────────

export interface CollectionDto {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  coverImageUrl: string | null;
  createdAt: string;
}

export interface CreateCollectionDto {
  slug: string;
  title: string;
  description?: string;
  coverImageUrl?: string;
}

export interface UpdateCollectionDto extends Partial<CreateCollectionDto> {}

// ─── Artwork ──────────────────────────────────────────────────────────────────

export interface ArtworkMediaDto {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
}

export interface ArtworkVariantDto {
  id: string;
  printifyVariantId: string | null;
  title: string;
  price: number;
  sku: string | null;
  available: boolean;
}

export interface ArtworkDto {
  id: string;
  slug: string;
  title: string;
  type: ArtworkType;
  status: ArtworkStatus;
  artist: ArtistDto;
  collection: CollectionDto | null;
  description: string | null;
  year: number | null;
  medium: string | null;
  dimensions: string | null;
  price: number | null;
  printifyProductId: string | null;
  originalArtworkId: string | null;
  originalArtwork?: Pick<ArtworkDto, 'id' | 'slug' | 'title'> | null;
  printEditions?: Pick<ArtworkDto, 'id' | 'slug' | 'title' | 'media'>[];
  media: ArtworkMediaDto[];
  variants: ArtworkVariantDto[];
  inquiryCount: number;
  shortlistCount: number;
  lastAcquiredLabel: string | null;
  createdAt: string;
}

export interface ArtworkListDto {
  id: string;
  slug: string;
  title: string;
  type: ArtworkType;
  status: ArtworkStatus;
  artistName: string;
  collectionTitle: string | null;
  price: number | null;
  coverImageUrl: string | null;
  coverImageAlt: string;
}

export interface ArtworkFilterDto {
  type?: ArtworkType;
  artistSlug?: string;
  collectionSlug?: string;
  status?: ArtworkStatus;
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateArtworkDto {
  slug: string;
  title: string;
  type: ArtworkType;
  status?: ArtworkStatus;
  artistId: string;
  collectionId?: string;
  description?: string;
  year?: number;
  medium?: string;
  dimensions?: string;
  price?: number;
}

export interface UpdateArtworkDto extends Partial<CreateArtworkDto> {
  isVisible?: boolean;
  originalArtworkId?: string | null;
}

// ─── Order / Checkout ─────────────────────────────────────────────────────────

export interface CartItemDto {
  artworkId: string;
  variantId?: string;
  quantity: number;
}

export interface ShippingAddressDto {
  fullName: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone?: string;
}

export interface CreateOrderDto {
  items: CartItemDto[];
  customerEmail: string;
  shippingAddress: ShippingAddressDto;
  /** Stripe payment method ID – required in live/live_test mode */
  paymentMethodId?: string;
}

export interface OrderItemDto {
  id: string;
  artworkId: string;
  artworkTitle: string;
  artworkSlug: string;
  variantTitle: string | null;
  quantity: number;
  priceCents: number;
}

export interface OrderDto {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  checkoutMode: CheckoutMode;
  customerEmail: string;
  shippingAddress: ShippingAddressDto;
  items: OrderItemDto[];
  subtotalCents: number;
  shippingCents: number;
  totalCents: number;
  createdAt: string;
}

// ─── Inquiry ──────────────────────────────────────────────────────────────────

export interface CreateInquiryDto {
  artworkId?: string;
  name: string;
  email: string;
  message: string;
}

export interface InquiryDto {
  id: string;
  artworkId: string | null;
  artworkTitle: string | null;
  name: string;
  email: string;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}

// ─── Customer Signals ─────────────────────────────────────────────────────────

export interface CreateSignalDto {
  artworkId: string;
  type: SignalType;
}

export interface SignalDto {
  id: string;
  artworkId: string;
  artworkTitle: string;
  type: SignalType;
  status: SignalStatus;
  createdAt: string;
}

export interface AggregatedSignalsDto {
  artworkId: string;
  inquiryCount: number;
  shortlistCount: number;
  lastAcquiredLabel: string | null;
}

export interface UpdateSignalDto {
  status: SignalStatus;
}

// ─── Printify Sync ────────────────────────────────────────────────────────────

export interface PrintifySyncResultDto {
  id: string;
  startedAt: string;
  completedAt: string | null;
  status: SyncStatus;
  itemsSynced: number;
  errors: string[];
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponseDto {
  user: {
    id: string;
    email: string;
    name: string;
  };
}

// ─── API Responses ────────────────────────────────────────────────────────────

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
}

export interface ApiErrorResponse {
  success: false;
  error: string;
  statusCode: number;
}

export type ApiResponse<T> = ApiSuccessResponse<T> | ApiErrorResponse;
