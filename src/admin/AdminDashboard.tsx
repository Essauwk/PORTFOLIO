import { useEffect, useMemo, useRef, useState } from 'react';
import {
  PROJECT_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
} from '../data/projects';
import {
  getSiteContent,
  persistToProjectDisk,
  resetSiteContent,
  saveSiteContent,
  syncRemoteSiteContent,
  uploadMediaFile,
  type CareerMilestoneItem,
  type ClientItem,
  type SiteContent,
  type SkillItem,
} from '../data/siteContent';
import '../styles/admin.css';

type AdminTab =
  | 'projects'
  | 'hero'
  | 'stories'
  | 'clients'
  | 'skills'
  | 'about'
  | 'behance_github'
  | 'contact';

const TABS: { id: AdminTab; label: string }[] = [
  { id: 'projects', label: 'Projects (68+)' },
  { id: 'hero', label: 'Hero & Roles' },
  { id: 'stories', label: '3D Scroll Texts' },
  { id: 'clients', label: 'Clients & Partners' },
  { id: 'skills', label: 'Skills & Tools' },
  { id: 'about', label: 'About & Timeline' },
  { id: 'behance_github', label: 'Behance & GitHub' },
  { id: 'contact', label: 'Contact & Footer' },
];

function createEmptyProject(count: number): ProjectItem {
  const num = String(count + 1).padStart(2, '0');
  return {
    id: `project-${Date.now()}`,
    num,
    title: 'New Project',
    subtitle: 'Interactive Experience',
    cardSubtitle: 'Interactive Experience',
    description: 'Short description shown on the 3D gallery screen and detail header.',
    longDescription: 'Full project overview describing architecture, visuals, and real-world deployment.',
    engine: 'Unity',
    categories: ['All', 'Interactive'],
    image: '/projects/jotun-memory.png',
    video: '',
    gallery: [],
    accent: 'cyan',
    glowPrimary: '#1ce6ff',
    glowSecondary: '#ff8a24',
    clientOrEvent: 'Client / Event Name',
    year: String(new Date().getFullYear()),
    highlights: [
      'Real-time 60fps interactive experience',
      'Custom architectural UI & lighting',
      'Production-ready deployment',
    ],
    techStack: ['Unity', 'C#'],
  };
}

const ADMIN_PASS = 'essazsc191120';
const AUTH_KEY = 'me_admin_auth_v1';

export function AdminDashboard() {
  const [authed, setAuthed] = useState(() => sessionStorage.getItem(AUTH_KEY) === ADMIN_PASS);
  const [passInput, setPassInput] = useState('');
  const [authErr, setAuthErr] = useState('');
  const [content, setContent] = useState<SiteContent>(() => getSiteContent());
  const [tab, setTab] = useState<AdminTab>('projects');
  const [selectedProjId, setSelectedProjId] = useState<string>(() => getSiteContent().projects[0]?.id || '');
  const [projSearch, setProjSearch] = useState('');
  const [status, setStatus] = useState<string>('');
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const importRef = useRef<HTMLInputElement>(null);

  // Sync latest published /site-content.json when Admin opens so edits never start from stale defaults
  useEffect(() => {
    syncRemoteSiteContent().then((latest) => {
      setContent(latest);
      setSelectedProjId((cur) => cur || latest.projects[0]?.id || '');
    });
  }, []);

  // Unlock body scroll inside the standalone Admin page
  useEffect(() => {
    const prevHtml = document.documentElement.style.overflow;
    const prevBody = document.body.style.overflow;
    document.documentElement.style.overflow = 'auto';
    document.body.style.overflow = 'auto';
    return () => {
      document.documentElement.style.overflow = prevHtml;
      document.body.style.overflow = prevBody;
    };
  }, []);

  const flash = (msg: string) => {
    setStatus(msg);
    window.setTimeout(() => setStatus((cur) => (cur === msg ? '' : cur)), 4200);
  };

  // Every edit updates state + live localStorage immediately so the portfolio tab stays in sync
  const update = (updater: (prev: SiteContent) => SiteContent) => {
    setContent((prev) => {
      const next = updater(prev);
      saveSiteContent(next);
      return next;
    });
  };

  const handleSaveDisk = async () => {
    setSaving(true);
    const res = await persistToProjectDisk(content, ADMIN_PASS);
    setSaving(false);
    flash(res.message);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'site-content.json';
    a.click();
    URL.revokeObjectURL(url);
    flash('Exported site-content.json');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}')) as SiteContent;
        if (!parsed || !Array.isArray(parsed.projects)) {
          flash('Invalid site-content.json file');
          return;
        }
        saveSiteContent(parsed);
        setContent(parsed);
        flash('Imported site-content.json successfully');
      } catch {
        flash('Failed to parse JSON');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = () => {
    if (!window.confirm('Reset all portfolio texts and projects back to factory defaults?')) return;
    const fresh = resetSiteContent();
    setContent(fresh);
    setSelectedProjId(fresh.projects[0]?.id || '');
    flash('Reset to default content');
  };

  // Project helpers
  const filteredProjects = useMemo(() => {
    const q = projSearch.trim().toLowerCase();
    if (!q) return content.projects;
    return content.projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.engine.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q)
    );
  }, [content.projects, projSearch]);

  const activeProject =
    content.projects.find((p) => p.id === selectedProjId) ?? content.projects[0] ?? null;

  const updateProject = (id: string, patch: Partial<ProjectItem>) => {
    update((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const addProject = () => {
    const item = createEmptyProject(content.projects.length);
    update((prev) => ({
      ...prev,
      projects: [item, ...prev.projects].map((p, i) => ({ ...p, num: String(i + 1).padStart(2, '0') })),
    }));
    setSelectedProjId(item.id);
    flash('New project added at #01 (appears first in 3D Gallery)');
  };

  const deleteProject = (id: string) => {
    if (content.projects.length <= 1) return;
    if (!window.confirm('Delete this project?')) return;
    update((prev) => {
      const nextList = prev.projects
        .filter((p) => p.id !== id)
        .map((p, i) => ({ ...p, num: String(i + 1).padStart(2, '0') }));
      setSelectedProjId(nextList[0]?.id || '');
      return { ...prev, projects: nextList };
    });
    flash('Project deleted');
  };

  const moveProject = (id: string, dir: -1 | 1) => {
    update((prev) => {
      const idx = prev.projects.findIndex((p) => p.id === id);
      const target = idx + dir;
      if (idx < 0 || target < 0 || target >= prev.projects.length) return prev;
      const copy = [...prev.projects];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return {
        ...prev,
        projects: copy.map((p, i) => ({ ...p, num: String(i + 1).padStart(2, '0') })),
      };
    });
  };

  const handleFileUpload = async (fieldKey: string, file: File | undefined, onUrl: (url: string) => void) => {
    if (!file) return;
    setUploadingField(fieldKey);
    try {
      const url = await uploadMediaFile(file, ADMIN_PASS);
      onUrl(url);
      flash(`Uploaded ${file.name} -> ${url}`);
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingField(null);
    }
  };

  const handleMultiFileUpload = async (
    fieldKey: string,
    files: FileList | null,
    onUrls: (urls: string[]) => void
  ) => {
    if (!files || files.length === 0) return;
    setUploadingField(fieldKey);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files)) {
        const url = await uploadMediaFile(file, ADMIN_PASS);
        if (url) uploaded.push(url);
      }
      if (uploaded.length > 0) {
        onUrls(uploaded);
        flash(`Uploaded ${uploaded.length} file${uploaded.length > 1 ? 's' : ''}`);
      }
    } catch (err) {
      flash(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setUploadingField(null);
    }
  };

  const getProjectVideos = (p: ProjectItem): string[] => {
    const out: string[] = [];
    const add = (u?: string) => {
      const s = (u || '').trim();
      if (s && !out.includes(s)) out.push(s);
    };
    if (p.videos) {
      // Preserve empty slots while user is editing
      p.videos.forEach((v) => {
        if (v === '' || !out.includes(v)) out.push(v);
      });
    } else if (p.video) {
      add(p.video);
    }
    if (p.gallery) {
      p.gallery.filter((g) => g.type === 'video').forEach((g) => add(g.src));
    }
    return out;
  };

  const getProjectImages = (p: ProjectItem): string[] => {
    const out: string[] = [];
    const add = (u?: string) => {
      const s = (u || '').trim();
      if (s && !out.includes(s)) out.push(s);
    };
    if (p.images) {
      p.images.forEach((img) => {
        if (img === '' || !out.includes(img)) out.push(img);
      });
    } else {
      add(p.image);
      if (p.gallery) {
        p.gallery.filter((g) => g.type === 'image').forEach((g) => add(g.src));
      }
    }
    return out;
  };

  const setProjectVideos = (p: ProjectItem, nextVideos: string[]) => {
    const firstNonEmpty = nextVideos.find((v) => v.trim().length > 0) || '';
    const cleanedGallery = (p.gallery || []).filter((g) => g.type !== 'video');
    updateProject(p.id, {
      videos: nextVideos,
      video: firstNonEmpty,
      gallery: cleanedGallery,
    });
  };

  const setProjectImages = (p: ProjectItem, nextImages: string[]) => {
    const firstNonEmpty = nextImages.find((img) => img.trim().length > 0) || p.image;
    const cleanedGallery = (p.gallery || []).filter((g) => g.type !== 'image');
    updateProject(p.id, {
      images: nextImages,
      image: firstNonEmpty,
      gallery: cleanedGallery,
    });
  };

  const reorderList = <T,>(list: T[], from: number, to: number): T[] => {
    if (from < 0 || to < 0 || from >= list.length || to >= list.length || from === to) return list;
    const copy = [...list];
    const [moved] = copy.splice(from, 1);
    copy.splice(to, 0, moved);
    return copy;
  };

  if (!authed) {
    const submitLogin = (e: React.FormEvent) => {
      e.preventDefault();
      if (passInput === ADMIN_PASS) {
        sessionStorage.setItem(AUTH_KEY, ADMIN_PASS);
        setAuthed(true);
        setAuthErr('');
      } else {
        setAuthErr('Incorrect password');
      }
    };
    return (
      <div className="adm-gate">
        <form className="adm-gate__card" onSubmit={submitLogin}>
          <strong className="adm-brand">
            ME<span>.</span> <em>ADMIN STUDIO</em>
          </strong>
          <p className="adm-gate__sub">Enter admin password to manage portfolio content</p>
          <input
            type="password"
            className="adm-input"
            placeholder="Password"
            autoFocus
            value={passInput}
            onChange={(e) => {
              setPassInput(e.target.value);
              if (authErr) setAuthErr('');
            }}
          />
          {authErr && <span className="adm-gate__err">{authErr}</span>}
          <button type="submit" className="adm-btn adm-btn--primary adm-gate__submit">
            Unlock Admin Studio
          </button>
          <a href="/" className="adm-gate__back">← Back to Portfolio</a>
        </form>
      </div>
    );
  }

  return (
    <div className="adm">
      {/* TOP BAR */}
      <header className="adm-top">
        <div className="adm-top__left">
          <strong className="adm-brand">
            ME<span>.</span> <em>ADMIN STUDIO</em>
          </strong>
          <a href="/" target="_blank" rel="noopener noreferrer" className="adm-btn adm-btn--ghost">
            Open Live Portfolio ↗
          </a>
        </div>

        <div className="adm-top__right">
          {status && <span className="adm-status">{status}</span>}
          <input ref={importRef} type="file" accept="application/json" hidden onChange={handleImportJson} />
          <button type="button" className="adm-btn adm-btn--ghost" onClick={() => importRef.current?.click()}>
            Import JSON
          </button>
          <button type="button" className="adm-btn adm-btn--ghost" onClick={handleExportJson}>
            Export JSON
          </button>
          <button type="button" className="adm-btn adm-btn--danger" onClick={handleReset}>
            Reset
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--primary"
            disabled={saving}
            onClick={handleSaveDisk}
          >
            {saving ? 'Publishing...' : 'Publish Live (All Devices)'}
          </button>
          <button
            type="button"
            className="adm-btn adm-btn--ghost"
            onClick={() => {
              sessionStorage.removeItem(AUTH_KEY);
              setAuthed(false);
              setPassInput('');
            }}
          >
            Lock
          </button>
        </div>
      </header>

      <div className="adm-layout">
        {/* SIDEBAR NAVIGATION */}
        <aside className="adm-side">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`adm-tab ${tab === t.id ? 'is-active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
          <div className="adm-side__tip">
            <strong>Live Sync Active</strong>
            <p>
              Every change saves automatically to your browser and updates the live portfolio instantly.
              Click <b>Save to Project Files</b> to write <code>public/site-content.json</code> permanently.
            </p>
          </div>
        </aside>

        {/* MAIN WORKSPACE */}
        <main className="adm-main">
          {/* ==============================================================
              TAB 1: PROJECTS MANAGER
              ============================================================== */}
          {tab === 'projects' && (
            <div className="adm-proj-grid">
              <div className="adm-proj-list-pane">
                <div className="adm-proj-list-head">
                  <input
                    type="search"
                    className="adm-input"
                    placeholder={`Search ${content.projects.length} projects...`}
                    value={projSearch}
                    onChange={(e) => setProjSearch(e.target.value)}
                  />
                  <button type="button" className="adm-btn adm-btn--primary" onClick={addProject}>
                    + Add Project
                  </button>
                </div>
                <div className="adm-gallery-count-box">
                  <div className="adm-gallery-count-top">
                    <span>3D Gallery Projects Count</span>
                    <input
                      type="number"
                      min={1}
                      max={Math.max(1, content.projects.length)}
                      className="adm-input adm-input--num"
                      value={content.projectsUi.galleryCount ?? 8}
                      onChange={(e) => {
                        const n = Math.max(1, Math.min(content.projects.length, parseInt(e.target.value, 10) || 1));
                        update((prev) => ({
                          ...prev,
                          projectsUi: { ...prev.projectsUi, galleryCount: n },
                        }));
                      }}
                    />
                  </div>
                  <div className="adm-gallery-presets">
                    {[4, 6, 8, 12, 16].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        className={`adm-chip ${(content.projectsUi.galleryCount ?? 8) === preset ? 'is-on' : ''}`}
                        onClick={() =>
                          update((prev) => ({
                            ...prev,
                            projectsUi: { ...prev.projectsUi, galleryCount: Math.min(preset, prev.projects.length) },
                          }))
                        }
                      >
                        {preset}
                      </button>
                    ))}
                  </div>
                  <p className="adm-hint">
                    Top {content.projectsUi.galleryCount ?? 8} projects (#01–#{String(content.projectsUi.galleryCount ?? 8).padStart(2, '0')}) appear in the 3D Gallery. Remaining {Math.max(0, content.projects.length - (content.projectsUi.galleryCount ?? 8))} appear in Explore All.
                  </p>
                </div>
                <div className="adm-proj-items">
                  {filteredProjects.map((p, idx) => (
                    <div
                      key={p.id}
                      className={`adm-proj-item ${activeProject?.id === p.id ? 'is-active' : ''}`}
                      onClick={() => setSelectedProjId(p.id)}
                    >
                      <img src={p.image} alt="" className="adm-proj-item__thumb" />
                      <div className="adm-proj-item__meta">
                        <strong>
                          #{p.num} · {p.title}
                        </strong>
                        <span>
                          {p.engine} · {p.year}
                          {idx < (content.projectsUi.galleryCount ?? 8) && !projSearch ? ' · 3D Gallery' : ''}
                          {p.isPrivateActivation ? ' · Private' : ''}
                        </span>
                      </div>
                      <div className="adm-proj-item__ops" onClick={(e) => e.stopPropagation()}>
                        <button type="button" onClick={() => moveProject(p.id, -1)} title="Move up">↑</button>
                        <button type="button" onClick={() => moveProject(p.id, 1)} title="Move down">↓</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {activeProject && (
                <div className="adm-editor">
                  <div className="adm-editor__head">
                    <h2>
                      Editing #{activeProject.num} — {activeProject.title}
                    </h2>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger"
                      onClick={() => deleteProject(activeProject.id)}
                    >
                      Delete Project
                    </button>
                  </div>

                  {/* Private Activation (NDA) Toggle */}
                  <div className={`adm-private-box ${activeProject.isPrivateActivation ? 'is-on' : ''}`}>
                    <label className="adm-private-check">
                      <input
                        type="checkbox"
                        checked={Boolean(activeProject.isPrivateActivation)}
                        onChange={(e) =>
                          updateProject(activeProject.id, { isPrivateActivation: e.target.checked })
                        }
                      />
                      <span className="adm-private-check__text">
                        <strong>Private Activation (NDA / Restricted Media)</strong>
                        <em>
                          When enabled, visitors will see the cover in the gallery, and inside Project Details only the description &amp; specs are shown with a Private Activation notice (media/videos hidden).
                        </em>
                      </span>
                    </label>
                    {activeProject.isPrivateActivation && (
                      <label className="adm-field adm-private-note">
                        <span>Custom Confidentiality Notice (optional — leave empty for default)</span>
                        <input
                          className="adm-input"
                          placeholder="Visual media and internal assets for this activation are confidential and restricted from public display."
                          value={activeProject.privateNotice || ''}
                          onChange={(e) =>
                            updateProject(activeProject.id, { privateNotice: e.target.value })
                          }
                        />
                      </label>
                    )}
                  </div>

                  {/* Cover Image + Upload (Synced with Image #1) */}
                  <div className="adm-media-row">
                    <img src={activeProject.image} alt={activeProject.title} className="adm-cover-preview" />
                    <div className="adm-media-controls">
                      <label className="adm-field">
                        <span>Cover Image Path / URL (Image #1 — shown on 3D screen &amp; detail)</span>
                        <input
                          className="adm-input"
                          value={activeProject.image}
                          onChange={(e) => {
                            const imgs = getProjectImages(activeProject);
                            const next = imgs.length > 0 ? [e.target.value, ...imgs.slice(1)] : [e.target.value];
                            setProjectImages(activeProject, next);
                          }}
                        />
                      </label>
                      <label className="adm-upload-btn">
                        <input
                          type="file"
                          accept="image/*"
                          hidden
                          onChange={(e) =>
                            handleFileUpload('cover', e.target.files?.[0], (url) => {
                              const imgs = getProjectImages(activeProject);
                              const next = imgs.length > 0 ? [url, ...imgs.slice(1)] : [url];
                              setProjectImages(activeProject, next);
                            })
                          }
                        />
                        {uploadingField === 'cover' ? 'Uploading...' : 'Upload Cover Image from PC'}
                      </label>
                    </div>
                  </div>

                  <div className="adm-row-2">
                    <label className="adm-field">
                      <span>Project Title</span>
                      <input
                        className="adm-input"
                        value={activeProject.title}
                        onChange={(e) => updateProject(activeProject.id, { title: e.target.value })}
                      />
                    </label>
                    <label className="adm-field">
                      <span>Subtitle / Type</span>
                      <input
                        className="adm-input"
                        value={activeProject.subtitle}
                        onChange={(e) =>
                          updateProject(activeProject.id, {
                            subtitle: e.target.value,
                            cardSubtitle: e.target.value,
                          })
                        }
                      />
                    </label>
                  </div>

                  <div className="adm-row-3">
                    <label className="adm-field">
                      <span>Engine / Platform</span>
                      <input
                        className="adm-input"
                        value={activeProject.engine}
                        onChange={(e) => updateProject(activeProject.id, { engine: e.target.value })}
                      />
                    </label>
                    <label className="adm-field">
                      <span>Year</span>
                      <input
                        className="adm-input"
                        value={activeProject.year}
                        onChange={(e) => updateProject(activeProject.id, { year: e.target.value })}
                      />
                    </label>
                    <label className="adm-field">
                      <span>Client / Event</span>
                      <input
                        className="adm-input"
                        value={activeProject.clientOrEvent}
                        onChange={(e) => updateProject(activeProject.id, { clientOrEvent: e.target.value })}
                      />
                    </label>
                  </div>

                  <div className="adm-field">
                    <span>Categories</span>
                    <div className="adm-chips">
                      {PROJECT_CATEGORIES.filter((c) => c !== 'All').map((cat) => {
                        const on = activeProject.categories.includes(cat);
                        return (
                          <button
                            key={cat}
                            type="button"
                            className={`adm-chip ${on ? 'is-on' : ''}`}
                            onClick={() => {
                              const next: ProjectCategory[] = on
                                ? activeProject.categories.filter((c) => c !== cat)
                                : [...activeProject.categories, cat];
                              if (!next.includes('All')) next.unshift('All');
                              updateProject(activeProject.id, { categories: next });
                            }}
                          >
                            {cat}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <label className="adm-field">
                    <span>Short Description (shown on 3D Gallery screen &amp; Detail Header)</span>
                    <textarea
                      className="adm-textarea"
                      rows={2}
                      value={activeProject.description}
                      onChange={(e) => updateProject(activeProject.id, { description: e.target.value })}
                    />
                  </label>

                  <label className="adm-field">
                    <span>Full Project Overview</span>
                    <textarea
                      className="adm-textarea"
                      rows={3}
                      value={activeProject.longDescription}
                      onChange={(e) => updateProject(activeProject.id, { longDescription: e.target.value })}
                    />
                  </label>

                  <div className="adm-row-2">
                    <label className="adm-field">
                      <span>Key Features (one per line)</span>
                      <textarea
                        className="adm-textarea"
                        rows={4}
                        value={activeProject.highlights.join('\n')}
                        onChange={(e) =>
                          updateProject(activeProject.id, {
                            highlights: e.target.value.split('\n').filter((l) => l.trim().length > 0),
                          })
                        }
                      />
                    </label>
                    <label className="adm-field">
                      <span>Tech Stack (comma separated)</span>
                      <textarea
                        className="adm-textarea"
                        rows={4}
                        value={activeProject.techStack.join(', ')}
                        onChange={(e) =>
                          updateProject(activeProject.id, {
                            techStack: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          })
                        }
                      />
                    </label>
                  </div>

                  {/* Gameplay Videos & Images Priority Manager */}
                  <div className="adm-media-box">
                    <div className="adm-media-box__head">
                      <div>
                        <h3>Media Priority (Videos &amp; Images)</h3>
                        <p className="adm-hint">
                          Choose whether Videos or Images appear first in Project Details, and order items by priority (#1 appears first).
                        </p>
                      </div>
                      <div className="adm-prio-toggle" role="group" aria-label="Media priority">
                        <button
                          type="button"
                          className={`adm-chip ${(activeProject.mediaPriority ?? 'videos-first') === 'videos-first' ? 'is-on' : ''}`}
                          onClick={() => updateProject(activeProject.id, { mediaPriority: 'videos-first' })}
                        >
                          Videos First
                        </button>
                        <button
                          type="button"
                          className={`adm-chip ${activeProject.mediaPriority === 'images-first' ? 'is-on' : ''}`}
                          onClick={() => updateProject(activeProject.id, { mediaPriority: 'images-first' })}
                        >
                          Images First
                        </button>
                      </div>
                    </div>

                    {/* MULTIPLE VIDEOS (PRIORITY ORDERED) */}
                    {(() => {
                      const vidList = getProjectVideos(activeProject);
                      return (
                        <div className="adm-media-group">
                          <div className="adm-subhead">
                            <span>Project Videos ({vidList.length}) — #1 is Primary Video</span>
                            <div className="adm-inline-ops">
                              <button
                                type="button"
                                className="adm-btn adm-btn--ghost adm-btn--sm"
                                onClick={() => setProjectVideos(activeProject, [...vidList, ''])}
                              >
                                + Add Video URL
                              </button>
                              <label className="adm-upload-btn adm-upload-btn--sm">
                                <input
                                  type="file"
                                  accept="video/mp4,video/webm"
                                  multiple
                                  hidden
                                  onChange={(e) => {
                                    handleMultiFileUpload('videos', e.target.files, (urls) =>
                                      setProjectVideos(activeProject, [...vidList.filter(Boolean), ...urls])
                                    );
                                    e.target.value = '';
                                  }}
                                />
                                {uploadingField === 'videos' ? 'Uploading...' : '+ Upload Video(s)'}
                              </label>
                            </div>
                          </div>

                          {vidList.length === 0 ? (
                            <p className="adm-hint">No videos yet. Add a video URL or upload one or more MP4/WebM files.</p>
                          ) : (
                            <div className="adm-media-list">
                              {vidList.map((vidUrl, vi) => (
                                <div key={`vid-${vi}`} className={`adm-media-item ${vi === 0 ? 'is-primary' : ''}`}>
                                  <span className="adm-media-badge">
                                    #{vi + 1}{vi === 0 ? ' PRIMARY' : ''}
                                  </span>
                                  <input
                                    className="adm-input"
                                    placeholder="/projects/videos/gameplay.mp4 or https://..."
                                    value={vidUrl}
                                    onChange={(e) => {
                                      const next = [...vidList];
                                      next[vi] = e.target.value;
                                      setProjectVideos(activeProject, next);
                                    }}
                                  />
                                  <div className="adm-media-ops">
                                    {vi > 0 && (
                                      <button
                                        type="button"
                                        title="Set as #1 Primary Video"
                                        onClick={() => setProjectVideos(activeProject, reorderList(vidList, vi, 0))}
                                      >
                                        ★
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      title="Move up (higher priority)"
                                      disabled={vi === 0}
                                      onClick={() => setProjectVideos(activeProject, reorderList(vidList, vi, vi - 1))}
                                    >
                                      ↑
                                    </button>
                                    <button
                                      type="button"
                                      title="Move down (lower priority)"
                                      disabled={vi === vidList.length - 1}
                                      onClick={() => setProjectVideos(activeProject, reorderList(vidList, vi, vi + 1))}
                                    >
                                      ↓
                                    </button>
                                    <button
                                      type="button"
                                      className="is-del"
                                      title="Remove video"
                                      onClick={() =>
                                        setProjectVideos(
                                          activeProject,
                                          vidList.filter((_, i) => i !== vi)
                                        )
                                      }
                                    >
                                      ×
                                    </button>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* MULTIPLE IMAGES (PRIORITY ORDERED) */}
                    {(() => {
                      const imgList = getProjectImages(activeProject);
                      return (
                        <div className="adm-media-group">
                          <div className="adm-subhead">
                            <span>Project Images ({imgList.length}) — #1 is Cover Image</span>
                            <div className="adm-inline-ops">
                              <button
                                type="button"
                                className="adm-btn adm-btn--ghost adm-btn--sm"
                                onClick={() => setProjectImages(activeProject, [...imgList, ''])}
                              >
                                + Add Image URL
                              </button>
                              <label className="adm-upload-btn adm-upload-btn--sm">
                                <input
                                  type="file"
                                  accept="image/*"
                                  multiple
                                  hidden
                                  onChange={(e) => {
                                    handleMultiFileUpload('images', e.target.files, (urls) =>
                                      setProjectImages(activeProject, [...imgList.filter(Boolean), ...urls])
                                    );
                                    e.target.value = '';
                                  }}
                                />
                                {uploadingField === 'images' ? 'Uploading...' : '+ Upload Image(s)'}
                              </label>
                            </div>
                          </div>

                          <div className="adm-media-list">
                            {imgList.map((imgUrl, ii) => (
                              <div key={`img-${ii}`} className={`adm-media-item adm-media-item--img ${ii === 0 ? 'is-primary' : ''}`}>
                                <div className="adm-media-thumb">
                                  {imgUrl ? <img src={imgUrl} alt="" /> : <span>IMG</span>}
                                </div>
                                <span className="adm-media-badge">
                                  #{ii + 1}{ii === 0 ? ' COVER' : ''}
                                </span>
                                <input
                                  className="adm-input"
                                  placeholder="/projects/real/cover.webp or https://..."
                                  value={imgUrl}
                                  onChange={(e) => {
                                    const next = [...imgList];
                                    next[ii] = e.target.value;
                                    setProjectImages(activeProject, next);
                                  }}
                                />
                                <div className="adm-media-ops">
                                  {ii > 0 && (
                                    <button
                                      type="button"
                                      title="Set as #1 Cover Image"
                                      onClick={() => setProjectImages(activeProject, reorderList(imgList, ii, 0))}
                                    >
                                      ★
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    title="Move up (higher priority)"
                                    disabled={ii === 0}
                                    onClick={() => setProjectImages(activeProject, reorderList(imgList, ii, ii - 1))}
                                  >
                                    ↑
                                  </button>
                                  <button
                                    type="button"
                                    title="Move down (lower priority)"
                                    disabled={ii === imgList.length - 1}
                                    onClick={() => setProjectImages(activeProject, reorderList(imgList, ii, ii + 1))}
                                  >
                                    ↓
                                  </button>
                                  <button
                                    type="button"
                                    className="is-del"
                                    title="Remove image"
                                    disabled={imgList.length <= 1}
                                    onClick={() =>
                                      setProjectImages(
                                        activeProject,
                                        imgList.filter((_, i) => i !== ii)
                                      )
                                    }
                                  >
                                    ×
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==============================================================
              TAB 2: HERO & ROTATING ROLES
              ============================================================== */}
          {tab === 'hero' && (
            <div className="adm-section">
              <h2>Hero Section &amp; Rotating Roles</h2>
              <div className="adm-row-3">
                <label className="adm-field">
                  <span>Greeting</span>
                  <input
                    className="adm-input"
                    value={content.hero.greeting}
                    onChange={(e) => update((p) => ({ ...p, hero: { ...p.hero, greeting: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>First Name (White)</span>
                  <input
                    className="adm-input"
                    value={content.hero.firstName}
                    onChange={(e) => update((p) => ({ ...p, hero: { ...p.hero, firstName: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Last Name (Cyan)</span>
                  <input
                    className="adm-input"
                    value={content.hero.lastName}
                    onChange={(e) => update((p) => ({ ...p, hero: { ...p.hero, lastName: e.target.value } }))}
                  />
                </label>
              </div>

              <label className="adm-field">
                <span>Rotating Titles (one per line — first title stays visible longest)</span>
                <textarea
                  className="adm-textarea"
                  rows={8}
                  value={content.hero.roles.join('\n')}
                  onChange={(e) =>
                    update((p) => ({
                      ...p,
                      hero: {
                        ...p.hero,
                        roles: e.target.value.split('\n').filter((r) => r.trim().length > 0),
                      },
                    }))
                  }
                />
              </label>

              <div className="adm-row-3">
                {([0, 1, 2] as const).map((li) => (
                  <label key={li} className="adm-field">
                    <span>Hero Bio Line {li + 1}</span>
                    <input
                      className="adm-input"
                      value={content.hero.bioLines[li]}
                      onChange={(e) =>
                        update((p) => {
                          const lines: [string, string, string] = [...p.hero.bioLines];
                          lines[li] = e.target.value;
                          return { ...p, hero: { ...p.hero, bioLines: lines } };
                        })
                      }
                    />
                  </label>
                ))}
              </div>

              <div className="adm-row-2">
                <label className="adm-field">
                  <span>Primary CTA Label</span>
                  <input
                    className="adm-input"
                    value={content.hero.ctaPrimary}
                    onChange={(e) => update((p) => ({ ...p, hero: { ...p.hero, ctaPrimary: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Secondary CTA Label</span>
                  <input
                    className="adm-input"
                    value={content.hero.ctaSecondary}
                    onChange={(e) => update((p) => ({ ...p, hero: { ...p.hero, ctaSecondary: e.target.value } }))}
                  />
                </label>
              </div>

              <h3>Projects Gallery Header Texts</h3>
              <div className="adm-row-3">
                <label className="adm-field">
                  <span>Gallery Title Lead</span>
                  <input
                    className="adm-input"
                    value={content.projectsUi.titleLead}
                    onChange={(e) =>
                      update((p) => ({ ...p, projectsUi: { ...p.projectsUi, titleLead: e.target.value } }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>Gallery Title Accent</span>
                  <input
                    className="adm-input"
                    value={content.projectsUi.titleAccent}
                    onChange={(e) =>
                      update((p) => ({ ...p, projectsUi: { ...p.projectsUi, titleAccent: e.target.value } }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>Explore Button Label</span>
                  <input
                    className="adm-input"
                    value={content.projectsUi.exploreCta}
                    onChange={(e) =>
                      update((p) => ({ ...p, projectsUi: { ...p.projectsUi, exploreCta: e.target.value } }))
                    }
                  />
                </label>
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 3: 3D SCROLL STORIES (LAPTOP HALL, CORRIDOR 5 BEATS, VR)
              ============================================================== */}
          {tab === 'stories' && (
            <div className="adm-section">
              <h2>Laptop Hall Scroll Texts</h2>
              <div className="adm-row-3">
                <label className="adm-field">
                  <span>Beat 1 Top Line</span>
                  <input
                    className="adm-input"
                    value={content.laptopStory.beat1Top}
                    onChange={(e) =>
                      update((p) => ({ ...p, laptopStory: { ...p.laptopStory, beat1Top: e.target.value } }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>Beat 1 Bottom Lead</span>
                  <input
                    className="adm-input"
                    value={content.laptopStory.beat1BottomLead}
                    onChange={(e) =>
                      update((p) => ({ ...p, laptopStory: { ...p.laptopStory, beat1BottomLead: e.target.value } }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>Beat 1 Bottom Cyan</span>
                  <input
                    className="adm-input"
                    value={content.laptopStory.beat1BottomAccent}
                    onChange={(e) =>
                      update((p) => ({ ...p, laptopStory: { ...p.laptopStory, beat1BottomAccent: e.target.value } }))
                    }
                  />
                </label>
              </div>
              <div className="adm-row-3">
                <label className="adm-field">
                  <span>Beat 2 Line 1 Accent</span>
                  <input
                    className="adm-input"
                    value={content.laptopStory.beat2Line1Accent}
                    onChange={(e) =>
                      update((p) => ({ ...p, laptopStory: { ...p.laptopStory, beat2Line1Accent: e.target.value } }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>Beat 2 Line 2</span>
                  <input
                    className="adm-input"
                    value={content.laptopStory.beat2Line2}
                    onChange={(e) =>
                      update((p) => ({ ...p, laptopStory: { ...p.laptopStory, beat2Line2: e.target.value } }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>Beat 2 Line 3 Amber</span>
                  <input
                    className="adm-input"
                    value={content.laptopStory.beat2Line3Accent}
                    onChange={(e) =>
                      update((p) => ({ ...p, laptopStory: { ...p.laptopStory, beat2Line3Accent: e.target.value } }))
                    }
                  />
                </label>
              </div>

              <h2>Corridor 5 Kinetic Beats (Laptop → VR)</h2>
              <div className="adm-row-2">
                <label className="adm-field">
                  <span>Beat 1 (Typewriter Prefix)</span>
                  <input
                    className="adm-input"
                    value={content.corridorStory.beat1Prefix}
                    onChange={(e) =>
                      update((p) => ({ ...p, corridorStory: { ...p.corridorStory, beat1Prefix: e.target.value } }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>Beat 1 (Typewriter Cyan Accent)</span>
                  <input
                    className="adm-input"
                    value={content.corridorStory.beat1Accent}
                    onChange={(e) =>
                      update((p) => ({ ...p, corridorStory: { ...p.corridorStory, beat1Accent: e.target.value } }))
                    }
                  />
                </label>
              </div>

              <h2>VR Rotunda Invitation</h2>
              <div className="adm-row-2">
                <label className="adm-field">
                  <span>VR Title Lead</span>
                  <input
                    className="adm-input"
                    value={content.vrStory.titleLead}
                    onChange={(e) =>
                      update((p) => ({ ...p, vrStory: { ...p.vrStory, titleLead: e.target.value } }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>VR Title Cyan Accent</span>
                  <input
                    className="adm-input"
                    value={content.vrStory.titleAccent}
                    onChange={(e) =>
                      update((p) => ({ ...p, vrStory: { ...p.vrStory, titleAccent: e.target.value } }))
                    }
                  />
                </label>
              </div>
              <div className="adm-row-2">
                <label className="adm-field">
                  <span>VR Subtitle Line 1</span>
                  <input
                    className="adm-input"
                    value={content.vrStory.subLine1}
                    onChange={(e) =>
                      update((p) => ({ ...p, vrStory: { ...p.vrStory, subLine1: e.target.value } }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>VR Subtitle Line 2 (Amber)</span>
                  <input
                    className="adm-input"
                    value={content.vrStory.subLine2Accent}
                    onChange={(e) =>
                      update((p) => ({ ...p, vrStory: { ...p.vrStory, subLine2Accent: e.target.value } }))
                    }
                  />
                </label>
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 4: CLIENTS & PARTNERS
              ============================================================== */}
          {tab === 'clients' && (
            <div className="adm-section">
              <div className="adm-subhead">
                <h2>Clients &amp; Partners ({content.clients.items.length})</h2>
                <button
                  type="button"
                  className="adm-btn adm-btn--primary"
                  onClick={() => {
                    const nextItem: ClientItem = {
                      id: `client-${Date.now()}`,
                      name: 'New Brand',
                      sector: 'Partner',
                      logo: '/logos/clients/jotun.png',
                      surface: 'clean',
                    };
                    update((p) => ({ ...p, clients: { ...p.clients, items: [nextItem, ...p.clients.items] } }));
                  }}
                >
                  + Add Client
                </button>
              </div>

              <div className="adm-row-3">
                <label className="adm-field">
                  <span>Eyebrow</span>
                  <input
                    className="adm-input"
                    value={content.clients.eyebrow}
                    onChange={(e) => update((p) => ({ ...p, clients: { ...p.clients, eyebrow: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Brands Stat</span>
                  <input
                    className="adm-input"
                    value={content.clients.brandsCount}
                    onChange={(e) => update((p) => ({ ...p, clients: { ...p.clients, brandsCount: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Activations Stat</span>
                  <input
                    className="adm-input"
                    value={content.clients.activationsCount}
                    onChange={(e) =>
                      update((p) => ({ ...p, clients: { ...p.clients, activationsCount: e.target.value } }))
                    }
                  />
                </label>
              </div>

              <div className="adm-cards-list">
                {content.clients.items.map((c, idx) => (
                  <div key={c.id} className="adm-item-row">
                    <img src={c.logo} alt={c.name} className="adm-item-row__logo" />
                    <input
                      className="adm-input"
                      value={c.name}
                      onChange={(e) =>
                        update((p) => ({
                          ...p,
                          clients: {
                            ...p.clients,
                            items: p.clients.items.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it)),
                          },
                        }))
                      }
                    />
                    <input
                      className="adm-input"
                      value={c.logo}
                      onChange={(e) =>
                        update((p) => ({
                          ...p,
                          clients: {
                            ...p.clients,
                            items: p.clients.items.map((it, i) => (i === idx ? { ...it, logo: e.target.value } : it)),
                          },
                        }))
                      }
                    />
                    <label className="adm-upload-btn adm-upload-btn--sm">
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) =>
                          handleFileUpload(`cl-${idx}`, e.target.files?.[0], (url) =>
                            update((p) => ({
                              ...p,
                              clients: {
                                ...p.clients,
                                items: p.clients.items.map((it, i) => (i === idx ? { ...it, logo: url } : it)),
                              },
                            }))
                          )
                        }
                      />
                      Upload
                    </label>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger"
                      onClick={() =>
                        update((p) => ({
                          ...p,
                          clients: { ...p.clients, items: p.clients.items.filter((_, i) => i !== idx) },
                        }))
                      }
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 5: SKILLS & TOOLS
              ============================================================== */}
          {tab === 'skills' && (
            <div className="adm-section">
              <div className="adm-subhead">
                <h2>My Skills &amp; Tools ({content.skills.items.length})</h2>
                <button
                  type="button"
                  className="adm-btn adm-btn--primary"
                  onClick={() => {
                    const nextSkill: SkillItem = {
                      name: 'New Tool',
                      logo: '/logos/skills/unity.png',
                      accent: 'cyan',
                    };
                    update((p) => ({ ...p, skills: { ...p.skills, items: [...p.skills.items, nextSkill] } }));
                  }}
                >
                  + Add Skill
                </button>
              </div>

              <label className="adm-field">
                <span>Skills Subtitle</span>
                <input
                  className="adm-input"
                  value={content.skills.subtitle}
                  onChange={(e) => update((p) => ({ ...p, skills: { ...p.skills, subtitle: e.target.value } }))}
                />
              </label>

              <div className="adm-cards-list">
                {content.skills.items.map((sk, idx) => (
                  <div key={`${sk.name}-${idx}`} className="adm-item-row">
                    <img src={sk.logo} alt={sk.name} className="adm-item-row__logo" />
                    <input
                      className="adm-input"
                      value={sk.name}
                      onChange={(e) =>
                        update((p) => ({
                          ...p,
                          skills: {
                            ...p.skills,
                            items: p.skills.items.map((it, i) => (i === idx ? { ...it, name: e.target.value } : it)),
                          },
                        }))
                      }
                    />
                    <input
                      className="adm-input"
                      value={sk.logo}
                      onChange={(e) =>
                        update((p) => ({
                          ...p,
                          skills: {
                            ...p.skills,
                            items: p.skills.items.map((it, i) => (i === idx ? { ...it, logo: e.target.value } : it)),
                          },
                        }))
                      }
                    />
                    <label className="adm-upload-btn adm-upload-btn--sm">
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) =>
                          handleFileUpload(`sk-${idx}`, e.target.files?.[0], (url) =>
                            update((p) => ({
                              ...p,
                              skills: {
                                ...p.skills,
                                items: p.skills.items.map((it, i) => (i === idx ? { ...it, logo: url } : it)),
                              },
                            }))
                          )
                        }
                      />
                      Upload
                    </label>
                    <button
                      type="button"
                      className="adm-btn adm-btn--danger"
                      onClick={() =>
                        update((p) => ({
                          ...p,
                          skills: { ...p.skills, items: p.skills.items.filter((_, i) => i !== idx) },
                        }))
                      }
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 6: ABOUT ME & CAREER TIMELINE
              ============================================================== */}
          {tab === 'about' && (
            <div className="adm-section">
              <h2>About Me &amp; Career Timeline</h2>
              <label className="adm-field">
                <span>Word-by-Word Scroll Bio Paragraph</span>
                <textarea
                  className="adm-textarea"
                  rows={4}
                  value={content.about.bio}
                  onChange={(e) => update((p) => ({ ...p, about: { ...p.about, bio: e.target.value } }))}
                />
              </label>

              <div className="adm-row-3">
                <label className="adm-field">
                  <span>Stat 1 Title</span>
                  <input
                    className="adm-input"
                    value={content.about.stat1Title}
                    onChange={(e) => update((p) => ({ ...p, about: { ...p.about, stat1Title: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Stat 2 Title</span>
                  <input
                    className="adm-input"
                    value={content.about.stat2Title}
                    onChange={(e) => update((p) => ({ ...p, about: { ...p.about, stat2Title: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Stat 3 Title</span>
                  <input
                    className="adm-input"
                    value={content.about.stat3Title}
                    onChange={(e) => update((p) => ({ ...p, about: { ...p.about, stat3Title: e.target.value } }))}
                  />
                </label>
              </div>

              <div className="adm-subhead">
                <h3>Career Milestones ({content.about.milestones.length})</h3>
                <button
                  type="button"
                  className="adm-btn adm-btn--primary"
                  onClick={() => {
                    const m: CareerMilestoneItem = {
                      id: `ms-${Date.now()}`,
                      role: 'New Role',
                      org: 'Company',
                      date: '2026',
                      desc: 'Key responsibilities and achievements.',
                      logo: '/logos/exp/artech.png',
                      accent: 'cyan',
                    };
                    update((p) => ({
                      ...p,
                      about: { ...p.about, milestones: [m, ...p.about.milestones] },
                    }));
                  }}
                >
                  + Add Milestone
                </button>
              </div>

              <div className="adm-cards-list">
                {content.about.milestones.map((m, idx) => (
                  <div key={m.id} className="adm-milestone-box">
                    <div className="adm-row-3">
                      <input
                        className="adm-input"
                        value={m.role}
                        onChange={(e) =>
                          update((p) => ({
                            ...p,
                            about: {
                              ...p.about,
                              milestones: p.about.milestones.map((it, i) =>
                                i === idx ? { ...it, role: e.target.value } : it
                              ),
                            },
                          }))
                        }
                      />
                      <input
                        className="adm-input"
                        value={m.org}
                        onChange={(e) =>
                          update((p) => ({
                            ...p,
                            about: {
                              ...p.about,
                              milestones: p.about.milestones.map((it, i) =>
                                i === idx ? { ...it, org: e.target.value } : it
                              ),
                            },
                          }))
                        }
                      />
                      <input
                        className="adm-input"
                        value={m.date}
                        onChange={(e) =>
                          update((p) => ({
                            ...p,
                            about: {
                              ...p.about,
                              milestones: p.about.milestones.map((it, i) =>
                                i === idx ? { ...it, date: e.target.value } : it
                              ),
                            },
                          }))
                        }
                      />
                    </div>
                    <div className="adm-row-2">
                      <input
                        className="adm-input"
                        value={m.desc}
                        onChange={(e) =>
                          update((p) => ({
                            ...p,
                            about: {
                              ...p.about,
                              milestones: p.about.milestones.map((it, i) =>
                                i === idx ? { ...it, desc: e.target.value } : it
                              ),
                            },
                          }))
                        }
                      />
                      <div className="adm-inline-ops">
                        <label className="adm-upload-btn adm-upload-btn--sm">
                          <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={(e) =>
                              handleFileUpload(`ms-${idx}`, e.target.files?.[0], (url) =>
                                update((p) => ({
                                  ...p,
                                  about: {
                                    ...p.about,
                                    milestones: p.about.milestones.map((it, i) =>
                                      i === idx ? { ...it, logo: url } : it
                                    ),
                                  },
                                }))
                              )
                            }
                          />
                          Upload Logo
                        </label>
                        <button
                          type="button"
                          className="adm-btn adm-btn--danger"
                          onClick={() =>
                            update((p) => ({
                              ...p,
                              about: {
                                ...p.about,
                                milestones: p.about.milestones.filter((_, i) => i !== idx),
                              },
                            }))
                          }
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 7: BEHANCE & GITHUB
              ============================================================== */}
          {tab === 'behance_github' && (
            <div className="adm-section">
              <h2>Another Side of Mahmoud (Behance)</h2>
              <div className="adm-row-2">
                <label className="adm-field">
                  <span>Headline Top</span>
                  <input
                    className="adm-input"
                    value={content.behance.titleTop}
                    onChange={(e) => update((p) => ({ ...p, behance: { ...p.behance, titleTop: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Headline Orange Name</span>
                  <input
                    className="adm-input"
                    value={content.behance.titleName}
                    onChange={(e) => update((p) => ({ ...p, behance: { ...p.behance, titleName: e.target.value } }))}
                  />
                </label>
              </div>
              <div className="adm-row-2">
                <label className="adm-field">
                  <span>Behance URL</span>
                  <input
                    className="adm-input"
                    value={content.behance.portfolioUrl}
                    onChange={(e) =>
                      update((p) => ({ ...p, behance: { ...p.behance, portfolioUrl: e.target.value } }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>Disciplines</span>
                  <input
                    className="adm-input"
                    value={content.behance.disciplines}
                    onChange={(e) =>
                      update((p) => ({ ...p, behance: { ...p.behance, disciplines: e.target.value } }))
                    }
                  />
                </label>
              </div>

              <h2>GitHub Contributions</h2>
              <div className="adm-row-3">
                <label className="adm-field">
                  <span>GitHub Username</span>
                  <input
                    className="adm-input"
                    value={content.github.username}
                    onChange={(e) => update((p) => ({ ...p, github: { ...p.github, username: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>GitHub Profile URL</span>
                  <input
                    className="adm-input"
                    value={content.github.profileUrl}
                    onChange={(e) => update((p) => ({ ...p, github: { ...p.github, profileUrl: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Subtitle</span>
                  <input
                    className="adm-input"
                    value={content.github.subtitle}
                    onChange={(e) => update((p) => ({ ...p, github: { ...p.github, subtitle: e.target.value } }))}
                  />
                </label>
              </div>
            </div>
          )}

          {/* ==============================================================
              TAB 8: CONTACT & FOOTER
              ============================================================== */}
          {tab === 'contact' && (
            <div className="adm-section">
              <h2>Contact &amp; Final Station</h2>
              <div className="adm-row-2">
                <label className="adm-field">
                  <span>Eyebrow Label</span>
                  <input
                    className="adm-input"
                    value={content.contact.eyebrow}
                    onChange={(e) => update((p) => ({ ...p, contact: { ...p.contact, eyebrow: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Availability Status</span>
                  <input
                    className="adm-input"
                    value={content.contact.availability}
                    onChange={(e) =>
                      update((p) => ({ ...p, contact: { ...p.contact, availability: e.target.value } }))
                    }
                  />
                </label>
              </div>
              <div className="adm-row-2">
                <label className="adm-field">
                  <span>Headline Line 1</span>
                  <input
                    className="adm-input"
                    value={content.contact.titleLine1}
                    onChange={(e) => update((p) => ({ ...p, contact: { ...p.contact, titleLine1: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Headline Line 2 (Accent)</span>
                  <input
                    className="adm-input"
                    value={content.contact.titleLine2}
                    onChange={(e) => update((p) => ({ ...p, contact: { ...p.contact, titleLine2: e.target.value } }))}
                  />
                </label>
              </div>

              <label className="adm-field">
                <span>Intro Paragraph</span>
                <textarea
                  className="adm-textarea"
                  rows={3}
                  value={content.contact.intro}
                  onChange={(e) => update((p) => ({ ...p, contact: { ...p.contact, intro: e.target.value } }))}
                />
              </label>

              <div className="adm-row-2">
                <label className="adm-field">
                  <span>Email (Contact Form Recipient)</span>
                  <input
                    className="adm-input"
                    value={content.contact.email}
                    onChange={(e) => update((p) => ({ ...p, contact: { ...p.contact, email: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Web3Forms Access Key (Free Instant Email Delivery)</span>
                  <input
                    className="adm-input"
                    placeholder="Paste free key from web3forms.com"
                    value={content.contact.web3formsKey || ''}
                    onChange={(e) =>
                      update((p) => ({ ...p, contact: { ...p.contact, web3formsKey: e.target.value } }))
                    }
                  />
                </label>
              </div>
              <div className="adm-row-2">
                <label className="adm-field">
                  <span>Location</span>
                  <input
                    className="adm-input"
                    value={content.contact.location}
                    onChange={(e) => update((p) => ({ ...p, contact: { ...p.contact, location: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Response Time</span>
                  <input
                    className="adm-input"
                    value={content.contact.responseTime}
                    onChange={(e) =>
                      update((p) => ({ ...p, contact: { ...p.contact, responseTime: e.target.value } }))
                    }
                  />
                </label>
              </div>

              <h3>Social Links</h3>
              <div className="adm-row-2">
                <label className="adm-field">
                  <span>GitHub URL</span>
                  <input
                    className="adm-input"
                    value={content.contact.githubUrl}
                    onChange={(e) => update((p) => ({ ...p, contact: { ...p.contact, githubUrl: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>LinkedIn URL</span>
                  <input
                    className="adm-input"
                    value={content.contact.linkedinUrl}
                    onChange={(e) =>
                      update((p) => ({ ...p, contact: { ...p.contact, linkedinUrl: e.target.value } }))
                    }
                  />
                </label>
              </div>
              <div className="adm-row-3">
                <label className="adm-field">
                  <span>Behance URL</span>
                  <input
                    className="adm-input"
                    value={content.contact.behanceUrl}
                    onChange={(e) => update((p) => ({ ...p, contact: { ...p.contact, behanceUrl: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Facebook URL</span>
                  <input
                    className="adm-input"
                    value={content.contact.facebookUrl || ''}
                    onChange={(e) =>
                      update((p) => ({ ...p, contact: { ...p.contact, facebookUrl: e.target.value } }))
                    }
                  />
                </label>
                <label className="adm-field">
                  <span>Instagram URL</span>
                  <input
                    className="adm-input"
                    value={content.contact.instagramUrl || ''}
                    onChange={(e) =>
                      update((p) => ({ ...p, contact: { ...p.contact, instagramUrl: e.target.value } }))
                    }
                  />
                </label>
              </div>

              <h3>Footer</h3>
              <div className="adm-row-2">
                <label className="adm-field">
                  <span>Copyright Text</span>
                  <input
                    className="adm-input"
                    value={content.contact.copyright}
                    onChange={(e) => update((p) => ({ ...p, contact: { ...p.contact, copyright: e.target.value } }))}
                  />
                </label>
                <label className="adm-field">
                  <span>Credit Name</span>
                  <input
                    className="adm-input"
                    value={content.contact.creditName}
                    onChange={(e) =>
                      update((p) => ({ ...p, contact: { ...p.contact, creditName: e.target.value } }))
                    }
                  />
                </label>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
