"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import MainLayout from "../../../components/layout/MainLayout";
import ActivityDetail from "../../../components/activities/ActivityDetail";
import ActivityForm from "../../../components/activities/ActivityForm";
import ExtensionModal from "../../../components/activities/ExtensionModal";
import Modal from "../../../components/ui/Modal";
import {
  addBossObservation,
  addComment,
  createExtension,
  deleteBossObservation,
  getActivity,
  updateActivity,
  updateBossObservation
} from "../../../services/activityService";
import { fetchMe } from "../../../services/authService";
import { confirmAction } from "../../../lib/confirmations";
import { getProjects } from "../../../services/projectService";
import { getAssignableUsers } from "../../../services/userService";

export default function ActivityDetailPage() {
  const params = useParams();
  const id = params.id;
  const [activity, setActivity] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);
  const [extensionOpen, setExtensionOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  async function loadActivity() {
    const data = await getActivity(id);
    setActivity(data);
  }

  useEffect(() => {
    Promise.all([
      loadActivity(),
      fetchMe().then(setCurrentUser),
      getAssignableUsers().then(setUsers).catch(() => []),
      getProjects().then(setProjects).catch(() => [])
    ]);
  }, [id]);

  async function reloadAfter(action) {
    await action();
    await loadActivity();
  }

  async function handleExtension(payload) {
    if (activity?.status === "completed") return;
    await reloadAfter(() => createExtension(id, payload));
    setExtensionOpen(false);
  }

  async function handleEdit(payload) {
    if (activity?.status === "completed") return;
    setSaving(true);
    await updateActivity(id, { ...payload, change_reason: "Actualizacion desde detalle" });
    setSaving(false);
    setEditOpen(false);
    await loadActivity();
  }

  return (
    <MainLayout>
      <ActivityDetail
        activity={activity}
        currentUser={currentUser}
        onEdit={() => setEditOpen(true)}
        onExtend={() => setExtensionOpen(true)}
        onComplete={async () => {
          const accepted = await confirmAction({
            title: "Concluir actividad",
            message: "Al marcarla como concluida ya no podra editarse, aplazarse ni recibir comentarios.",
            confirmLabel: "Concluir",
            tone: "warning"
          });
          if (!accepted) return;
          await reloadAfter(() => updateActivity(id, { status: "completed", change_reason: "Actividad concluida" }));
        }}
        onAddComment={(comment) => reloadAfter(() => addComment(id, comment))}
        onAddBossObservation={(observation) => reloadAfter(() => addBossObservation(id, observation))}
        onUpdateBossObservation={(observationId, observation) =>
          reloadAfter(() => updateBossObservation(observationId, observation))
        }
        onDeleteBossObservation={(observationId) => reloadAfter(() => deleteBossObservation(observationId))}
      />
      <ExtensionModal
        open={extensionOpen}
        activity={activity}
        onClose={() => setExtensionOpen(false)}
        onSave={handleExtension}
      />
      <Modal open={editOpen} title="Editar actividad" onClose={() => setEditOpen(false)}>
        <ActivityForm
          users={users}
          projects={projects}
          initialValues={{
            title: activity?.title || "",
            description: activity?.description || "",
            project: activity?.project || "",
            assigned_to: activity?.assigned_to || "",
            start_date: activity?.start_date || "",
            due_date: activity?.due_date || "",
            priority: activity?.priority || "medium",
            general_observations: activity?.general_observations || ""
          }}
          onSubmit={handleEdit}
          saving={saving}
        />
      </Modal>
    </MainLayout>
  );
}
