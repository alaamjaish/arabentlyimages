import { create } from "zustand";
import type { LocalImage } from "@/types/image";
import type { CloudImage } from "@/lib/hooks/use-cloud-images";

interface GalleryFilters {
  search?: string;
  word?: string;
  style?: string;
  sortBy?: "date" | "name";
}

interface GalleryState {
  localImages: LocalImage[];
  cloudImages: CloudImage[];
  isLoading: boolean;
  filters: GalleryFilters;
  uniqueWords: string[];
  activeTab: "local" | "cloud";

  setLocalImages: (images: LocalImage[]) => void;
  setCloudImages: (images: CloudImage[]) => void;
  setIsLoading: (value: boolean) => void;
  setFilters: (filters: Partial<GalleryFilters>) => void;
  resetFilters: () => void;
  setUniqueWords: (words: string[]) => void;
  setActiveTab: (tab: "local" | "cloud") => void;

  // Optimistic update helpers
  removeLocalImage: (id: string) => void;
  removeCloudImage: (id: string) => void;
  updateLocalImageSync: (id: string, synced: boolean, cloudUrl?: string) => void;
}

export const useGalleryStore = create<GalleryState>((set) => ({
  localImages: [],
  cloudImages: [],
  isLoading: false,
  filters: {},
  uniqueWords: [],
  activeTab: "local",

  setLocalImages: (images) => set({ localImages: images }),
  setCloudImages: (images) => set({ cloudImages: images }),
  setIsLoading: (value) => set({ isLoading: value }),
  setFilters: (filters) =>
    set((state) => ({ filters: { ...state.filters, ...filters } })),
  resetFilters: () => set({ filters: {} }),
  setUniqueWords: (words) => set({ uniqueWords: words }),
  setActiveTab: (tab) => set({ activeTab: tab }),

  // Optimistic update helpers
  removeLocalImage: (id) =>
    set((state) => ({
      localImages: state.localImages.filter((img) => img.id !== id),
    })),
  removeCloudImage: (id) =>
    set((state) => ({
      cloudImages: state.cloudImages.filter((img) => img.id !== id),
    })),
  updateLocalImageSync: (id, synced, cloudUrl) =>
    set((state) => ({
      localImages: state.localImages.map((img) =>
        img.id === id
          ? { ...img, syncedToCloud: synced, cloudImageUrl: cloudUrl }
          : img
      ),
    })),
}));
