"use client";

import { useEffect, useRef } from "react";
import { basicSetup } from "codemirror";
import { indentWithTab } from "@codemirror/commands";
import { python } from "@codemirror/lang-python";
import { HighlightStyle, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { tags as t } from "@lezer/highlight";
import { lab, useLab } from "@/lib/playground/lab";

export const cmTheme = EditorView.theme({
  "&": { height: "100%", fontSize: "12.5px", backgroundColor: "var(--bg)", color: "var(--fg)" },
  ".cm-scroller": { fontFamily: "var(--font-geist-mono), ui-monospace, monospace", lineHeight: "1.6" },
  ".cm-gutters": { backgroundColor: "var(--bg)", color: "var(--muted)", border: "none", opacity: 0.7 },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "color-mix(in srgb, var(--surface-2) 55%, transparent)" },
  "&.cm-focused": { outline: "none" },
  ".cm-cursor": { borderLeftColor: "var(--accent)" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection": { backgroundColor: "color-mix(in srgb, var(--accent) 22%, transparent) !important" },
  ".cm-tooltip, .cm-panels": { backgroundColor: "var(--surface)", color: "var(--fg)", border: "1px solid var(--border)" },
  ".cm-matchingBracket": { backgroundColor: "var(--accent-soft)", outline: "none" },
});
export const cmColors = syntaxHighlighting(HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.controlKeyword, t.definitionKeyword, t.moduleKeyword], color: "var(--syn-key)" },
  { tag: [t.string, t.special(t.string)], color: "var(--syn-str)" },
  { tag: [t.number, t.bool, t.null], color: "var(--syn-num)" },
  { tag: t.comment, color: "var(--muted)", fontStyle: "italic" },
  { tag: [t.function(t.definition(t.variableName)), t.definition(t.className), t.className], color: "var(--syn-fn)" },
  { tag: t.self, color: "var(--syn-num)" },
]));

export function Editor() {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const lock = useRef(new Compartment());
  const { code, liveCode, error } = useLab();

  useEffect(() => {
    const v = new EditorView({
      parent: host.current!,
      state: EditorState.create({
        doc: lab.get().code,
        extensions: [
          Prec.highest(keymap.of([{ key: "Mod-Enter", run: () => { void lab.runAndShow(); return true; } }])),
          basicSetup, keymap.of([indentWithTab]), python(), indentUnit.of("    "), cmTheme, cmColors,
          lock.current.of(EditorState.readOnly.of(false)),
          EditorView.updateListener.of((u) => { if (u.docChanged && lab.get().liveCode === null) lab.setCode(u.state.doc.toString()); }),
          EditorView.contentAttributes.of({ "aria-label": "Strategy code" }),
        ],
      }),
    });
    view.current = v;
    return () => { v.destroy(); view.current = null; };
  }, []);

  useEffect(() => {
    const v = view.current, want = liveCode ?? code;
    if (!v) return;
    v.dispatch({ effects: lock.current.reconfigure(EditorState.readOnly.of(liveCode !== null)) });
    const have = v.state.doc.toString();
    if (have === want) return;
    // replace only the part that differs, so scroll position, cursor and undo survive
    let a = 0, b = 0;
    while (a < have.length && a < want.length && have[a] === want[a]) a++;
    while (b < have.length - a && b < want.length - a && have[have.length - 1 - b] === want[want.length - 1 - b]) b++;
    v.dispatch({ changes: { from: a, to: have.length - b, insert: want.slice(a, want.length - b) } });
    if (liveCode !== null) v.scrollDOM.scrollTop = v.scrollDOM.scrollHeight;
  }, [code, liveCode]);

  const jump = (n: number) => {
    const v = view.current;
    if (!v || n > v.state.doc.lines) return;
    const pos = v.state.doc.line(n).from;
    v.dispatch({ selection: { anchor: pos }, effects: EditorView.scrollIntoView(pos, { y: "center" }) });
    v.focus();
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div ref={host} className="min-h-0 flex-1 overflow-hidden" />
      {error && (
        <div role="alert" className="flex items-start gap-3 border-t border-border bg-surface px-3 py-2 text-xs">
          <span className="min-w-0 flex-1 break-words font-mono text-danger">{error.message}</span>
          {error.line && <button onClick={() => jump(error.line!)} className="shrink-0 text-fg-soft underline-offset-2 hover:underline">Line {error.line}</button>}
        </div>
      )}
    </div>
  );
}
