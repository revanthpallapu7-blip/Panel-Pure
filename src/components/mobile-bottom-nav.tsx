"use client";

import { CalendarClock, LayoutDashboard, MoreHorizontal, TrendingUp, Users } from "lucide-react";

type Props = {
  active: string;
  onNavigate: (key: "overview" | "leads" | "clients" | "work") => void;
  onMore: () => void;
};

const tabs = [
  { key: "overview" as const, label: "Home", icon: LayoutDashboard },
  { key: "leads" as const, label: "Leads", icon: TrendingUp },
  { key: "clients" as const, label: "Clients", icon: Users },
  { key: "work" as const, label: "Work", icon: CalendarClock }
];

export default function MobileBottomNav({ active, onNavigate, onMore }: Props) {
  return (
    <nav className="mobile-bottom-nav" aria-label="Primary navigation">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const selected = active === tab.key;
        return (
          <button key={tab.key} type="button" className={selected ? "mobile-tab mobile-tab-active" : "mobile-tab"}
            aria-current={selected ? "page" : undefined} onClick={() => onNavigate(tab.key)}>
            <Icon size={20} strokeWidth={selected ? 2.3 : 1.8} />
            <span>{tab.label}</span>
          </button>
        );
      })}
      <button type="button" className="mobile-tab" onClick={onMore} aria-label="More sections">
        <MoreHorizontal size={21} strokeWidth={1.9} />
        <span>More</span>
      </button>
    </nav>
  );
}
