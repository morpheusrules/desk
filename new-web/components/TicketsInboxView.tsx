import { useState, useEffect } from "react";
import { AnimatePresence } from "motion/react";
import { TicketInboxList } from "./TicketInboxList";
import { TicketConversationView } from "./TicketConversationView";
import { TicketDetailsDrawer } from "./TicketDetailsDrawer";

interface TicketsInboxViewProps {
  ticketId?: string | null;
}

export function TicketsInboxView({
  ticketId: initialTicketId,
}: TicketsInboxViewProps) {
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(
    initialTicketId || "TKT-1047"
  );
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Update selected ticket when prop changes
  useEffect(() => {
    if (initialTicketId) {
      setSelectedTicketId(initialTicketId);
    }
  }, [initialTicketId]);

  const handleTicketSelect = (ticketId: string) => {
    setSelectedTicketId(ticketId);
    setIsDrawerOpen(false); // Close drawer when selecting a new ticket
  };

  const handleInfoClick = () => {
    setIsDrawerOpen(true);
  };

  const handleCloseDrawer = () => {
    setIsDrawerOpen(false);
  };

  const handleCloseTicket = () => {
    console.log("Close ticket:", selectedTicketId);
    // Here you would update the ticket status
  };

  return (
    <div className="flex h-full w-full overflow-hidden bg-[#FAFAFA]">
      {/* Left Pane: Ticket Inbox List */}
      <TicketInboxList
        selectedTicketId={selectedTicketId}
        onTicketSelect={handleTicketSelect}
      />

      {/* Right Pane: Conversation View */}
      <div className="flex-1 h-full overflow-hidden">
        {selectedTicketId ? (
          <TicketConversationView
            ticketId={selectedTicketId}
            onInfoClick={handleInfoClick}
            onCloseTicket={handleCloseTicket}
          />
        ) : (
          <div className="flex items-center justify-center h-full bg-[#FAFAFA]">
            <div className="text-center">
              <p
                className="text-slate-400 mb-2 tracking-tight"
                style={{
                  fontFamily: "Poppins, sans-serif",
                  fontSize: "1.125rem",
                  fontWeight: 600,
                }}
              >
                No ticket selected
              </p>
              <p
                className="text-slate-500 tracking-tight"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "0.875rem",
                }}
              >
                Select a ticket from the inbox to view the conversation
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Details Drawer - Overlays on top */}
      <AnimatePresence>
        {isDrawerOpen && selectedTicketId && (
          <TicketDetailsDrawer
            ticketData={{ id: selectedTicketId }}
            isOpen={isDrawerOpen}
            onClose={handleCloseDrawer}
          />
        )}
      </AnimatePresence>

      {/* Drawer Backdrop */}
      <AnimatePresence>
        {isDrawerOpen && (
          <div
            className="fixed inset-0 bg-black/20 z-[99]"
            onClick={handleCloseDrawer}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
