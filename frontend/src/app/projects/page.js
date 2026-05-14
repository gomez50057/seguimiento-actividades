"use client";

import { Ban, FolderPlus, Pencil, Save, X } from "lucide-react";
import { useEffect, useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Textarea from "../../components/ui/Textarea";
import { confirmAction } from "../../lib/confirmations";
import { canManageProjects } from "../../lib/permissions";
import { fetchMe } from "../../services/authService";
import { createProject, getProjects, updateProject } from "../../services/projectService";
import styles from "./ProjectsPage.module.css";

const emptyForm = { name: "", description: "", status: "active" };

const statusLabels = {
  active: "Activo",
  inactive: "Cancelado",
  archived: "Archivado"
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  async function loadProjects() {
    setProjects(await getProjects());
  }

  useEffect(() => {
    loadProjects();
    fetchMe().then(setCurrentUser);
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    const accepted = await confirmAction({
      title: editingId ? "Guardar proyecto" : "Crear proyecto",
      message: editingId
        ? "Se actualizaran los datos y el estatus del proyecto seleccionado."
        : "Se creara un nuevo proyecto para agrupar actividades.",
      confirmLabel: editingId ? "Guardar" : "Crear",
      tone: "success"
    });
    if (!accepted) return;
    setSaving(true);
    try {
      if (editingId) {
        await updateProject(editingId, form);
      } else {
        await createProject(form);
      }
      resetForm();
      await loadProjects();
    } finally {
      setSaving(false);
    }
  }

  function startEdit(project) {
    setEditingId(project.id);
    setForm({
      name: project.name,
      description: project.description || "",
      status: project.status
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(emptyForm);
  }

  async function cancelProject(project) {
    const accepted = await confirmAction({
      title: "Cancelar proyecto",
      message: "El proyecto no se eliminara; solo cambiara su estatus a Cancelado.",
      confirmLabel: "Cancelar proyecto",
      tone: "danger"
    });
    if (!accepted) return;
    await updateProject(project.id, { status: "inactive" });
    await loadProjects();
    if (editingId === project.id) {
      resetForm();
    }
  }

  return (
    <MainLayout>
      <div className="pageHeader">
        <div>
          <h1 className="pageTitle">Proyectos</h1>
          <p className="pageSubtitle">Lineas de trabajo para agrupar actividades institucionales.</p>
        </div>
      </div>
      <div className={styles.layout}>
        {canManageProjects(currentUser) ? (
          <form className={styles.form} onSubmit={handleSubmit}>
            <h2>{editingId ? "Editar proyecto" : "Nuevo proyecto"}</h2>
            <Input label="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Textarea label="Descripcion" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <Select label="Estado" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">Activo</option>
              <option value="inactive">Cancelado</option>
              <option value="archived">Archivado</option>
            </Select>
            <div className={styles.formActions}>
              <Button type="submit" icon={editingId ? Save : FolderPlus} disabled={saving}>
                {editingId ? "Guardar cambios" : "Crear proyecto"}
              </Button>
              {editingId ? (
                <Button type="button" variant="secondary" icon={X} onClick={resetForm}>
                  Cancelar edicion
                </Button>
              ) : null}
            </div>
          </form>
        ) : null}
        <section className={styles.list}>
          {projects.map((project) => (
            <article key={project.id} className={styles.project}>
              <div>
                <h2>{project.name}</h2>
                <p>{project.description || "Sin descripcion."}</p>
              </div>
              <div className={styles.projectMeta}>
                <span>{statusLabels[project.status] || project.status}</span>
                {canManageProjects(currentUser) ? (
                  <div className={styles.projectActions}>
                    <Button type="button" size="sm" variant="secondary" icon={Pencil} onClick={() => startEdit(project)}>
                      Editar
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="danger"
                      icon={Ban}
                      disabled={project.status === "inactive"}
                      onClick={() => cancelProject(project)}
                    >
                      Cancelar
                    </Button>
                  </div>
                ) : null}
              </div>
            </article>
          ))}
        </section>
      </div>
    </MainLayout>
  );
}
