import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

interface FilterDropdownProps {
  label: string;
  options: FilterOption[];
  selected: string[];
  onSelectionChange: (selected: string[]) => void;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

export function FilterDropdown({
  label,
  options,
  selected,
  onSelectionChange,
  isOpen,
  onToggle,
  onClose,
}: FilterDropdownProps) {
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        onClose();
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose]);

  const handleToggleOption = (value: string) => {
    if (selected.includes(value)) {
      onSelectionChange(selected.filter((v) => v !== value));
    } else {
      onSelectionChange([...selected, value]);
    }
  };

  const handleClearAll = () => {
    onSelectionChange([]);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={onToggle}
        className={`
          relative min-w-[80px] sm:min-w-[100px]
          flex items-center justify-center gap-1 sm:gap-1.5 px-2.5 sm:px-3 py-2 rounded-md transition-all
          ${isOpen 
            ? 'text-slate-900 bg-slate-100' 
            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }
        `}
        style={{ fontFamily: 'Inter, sans-serif', fontSize: '14px', fontWeight: 500 }}
      >
        <span className="truncate">{label}</span>
        <ChevronDown 
          className={`w-3.5 h-3.5 transition-transform flex-shrink-0 ${isOpen ? 'rotate-180' : ''}`} 
          strokeWidth={2} 
        />
        
        {/* Floating Active Count Badge */}
        <AnimatePresence>
          {selected.length > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              transition={{ duration: 0.15, ease: 'easeOut' }}
              className="absolute -top-1.5 -right-1.5 h-5 min-w-[20px] px-1.5 flex items-center justify-center bg-cyan-500 text-white rounded-full ring-2 ring-white shadow-sm"
              style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', fontWeight: 700 }}
            >
              {selected.length}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15, ease: 'easeOut' }}
            className="absolute top-full left-0 mt-2 w-56 sm:w-64 bg-white rounded-lg shadow-lg ring-1 ring-black/5 overflow-hidden z-50"
          >
            {/* Fixed Header Area - Always maintains height */}
            <div className="h-10 px-3 flex items-center justify-between border-b border-slate-100">
              {/* Left side - could add a label if needed */}
              <div />
              
              {/* Right side - Clear All Button (conditionally rendered) */}
              {selected.length > 0 && (
                <button
                  onClick={handleClearAll}
                  className="text-xs text-cyan-600 hover:text-cyan-700 transition-colors"
                  style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
                >
                  Clear all
                </button>
              )}
            </div>

            {/* Scrollable Options List */}
            <div className="max-h-60 min-h-[100px] overflow-y-auto p-1 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
              {options.map((option) => {
                const isSelected = selected.includes(option.value);
                
                return (
                  <button
                    key={option.value}
                    onClick={() => handleToggleOption(option.value)}
                    className="w-full flex items-center justify-between px-3 py-2 text-sm hover:bg-slate-50 rounded-md transition-colors group"
                  >
                    <div className="flex items-center gap-2.5 flex-1 min-w-0">
                      {/* Custom Checkbox */}
                      <div
                        className={`
                          w-4 h-4 rounded border-2 flex items-center justify-center transition-all flex-shrink-0
                          ${isSelected 
                            ? 'bg-cyan-500 border-cyan-500' 
                            : 'border-slate-300 group-hover:border-slate-400'
                          }
                        `}
                      >
                        {isSelected && (
                          <Check className="w-3 h-3 text-white" strokeWidth={3} />
                        )}
                      </div>
                      
                      <span 
                        className={`truncate ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}
                        style={{ fontFamily: 'Inter, sans-serif', fontWeight: isSelected ? 500 : 400 }}
                      >
                        {option.label}
                      </span>
                    </div>

                    {/* Count Badge (optional) */}
                    {option.count !== undefined && (
                      <span 
                        className="text-xs text-slate-400 ml-2 flex-shrink-0"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        {option.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}