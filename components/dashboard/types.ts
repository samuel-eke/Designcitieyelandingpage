import { LucideIcon } from "lucide-react";

export interface Opportunity {
  id: string;
  title: string;
  type: string;
  status: string;
  brief: string;
  full: string;
  docs: string;
  officerNotes: string;
  actionLabel: string;
  assignedOfficerName?: string;
  applicationStatus?: string;
}

export interface SidebarItem {
  id: string;
  label: string;
  icon: LucideIcon;
  badge?: string | number;
}
