"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Lock,
  Plus,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  LogOut,
  Star,
  ExternalLink,
  Loader2,
  Inbox,
  FolderKanban,
} from "lucide-react";
import { ContactLead, Project } from "@/types/project";
import { ProjectForm } from "@/components/ProjectForm";

export default function AdminPage() {
  const [authLoading, setAuthLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [configured, setConfigured] = useState(true);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [tab, setTab] = useState<"projects" | "leads">("projects");
  const [projects, setProjects] = useState<Project[]>([]);
  const [leads, setLeads] = useState<ContactLead[]>([]);
  const [editing, setEditing] = useState<Project | "new" | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  const fetchData = useCallback(async () => {
    setLoadingData(true);
    try {
      const [projRes, leadRes] = await Promise.all([
        fetch("/api/projects", { cache: "no-store" }),
        fetch("/api/contact", { cache: "no-store" }),
      ]);
      if (projRes.ok) {
        const d = await projRes.json();
        setProjects(d.projects ?? []);
      }
      if (leadRes.ok) {
        const d = await leadRes.json();
        setLeads(d.leads ?? []);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/auth", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
        setConfigured(Boolean(d.configured));
        if (d.authenticated) fetchData();
      })
      .finally(() => setAuthLoading(false));
  }, [fetchData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setSigningIn(true);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid password.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await fetchData();
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
    setProjects([]);
    setLeads([]);
    setEditing(null);
  };

  const handleSaveProject = async (payload: Partial<Project>) => {
    const isEdit = editing && editing !== "new";
    const url = isEdit ? `/api/projects/${editing.id}` : "/api/projects";
    const method = isEdit ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || "Failed to save project.");
    }

    setEditing(null);
    setStatusMsg(isEdit ? "Project updated." : "Project added.");
    await fetchData();
    window.setTimeout(() => setStatusMsg(""), 3000);
  };

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`Delete "${project.title}"?`)) return;
    const res = await fetch(`/api/projects/${project.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setStatusMsg("Project deleted.");
      await fetchData();
      window.setTimeout(() => setStatusMsg(""), 3000);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= projects.length) return;
    const reordered = [...projects];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(nextIndex, 0, moved);
    setProjects(reordered);

    await fetch("/api/projects/reorder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: reordered.map((p) => p.id) }),
    });
    setStatusMsg("Order saved.");
    window.setTimeout(() => setStatusMsg(""), 2200);
  };

  const handleToggleFeatured = async (project: Project) => {
    await fetch(`/api/projects/${project.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ featured: !project.featured }),
    });
    await fetchData();
  };

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center pt-20">
        <Loader2 className="h-8 w-8 animate-spin text-[#E8272A]" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 pb-20 pt-32">
        <form
          onSubmit={handleLogin}
          className="glass-panel-strong w-full max-w-md rounded-3xl p-8"
        >
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#5A1013] to-[#E8272A] text-white">
            <Lock className="h-6 w-6" />
          </div>
          <h1 className="mt-5 font-display text-3xl text-white sm:text-4xl">
            Admin Access
          </h1>
          <p className="mt-2 text-sm font-light text-[#929292]">
            Enter your <code className="text-white">ADMIN_PASSWORD</code> to
            manage portfolio work and review contact enquiries.
          </p>

          {!configured && (
            <div className="mt-4 rounded-xl border border-[#E8272A]/60 bg-[#5A1013]/35 p-3 text-xs text-white">
              Set <code>ADMIN_PASSWORD</code> in <code>.env.local</code> or
              Vercel environment variables before signing in.
            </div>
          )}

          <div className="mt-6">
            <label
              htmlFor="admin-password"
              className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.22em] text-[#929292]"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-xl border border-white/15 bg-[#0F0E0F] px-4 py-3 text-sm text-white focus:border-[#E8272A] focus:outline-none"
            />
          </div>

          {authError && (
            <p role="alert" className="mt-3 text-xs font-semibold text-[#E8272A]">
              {authError}
            </p>
          )}

          <button
            type="submit"
            disabled={signingIn}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] text-white disabled:opacity-60"
          >
            {signingIn && <Loader2 className="h-4 w-4 animate-spin" />}
            Unlock Panel
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-[1360px] px-4 pb-28 pt-28 sm:px-8 sm:pt-36 lg:px-12">
      <div className="flex flex-col items-start justify-between gap-6 border-b border-white/10 pb-8 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#E8272A]">
            Portfolio CMS
          </p>
          <h1 className="font-display text-section mt-2 text-white">
            Markrise Admin
          </h1>
          {statusMsg && (
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#E8272A]">
              {statusMsg}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              setTab("projects");
              setEditing("new");
            }}
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#5A1013] to-[#E8272A] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-white"
          >
            <Plus className="h-4 w-4" />
            Add Project
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-white hover:border-[#E8272A]"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setTab("projects")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] ${
            tab === "projects"
              ? "bg-white text-[#0F0E0F]"
              : "border border-white/15 text-[#929292] hover:text-white"
          }`}
        >
          <FolderKanban className="h-4 w-4" />
          Projects ({projects.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("leads")}
          className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] ${
            tab === "leads"
              ? "bg-white text-[#0F0E0F]"
              : "border border-white/15 text-[#929292] hover:text-white"
          }`}
        >
          <Inbox className="h-4 w-4" />
          Enquiries ({leads.length})
        </button>
      </div>

      {/* Editor Modal / Inline Drawer */}
      {editing && (
        <div className="mt-8">
          <ProjectForm
            initial={editing === "new" ? null : editing}
            onSave={handleSaveProject}
            onCancel={() => setEditing(null)}
          />
        </div>
      )}

      {/* Projects List */}
      {tab === "projects" && !editing && (
        <div className="mt-8 space-y-4">
          {loadingData ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-7 w-7 animate-spin text-[#E8272A]" />
            </div>
          ) : projects.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center">
              <p className="font-display text-2xl text-white">No projects yet</p>
              <p className="mt-2 text-sm text-[#929292]">
                Click &ldquo;Add Project&rdquo; to publish your first case study.
              </p>
            </div>
          ) : (
            projects.map((project, index) => (
              <div
                key={project.id}
                className="glass-panel flex flex-col gap-5 rounded-2xl p-4 sm:flex-row sm:items-center"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={project.coverImage}
                  alt={project.title}
                  className="aspect-video w-full rounded-xl object-cover sm:w-44"
                />

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em]">
                    <span className="text-[#E8272A]">{project.category}</span>
                    {project.isSample && (
                      <span className="rounded-full border border-[#E8272A]/50 bg-[#5A1013]/40 px-2 py-0.5 text-white">
                        Sample project
                      </span>
                    )}
                    <span
                      className={`rounded-full border px-2 py-0.5 ${
                        project.published === false
                          ? "border-amber-400/40 text-amber-200"
                          : "border-emerald-400/30 text-emerald-200"
                      }`}
                    >
                      {project.published === false ? "Draft" : "Published"}
                    </span>
                    <span className="text-[#929292]">{project.date}</span>
                  </div>
                  <h3 className="mt-1 truncate font-display text-2xl text-white">
                    {project.title}
                  </h3>
                  <p className="mt-1 line-clamp-1 text-xs text-[#929292]">
                    {project.shortDescription}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleFeatured(project)}
                    title="Toggle Featured (top 3 per category appear on home)"
                    className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
                      project.featured
                        ? "border-[#E8272A] bg-[#E8272A]/20 text-[#E8272A]"
                        : "border-white/15 text-[#929292] hover:text-white"
                    }`}
                  >
                    <Star
                      className={`h-4 w-4 ${project.featured ? "fill-current" : ""}`}
                    />
                  </button>
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => handleMove(index, -1)}
                    aria-label="Move up"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white hover:border-[#E8272A] disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    disabled={index === projects.length - 1}
                    onClick={() => handleMove(index, 1)}
                    aria-label="Move down"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white hover:border-[#E8272A] disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  {project.published === false ? (
                    <button
                      type="button"
                      onClick={() => setEditing(project)}
                      aria-label="Open draft preview in editor"
                      title="Open draft in editor to preview"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white hover:border-[#E8272A]"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  ) : (
                    <a
                      href={`/work/${project.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Preview project"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white hover:border-[#E8272A]"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => setEditing(project)}
                    aria-label="Edit project"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white hover:border-[#E8272A]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(project)}
                    aria-label="Delete project"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-[#929292] hover:border-[#E8272A] hover:text-[#E8272A]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Leads List */}
      {tab === "leads" && (
        <div className="mt-8 space-y-4">
          {leads.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center">
              <p className="font-display text-2xl text-white">No enquiries yet</p>
              <p className="mt-2 text-sm text-[#929292]">
                Contact form submissions are saved here automatically.
              </p>
            </div>
          ) : (
            leads.map((lead) => (
              <div key={lead.id} className="glass-panel rounded-2xl p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-2xl text-white">
                    {lead.name}{" "}
                    <span className="text-[#E8272A]">· {lead.businessName}</span>
                  </h3>
                  <span className="text-xs text-[#929292]">
                    {new Date(lead.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-[#E8272A]">
                  {lead.serviceNeeded}
                </p>
                {lead.message && (
                  <p className="mt-2 text-sm font-light text-white/85">
                    {lead.message}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
