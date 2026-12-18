/**
 * lib/constants/DRAWER_CONFIG.ts
 * The menu shown in the tab bar's panel (see components/navigation/drawerContent),
 * one entry per role that has a dashboard. Add the role's entry when its
 * dashboard is built, then hand it to the tab bar in that dashboard's layout:
 *
 *   <AppTabBar {...props} menuSections={DRAWER_CONFIG.owner} />
 *
 * Rows are laid out as in the web app. A row with `ready: false` is shown as
 * "Soon" and does nothing; when its screen is built, set `href` and
 * `activePath` and drop `ready: false`. A screen that should also be a tab is
 * registered with a `tabBarIcon` in the dashboard's _layout.tsx.
 *
 *   href         where the row goes (a route under app/(dashboard)/<role>/)
 *   activePath   the pathname, groups removed ("/owner/invoices"), that marks
 *                the row active; a screen beneath it keeps it active
 *   exact        active only on exactly `activePath`
 */
import type { IconName } from "@/components/ui/icon";
import type { Href } from "expo-router";

export type DrawerNavItem = {
  key: string;
  title: string;
  icon: IconName;
  href: Href;
  activePath: string;
  exact?: boolean;
  /** false: the screen does not exist yet; the row is shown as "Soon". */
  ready?: boolean;
};

export type DrawerSection = { title: string; items: DrawerNavItem[] };

const OWNER = "/(dashboard)/owner" as const;

export const DRAWER_CONFIG = {
  owner: [
    {
      title: "Overview",
      items: [
        {
          key: "dashboard",
          title: "Dashboard",
          icon: "grid-outline",
          href: OWNER,
          activePath: "/owner",
          exact: true,
        },
        {
          key: "notifications",
          title: "Notifications",
          icon: "notifications-outline",
          href: OWNER,
          activePath: "/owner/notifications",
          ready: false,
        },
      ],
    },
    {
      title: "Invoicing",
      items: [
        {
          key: "invoices",
          title: "Invoices",
          icon: "document-text-outline",
          href: `${OWNER}/invoices`,
          activePath: "/owner/invoices",
        },
        {
          key: "received",
          title: "Received",
          icon: "file-tray-outline",
          href: OWNER,
          activePath: "/owner/received",
          ready: false,
        },
        {
          key: "participants",
          title: "Customers & suppliers",
          icon: "id-card-outline",
          href: OWNER,
          activePath: "/owner/participants",
          ready: false,
        },
      ],
    },
    {
      title: "Company",
      items: [
        {
          key: "legal-entities",
          title: "Legal entities",
          icon: "business-outline",
          href: OWNER,
          activePath: "/owner/legal-entities",
          ready: false,
        },
        {
          key: "team",
          title: "Team",
          icon: "people-outline",
          href: OWNER,
          activePath: "/owner/team",
          ready: false,
        },
        {
          key: "billing",
          title: "Plan & usage",
          icon: "speedometer-outline",
          href: OWNER,
          activePath: "/owner/billing",
          ready: false,
        },
        {
          key: "audit",
          title: "Audit log",
          icon: "reader-outline",
          href: OWNER,
          activePath: "/owner/audit-log",
          ready: false,
        },
        {
          key: "export",
          title: "Data export",
          icon: "download-outline",
          href: OWNER,
          activePath: "/owner/data-export",
          ready: false,
        },
      ],
    },
  ],
} satisfies Record<string, DrawerSection[]>;
