import { useState } from "react";
import { Plus, Search, ArrowUpRight, Mail } from "lucide-react";
import { useWorkspace, PageHeading } from "../App";
import { initials, money } from "../lib/api";
import { Button, Empty, Loading } from "../components/UI";
import { ClientForm } from "../components/Forms";

export default function Clients() {
  const { clients, projects, loading, newClient, reload, notify } =
    useWorkspace();
  const [search, setSearch] = useState(""),
    [editing, setEditing] = useState(null);
  const filtered = clients.filter((c) =>
    `${c.name} ${c.company} ${c.email}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <>
      <PageHeading
        title={
          <>
            Good work starts <em>with people.</em>
          </>
        }
        subtitle="Your clients, collaborators, and creative connections."
      >
        <Button onClick={newClient}>
          <Plus size={17} />
          Add client
        </Button>
      </PageHeading>
      <div className="section-heading clients-heading">
        <h2>
          Your connections <span>{clients.length}</span>
        </h2>
        <label className="search">
          <Search size={17} />
          <input
            aria-label="Search clients"
            placeholder="Find a person or studio…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>
      </div>
      {loading ? (
        <Loading />
      ) : !filtered.length ? (
        <Empty
          title={
            clients.length
              ? "No connections found."
              : "Start with a conversation."
          }
          action={
            !clients.length && (
              <Button onClick={newClient}>Add your first client</Button>
            )
          }
        >
          {clients.length
            ? "Try a different name, company, or email."
            : "Keep contact details and project context in one thoughtful place."}
        </Empty>
      ) : (
        <div className="client-grid">
          {filtered.map((c, i) => {
            const work = projects.filter((p) => p.client?._id === c._id);
            return (
              <article className="client-card" key={c._id}>
                <div className="client-top">
                  <span className={`client-avatar tone-${i % 3}`}>
                    {initials(c.company || c.name)}
                  </span>
                  <button
                    className="icon-button"
                    aria-label={`Edit ${c.name}`}
                    onClick={() => setEditing(c)}
                  >
                    <ArrowUpRight size={20} />
                  </button>
                </div>
                <h2>{c.company || c.name}</h2>
                <p>{c.name}</p>
                {c.email && (
                  <a className="client-email" href={`mailto:${c.email}`}>
                    <Mail size={14} />
                    {c.email}
                  </a>
                )}
                <p className="client-notes">
                  {c.notes ||
                    "Every connection has a story. Add a note to remember yours."}
                </p>
                <div className="client-stats">
                  <span>
                    <strong>{work.length}</strong> projects
                  </span>
                  <span>
                    {money(work.reduce((sum, p) => sum + p.budget, 0))}{" "}
                    <small>in project value</small>
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
      {editing && (
        <ClientForm
          client={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            reload();
            notify("Client details updated.");
          }}
        />
      )}
    </>
  );
}
