export type PlanName = "STARTER" | "PLUS" | "PRO" | "ENTERPRISE";

export interface Plan {
  id:               string;
  name:             PlanName;
  displayName:      string;
  price:            number;
  listingLimit:     number;
  photoLimit:       number;
  featuredListings: boolean;
  prioritySupport:  boolean;
  description:      string;
}

export interface Subscription {
  id:        string;
  planId:    string;
  plan:      Plan;
  status:    "ACTIVE" | "CANCELLED" | "EXPIRED";
  startDate: string;
  endDate:   string | null;
}

export interface ListingLimitCheck {
  success: true;
  data: {
    canCreate:       boolean;
    currentCount:    number;
    limit:           number;
    remainingSlots:  number;
  };
}

export interface PlansResponse {
  success: true;
  data:    Plan[];
}

export interface PaymentInitiateRequest {
  planId: string;
}

export interface PaymentInitiateResponse {
  success: true;
  data: {
    paymentUrl:  string;
    payfastData: Record<string, string>;
  };
}

export interface ApiError {
  success: false;
  message: string;
}