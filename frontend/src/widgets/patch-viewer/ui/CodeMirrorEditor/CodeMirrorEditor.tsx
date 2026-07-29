import {
  defaultHighlightStyle,
  syntaxHighlighting,
} from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import {
  Decoration,
  EditorView,
  highlightSpecialChars,
  lineNumbers,
} from "@codemirror/view";
import { useEffect, useMemo, useRef } from "react";
import type { DisplayLine } from "@/entities/patch";
import type { SelectedRange } from "@/entities/comment";
import {
  getLanguageExtension,
  getLineStartOffset,
  getSourceLineNumber,
} from "@/entities/patch";
import styles from "../PatchViewer.module.css";

type CodeMirrorEditorProps = {
  file: string;
  lines: DisplayLine[];
  startIndex: number;
  onSelectionChange: (selection: SelectedRange | null) => void;
}

function CodeMirrorEditor({
  file,
  lines,
  startIndex,
  onSelectionChange,
}: CodeMirrorEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const selectionHandler = useRef(onSelectionChange);
  selectionHandler.current = onSelectionChange;
  const value = useMemo(
    () => lines.map((line) => line.text).join("\n"),
    [lines],
  );

  const extensions = useMemo(() => {
    const decorations = Decoration.set(
      lines.flatMap((line, index) => {
        if (line.type === "context") return [];
        return [
          Decoration.line({
            attributes: {
              class:
                line.type === "added" ? styles.addedLine : styles.deletedLine,
            },
          }).range(getLineStartOffset(lines, index)),
        ];
      }),
      true,
    );

    return [
      lineNumbers({
        formatNumber: (lineNumber) =>
          lines[lineNumber - 1]?.sourceNumber?.toString() ?? "",
      }),
      highlightSpecialChars(),
      syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
      getLanguageExtension(file),
      EditorState.readOnly.of(true),
      EditorView.editable.of(false),
      EditorView.lineWrapping,
      EditorView.decorations.of(decorations),
      EditorView.updateListener.of((update) => {
        if (!update.selectionSet) return;
        const selection = update.state.selection.main;
        if (selection.empty) {
          selectionHandler.current(null);
          return;
        }

        const fromLocalIndex =
          update.state.doc.lineAt(selection.from).number - 1;
        const toLocalIndex =
          update.state.doc.lineAt(Math.max(selection.from, selection.to - 1))
            .number - 1;
        const fromIndex = startIndex + fromLocalIndex;
        const toIndex = startIndex + toLocalIndex;

        selectionHandler.current({
          fromIndex,
          toIndex,
          fromLine: getSourceLineNumber(lines[fromLocalIndex], fromIndex + 1),
          toLine: getSourceLineNumber(lines[toLocalIndex], toIndex + 1),
        });
      }),
      EditorView.theme({
        "&": {
          backgroundColor: "var(--color-background)",
          color: "var(--color-text)",
        },
        ".cm-scroller": { fontFamily: "var(--font-mono)", fontSize: "13px" },
        ".cm-gutters": {
          backgroundColor: "var(--color-surface)",
          borderRight: "1px solid var(--color-border)",
          color: "var(--color-muted)",
        },
      }),
    ];
  }, [file, lines, startIndex]);

  useEffect(() => {
    if (!hostRef.current) return;
    const state = EditorState.create({ doc: value, extensions });
    const view = new EditorView({ state, parent: hostRef.current });

    return () => view.destroy();
  }, [extensions, value]);

  return <div ref={hostRef} className={styles.codeMirror} />;
}

export { CodeMirrorEditor };
