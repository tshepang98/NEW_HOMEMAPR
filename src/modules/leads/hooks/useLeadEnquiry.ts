"use client";

import { useCallback, useEffect, useState } from "react";
import { useUiStore } from "@/shared/store/ui.store";
import * as leadService from "@/modules/leads/services/lead.service";

interface EnquiryValues {
  name:    string;
  email:   string;
  phone?:  string;
  message: string;
}

export function useLeadEnquiry(propertyId: string) {
  const addToast = useUiStore((s) => s.addToast);

  const [loading,   setLoading]   = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error,     setError]     = useState<string | null>(null);

  useEffect(() => {
    setSubmitted(false);
    setError(null);
  }, [propertyId]);

  const submit = useCallback(
    async (values: EnquiryValues): Promise<boolean> => {
      setError(null);

      const name = values.name.trim();
      const email = values.email.trim();
      const message = values.message.trim();
      const phone = values.phone?.trim() || undefined;

      if (!name || !email || !message) {
        setError("Please fill in your name, email and message.");
        return false;
      }

      setLoading(true);
      try {
        const { data } = await leadService.createLead({
          propertyId,
          name,
          email,
          phone,
          message,
          source: "WEBSITE",
        });

        const d = data as unknown as { success?: boolean; message?: string };

        if (d?.success === true) {
          addToast("Enquiry sent successfully.", "success");
          setSubmitted(true);
          return true;
        }

        setError(d?.message ?? "Failed to send enquiry.");
        return false;
      } catch {
        setError("Failed to send enquiry. Please try again.");
        return false;
      } finally {
        setLoading(false);
      }
    },
    [propertyId, addToast]
  );

  return {
    loading,
    submitted,
    error,
    submit,
    reset: () => {
      setSubmitted(false);
      setError(null);
    },
  };
}

