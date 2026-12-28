"use client";

import { useEffect, useRef, useState } from "react";
import { sanitizeRichTextHtml } from "@/lib/sanitize-html";

type Props = {
  id?: string;
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
};

export function RichTextEditor({ id, value, onChange, placeholder = "Describe craftsmanship, stone details, and care..." }: Props) {
  const editorRef = useRef<HTMLDivElement>(null);
  const lastHtmlRef = useRef(value);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");

  useEffect(() => {
    const el = editorRef.current;
    if (!el) return;
    if (value !== lastHtmlRef.current) {
      el.innerHTML = sanitizeRichTextHtml(value);
      lastHtmlRef.current = value;
    }
  }, [value]);

  useEffect(() => {
    const el = editorRef.current;
    if (el && value) {
      el.innerHTML = sanitizeRichTextHtml(value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function emit() {
    const el = editorRef.current;
    if (!el) return;
    const cleaned = sanitizeRichTextHtml(el.innerHTML);
    lastHtmlRef.current = cleaned;
    onChange(cleaned);
  }

  function exec(command: string, commandValue?: string) {
    editorRef.current?.focus();
    document.execCommand(command, false, commandValue);
    emit();
  }

  function applyLink() {
    const url = linkUrl.trim();
    if (url) exec("createLink", url);
    setLinkUrl("");
    setLinkOpen(false);
  }

  return (
    <div className="adm-rte">
      <div className="adm-rte-toolbar" role="toolbar" aria-label="Description formatting">
        <button type="button" title="Bold" onClick={() => exec("bold")}><strong>B</strong></button>
        <button type="button" title="Italic" onClick={() => exec("italic")}><em>I</em></button>
        <button type="button" title="Underline" onClick={() => exec("underline")}><u>U</u></button>
        <span className="adm-rte-sep" aria-hidden="true" />
        <button type="button" title="Heading 2" onClick={() => exec("formatBlock", "<h2>")}>H2</button>
        <button type="button" title="Heading 3" onClick={() => exec("formatBlock", "<h3>")}>H3</button>
        <button type="button" title="Paragraph" onClick={() => exec("formatBlock", "<p>")}>P</button>
        <span className="adm-rte-sep" aria-hidden="true" />
        <button type="button" title="Bullet list" onClick={() => exec("insertUnorderedList")}>• List</button>
        <button type="button" title="Numbered list" onClick={() => exec("insertOrderedList")}>1. List</button>
        <span className="adm-rte-sep" aria-hidden="true" />
        <button type="button" title="Insert link" onClick={() => setLinkOpen((v) => !v)}>Link</button>
        <button type="button" title="Align left" onClick={() => exec("justifyLeft")}>Left</button>
        <button type="button" title="Align center" onClick={() => exec("justifyCenter")}>Center</button>
        <button type="button" title="Align right" onClick={() => exec("justifyRight")}>Right</button>
        <span className="adm-rte-sep" aria-hidden="true" />
        <button type="button" title="Clear formatting" onClick={() => exec("removeFormat")}>Clear</button>
      </div>

      {linkOpen && (
        <div className="adm-rte-linkbar">
          <input
            type="url"
            className="adm-input"
            placeholder="https://ohiraa.com/..."
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
            }}
          />
          <button type="button" className="adm-secondary-button" onClick={applyLink}>Apply</button>
          <button type="button" className="adm-link-btn" onClick={() => setLinkOpen(false)}>Cancel</button>
        </div>
      )}

      <div
        id={id}
        ref={editorRef}
        className="adm-rte-surface"
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        data-placeholder={placeholder}
        onInput={emit}
        onBlur={emit}
        onPaste={(e) => {
          e.preventDefault();
          const text = e.clipboardData.getData("text/plain");
          document.execCommand("insertText", false, text);
          emit();
        }}
      />
    </div>
  );
}
