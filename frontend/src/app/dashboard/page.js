"use client";

import { useEffect, useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import DashboardCards from "../../components/dashboard/DashboardCards";
import ActivityTable from "../../components/activities/ActivityTable";
import ExtensionModal from "../../components/activities/ExtensionModal";
import { createExtension, getActivities, getDashboardSummary } from "../../services/activityService";
import { fetchMe } from "../../services/authService";
import styles from "./DashboardPage.module.css";

export default function DashboardPage() {
  const [summary, setSummary] = useState({});
  const [activities, setActivities] = useState([]);
  const [selected, setSelected] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);

  async function loadData() {
    const [summaryData, activityData] = await Promise.all([
      getDashboardSummary(),
      getActivities({ ordering: "-updated_at" })
    ]);
    setSummary(summaryData);
    setActivities(activityData.slice(0, 8));
  }

  useEffect(() => {
    loadData();
    fetchMe().then(setCurrentUser).catch(() => {});
  }, []);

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
