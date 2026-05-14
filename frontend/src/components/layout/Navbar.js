"use client";

import { LogOut, UserCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { logout } from "../../lib/auth";
import { confirmAction } from "../../lib/confirmations";
import Button from "../ui/Button";
import styles from "./Navbar.module.css";

export default function Navbar({ user }) {
  const router = useRouter();

  async function handleLogout() {
    const accepted = await confirmAction({
      title: "Cerrar sesion",
      message: "Se cerrara tu sesion actual y volveras a la pantalla de acceso.",
      confirmLabel: "Salir",
      tone: "warning"
    });
    if (!accepted) return;
    logout();
    router.push("/login");
  }

  return (
    <header className={styles.navbar}>
      <div>
        <p>Plataforma institucional</p>
        <h1>Seguimiento de Actividades</h1>
      </div>
      <div className={styles.userBox}>
        <UserCircle size={24} aria-hidden="true" />
        <div>
          <strong>{user?.full_name || user?.username || "Usuario"}</strong>
          <span>{user?.role || "Sin rol"}</span>
        </div>
        <Button variant="secondary" size="sm" icon={LogOut} onClick={handleLogout}>
          Salir
        </Button>
      </div>
    </header>
  );
}
