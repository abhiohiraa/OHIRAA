"use client";

import { useEffect, useRef } from "react";
import { sanitizeRichTextHtml } from "@/lib/sanitize-html";

const actions = [
  ["Paragraph", "formatBlock", "<p>"], ["H1", "formatBlock", "<h2>"], ["H2", "formatBlock", "<h3>"],
  ["Bold", "bold", ""], ["Italic", "italic", ""], ["Underline", "underline", ""], ["Strike", "strikeThrough", ""],
  ["Bullets", "insertUnorderedList", ""], ["Numbering", "insertOrderedList", ""], ["Quote", "formatBlock", "<blockquote>"],
  ["Align left", "justifyLeft", ""], ["Align center", "justifyCenter", ""], ["Align right", "justifyRight", ""],
] as const;

export function RichArticleEditor({ value, onChange, onInsertProduct, compact = false, id }: { value: string; onChange: (html: string) => void; onInsertProduct: () => void; compact?: boolean; id?: string }) {
  const editor = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (editor.current && document.activeElement !== editor.current) editor.current.innerHTML = sanitizeRichTextHtml(value);
  }, [value]);
  function run(command: string, argument?: string) {
    editor.current?.focus();
    if (command === "createLink") {
      const href = window.prompt("Enter a link");
      if (href && /^(https?:|mailto:|\/)/i.test(href)) document.execCommand(command, false, href);
    } else document.execCommand(command, false, argument);
    if (editor.current) onChange(sanitizeRichTextHtml(editor.current.innerHTML));
  }
  return <div className="adm-blog-rich-editor">
    <div className="adm-blog-rich-toolbar" role="toolbar" aria-label="Article formatting">
      {(compact ? [actions[0], actions[3], actions[4], actions[5], actions[1], actions[2], actions[7], actions[8], actions[10], actions[11], actions[12]] : actions).map(([label, command, argument]) => <button key={label} type="button" title={label} aria-label={label} onMouseDown={event => event.preventDefault()} onClick={() => run(command, argument)}>{compact ? ({ Bold: "B", Italic: "I", Underline: "U", Bullets: "• List", Numbering: "1. List", "Align left": "Left", "Align center": "Center", "Align right": "Right" } as Record<string, string>)[label] ?? label : label}</button>)}
      <button type="button" onMouseDown={event => event.preventDefault()} onClick={() => run("createLink")}>Link</button>
      <button type="button" onMouseDown={event => event.preventDefault()} onClick={() => { const url = window.prompt("Image URL"); if (url && /^(https:\/\/|\/)/i.test(url)) run("insertImage", url); }}>Image</button>
      <button type="button" onMouseDown={event => event.preventDefault()} onClick={() => { const url = window.prompt("Video URL (HTTPS)"); if (url && /^https:\/\//i.test(url)) { editor.current?.focus(); document.execCommand("insertHTML", false, `<video controls src="${url.replaceAll('"', "")}"></video>`); if (editor.current) onChange(sanitizeRichTextHtml(editor.current.innerHTML)); } }}>Video</button>
      {!compact && <button type="button" onMouseDown={event => event.preventDefault()} onClick={onInsertProduct}>Insert product</button>}
      {!compact && <><button type="button" onMouseDown={event => event.preventDefault()} onClick={() => run("undo")}>Undo</button><button type="button" onMouseDown={event => event.preventDefault()} onClick={() => run("redo")}>Redo</button></>}
      <button type="button" onMouseDown={event => event.preventDefault()} onClick={() => run("removeFormat")}>Clear</button>
    </div>
    <div id={id} ref={editor} className="adm-blog-rich-canvas" contentEditable suppressContentEditableWarning role="textbox" aria-label="Article body" aria-multiline="true"
      onInput={event => onChange(sanitizeRichTextHtml(event.currentTarget.innerHTML))} />
    {!compact && <small>Write and format the article here. Product showcases can be added below as editable catalog linked blocks.</small>}
  </div>;
}
