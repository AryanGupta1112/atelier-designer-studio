import { useEffect, useRef, useId, cloneElement } from "react";
import { X, ArrowUpRight, LoaderCircle, Plus, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { dateLabel, progress } from "../lib/api";

export function Button({
  children,
  variant = "primary",
  busy,
  className = "",
  ...props
}) {
  return (
    <button
      {...props}
      disabled={props.disabled || busy}
      className={`button ${variant} ${className}`}
    >
      {busy ? <LoaderCircle size={16} className="spin" /> : null}
      {children}
    </button>
  );
}
export function ErrorNotice({ error, retry }) {
  if (!error) return null;
  return (
    <div className="error-notice" role="alert">
      <AlertCircle size={18} />
      <div>
        {typeof error === "string" ? error : error.message}
        {error.details?.length > 0 && (
          <ul>
            {error.details.map((d, i) => (
              <li key={i}>
                {d.field}: {d.message}
              </li>
            ))}
          </ul>
        )}
        {retry && (
          <button className="text-button" onClick={retry}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
export function Loading() {
  return (
    <div className="loading" role="status">
      <LoaderCircle className="spin" /> Preparing your workspace…
    </div>
  );
}
export function Empty({ title, children, action }) {
  return (
    <div className="empty-state">
      <div className="empty-mark">
        <Plus size={24} strokeWidth={1} />
      </div>
      <h2>{title}</h2>
      <p>{children}</p>
      {action}
    </div>
  );
}
export function Status({ value }) {
  return (
    <span
      className={`status status-${value.toLowerCase().replaceAll(" ", "-")}`}
    >
      <span />
      {value}
    </span>
  );
}
export function Field({ label, children, hint }) {
  const id = useId();
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {cloneElement(children, {
        id,
        ...(hint && { "aria-describedby": `${id}-hint` }),
      })}
      {hint && <small id={`${id}-hint`}>{hint}</small>}
    </div>
  );
}
export function Modal({ title, children, onClose, wide = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    requestAnimationFrame(() => {
      const firstField = dialog.querySelector(
        'input:not([type="checkbox"]), select, textarea, button',
      );
      if (firstField instanceof HTMLElement) {
        firstField.focus({ preventScroll: true });
      }
    });
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      className={`modal ${wide ? "wide" : ""}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) {
          const r = ref.current.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
      aria-labelledby="dialog-title"
    >
      <div className="modal-heading">
        <h2 id="dialog-title">{title}</h2>
        <button
          className="icon-button"
          aria-label="Close dialog"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function ProjectCard({ project }) {
  const pct = progress(project);
  return (
    <Link to={`/projects/${project._id}`} className="project-card">
      <div className="project-image">
        <img src={`/images/${project.cover}.jpg`} alt="" loading="lazy" />
        <span className="project-open">
          <ArrowUpRight size={20} />
        </span>
        <span className="image-category">{project.category}</span>
      </div>
      <div className="project-card-body">
        <div className="project-meta">
          <span>{project.client?.company || project.client?.name}</span>
          <Status value={project.status} />
        </div>
        <h3>{project.name}</h3>
        <div className="project-bottom">
          <span>
            {project.milestones.filter((m) => m.completed).length} /{" "}
            {project.milestones.length} milestones
          </span>
          <span>Due {dateLabel(project.dueDate)}</span>
        </div>
        <div
          className="progress-track"
          aria-label={`${pct}% of milestones complete`}
        >
          <span style={{ width: `${pct}%` }} />
        </div>
      </div>
    </Link>
  );
}
