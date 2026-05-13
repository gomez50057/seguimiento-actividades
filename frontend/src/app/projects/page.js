"use client";

import { FolderPlus } from "lucide-react";
import { useEffect, useState } from "react";
import MainLayout from "../../components/layout/MainLayout";
import Button from "../../components/ui/Button";
import Input from "../../components/ui/Input";
import Select from "../../components/ui/Select";
import Textarea from "../../components/ui/Textarea";
import { canManageProjects } from "../../lib/permissions";
import { fetchMe } from "../../services/authService";
import { createProject, getProjects } from "../../services/projectService";
import styles from "./ProjectsPage.module.css";

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", status: "active" });

  async function loadProjects() {
    setProjects(await getProjects());
  }

  useEffect(() => {
    loadProjects();
    fetchMe().then(setCurrentUser);
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    await createProject(form);
    setForm({ name: "", description: "", status: "active" });
    await loadProjects();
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
            <h2>Nuevo proyecto</h2>
            <Input label="Nombre" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Textarea label="Descripcion" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            <Select label="Estado" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">Activo</option>
              <option value="inactive">Inactivo</option>
              <option value="archived">Archivado</option>
            </Select>
            <Button type="submit" icon={FolderPlus}>Crear proyecto</Button>
          </form>
        ) : null}
        <section className={styles.list}>
          {projects.map((project) => (
            <article key={project.id} className={styles.project}>
              <div>
                <h2>{project.name}</h2>
                <p>{project.description || "Sin descripcion."}</p>
              </div>
              <span>{project.status}</span>
            </article>
          ))}
        </section>
      </div>
    </MainLayout>
  );
}
