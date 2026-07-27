import type { PatchHunk } from "../types";

interface CodeLine {
  number: number;
  text: string;
}

interface DisplayLine {
  sourceNumber: number | null;
  text: string;
  type: 'context' | 'added' | 'deleted';
}

function parseFileContent(content: string): CodeLine[] {
  return content.split('\n').map((line, i) => ({
    number: i + 1,
    text: line.replace(/^\s*\d+\t/, ''),
  }));
}

function buildDisplayLines(
  lines: CodeLine[],
  hunks: PatchHunk[]
): DisplayLine[] {
  const added = new Map<number, string[]>();
  const deleted = new Map<number, string[]>();

  for (const hunk of hunks) {
    if (!hunk.lines || hunk.lines.length === 0) continue;

    let lineNum = Math.max(1, hunk.line);

    for (const patchLine of hunk.lines) {
      if (patchLine.type !== '+' && patchLine.type !== '-') continue;

      const target = patchLine.type === '+' ? added : deleted;
      const bucket = target.get(lineNum) ?? [];
      bucket.push(patchLine.text);
      target.set(lineNum, bucket);

      if (patchLine.type === '+') lineNum++;
    }
  }

  const result: DisplayLine[] = [];

  for (const line of lines) {
    for (const text of deleted.get(line.number) ?? []) {
      result.push({ sourceNumber: line.number, text, type: 'deleted' });
    }

    const additions = added.get(line.number);
    if (additions?.length) {
      for (const text of additions) {
        result.push({ sourceNumber: line.number, text, type: 'added' });
      }
    } else {
      result.push({
        sourceNumber: line.number,
        text: line.text,
        type: 'context',
      });
    }
  }

  return result;
}

function getLineStartOffset(lines: DisplayLine[], index: number): number {
  let pos = 0;
  for (let i = 0; i < index; i++) {
    pos += lines[i].text.length + 1;
  }
  return pos;
}

function getSourceLineNumber(line: DisplayLine, fallback: number): number {
  return line.sourceNumber ?? fallback;
}

export type { CodeLine, DisplayLine };
export {
  parseFileContent,
  buildDisplayLines,
  getLineStartOffset,
  getSourceLineNumber,
};
