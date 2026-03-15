export type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "CLOSED";

export interface Lead {
  id:         string;
  name:       string;
  email:      string;
  phone:      string | null;
  message:    string;
  status:     LeadStatus;
  propertyId: string;
  property?: {
    id:    string;
    title: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface LeadsMeta {
  total:      number;
  page:       number;
  limit:      number;
  totalPages: number;
  hasNext:    boolean;
  hasPrev:    boolean;
}

export interface LeadsResponse {
  success: true;
  data:    Lead[];
  meta:    LeadsMeta;
}

export interface UpdateLeadStatusRequest {
  status: LeadStatus;
}

export interface ApiError {
  success: false;
  message: string;
}