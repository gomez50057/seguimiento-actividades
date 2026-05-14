"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fetchMe } from "../../services/authService";
import { getCurrentUser, isAuthenticated } from "../../lib/auth";
import ConfirmProvider from "../ui/ConfirmProvider";
import Navbar from "./Navbar";
import Sidebar from "./Sidebar";
import styles from "./MainLayout.module.css";

export default function MainLayout({ children }) {
  const router = useRouter();
  const [user, setUser] = useState(getCurrentUser());
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }

    fetchMe()
      .then(setUser)
      .catch(() => router.push("/login"))
      .finally(() => setReady(true));
  }, [router]);

  if (!ready) {
    return <div className={styles.loading}>Cargando plataforma...</div>;
  }

  return (
    <ConfirmProvider>
      <div className={styles.shell}>
        <Sidebar user={user} />
        <div className={styles.contentArea}>
          <Navbar user={user} />
          <main className={styles.main}>{children}</main>
        </div>
      </div>
    </ConfirmProvider>
  );
}
