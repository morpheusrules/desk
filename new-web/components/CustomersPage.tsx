"use client";
import { useState, useEffect } from "react";
import { motion } from "motion/react";
import {
  Plus,
  Upload,
  Search,
  MoreHorizontal,
  GitMerge,
  Loader2,
} from "lucide-react";
import { FilterDropdown } from "./FilterDropdown";
import { DataTable } from "./DataTable";
import { MergeCustomerModal } from "./MergeCustomerModal";
import { api } from "@/lib/api";
import { formatDistanceToNow } from "date-fns";

interface Customer {
  id: string;
  name: string;
  email: string;
  company: string;
  avatar: string;
  status: "Active" | "Churned";
  tier: "Basic" | "Pro" | "Enterprise";
  openTickets: number;
  lifetimeValue: number;
  lastActivity: string;
}

const mockCustomers: Customer[] = [
  {
    id: "CUST-1001",
    name: "Sarah Mitchell",
    email: "sarah.mitchell@acmecorp.com",
    company: "Acme Corporation",
    avatar: "SM",
    status: "Active",
    tier: "Enterprise",
    openTickets: 3,
    lifetimeValue: 24500,
    lastActivity: "2 hours ago",
  },
  {
    id: "CUST-1002",
    name: "James Rodriguez",
    email: "j.rodriguez@techstart.io",
    company: "TechStart Inc",
    avatar: "JR",
    status: "Active",
    tier: "Pro",
    openTickets: 1,
    lifetimeValue: 8900,
    lastActivity: "5 hours ago",
  },
  {
    id: "CUST-1003",
    name: "Emily Chen",
    email: "emily@digitalventures.com",
    company: "Digital Ventures",
    avatar: "EC",
    status: "Active",
    tier: "Pro",
    openTickets: 2,
    lifetimeValue: 12300,
    lastActivity: "1 day ago",
  },
  {
    id: "CUST-1004",
    name: "Michael Turner",
    email: "mturner@globalsolutions.net",
    company: "Global Solutions",
    avatar: "MT",
    status: "Churned",
    tier: "Basic",
    openTickets: 0,
    lifetimeValue: 3200,
    lastActivity: "3 weeks ago",
  },
  {
    id: "CUST-1005",
    name: "Lisa Anderson",
    email: "l.anderson@cloudsync.com",
    company: "CloudSync Ltd",
    avatar: "LA",
    status: "Active",
    tier: "Enterprise",
    openTickets: 5,
    lifetimeValue: 45600,
    lastActivity: "30 min ago",
  },
  {
    id: "CUST-1006",
    name: "David Kim",
    email: "david.kim@innovatelabs.io",
    company: "Innovate Labs",
    avatar: "DK",
    status: "Active",
    tier: "Pro",
    openTickets: 1,
    lifetimeValue: 15800,
    lastActivity: "6 hours ago",
  },
  {
    id: "CUST-1007",
    name: "Rachel Foster",
    email: "rfoster@dataflow.com",
    company: "DataFlow Systems",
    avatar: "RF",
    status: "Active",
    tier: "Enterprise",
    openTickets: 4,
    lifetimeValue: 38900,
    lastActivity: "1 hour ago",
  },
  {
    id: "CUST-1008",
    name: "Thomas Wright",
    email: "thomas@nextgen.io",
    company: "NextGen Corp",
    avatar: "TW",
    status: "Churned",
    tier: "Pro",
    openTickets: 0,
    lifetimeValue: 9200,
    lastActivity: "2 months ago",
  },
  {
    id: "CUST-1009",
    name: "Jennifer Martinez",
    email: "jmartinez@techinnovators.com",
    company: "Tech Innovators",
    avatar: "JM",
    status: "Active",
    tier: "Basic",
    openTickets: 2,
    lifetimeValue: 4100,
    lastActivity: "3 days ago",
  },
  {
    id: "CUST-1010",
    name: "Robert Johnson",
    email: "rob.johnson@digitalfirst.com",
    company: "Digital First",
    avatar: "RJ",
    status: "Active",
    tier: "Pro",
    openTickets: 1,
    lifetimeValue: 11400,
    lastActivity: "12 hours ago",
  },
  {
    id: "CUST-1011",
    name: "Amanda Phillips",
    email: "a.phillips@enterprisecorp.com",
    company: "Enterprise Corp",
    avatar: "AP",
    status: "Active",
    tier: "Enterprise",
    openTickets: 6,
    lifetimeValue: 52300,
    lastActivity: "4 hours ago",
  },
  {
    id: "CUST-1012",
    name: "Christopher Lee",
    email: "chris.lee@scaleup.io",
    company: "ScaleUp Inc",
    avatar: "CL",
    status: "Active",
    tier: "Pro",
    openTickets: 3,
    lifetimeValue: 18700,
    lastActivity: "2 days ago",
  },
  {
    id: "CUST-1013",
    name: "Patricia Brown",
    email: "p.brown@techwave.com",
    company: "TechWave Solutions",
    avatar: "PB",
    status: "Active",
    tier: "Enterprise",
    openTickets: 7,
    lifetimeValue: 67800,
    lastActivity: "1 hour ago",
  },
  {
    id: "CUST-1014",
    name: "Daniel Harris",
    email: "daniel@futuresoft.io",
    company: "FutureSoft",
    avatar: "DH",
    status: "Active",
    tier: "Pro",
    openTickets: 2,
    lifetimeValue: 13500,
    lastActivity: "8 hours ago",
  },
  {
    id: "CUST-1015",
    name: "Jessica Taylor",
    email: "jtaylor@cloudnine.com",
    company: "Cloud Nine Inc",
    avatar: "JT",
    status: "Churned",
    tier: "Basic",
    openTickets: 0,
    lifetimeValue: 2800,
    lastActivity: "1 month ago",
  },
  {
    id: "CUST-1016",
    name: "Matthew Wilson",
    email: "mwilson@datacore.net",
    company: "DataCore Systems",
    avatar: "MW",
    status: "Active",
    tier: "Enterprise",
    openTickets: 4,
    lifetimeValue: 41200,
    lastActivity: "3 hours ago",
  },
  {
    id: "CUST-1017",
    name: "Ashley Moore",
    email: "ashley@innovativetech.com",
    company: "Innovative Tech",
    avatar: "AM",
    status: "Active",
    tier: "Pro",
    openTickets: 1,
    lifetimeValue: 16900,
    lastActivity: "5 hours ago",
  },
  {
    id: "CUST-1018",
    name: "Kevin Jackson",
    email: "kjackson@nexusgroup.io",
    company: "Nexus Group",
    avatar: "KJ",
    status: "Active",
    tier: "Basic",
    openTickets: 3,
    lifetimeValue: 5600,
    lastActivity: "2 days ago",
  },
  {
    id: "CUST-1019",
    name: "Nicole White",
    email: "nwhite@techbridge.com",
    company: "TechBridge LLC",
    avatar: "NW",
    status: "Active",
    tier: "Pro",
    openTickets: 2,
    lifetimeValue: 14300,
    lastActivity: "1 day ago",
  },
  {
    id: "CUST-1020",
    name: "Brandon Clark",
    email: "brandon@smartsolutions.net",
    company: "Smart Solutions",
    avatar: "BC",
    status: "Churned",
    tier: "Pro",
    openTickets: 0,
    lifetimeValue: 10100,
    lastActivity: "6 weeks ago",
  },
  {
    id: "CUST-1021",
    name: "Stephanie Lewis",
    email: "s.lewis@cybertech.io",
    company: "CyberTech Industries",
    avatar: "SL",
    status: "Active",
    tier: "Enterprise",
    openTickets: 5,
    lifetimeValue: 58900,
    lastActivity: "2 hours ago",
  },
  {
    id: "CUST-1022",
    name: "Andrew Walker",
    email: "awalker@visionsoft.com",
    company: "VisionSoft Corp",
    avatar: "AW",
    status: "Active",
    tier: "Pro",
    openTickets: 1,
    lifetimeValue: 12700,
    lastActivity: "10 hours ago",
  },
  {
    id: "CUST-1023",
    name: "Melissa Hall",
    email: "mhall@quantum.io",
    company: "Quantum Systems",
    avatar: "MH",
    status: "Active",
    tier: "Basic",
    openTickets: 2,
    lifetimeValue: 4800,
    lastActivity: "4 days ago",
  },
  {
    id: "CUST-1024",
    name: "Joshua Allen",
    email: "josh@stellartech.com",
    company: "Stellar Technologies",
    avatar: "JA",
    status: "Active",
    tier: "Enterprise",
    openTickets: 8,
    lifetimeValue: 72400,
    lastActivity: "45 min ago",
  },
  {
    id: "CUST-1025",
    name: "Kimberly Young",
    email: "kyoung@apexsoft.net",
    company: "ApexSoft Inc",
    avatar: "KY",
    status: "Active",
    tier: "Pro",
    openTickets: 3,
    lifetimeValue: 19200,
    lastActivity: "7 hours ago",
  },
  {
    id: "CUST-1026",
    name: "Ryan King",
    email: "rking@digitaldynamics.com",
    company: "Digital Dynamics",
    avatar: "RK",
    status: "Churned",
    tier: "Basic",
    openTickets: 0,
    lifetimeValue: 3400,
    lastActivity: "2 months ago",
  },
  {
    id: "CUST-1027",
    name: "Laura Scott",
    email: "laura@techsphere.io",
    company: "TechSphere Ltd",
    avatar: "LS",
    status: "Active",
    tier: "Pro",
    openTickets: 2,
    lifetimeValue: 15600,
    lastActivity: "6 hours ago",
  },
  {
    id: "CUST-1028",
    name: "Justin Green",
    email: "jgreen@innovatech.com",
    company: "InnovaTech Solutions",
    avatar: "JG",
    status: "Active",
    tier: "Enterprise",
    openTickets: 6,
    lifetimeValue: 54300,
    lastActivity: "3 hours ago",
  },
  {
    id: "CUST-1029",
    name: "Rebecca Adams",
    email: "radams@zenithcorp.net",
    company: "Zenith Corporation",
    avatar: "RA",
    status: "Active",
    tier: "Basic",
    openTickets: 1,
    lifetimeValue: 3900,
    lastActivity: "5 days ago",
  },
  {
    id: "CUST-1030",
    name: "Nicholas Baker",
    email: "nbaker@primesoftware.com",
    company: "Prime Software",
    avatar: "NB",
    status: "Active",
    tier: "Pro",
    openTickets: 4,
    lifetimeValue: 17800,
    lastActivity: "9 hours ago",
  },
  {
    id: "CUST-1031",
    name: "Catherine Nelson",
    email: "cnelson@fusiontech.io",
    company: "Fusion Technologies",
    avatar: "CN",
    status: "Active",
    tier: "Enterprise",
    openTickets: 3,
    lifetimeValue: 48700,
    lastActivity: "1 hour ago",
  },
  {
    id: "CUST-1032",
    name: "Eric Carter",
    email: "ecarter@vortexsystems.com",
    company: "Vortex Systems",
    avatar: "EC",
    status: "Churned",
    tier: "Pro",
    openTickets: 0,
    lifetimeValue: 11900,
    lastActivity: "3 months ago",
  },
  {
    id: "CUST-1033",
    name: "Angela Mitchell",
    email: "amitchell@brightwave.net",
    company: "BrightWave Digital",
    avatar: "AM",
    status: "Active",
    tier: "Pro",
    openTickets: 2,
    lifetimeValue: 13800,
    lastActivity: "11 hours ago",
  },
  {
    id: "CUST-1034",
    name: "Tyler Roberts",
    email: "troberts@techpioneer.com",
    company: "Tech Pioneer Inc",
    avatar: "TR",
    status: "Active",
    tier: "Basic",
    openTickets: 1,
    lifetimeValue: 4200,
    lastActivity: "3 days ago",
  },
  {
    id: "CUST-1035",
    name: "Michelle Turner",
    email: "mturner@digitaledge.io",
    company: "Digital Edge",
    avatar: "MT",
    status: "Active",
    tier: "Enterprise",
    openTickets: 9,
    lifetimeValue: 81200,
    lastActivity: "20 min ago",
  },
  {
    id: "CUST-1036",
    name: "Brian Phillips",
    email: "bphillips@coretech.com",
    company: "CoreTech Solutions",
    avatar: "BP",
    status: "Active",
    tier: "Pro",
    openTickets: 2,
    lifetimeValue: 16300,
    lastActivity: "8 hours ago",
  },
  {
    id: "CUST-1037",
    name: "Samantha Campbell",
    email: "scampbell@synergysys.net",
    company: "Synergy Systems",
    avatar: "SC",
    status: "Active",
    tier: "Pro",
    openTickets: 3,
    lifetimeValue: 14900,
    lastActivity: "1 day ago",
  },
  {
    id: "CUST-1038",
    name: "Jacob Parker",
    email: "jparker@alphatech.io",
    company: "Alpha Technologies",
    avatar: "JP",
    status: "Churned",
    tier: "Basic",
    openTickets: 0,
    lifetimeValue: 2600,
    lastActivity: "4 months ago",
  },
  {
    id: "CUST-1039",
    name: "Heather Evans",
    email: "hevans@nexgensoft.com",
    company: "NexGen Software",
    avatar: "HE",
    status: "Active",
    tier: "Enterprise",
    openTickets: 5,
    lifetimeValue: 62100,
    lastActivity: "2 hours ago",
  },
  {
    id: "CUST-1040",
    name: "Aaron Edwards",
    email: "aedwards@velocitytech.net",
    company: "Velocity Tech",
    avatar: "AE",
    status: "Active",
    tier: "Pro",
    openTickets: 1,
    lifetimeValue: 12100,
    lastActivity: "14 hours ago",
  },
  {
    id: "CUST-1041",
    name: "Christina Collins",
    email: "ccollins@blueskysys.io",
    company: "BlueSky Systems",
    avatar: "CC",
    status: "Active",
    tier: "Basic",
    openTickets: 2,
    lifetimeValue: 5100,
    lastActivity: "2 days ago",
  },
  {
    id: "CUST-1042",
    name: "Zachary Stewart",
    email: "zstewart@horizontech.com",
    company: "Horizon Technologies",
    avatar: "ZS",
    status: "Active",
    tier: "Pro",
    openTickets: 4,
    lifetimeValue: 18400,
    lastActivity: "5 hours ago",
  },
  {
    id: "CUST-1043",
    name: "Vanessa Sanchez",
    email: "vsanchez@infinitysoft.net",
    company: "Infinity Software",
    avatar: "VS",
    status: "Active",
    tier: "Enterprise",
    openTickets: 7,
    lifetimeValue: 69500,
    lastActivity: "1 hour ago",
  },
  {
    id: "CUST-1044",
    name: "Kyle Morris",
    email: "kmorris@peakperform.io",
    company: "Peak Performance",
    avatar: "KM",
    status: "Churned",
    tier: "Pro",
    openTickets: 0,
    lifetimeValue: 9700,
    lastActivity: "5 weeks ago",
  },
  {
    id: "CUST-1045",
    name: "Diana Rogers",
    email: "drogers@smartwave.com",
    company: "SmartWave Inc",
    avatar: "DR",
    status: "Active",
    tier: "Pro",
    openTickets: 3,
    lifetimeValue: 15200,
    lastActivity: "7 hours ago",
  },
  {
    id: "CUST-1046",
    name: "Gregory Reed",
    email: "greed@techstream.net",
    company: "TechStream LLC",
    avatar: "GR",
    status: "Active",
    tier: "Basic",
    openTickets: 1,
    lifetimeValue: 3700,
    lastActivity: "6 days ago",
  },
  {
    id: "CUST-1047",
    name: "Tiffany Cook",
    email: "tcook@clearviewtech.io",
    company: "ClearView Tech",
    avatar: "TC",
    status: "Active",
    tier: "Enterprise",
    openTickets: 6,
    lifetimeValue: 56800,
    lastActivity: "4 hours ago",
  },
  {
    id: "CUST-1048",
    name: "Jeremy Morgan",
    email: "jmorgan@advancedsys.com",
    company: "Advanced Systems",
    avatar: "JM",
    status: "Active",
    tier: "Pro",
    openTickets: 2,
    lifetimeValue: 14600,
    lastActivity: "10 hours ago",
  },
  {
    id: "CUST-1049",
    name: "Natalie Bell",
    email: "nbell@techmatrix.net",
    company: "Tech Matrix Group",
    avatar: "NB",
    status: "Active",
    tier: "Pro",
    openTickets: 1,
    lifetimeValue: 11800,
    lastActivity: "12 hours ago",
  },
  {
    id: "CUST-1050",
    name: "Dennis Murphy",
    email: "dmurphy@codesphere.io",
    company: "CodeSphere Inc",
    avatar: "DM",
    status: "Churned",
    tier: "Basic",
    openTickets: 0,
    lifetimeValue: 3100,
    lastActivity: "7 weeks ago",
  },
  {
    id: "CUST-1051",
    name: "Janet Rivera",
    email: "jrivera@digitalpulse.com",
    company: "Digital Pulse",
    avatar: "JR",
    status: "Active",
    tier: "Enterprise",
    openTickets: 4,
    lifetimeValue: 47200,
    lastActivity: "3 hours ago",
  },
  {
    id: "CUST-1052",
    name: "Gerald Cooper",
    email: "gcooper@techforge.net",
    company: "TechForge Solutions",
    avatar: "GC",
    status: "Active",
    tier: "Pro",
    openTickets: 3,
    lifetimeValue: 17100,
    lastActivity: "6 hours ago",
  },
  {
    id: "CUST-1053",
    name: "Carolyn Richardson",
    email: "crichardson@cloudvault.io",
    company: "CloudVault Systems",
    avatar: "CR",
    status: "Active",
    tier: "Basic",
    openTickets: 2,
    lifetimeValue: 4500,
    lastActivity: "4 days ago",
  },
  {
    id: "CUST-1054",
    name: "Randy Cox",
    email: "rcox@innovawave.com",
    company: "InnovaWave Tech",
    avatar: "RC",
    status: "Active",
    tier: "Pro",
    openTickets: 1,
    lifetimeValue: 13200,
    lastActivity: "9 hours ago",
  },
  {
    id: "CUST-1055",
    name: "Cheryl Howard",
    email: "choward@futurevision.net",
    company: "Future Vision Ltd",
    avatar: "CH",
    status: "Active",
    tier: "Enterprise",
    openTickets: 8,
    lifetimeValue: 74900,
    lastActivity: "1 hour ago",
  },
  {
    id: "CUST-1056",
    name: "Albert Ward",
    email: "award@prostream.io",
    company: "ProStream Inc",
    avatar: "AW",
    status: "Churned",
    tier: "Pro",
    openTickets: 0,
    lifetimeValue: 10600,
    lastActivity: "8 weeks ago",
  },
  {
    id: "CUST-1057",
    name: "Teresa Torres",
    email: "ttorres@techcrest.com",
    company: "TechCrest Corp",
    avatar: "TT",
    status: "Active",
    tier: "Pro",
    openTickets: 2,
    lifetimeValue: 16700,
    lastActivity: "8 hours ago",
  },
  {
    id: "CUST-1058",
    name: "Eugene Peterson",
    email: "epeterson@datapeak.net",
    company: "DataPeak Solutions",
    avatar: "EP",
    status: "Active",
    tier: "Basic",
    openTickets: 3,
    lifetimeValue: 5300,
    lastActivity: "1 day ago",
  },
  {
    id: "CUST-1059",
    name: "Gloria Gray",
    email: "ggray@cybernova.io",
    company: "CyberNova Systems",
    avatar: "GG",
    status: "Active",
    tier: "Enterprise",
    openTickets: 5,
    lifetimeValue: 59400,
    lastActivity: "2 hours ago",
  },
  {
    id: "CUST-1060",
    name: "Keith Ramirez",
    email: "kramirez@swifttech.com",
    company: "SwiftTech Ltd",
    avatar: "KR",
    status: "Active",
    tier: "Pro",
    openTickets: 4,
    lifetimeValue: 19600,
    lastActivity: "5 hours ago",
  },
];

function StatusBadge({ status }: { status: Customer["status"] }) {
  const styles = {
    Active: {
      dot: "bg-emerald-500",
      text: "text-emerald-700",
      bg: "bg-emerald-50",
    },
    Churned: { dot: "bg-red-500", text: "text-red-700", bg: "bg-red-50" },
  };

  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${styles[status].dot}`} />
      <span
        className={`${styles[status].text}`}
        style={{
          fontFamily: "Inter, sans-serif",
          fontSize: "0.875rem",
          fontWeight: 500,
        }}
      >
        {status}
      </span>
    </div>
  );
}

function TierBadge({ tier }: { tier: Customer["tier"] }) {
  const styles = {
    Basic: { bg: "bg-slate-100", text: "text-slate-700" },
    Pro: { bg: "bg-blue-100", text: "text-blue-700" },
    Enterprise: { bg: "bg-cyan-100", text: "text-cyan-700" },
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full ${styles[tier].bg} ${styles[tier].text}`}
      style={{
        fontFamily: "Inter, sans-serif",
        fontSize: "0.75rem",
        fontWeight: 600,
      }}
    >
      {tier}
    </span>
  );
}

function CustomerAvatar({ customer }: { customer: Customer }) {
  return (
    <div className="flex items-center gap-3">
      <div>
        <p
          className="text-slate-900"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "0.875rem",
            fontWeight: 600,
          }}
        >
          {customer.name}
        </p>
      </div>
    </div>
  );
}

// Helper to generate initials
const getInitials = (firstName: string, lastName: string) => {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
};

export function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  // Filter states
  const [activeFilter, setActiveFilter] = useState<string | null>(null);
  const [selectedStatuses, setSelectedStatuses] = useState<string[]>([]);
  const [selectedTiers, setSelectedTiers] = useState<string[]>([]);
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);

  // Merge modal state
  const [isMergeModalOpen, setIsMergeModalOpen] = useState(false);
  const [selectedCustomerForMerge, setSelectedCustomerForMerge] =
    useState<Customer | null>(null);

  // Fetch Customers
  useEffect(() => {
    const fetchCustomers = async () => {
      setIsLoading(true);
      try {
        const response = await api.customers.list();
        // The API returns an array directly currently based on api.ts list: () => get("/customers")
        // But backend controller might wrap it? usually nestjs returns object or array.
        // Let's assume array for now based on standard nestjs + mongoose.

        const data = Array.isArray(response)
          ? response
          : (response as any).data || [];

        const mapped: Customer[] = data.map((c: any) => ({
          id: c._id,
          name: `${c.firstName} ${c.lastName}`,
          email: c.email,
          company: c.company || "N/A",
          avatar: getInitials(c.firstName, c.lastName),
          status: c.isActive ? "Active" : "Churned",
          tier: "Pro", // Placeholder
          openTickets: 0, // Placeholder
          lifetimeValue: 0, // Placeholder
          lastActivity: c.updatedAt
            ? formatDistanceToNow(new Date(c.updatedAt), { addSuffix: true })
            : "Recently",
        }));

        setCustomers(mapped);
      } catch (error) {
        console.error("Failed to fetch customers", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchCustomers();
  }, []);

  // Table columns configuration
  const columns = [
    {
      key: "details",
      header: (
        <span className="text-slate-400 uppercase font-bold text-[11px] tracking-wider font-inter">
          Customer Details
        </span>
      ),
      width: "250px",
      render: (customer: Customer) => <CustomerAvatar customer={customer} />,
    },
    {
      key: "email",
      header: (
        <span className="text-slate-400 uppercase font-bold text-[11px] tracking-wider font-inter">
          Email
        </span>
      ),
      render: (customer: Customer) => (
        <span className="text-slate-700 font-medium text-sm font-inter">
          {customer.email}
        </span>
      ),
    },
    {
      key: "status",
      header: (
        <span className="text-slate-400 uppercase font-bold text-[11px] tracking-wider font-inter">
          Status
        </span>
      ),
      width: "120px",
      render: (customer: Customer) => <StatusBadge status={customer.status} />,
    },
    {
      key: "tier",
      header: (
        <span className="text-slate-400 uppercase font-bold text-[11px] tracking-wider font-inter">
          Tier
        </span>
      ),
      width: "120px",
      render: (customer: Customer) => <TierBadge tier={customer.tier} />,
    },
    {
      key: "openTickets",
      header: (
        <span className="text-slate-400 uppercase font-bold text-[11px] tracking-wider font-inter">
          Open Tickets
        </span>
      ),
      width: "150px",
      render: (customer: Customer) =>
        customer.openTickets > 0 ? (
          <span
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-50 text-slate-700 hover:bg-slate-100 transition-colors"
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "0.8125rem",
              fontWeight: 500,
            }}
          >
            {customer.openTickets}{" "}
            {customer.openTickets === 1 ? "ticket" : "tickets"}
          </span>
        ) : (
          <span className="text-slate-400 text-sm font-inter">None</span>
        ),
    },
    {
      key: "lifetimeValue",
      header: (
        <span className="text-slate-400 uppercase font-bold text-[11px] tracking-wider font-inter">
          Lifetime Value
        </span>
      ),
      width: "150px",
      render: (customer: Customer) => (
        <span
          className="text-teal-600"
          style={{
            fontFamily: "Inter, sans-serif",
            fontSize: "0.9375rem",
            fontWeight: 600,
          }}
        >
          ${customer.lifetimeValue.toLocaleString()}
        </span>
      ),
    },
    {
      key: "lastActivity",
      header: (
        <span className="text-slate-400 uppercase font-bold text-[11px] tracking-wider font-inter">
          Last Activity
        </span>
      ),
      width: "200px",
      render: (customer: Customer) => (
        <div className="flex items-center justify-between gap-3">
          <span className="text-slate-500 text-sm font-inter">
            {customer.lastActivity}
          </span>
          <button
            className="opacity-0 group-hover:opacity-100 p-1 hover:bg-slate-100 rounded transition-all"
            onClick={(e) => {
              e.stopPropagation();
              console.log("More options for:", customer.id);
            }}
            title="More options"
          >
            <MoreHorizontal
              className="w-4 h-4 text-slate-400"
              strokeWidth={2}
            />
          </button>
        </div>
      ),
    },
  ];

  // Filter customers based on search query
  const filteredCustomers = customers.filter((customer) => {
    const query = searchQuery.toLowerCase();
    return (
      customer.name.toLowerCase().includes(query) ||
      customer.email.toLowerCase().includes(query) ||
      customer.company.toLowerCase().includes(query)
    );
  });

  // Filter options
  const statusOptions = [
    { value: "active", label: "Active", count: 234 },
    { value: "churned", label: "Churned", count: 18 },
  ];

  const tierOptions = [
    { value: "basic", label: "Basic", count: 89 },
    { value: "pro", label: "Pro", count: 112 },
    { value: "enterprise", label: "Enterprise", count: 51 },
  ];

  const industryOptions = [
    { value: "technology", label: "Technology", count: 78 },
    { value: "finance", label: "Finance", count: 45 },
    { value: "healthcare", label: "Healthcare", count: 34 },
    { value: "retail", label: "Retail", count: 29 },
    { value: "manufacturing", label: "Manufacturing", count: 23 },
    { value: "education", label: "Education", count: 18 },
  ];

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            className="text-slate-900 mb-1"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontSize: "1.875rem",
              fontWeight: 700,
            }}
          >
            Customers
          </h1>
          <p
            className="text-slate-500"
            style={{ fontFamily: "Inter, sans-serif", fontSize: "0.875rem" }}
          >
            Manage and view all customer accounts and engagement
          </p>
        </div>
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Import CSV Button */}
          <button
            className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all"
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            <Upload className="w-4 h-4" strokeWidth={2} />
            <span className="hidden sm:inline">Import CSV</span>
            <span className="sm:hidden">Import</span>
          </button>
          {/* Add Customer Button */}
          <button
            className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
            style={{
              fontFamily: "Inter, sans-serif",
              fontSize: "14px",
              fontWeight: 600,
            }}
          >
            <Plus className="w-4 h-4" strokeWidth={2.5} />
            <span className="hidden sm:inline">Add Customer</span>
            <span className="sm:hidden">Add</span>
          </button>
        </div>
      </div>

      {/* Control Bar - Filters */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 px-4 sm:px-6 py-4">
        <div className="flex flex-col lg:flex-row lg:items-center gap-3">
          {/* Search Input */}
          <div className="w-full lg:flex-1 lg:min-w-[300px] relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
              strokeWidth={2}
            />
            <input
              type="text"
              placeholder="Search by name, email, or company..."
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-cyan-400/20 focus:border-cyan-400 transition-all"
              style={{ fontFamily: "Inter, sans-serif" }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Filters Row */}
          <div className="flex items-center gap-2 flex-wrap">
            {/* Status Filter */}
            <FilterDropdown
              label="Status"
              options={statusOptions}
              selected={selectedStatuses}
              onSelectionChange={setSelectedStatuses}
              isOpen={activeFilter === "status"}
              onToggle={() =>
                setActiveFilter(activeFilter === "status" ? null : "status")
              }
              onClose={() => setActiveFilter(null)}
            />

            {/* Tier Filter */}
            <FilterDropdown
              label="Tier"
              options={tierOptions}
              selected={selectedTiers}
              onSelectionChange={setSelectedTiers}
              isOpen={activeFilter === "tier"}
              onToggle={() =>
                setActiveFilter(activeFilter === "tier" ? null : "tier")
              }
              onClose={() => setActiveFilter(null)}
            />

            {/* Merge Profiles Button */}
            <button
              onClick={() => {
                // Open merge modal with first customer as default
                setSelectedCustomerForMerge(mockCustomers[0]);
                setIsMergeModalOpen(true);
              }}
              className="flex items-center gap-2 px-3 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg hover:bg-slate-50 hover:border-slate-300 transition-all"
              style={{
                fontFamily: "Inter, sans-serif",
                fontSize: "0.875rem",
                fontWeight: 500,
              }}
              title="Merge customer profiles"
            >
              <GitMerge className="w-4 h-4" strokeWidth={2} />
              <span>Merge</span>
            </button>
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
      >
        <div style={{ height: "600px" }}>
          <DataTable
            data={filteredCustomers}
            columns={columns}
            loading={isLoading}
            emptyState={
              <div className="flex flex-col items-center justify-center h-[400px] text-slate-400">
                <p>No customers found.</p>
              </div>
            }
          />
        </div>
      </motion.div>

      {/* Merge Customer Modal */}
      {selectedCustomerForMerge && (
        <MergeCustomerModal
          isOpen={isMergeModalOpen}
          onClose={() => {
            setIsMergeModalOpen(false);
            setSelectedCustomerForMerge(null);
          }}
          currentCustomer={selectedCustomerForMerge}
        />
      )}
    </div>
  );
}
