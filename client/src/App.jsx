import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import {
  Routes,
  Route,
  NavLink,
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";
import {
  LayoutDashboard,
  FolderOpen,
  Users,
  CalendarDays,
  Archive,
  LogOut,
  ArrowUpRight,
  Plus,
  Menu,
  X,
  Check,
} from "lucide-react";
import { api, initials } from "./lib/api";
import { Button, ErrorNotice, Loading } from "./components/UI";
import { ClientForm, ProjectForm } from "./components/Forms";
import Auth from "./pages/Auth";
import Overview from "./pages/Overview";
import Projects from "./pages/Projects";
import Clients from "./pages/Clients";
import Schedule from "./pages/Schedule";
import ProjectDetail from "./pages/ProjectDetail";

const Workspace = createContext(null);
export const useWorkspace = () => useContext(Workspace);

export default function App() {
  const [user, setUser] = useState(null),
    [booting, setBooting] = useState(true),
    [bootError, setBootError] = useState(null);
  async function boot() {
    setBooting(true);
    setBootError(null);
    try {
      const data = await api("/auth/me");
      setUser(data.user);
    } catch (error) {
      if (error.status !== 401) setBootError(error);
    } finally {
      setBooting(false);
    }
  }
  useEffect(() => {
    boot();
  }, []);
  if (booting) return <Loading />;
  if (bootError)
    return (
      <div className="boot-error">
        <h1>Let’s reconnect.</h1>
        <ErrorNotice error={bootError} retry={boot} />
      </div>
    );
  return user ? (
    <Studio user={user} onLogout={() => setUser(null)} />
  ) : (
    <Auth key={user?.id || "guest"} onLogin={setUser} />
  );
}

function Studio({ user, onLogout }) {
  const [projects, setProjects] = useState([]),
    [clients, setClients] = useState([]),
    [loading, setLoading] = useState(true),
    [error, setError] = useState(null);
  const [modal, setModal] = useState(null),
    [toast, setToast] = useState(""),
    [navOpen, setNavOpen] = useState(false);
  const navigate = useNavigate(),
    location = useLocation();
  const reload = useCallback(async () => {
    setError(null);
    try {
      const [p, c] = await Promise.all([api("/projects"), api("/clients")]);
      setProjects(p.projects);
      setClients(c.clients);
    } catch (err) {
      if (err.status === 401) onLogout();
      else setError(err);
    } finally {
      setLoading(false);
    }
  }, [onLogout]);
  // Initial workspace load; mutations explicitly reload without masking current content.
  useEffect(() => {
    reload();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(""), 4500);
    return () => clearTimeout(id);
  }, [toast]);
  useEffect(() => {
    setNavOpen(false);
    document.querySelector("#main-content")?.focus();
  }, [location.pathname]);
  async function logout() {
    try {
      await api("/auth/logout", { method: "POST", body: {} });
      navigate("/");
      onLogout();
    } catch (err) {
      if (err.status === 401) onLogout();
      else setError(err);
    }
  }
  const links = [
    { to: "/", icon: LayoutDashboard, name: "Overview", end: true },
    {
      to: "/projects",
      icon: FolderOpen,
      name: "Projects",
      count: projects.length,
    },
    { to: "/clients", icon: Users, name: "Clients" },
    { to: "/schedule", icon: CalendarDays, name: "Schedule" },
  ];
  return (
    <Workspace.Provider
      value={{
        user,
        projects,
        clients,
        loading,
        reload,
        notify: setToast,
        newProject: () => setModal("project"),
        newClient: () => setModal("client"),
      }}
    >
      <div className="studio-shell">
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <div className="mobile-bar">
          <Link to="/" className="wordmark">
            atelier<span>®</span>
          </Link>
          <button
            className="icon-button"
            aria-label={navOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={navOpen}
            onClick={() => setNavOpen(!navOpen)}
          >
            {navOpen ? <X /> : <Menu />}
          </button>
        </div>
        {navOpen && (
          <button
            className="nav-scrim"
            aria-label="Close navigation"
            onClick={() => setNavOpen(false)}
          />
        )}
        <aside className={`sidebar ${navOpen ? "open" : ""}`}>
          <Link to="/" className="wordmark">
            atelier<span>®</span>
          </Link>
          <div className="studio-name">
            <span className="studio-monogram">a.</span>
            <div>
              <strong>The independent studio</strong>
              <span>Your creative workspace</span>
            </div>
          </div>
          <nav aria-label="Main navigation">
            {links.map(({ to, icon: Icon, name, count, end }) => (
              <NavLink key={to} to={to} end={end}>
                <Icon size={18} strokeWidth={1.6} />
                <span>{name}</span>
                {count !== undefined && <small>{count}</small>}
              </NavLink>
            ))}
          </nav>
          <div className="sidebar-bottom">
            <div className="sidebar-note">
              <span className="small-flower">✳</span>
              <p>
                A little structure.
                <br />
                <em>A lot of possibility.</em>
              </p>
            </div>
            <NavLink to="/archive" className="archive-nav">
              <Archive size={17} />
              Archived projects
            </NavLink>
            <div className="user-row">
              <span className="avatar">{initials(user.name)}</span>
              <div>
                <strong>{user.name}</strong>
                <span>
                  {user.demo ? "Demo workspace" : "Independent creative"}
                </span>
              </div>
              <button
                aria-label="Sign out"
                title="Sign out"
                className="icon-button"
                onClick={logout}
              >
                <LogOut size={17} />
              </button>
            </div>
          </div>
        </aside>
        <div className="workspace">
          <header className="topbar">
            <div className="breadcrumb">
              Your studio <span>/</span>{" "}
              {location.pathname === "/"
                ? "Overview"
                : location.pathname.startsWith("/projects/")
                  ? "Project workspace"
                  : location.pathname.split("/")[1]}
            </div>
            <div className="topbar-right">
              <span className="workspace-state">
                <i />
                All in one place
              </span>
              <span className="avatar small">{initials(user.name)}</span>
            </div>
          </header>
          <main id="main-content" tabIndex={-1}>
            <ErrorNotice error={error} retry={reload} />
            {user.demo && (
              <div className="demo-banner">
                You’re exploring a private demo. All clients and projects are
                fictional.<span>Make it your own.</span>
              </div>
            )}
            <Routes>
              <Route path="/" element={<Overview />} />
              <Route path="/projects" element={<Projects />} />
              <Route path="/projects/:id" element={<ProjectDetail />} />
              <Route path="/clients" element={<Clients />} />
              <Route path="/schedule" element={<Schedule />} />
              <Route path="/archive" element={<Projects archived />} />
              <Route
                path="*"
                element={
                  <div className="empty-state">
                    <h1>A little off the beaten path.</h1>
                    <p>This page does not exist.</p>
                    <Link className="button primary" to="/">
                      Back to your studio <ArrowUpRight size={16} />
                    </Link>
                  </div>
                }
              />
            </Routes>
            <footer className="workspace-footer">
              <span>
                ATELIER <span className="footer-dot">/</span> A space for good
                work.
              </span>
              <span>Made with intention.</span>
            </footer>
          </main>
        </div>
        {toast && (
          <div className="toast" role="status">
            <Check size={17} />
            {toast}
          </div>
        )}
        {modal === "project" && (
          <ProjectForm
            clients={clients}
            onClose={() => setModal(null)}
            onAddClient={() => setModal("client")}
            onSaved={(p) => {
              setModal(null);
              reload();
              setToast("Your new project is ready.");
              navigate(`/projects/${p._id}`);
            }}
          />
        )}
        {modal === "client" && (
          <ClientForm
            onClose={() => setModal(null)}
            onSaved={() => {
              setModal(null);
              reload();
              setToast("Client added to your studio.");
            }}
          />
        )}
      </div>
    </Workspace.Provider>
  );
}

export function PageHeading({ title, subtitle, action = true, children }) {
  const { newProject } = useWorkspace();
  return (
    <div className="page-heading">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children ||
        (action && (
          <Button onClick={newProject}>
            <Plus size={17} />
            New project
          </Button>
        ))}
    </div>
  );
}
