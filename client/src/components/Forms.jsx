import { useState } from "react";
import { Button, ErrorNotice, Field, Modal } from "./UI";
import { api, today } from "../lib/api";

export function ClientForm({ client, onClose, onSaved }) {
  const [error, setError] = useState(null),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const result = await api(client ? `/clients/${client._id}` : "/clients", {
        method: client ? "PATCH" : "POST",
        body,
      });
      onSaved(result.client);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={client ? "Edit client" : "A new connection"}
      onClose={() => !busy && onClose()}
    >
      <p className="form-intro">Keep the people behind your projects close.</p>
      <form onSubmit={submit}>
        <ErrorNotice error={error} />
        <Field label="Full name">
          <input
            name="name"
            defaultValue={client?.name}
            minLength={2}
            maxLength={100}
            required
            autoFocus
            placeholder="e.g. Sofia Laurent"
          />
        </Field>
        <Field label="Company or studio">
          <input
            name="company"
            defaultValue={client?.company}
            maxLength={100}
            placeholder="e.g. Maison Laurent"
          />
        </Field>
        <Field label="Email address">
          <input
            name="email"
            type="email"
            defaultValue={client?.email}
            maxLength={254}
            placeholder="hello@example.com"
          />
        </Field>
        <Field label="Notes">
          <textarea
            name="notes"
            defaultValue={client?.notes}
            maxLength={2000}
            rows={3}
            placeholder="A little context for your next conversation…"
          />
        </Field>
        <div className="form-actions">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={busy}
          >
            Cancel
          </Button>
          <Button busy={busy}>{client ? "Save changes" : "Add client"}</Button>
        </div>
      </form>
    </Modal>
  );
}
export function ProjectForm({
  project,
  clients,
  onClose,
  onSaved,
  onAddClient,
}) {
  const [error, setError] = useState(null),
    [busy, setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body = Object.fromEntries(new FormData(e.currentTarget));
    body.budget = Number(body.budget);
    if (project) body.revision = project.__v;
    try {
      const result = await api(
        project ? `/projects/${project._id}` : "/projects",
        { method: project ? "PATCH" : "POST", body },
      );
      onSaved(result.project);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Modal
      title={project ? "Edit project" : "Make room for something good."}
      onClose={() => !busy && onClose()}
      wide
    >
      <p className="form-intro">
        Every considered project starts with a clear brief.
      </p>
      {!clients.length ? (
        <div className="empty-state">
          <p>Add your first client before starting a project.</p>
          <Button onClick={onAddClient}>Add a client</Button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <ErrorNotice error={error} />
          <Field label="Project name">
            <input
              name="name"
              defaultValue={project?.name}
              minLength={2}
              maxLength={120}
              required
              autoFocus
              placeholder="Give your next project a name"
            />
          </Field>
          <div className="form-grid">
            <Field label="Client">
              <select
                name="client"
                defaultValue={project?.client?._id || clients[0]._id}
              >
                {clients.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.company || c.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Discipline">
              <select
                name="category"
                defaultValue={project?.category || "Brand identity"}
              >
                {[
                  "Brand identity",
                  "Interior design",
                  "Digital experience",
                  "Art direction",
                ].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Budget (USD)">
              <input
                name="budget"
                type="number"
                min="0"
                max="100000000"
                step="0.01"
                required
                defaultValue={project?.budget ?? 0}
              />
            </Field>
            <Field label="Target delivery">
              <input
                name="dueDate"
                type="date"
                required
                defaultValue={project?.dueDate || today()}
              />
            </Field>
            <Field label="Status">
              <select
                name="status"
                defaultValue={project?.status || "Planning"}
              >
                {["Planning", "In progress", "In review", "Completed"].map(
                  (s) => (
                    <option key={s}>{s}</option>
                  ),
                )}
              </select>
            </Field>
            <Field label="Cover image">
              <select name="cover" defaultValue={project?.cover || "interior"}>
                <option value="interior">The living space</option>
                <option value="architecture">The quiet retreat</option>
                <option value="studio">The studio shelf</option>
              </select>
            </Field>
          </div>
          <Field label="The brief">
            <textarea
              name="brief"
              rows={4}
              maxLength={5000}
              defaultValue={project?.brief}
              placeholder="What are we creating, and what should it make possible?"
            />
          </Field>
          <div className="form-actions">
            <Button
              type="button"
              variant="secondary"
              disabled={busy}
              onClick={onClose}
            >
              Cancel
            </Button>
            <Button busy={busy}>
              {project ? "Save changes" : "Create project"}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
