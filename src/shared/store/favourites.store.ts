// src/shared/store/favourites.store.ts

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface FavouritesState {
  ids: string[];
  toggle:    (id: string) => void;
  isSaved:   (id: string) => boolean;
  clear:     () => void;
}

export const useFavouritesStore = create<FavouritesState>()(
  persist(
    (set, get) => ({
      ids: [],

      toggle: (id) =>
        set((s) => ({
          ids: s.ids.includes(id)
            ? s.ids.filter((i) => i !== id)
            : [...s.ids, id],
        })),

      isSaved: (id) => get().ids.includes(id),

      clear: () => set({ ids: [] }),
    }),
    {
      name:    "hm-favourites",
      storage: createJSONStorage(() => localStorage),
    }
  )
);