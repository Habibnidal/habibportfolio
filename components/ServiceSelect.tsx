'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

interface ServiceSelectProps {
  value: string
  onChange: (value: string) => void
  options: readonly string[]
  placeholder?: string
  disabled?: boolean
  ariaLabelledBy?: string
}

export function ServiceSelect({
  value,
  onChange,
  options,
  placeholder = 'Select a service',
  disabled = false,
  ariaLabelledBy,
}: ServiceSelectProps) {
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)
  const listboxId = useId()

  useEffect(() => {
    if (!isOpen) return

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    window.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen])

  const handleSelect = (option: string) => {
    onChange(option)
    setIsOpen(false)
  }

  return (
    <div className="service-select" ref={containerRef}>
      <button
        type="button"
        className={`service-select-trigger${isOpen ? ' is-open' : ''}${
          !value ? ' is-placeholder' : ''
        }`}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        aria-labelledby={ariaLabelledBy}
        disabled={disabled}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span>{value || placeholder}</span>
        <ChevronDown
          size={16}
          className={`service-select-chevron${isOpen ? ' is-open' : ''}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <ul
          id={listboxId}
          role="listbox"
          className="service-select-menu"
          aria-label="Service options"
        >
          {options.map((option) => {
            const isSelected = value === option
            return (
              <li
                key={option}
                role="option"
                aria-selected={isSelected}
                className={`service-select-option${isSelected ? ' is-selected' : ''}`}
                onClick={() => handleSelect(option)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    handleSelect(option)
                  }
                }}
                tabIndex={0}
              >
                <span>{option}</span>
                {isSelected && <Check size={14} className="service-select-check" />}
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
