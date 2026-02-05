"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GalleryFilters } from "@/components/gallery/gallery-filters";
import { GalleryGrid } from "@/components/gallery/gallery-grid";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { HardDrive, Cloud, Trash2 } from "lucide-react";
import { clearAllImages } from "@/lib/db/indexeddb";
import { useGalleryStore } from "@/store/gallery-store";

export default function GalleryPage() {
  const [activeTab, setActiveTab] = useState<"local" | "cloud">("local");
  const [showDeleteAllConfirm, setShowDeleteAllConfirm] = useState(false);
  const { setLocalImages, setUniqueWords } = useGalleryStore();

  const handleDeleteAll = async () => {
    await clearAllImages();
    setLocalImages([]);
    setUniqueWords([]);
    setShowDeleteAllConfirm(false);
  };

  return (
    <div className="container px-4 py-6 page-enter">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Gallery</h1>
        <p className="text-muted-foreground">
          Browse and manage your generated images
        </p>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={(v) => setActiveTab(v as "local" | "cloud")}
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TabsList>
            <TabsTrigger value="local" className="gap-2">
              <HardDrive className="h-4 w-4" />
              My Device
            </TabsTrigger>
            <TabsTrigger value="cloud" className="gap-2">
              <Cloud className="h-4 w-4" />
              Cloud (Shared)
            </TabsTrigger>
          </TabsList>
          <div className="flex items-center gap-2">
            <GalleryFilters />
            {activeTab === "local" && (
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setShowDeleteAllConfirm(true)}
              >
                <Trash2 className="mr-1 h-4 w-4" />
                Delete All
              </Button>
            )}
          </div>
        </div>

        <TabsContent value="local" className="mt-6">
          <GalleryGrid source="local" />
        </TabsContent>

        <TabsContent value="cloud" className="mt-6">
          <GalleryGrid source="cloud" />
        </TabsContent>
      </Tabs>

      <ConfirmDialog
        open={showDeleteAllConfirm}
        onOpenChange={setShowDeleteAllConfirm}
        title="Delete All Images"
        description="Are you sure you want to delete all local images? This action cannot be undone."
        confirmLabel="Delete All"
        onConfirm={handleDeleteAll}
        destructive
      />
    </div>
  );
}
