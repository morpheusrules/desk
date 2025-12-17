"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import { api } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";

// Define the Ticket interface shared across the app
export interface Ticket {
  id: string;
  subject: string;
  customer: {
    name: string;
    avatar: string;
  };
  status: string;
  priority: string;
  assignee: string;
  lastUpdated: string;
  raw: any; // Keep raw data if needed
}

interface TicketFilters {
  status?: string;
  priority?: string;
  assignee?: string;
}

interface TicketContextType {
  tickets: Ticket[];
  loading: boolean;
  filters: TicketFilters;
  setFilters: (filters: TicketFilters) => void;
  refreshTickets: () => Promise<void>;
  updateFilter: (key: keyof TicketFilters, value: string | undefined) => void;
}

// Helper to map API status to Display Status
function mapStatus(status: string | undefined): string {
  if (!status) return "Open";
  const lower = status.toLowerCase();
  if (lower === "in_progress") return "In Progress";
  if (lower === "resolved") return "Resolved";
  if (lower === "closed") return "Closed";
  if (lower === "pending") return "Pending";
  // Capitalize first letter for others
  return status.charAt(0).toUpperCase() + status.slice(1);
}

// Helper to map API priority to Display Priority
function mapPriority(priority: string | undefined): string {
  if (!priority) return "Low";
  const lower = priority.toLowerCase();
  if (lower === "urgent" || lower === "critical") return "Critical";
  if (lower === "high") return "High";
  if (lower === "medium") return "Medium";
  return "Low";
}

const TicketContext = createContext<TicketContextType | undefined>(undefined);

export function TicketProvider({ children }: { children: ReactNode }) {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<TicketFilters>({});

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      // if (filters.assignee) params.assignedToId... // Future implementation

      const response = (await api.tickets.list(params)) as any;

      // Check if response is array or paginated object
      const ticketsData = Array.isArray(response)
        ? response
        : response.data || [];

      // Map to local Ticket interface
      // We process mapped tickets in parallel
      const mappedTickets: Ticket[] = await Promise.all(
        ticketsData.map(async (t: any) => {
          let customerName = "Unknown";
          let avatarInitials = "??";

          if (t.customerId) {
            try {
              let customer: any;
              // Handle both populated object and string ID
              if (typeof t.customerId === "object") {
                customer = t.customerId;
              } else {
                // Optimization: Maybe cache customers? For now, individual fetch is okay but ideally we batch or cache.
                customer = (await api.customers.get(t.customerId)) as any;
              }

              if (customer) {
                customerName =
                  `${customer.firstName || ""} ${
                    customer.lastName || ""
                  }`.trim() || customer.email;
                avatarInitials =
                  (customer.firstName?.[0] || "") +
                  (customer.lastName?.[0] || "");
              }
            } catch (e) {
              console.warn("Failed to process customer for ticket", t._id);
            }
          }

          return {
            id: t._id || t.id,
            subject: t.subject,
            customer: {
              name: customerName,
              avatar: avatarInitials || "U",
            },
            status: mapStatus(t.status),
            priority: mapPriority(t.priority),
            assignee: t.assignedToId ? "Assigned" : "Unassigned",
            lastUpdated: t.updatedAt
              ? formatDistanceToNow(new Date(t.updatedAt), { addSuffix: true })
              : "recently",
            raw: t,
          };
        })
      );

      setTickets(mappedTickets);
    } catch (error) {
      console.error("Failed to fetch tickets in context", error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Initial fetch and fetch on filter change
  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  const updateFilter = (
    key: keyof TicketFilters,
    value: string | undefined
  ) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <TicketContext.Provider
      value={{
        tickets,
        loading,
        filters,
        setFilters,
        refreshTickets: fetchTickets,
        updateFilter,
      }}
    >
      {children}
    </TicketContext.Provider>
  );
}

export function useTickets() {
  const context = useContext(TicketContext);
  if (context === undefined) {
    throw new Error("useTickets must be used within a TicketProvider");
  }
  return context;
}
