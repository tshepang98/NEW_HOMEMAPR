// src/modules/subscriptions/types/subscription.types.ts

// From API doc: GET /plans response
export interface Plan {
  id:           string;
  name:         string;           // "Standard" | "Premium" | "Free"
  price:        string;           // "699.00" — string in API
  billingCycle: "MONTHLY" | "YEARLY";
  listingLimit: number;
  featuredLimit: number;
  isActive:     boolean;
  // These may or may not exist depending on backend version:
  displayName?:      string;
  photoLimit?:       number;
  featuredListings?: boolean;
  prioritySupport?:  boolean;
}

export interface PlansResponse {
  success: true;
  data:    Plan[];
}

// From API doc: GET /subscriptions/my response
export interface Subscription {
  id:         string;
  status:     "ACTIVE" | "CANCELLED" | "EXPIRED";
  startedAt:  string;
  expiresAt:  string;           // API uses expiresAt not endDate
  endDate?:   string;           // keep as optional alias
  plan:       Plan;
}

// From API doc: GET /subscriptions/my/listing-limit response
export interface ListingLimitCheck {
  success: true;
  data: {
    allowed: boolean;
    limit:   number;
    current: number;           // API uses current not currentCount
    isFree:  boolean;
  };
}

export interface PaymentInitiateRequest {
  subscriptionId: string;
}

export interface PaymentInitiateResponse {
  success: true;
  data: {
    payfast_url: string;
    amount:      string;
    reference:   string;
  };
}

export interface ApiError {
  success: false;
  message: string;
}