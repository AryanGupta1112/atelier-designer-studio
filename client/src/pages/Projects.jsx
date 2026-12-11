import { useEffect, useState } from "react";
import { Search, LayoutGrid, List } from "lucide-react";
import { Link } from "react-router-dom";
import { useWorkspace, PageHeading } from "../App";
import { api, dateLabel, money } from "../lib/api";
import {
  Empty,
  Loading,
  ProjectCard,
  ErrorNotice,
  Status,
} from "../components/UI";

export default function Projects({ archived = false }) {
  const { projects, loading, newProject } = useWorkspace();
  const [archive, setArchive] = useState([]),
    [archiveLoading, setArchiveLoading] = useState(archived),
    [error, setError] = useState(null);
  const [search, setSearch] = useState(""),
    [status, setStatus] = useState("All projects"),
    [view, setView] = useState("grid");
  useEffect(() => {
    if (archived) {
      setArchiveLoading(true);
      api("/projects?archived=true")
        .then((d) => {
          setArchive(d.projects);
          setError(null);
        })
        .catch(setError)
        .finally(() => setArchiveLoading(false));
    }
  }, [archived]);
  const source = archived ? archive : projects;
  const filtered = source.filter(
    (p) =>
      (status === "All projects" || p.status === status) &&
      `${p.name} ${p.client?.name} ${p.client?.company} ${p.category}`
        .toLowerCase()
        .includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        title={
          archived ? (
            "Good work, kept safe."
          ) : (
            <>
              The work <em>in progress.</em>
            </>
          )
        }
        subtitle={
          archived
            ? "Past chapters, ready whenever you need them. Open a project to restore it."
            : "From the first spark to the final detail. Everything has its place."
        }
        action={!archived}
      />
      <ErrorNotice error={error} />
      <div className="project-toolbar">
        <div
          className="filter-tabs"
          role="group"
          aria-label="Filter by project status"
        >
          {[
            "All projects",
            "Planning",
            "In progress",
            "In review",
            "Completed",
          ].map((s) => (
            <button
              key={s}
              className={status === s ? "active" : ""}
              aria-pressed={status === s}
              onClick={() => setStatus(s)}
            >
              {s}
              {s === "All projects" && <span>{source.length}</span>}
            </button>
          ))}
        </div>
        <div className="search-view">
          <label className="search">
            <Search size={17} />
            <input
              aria-label="Search projects"
              placeholder="Find a project…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
          <div className="view-toggle">
            <button
              aria-label="Grid view"
              aria-pressed={view === "grid"}
              onClick={() => setView("grid")}
            >
              <LayoutGrid size={18} />
            </button>
            <button
              aria-label="List view"
              aria-pressed={view === "list"}
              onClick={() => setView("list")}
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>
      {loading || archiveLoading ? (
        <Loading />
      ) : !filtered.length ? (
        <Empty
          title={
            source.length
              ? "No projects found."
              : archived
                ? "Nothing archived. Nothing lost."
                : "A place for your next big idea."
          }
          action={
            !archived &&
            !source.length && (
              <button className="button primary" onClick={newProject}>
                Create a project
              </button>
            )
          }
        >
          {source.length
            ? "Try another name or change the status filter."
            : archived
              ? "Archived projects will be kept here, with all their details intact."
              : "Start with a client and a brief. Build the rest as you go."}
        </Empty>
      ) : view === "grid" ? (
        <div className="project-grid all-projects">
          {filtered.map((p) => (
            <ProjectCard project={p} key={p._id} />
          ))}
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Project</th>
                <th>Client</th>
                <th>Status</th>
                <th>Due date</th>
                <th>Budget</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => (
                <tr key={p._id}>
                  <td>
                    <Link to={`/projects/${p._id}`}>{p.name}</Link>
                    <small>{p.category}</small>
                  </td>
                  <td>{p.client?.company || p.client?.name}</td>
                  <td>
                    <Status value={p.status} />
                  </td>
                  <td>{dateLabel(p.dueDate)}</td>
                  <td>{money(p.budget)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
