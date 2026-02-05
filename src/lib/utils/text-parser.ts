export interface ParsedText {
  textNumber: string;   // "T18"
  sectionLabel: string; // "U2-L4-P1"
  content: string;      // The full dialogue/monologue
}

const SECTION_HEADER_RE = /^U\d+-L\d+-P\d+$/i;
const TEXT_MARKER_RE = /^T\d+$/i;

export function parseTexts(input: string): ParsedText[] {
  const lines = input.split("\n");
  const results: ParsedText[] = [];

  let currentSection = "";
  let currentTextNumber = "";
  let contentLines: string[] = [];

  const flush = () => {
    if (currentTextNumber) {
      const content = contentLines.join("\n").trim();
      if (content) {
        results.push({
          textNumber: currentTextNumber,
          sectionLabel: currentSection,
          content,
        });
      }
    }
    contentLines = [];
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;

    if (SECTION_HEADER_RE.test(line)) {
      flush();
      currentSection = line;
      currentTextNumber = "";
    } else if (TEXT_MARKER_RE.test(line)) {
      flush();
      currentTextNumber = line;
    } else {
      contentLines.push(line);
    }
  }

  flush();
  return results;
}
