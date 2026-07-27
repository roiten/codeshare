import { StreamLanguage } from '@codemirror/language';
import { css } from '@codemirror/lang-css';
import { html } from '@codemirror/lang-html';
import { javascript } from '@codemirror/lang-javascript';
import { json } from '@codemirror/lang-json';
import { markdown } from '@codemirror/lang-markdown';
import { yaml } from '@codemirror/lang-yaml';
import { go } from '@codemirror/legacy-modes/mode/go';
import type { Extension } from '@codemirror/state';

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

export { getLanguageExtension };
