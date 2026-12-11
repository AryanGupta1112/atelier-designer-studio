import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, CheckCircle2, Circle } from "lucide-react";
import { useWorkspace, PageHeading } from "../App";
import { dateLabel, today } from "../lib/api";
import { Loading, Empty } from "../components/UI";

export default function Schedule() {
  const { projects, loading } = useWorkspace();
  const [showCompleted, setShowCompleted] = useState(false);
  const milestones = projects
    .flatMap((p) => p.milestones.map((m) => ({ ...m, project: p })))
    .filter((m) => showCompleted || !m.completed)
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const groups = Object.groupBy(milestones, (m) =>
    m.completed
      ? "Completed"
      : m.dueDate < today()
        ? "Needs your attention"
        : m.dueDate === today()
          ? "Today"
          : "On the horizon",
  );
  return (
    <>
      <PageHeading
        title={
          <>
            One step closer <em>to something good.</em>
          </>
        }
        subtitle="A clear view of the commitments that move your work forward."
        action={false}
      />
      <label className="checkbox-label">
        <input
          type="checkbox"
          checked={showCompleted}
          onChange={(e) => setShowCompleted(e.target.checked)}
        />
        Include completed milestones
      </label>
      {loading ? (
        <Loading />
      ) : !milestones.length ? (
        <Empty title="A little breathing room.">
          Add milestones inside a project to bring your next steps into focus.
        </Empty>
      ) : (
        ["Needs your attention", "Today", "On the horizon", "Completed"]
          .filter((g) => groups[g]?.length)
          .map((group) => (
            <section className="schedule-group" key={group}>
              <div className="section-heading">
                <h2>
                  {group}
                  <span>{groups[group].length}</span>
                </h2>
              </div>
              {groups[group].map((m) => (
                <Link
                  className="schedule-row"
                  to={`/projects/${m.project._id}`}
                  key={m._id}
                >
                  <span className="schedule-date">
                    {dateLabel(m.dueDate)}
                    <small>{m.dueDate.slice(0, 4)}</small>
                  </span>
                  {m.completed ? (
                    <CheckCircle2 className="completed-icon" size={20} />
                  ) : (
                    <Circle size={20} strokeWidth={1} />
                  )}
                  <div>
                    <h3>{m.title}</h3>
                    <p>
                      {m.project.name} ·{" "}
                      {m.project.client?.company || m.project.client?.name}
                    </p>
                  </div>
                  <ArrowUpRight size={18} />
                </Link>
              ))}
            </section>
          ))
      )}
    </>
  );
}
