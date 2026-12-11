import { useState } from "react";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { api } from "../lib/api";
import { Button, ErrorNotice, Field } from "../components/UI";

export default function Auth({ onLogin }) {
  const [mode, setMode] = useState("login"),
    [busy, setBusy] = useState(""),
    [error, setError] = useState(null);
  async function submit(e) {
    e.preventDefault();
    setBusy("account");
    setError(null);
    try {
      const result = await api(`/auth/${mode}`, {
        method: "POST",
        body: Object.fromEntries(new FormData(e.currentTarget)),
      });
      onLogin(result.user);
    } catch (err) {
      setError(err);
    } finally {
      setBusy("");
    }
  }
  async function demo() {
    setBusy("demo");
    setError(null);
    try {
      const result = await api("/auth/demo", { method: "POST", body: {} });
      onLogin(result.user);
    } catch (err) {
      setError(err);
    } finally {
      setBusy("");
    }
  }
  return (
    <main className="auth-page">
      <section className="auth-visual">
        <img
          src="/images/interior.jpg"
          alt="A light-filled living room with considered natural materials"
        />
        <div className="auth-shade" />
        <a className="wordmark" href="/">
          atelier<span>®</span>
        </a>
        <div className="auth-manifesto">
          <h1>
            Good work.
            <br />
            Beautifully
            <br />
            <em>together.</em>
          </h1>
          <p>
            A considered workspace for the people
            <br />
            who make considered things.
          </p>
        </div>
        <div className="auth-caption">
          <span>A little structure. A lot of possibility.</span>
          <ArrowUpRight size={22} />
        </div>
      </section>
      <section className="auth-form-area">
        <div className="auth-top">
          <span>YOUR INDEPENDENT STUDIO</span>
          <span>EST. 2026</span>
        </div>
        <div className="auth-form">
          <div className="brand-symbol">a.</div>
          <h2>
            {mode === "login"
              ? "Welcome to your atelier."
              : "Your next chapter starts here."}
          </h2>
          <p>
            {mode === "login"
              ? "A little less admin. More room for your best work."
              : "Bring your clients, ideas, and next steps together."}
          </p>
          <Button
            variant="secondary"
            className="demo-button"
            onClick={demo}
            busy={busy === "demo"}
            disabled={!!busy}
          >
            Explore the demo workspace <ArrowUpRight size={17} />
          </Button>
          <span className="demo-note">
            Fictional projects. Your own private copy. No signup.
          </span>
          <div className="form-divider">
            <span>or {mode === "login" ? "sign in" : "create an account"}</span>
          </div>
          <form onSubmit={submit}>
            <ErrorNotice error={error} />
            {mode === "register" && (
              <Field label="Your name">
                <input
                  name="name"
                  autoComplete="name"
                  minLength={2}
                  maxLength={80}
                  required
                  placeholder="Alex Morgan"
                />
              </Field>
            )}
            <Field label="Email address">
              <input
                name="email"
                autoComplete="email"
                type="email"
                required
                maxLength={254}
                placeholder="you@yourstudio.com"
              />
            </Field>
            <Field
              label="Password"
              hint={
                mode === "register"
                  ? "At least 10 characters. Make it uniquely yours."
                  : undefined
              }
            >
              <input
                name="password"
                autoComplete={
                  mode === "login" ? "current-password" : "new-password"
                }
                type="password"
                minLength={10}
                maxLength={72}
                required
                placeholder="Your password"
              />
            </Field>
            <Button
              className="full-width"
              busy={busy === "account"}
              disabled={!!busy}
            >
              {mode === "login"
                ? "Enter your workspace"
                : "Create your workspace"}
              <ArrowRight size={17} />
            </Button>
          </form>
          <p className="auth-switch">
            {mode === "login" ? "New to Atelier?" : "Already have a workspace?"}{" "}
            <button
              onClick={() => {
                setMode(mode === "login" ? "register" : "login");
                setError(null);
              }}
              disabled={!!busy}
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </button>
          </p>
        </div>
        <div className="auth-footer">
          <span>Built for independent minds.</span>
          <span>Thoughtfully, Atelier.</span>
        </div>
      </section>
    </main>
  );
}
