"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import MainLayout from "../../../components/layout/MainLayout";
import ActivityForm from "../../../components/activities/ActivityForm";
import { createActivity } from "../../../services/activityService";
import { getProjects } from "../../../services/projectService";
import { getAssignableUsers } from "../../../services/userService";

export default function NewActivityPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([getAssignableUsers(), getProjects()]).then(([userData, projectData]) => {
      setUsers(userData);
      setProjects(projectData);
    });
  }, []);

  async function handleSubmit(payload) {
    setSaving(true);
    const activity = await createActivity(payload);
    router.push(`/activities/${activity.id}`);
  }

  return (
    <MainLayout>
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">Nueva actividad</h1>
          <p className="pageSubtitle">Registra una actividad o proyecto asignado a un responsable.</p>
        </div>
      </div>
      <ActivityForm users={users} projects={projects} onSubmit={handleSubmit} saving={saving} />
    </MainLayout>
  );
}
