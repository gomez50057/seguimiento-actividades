"use client";

import { useEffect, useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import DashboardCards from "../../components/dashboard/DashboardCards";
import ActivityTable from "../../components/activities/ActivityTable";
import ExtensionModal from "../../components/activities/ExtensionModal";
import Select from "../../components/ui/Select";
import { createExtension, getActivities, getDashboardSummary } from "../../services/activityService";
import { fetchMe } from "../../services/authService";
import { getAssignableUsers } from "../../services/userService";
import styles from "./DashboardPage.module.css";

export default function DashboardPage() {
  const [summary, setSummary] = useState({});
  const [activities, setActivities] = useState([]);
  const [selected, setSelected] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [assignedTo, setAssignedTo] = useState("");

  async function loadData(userId = assignedTo) {
    const params = userId ? { assigned_to: userId } : {};
    const [summaryData, activityData] = await Promise.all([
      getDashboardSummary(params),
      getActivities({ ...params, ordering: "-updated_at" })
    ]);
    setSummary(summaryData);
    setActivities(activityData.slice(0, 8));
  }

  useEffect(() => {
    fetchMe().then(setCurrentUser).catch(() => {});
    getAssignableUsers().then(setUsers).catch(() => setUsers([]));
  }, []);

  useEffect(() => {
    loadData(assignedTo);
  }, [assignedTo]);

  async function handleExtension(payload) {
    await createExtension(selected.id, payload);
    setSelected(null);
    await loadData();
  }

  return (
    <MainLayout>
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">Dashboard</h1>
          <p className="pageSubtitle">Indicadores base y ultimas actividades modificadas.</p>
        </div>
        {users.length ? (
          <Select
            className={styles.userFilter}
            label="Filtrar por usuario"
            value={assignedTo}
            onChange={(event) => setAssignedTo(event.target.value)}
          >
            <option value="">Todos los usuarios</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.full_name || user.username} · {user.role}
              </option>
            ))}
          </Select>
        ) : null}
      </div>
      <DashboardCards summary={summary} />
      <section className={styles.recent}>
        <h2>Seguimiento reciente</h2>
        <ActivityTable activities={activities} currentUser={currentUser} onExtend={setSelected} />
      </section>
      <ExtensionModal
        open={Boolean(selected)}
        activity={selected}
        onClose={() => setSelected(null)}
        onSave={handleExtension}
      />
    </MainLayout>
  );
}
