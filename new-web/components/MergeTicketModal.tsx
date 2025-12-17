import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Search, 
  ArrowLeft,
  RefreshCw,
  Loader2,
  GitMerge,
  CheckCircle2
} from 'lucide-react';
import { useToast } from './ToastContext';

interface MergeTicketModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentTicket: {
    id: string;
    subject: string;
    customer: string;
    status: string;
    date: string;
  };
}

// Mock ticket data for search
const AVAILABLE_TICKETS = [
  { id: 'TKT-1024', subject: 'Unable to login', customer: 'Kwame Mensah', status: 'Open', date: 'Dec 8, 2024' },
  { id: 'TKT-1055', subject: 'Login issues on mobile app', customer: 'Kwame Mensah', status: 'Open', date: 'Dec 10, 2024' },
  { id: 'TKT-1032', subject: 'Password reset not working', customer: 'Kwame Mensah', status: 'In Progress', date: 'Dec 9, 2024' },
  { id: 'TKT-1098', subject: 'Cannot access account', customer: 'Abena Osei', status: 'Open', date: 'Dec 11, 2024' },
  { id: 'TKT-1072', subject: 'Payment failed', customer: 'Yaw Boateng', status: 'In Progress', date: 'Dec 10, 2024' },
  { id: 'TKT-1056', subject: 'Refund request', customer: 'Ama Frimpong', status: 'Open', date: 'Dec 9, 2024' },
  { id: 'TKT-1043', subject: 'Account verification', customer: 'Nana Appiah', status: 'Resolved', date: 'Dec 7, 2024' },
  { id: 'TKT-1089', subject: 'Unable to login after update', customer: 'Kwame Mensah', status: 'Open', date: 'Dec 11, 2024' },
];

interface Ticket {
  id: string;
  subject: string;
  customer: string;
  status: string;
  date: string;
}

// Status badge component - Dot style
function StatusBadge({ status }: { status: string }) {
  const config = {
    'Open': { dot: 'bg-blue-500', text: 'text-blue-700' },
    'In Progress': { dot: 'bg-amber-500', text: 'text-amber-700' },
    'Resolved': { dot: 'bg-emerald-500', text: 'text-emerald-700' },
    'Closed': { dot: 'bg-slate-500', text: 'text-slate-700' },
  };
  
  const style = config[status as keyof typeof config] || { dot: 'bg-slate-500', text: 'text-slate-700' };
  
  return (
    <div className="flex items-center gap-1.5">
      <div className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      <span 
        className={`text-[10px] font-medium ${style.text}`}
        style={{ fontFamily: 'Inter, sans-serif' }}
      >
        {status}
      </span>
    </div>
  );
}

// Ticket Card Component for Pipeline
function PipelineTicketCard({ 
  ticket, 
  type, 
  onRemove 
}: { 
  ticket: Ticket; 
  type: 'primary' | 'secondary';
  onRemove?: () => void;
}) {
  const isPrimary = type === 'primary';
  
  return (
    <div 
      className={`flex-1 h-[140px] bg-white rounded-2xl p-4 relative overflow-hidden flex flex-col ${
        isPrimary 
          ? 'shadow-[0_10px_40px_-10px_rgba(16,185,129,0.2)]' 
          : 'shadow-[0_10px_40px_-10px_rgba(245,158,11,0.2)]'
      }`}
    >
      {/* STATIC: Top accent strip */}
      <div 
        className={`absolute top-0 left-0 right-0 h-1 ${
          isPrimary 
            ? 'bg-gradient-to-r from-emerald-400 to-emerald-500' 
            : 'bg-gradient-to-r from-amber-400 to-amber-500'
        }`}
      />
      
      <div className="relative z-10 mt-1">
        {/* STATIC: Label */}
        <div className="flex items-center justify-between mb-3">
          <span 
            className={`text-[10px] font-extrabold uppercase tracking-widest ${
              isPrimary ? 'text-emerald-600' : 'text-amber-600'
            }`}
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            {isPrimary ? 'PRIMARY (KEPT)' : 'SECONDARY (MERGING)'}
          </span>
          {onRemove && (
            <button
              onClick={onRemove}
              className="p-1 hover:bg-slate-100 rounded-md transition-colors"
              aria-label="Remove selection"
            >
              <X className="w-3 h-3 text-slate-400 hover:text-slate-600" strokeWidth={2} />
            </button>
          )}
        </div>
        
        {/* DYNAMIC: Content that swaps (animated) */}
        <AnimatePresence mode="wait">
          <motion.div
            key={ticket.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {/* Ticket ID */}
            <div 
              className="text-xs font-mono font-bold text-slate-400 mb-1"
              style={{ fontFamily: 'SF Mono, Monaco, monospace' }}
            >
              {ticket.id}
            </div>
            
            {/* Subject */}
            <h4 
              className="text-sm font-bold text-slate-900 mb-2 line-clamp-2"
              style={{ fontFamily: 'Poppins, sans-serif' }}
            >
              {ticket.subject}
            </h4>
            
            {/* Meta info - Aligned to left with separator */}
            <div className="flex items-center gap-2 text-xs">
              <StatusBadge status={ticket.status} />
              <span 
                className={isPrimary ? 'text-emerald-200' : 'text-amber-200'}
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                •
              </span>
              <span className="text-slate-500 font-medium" style={{ fontFamily: 'Inter, sans-serif' }}>
                {ticket.customer}
              </span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      
      {/* STATIC: Checkmark for primary */}
      {isPrimary && (
        <div className="absolute bottom-3 right-3">
          <CheckCircle2 className="w-5 h-5 text-emerald-500/20" strokeWidth={2} />
        </div>
      )}
    </div>
  );
}

// Empty state for secondary ticket selection
function EmptySecondaryCard({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex-1 h-[140px] border-2 border-dashed border-slate-100 bg-slate-50/30 rounded-2xl p-4 flex flex-col items-center justify-center text-slate-400 hover:border-slate-300 hover:bg-white transition-all cursor-pointer group"
    >
      <Search className="w-7 h-7 text-slate-300 group-hover:text-slate-400 mb-2 transition-colors" strokeWidth={1.5} />
      <span className="text-sm font-medium" style={{ fontFamily: 'Inter, sans-serif' }}>
        Select ticket to merge...
      </span>
      <span className="text-xs text-slate-300 mt-1">Click to search</span>
    </button>
  );
}

// Search result card
function SearchResultCard({ ticket, onClick }: { ticket: Ticket; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 cursor-pointer border border-transparent hover:border-slate-100 transition-all text-left"
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span 
            className="text-xs font-mono font-bold text-slate-700 group-hover:text-slate-900"
            style={{ fontFamily: 'SF Mono, Monaco, monospace' }}
          >
            {ticket.id}
          </span>
          <StatusBadge status={ticket.status} />
        </div>
        <h4 
          className="text-sm font-medium text-slate-700 group-hover:text-slate-900 truncate mb-1"
          style={{ fontFamily: 'Inter, sans-serif' }}
        >
          {ticket.subject}
        </h4>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>{ticket.customer}</span>
          <span>•</span>
          <span>{ticket.date}</span>
        </div>
      </div>
    </button>
  );
}

export function MergeTicketModal({ isOpen, onClose, currentTicket }: MergeTicketModalProps) {
  const toast = useToast();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [primaryTicket, setPrimaryTicket] = useState<Ticket>(currentTicket);
  const [secondaryTicket, setSecondaryTicket] = useState<Ticket | null>(null);
  const [isMerging, setIsMerging] = useState(false);
  
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Auto-focus on search input when modal opens and no secondary ticket
  useEffect(() => {
    if (isOpen && !secondaryTicket && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen, secondaryTicket]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      setPrimaryTicket(currentTicket);
      setSecondaryTicket(null);
      setIsMerging(false);
    }
  }, [isOpen, currentTicket]);

  // Filter tickets based on search query
  const filteredTickets = AVAILABLE_TICKETS.filter(ticket => 
    ticket.id !== currentTicket.id && 
    ticket.id !== secondaryTicket?.id &&
    (
      ticket.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.customer.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  // Prioritize tickets from same customer
  const sortedTickets = [...filteredTickets].sort((a, b) => {
    const aIsSameCustomer = a.customer === currentTicket.customer;
    const bIsSameCustomer = b.customer === currentTicket.customer;
    if (aIsSameCustomer && !bIsSameCustomer) return -1;
    if (!aIsSameCustomer && bIsSameCustomer) return 1;
    return 0;
  });

  const handleTicketSelect = (ticket: Ticket) => {
    setSecondaryTicket(ticket);
    setSearchQuery('');
  };

  const handleSwapDirection = () => {
    const temp = primaryTicket;
    setPrimaryTicket(secondaryTicket!);
    setSecondaryTicket(temp);
  };

  const handleConfirmMerge = async () => {
    if (!secondaryTicket) return;
    
    setIsMerging(true);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      console.log('Merging tickets:', {
        primary: primaryTicket.id,
        secondary: secondaryTicket.id
      });
      
      // Success toast
      toast.success(
        'Tickets Merged',
        `Ticket ${secondaryTicket.id} has been merged into ${primaryTicket.id}.`
      );
      
      // Close modal
      onClose();
    } catch (error) {
      console.error('Error merging tickets:', error);
      toast.error('Failed to Merge Tickets', 'Please try again or contact support.');
    } finally {
      setIsMerging(false);
    }
  };

  const handleEmptyCardClick = () => {
    searchInputRef.current?.focus();
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      
      if (e.key === 'Escape') {
        e.preventDefault();
        if (secondaryTicket) {
          setSecondaryTicket(null);
        } else {
          onClose();
        }
      }
      
      if (secondaryTicket && (e.metaKey || e.ctrlKey) && e.key === 'Enter') {
        e.preventDefault();
        handleConfirmMerge();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, secondaryTicket]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Glass Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-[2px] z-[200] flex items-center justify-center p-4"
            onClick={onClose}
          >
            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="bg-white w-full max-w-4xl max-h-[90vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex-none px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="p-1.5 sm:p-2 bg-slate-100 rounded-lg">
                    <GitMerge className="w-4 h-4 text-slate-600" strokeWidth={2} />
                  </div>
                  <div>
                    <h2
                      className="text-sm sm:text-base font-bold text-slate-900"
                      style={{ fontFamily: 'Poppins, sans-serif' }}
                    >
                      Merge Tickets
                    </h2>
                    <p className="text-[10px] sm:text-xs text-slate-500" style={{ fontFamily: 'Inter, sans-serif' }}>
                      Combine duplicate tickets into one
                    </p>
                  </div>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                  aria-label="Close modal"
                >
                  <X className="w-4 h-4" strokeWidth={2} />
                </button>
              </div>

              {/* Content */}
              <div className="flex-1 overflow-y-auto p-4 sm:p-6 min-h-0">
                {/* Visual Pipeline - Responsive layout */}
                <div className="flex flex-col sm:flex-row sm:items-stretch gap-4 sm:gap-6 mb-6">
                  {/* Primary Ticket */}
                  <div className="flex-1">
                    <PipelineTicketCard ticket={primaryTicket} type="primary" />
                  </div>
                  
                  {/* Connector - Horizontal on mobile, Vertical on desktop */}
                  <div className="flex sm:flex-col items-center justify-center sm:px-2 py-2 sm:py-0">
                    <motion.button
                      onClick={secondaryTicket ? handleSwapDirection : undefined}
                      disabled={!secondaryTicket}
                      whileHover={secondaryTicket ? { scale: 1.1 } : {}}
                      whileTap={secondaryTicket ? { scale: 0.95 } : {}}
                      className={`p-2 sm:p-3 bg-white rounded-full shadow-lg z-10 transition-all ${ 
                        secondaryTicket 
                          ? 'text-slate-400 hover:text-slate-600 hover:shadow-xl cursor-pointer' 
                          : 'text-slate-200 cursor-not-allowed opacity-50'
                      }`}
                      aria-label="Swap direction"
                      title={secondaryTicket ? "Swap merge direction" : "Select a ticket first"}
                    >
                      <ArrowLeft className="w-4 h-4 rotate-90 sm:rotate-0" strokeWidth={2} />
                    </motion.button>
                    {secondaryTicket && (
                      <span className="text-[9px] text-slate-400 ml-2 sm:ml-0 sm:mt-1.5 font-medium">SWAP</span>
                    )}
                  </div>
                  
                  {/* Secondary Ticket */}
                  <div className="flex-1">
                    {secondaryTicket ? (
                      <PipelineTicketCard 
                        ticket={secondaryTicket} 
                        type="secondary" 
                        onRemove={() => setSecondaryTicket(null)}
                      />
                    ) : (
                      <EmptySecondaryCard onClick={handleEmptyCardClick} />
                    )}
                  </div>
                </div>

                {/* Search Section - Always visible */}
                <div className="space-y-4">
                  {/* Search Input */}
                  <div className="relative">
                    <Search className="absolute left-0 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" strokeWidth={2} />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search by ticket ID, subject, or customer..."
                      className="w-full pl-8 pr-4 text-base font-medium text-slate-800 placeholder:text-slate-300 border-b border-slate-100 pb-3 outline-none bg-transparent focus:border-slate-200 transition-colors"
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    />
                  </div>

                  {/* Search Results */}
                  <div className="space-y-1 max-h-[300px] overflow-y-auto">
                    {sortedTickets.length > 0 ? (
                      <>
                        {sortedTickets.some(t => t.customer === currentTicket.customer) && (
                          <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 px-3">
                            Same Customer
                          </div>
                        )}
                        {sortedTickets.map((ticket) => (
                          <SearchResultCard
                            key={ticket.id}
                            ticket={ticket}
                            onClick={() => handleTicketSelect(ticket)}
                          />
                        ))}
                      </>
                    ) : searchQuery ? (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Search className="w-10 h-10 text-slate-200 mb-3" strokeWidth={1.5} />
                        <p className="text-sm text-slate-400" style={{ fontFamily: 'Inter, sans-serif' }}>
                          No tickets found matching "{searchQuery}"
                        </p>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Search className="w-10 h-10 text-slate-200 mb-3" strokeWidth={1.5} />
                        <p className="text-sm text-slate-400" style={{ fontFamily: 'Inter, sans-serif' }}>
                          Start typing to search for tickets
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer - Only shown when both tickets are selected */}
              {secondaryTicket && (
                <div className="flex-none px-4 sm:px-6 py-3 sm:py-4 border-t border-slate-100 bg-slate-50/50">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4">
                    <p className="text-[10px] sm:text-xs text-slate-500" style={{ fontFamily: 'Inter, sans-serif' }}>
                      Merging moves all messages to Primary. This cannot be undone.
                    </p>
                    
                    <motion.button
                      onClick={handleConfirmMerge}
                      disabled={isMerging}
                      whileHover={!isMerging ? { scale: 1.02 } : {}}
                      whileTap={!isMerging ? { scale: 0.98 } : {}}
                      transition={{ type: "spring", stiffness: 400, damping: 17 }}
                      className={`
                        w-full sm:w-auto flex items-center justify-center gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-lg 
                        text-xs font-bold transition-all duration-200 shadow-lg shadow-slate-200/50
                        ${isMerging 
                          ? 'bg-slate-900 cursor-not-allowed opacity-90' 
                          : 'bg-slate-900 text-white hover:bg-black hover:shadow-xl'
                        }
                      `}
                      style={{ 
                        fontFamily: 'Inter, sans-serif',
                        minWidth: isMerging ? '160px' : '140px'
                      }}
                    >
                      <AnimatePresence mode="wait" initial={false}>
                        {isMerging ? (
                          <motion.div
                            key="loader"
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.5 }}
                            transition={{ duration: 0.2 }}
                            className="flex items-center justify-center gap-2"
                          >
                            <Loader2 className="w-4 h-4 animate-spin text-white" strokeWidth={2} />
                            <span className="text-xs text-white">Merging...</span>
                          </motion.div>
                        ) : (
                          <motion.div
                            key="label"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="flex items-center gap-2"
                          >
                            <GitMerge className="w-4 h-4" strokeWidth={2} />
                            <span className="text-xs">CONFIRM MERGE</span>
                            <span className="hidden sm:inline text-sm text-white/90 font-bold ml-2">⌘↵</span>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.button>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}