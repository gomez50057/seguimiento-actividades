"use client";

import {
  ClipboardList,
  FolderKanban,
  LayoutDashboard,
  PlusCircle,
  Users
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { canManageActivities, canManageUsers } from "../../lib/permissions";
import styles from "./Sidebar.module.css";

const baseItems = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/activities", label: "Actividades", icon: ClipboardList },
  { href: "/activities/new", label: "Nueva actividad", icon: PlusCircle, requiresActivityAdmin: true },
  { href: "/projects", label: "Proyectos", icon: FolderKanban },
  { href: "/users", label: "Usuarios", icon: Users, requiresUserAdmin: true }
];

export default function Sidebar({ user }) {
  const pathname = usePathname();
  const items = baseItems.filter((item) => {
    if (item.requiresActivityAdmin) return canManageActivities(user);
    if (item.requiresUserAdmin) return canManageUsers(user);
    return true;
  });

  return (
    <aside className={styles.sidebar}>
      <div className={styles.brand}>SA</div>
      <nav className={styles.nav}>
        {items.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link key={item.href} href={item.href} className={active ? styles.active : ""}>
              <Icon size={18} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
