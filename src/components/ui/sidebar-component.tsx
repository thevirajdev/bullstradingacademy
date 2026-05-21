import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BuildTool as Tools,
  Document as PageIcon,
  App as LayoutIcon,
  Settings as SettingsIcon,
  User as UserIcon,
  ChevronDown as ChevronDownIcon,
  Search as SearchIcon,
  Dashboard,
  Home,
  Events,
  Information,
  Blog,
  Phone,
  App,
  DownToBottom as Footer,
  Collaborate as Integration,
  ChartBar,
  CloudUpload,
  Locked as Security,
  Notification,
} from "@carbon/icons-react";
import { GraduationCap, Users, Video, CreditCard, LifeBuoy, Zap, Shield } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

/** ======================= Local SVG paths (inline) ======================= */
const svgPaths = {
  p10dcabc0: "M8 11L3 6.00001L3.7 5.30001L8 9.60001L12.3 5.30001L13 6.00001L8 11Z",
  p13593580:
    "M12 9C12.5523 9 13 8.55228 13 8C13 7.44772 12.5523 7 12 7C11.4477 7 11 7.44772 11 8C11 8.55228 11.4477 9 12 9Z",
};

// Softer spring animation curve
const softSpringEasing = "cubic-bezier(0.25, 1.1, 0.4, 1)";

/* ----------------------------- Brand / Logos ----------------------------- */

function BullsLogo() {
  return (
    <div className="flex items-center justify-center size-8 bg-red-600 rounded-lg shadow-lg">
       <span className="text-white font-bebas text-xl font-bold tracking-tighter">B</span>
    </div>
  );
}

function BrandBadge() {
  return (
    <div className="relative shrink-0 w-full">
      <div className="flex items-center p-1 w-full">
        <div className="h-10 w-10 flex items-center justify-center">
          <BullsLogo />
        </div>
        <div className="px-2 py-1">
          <div className="font-['Lexend:SemiBold',_sans-serif] text-[16px] text-neutral-50 whitespace-nowrap">
            Bulls Academy
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Avatar -------------------------------- */

function AvatarCircle() {
  return (
    <div className="relative rounded-full shrink-0 size-8 bg-neutral-900 border border-neutral-800 overflow-hidden">
      <div className="flex items-center justify-center size-8">
        <UserIcon size={16} className="text-neutral-400" />
      </div>
    </div>
  );
}

/* ------------------------------ Search Input ----------------------------- */

function SearchContainer({ isCollapsed = false }: { isCollapsed?: boolean }) {
  const [searchValue, setSearchValue] = useState("");

  return (
    <div
      className={`relative shrink-0 transition-all duration-500 ${
        isCollapsed ? "w-full flex justify-center" : "w-full"
      }`}
      style={{ transitionTimingFunction: softSpringEasing }}
    >
      <div
        className={`bg-neutral-900 h-10 relative rounded-lg flex items-center transition-all duration-500 ${
          isCollapsed ? "w-10 min-w-10 justify-center" : "w-full"
        }`}
        style={{ transitionTimingFunction: softSpringEasing }}
      >
        <div
          className={`flex items-center justify-center shrink-0 transition-all duration-500 ${
            isCollapsed ? "p-1" : "px-1"
          }`}
          style={{ transitionTimingFunction: softSpringEasing }}
        >
          <div className="size-8 flex items-center justify-center">
            <SearchIcon size={16} className="text-neutral-400" />
          </div>
        </div>

        <div
          className={`flex-1 relative transition-opacity duration-500 overflow-hidden ${
            isCollapsed ? "opacity-0 w-0" : "opacity-100"
          }`}
          style={{ transitionTimingFunction: softSpringEasing }}
        >
          <div className="flex flex-col justify-center size-full">
            <div className="flex flex-col gap-2 items-start justify-center pr-2 py-1 w-full">
              <input
                type="text"
                placeholder="Search..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="w-full bg-transparent border-none outline-none font-['Lexend:Regular',_sans-serif] text-[14px] text-neutral-50 placeholder:text-neutral-500 leading-[20px]"
                tabIndex={isCollapsed ? -1 : 0}
              />
            </div>
          </div>
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-lg border border-neutral-800 pointer-events-none"
        />
      </div>
    </div>
  );
}

/* --------------------------- Types / Content Map -------------------------- */

interface MenuItemT {
  icon?: React.ReactNode;
  label: string;
  href?: string;
  hasDropdown?: boolean;
  isActive?: boolean;
  children?: MenuItemT[];
}
interface MenuSectionT {
  title: string;
  items: MenuItemT[];
}
interface SidebarContent {
  title: string;
  sections: MenuSectionT[];
}

function getSidebarContent(activeSection: string, currentPath: string): SidebarContent {
  const contentMap: Record<string, SidebarContent> = {
    tools: {
      title: "Academy Hub",
      sections: [
        {
          title: "Core CRM",
          items: [
            { icon: <Dashboard size={16} />, label: "Dashboard", href: "/admin", isActive: currentPath === "/admin" },
            { icon: <UserIcon size={16} />, label: "Lead Management", href: "/admin/leads", isActive: currentPath === "/admin/leads" },
            { icon: <PageIcon size={16} />, label: "Forms System", href: "/admin/forms", isActive: currentPath === "/admin/forms" },
          ],
        },
        {
          title: "LMS & Academics",
          items: [
            { icon: <GraduationCap size={16} />, label: "Student Management", href: "/admin/students", isActive: currentPath === "/admin/students" },
            { icon: <Users size={16} />, label: "Batch Management", href: "/admin/batches", isActive: currentPath === "/admin/batches" },
            { icon: <Video size={16} />, label: "Live Classes (Meet)", href: "/admin/live-classes", isActive: currentPath === "/admin/live-classes" },
          ],
        },
      ],
    },
    pages: {
      title: "Page Management",
      sections: [
        {
          title: "Main Content",
          items: [
            { icon: <Home size={16} />, label: "Home Page", href: "/admin/homepage", isActive: currentPath === "/admin/homepage" },
            { icon: <Events size={16} />, label: "Events", href: "/admin/events", isActive: currentPath === "/admin/events" },
            { icon: <Information size={16} />, label: "About Us", href: "/admin/about", isActive: currentPath === "/admin/about" },
            { icon: <Blog size={16} />, label: "Blog", href: "/admin/blog", isActive: currentPath === "/admin/blog" },
            { icon: <Phone size={16} />, label: "Contact", href: "/admin/contact", isActive: currentPath === "/admin/contact" },
          ],
        },
      ],
    },
    layout: {
      title: "Site Structure",
      sections: [
        {
          title: "Global Components",
          items: [
            { icon: <App size={16} />, label: "Navbar", href: "/admin/navbar", isActive: currentPath === "/admin/navbar" },
            { icon: <Footer size={16} />, label: "Footer", href: "/admin/footer", isActive: currentPath === "/admin/footer" },
          ],
        },
      ],
    },
    settings: {
      title: "Business & Settings",
      sections: [
        {
          title: "Operations",
          items: [
            { icon: <CreditCard size={16} />, label: "Payment & EMI", href: "/admin/payments", isActive: currentPath === "/admin/payments" },
            { icon: <Notification size={16} />, label: "Notifications", href: "/admin/notifications", isActive: currentPath === "/admin/notifications" },
            { icon: <LifeBuoy size={16} />, label: "Support System", href: "/admin/support", isActive: currentPath === "/admin/support" },
          ],
        },
        {
          title: "Intelligence",
          items: [
            { icon: <ChartBar size={16} />, label: "Analytics", href: "/admin/analytics", isActive: currentPath === "/admin/analytics" },
            { icon: <Zap size={16} />, label: "Automation Center", href: "/admin/automation", isActive: currentPath === "/admin/automation" },
          ],
        },
        {
          title: "Administration",
          items: [
            { icon: <Shield size={16} />, label: "Team Management", href: "/admin/team", isActive: currentPath === "/admin/team" },
            { icon: <SettingsIcon size={16} />, label: "Settings", href: "/admin/settings", isActive: currentPath === "/admin/settings" },
          ],
        }
      ],
    },
  };

  return contentMap[activeSection] || contentMap.tools;
}

/* ---------------------------- Left Icon Nav Rail -------------------------- */

function IconNavButton({
  children,
  isActive = false,
  onClick,
  label,
}: {
  children: React.ReactNode;
  isActive?: boolean;
  onClick?: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      className={`flex items-center justify-center rounded-lg size-10 min-w-10 transition-colors duration-500
        ${isActive ? "bg-red-600 text-white" : "hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200"}`}
      style={{ transitionTimingFunction: softSpringEasing }}
      onClick={onClick}
      title={label}
    >
      {children}
    </button>
  );
}

function IconNavigation({
  activeSection,
  onSectionChange,
}: {
  activeSection: string;
  onSectionChange: (section: string) => void;
}) {
  const navItems = [
    { id: "tools", icon: <Tools size={16} />, label: "Tools" },
    { id: "pages", icon: <PageIcon size={16} />, label: "Pages" },
    { id: "layout", icon: <LayoutIcon size={16} />, label: "Layout" },
  ];

  return (
    <aside className="bg-black flex flex-col gap-2 items-center p-4 w-16 h-full border-r border-neutral-800">
      {/* Logo */}
      <div className="mb-6 size-10 flex items-center justify-center">
        <BullsLogo />
      </div>

      {/* Navigation Icons */}
      <div className="flex flex-col gap-4 w-full items-center">
        {navItems.map((item) => (
          <IconNavButton
            key={item.id}
            isActive={activeSection === item.id}
            onClick={() => onSectionChange(item.id)}
            label={item.label}
          >
            {item.icon}
          </IconNavButton>
        ))}
      </div>

      <div className="flex-1" />

      {/* Bottom section */}
      <div className="flex flex-col gap-4 w-full items-center">
        <IconNavButton 
          isActive={activeSection === "settings"} 
          onClick={() => onSectionChange("settings")}
          label="Settings"
        >
          <SettingsIcon size={16} />
        </IconNavButton>
        <div className="size-8">
          <AvatarCircle />
        </div>
      </div>
    </aside>
  );
}

/* ------------------------------ Right Sidebar ----------------------------- */

function SectionTitle({
  title,
  onToggleCollapse,
  isCollapsed,
}: {
  title: string;
  onToggleCollapse: () => void;
  isCollapsed: boolean;
}) {
  if (isCollapsed) {
    return (
      <div className="w-full flex justify-center transition-all duration-500" style={{ transitionTimingFunction: softSpringEasing }}>
        <button
          type="button"
          onClick={onToggleCollapse}
          className="flex items-center justify-center rounded-lg size-10 min-w-10 transition-all duration-500 hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200"
          style={{ transitionTimingFunction: softSpringEasing }}
          aria-label="Expand sidebar"
        >
          <span className="inline-block rotate-180">
            <ChevronDownIcon size={16} />
          </span>
        </button>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden transition-all duration-500" style={{ transitionTimingFunction: softSpringEasing }}>
      <div className="flex items-center justify-between">
        <div className="flex items-center h-10">
          <div className="px-2 py-1">
            <div className="font-bebas text-2xl text-neutral-50 tracking-tight uppercase">
              {title}
            </div>
          </div>
        </div>
        <div className="pr-1">
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex items-center justify-center rounded-lg size-10 min-w-10 transition-all duration-500 hover:bg-neutral-800 text-neutral-400 hover:text-neutral-200"
            style={{ transitionTimingFunction: softSpringEasing }}
            aria-label="Collapse sidebar"
          >
            <ChevronDownIcon size={16} className="-rotate-90" />
          </button>
        </div>
      </div>
    </div>
  );
}

function DetailSidebar({ activeSection }: { activeSection: string }) {
  const [expandedItems, setExpandedItems] = useState<Set<string>>(new Set());
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();
  const content = getSidebarContent(activeSection, location.pathname);

  const toggleExpanded = (itemKey: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemKey)) next.delete(itemKey);
      else next.add(itemKey);
      return next;
    });
  };

  const toggleCollapse = () => setIsCollapsed((s) => !s);

  return (
    <aside
      className={`bg-black flex flex-col gap-4 items-start p-4 transition-all duration-500 h-full border-r border-neutral-800 ${
        isCollapsed ? "w-16 min-w-16 !px-0 justify-center" : "w-72"
      }`}
      style={{ transitionTimingFunction: softSpringEasing }}
    >
      {!isCollapsed && <BrandBadge />}

      <SectionTitle title={content.title} onToggleCollapse={toggleCollapse} isCollapsed={isCollapsed} />
      <SearchContainer isCollapsed={isCollapsed} />

      <div
        className={`flex flex-col w-full overflow-y-auto transition-all duration-500 ${
          isCollapsed ? "gap-2 items-center" : "gap-1 items-start"
        }`}
        style={{ transitionTimingFunction: softSpringEasing }}
      >
        {content.sections.map((section, index) => (
          <MenuSection
            key={`${activeSection}-${index}`}
            section={section}
            expandedItems={expandedItems}
            onToggleExpanded={toggleExpanded}
            isCollapsed={isCollapsed}
          />
        ))}
      </div>

      {!isCollapsed && (
        <div className="w-full mt-auto pt-4 border-t border-neutral-800">
          <div className="flex items-center gap-2 px-2 py-2 group cursor-pointer">
            <AvatarCircle />
            <div className="flex flex-col">
               <div className="font-['Lexend:Medium',_sans-serif] text-[14px] text-neutral-50">Admin User</div>
               <div className="font-['Lexend:Regular',_sans-serif] text-[12px] text-neutral-500">Bulls Academy</div>
            </div>
          </div>
        </div>
      )}
    </aside>
  );
}

/* ------------------------------ Menu Elements ---------------------------- */

function MenuItem({
  item,
  isExpanded,
  onToggle,
  onItemClick,
  isCollapsed,
}: {
  item: MenuItemT;
  isExpanded?: boolean;
  onToggle?: () => void;
  onItemClick?: () => void;
  isCollapsed?: boolean;
}) {
  const handleClick = () => {
    if (item.hasDropdown && onToggle) onToggle();
    else onItemClick?.();
  };

  const content = (
    <div
      className={`rounded-lg cursor-pointer transition-all duration-500 flex items-center relative ${
        item.isActive ? "bg-neutral-900 border border-neutral-800" : "hover:bg-neutral-900/50"
      } ${isCollapsed ? "w-10 min-w-10 h-10 justify-center" : "w-full h-10 px-3"}`}
      style={{ transitionTimingFunction: softSpringEasing }}
      onClick={handleClick}
      title={isCollapsed ? item.label : undefined}
    >
      <div className={`flex items-center justify-center shrink-0 ${item.isActive ? "text-red-500" : "text-neutral-400"}`}>
        {item.icon}
      </div>

      <div
        className={`flex-1 relative transition-opacity duration-500 overflow-hidden ${
          isCollapsed ? "opacity-0 w-0" : "opacity-100 ml-3"
        }`}
        style={{ transitionTimingFunction: softSpringEasing }}
      >
        <div className={`font-['Lexend:Regular',_sans-serif] text-[14px] leading-[20px] truncate ${item.isActive ? "text-neutral-50 font-medium" : "text-neutral-400 group-hover:text-neutral-200"}`}>
          {item.label}
        </div>
      </div>

      {item.hasDropdown && (
        <div
          className={`flex items-center justify-center shrink-0 transition-opacity duration-500 ${
            isCollapsed ? "opacity-0 w-0" : "opacity-100 ml-2"
          }`}
          style={{ transitionTimingFunction: softSpringEasing }}
        >
          <ChevronDownIcon
            size={16}
            className="text-neutral-500 transition-transform duration-500"
            style={{
              transitionTimingFunction: softSpringEasing,
              transform: isExpanded ? "rotate(180deg)" : "rotate(0deg)",
            }}
          />
        </div>
      )}
    </div>
  );

  return (
    <div
      className={`relative shrink-0 transition-all duration-500 ${
        isCollapsed ? "w-full flex justify-center" : "w-full"
      }`}
      style={{ transitionTimingFunction: softSpringEasing }}
    >
      {item.href ? (
        <Link to={item.href} className="block w-full">
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  );
}

function SubMenuItem({ item, onItemClick }: { item: MenuItemT; onItemClick?: () => void }) {
  const content = (
    <div
      className="h-10 w-full rounded-lg cursor-pointer transition-colors hover:bg-neutral-900 flex items-center px-3 py-1"
      onClick={onItemClick}
    >
      <div className="flex-1 min-w-0">
        <div className="font-['Lexend:Regular',_sans-serif] text-[14px] text-neutral-400 leading-[18px] truncate">
          {item.label}
        </div>
      </div>
    </div>
  );

  return (
    <div className="w-full pl-9 pr-1 py-[1px]">
      {item.href ? (
        <Link to={item.href} className="block w-full">
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  );
}

function MenuSection({
  section,
  expandedItems,
  onToggleExpanded,
  isCollapsed,
}: {
  section: MenuSectionT;
  expandedItems: Set<string>;
  onToggleExpanded: (itemKey: string) => void;
  isCollapsed?: boolean;
}) {
  return (
    <div className="flex flex-col w-full">
      <div
        className={`relative shrink-0 w-full transition-all duration-500 overflow-hidden ${
          isCollapsed ? "h-0 opacity-0" : "h-10 opacity-100"
        }`}
        style={{ transitionTimingFunction: softSpringEasing }}
      >
        <div className="flex items-center h-10 px-4">
          <div className="font-['Lexend:Medium',_sans-serif] text-[11px] text-neutral-600 uppercase tracking-widest">
            {section.title}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-0.5">
        {section.items.map((item, index) => {
          const itemKey = `${section.title}-${index}`;
          const isExpanded = expandedItems.has(itemKey);
          return (
            <div key={itemKey} className="w-full flex flex-col">
              <MenuItem
                item={item}
                isExpanded={isExpanded}
                onToggle={() => onToggleExpanded(itemKey)}
                onItemClick={() => console.log(`Clicked ${item.label}`)}
                isCollapsed={isCollapsed}
              />
              <AnimatePresence>
                {isExpanded && item.children && !isCollapsed && (
                  <motion.div 
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="flex flex-col overflow-hidden"
                  >
                    {item.children.map((child, childIndex) => (
                      <SubMenuItem
                        key={`${itemKey}-${childIndex}`}
                        item={child}
                        onItemClick={() => console.log(`Clicked ${child.label}`)}
                      />
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* --------------------------------- Layout -------------------------------- */

export function AdminSidebar() {
  const location = useLocation();
  const [activeSection, setActiveSection] = useState(() => {
    const pages = ["/admin/homepage", "/admin/events", "/admin/about", "/admin/blog", "/admin/contact"];
    if (pages.includes(location.pathname)) return "pages";
    if (["/admin/navbar", "/admin/footer"].includes(location.pathname)) return "layout";
    return "tools";
  });

  return (
    <div className="flex flex-row h-screen sticky top-0 overflow-hidden bg-black border-r border-neutral-800">
      <IconNavigation activeSection={activeSection} onSectionChange={setActiveSection} />
      <DetailSidebar activeSection={activeSection} />
    </div>
  );
}
