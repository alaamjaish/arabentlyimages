export interface StyleDefinition {
  key: string;
  label: string;
  category: string;
  description: string;
}

export const STYLES: Record<string, StyleDefinition> = {
  "cartoon-2d": {
    key: "cartoon-2d",
    label: "Cartoon 2D",
    category: "Cartoon",
    description:
      "classic 2D cartoon style with clean lines, expressive characters, flat colors",
  },
  "pseudo-3d": {
    key: "pseudo-3d",
    label: "2.5D / Pseudo-3D",
    category: "Cartoon",
    description:
      "2D illustration with 3D depth effects, soft shadows, slight perspective, dimensional but not rendered 3D",
  },
  "pixar-3d": {
    key: "pixar-3d",
    label: "Pixar 3D",
    category: "Cartoon",
    description:
      "Pixar-quality 3D with soft subsurface scattering, cinematic lighting, emotional expressiveness",
  },
  "flat-illustration": {
    key: "flat-illustration",
    label: "Flat Illustration",
    category: "Illustration",
    description:
      "modern flat illustration with geometric shapes, solid colors, minimal shadows",
  },
  "vector-svg": {
    key: "vector-svg",
    label: "Vector/SVG",
    category: "Illustration",
    description:
      "clean vector graphic with crisp edges, flat colors, scalable design aesthetic",
  },
  "doodle-art": {
    key: "doodle-art",
    label: "Doodle Art",
    category: "Illustration",
    description:
      "playful hand-drawn doodle with wobbly lines, sketchy spontaneous feel",
  },
  storybook: {
    key: "storybook",
    label: "Storybook/Picture Book",
    category: "Artistic",
    description:
      "warm storybook illustration like children's picture books, soft edges, cozy feel",
  },
  "isometric-icon": {
    key: "isometric-icon",
    label: "Isometric Icon",
    category: "Specialized",
    description:
      "isometric 30-degree angled view, clean geometric shapes, app icon quality, scalable design aesthetic",
  },
  "soft-flat": {
    key: "soft-flat",
    label: "Soft Flat",
    category: "Illustration",
    description:
      "flat 2D illustration with subtle gradients, smooth rounded shapes, gentle depth, friendly approachable feel",
  },
  "corporate-flat": {
    key: "corporate-flat",
    label: "Corporate Flat",
    category: "Illustration",
    description:
      "modern flat illustration, simple bold shapes, confident clean composition, tech-forward aesthetic",
  },
};

export const STYLE_CATEGORIES = ["Cartoon", "Illustration", "Artistic", "Specialized"];

export const STYLES_BY_CATEGORY = Object.values(STYLES).reduce(
  (acc, style) => {
    if (!acc[style.category]) acc[style.category] = [];
    acc[style.category].push(style);
    return acc;
  },
  {} as Record<string, StyleDefinition[]>
);
