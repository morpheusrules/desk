"use client";

import { ReactNode, useState, useRef, useEffect } from "react";
import {
  LayoutDashboard,
  Inbox,
  Users,
  BarChart3,
  Beaker,
  Brain,
  Settings,
  Search,
  Command,
  ChevronDown,
  ChevronLeft,
  Menu,
  X,
  ShieldCheck,
  Plus,
  LogOut,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { NotificationPopover } from "./NotificationPopover";
import { CreateTicketModal } from "./CreateTicketModal";
import { useAuth } from "@/context/AuthContext";

interface AppShellProps {
  children: ReactNode;
  fullscreen?: boolean; // New prop for fullscreen layouts (no header, no padding)
}

interface NavItem {
  id: string;
  label: string;
  icon: any;
  href?: string;
  children?: NavSubItem[];
}

interface NavSubItem {
  id: string;
  label: string;
  href: string;
}

const navItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, href: "/" },
  { id: "tickets", label: "All Tickets", icon: Inbox, href: "/tickets" },
  { id: "customers", label: "Customers", icon: Users, href: "/customers" },
  { id: "analytics", label: "Analytics", icon: BarChart3, href: "/analytics" },
  { id: "playground", label: "Playground", icon: Beaker, href: "/playground" },
  {
    id: "ai-config",
    label: "AI Config",
    icon: Brain,
    children: [
      { id: "ai-training", label: "Training", href: "/ai-training" },
      {
        id: "ai-response-config",
        label: "Responses",
        href: "/ai-response-config",
      },
      {
        id: "ai-personality",
        label: "AI Personality",
        href: "/ai-personality",
      },
    ],
  },
  {
    id: "settings",
    label: "Settings",
    icon: Settings,
    children: [
      { id: "account", label: "Account", href: "/settings/account" },
      { id: "people", label: "People", href: "/settings/people" },
      { id: "channels", label: "Channels", href: "/settings/channels" },
      {
        id: "email-signature",
        label: "Email Signature",
        href: "/settings/email-signature",
      },
    ],
  },
];

export function AppShell({ children, fullscreen }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  // Determine active nav based on pathname
  const getActiveNav = (path: string) => {
    if (path === "/") return "dashboard";
    if (path.startsWith("/tickets")) return "tickets";
    if (path.startsWith("/customers")) return "customers";
    if (path.startsWith("/analytics")) return "analytics";
    if (path.startsWith("/playground")) return "playground";
    if (path.startsWith("/ticket-inbox")) return "tickets"; // Map ticket inbox to tickets tab
    if (path.startsWith("/ai-training")) return "ai-training";
    if (path.startsWith("/ai-response-config")) return "ai-response-config";
    if (path.startsWith("/ai-personality")) return "ai-personality";
    if (path.startsWith("/settings")) return "settings";
    return "";
  };

  const isFullscreen = fullscreen || pathname === "/ticket-inbox";

  const [activeNav, setActiveNav] = useState(getActiveNav(pathname));
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const [indicatorStyle, setIndicatorStyle] = useState({
    top: 0,
    height: 0,
    opacity: 0,
  });
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isSearchHovered, setIsSearchHovered] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isCreateTicketModalOpen, setIsCreateTicketModalOpen] = useState(false);
  const navRefs = useRef<{ [key: string]: HTMLElement | null }>({});
  const searchInputRef = useRef<HTMLInputElement>(null);

  const isSearchExpanded = isSearchHovered || isSearchFocused;

  useEffect(() => {
    setActiveNav(getActiveNav(pathname));
    // Auto expand parent if child is active
    if (pathname.includes("/ai-") || pathname.includes("settings")) {
      // logic to expand could be more robust but this is a start
      if (pathname.includes("ai-"))
        setExpandedItems((prev) =>
          prev.includes("ai-config") ? prev : [...prev, "ai-config"]
        );
      if (pathname.includes("settings"))
        setExpandedItems((prev) =>
          prev.includes("settings") ? prev : [...prev, "settings"]
        );
    }
  }, [pathname]);

  useEffect(() => {
    const activeElement = navRefs.current[activeNav];
    if (activeElement) {
      const { offsetTop, offsetHeight } = activeElement;
      setIndicatorStyle({
        top: offsetTop,
        height: offsetHeight,
        opacity: 1,
      });
    }
  }, [activeNav, expandedItems]);

  // Keyboard shortcut for search (Cmd+K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Check for Cmd+K (Mac) or Ctrl+K (Windows/Linux)
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        // Focus the search input
        if (searchInputRef.current) {
          searchInputRef.current.focus();
          setIsSearchFocused(true);
        }
      }
    };

    // Add event listener
    window.addEventListener("keydown", handleKeyDown);

    // Cleanup
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const toggleExpand = (itemId: string) => {
    setExpandedItems((prev) =>
      prev.includes(itemId)
        ? prev.filter((id) => id !== itemId)
        : [...prev, itemId]
    );
  };

  const handleNavClick = (
    itemId: string,
    hasChildren: boolean,
    href?: string
  ) => {
    if (hasChildren) {
      toggleExpand(itemId);
    } else if (href) {
      router.push(href);
      setIsMobileSidebarOpen(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Mobile Sidebar Backdrop */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setIsMobileSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <motion.aside
            initial={{ x: "-100%" }}
            animate={{ x: "0%" }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 300 }}
            className="fixed left-0 top-0 h-screen w-64 flex flex-col z-[70] lg:hidden"
            style={{ backgroundColor: "#0F2035" }}
          >
            {/* Logo + Close Button */}
            <div className="h-16 flex items-center justify-between px-4">
              <div className="flex items-center gap-3">
                <ShieldCheck
                  className="w-7 h-7 text-cyan-400 flex-shrink-0"
                  strokeWidth={2}
                />
                <h1
                  className="text-white text-lg"
                  style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
                >
                  Morpheus Desk
                </h1>
              </div>
              <button
                onClick={() => setIsMobileSidebarOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-white/10 transition-colors flex items-center justify-center"
              >
                <X className="w-5 h-5" strokeWidth={2} />
              </button>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-3 py-2 relative overflow-y-auto">
              <div className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeNav === item.id;
                  const isExpanded = expandedItems.includes(item.id);
                  const hasChildren = item.children && item.children.length > 0;

                  return (
                    <div key={item.id}>
                      {/* Parent Item */}
                      {hasChildren ? (
                        <button
                          onClick={() => toggleExpand(item.id)}
                          className={`
                            w-full h-11 relative flex items-center gap-3 px-3 rounded-md
                            transition-all duration-200 ease-in-out
                            text-slate-400 hover:bg-white/5 hover:text-white
                          `}
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "14px",
                            fontWeight: 500,
                          }}
                          type="button"
                        >
                          <Icon
                            className="w-5 h-5 flex-shrink-0"
                            strokeWidth={2}
                          />
                          <span className="flex-1 text-left">{item.label}</span>
                          <ChevronDown
                            className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${
                              isExpanded ? "rotate-180" : ""
                            }`}
                            strokeWidth={2}
                          />
                        </button>
                      ) : (
                        <Link
                          href={item.href || "#"}
                          onClick={() => setIsMobileSidebarOpen(false)}
                          className={`
                            w-full h-11 relative flex items-center gap-3 px-3 rounded-md
                            transition-all duration-200 ease-in-out
                            ${
                              isActive
                                ? "bg-gradient-to-r from-cyan-500/10 to-transparent text-cyan-400"
                                : "text-slate-400 hover:bg-white/5 hover:text-white"
                            }
                          `}
                          style={{
                            fontFamily: "Inter, sans-serif",
                            fontSize: "14px",
                            fontWeight: 500,
                            textDecoration: "none",
                          }}
                        >
                          <Icon
                            className="w-5 h-5 flex-shrink-0"
                            strokeWidth={2}
                          />
                          <span className="flex-1 text-left">{item.label}</span>
                        </Link>
                      )}

                      {/* Sub Items */}
                      {hasChildren && (
                        <div
                          className={`overflow-hidden transition-all duration-200 ${
                            isExpanded
                              ? "max-h-96 opacity-100"
                              : "max-h-0 opacity-0"
                          }`}
                        >
                          <div className="py-1">
                            {item.children?.map((subItem) => {
                              // Identify if this subItem corresponds to the current page
                              // We can check if pathname starts with subItem.href
                              const isSubActive = pathname === subItem.href;

                              return (
                                <Link
                                  key={subItem.id}
                                  href={subItem.href}
                                  ref={(el) => {
                                    if (el && isSubActive)
                                      navRefs.current[subItem.id] = el;
                                  }}
                                  onClick={() => setIsMobileSidebarOpen(false)}
                                  className={`
                                    h-10 flex items-center pl-11 pr-3 rounded-md text-sm
                                    transition-all duration-200
                                    ${
                                      isSubActive
                                        ? "bg-gradient-to-r from-cyan-500/10 to-transparent text-cyan-400"
                                        : "text-slate-400 hover:bg-white/5 hover:text-white"
                                    }
                                  `}
                                  style={{
                                    fontFamily: "Inter, sans-serif",
                                    fontSize: "13px",
                                    fontWeight: 500,
                                    textDecoration: "none",
                                  }}
                                >
                                  {subItem.label}
                                </Link>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </nav>

            {/* User Profile Footer (Mobile) */}
            <div className="px-3 py-4 border-t border-white/10">
              <div
                onClick={() => {
                  logout();
                  setIsMobileSidebarOpen(false);
                }}
                className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 transition-colors cursor-pointer group"
              >
                <div
                  className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center flex-shrink-0 group-hover:bg-red-500/20 transition-colors"
                  style={{
                    fontFamily: "Poppins, sans-serif",
                    fontWeight: 600,
                    fontSize: "0.75rem",
                    color: "white",
                  }}
                >
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-8 h-8 rounded-full object-cover"
                    />
                  ) : (
                    <span className="group-hover:hidden">
                      {user?.name?.substring(0, 2).toUpperCase() || "U"}
                    </span>
                  )}
                  <LogOut className="w-4 h-4 text-red-500 hidden group-hover:block" />
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className="text-white text-sm truncate"
                    style={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
                  >
                    {user?.name || "User"}
                  </p>
                  <p
                    className="text-slate-400 text-xs truncate group-hover:text-red-400 transition-colors"
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    Tap to logout
                  </p>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Sidebar - Command Bar - Hidden on mobile, shown on desktop */}
      <aside
        className={`fixed left-0 top-0 h-screen flex-col hidden lg:flex transition-all duration-300 ease-in-out z-50 ${
          isCollapsed ? "w-20" : "w-64"
        }`}
        style={{ backgroundColor: "#0F2035" }}
      >
        {/* Collapse Toggle Button */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="absolute -right-3 top-9 z-[100] flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-slate-700 bg-[#0F2035] text-slate-400 shadow-md transition-all duration-300 hover:border-cyan-500 hover:text-cyan-400 focus:outline-none"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <ChevronLeft
            className={`w-3.5 h-3.5 transition-transform duration-300 ${
              isCollapsed ? "rotate-180" : ""
            }`}
            strokeWidth={2}
          />
        </button>

        {/* Logo */}
        <div
          className={`h-16 flex items-center gap-3 px-4 ${
            isCollapsed ? "justify-center" : ""
          }`}
        >
          <ShieldCheck
            className="w-7 h-7 text-cyan-400 flex-shrink-0"
            strokeWidth={2}
          />
          <h1
            className={`text-white text-lg transition-all duration-300 whitespace-nowrap ${
              isCollapsed ? "opacity-0 w-0 overflow-hidden" : "opacity-100"
            }`}
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Morpheus Desk
          </h1>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 py-2 relative overflow-y-auto">
          {/* Animated Indicator */}
          <div
            className={`absolute w-0.5 bg-cyan-400 rounded-r transition-all duration-300 ease-out ${
              isCollapsed ? "left-0" : "left-3"
            }`}
            style={{
              top: `${indicatorStyle.top}px`,
              height: `${indicatorStyle.height}px`,
              opacity: indicatorStyle.opacity,
            }}
          />

          <div className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeNav === item.id;
              const isExpanded = expandedItems.includes(item.id);
              const hasChildren = item.children && item.children.length > 0;

              return (
                <div key={item.id}>
                  {/* Parent Item */}
                  {hasChildren ? (
                    <button
                      onClick={() => toggleExpand(item.id)}
                      className={`
                        w-full h-11 relative flex items-center rounded-md
                        transition-all duration-300 ease-in-out
                        ${isCollapsed ? "justify-center px-0" : "gap-3 px-3"}
                        text-slate-400 hover:bg-white/5 hover:text-white
                      `}
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "14px",
                        fontWeight: 500,
                      }}
                      title={isCollapsed ? item.label : ""}
                      type="button"
                    >
                      <div
                        className={`flex items-center justify-center ${
                          isCollapsed ? "w-full" : "w-5"
                        }`}
                      >
                        <Icon
                          className="w-5 h-5 flex-shrink-0"
                          strokeWidth={2}
                        />
                      </div>

                      <span
                        className={`text-left transition-all duration-300 whitespace-nowrap ${
                          isCollapsed
                            ? "opacity-0 w-0 overflow-hidden"
                            : "opacity-100 flex-1"
                        }`}
                      >
                        {item.label}
                      </span>

                      {!isCollapsed && (
                        <ChevronDown
                          className={`w-4 h-4 flex-shrink-0 transition-transform duration-200 ${
                            isExpanded ? "rotate-180" : ""
                          }`}
                          strokeWidth={2}
                        />
                      )}
                    </button>
                  ) : (
                    <Link
                      href={item.href || "#"}
                      ref={(el) => {
                        if (isActive) navRefs.current[item.id] = el;
                      }}
                      onClick={() => setIsMobileSidebarOpen(false)}
                      className={`
                        w-full h-11 relative flex items-center rounded-md
                        transition-all duration-300 ease-in-out
                        ${isCollapsed ? "justify-center px-0" : "gap-3 px-3"}
                        ${
                          isActive
                            ? "bg-gradient-to-r from-cyan-500/10 to-transparent text-cyan-400"
                            : "text-slate-400 hover:bg-white/5 hover:text-white"
                        }
                      `}
                      style={{
                        fontFamily: "Inter, sans-serif",
                        fontSize: "14px",
                        fontWeight: 500,
                        textDecoration: "none",
                      }}
                      title={isCollapsed ? item.label : ""}
                    >
                      <div
                        className={`flex items-center justify-center ${
                          isCollapsed ? "w-full" : "w-5"
                        }`}
                      >
                        <Icon
                          className="w-5 h-5 flex-shrink-0"
                          strokeWidth={2}
                        />
                      </div>

                      <span
                        className={`text-left transition-all duration-300 whitespace-nowrap ${
                          isCollapsed
                            ? "opacity-0 w-0 overflow-hidden"
                            : "opacity-100 flex-1"
                        }`}
                      >
                        {item.label}
                      </span>
                    </Link>
                  )}

                  {/* Sub Items - Hidden when collapsed */}
                  {hasChildren && !isCollapsed && (
                    <div
                      className={`overflow-hidden transition-all duration-200 ${
                        isExpanded
                          ? "max-h-96 opacity-100"
                          : "max-h-0 opacity-0"
                      }`}
                    >
                      <div className="py-1">
                        {item.children?.map((subItem) => {
                          const isSubActive = pathname === subItem.href;

                          return (
                            <Link
                              key={subItem.id}
                              href={subItem.href}
                              ref={(el) => {
                                if (el && isSubActive)
                                  navRefs.current[activeNav] = el;
                              }} // Mapping subitem active to main nav ref for indicator? Maybe just keep main active.
                              className={`
                                h-10 flex items-center pl-11 pr-3 rounded-md text-sm
                                transition-all duration-200
                                ${
                                  isSubActive
                                    ? "bg-gradient-to-r from-cyan-500/10 to-transparent text-cyan-400"
                                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                                }
                              `}
                              style={{
                                fontFamily: "Inter, sans-serif",
                                fontSize: "13px",
                                fontWeight: 500,
                                textDecoration: "none",
                              }}
                            >
                              {subItem.label}
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        {/* User Profile Footer */}
        <div className="px-3 py-4 border-t border-white/10">
          <div
            className={`flex items-center gap-3 px-3 py-2 rounded-md hover:bg-white/5 transition-colors cursor-pointer group ${
              isCollapsed ? "justify-center" : ""
            }`}
            onClick={logout}
            title="Click to Log Out"
          >
            <div
              className="w-8 h-8 rounded-full bg-cyan-500 flex items-center justify-center flex-shrink-0 group-hover:bg-red-500/20 transition-colors relative"
              style={{
                fontFamily: "Poppins, sans-serif",
                fontWeight: 600,
                fontSize: "0.75rem",
                color: "white",
              }}
              title={isCollapsed ? user?.name || "User" : ""}
            >
              <span
                className={`transition-opacity ${
                  isCollapsed ? "" : "group-hover:opacity-0"
                }`}
              >
                {user?.avatar ? (
                  <img
                    src={user.avatar}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  user?.name?.substring(0, 2).toUpperCase() || "U"
                )}
              </span>
              <LogOut
                className={`w-4 h-4 text-red-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 ${
                  isCollapsed ? "" : "group-hover:opacity-100"
                } transition-opacity`}
              />
            </div>
            <div
              className={`flex-1 min-w-0 transition-all duration-300 ${
                isCollapsed ? "opacity-0 w-0 overflow-hidden" : "opacity-100"
              }`}
            >
              <p
                className="text-white text-sm truncate"
                style={{ fontFamily: "Inter, sans-serif", fontWeight: 500 }}
              >
                {user?.name || "User"}
              </p>
              <p
                className="text-slate-400 text-xs truncate group-hover:text-red-400 transition-colors"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                Click to logout
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 min-w-0 flex flex-col h-screen overflow-hidden transition-all duration-300 ease-in-out ${
          isCollapsed ? "lg:ml-20" : "lg:ml-64"
        }`}
      >
        {/* Glass Header */}
        <header className="sticky top-0 bg-white border-b border-slate-100 px-4 sm:px-6 lg:px-8 py-3 sm:py-4 flex-shrink-0 relative z-[100]">
          <div className="flex items-center justify-between gap-3 sm:gap-6">
            {/* Hamburger Menu - Mobile Only */}
            <button
              onClick={() => setIsMobileSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors flex items-center justify-center"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" strokeWidth={2} />
            </button>

            {/* Mobile: Logo + Title */}
            <div className="flex items-center gap-2 lg:hidden">
              <ShieldCheck className="w-6 h-6 text-cyan-500" strokeWidth={2} />
              <h1
                className="text-slate-900 text-base"
                style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
              >
                Morpheus
              </h1>
            </div>

            {/* Search Bar - Hidden on small mobile, shown on sm and up */}
            <div className="hidden sm:flex flex-1 max-w-xl">
              <motion.div
                className={`relative flex items-center overflow-hidden transition-all ${
                  isSearchExpanded
                    ? "bg-slate-50 rounded-lg"
                    : "bg-transparent rounded-full"
                }`}
                initial={{ width: 40 }}
                animate={{ width: isSearchExpanded ? "100%" : 40 }}
                transition={{ type: "spring", stiffness: 160, damping: 26 }}
                onMouseEnter={() => setIsSearchHovered(true)}
                onMouseLeave={() => setIsSearchHovered(false)}
              >
                <Search
                  className={`absolute left-3 w-4 h-4 transition-colors pointer-events-none ${
                    isSearchExpanded ? "text-slate-400" : "text-slate-500"
                  }`}
                  strokeWidth={2}
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  placeholder="Search tickets..."
                  className={`w-full pl-10 pr-20 py-2.5 bg-transparent border-0 text-sm focus:outline-none transition-all ${
                    isSearchExpanded
                      ? "opacity-100 pointer-events-auto focus:ring-2 focus:ring-cyan-400/20 rounded-lg"
                      : "opacity-0 pointer-events-none"
                  }`}
                  style={{ fontFamily: "Inter, sans-serif" }}
                  onFocus={() => setIsSearchFocused(true)}
                  onBlur={() => setIsSearchFocused(false)}
                />
                <AnimatePresence>
                  {isSearchExpanded && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-3 hidden md:flex items-center gap-1 px-2 py-1 bg-white border border-slate-200 rounded text-xs text-slate-400"
                    >
                      <Command className="w-3 h-3" strokeWidth={2} />
                      <span
                        style={{
                          fontFamily: "Inter, sans-serif",
                          fontWeight: 500,
                        }}
                      >
                        K
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Ghost button appearance when collapsed */}
                {!isSearchExpanded && (
                  <div className="absolute inset-0 flex items-center justify-center rounded-full hover:bg-slate-100 transition-colors">
                    {/* This is just for hover effect - the icon is already positioned */}
                  </div>
                )}
              </motion.div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 sm:gap-3">
              {/* Bell Icon */}
              <NotificationPopover />

              {/* New Ticket Button - Text hidden on mobile */}
              <button
                onClick={() => setIsCreateTicketModalOpen(true)}
                className="flex items-center gap-2 px-3 sm:px-4 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-white rounded-lg transition-colors"
                style={{
                  fontFamily: "Inter, sans-serif",
                  fontSize: "14px",
                  fontWeight: 600,
                }}
              >
                <Plus className="w-4 h-4" strokeWidth={2.5} />
                <span className="hidden sm:inline">New Ticket</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Canvas - Scrollable container */}
        {isFullscreen ? (
          <div className="flex-1 overflow-hidden relative">{children}</div>
        ) : (
          <main
            className="flex-1 overflow-auto p-4 sm:p-6 lg:p-8"
            style={{ backgroundColor: "#F8FAFC" }}
          >
            {children}
          </main>
        )}
      </div>

      {/* Create Ticket Modal */}
      <CreateTicketModal
        isOpen={isCreateTicketModalOpen}
        onClose={() => setIsCreateTicketModalOpen(false)}
      />
    </div>
  );
}
