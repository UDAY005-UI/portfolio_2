import { create } from "zustand";

type Theme = "dark" | "light";

type GalleryState = {
  theme: Theme;
  activeId: string | null;
  selectedId: string | null;
  openedId: string | null;
  atEnd: boolean;
  ended: boolean;
  toggleTheme: () => void;
  select: (id: string | null) => void;
};

export const useGallery = create<GalleryState>((set, get) => ({
  theme: "dark",
  activeId: null,
  selectedId: null,
  openedId: null,
  atEnd: false,
  ended: false,
  toggleTheme: () => {
    const theme = get().theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = theme;
    set({ theme });
  },
  select: (selectedId) => set({ selectedId, openedId: null }),
}));