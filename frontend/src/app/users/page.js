"use client";

import { UserPlus } from "lucide-react";
import { useEffect, useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import { ROLES } from "../../lib/constants";
import { confirmAction } from "../../lib/confirmations";
import { canManageUsers } from "../../lib/permissions";
import { fetchMe } from "../../services/authService";
import { createUser, getAssignableUsers } from "../../services/userService";
import styles from "./UsersPage.module.css";

const userManagementRoles = Object.entries(ROLES).filter(([key]) => key !== "ADMIN");

export default function UsersPage() {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [form, setForm] = useState({
    username: "",
    email: "",
    first_name: "",
    last_name: "",
    password: "",
    role: "EMPLEADO",
    employee_number: "",
    area: "",
    position: ""
  });

  async function loadUsers() {
    setUsers(await getAssignableUsers());
  }

  useEffect(() => {
    loadUsers();
    fetchMe().then(setCurrentUser);
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const accepted = await confirmAction({
      title: "Crear usuario",
      message: "Se creara una cuenta nueva con los datos y rol seleccionados.",
      confirmLabel: "Crear",
      tone: "success"
    });
    if (!accepted) return;
    await createUser(form);
    setForm({
      username: "",
      email: "",
      first_name: "",
      last_name: "",
      password: "",
      role: "EMPLEADO",
      employee_number: "",
      area: "",
      position: ""
    });
    await loadUsers();
  }

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  return (
    <MainLayout>
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">Usuarios</h1>
          <p className="pageSubtitle">Administracion base de responsables, supervisores y encargados.</p>
        </div>
      </div>
      <div className={styles.layout}>
        {canManageUsers(currentUser) ? (
          <form className={styles.form} onSubmit={handleSubmit}>
            <h2>Nuevo usuario</h2>
            <div className={styles.grid}>
              <Input label="Usuario" value={form.username} onChange={(e) => update("username", e.target.value)} required />
              <Input label="Correo" type="email" value={form.email} onChange={(e) => update("email", e.target.value)} />
              <Input label="Nombre" value={form.first_name} onChange={(e) => update("first_name", e.target.value)} />
              <Input label="Apellido" value={form.last_name} onChange={(e) => update("last_name", e.target.value)} />
              <Input label="Contraseña" type="password" value={form.password} onChange={(e) => update("password", e.target.value)} required />
              <Select label="Rol" value={form.role} onChange={(e) => update("role", e.target.value)}>
                {userManagementRoles.map(([key, label]) => (
                  <option key={key} value={key}>{label}</option>
                ))}
              </Select>
              <Input label="Numero de empleado" value={form.employee_number} onChange={(e) => update("employee_number", e.target.value)} />
              <Input label="Area" value={form.area} onChange={(e) => update("area", e.target.value)} />
              <Input label="Puesto" value={form.position} onChange={(e) => update("position", e.target.value)} />
            </div>
            <Button type="submit" icon={UserPlus}>Crear usuario</Button>
          </form>
        ) : null}
        <section className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Usuario</th>
                <th>Nombre</th>
                <th>No. empleado</th>
                <th>Rol</th>
                <th>Area</th>
                <th>Puesto</th>
                <th>Activo</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.username}</td>
                  <td>{user.full_name}</td>
                  <td>{user.employee_number || "Sin numero"}</td>
                  <td>{ROLES[user.role] || user.role}</td>
                  <td>{user.area || "Sin area"}</td>
                  <td>{user.position || "Sin puesto"}</td>
                  <td>{user.is_active ? "Si" : "No"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </MainLayout>
  );
}
