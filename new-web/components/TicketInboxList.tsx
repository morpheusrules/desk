import { Search, Clock, AlertCircle, Signal, Minus } from 'lucide-react';
import { useState } from 'react';

interface TicketPreview {
  id: string;
  subject: string;
  customer: {
    name: string;
    initials: string;
  };
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  lastMessage: string;
  timestamp: string;
  unread: boolean;
}

interface TicketInboxListProps {
  selectedTicketId: string | null;
  onTicketSelect: (ticketId: string) => void;
}

// Mock inbox tickets
const mockInboxTickets: TicketPreview[] = [
  {
    id: 'TKT-1047',
    subject: 'Unable to complete KYC verification for account activation',
    customer: { name: 'Kwame Mensah', initials: 'KM' },
    status: 'Open',
    priority: 'High',
    lastMessage: 'I uploaded my Ghana Card but verification keeps failing...',
    timestamp: '2m ago',
    unread: true,
  },
  {
    id: 'TKT-1046',
    subject: 'T-Bill purchase order stuck in pending status',
    customer: { name: 'Abena Osei', initials: 'AO' },
    status: 'In Progress',
    priority: 'Critical',
    lastMessage: 'My 91-day T-Bill order has been pending for 2 hours...',
    timestamp: '8m ago',
    unread: true,
  },
  {
    id: 'TKT-1045',
    subject: 'How do I invest in international ETFs?',
    customer: { name: 'Yaw Boateng', initials: 'YB' },
    status: 'Open',
    priority: 'Low',
    lastMessage: 'I want to diversify into S&P 500 ETFs. What are my options?',
    timestamp: '23m ago',
    unread: true,
  },
  {
    id: 'TKT-1044',
    subject: 'Mobile app crashes when viewing portfolio',
    customer: { name: 'Ama Frimpong', initials: 'AF' },
    status: 'In Progress',
    priority: 'High',
    lastMessage: 'App keeps crashing on iPhone whenever I open portfolio tab...',
    timestamp: '1h ago',
    unread: false,
  },
  {
    id: 'TKT-1043',
    subject: 'Ghana Stock Exchange order not executed at market price',
    customer: { name: 'Kofi Asare', initials: 'KA' },
    status: 'Resolved',
    priority: 'Medium',
    lastMessage: 'Thank you for clarifying the limit order vs market order difference!',
    timestamp: '2h ago',
    unread: false,
  },
  {
    id: 'TKT-1042',
    subject: 'Request for dividend payment history report',
    customer: { name: 'Efua Adjei', initials: 'EA' },
    status: 'Resolved',
    priority: 'Low',
    lastMessage: 'Perfect, I received the CSV export. Much appreciated!',
    timestamp: '3h ago',
    unread: false,
  },
  {
    id: 'TKT-1041',
    subject: 'Cannot link bank account for withdrawals',
    customer: { name: 'Nana Appiah', initials: 'NA' },
    status: 'Open',
    priority: 'High',
    lastMessage: 'Error message says "Invalid account number" but I triple checked it...',
    timestamp: '5h ago',
    unread: false,
  },
  {
    id: 'TKT-1040',
    subject: 'What is the minimum investment for mutual funds?',
    customer: { name: 'Akosua Darko', initials: 'AD' },
    status: 'Open',
    priority: 'Low',
    lastMessage: 'Interested in the Balanced Fund. What\'s the minimum amount?',
    timestamp: '6h ago',
    unread: false,
  },
  {
    id: 'TKT-1039',
    subject: 'Bond maturity notification not received',
    customer: { name: 'Kwabena Owusu', initials: 'KO' },
    status: 'In Progress',
    priority: 'Medium',
    lastMessage: 'My 2-year government bond matured yesterday but no notification...',
    timestamp: '8h ago',
    unread: false,
  },
  {
    id: 'TKT-1038',
    subject: 'Unable to reset password - not receiving OTP',
    customer: { name: 'Adwoa Ntim', initials: 'AN' },
    status: 'Open',
    priority: 'High',
    lastMessage: 'I\'ve been trying to reset my password for 30 minutes. No OTP received...',
    timestamp: '10h ago',
    unread: false,
  },
];

export function TicketInboxList({ selectedTicketId, onTicketSelect }: TicketInboxListProps) {
  const [searchQuery, setSearchQuery] = useState('');

  const statusColors = {
    Open: { dot: 'bg-blue-500', bg: 'bg-blue-50', text: 'text-blue-700' },
    'In Progress': { dot: 'bg-amber-500', bg: 'bg-amber-50', text: 'text-amber-700' },
    Resolved: { dot: 'bg-emerald-500', bg: 'bg-emerald-50', text: 'text-emerald-700' },
    Closed: { dot: 'bg-slate-500', bg: 'bg-slate-50', text: 'text-slate-700' },
  };

  const getPriorityIcon = (priority: TicketPreview['priority']) => {
    switch (priority) {
      case 'Critical':
        return { Icon: AlertCircle, color: 'text-red-500' };
      case 'High':
        return { Icon: Signal, color: 'text-orange-500' };
      case 'Medium':
        return { Icon: Signal, color: 'text-amber-500' };
      case 'Low':
        return { Icon: Minus, color: 'text-slate-400' };
    }
  };

  const filteredTickets = mockInboxTickets.filter((ticket) =>
    ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ticket.customer.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="w-80 h-full flex flex-col bg-white shadow-[4px_0_20px_-4px_rgba(0,0,0,0.03)]">
      {/* Inbox Header */}
      <div className="flex-shrink-0 px-4 py-4">
        <h2
          className="text-slate-900 mb-3 tracking-tight"
          style={{ fontFamily: 'Poppins, sans-serif', fontSize: '1.25rem', fontWeight: 700 }}
        >
          Inbox
        </h2>
        
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" strokeWidth={2} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tickets..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50/50 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 shadow-sm transition-all tracking-tight"
            style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem' }}
          />
        </div>
      </div>

      {/* Ticket List - Scrollable */}
      <div className="flex-1 overflow-y-auto">
        {filteredTickets.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full px-4 text-center">
            <p
              className="text-slate-400 tracking-tight"
              style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.875rem' }}
            >
              No tickets found
            </p>
          </div>
        ) : (
          <div>
            {filteredTickets.map((ticket) => {
              const isSelected = selectedTicketId === ticket.id;
              const { Icon, color } = getPriorityIcon(ticket.priority);

              return (
                <button
                  key={ticket.id}
                  onClick={() => onTicketSelect(ticket.id)}
                  className={`w-full px-4 py-4 text-left transition-all hover:bg-slate-50/50 ${
                    isSelected ? 'bg-cyan-50/50' : ''
                  }`}
                >
                  {/* Header Row */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    {/* Customer Avatar + Name */}
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <div
                        className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-400 to-blue-500 flex items-center justify-center flex-shrink-0"
                        style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.6875rem', fontWeight: 700, color: 'white' }}
                      >
                        {ticket.customer.initials}
                      </div>
                      <span
                        className={`truncate tracking-tight ${isSelected ? 'text-cyan-900' : 'text-slate-900'}`}
                        style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.8125rem', fontWeight: 600 }}
                      >
                        {ticket.customer.name}
                      </span>
                    </div>

                    {/* Timestamp */}
                    <span
                      className="text-slate-400 flex-shrink-0"
                      style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.6875rem' }}
                    >
                      {ticket.timestamp}
                    </span>
                  </div>

                  {/* Subject */}
                  <p
                    className={`mb-1 truncate tracking-tight ${
                      isSelected 
                        ? 'text-cyan-900' 
                        : ticket.unread ? 'text-slate-900' : 'text-slate-700'
                    }`}
                    style={{ 
                      fontFamily: 'Inter, sans-serif', 
                      fontSize: '0.875rem', 
                      fontWeight: ticket.unread ? 600 : 500 
                    }}
                  >
                    {ticket.subject}
                  </p>

                  {/* Footer: Status + Priority - Only show for non-selected */}
                  {!isSelected && (
                    <div className="flex items-center justify-between gap-2 mt-2">
                      {/* Status Badge */}
                      <div className="flex items-center gap-1.5">
                        <div className={`w-1.5 h-1.5 rounded-full ${statusColors[ticket.status].dot}`} />
                        <span
                          className={statusColors[ticket.status].text}
                          style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.6875rem', fontWeight: 600 }}
                        >
                          {ticket.status}
                        </span>
                      </div>

                      {/* Priority Icon */}
                      <Icon
                        className={`w-3.5 h-3.5 ${color}`}
                        strokeWidth={2}
                      />
                    </div>
                  )}

                  {/* Show status for selected ticket */}
                  {isSelected && (
                    <div className="flex items-center gap-1.5 mt-2">
                      <div className={`w-1.5 h-1.5 rounded-full ${statusColors[ticket.status].dot}`} />
                      <span
                        className={statusColors[ticket.status].text}
                        style={{ fontFamily: 'Inter, sans-serif', fontSize: '0.6875rem', fontWeight: 600 }}
                      >
                        {ticket.status}
                      </span>
                    </div>
                  )}

                  {/* Unread Indicator */}
                  {ticket.unread && !isSelected && (
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-cyan-500 rounded-full" />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}