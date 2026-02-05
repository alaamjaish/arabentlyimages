export interface TextOptionDefinition {
  key: string;
  label: string;
  description: string;
}

export const TEXT_OPTIONS: Record<string, TextOptionDefinition> = {
  "no-text": {
    key: "no-text",
    label: "No Text",
    description:
      "Do NOT include any text, letters, words, numbers, or writing in the image",
  },
  "arabic-only": {
    key: "arabic-only",
    label: "Arabic Only",
    description:
      "Add the Arabic vocabulary word itself ONLY!",
  },
  "english-only": {
    key: "english-only",
    label: "English Only",
    description:
      "Add the English translation of the target vocabulary word ONLY!",
  },
  "allow-arabic-clues": {
    key: "allow-arabic-clues",
    label: "Allow Arabic Clues",
    description:
      "Allow natural Arabic text that appears as part of the scene (signs, labels, etc.)",
  },
  "allow-english-clues": {
    key: "allow-english-clues",
    label: "Allow English Clues",
    description:
      "Allow natural English text that appears as part of the scene (signs, labels, etc.)",
  },
};
