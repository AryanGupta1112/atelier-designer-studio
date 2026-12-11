import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Plus,
  Pencil,
  Archive,
  RotateCcw,
  Check,
  Trash2,
  Link2,
  CalendarDays,
  Wallet,
  UserRound,
} from "lucide-react";
import { useWorkspace } from "../App";
import { api, dateLabel, money, progress, today } from "../lib/api";
import {
  Button,
  ErrorNotice,
  Loading,
  Modal,
  Field,
  Status,
} from "../components/UI";
import { ProjectForm } from "../components/Forms";

export default function ProjectDetail() {
  const { id } = useParams(),
    navigate = useNavigate();
  const { clients, reload, notify } = useWorkspace();
  const [project, setProject] = useState(null),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(null),
    [busy, setBusy] = useState(false),
    [modal, setModal] = useState(null),
    [tab, setTab] = useState("Overview");
  async function load() {
    setError(null);
    try {
      const data = await api(`/projects/${id}`);
      setProject(data.project);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    setLoading(true);
    load();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps
  async function mutate(path, method, body = {}) {
    setBusy(true);
    setError(null);
    try {
      const data = await api(`/projects/${id}${path}`, {
        method,
        body: { ...body, revision: project.__v },
      });
      setProject(data.project);
      reload();
      return true;
    } catch (err) {
      setError(err);
      return false;
    } finally {
      setBusy(false);
    }
  }
  if (loading) return <Loading />;
  if (!project)
    return (
      <>
        <Link className="back-link" to="/projects">
          <ArrowLeft size={16} />
          Projects
        </Link>
        <ErrorNotice error={error} retry={load} />
      </>
    );
  const pct = progress(project);
  const remaining = project.milestones.filter((m) => !m.completed).length;
  async function addItem(e) {
    e.preventDefault();
    const body = Object.fromEntries(new FormData(e.currentTarget));
    if (
      await mutate(
        modal === "milestone" ? "/milestones" : "/deliverables",
        "POST",
        body,
      )
    ) {
      setModal(null);
      notify(
        modal === "milestone" ? "Milestone added." : "Delivery link saved.",
      );
    }
  }
  return (
    <>
      <Link
        className="back-link"
        to={project.archived ? "/archive" : "/projects"}
      >
        <ArrowLeft size={15} />
        {project.archived ? "Back to archive" : "All projects"}
      </Link>
      <div className="detail-heading">
        <div>
          <div className="detail-client">
            {project.client?.company || project.client?.name} <span>/</span>{" "}
            {project.category}
          </div>
          <h1>{project.name}</h1>
        </div>
        <Button variant="secondary" onClick={() => setModal("edit")}>
          <Pencil size={15} />
          Edit project
        </Button>
      </div>
      {project.archived && (
        <div className="archive-banner">
          This project is archived.
          <Button
            variant="text"
            busy={busy}
            onClick={async () => {
              if (await mutate("", "PATCH", { archived: false }))
                notify("Project restored to your studio.");
            }}
          >
            <RotateCcw size={15} />
            Restore project
          </Button>
        </div>
      )}
      <ErrorNotice error={error} retry={load} />
      <div className="detail-cover">
        <img src={`/images/${project.cover}.jpg`} alt="" />
        <div className="detail-cover-label">
          <span>{project.category}</span>
          <Status value={project.status} />
        </div>
      </div>
      <div className="detail-facts">
        <div>
          <UserRound size={17} />
          <span>
            Client<strong>{project.client?.name}</strong>
          </span>
        </div>
        <div>
          <CalendarDays size={17} />
          <span>
            Target delivery
            <strong>
              {dateLabel(project.dueDate)}, {project.dueDate.slice(0, 4)}
            </strong>
          </span>
        </div>
        <div>
          <Wallet size={17} />
          <span>
            Project budget
            <strong>
              {money(project.budget)} <small>USD</small>
            </strong>
          </span>
        </div>
        <div>
          <span>
            Project status
            <select
              aria-label="Project status"
              value={project.status}
              disabled={busy}
              onChange={async (e) => {
                if (await mutate("", "PATCH", { status: e.target.value }))
                  notify("Project status updated.");
              }}
            >
              {["Planning", "In progress", "In review", "Completed"].map(
                (s) => (
                  <option key={s}>{s}</option>
                ),
              )}
            </select>
          </span>
        </div>
      </div>
      <div className="detail-tabs" role="tablist" aria-label="Project sections">
        {["Overview", "Deliverables"].map((t) => (
          <button
            key={t}
            role="tab"
            aria-selected={tab === t}
            aria-controls="project-panel"
            id={`tab-${t}`}
            onClick={() => setTab(t)}
          >
            {t}
            {t === "Deliverables" && <span>{project.deliverables.length}</span>}
          </button>
        ))}
      </div>
      <div role="tabpanel" id="project-panel" aria-labelledby={`tab-${tab}`}>
        {tab === "Overview" ? (
          <div className="detail-grid">
            <section className="brief">
              <h2>The brief</h2>
              <p>
                {project.brief ||
                  "Every project starts with an idea. Edit this project to add the story, goals, and creative direction."}
              </p>
              <div className="client-contact">
                <span className="contact-label">YOUR POINT OF CONTACT</span>
                <h3>{project.client?.name}</h3>
                {project.client?.email && (
                  <a
                    className="text-link"
                    href={`mailto:${project.client.email}`}
                  >
                    {project.client.email}
                    <ArrowUpRight size={15} />
                  </a>
                )}
              </div>
              <button
                className="text-button archive-action"
                disabled={busy}
                onClick={() => setModal("archive")}
              >
                <Archive size={16} />
                {project.archived
                  ? "Restore this project"
                  : "Archive this project"}
              </button>
            </section>
            <section className="milestones">
              <div className="section-heading">
                <h2>
                  The next steps<span>{project.milestones.length}</span>
                </h2>
                <button
                  className="icon-button"
                  aria-label="Add milestone"
                  onClick={() => setModal("milestone")}
                >
                  <Plus size={20} />
                </button>
              </div>
              <div className="milestone-progress">
                <span>{pct}% of milestones complete</span>
                <span>{remaining} to go</span>
              </div>
              <div className="progress-track">
                <span style={{ width: `${pct}%` }} />
              </div>
              {!project.milestones.length && (
                <p className="muted milestone-empty">
                  Break the big idea into small, achievable steps.
                </p>
              )}
              {project.milestones.map((m) => (
                <div
                  className={`milestone-row ${m.completed ? "done" : ""}`}
                  key={m._id}
                >
                  <button
                    className="milestone-check"
                    aria-label={`${m.completed ? "Reopen" : "Complete"} ${m.title}`}
                    aria-pressed={m.completed}
                    disabled={busy}
                    onClick={async () => {
                      if (
                        await mutate(`/milestones/${m._id}`, "PATCH", {
                          completed: !m.completed,
                        })
                      )
                        notify(
                          m.completed
                            ? "Milestone reopened."
                            : "One step closer. Milestone complete.",
                        );
                    }}
                  >
                    {m.completed && <Check size={15} />}
                  </button>
                  <div>
                    <h3>{m.title}</h3>
                    <span
                      className={
                        !m.completed && m.dueDate < today()
                          ? "overdue-text"
                          : ""
                      }
                    >
                      {dateLabel(m.dueDate)}
                      {!m.completed && m.dueDate < today() ? " · Overdue" : ""}
                    </span>
                  </div>
                  <button
                    className="icon-button delete-icon"
                    aria-label={`Remove ${m.title}`}
                    disabled={busy}
                    onClick={() =>
                      setModal({ type: "delete", kind: "milestones", item: m })
                    }
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              <button
                className="add-step"
                onClick={() => setModal("milestone")}
              >
                <Plus size={16} />
                Add a milestone
              </button>
            </section>
          </div>
        ) : (
          <section className="deliverables">
            <div className="section-heading">
              <div>
                <h2>Ready to share.</h2>
                <p className="muted">
                  Keep final artwork, prototypes, and handover documents within
                  reach.
                </p>
              </div>
              <Button onClick={() => setModal("deliverable")}>
                <Plus size={16} />
                Add delivery link
              </Button>
            </div>
            {!project.deliverables.length ? (
              <div className="empty-state">
                <Link2 size={28} strokeWidth={1} />
                <h2>A home for the finished work.</h2>
                <p>
                  Add links to your files in Drive, Figma, or another service.
                  <br />
                  Files stay with their original provider.
                </p>
              </div>
            ) : (
              project.deliverables.map((d) => (
                <div className="deliverable-row" key={d._id}>
                  <Link2 size={20} />
                  <a href={d.url} target="_blank" rel="noopener noreferrer">
                    <h3>{d.title}</h3>
                    <span>{new URL(d.url).hostname}</span>
                  </a>
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${d.title}`}
                    className="icon-button"
                  >
                    <ArrowUpRight size={18} />
                  </a>
                  <button
                    className="icon-button"
                    aria-label={`Remove ${d.title}`}
                    onClick={() =>
                      setModal({
                        type: "delete",
                        kind: "deliverables",
                        item: d,
                      })
                    }
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </section>
        )}
      </div>
      {modal === "edit" && (
        <ProjectForm
          project={project}
          clients={clients}
          onClose={() => setModal(null)}
          onSaved={(p) => {
            setProject(p);
            setModal(null);
            reload();
            notify("Project details saved.");
          }}
        />
      )}
      {(modal === "milestone" || modal === "deliverable") && (
        <Modal
          title={
            modal === "milestone"
              ? "One thoughtful next step."
              : "Give the finished work a home."
          }
          onClose={() => !busy && setModal(null)}
        >
          <form onSubmit={addItem}>
            <ErrorNotice error={error} />
            <Field
              label={
                modal === "milestone" ? "Milestone name" : "Delivery title"
              }
            >
              <input
                name="title"
                minLength={2}
                maxLength={150}
                required
                autoFocus
                placeholder={
                  modal === "milestone"
                    ? "e.g. Present creative direction"
                    : "e.g. Final brand guidelines"
                }
              />
            </Field>
            {modal === "milestone" ? (
              <Field label="Due date">
                <input
                  name="dueDate"
                  type="date"
                  required
                  defaultValue={project.dueDate}
                />
              </Field>
            ) : (
              <Field
                label="Link"
                hint="Use an http or https URL. Check sharing permissions with your file provider."
              >
                <input
                  name="url"
                  type="url"
                  maxLength={2000}
                  required
                  placeholder="https://…"
                />
              </Field>
            )}
            <div className="form-actions">
              <Button
                type="button"
                variant="secondary"
                disabled={busy}
                onClick={() => setModal(null)}
              >
                Cancel
              </Button>
              <Button busy={busy}>
                {modal === "milestone" ? "Add milestone" : "Save link"}
              </Button>
            </div>
          </form>
        </Modal>
      )}
      {modal === "archive" && (
        <Modal
          title={
            project.archived
              ? "Bring this project back?"
              : "Close this chapter?"
          }
          onClose={() => !busy && setModal(null)}
        >
          <p className="form-intro">
            {project.archived
              ? "This project will return to your active workspace."
              : "The project and all its details will be kept in your archive. You can restore it anytime."}
          </p>
          <ErrorNotice error={error} />
          <div className="form-actions">
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => setModal(null)}
            >
              Cancel
            </Button>
            <Button
              busy={busy}
              onClick={async () => {
                if (
                  await mutate("", "PATCH", { archived: !project.archived })
                ) {
                  setModal(null);
                  notify(
                    project.archived
                      ? "Project restored."
                      : "Project safely archived.",
                  );
                  navigate(project.archived ? "/projects" : "/archive");
                }
              }}
            >
              {project.archived ? "Restore project" : "Archive project"}
            </Button>
          </div>
        </Modal>
      )}
      {modal?.type === "delete" && (
        <Modal
          title={`Remove ${modal.kind === "milestones" ? "milestone" : "delivery link"}?`}
          onClose={() => !busy && setModal(null)}
        >
          <p className="form-intro">
            “{modal.item.title}” will be removed from this project. This cannot
            be undone.
            {modal.kind === "deliverables" &&
              " The original file will not be deleted."}
          </p>
          <ErrorNotice error={error} />
          <div className="form-actions">
            <Button
              variant="secondary"
              disabled={busy}
              onClick={() => setModal(null)}
            >
              Keep it
            </Button>
            <Button
              variant="danger"
              busy={busy}
              onClick={async () => {
                if (
                  await mutate(`/${modal.kind}/${modal.item._id}`, "DELETE")
                ) {
                  setModal(null);
                  notify("Item removed.");
                }
              }}
            >
              Remove
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
