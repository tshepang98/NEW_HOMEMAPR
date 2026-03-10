export type LeadStatus = "NEW" | "CONTACTED" | "QUALIFIED" | "CLOSED";

export interface Lead {
  id:          string;
  name:        string;
  email:       string;
  phone:       string | null;
  message:     string;
  status:      LeadStatus;
  propertyId:  string;
  property?: {
    id:    string;
    title: string;
  };
  createdAt:   string;
  updatedAt:   string;
}

export interface LeadsResponse {
  success: true;
  data: {
    leads:      Lead[];
    total:      number;
    page:       number;
    limit:      number;
    totalPages: number;
  };
}

export interface UpdateLeadStatusRequest {
  status: LeadStatus;
}

export interface ApiError {
  success: false;
  message: string;
}