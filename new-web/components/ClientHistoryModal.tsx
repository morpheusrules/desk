import { X, Search, Inbox } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useState, useRef, useEffect } from 'react';

interface HistoryItem {
  id: number;
  subject: string;
  status: 'solved' | 'open' | 'closed';
  date: string;
  channel?: string;
}

interface ClientHistoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerName?: string;
}

export function ClientHistoryModal({ isOpen, onClose, customerName = 'Sarah Mitchell' }: ClientHistoryModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<'all' | 'open' | 'solved'>('all');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Mock extended history data
  const fullHistory: HistoryItem[] = [
    { id: 101, subject: "Unable to reset password", status: "solved", date: "2 days ago", channel: "Email" },
    { id: 102, subject: "Billing question - Jan Invoice", status: "closed", date: "1 week ago", channel: "Chat" },
    { id: 103, subject: "Feature request: Dark Mode", status: "open", date: "1 month ago", channel: "Email" },
    { id: 104, subject: "Login error on mobile app", status: "solved", date: "1 month ago", channel: "Phone" },
    { id: 105, subject: "Payment method update needed", status: "solved", date: "2 months ago", channel: "Email" },
    { id: 106, subject: "Account security concern", status: "open", date: "2 months ago", channel: "Chat" },
    { id: 107, subject: "Integration with Slack not working", status: "solved", date: "3 months ago", channel: "Email" },
    { id: 108, subject: "Request for refund - Order #4521", status: "closed", date: "3 months ago", channel: "Email" },
    { id: 109, subject: "API rate limit exceeded", status: "solved", date: "4 months ago", channel: "Email" },
    { id: 110, subject: "Onboarding assistance request", status: "solved", date: "5 months ago", channel: "Chat" }
  ];

  // Filter and search logic
  const filteredHistory = fullHistory.filter(item => {
    // Filter by status
    const statusMatch = activeFilter === 'all' || item.status === activeFilter;
    
    // Filter by search query
    const searchMatch = searchQuery === '' || 
      item.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.id.toString().includes(searchQuery);
    
    return statusMatch && searchMatch;
  });

  // Auto-focus search input when modal opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  // Handle ESC key to close
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }
  }, [isOpen, onClose]);

  // Get status colors
  const getStatusColors = (status: string) => {
    switch (status) {
      case 'solved':
        return {
          text: 'text-emerald-600',
          dot: 'bg-emerald-500'
        };
      case 'open':
        return {
          text: 'text-rose-600',
          dot: 'bg-rose-500'
        };
      case 'closed':
        return {
          text: 'text-slate-500',
          dot: 'bg-slate-400'
        };
      default:
        return {
          text: 'text-slate-500',
          dot: 'bg-slate-400'
        };
    }
  };

  const handleItemClick = (ticketId: number) => {
    // In real app, this would navigate to or load that ticket
    console.log('Opening ticket:', ticketId);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop with Glassmorphism */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[200] flex items-center justify-center p-4"
          >
            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-[600px] max-w-[90vw] h-[600px] rounded-xl shadow-2xl overflow-hidden flex flex-col"
            >
              {/* Header */}
              <div className="p-4 border-b border-slate-100 bg-white flex-shrink-0">
                <div className="flex items-center justify-between mb-4">
                  <h3
                    className="tracking-tight text-slate-900"
                    style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.125rem', fontWeight: 600 }}
                  >
                    {customerName}'s History
                  </h3>
                  <button
                    onClick={onClose}
                    className="p-1.5 hover:bg-slate-100 rounded-md transition-colors text-slate-400 hover:text-slate-600 flex items-center justify-center"
                  >
                    <X size={18} strokeWidth={2} />
                  </button>
                </div>

                {/* Search Bar */}
                <div className="relative mb-3">
                  <Search 
                    size={16} 
                    strokeWidth={2} 
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    ref={searchInputRef}
                    type="text"
                    placeholder="Search past tickets..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-transparent rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500/20 focus:border-cyan-500 hover:border-slate-300 transition-all placeholder:text-slate-400 text-sm text-slate-800"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  />
                </div>

                {/* Filter Tabs */}
                <div className="flex gap-2">
                  {['all', 'open', 'solved'].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setActiveFilter(filter as 'all' | 'open' | 'solved')}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all ${
                        activeFilter === filter
                          ? 'bg-cyan-600 text-white shadow-sm'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                      }`}
                      style={{ fontFamily: 'Inter, sans-serif' }}
                    >
                      {filter}
                    </button>
                  ))}
                </div>
              </div>

              {/* List Content */}
              <div className="flex-1 overflow-y-auto">
                <AnimatePresence mode="popLayout">
                  {filteredHistory.length === 0 ? (
                    <motion.div 
                      key="empty-state"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.3, ease: "easeOut" }}
                      className="flex flex-col items-center justify-center h-full"
                    >
                      <Inbox size={48} strokeWidth={1.5} className="text-slate-300 mb-3" />
                      <p
                        className="text-slate-600 font-semibold mb-1"
                        style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.9375rem' }}
                      >
                        No tickets found
                      </p>
                      <p
                        className="text-slate-400 text-sm"
                        style={{ fontFamily: 'Inter, sans-serif' }}
                      >
                        Try adjusting your filters
                      </p>
                    </motion.div>
                  ) : (
                    filteredHistory.map((item) => {
                      const colors = getStatusColors(item.status);
                      
                      return (
                        <motion.div
                          key={item.id}
                          layout
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.2, ease: "easeInOut" }}
                          onClick={() => handleItemClick(item.id)}
                          className="flex items-center justify-between p-4 border-b border-slate-50 hover:bg-slate-50 cursor-pointer transition-colors group"
                        >
                          {/* Left: Subject + Date */}
                          <div className="flex-1 min-w-0 mr-4">
                            <p
                              className="font-medium text-slate-800 truncate group-hover:text-cyan-600 transition-colors"
                              style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem' }}
                            >
                              {item.subject}
                            </p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span
                                className="text-xs text-slate-400"
                                style={{ fontFamily: 'Inter, sans-serif' }}
                              >
                                #{item.id}
                              </span>
                              <span className="text-slate-300">•</span>
                              <span
                                className="text-xs text-slate-400"
                                style={{ fontFamily: 'Inter, sans-serif' }}
                              >
                                {item.date}
                              </span>
                              {item.channel && (
                                <>
                                  <span className="text-slate-300">•</span>
                                  <span
                                    className="text-xs text-slate-400"
                                    style={{ fontFamily: 'Inter, sans-serif' }}
                                  >
                                    {item.channel}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          {/* Right: Status Badge */}
                          <span 
                            className={`flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider flex-shrink-0 ${colors.text}`}
                            style={{ fontFamily: 'Inter, sans-serif' }}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
                            {item.status}
                          </span>
                        </motion.div>
                      );
                    })
                  )}
                </AnimatePresence>
              </div>

              {/* Footer */}
              <div className="p-3 bg-slate-50 border-t border-slate-100 flex justify-between items-center flex-shrink-0">
                <p
                  className="text-xs text-slate-500"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  {filteredHistory.length} {filteredHistory.length === 1 ? 'ticket' : 'tickets'}
                </p>
                <motion.button
                  onClick={onClose}
                  className="px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition-colors text-sm font-medium"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  initial={{ scale: 1 }}
                  animate={{ 
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    scale: {
                      duration: 0.6,
                      ease: "easeOut",
                      times: [0, 0.4, 1]
                    }
                  }}
                >
                  Close
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}