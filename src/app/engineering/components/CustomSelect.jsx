'use client';

import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, Check } from 'lucide-react';

const STATUS_PRESETS = {
    // Tasks
    todo: { label: 'To Do', dot: 'bg-zinc-400' },
    in_progress: { label: 'In Progress', dot: 'bg-amber-400' },
    blocked: { label: 'Blocked', dot: 'bg-rose-400' },
    done: { label: 'Done', dot: 'bg-emerald-400' },
    
    // Milestones / Projects
    not_started: { label: 'Not Started', dot: 'bg-zinc-500' },
    planned: { label: 'Planned', dot: 'bg-zinc-400' },
    completed: { label: 'Completed', dot: 'bg-emerald-400' },
    demonstrated: { label: 'Demonstrated', dot: 'bg-emerald-400' },
    shipped: { label: 'Shipped', dot: 'bg-emerald-400' },

    // Priorities
    critical: { label: 'Critical', dot: 'bg-rose-400' },
    high: { label: 'High', dot: 'bg-amber-400' },
    medium: { label: 'Medium', dot: 'bg-zinc-300' },
    low: { label: 'Low', dot: 'bg-zinc-500' },

    // Career
    watching: { label: 'Watching', dot: 'bg-zinc-400' },
    researching: { label: 'Researching', dot: 'bg-zinc-300' },
    ready_to_apply: { label: 'Ready to Apply', dot: 'bg-amber-400' },
    applied: { label: 'Applied', dot: 'bg-amber-400' },
    screening: { label: 'Screening', dot: 'bg-amber-400' },
    interviewing: { label: 'Interviewing', dot: 'bg-emerald-400' },
    offer: { label: 'Offer', dot: 'bg-emerald-400' },
    rejected: { label: 'Rejected', dot: 'bg-rose-400' },

    // Resources
    queued: { label: 'Queued', dot: 'bg-zinc-400' },
    in_use: { label: 'In Use', dot: 'bg-amber-400' },
    reference: { label: 'Reference', dot: 'bg-zinc-400' },
    book: { label: 'Book', dot: 'bg-zinc-400' },
    documentation: { label: 'Documentation', dot: 'bg-zinc-400' },
    article: { label: 'Paper / Article', dot: 'bg-zinc-400' },
    course: { label: 'Course / Tutorial', dot: 'bg-zinc-400' },
    tool: { label: 'Tool / Benchmark', dot: 'bg-zinc-400' }
};

export default function CustomSelect({
    value,
    onChange,
    options = [],
    placeholder = 'Select...',
    size = 'sm', // 'sm' | 'md' | 'lg'
    align = 'left', // 'left' | 'right'
    showDot = true,
    disabled = false,
    className = '',
    menuClassName = '',
    ariaLabel = 'Select option'
}) {
    const [isOpen, setIsOpen] = useState(false);
    const [menuPosition, setMenuPosition] = useState(null);
    const [mounted, setMounted] = useState(false);
    const triggerRef = useRef(null);
    const menuRef = useRef(null);

    useEffect(() => {
        setMounted(true);
    }, []);

    // Format normalized options
    const normalizedOptions = options.map(opt => {
        if (typeof opt === 'string') {
            const preset = STATUS_PRESETS[opt];
            return {
                value: opt,
                label: preset ? preset.label : opt.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
                dot: preset?.dot || null
            };
        }
        const preset = STATUS_PRESETS[opt.value];
        return {
            value: opt.value,
            label: opt.label || preset?.label || String(opt.value),
            dot: opt.dot || (showDot ? preset?.dot : null)
        };
    });

    const currentOption = normalizedOptions.find(o => o.value === value) || {
        value,
        label: STATUS_PRESETS[value]?.label || (value ? String(value).replace(/_/g, ' ') : placeholder),
        dot: STATUS_PRESETS[value]?.dot || null
    };

    // Calculate menu popup coordinates on trigger
    const updatePosition = () => {
        if (!triggerRef.current) return;
        const rect = triggerRef.current.getBoundingClientRect();
        const spaceBelow = window.innerHeight - rect.bottom;
        const openUpward = spaceBelow < 220 && rect.top > 220;

        setMenuPosition({
            top: openUpward ? (rect.top - 6) : (rect.bottom + 6),
            transform: openUpward ? 'translateY(-100%)' : 'translateY(0)',
            left: align === 'right' ? 'auto' : Math.max(8, rect.left),
            right: align === 'right' ? Math.max(8, window.innerWidth - rect.right) : 'auto',
            minWidth: Math.max(rect.width, 140),
            maxHeight: 280
        });
    };

    const handleToggle = () => {
        if (disabled) return;
        if (!isOpen) {
            updatePosition();
            setIsOpen(true);
        } else {
            setIsOpen(false);
        }
    };

    // Close on click outside or escape
    useEffect(() => {
        if (!isOpen) return;

        const handleScroll = (e) => {
            // If scrolling outside the menu, update position or close if moved away
            if (menuRef.current && menuRef.current.contains(e.target)) return;
            updatePosition();
        };

        const handleClickOutside = (e) => {
            if (
                triggerRef.current && !triggerRef.current.contains(e.target) &&
                menuRef.current && !menuRef.current.contains(e.target)
            ) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                setIsOpen(false);
            }
        };

        window.addEventListener('scroll', handleScroll, true);
        window.addEventListener('resize', updatePosition);
        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);

        return () => {
            window.removeEventListener('scroll', handleScroll, true);
            window.removeEventListener('resize', updatePosition);
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    const handleSelect = (val) => {
        if (onChange) onChange(val);
        setIsOpen(false);
    };

    // Sizing variants
    const sizeClasses = {
        sm: 'text-[11px] px-2.5 py-1 gap-1.5 rounded-lg',
        md: 'text-xs px-3 py-1.5 gap-2 rounded-xl',
        lg: 'text-xs px-3.5 py-2 gap-2 rounded-xl'
    };

    return (
        <div className="relative inline-block font-sans">
            <button
                ref={triggerRef}
                type="button"
                onClick={handleToggle}
                disabled={disabled}
                aria-label={ariaLabel}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                className={`
                    flex items-center justify-between
                    bg-zinc-900/90 hover:bg-zinc-800 text-zinc-200 hover:text-white
                    border border-zinc-700/80 hover:border-zinc-600
                    focus:outline-none focus:ring-1 focus:ring-zinc-400
                    transition-all duration-150 cursor-pointer select-none font-medium
                    ${disabled ? 'opacity-50 cursor-not-allowed' : 'active:scale-[0.98]'}
                    ${sizeClasses[size] || sizeClasses.sm}
                    ${className}
                `}
            >
                <span className="flex items-center gap-1.5 truncate">
                    {showDot && currentOption.dot && (
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${currentOption.dot}`} />
                    )}
                    <span className="truncate">{currentOption.label}</span>
                </span>
                <ChevronDown 
                    size={size === 'sm' ? 12 : 14} 
                    className={`text-zinc-400 shrink-0 transition-transform duration-150 ${isOpen ? 'rotate-180 text-zinc-200' : ''}`}
                />
            </button>

            {/* Portal-rendered floating dropdown menu */}
            {isOpen && mounted && menuPosition && createPortal(
                <div
                    ref={menuRef}
                    style={{
                        position: 'fixed',
                        top: menuPosition.top,
                        left: menuPosition.left,
                        right: menuPosition.right,
                        transform: menuPosition.transform,
                        minWidth: menuPosition.minWidth,
                        maxHeight: menuPosition.maxHeight,
                        zIndex: 99999
                    }}
                    role="listbox"
                    className={`
                        bg-[#141417] border border-zinc-700/90
                        rounded-xl shadow-2xl shadow-black/90 p-1
                        overflow-y-auto backdrop-blur-xl
                        animate-in fade-in zoom-in-95 duration-100 font-sans
                        ${menuClassName}
                    `}
                >
                    {normalizedOptions.map(opt => {
                        const isSelected = opt.value === value;
                        return (
                            <button
                                key={opt.value}
                                type="button"
                                role="option"
                                aria-selected={isSelected}
                                onClick={() => handleSelect(opt.value)}
                                className={`
                                    w-full text-left flex items-center justify-between
                                    px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors
                                    ${isSelected 
                                        ? 'bg-zinc-800 text-white font-semibold' 
                                        : 'text-zinc-300 hover:bg-zinc-800/60 hover:text-white'
                                    }
                                `}
                            >
                                <span className="flex items-center gap-2 truncate">
                                    {showDot && opt.dot && (
                                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${opt.dot}`} />
                                    )}
                                    <span className="truncate">{opt.label}</span>
                                </span>
                                {isSelected && (
                                    <Check size={13} className="text-white shrink-0 ml-2" />
                                )}
                            </button>
                        );
                    })}
                </div>,
                document.body
            )}
        </div>
    );
}
