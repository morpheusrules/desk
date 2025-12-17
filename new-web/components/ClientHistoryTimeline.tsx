import { motion } from 'motion/react';
import { useToast } from './ToastContext';
import { ClientHistoryModal } from './ClientHistoryModal';
import { useState } from 'react';

interface HistoryItem {
  id: number;
  subject: string;
  status: 'solved' | 'open' | 'closed';
  date: string;
}

export function ClientHistoryTimeline() {
  const toast = useToast();
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Mock data for past tickets
  const history: HistoryItem[] = [
    { id: 101, subject: "Unable to reset password", status: "solved", date: "2 days ago" },
    { id: 102, subject: "Billing question - Jan Invoice", status: "closed", date: "1 week ago" },
    { id: 103, subject: "Feature request: Dark Mode", status: "open", date: "1 month ago" }
  ];

  const handleItemClick = (ticketId: number) => {
    toast.info(`Viewing Ticket #${ticketId}`);
  };

  const handleViewFullHistory = () => {
    setIsModalOpen(true);
  };

  // Get status colors
  const getStatusColors = (status: string) => {
    switch (status) {
      case 'solved':
        return {
          bg: 'bg-emerald-500',
          ring: 'ring-emerald-200',
          text: 'text-emerald-600',
          dot: 'bg-emerald-500'
        };
      case 'open':
        return {
          bg: 'bg-rose-500',
          ring: 'ring-rose-200',
          text: 'text-rose-600',
          dot: 'bg-rose-500'
        };
      case 'closed':
        return {
          bg: 'bg-slate-400',
          ring: 'ring-slate-200',
          text: 'text-slate-500',
          dot: 'bg-slate-400'
        };
      default:
        return {
          bg: 'bg-slate-400',
          ring: 'ring-slate-200',
          text: 'text-slate-500',
          dot: 'bg-slate-400'
        };
    }
  };

  return (
    <div className="p-5 border-b border-slate-100">
      {/* Section Header */}
      <label
        className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider mb-4"
        style={{ fontFamily: 'Inter, sans-serif' }}
      >
        Client History
      </label>

      {/* Timeline Container with Gradient Spine */}
      <div className="relative pl-4 space-y-6 my-6">
        {/* Vertical Spine with Gradient (fades out at bottom) */}
        <div className="absolute left-0 top-2 bottom-0 w-[2px] bg-gradient-to-b from-slate-200 via-slate-200 to-transparent" />

        {/* Timeline Items */}
        {history.map((item, index) => {
          const colors = getStatusColors(item.status);
          
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1, duration: 0.3 }}
              className="relative group cursor-pointer"
              onClick={() => handleItemClick(item.id)}
            >
              {/* The Node (Dot) with Pulse for Open Tickets */}
              <div className="absolute -left-[21px] top-1">
                {/* Pulse Effect for Open Tickets */}
                {item.status === 'open' && (
                  <span className="absolute -inset-0.5 rounded-full bg-rose-400 opacity-75 animate-ping" />
                )}
                
                {/* Main Dot */}
                <motion.div
                  className={`relative h-3 w-3 rounded-full border-2 border-white ring-1 ${colors.bg} ${colors.ring} transition-transform duration-200 group-hover:scale-110`}
                  whileHover={{ scale: 1.2 }}
                />
              </div>

              {/* Content Card */}
              <div>
                {/* Subject */}
                <p
                  className="text-sm font-medium text-slate-800 hover:text-cyan-600 transition-colors"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  {item.subject}
                </p>

                {/* Meta Row (Status Badge + Date) */}
                <div className="flex items-center gap-2 mt-0.5">
                  <span
                    className="text-xs text-slate-400"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    {item.date}
                  </span>
                  <span className="text-slate-300">•</span>
                  
                  {/* The New Minimal Status (Dot + Text) */}
                  <span 
                    className={`flex items-center gap-1.5 text-[10px] font-medium uppercase tracking-wider ${colors.text}`}
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${colors.dot}`} />
                    {item.status}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* View Full History Link */}
      <button
        onClick={handleViewFullHistory}
        className="text-xs font-semibold text-cyan-600 hover:underline cursor-pointer pl-1 transition-colors"
        style={{ fontFamily: 'Inter, sans-serif' }}
      >
        View Full History →
      </button>

      {/* Client History Modal */}
      <ClientHistoryModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  );
}