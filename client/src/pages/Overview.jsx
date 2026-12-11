import { ArrowRight, ArrowUpRight, MoveUpRight } from "lucide-react";
import { Link } from "react-router-dom";
import { PageHeading, useWorkspace } from "../App";
import { Empty, Loading, ProjectCard } from "../components/UI";
import { dateLabel, money, today } from "../lib/api";

export default function Overview() {
  const { user, projects, clients, loading, newProject } = useWorkspace();
  if (loading) return <Loading />;
  const active = projects.filter((p) => p.status !== "Completed");
  const upcoming = active
    .flatMap((p) =>
      p.milestones
        .filter((m) => !m.completed)
        .map((m) => ({ ...m, project: p })),
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const date = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
  return (
    <>
      <PageHeading
        title={
          <>
            A good day for <em>good work.</em>
          </>
        }
        subtitle={`${date} · Welcome back, ${user.name.split(" ")[0]}.`}
      />
      <div className="studio-stats">
        <div>
          <span>Projects in motion</span>
          <strong>
            {String(active.length).padStart(2, "0")}
            <MoveUpRight size={22} />
          </strong>
        </div>
        <div>
          <span>Awaiting a second look</span>
          <strong>
            {String(
              projects.filter((p) => p.status === "In review").length,
            ).padStart(2, "0")}
            <span className="stat-caption">in review</span>
          </strong>
        </div>
        <div>
          <span>Active project value</span>
          <strong>
            {money(active.reduce((sum, p) => sum + p.budget, 0))}
            <span className="stat-caption">USD</span>
          </strong>
        </div>
        <div>
          <span>Creative connections</span>
          <strong>
            {String(clients.length).padStart(2, "0")}
            <span className="stat-caption">clients</span>
          </strong>
        </div>
      </div>
      <div className="overview-grid">
        <section className="portfolio-section">
          <div className="section-heading">
            <h2>
              On the drawing board<span>{projects.length}</span>
            </h2>
            <Link to="/projects" className="text-link">
              All projects <ArrowRight size={16} />
            </Link>
          </div>
          {projects.length ? (
            <div className="project-grid overview-projects">
              {projects.slice(0, 4).map((p) => (
                <ProjectCard project={p} key={p._id} />
              ))}
              <button className="new-project-tile" onClick={newProject}>
                <span className="tile-plus">+</span>
                <h3>The next good thing.</h3>
                <p>Give your next idea a place to begin.</p>
                <span className="text-link">
                  Create a project <ArrowUpRight size={16} />
                </span>
              </button>
            </div>
          ) : (
            <Empty
              title="Your next chapter is a blank canvas."
              action={
                <button className="button primary" onClick={newProject}>
                  Start your first project
                </button>
              }
            >
              Add a client, give your project a name, and make room for your
              best work.
            </Empty>
          )}
        </section>
        <aside className="agenda">
          <div className="section-heading">
            <h2>Coming up</h2>
            <CalendarGlyph />
          </div>
          <p className="agenda-intro">A little focus for the days ahead.</p>
          {upcoming.length ? (
            upcoming.slice(0, 5).map((m) => (
              <Link
                to={`/projects/${m.project._id}`}
                className="agenda-item"
                key={m._id}
              >
                <div
                  className={`date-block ${m.dueDate < today() ? "overdue" : ""}`}
                >
                  <span>
                    {new Date(`${m.dueDate}T12:00:00`).toLocaleDateString(
                      "en-US",
                      { month: "short" },
                    )}
                  </span>
                  <strong>{m.dueDate.slice(-2)}</strong>
                </div>
                <div>
                  <span className="agenda-client">
                    {m.project.client?.company || m.project.client?.name}
                  </span>
                  <h3>{m.title}</h3>
                  <span
                    className={
                      m.dueDate < today() ? "overdue-text" : "agenda-date"
                    }
                  >
                    {m.dueDate < today()
                      ? "Overdue"
                      : m.dueDate === today()
                        ? "Due today"
                        : dateLabel(m.dueDate)}
                  </span>
                </div>
              </Link>
            ))
          ) : (
            <p className="muted agenda-empty">
              A little breathing room. Add dated milestones to see what’s next.
            </p>
          )}
          <Link to="/schedule" className="agenda-link">
            View your schedule <ArrowRight size={16} />
          </Link>
          <div className="studio-thought">
            <span>THE STUDIO NOTE</span>
            <p>
              “Great things are done by a series of small things brought
              together.”
            </p>
            <small>VINCENT VAN GOGH</small>
          </div>
        </aside>
      </div>
    </>
  );
}
function CalendarGlyph() {
  return (
    <span className="calendar-glyph" aria-hidden="true">
      {new Date().getDate()}
    </span>
  );
}
