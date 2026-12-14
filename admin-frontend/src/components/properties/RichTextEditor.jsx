import { useEffect, useRef, useState } from 'react'
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Eye,
  Highlighter,
  IndentDecrease,
  IndentIncrease,
  Italic,
  Link2,
  List,
  ListOrdered,
  Palette,
  Pencil,
  Redo2,
  RemoveFormatting,
  Strikethrough,
  Underline,
  Undo2,
  Unlink,
} from 'lucide-react'

const HAS_HTML_TAG_RE = /<\/?[a-z][\s\S]*>/i

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function toEditorHtml(value) {
  const raw = typeof value === 'string' ? value : ''
  if (!raw.trim()) return ''
  if (HAS_HTML_TAG_RE.test(raw)) return raw
  return raw
    .split(/\n{2,}/)
    .map((para) => `<p>${escapeHtml(para).replace(/\n/g, '<br />')}</p>`)
    .join('')
}

function isEditorEmpty(html) {
  if (!html) return true
  const text = html
    .replace(/<br\s*\/?>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .trim()
  return text.length === 0
}

function ToolbarButton({ onClick, active = false, disabled = false, title, children }) {
  return (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault()
        if (!disabled) onClick?.()
      }}
      disabled={disabled}
      title={title}
      aria-label={title}
      className={`inline-flex items-center justify-center w-7.5 h-7.5 rounded-sm text-xs transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
        active
          ? 'bg-primary-soft text-primary border border-primary/30'
          : 'text-text-secondary hover:text-text-primary hover:bg-surface-secondary border border-transparent'
      }`}
    >
      {children}
    </button>
  )
}

export function RichTextEditor({
  id = 'prop-desc',
  value = '',
  onChange,
  placeholder = 'Write a detailed property overview, key highlights, and lifestyle features...',
  disabled = false,
}) {
  const editorRef = useRef(null)
  const lastEmittedRef = useRef(value || '')
  const [mode, setMode] = useState('edit') // 'edit' | 'preview'
  const [showLinkInput, setShowLinkInput] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')
  const savedSelectionRef = useRef(null)
  const [activeFormats, setActiveFormats] = useState({})

  useEffect(() => {
    const el = editorRef.current
    if (!el || mode !== 'edit') return
    const normalized = toEditorHtml(value)
    if (value !== lastEmittedRef.current || (!el.innerHTML && normalized)) {
      el.innerHTML = normalized
      lastEmittedRef.current = value || ''
    }
  }, [value, mode])

  function syncToolbarState() {
    if (typeof document === 'undefined') return
    try {
      setActiveFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strikeThrough: document.queryCommandState('strikeThrough'),
        insertUnorderedList: document.queryCommandState('insertUnorderedList'),
        insertOrderedList: document.queryCommandState('insertOrderedList'),
        justifyLeft: document.queryCommandState('justifyLeft'),
        justifyCenter: document.queryCommandState('justifyCenter'),
        justifyRight: document.queryCommandState('justifyRight'),
        justifyFull: document.queryCommandState('justifyFull'),
      })
    } catch {
      // Ignore queryCommandState errors on unsupported selections
    }
  }

  function emitChange() {
    const el = editorRef.current
    if (!el) return
    const html = el.innerHTML
    const nextValue = isEditorEmpty(html) ? '' : html
    lastEmittedRef.current = nextValue
    onChange?.(nextValue)
    syncToolbarState()
  }

  function runCommand(command, commandValue = null) {
    if (disabled || mode !== 'edit') return
    const el = editorRef.current
    if (!el) return
    el.focus()
    try {
      document.execCommand('defaultParagraphSeparator', false, 'p')
      document.execCommand(command, false, commandValue)
    } catch {
      // Ignore unsupported execCommand calls
    }
    emitChange()
  }

  function saveSelection() {
    const sel = window.getSelection()
    if (sel && sel.rangeCount > 0) {
      savedSelectionRef.current = sel.getRangeAt(0).cloneRange()
    }
  }

  function restoreSelection() {
    const sel = window.getSelection()
    if (sel && savedSelectionRef.current) {
      sel.removeAllRanges()
      sel.addRange(savedSelectionRef.current)
    }
  }

  function handleOpenLinkPopover() {
    if (disabled || mode !== 'edit') return
    saveSelection()
    setLinkUrl('https://')
    setShowLinkInput((prev) => !prev)
  }

  function handleApplyLink(e) {
    e.preventDefault()
    const trimmed = linkUrl.trim()
    if (!trimmed) return
    const safeHref = /^(https?:\/\/|mailto:|tel:|\/)/i.test(trimmed)
      ? trimmed
      : `https://${trimmed}`
    editorRef.current?.focus()
    restoreSelection()
    runCommand('createLink', safeHref)
    setShowLinkInput(false)
    setLinkUrl('')
  }

  const previewHtml = toEditorHtml(value)

  return (
    <div className="border border-border rounded-sm bg-surface overflow-hidden focus-within:border-primary focus-within:ring-3 focus-within:ring-focus-ring transition-colors">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-2 bg-surface-secondary border-b border-border">
        <div className="flex flex-wrap items-center gap-1">
          {/* Undo / Redo */}
          <ToolbarButton
            title="Undo"
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('undo')}
          >
            <Undo2 size={14} />
          </ToolbarButton>
          <ToolbarButton
            title="Redo"
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('redo')}
          >
            <Redo2 size={14} />
          </ToolbarButton>

          <span className="w-px h-5 bg-border mx-1" aria-hidden="true" />

          {/* Block Format */}
          <select
            aria-label="Heading level"
            title="Heading / Paragraph"
            disabled={disabled || mode !== 'edit'}
            defaultValue="p"
            onChange={(e) => runCommand('formatBlock', `<${e.target.value}>`)}
            className="h-7.5 px-2 rounded-sm border border-border bg-surface text-xs font-medium text-text-primary focus:outline-none cursor-pointer disabled:opacity-50"
          >
            <option value="p">Normal</option>
            <option value="h1">Heading 1</option>
            <option value="h2">Heading 2</option>
            <option value="h3">Heading 3</option>
          </select>

          {/* Font Size */}
          <select
            aria-label="Font size"
            title="Font size"
            disabled={disabled || mode !== 'edit'}
            defaultValue="3"
            onChange={(e) => runCommand('fontSize', e.target.value)}
            className="h-7.5 px-2 rounded-sm border border-border bg-surface text-xs font-medium text-text-primary focus:outline-none cursor-pointer disabled:opacity-50"
          >
            <option value="2">Small</option>
            <option value="3">Normal</option>
            <option value="4">Large</option>
            <option value="5">Extra Large</option>
          </select>

          <span className="w-px h-5 bg-border mx-1" aria-hidden="true" />

          {/* Inline Styles */}
          <ToolbarButton
            title="Bold"
            active={activeFormats.bold}
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('bold')}
          >
            <Bold size={14} />
          </ToolbarButton>
          <ToolbarButton
            title="Italic"
            active={activeFormats.italic}
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('italic')}
          >
            <Italic size={14} />
          </ToolbarButton>
          <ToolbarButton
            title="Underline"
            active={activeFormats.underline}
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('underline')}
          >
            <Underline size={14} />
          </ToolbarButton>
          <ToolbarButton
            title="Strikethrough"
            active={activeFormats.strikeThrough}
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('strikeThrough')}
          >
            <Strikethrough size={14} />
          </ToolbarButton>

          <span className="w-px h-5 bg-border mx-1" aria-hidden="true" />

          {/* Text & Highlight Color */}
          <label
            title="Text color"
            className="inline-flex items-center justify-center w-7.5 h-7.5 rounded-sm text-text-secondary hover:text-text-primary hover:bg-surface cursor-pointer relative"
          >
            <Palette size={14} />
            <input
              type="color"
              aria-label="Text color"
              disabled={disabled || mode !== 'edit'}
              onChange={(e) => runCommand('foreColor', e.target.value)}
              className="sr-only"
            />
          </label>
          <label
            title="Highlight color"
            className="inline-flex items-center justify-center w-7.5 h-7.5 rounded-sm text-text-secondary hover:text-text-primary hover:bg-surface cursor-pointer relative"
          >
            <Highlighter size={14} />
            <input
              type="color"
              aria-label="Highlight color"
              defaultValue="#fef08a"
              disabled={disabled || mode !== 'edit'}
              onChange={(e) => runCommand('hiliteColor', e.target.value)}
              className="sr-only"
            />
          </label>

          <span className="w-px h-5 bg-border mx-1" aria-hidden="true" />

          {/* Alignment */}
          <ToolbarButton
            title="Align Left"
            active={activeFormats.justifyLeft}
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('justifyLeft')}
          >
            <AlignLeft size={14} />
          </ToolbarButton>
          <ToolbarButton
            title="Align Center"
            active={activeFormats.justifyCenter}
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('justifyCenter')}
          >
            <AlignCenter size={14} />
          </ToolbarButton>
          <ToolbarButton
            title="Align Right"
            active={activeFormats.justifyRight}
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('justifyRight')}
          >
            <AlignRight size={14} />
          </ToolbarButton>
          <ToolbarButton
            title="Justify"
            active={activeFormats.justifyFull}
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('justifyFull')}
          >
            <AlignJustify size={14} />
          </ToolbarButton>

          <span className="w-px h-5 bg-border mx-1" aria-hidden="true" />

          {/* Lists & Indentation */}
          <ToolbarButton
            title="Bullet List"
            active={activeFormats.insertUnorderedList}
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('insertUnorderedList')}
          >
            <List size={14} />
          </ToolbarButton>
          <ToolbarButton
            title="Numbered List"
            active={activeFormats.insertOrderedList}
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('insertOrderedList')}
          >
            <ListOrdered size={14} />
          </ToolbarButton>
          <ToolbarButton
            title="Indent"
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('indent')}
          >
            <IndentIncrease size={14} />
          </ToolbarButton>
          <ToolbarButton
            title="Outdent"
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('outdent')}
          >
            <IndentDecrease size={14} />
          </ToolbarButton>

          <span className="w-px h-5 bg-border mx-1" aria-hidden="true" />

          {/* Links & Clear */}
          <ToolbarButton
            title="Insert Link"
            active={showLinkInput}
            disabled={disabled || mode !== 'edit'}
            onClick={handleOpenLinkPopover}
          >
            <Link2 size={14} />
          </ToolbarButton>
          <ToolbarButton
            title="Remove Link"
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('unlink')}
          >
            <Unlink size={14} />
          </ToolbarButton>
          <ToolbarButton
            title="Clear Formatting"
            disabled={disabled || mode !== 'edit'}
            onClick={() => runCommand('removeFormat')}
          >
            <RemoveFormatting size={14} />
          </ToolbarButton>
        </div>

        {/* Write / Live Preview Toggle */}
        <div className="inline-flex rounded-sm border border-border bg-surface p-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setMode('edit')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-medium cursor-pointer transition-colors ${
              mode === 'edit'
                ? 'bg-primary text-text-on-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Pencil size={12} />
            Write
          </button>
          <button
            type="button"
            onClick={() => {
              setShowLinkInput(false)
              setMode('preview')
            }}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm text-xs font-medium cursor-pointer transition-colors ${
              mode === 'preview'
                ? 'bg-primary text-text-on-primary'
                : 'text-text-secondary hover:text-text-primary'
            }`}
          >
            <Eye size={12} />
            Preview
          </button>
        </div>
      </div>

      {/* Inline Link Input */}
      {showLinkInput && mode === 'edit' && (
        <div className="flex flex-wrap items-center gap-2 px-3 py-2 bg-surface-secondary border-b border-border">
          <input
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://example.com"
            className="ps-input h-8 flex-1 min-w-[180px] text-xs"
          />
          <button
            type="button"
            onClick={handleApplyLink}
            className="ps-btn ps-btn-primary h-8 px-3 text-xs"
          >
            Apply Link
          </button>
          <button
            type="button"
            onClick={() => setShowLinkInput(false)}
            className="ps-btn ps-btn-secondary h-8 px-3 text-xs"
          >
            Cancel
          </button>
        </div>
      )}

      {/* Editor Canvas / Live Preview */}
      {mode === 'edit' ? (
        <div className="relative">
          {!value && (
            <div className="pointer-events-none absolute top-3 left-3.5 right-3.5 text-sm text-text-secondary">
              {placeholder}
            </div>
          )}
          <div
            id={id}
            ref={editorRef}
            role="textbox"
            aria-multiline="true"
            aria-label="Full Description"
            contentEditable={!disabled}
            suppressContentEditableWarning
            onInput={emitChange}
            onBlur={emitChange}
            onKeyUp={syncToolbarState}
            onMouseUp={syncToolbarState}
            className="ps-rich-text min-h-[180px] max-h-[380px] overflow-y-auto p-3.5 text-sm text-text-primary focus:outline-none"
          />
        </div>
      ) : (
        <div className="ps-rich-text min-h-[180px] max-h-[380px] overflow-y-auto p-3.5 text-sm text-text-primary bg-surface">
          {previewHtml ? (
            <div dangerouslySetInnerHTML={{ __html: previewHtml }} />
          ) : (
            <p className="text-text-secondary italic">Nothing to preview yet.</p>
          )}
        </div>
      )}
    </div>
  )
}
