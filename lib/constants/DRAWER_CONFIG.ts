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
  /** Only for companies a provider invited. */
  needsProvider?: boolean;
};

export type DrawerSection = { title: string; items: DrawerNavItem[] };

const OWNER = "/(dashboard)/owner" as const;

const providerRows = (group: string): DrawerNavItem[] =>
  (
    [
      ["myProvider", "My provider", "person-circle-outline"],
      ["messages", "Messages", "chatbubbles-outline"],
      ["providerInvoices", "Provider invoices", "receipt-outline"],
    ] as const
  ).map(([path, title, icon]) => ({
    key: path,
    title,
    icon,
    href: `/(dashboard)/${group}/${path}` as Href,
    activePath: `/${group}/${path}`,
    needsProvider: true,
  }));

/**
 * The menu of the roles that share the same screens: Overview, Invoicing and
 * a short Company section (Legal entities, plus the Audit log for a role with
 * `audit.view`). What a role may do inside each screen is decided by the
 * permission wrappers, not here.
 */
function roleMenu(
  group: string,
  opts: { auditLog: boolean; services: boolean },
): DrawerSection[] {
  const base = `/(dashboard)/${group}`;
  const at = (path = "") => `${base}${path}` as Href;
  return [
    {
      title: "Overview",
      items: [
        {
          key: "dashboard",
          title: "Dashboard",
          icon: "grid-outline",
          href: at(),
          activePath: `/${group}`,
          exact: true,
        },
        {
          key: "notifications",
          title: "Notifications",
          icon: "notifications-outline",
          href: at("/notifications"),
          activePath: `/${group}/notifications`,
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
          href: at("/invoices"),
          activePath: `/${group}/invoices`,
        },
        {
          key: "received",
          title: "Received",
          icon: "file-tray-outline",
          href: at("/received"),
          activePath: `/${group}/received`,
        },
        {
          key: "participants",
          title: "Customers & suppliers",
          icon: "id-card-outline",
          href: at("/participants"),
          activePath: `/${group}/participants`,
        },
      ],
    },
    {
      title: "VAT",
      items: [
        {
          key: "vat",
          title: "VAT calculation",
          icon: "calculator-outline",
          href: at("/vat"),
          activePath: `/${group}/vat`,
        },
        ...(opts.services
          ? [
              {
                key: "services",
                title: "Services",
                icon: "briefcase-outline" as const,
                href: at("/services"),
                activePath: `/${group}/services`,
              },
              {
                key: "corporate-tax",
                title: "Corporate tax",
                icon: "library-outline" as const,
                href: at("/corporateTax"),
                activePath: `/${group}/corporateTax`,
              },
            ]
          : []),
        ...providerRows(group),
      ],
    },
    {
      title: "Company",
      items: [
        {
          key: "legal-entities",
          title: "Legal entities",
          icon: "business-outline",
          href: at("/legal-entities"),
          activePath: `/${group}/legal-entities`,
        },
        ...(opts.auditLog
          ? [
              {
                key: "audit",
                title: "Audit log",
                icon: "reader-outline" as const,
                href: at("/audit-log"),
                activePath: `/${group}/audit-log`,
              },
            ]
          : []),
      ],
    },
  ];
}

const row = (key: string, title: string, icon: IconName, path: string): DrawerNavItem => ({
  key,
  title,
  icon,
  href: `/(dashboard)/provider${path}` as Href,
  activePath: `/provider${path}`,
  exact: !path,
});

const providerMenu: DrawerSection[] = [
  {
    title: "Overview",
    items: [row("notifications", "Notifications", "notifications-outline", "/notifications")],
  },
  {
    title: "Service provider",
    items: [
      row("dashboard", "Provider dashboard", "grid-outline", ""),
      row("marketplace", "Marketplace", "storefront-outline", "/marketplace"),
      row("jobs", "My jobs", "clipboard-outline", "/jobs"),
      row("customers", "My customers", "people-outline", "/customers"),
      row("services", "My services", "pricetags-outline", "/services"),
      row("messages", "Messages", "chatbubbles-outline", "/messages"),
      row("invoices", "Invoices", "receipt-outline", "/invoices"),
      row("earnings", "Earnings", "wallet-outline", "/earnings"),
      row("providerProfile", "Provider profile", "person-outline", "/providerProfile"),
      row("registration", "Registration", "id-card-outline", "/registration"),
    ],
  },
];

export const DRAWER_CONFIG = {
  provider: providerMenu,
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
          href: `${OWNER}/notifications`,
          activePath: "/owner/notifications",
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
          href: `${OWNER}/received`,
          activePath: "/owner/received",
        },
        {
          key: "participants",
          title: "Customers & suppliers",
          icon: "id-card-outline",
          href: `${OWNER}/participants`,
          activePath: "/owner/participants",
        },
      ],
    },
    {
      title: "VAT",
      items: [
        {
          key: "vat",
          title: "VAT calculation",
          icon: "calculator-outline",
          href: `${OWNER}/vat`,
          activePath: "/owner/vat",
        },
        {
          key: "services",
          title: "Services",
          icon: "briefcase-outline",
          href: `${OWNER}/services`,
          activePath: "/owner/services",
        },
        {
          key: "corporate-tax",
          title: "Corporate tax",
          icon: "library-outline",
          href: `${OWNER}/corporateTax`,
          activePath: "/owner/corporateTax",
        },
        ...providerRows("owner"),
      ],
    },
    {
      title: "Company",
      items: [
        {
          key: "legal-entities",
          title: "Legal entities",
          icon: "business-outline",
          href: `${OWNER}/legal-entities`,
          activePath: "/owner/legal-entities",
        },
        {
          key: "team",
          title: "Team",
          icon: "people-outline",
          href: `${OWNER}/team`,
          activePath: "/owner/team",
        },
        {
          key: "billing",
          title: "Plan & usage",
          icon: "speedometer-outline",
          href: `${OWNER}/billing`,
          activePath: "/owner/billing",
        },
        {
          key: "audit",
          title: "Audit log",
          icon: "reader-outline",
          href: `${OWNER}/audit-log`,
          activePath: "/owner/audit-log",
        },
        {
          key: "export",
          title: "Data export",
          icon: "download-outline",
          href: `${OWNER}/data-export`,
          activePath: "/owner/data-export",
        },
      ],
    },
  ],
  accountant: roleMenu("accountant", { auditLog: true, services: true }),
  member: roleMenu("member", { auditLog: false, services: false }),
  viewer: roleMenu("viewer", { auditLog: false, services: true }),
} satisfies Record<string, DrawerSection[]>;
