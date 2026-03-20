"use client";

import { useEffect, useRef } from "react";
import * as propertyService from "../services/property.service";

/**
 * Records a property view once per page mount.
 * (Backend increments `Property.viewCount`.)
 */
export function useRecordPropertyView(propertyId: string | undefined) {
  const calledRef = useRef(false);

  useEffect(() => {
    if (!propertyId) return;
    if (calledRef.current) return;
    calledRef.current = true;

    void propertyService
      .recordPropertyView(propertyId)
      .catch(() => {
        // View recording is non-critical for UX.
      });
  }, [propertyId]);
}

