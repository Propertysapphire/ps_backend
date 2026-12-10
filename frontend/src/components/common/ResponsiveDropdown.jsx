import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Check, ChevronDown } from 'lucide-react'

export function ResponsiveDropdown({
  id,
  labelId,
  value,
  options = [],
  placeholder,
  disabled,
  hasError,
  onChange,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const [position, setPosition] = useState(null)
  const triggerRef = useRef(null)
  const menuRef = useRef(null)
  const optionRefs = useRef([])
  const listboxId = `${id}-listbox`

  const dropdownOptions = [
    { id: 'empty', value: '', label: placeholder },
    ...options,
  ]

  if (value && !options.some((option) => option.value === value)) {
    dropdownOptions.push({ id: 'current', value, label: value })
  }

  const selectedIndex = dropdownOptions.findIndex((option) => option.value === value)
  const selectedOption = selectedIndex >= 0 ? dropdownOptions[selectedIndex] : null
  const displayValue = selectedOption?.label || value || placeholder

  useLayoutEffect(() => {
    if (!isOpen) return undefined

    function updatePosition() {
      const trigger = triggerRef.current
      if (!trigger) return

      const rect = trigger.getBoundingClientRect()
      const viewportWidth = window.innerWidth
      const viewportHeight = window.innerHeight
      const margin = 12

      if (rect.bottom < 0 || rect.top > viewportHeight) {
        setIsOpen(false)
        return
      }

      const spaceAbove = Math.max(0, rect.top - margin)
      const spaceBelow = Math.max(0, viewportHeight - rect.bottom - margin)
      const opensAbove = spaceAbove > spaceBelow
      const maxHeight = Math.max(
        48,
        Math.min(280, Math.max(spaceAbove, spaceBelow) - 8),
      )
      const estimatedHeight = Math.min(maxHeight, dropdownOptions.length * 40 + 8)
      const width = Math.min(rect.width, viewportWidth - margin * 2)
      const left = Math.max(
        margin,
        Math.min(rect.left, viewportWidth - width - margin),
      )
      const top = opensAbove
        ? Math.max(margin, rect.top - estimatedHeight - 6)
        : Math.min(
            rect.bottom + 6,
            viewportHeight - estimatedHeight - margin,
          )

      setPosition({ top, left, width, maxHeight })
    }

    function handleOutsidePointerDown(event) {
      if (
        !triggerRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setIsOpen(false)
      }
    }

    updatePosition()
    window.addEventListener('resize', updatePosition)
    document.addEventListener('scroll', updatePosition, true)
    document.addEventListener('pointerdown', handleOutsidePointerDown)

    return () => {
      window.removeEventListener('resize', updatePosition)
      document.removeEventListener('scroll', updatePosition, true)
      document.removeEventListener('pointerdown', handleOutsidePointerDown)
    }
  }, [isOpen, dropdownOptions.length])

  useLayoutEffect(() => {
    if (isOpen) {
      optionRefs.current[activeIndex]?.scrollIntoView({ block: 'nearest' })
    }
  }, [activeIndex, isOpen])

  function openAt(index) {
    setActiveIndex(Math.max(0, Math.min(index, dropdownOptions.length - 1)))
    setIsOpen(true)
  }

  function selectOption(option) {
    onChange(option.value)
    setIsOpen(false)
  }

  function handleKeyDown(event) {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      openAt(isOpen ? activeIndex + 1 : selectedIndex > 0 ? selectedIndex : 1)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      openAt(
        isOpen
          ? activeIndex - 1
          : selectedIndex > 0
            ? selectedIndex
            : dropdownOptions.length - 1,
      )
    } else if (event.key === 'Home' && isOpen) {
      event.preventDefault()
      openAt(dropdownOptions.length > 1 ? 1 : 0)
    } else if (event.key === 'End' && isOpen) {
      event.preventDefault()
      openAt(dropdownOptions.length - 1)
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (isOpen) {
        selectOption(dropdownOptions[activeIndex])
      } else {
        openAt(
          selectedIndex > 0
            ? selectedIndex
            : Math.min(1, dropdownOptions.length - 1),
        )
      }
    } else if (event.key === 'Escape' && isOpen) {
      event.preventDefault()
      setIsOpen(false)
    } else if (event.key === 'Tab' && isOpen) {
      setIsOpen(false)
    }
  }

  return (
    <>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={isOpen ? listboxId : undefined}
        aria-activedescendant={
          isOpen ? `${listboxId}-option-${activeIndex}` : undefined
        }
        aria-invalid={hasError || undefined}
        disabled={disabled}
        onClick={() => {
          if (isOpen) {
            setIsOpen(false)
          } else {
            openAt(
              selectedIndex > 0
                ? selectedIndex
                : Math.min(1, dropdownOptions.length - 1),
            )
          }
        }}
        onKeyDown={handleKeyDown}
        className={`flex w-full items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left bg-white focus:outline-none focus:ring-2 focus:ring-[#C6A15B]/20 disabled:opacity-60 disabled:cursor-not-allowed ${
          hasError
            ? 'border-red-500 bg-red-50/50'
            : 'border-slate-200 focus:border-[#C6A15B]'
        } ${value ? 'text-[#174A85]' : 'text-slate-500'}`}
      >
        <span className="truncate">{displayValue}</span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      {isOpen &&
        position &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={labelId}
            style={{
              position: 'fixed',
              top: position.top,
              left: position.left,
              width: position.width,
              maxHeight: position.maxHeight,
            }}
            className="z-[100] overflow-y-auto overscroll-contain rounded-xl border border-slate-200 bg-white p-1 shadow-xl"
          >
            {dropdownOptions.map((option, index) => (
              <div
                ref={(element) => {
                  optionRefs.current[index] = element
                }}
                id={`${listboxId}-option-${index}`}
                key={option.id}
                role="option"
                aria-selected={value === option.value}
                onMouseEnter={() => setActiveIndex(index)}
                onClick={() => selectOption(option)}
                className={`flex min-h-10 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm ${
                  activeIndex === index
                    ? 'bg-slate-100 text-[#102B50]'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="truncate">{option.label}</span>
                {value === option.value && (
                  <Check size={15} aria-hidden="true" className="shrink-0 text-[#174A85]" />
                )}
              </div>
            ))}
          </div>,
          document.body,
        )}
    </>
  )
}
