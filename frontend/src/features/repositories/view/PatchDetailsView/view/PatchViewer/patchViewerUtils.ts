import { StreamLanguage } from "@codemirror/language";
import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { javascript } from "@codemirror/lang-javascript";
import { json } from "@codemirror/lang-json";
import { markdown } from "@codemirror/lang-markdown";
import { yaml } from "@codemirror/lang-yaml";
import { go } from "@codemirror/legacy-modes/mode/go";
import type { Extension } from "@codemirror/state";
import type { PatchHunk } from "../../../../types";
import type { CodeLine, DisplayLine } from "./patchViewerTypes";

export function parseFileContent(content: string): CodeLine[] {
  return content
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line, index) => {
      const match = line.match(/^\s*(\d+)\t?(.*)$/);
      if (!match) return { number: index + 1, text: line };
      return { number: Number(match[1]), text: match[2] };
    });
}

export function groupHunksByFile(hunks: PatchHunk[]) {
  return hunks.reduce<Record<string, PatchHunk[]>>((result, hunk) => {
    result[hunk.file] = [...(result[hunk.file] ?? []), hunk];
    return result;
  }, {});
}

export function languageExtension(file: string): Extension {
  const extension = file.split(".").pop()?.toLowerCase();

  switch (extension) {
    case "css":
      return css();
    case "go":
      return StreamLanguage.define(go);
    case "html":
      return html();
    case "js":
    case "jsx":
      return javascript({ jsx: true });
    case "ts":
    case "tsx":
      return javascript({ jsx: extension === "tsx", typescript: true });
    case "json":
      return json();
    case "md":
      return markdown();
    case "yaml":
    case "yml":
      return yaml();
    default:
      return [];
  }
}

export function buildDisplayLines(
  lines: CodeLine[],
  hunks: PatchHunk[],
): DisplayLine[] {
  const addedByLine = new Map<number, string[]>();
  const deletedByLine = new Map<number, string[]>();

  for (const hunk of hunks) {
    let cursor = Math.max(1, hunk.line);

    for (const patchLine of hunk.lines) {
      const bucket =
        patchLine.type === "+"
          ? (addedByLine.get(cursor) ?? [])
          : (deletedByLine.get(cursor) ?? []);
      bucket.push(patchLine.text);

      if (patchLine.type === "+") {
        addedByLine.set(cursor, bucket);
        cursor += 1;
      } else {
        deletedByLine.set(cursor, bucket);
      }
    }
  }

  const rendered: DisplayLine[] = [];
  for (const line of lines) {
    for (const deleted of deletedByLine.get(line.number) ?? []) {
      rendered.push({
        sourceNumber: line.number,
        text: deleted,
        type: "deleted",
      });
    }

    const added = addedByLine.get(line.number);
    if (added?.length) {
      for (const text of added)
        rendered.push({ sourceNumber: line.number, text, type: "added" });
    } else {
      rendered.push({
        sourceNumber: line.number,
        text: line.text,
        type: "context",
      });
    }
  }

  return rendered;
}

export function lineStartOffset(lines: DisplayLine[], index: number) {
  let position = 0;
  for (let cursor = 0; cursor < index; cursor += 1) {
    position += lines[cursor].text.length + 1;
  }
  return position;
}

export function sourceLineNumber(line: DisplayLine, fallback: number) {
  return line.sourceNumber ?? fallback;
}
