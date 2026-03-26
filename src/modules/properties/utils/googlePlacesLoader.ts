declare global {
  interface Window {
    __HM_GOOGLE_PLACES_PROMISE__?: Promise<void>;
    google?: unknown;
  }
}

export function loadGoogleMapsPlaces(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();

  const placesIsReady = () => {
    const p = (window.google as
      | { maps?: { places?: { Autocomplete?: unknown } } }
      | undefined
    )?.maps?.places;
    return !!(p && p.Autocomplete);
  };

  // If places library is already available, we're done.
  if (placesIsReady()) return Promise.resolve();

  if (window.__HM_GOOGLE_PLACES_PROMISE__) return window.__HM_GOOGLE_PLACES_PROMISE__;

  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!key) {
    return Promise.reject(new Error("Missing NEXT_PUBLIC_GOOGLE_MAPS_API_KEY env var"));
  }

  function sleep(ms: number) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async function waitForPlacesReady(timeoutMs = 12000) {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      if (placesIsReady()) return;
      await sleep(50);
    }
    throw new Error("Google Maps Places loaded but Autocomplete is not ready.");
  }

  window.__HM_GOOGLE_PLACES_PROMISE__ = new Promise<void>((resolve, reject) => {
    const mapsScript = Array.from(document.querySelectorAll<HTMLScriptElement>("script"))
      .find((s) => s.src.includes("maps.googleapis.com/maps/api/js"));

    if (mapsScript) {
      // Another part of the app already injected the script.
      // Wait until the places library is actually usable.
      mapsScript.addEventListener("load", () => {
        waitForPlacesReady().then(resolve).catch(reject);
      }, { once: true });
      // In case it already loaded, wait anyway.
      waitForPlacesReady().then(resolve).catch(reject);
      return;
    }

    const s = document.createElement("script");
    // Load both `marker` and `places` so the rest of the app (map overlays) works
    // regardless of which component mounts first.
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=marker,places`;
    s.async = true;
    s.defer = true;
    s.setAttribute("data-hm-google-places", "1");

    s.onload = () => {
      waitForPlacesReady().then(resolve).catch(reject);
    };
    s.onerror = () => reject(new Error("Failed to load Google Maps JavaScript API"));

    document.head.appendChild(s);
  });

  return window.__HM_GOOGLE_PLACES_PROMISE__;
}

