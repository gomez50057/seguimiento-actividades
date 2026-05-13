"use client";

import { Save } from "lucide-react";
import { useState } from "react";
import { PRIORITIES } from "../../lib/constants";
import Button from "../ui/Button";
import Input from "../ui/Input";
import Select from "../ui/Select";
import Textarea from "../ui/Textarea";
import styles from "./ActivityForm.module.css";

const initialState = {
  title: "",
  description: "",
  project: "",
  assigned_to: "",
  start_date: "",
  due_date: "",
  priority: "medium",
  general_observations: ""
};

export default function ActivityForm({ users = [], projects = [], initialValues, onSubmit, saving }) {
  const [form, setForm] = useState({ ...initialState, ...initialValues });

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const payload = {
      ...form,
      assigned_to: Number(form.assigned_to),
      project: form.project ? Number(form.project) : null,
      start_date: form.start_date || null,
      due_date: form.due_date || null
    };
    onSubmit(payload);
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <Input
        label="Titulo de actividad"
        value={form.title}
        onChange={(event) => update("title", event.target.value)}
        required
      />
      <Textarea
        label="Descripcion"
        value={form.description}
        onChange={(event) => update("description", event.target.value)}
      />
      <div className={styles.grid}>
        <Select
          label="Proyecto"
          value={form.project || ""}
          onChange={(event) => update("project", event.target.value)}
        >
          <option value="">Sin proyecto</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </Select>
        <Select
          label="Responsable"
          value={form.assigned_to || ""}
          onChange={(event) => update("assigned_to", event.target.value)}
          required
        >
          <option value="">Selecciona responsable</option>
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.full_name || user.username} · {user.role}
            </option>
          ))}
        </Select>
      </div>
      <div className={styles.grid}>
        <Input
          label="Fecha de inicio"
          type="date"
          value={form.start_date || ""}
          onChange={(event) => update("start_date", event.target.value)}
        />
        <Input
          label="Fecha propuesta de entrega"
          type="date"
          value={form.due_date || ""}
          onChange={(event) => update("due_date", event.target.value)}
        />
        <Select
          label="Prioridad"
          value={form.priority}
          onChange={(event) => update("priority", event.target.value)}
        >
          {Object.entries(PRIORITIES).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <Textarea
        label="Observaciones generales"
        value={form.general_observations}
        onChange={(event) => update("general_observations", event.target.value)}
      />
      <div className={styles.actions}>
        <Button type="submit" icon={Save} disabled={saving}>
          {saving ? "Guardando..." : "Guardar actividad"}
        </Button>
      </div>
    </form>
  );
}
