import { useState, useRef, useEffect } from 'react';
import { CheckCircle2, UserCog, Sparkles, Trash2, MoreHorizontal } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';

interface TicketQuickActionsProps {
  ticketId: string;
  onResolve?: (ticketId: string) => void;
  onReassign?: (ticketId: string) => void;
  onAssignToAI?: (ticketId: string) => void;
  onDelete?: (ticketId: string) => void;
}

export function TicketQuickActions({
  ticketId,
  onResolve,
  onReassign,
  onAssignToAI,
  onDelete,
}: TicketQuickActionsProps) {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }

    if (isDropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isDropdownOpen]);

  const handleAction = (callback?: (id: string) => void) => {
    if (callback) {
      callback(ticketId);
    }
    setIsDropdownOpen(false);
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
        className={`p-1.5 rounded transition-all flex items-center justify-center flex-shrink-0 ${
          isDropdownOpen
            ? 'text-slate-600 bg-slate-100'
            : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100'
        }`}
        title="More actions"
      >
        <MoreHorizontal className="w-4 h-4 flex-shrink-0" strokeWidth={2} />
      </button>

      {/* Ultra-Premium Dropdown Menu */}
      <AnimatePresence>
        {isDropdownOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -8 }}
            transition={{ duration: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-full mt-2 w-56 bg-white/95 backdrop-blur-sm rounded-xl shadow-xl shadow-slate-200/50 border border-slate-100 p-1.5 z-50"
          >
            {/* Resolve Ticket */}
            <button
              onClick={() => handleAction(onResolve)}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition-colors hover:bg-slate-50 group"
            >
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" strokeWidth={2} />
                <span
                  className="text-slate-700"
                  style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
                >
                  Mark as Resolved
                </span>
              </div>
              <span
                className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', fontWeight: 500, letterSpacing: '0.02em' }}
              >
                R
              </span>
            </button>

            {/* Reassign */}
            <button
              onClick={() => handleAction(onReassign)}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition-colors hover:bg-slate-50 group"
            >
              <div className="flex items-center gap-2.5">
                <UserCog className="w-4 h-4 text-blue-600 flex-shrink-0" strokeWidth={2} />
                <span
                  className="text-slate-700"
                  style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
                >
                  Reassign Ticket
                </span>
              </div>
              <span
                className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', fontWeight: 500, letterSpacing: '0.02em' }}
              >
                R
              </span>
            </button>

            {/* Assign to AI */}
            <button
              onClick={() => handleAction(onAssignToAI)}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition-colors hover:bg-slate-50 group"
            >
              <div className="flex items-center gap-2.5">
                <Sparkles className="w-4 h-4 text-cyan-600 flex-shrink-0" strokeWidth={2} />
                <span
                  className="text-slate-700"
                  style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
                >
                  Assign to AI
                </span>
              </div>
              <span
                className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', fontWeight: 500, letterSpacing: '0.02em' }}
              >
                ✨ A
              </span>
            </button>

            {/* Separator */}
            <div className="h-px bg-slate-100 my-1 mx-1" />

            {/* Delete Ticket - Destructive Action */}
            <button
              onClick={() => handleAction(onDelete)}
              className="w-full flex items-center justify-between px-2.5 py-2 rounded-lg text-sm transition-colors hover:bg-red-50 group"
            >
              <div className="flex items-center gap-2.5">
                <Trash2 className="w-4 h-4 text-red-600 flex-shrink-0" strokeWidth={2} />
                <span
                  className="text-red-600"
                  style={{ fontFamily: 'Inter, sans-serif', fontWeight: 500 }}
                >
                  Delete Ticket
                </span>
              </div>
              <span
                className="text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                style={{ fontFamily: 'Inter, sans-serif', fontSize: '10px', fontWeight: 500, letterSpacing: '0.02em' }}
              >
                ⌘⌫
              </span>
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
