"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { VocabularyInput } from "./vocabulary-input";
import { TextsInput } from "./texts-input";
import { StyleSelector } from "./style-selector";
import { SettingsSelectors, LLMAssistedToggle } from "./settings-selectors";
import { GenerateButton } from "./generate-button";
import { PresetSelector } from "./preset-selector";
import { DefaultPresetLoader } from "./default-preset-loader";
import { useGeneratorStore } from "@/store/generator-store";

export function GeneratorPanel() {
  const { activeInputTab, setActiveInputTab } = useGeneratorStore();

  return (
    <Card>
      <DefaultPresetLoader />
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <CardTitle>Generate Images</CardTitle>
          <PresetSelector />
        </div>
      </CardHeader>
      <CardContent className="space-y-6 stagger">
        <Tabs value={activeInputTab} onValueChange={(v) => setActiveInputTab(v as "words" | "texts")}>
          <TabsList>
            <TabsTrigger value="words">Words</TabsTrigger>
            <TabsTrigger value="texts">Texts</TabsTrigger>
          </TabsList>
          <TabsContent value="words">
            <VocabularyInput />
          </TabsContent>
          <TabsContent value="texts">
            <TextsInput />
          </TabsContent>
        </Tabs>
        <LLMAssistedToggle />
        <StyleSelector />
        <SettingsSelectors />
        <GenerateButton />
      </CardContent>
    </Card>
  );
}
