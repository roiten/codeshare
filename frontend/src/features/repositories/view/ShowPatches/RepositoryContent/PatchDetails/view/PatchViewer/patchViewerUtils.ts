import { StreamLanguage } from '@codemirror/language';
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { markdown } from '@codemirror/lang-markdown';
import { yaml } from '@codemirror/lang-yaml';
import { go } from '@codemirror/legacy-modes/mode/go';
import type { Extension } from '@codemirror/state';
import type { PatchFile, PatchHunk } from '../../../../../../../review/types';
import type { CodeLine, DisplayLine, PatchTreeNode } from './patchViewerTypes';

function buildPatchTree(files: PatchFile[]): PatchTreeNode[] {
  const root: PatchTreeNode = {
    name: '',
    path: '',
    isDirectory: true,
    children: [],
  };

  for (const file of files) {
    const parts = file.path.split('/').filter(Boolean);
    let parent = root;

    parts.forEach((part, index) => {
      const isLastPart = index === parts.length - 1;
      const isDirectory = !isLastPart || file.isDirectory;
      const path = parent.path ? `${parent.path}/${part}` : part;
      let node = parent.children.find((child) => child.path === path);

      if (!node) {
        node = { name: part, path, isDirectory, children: [] };
        parent.children.push(node);
      }

      if (isLastPart) node.file = file;
      parent = node;
    });
  }

  function sortNodes(nodes: PatchTreeNode[]) {
    nodes.sort(
      (left, right) =>
        Number(right.isDirectory) - Number(left.isDirectory) ||
        left.name.localeCompare(right.name)
    );
    nodes.forEach((node) => sortNodes(node.children));
  }

  sortNodes(root.children);
  return root.children;
}

function parseFileContent(content: string): CodeLine[] {
  return content.split('\n').map((line, i) => ({
    number: i + 1,
    text: line.replace(/^\s*\d+\t/, ''),
  }));
}

function getLanguageExtension(file: string): Extension {
  const ext = file.split('.').pop()?.toLowerCase();

  const map: Record<string, Extension> = {
    css: css(),
    go: StreamLanguage.define(go),
    html: html(),
    js: javascript({ jsx: true }),
    jsx: javascript({ jsx: true }),
    ts: javascript({ typescript: true }),
    tsx: javascript({ jsx: true, typescript: true }),
    json: json(),
    md: markdown(),
    yaml: yaml(),
    yml: yaml(),
  };

  return map[ext ?? ''] ?? [];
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

export {
  parseFileContent,
  buildPatchTree,
  getLanguageExtension,
  buildDisplayLines,
  getLineStartOffset,
  getSourceLineNumber,
};
