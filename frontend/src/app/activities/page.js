"use client";

import { Filter, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import ActivityTable from "../../components/activities/ActivityTable";
import ExtensionModal from "../../components/activities/ExtensionModal";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import { ACTIVITY_STATUS, PRIORITIES } from "../../lib/constants";
import { createExtension, getActivities } from "../../services/activityService";
import { fetchMe } from "../../services/authService";
import { getProjects } from "../../services/projectService";
import { getAssignableUsers } from "../../services/userService";
import styles from "./ActivitiesPage.module.css";

export default function ActivitiesPage() {
  const [activities, setActivities] = useState([]);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [filters, setFilters] = useState({
    assigned_to: "",
    project: "",
    status: "",
    due_date: "",
    priority: "",
    search: ""
  });
  const [selected, setSelected] = useState(null);

  async function loadCatalogs() {
    const [userData, projectData] = await Promise.all([
      getAssignableUsers().catch(() => []),
      getProjects().catch(() => [])
    ]);
    setUsers(userData);
    setProjects(projectData);
  }

  async function loadActivities() {
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
    const data = await getActivities(params);
    setActivities(data);
  }

  useEffect(() => {
    loadCatalogs();
    fetchMe().then(setCurrentUser).catch(() => {});
  }, []);

  useEffect(() => {
    loadActivities();
  }, [filters]);

  async function handleExtension(payload) {
    await createExtension(selected.id, payload);
    setSelected(null);
    await loadActivities();
  }

  function setFilter(field, value) {
    setFilters((current) => ({ ...current, [field]: value }));
  }

  return (
    <MainLayout>
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">Actividades</h1>
          <p className="pageSubtitle">Consulta, filtra y da seguimiento a actividades asignadas.</p>
        </div>
        <Link href="/activities/new">
          <Button icon={Plus}>Nueva actividad</Button>
        </Link>
      </div>

      <section className={styles.filters}>
        <div className={styles.filterTitle}>
          <Filter size={18} />
          <strong>Filtros</strong>
        </div>
        <Select label="Responsable" value={filters.assigned_to} onChange={(e) => setFilter("assigned_to", e.target.value)}>
          <option value="">Todos</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.full_name || user.username}
            </option>
          ))}
        </Select>
        <Select label="Proyecto" value={filters.project} onChange={(e) => setFilter("project", e.target.value)}>
          <option value="">Todos</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </Select>
        <Select label="Estado" value={filters.status} onChange={(e) => setFilter("status", e.target.value)}>
          <option value="">Todos</option>
          {Object.entries(ACTIVITY_STATUS).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
        <Input label="Fecha final" type="date" value={filters.due_date} onChange={(e) => setFilter("due_date", e.target.value)} />
        <Select label="Prioridad" value={filters.priority} onChange={(e) => setFilter("priority", e.target.value)}>
          <option value="">Todas</option>
          {Object.entries(PRIORITIES).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
        <Input label="Busqueda" value={filters.search} onChange={(e) => setFilter("search", e.target.value)} placeholder="Titulo u observacion" />
      </section>

      <ActivityTable activities={activities} currentUser={currentUser} onExtend={setSelected} />
      <ExtensionModal open={Boolean(selected)} activity={selected} onClose={() => setSelected(null)} onSave={handleExtension} />
    </MainLayout>
  );
}
