import { useState, useEffect, useCallback } from "react";

const ASSET_TYPES = [
  "Video Animation",
  "Footage",
  "Social Media",
  "Motion Graphics",
  "3D Animation",
  "GIF/Micro-animation",
  "Presentation",
  "Other",
];

const PRIORITIES = ["high", "medium", "low"];

const PRIORITY_CONFIG = {
  high: { label: "High", color: "#FF4D4F", bg: "rgba(255,77,79,0.1)", icon: "▲" },
  medium: { label: "Medium", color: "#FAAD14", bg: "rgba(250,173,20,0.1)", icon: "◆" },
  low: { label: "Low", color: "#52C41A", bg: "rgba(82,196,26,0.1)", icon: "▼" },
};

const EMPTY_REQUEST = {
  project: "",
  client: "",
  deadline: "",
  assetType: "Video Animation",
  priority: "medium",
  notes: "",
};

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function getDaysUntil(dateStr) {
  if (!dateStr) return null;
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + "T00:00:00");
  return Math.ceil((target - now) / (1000 * 60 * 60 * 24));
}

function DeadlineBadge({ deadline }) {
  if (!deadline) return <span style={{ color: "#8B8FA3", fontSize: 12 }}>No deadline</span>;
  const days = getDaysUntil(deadline);
  let color = "#8B8FA3";
  let text = "";
  if (days < 0) { color = "#FF4D4F"; text = `${Math.abs(days)}d overdue`; }
  else if (days === 0) { color = "#FF4D4F"; text = "Today!"; }
  else if (days <= 2) { color = "#FF7A45"; text = `${days}d left`; }
  else if (days <= 7) { color = "#FAAD14"; text = `${days}d left`; }
  else { color = "#8B8FA3"; text = `${days}d left`; }
  return (
    <span style={{ color, fontSize: 12, fontWeight: 600, fontFamily: "'JetBrains Mono', monospace" }}>
      {text}
    </span>
  );
}

function PriorityPill({ priority }) {
  const p = PRIORITY_CONFIG[priority];
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      padding: "2px 8px", borderRadius: 4, fontSize: 11, fontWeight: 700,
      color: p.color, background: p.bg, letterSpacing: "0.04em", textTransform: "uppercase",
    }}>
      {p.icon} {p.label}
    </span>
  );
}

/* Modal — only closes via the X button, NOT by clicking backdrop */
function Modal({ open, onClose, children }) {
  if (!open) return null;
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(10,10,15,0.6)", backdropFilter: "blur(4px)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000,
      animation: "fadeIn 0.15s ease",
    }}>
      <div style={{
        background: "#1A1B23", border: "1px solid rgba(255,255,255,0.06)", borderRadius: 12,
        width: "100%", maxWidth: 480, maxHeight: "90vh", overflowY: "auto",
        boxShadow: "0 24px 80px rgba(0,0,0,0.5)", position: "relative",
      }}>
        <button onClick={onClose} title="Close" style={{
          position: "sticky", top: 0, float: "right", margin: "12px 12px 0 0",
          width: 32, height: 32, borderRadius: 8, border: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(255,255,255,0.04)", color: "#8B8FA3", cursor: "pointer",
          fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center",
          zIndex: 2, transition: "all 0.15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,77,79,0.12)"; e.currentTarget.style.color = "#FF4D4F"; e.currentTarget.style.borderColor = "rgba(255,77,79,0.2)"; }}
          onMouseLeave={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; e.currentTarget.style.color = "#8B8FA3"; e.currentTarget.style.borderColor = "rgba(255,255,255,0.08)"; }}
        >✕</button>
        <div style={{ padding: "20px 28px 28px" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{
        display: "block", fontSize: 11, fontWeight: 700, color: "#8B8FA3",
        textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 6,
      }}>{label}</label>
      {children}
    </div>
  );
}

const inputStyle = {
  width: "100%", boxSizing: "border-box", padding: "10px 12px", borderRadius: 6,
  border: "1px solid rgba(255,255,255,0.08)", background: "rgba(255,255,255,0.04)",
  color: "#E8E9ED", fontSize: 14, fontFamily: "'DM Sans', sans-serif", outline: "none",
  transition: "border-color 0.15s",
};

function RequestForm({ initial, onSave, onCancel, title }) {
  const [form, setForm] = useState(initial);
  const update = (k, v) => setForm(prev => ({ ...prev, [k]: v }));

  return (
    <div>
      <h3 style={{ margin: "0 0 20px", fontSize: 18, fontWeight: 700, color: "#E8E9ED" }}>{title}</h3>
      <FormField label="Project Name">
        <input style={inputStyle} value={form.project} onChange={e => update("project", e.target.value)}
          placeholder="e.g. Q2 Brand Campaign" autoFocus />
      </FormField>
      <FormField label="Client / Stakeholder">
        <input style={inputStyle} value={form.client} onChange={e => update("client", e.target.value)}
          placeholder="e.g. Sarah — Marketing Team" />
      </FormField>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
        <FormField label="Deadline">
          <input type="date" style={{ ...inputStyle, colorScheme: "dark" }} value={form.deadline}
            onChange={e => update("deadline", e.target.value)} />
        </FormField>
        <FormField label="Priority">
          <div style={{ display: "flex", gap: 6 }}>
            {PRIORITIES.map(p => (
              <button key={p} onClick={() => update("priority", p)} style={{
                flex: 1, padding: "9px 0", borderRadius: 6, border: "1px solid",
                borderColor: form.priority === p ? PRIORITY_CONFIG[p].color : "rgba(255,255,255,0.08)",
                background: form.priority === p ? PRIORITY_CONFIG[p].bg : "transparent",
                color: form.priority === p ? PRIORITY_CONFIG[p].color : "#8B8FA3",
                fontSize: 12, fontWeight: 700, cursor: "pointer", textTransform: "uppercase",
                transition: "all 0.15s",
              }}>
                {PRIORITY_CONFIG[p].icon} {p}
              </button>
            ))}
          </div>
        </FormField>
      </div>
      <FormField label="Asset Type">
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {ASSET_TYPES.map(a => (
            <button key={a} onClick={() => update("assetType", a)} style={{
              padding: "6px 12px", borderRadius: 6, fontSize: 12, fontWeight: 600, cursor: "pointer",
              border: "1px solid", transition: "all 0.15s",
              borderColor: form.assetType === a ? "#4F7CFF" : "rgba(255,255,255,0.08)",
              background: form.assetType === a ? "rgba(79,124,255,0.12)" : "transparent",
              color: form.assetType === a ? "#4F7CFF" : "#8B8FA3",
            }}>
              {a}
            </button>
          ))}
        </div>
      </FormField>
      <FormField label="Notes (optional)">
        <textarea style={{ ...inputStyle, minHeight: 60, resize: "vertical" }} value={form.notes}
          onChange={e => update("notes", e.target.value)} placeholder="Any extra context..." />
      </FormField>
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <button onClick={onCancel} style={{
          padding: "10px 20px", borderRadius: 6, border: "1px solid rgba(255,255,255,0.08)",
          background: "transparent", color: "#8B8FA3", fontSize: 13, fontWeight: 600, cursor: "pointer",
        }}>Cancel</button>
        <button onClick={() => { if (form.project.trim() && form.client.trim()) onSave(form); }} style={{
          padding: "10px 24px", borderRadius: 6, border: "none",
          background: form.project.trim() && form.client.trim() ? "#4F7CFF" : "rgba(79,124,255,0.3)",
          color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", transition: "background 0.15s",
        }}>Save Request</button>
      </div>
    </div>
  );
}

function RequestCard({ req, onEdit, onDelete, onArchive, isDone }) {
  const days = getDaysUntil(req.deadline);
  const isUrgent = !isDone && days !== null && days <= 2;

  return (
    <div style={{
      background: isUrgent ? "rgba(255,77,79,0.04)" : "rgba(255,255,255,0.02)",
      border: `1px solid ${isUrgent ? "rgba(255,77,79,0.15)" : "rgba(255,255,255,0.05)"}`,
      borderRadius: 10, padding: "16px 18px", transition: "all 0.2s", cursor: "default",
      borderLeft: `3px solid ${isDone ? "#52C41A" : PRIORITY_CONFIG[req.priority].color}`,
      opacity: isDone ? 0.7 : 1,
    }}
      onMouseEnter={e => { e.currentTarget.style.background = "rgba(255,255,255,0.04)"; }}
      onMouseLeave={e => { e.currentTarget.style.background = isUrgent ? "rgba(255,77,79,0.04)" : "rgba(255,255,255,0.02)"; }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontSize: 15, fontWeight: 700, color: "#E8E9ED", marginBottom: 3,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
            textDecoration: isDone ? "line-through" : "none",
          }}>
            {req.project}
          </div>
          <div style={{ fontSize: 13, color: "#8B8FA3" }}>{req.client}</div>
        </div>
        <div style={{ display: "flex", gap: 4, marginLeft: 8, flexShrink: 0 }}>
          {!isDone && (
            <button onClick={() => onArchive(req.id)} title="Mark as Done" style={{
              width: 28, height: 28, borderRadius: 6, border: "none",
              background: "rgba(82,196,26,0.08)", color: "#52C41A", cursor: "pointer", fontSize: 14,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>✓</button>
          )}
          {isDone && (
            <button onClick={() => onArchive(req.id)} title="Restore to active" style={{
              width: 28, height: 28, borderRadius: 6, border: "none",
              background: "rgba(79,124,255,0.08)", color: "#4F7CFF", cursor: "pointer", fontSize: 13,
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>↩</button>
          )}
          <button onClick={() => onEdit(req)} title="Edit" style={{
            width: 28, height: 28, borderRadius: 6, border: "none",
            background: "rgba(255,255,255,0.04)", color: "#8B8FA3", cursor: "pointer", fontSize: 13,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>✎</button>
          <button onClick={() => onDelete(req.id)} title="Delete" style={{
            width: 28, height: 28, borderRadius: 6, border: "none",
            background: "rgba(255,77,79,0.06)", color: "#FF4D4F", cursor: "pointer", fontSize: 13,
            display: "flex", alignItems: "center", justifyContent: "center",
          }}>✕</button>
        </div>
      </div>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", marginBottom: req.notes ? 10 : 0 }}>
        <PriorityPill priority={req.priority} />
        <span style={{
          fontSize: 11, fontWeight: 600, color: "#4F7CFF", background: "rgba(79,124,255,0.08)",
          padding: "2px 8px", borderRadius: 4,
        }}>{req.assetType}</span>
        <DeadlineBadge deadline={req.deadline} />
      </div>

      {req.notes && (
        <div style={{ fontSize: 12, color: "#6B6F80", lineHeight: 1.4, marginTop: 8, fontStyle: "italic" }}>
          {req.notes}
        </div>
      )}
    </div>
  );
}

function PriorityLane({ priority, items, onEdit, onDelete, onArchive }) {
  const cfg = PRIORITY_CONFIG[priority];
  return (
    <div>
      <div style={{
        padding: "10px 14px", marginBottom: 10, borderRadius: 8,
        background: cfg.bg, display: "flex", justifyContent: "space-between",
        alignItems: "center", borderLeft: `3px solid ${cfg.color}`,
      }}>
        <span style={{ fontSize: 13, fontWeight: 700, color: cfg.color, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          {cfg.icon} {cfg.label} Priority
        </span>
        <span style={{
          fontSize: 12, fontWeight: 700, color: cfg.color, background: "rgba(255,255,255,0.06)",
          padding: "2px 8px", borderRadius: 4, fontFamily: "'JetBrains Mono', monospace",
        }}>{items.length}</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {items.length === 0 ? (
          <div style={{ padding: "24px 0", textAlign: "center", fontSize: 12, color: "#50536B" }}>
            No {cfg.label.toLowerCase()} priority requests
          </div>
        ) : items.map(r => (
          <RequestCard key={r.id} req={r} onEdit={onEdit} onDelete={onDelete} onArchive={onArchive} isDone={false} />
        ))}
      </div>
    </div>
  );
}

export default function MotionPMDashboard() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [tab, setTab] = useState("active");
  const [search, setSearch] = useState("");
  const [view, setView] = useState("board");

  useEffect(() => {
    (async () => {
      try {
        const result = await window.storage.get("motion-requests");
        if (result?.value) setRequests(JSON.parse(result.value));
      } catch (e) { console.log("Starting fresh"); }
      setLoading(false);
    })();
  }, []);

  const saveRequests = useCallback(async (reqs) => {
    setRequests(reqs);
    try { await window.storage.set("motion-requests", JSON.stringify(reqs)); }
    catch (e) { console.error("Save failed:", e); }
  }, []);

  const addRequest = (form) => {
    saveRequests([{ ...form, id: generateId(), done: false, createdAt: new Date().toISOString() }, ...requests]);
    setModalOpen(false);
  };

  const updateRequest = (form) => {
    saveRequests(requests.map(r => r.id === editing.id ? { ...r, ...form } : r));
    setEditing(null);
    setModalOpen(false);
  };

  const deleteRequest = (id) => saveRequests(requests.filter(r => r.id !== id));

  const toggleDone = (id) => {
    saveRequests(requests.map(r => r.id === id ? { ...r, done: !r.done, doneAt: !r.done ? new Date().toISOString() : null } : r));
  };

  const closeModal = () => { setModalOpen(false); setEditing(null); };

  const activeRequests = requests.filter(r => !r.done);
  const doneRequests = requests.filter(r => r.done).sort((a, b) => new Date(b.doneAt || 0) - new Date(a.doneAt || 0));

  const filterBySearch = (list) => {
    if (!search) return list;
    const s = search.toLowerCase();
    return list.filter(r => r.project.toLowerCase().includes(s) || r.client.toLowerCase().includes(s));
  };

  const filteredActive = filterBySearch(activeRequests);
  const filteredDone = filterBySearch(doneRequests);

  const sortByDeadline = (list) => [...list].sort((a, b) => {
    if (a.deadline && b.deadline) return new Date(a.deadline) - new Date(b.deadline);
    if (a.deadline) return -1;
    if (b.deadline) return 1;
    return 0;
  });

  const highItems = sortByDeadline(filteredActive.filter(r => r.priority === "high"));
  const mediumItems = sortByDeadline(filteredActive.filter(r => r.priority === "medium"));
  const lowItems = sortByDeadline(filteredActive.filter(r => r.priority === "low"));
  const sortedActive = [...highItems, ...mediumItems, ...lowItems];

  const urgentCount = activeRequests.filter(r => {
    const d = getDaysUntil(r.deadline);
    return d !== null && d <= 2;
  }).length;

  const onEdit = (req) => { setEditing(req); setModalOpen(true); };

  if (loading) {
    return (
      <div style={{ minHeight: "100vh", background: "#111218", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ color: "#8B8FA3", fontSize: 14 }}>Loading...</div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: "100vh", background: "#111218", color: "#E8E9ED",
      fontFamily: "'DM Sans', sans-serif", padding: "0 0 40px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@500;700&display=swap');
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
        @keyframes slideUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.08); border-radius: 3px; }
        input:focus, textarea:focus { border-color: rgba(79,124,255,0.5) !important; }
      `}</style>

      {/* HEADER */}
      <div style={{
        padding: "24px 28px 20px", borderBottom: "1px solid rgba(255,255,255,0.05)",
        background: "rgba(255,255,255,0.01)",
      }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{
              margin: 0, fontSize: 22, fontWeight: 700, letterSpacing: "-0.02em",
              background: "linear-gradient(135deg, #E8E9ED, #8B8FA3)", WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}>
              Motion Requests
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#6B6F80" }}>
              {activeRequests.length} active · {doneRequests.length} archived
              {urgentCount > 0 && <span style={{ color: "#FF4D4F", fontWeight: 700 }}> · {urgentCount} urgent</span>}
            </p>
          </div>
          <button onClick={() => { setEditing(null); setModalOpen(true); }} style={{
            padding: "10px 20px", borderRadius: 8, border: "none", background: "#4F7CFF",
            color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", display: "flex",
            alignItems: "center", gap: 6, transition: "background 0.15s",
          }}
            onMouseEnter={e => e.currentTarget.style.background = "#3D6AE8"}
            onMouseLeave={e => e.currentTarget.style.background = "#4F7CFF"}
          >
            <span style={{ fontSize: 16 }}>+</span> New Request
          </button>
        </div>

        {/* TOOLBAR */}
        <div style={{ display: "flex", gap: 8, marginTop: 16, flexWrap: "wrap", alignItems: "center" }}>
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search projects or clients..."
            style={{
              ...inputStyle, width: 220, padding: "8px 12px", fontSize: 13,
              background: "rgba(255,255,255,0.03)", borderColor: "rgba(255,255,255,0.06)",
            }} />

          <div style={{ display: "flex", gap: 3, background: "rgba(255,255,255,0.03)", borderRadius: 6, padding: 3 }}>
            <button onClick={() => setTab("active")} style={{
              padding: "5px 14px", borderRadius: 4, border: "none", fontSize: 12, fontWeight: 600,
              cursor: "pointer", transition: "all 0.15s",
              background: tab === "active" ? "rgba(79,124,255,0.15)" : "transparent",
              color: tab === "active" ? "#4F7CFF" : "#6B6F80",
            }}>Active ({activeRequests.length})</button>
            <button onClick={() => setTab("done")} style={{
              padding: "5px 14px", borderRadius: 4, border: "none", fontSize: 12, fontWeight: 600,
              cursor: "pointer", transition: "all 0.15s",
              background: tab === "done" ? "rgba(82,196,26,0.15)" : "transparent",
              color: tab === "done" ? "#52C41A" : "#6B6F80",
            }}>Done ({doneRequests.length})</button>
          </div>

          {tab === "active" && (
            <div style={{ display: "flex", gap: 3, background: "rgba(255,255,255,0.03)", borderRadius: 6, padding: 3, marginLeft: "auto" }}>
              <button onClick={() => setView("board")} style={{
                padding: "5px 10px", borderRadius: 4, border: "none", fontSize: 11, fontWeight: 600, cursor: "pointer",
                background: view === "board" ? "rgba(79,124,255,0.15)" : "transparent",
                color: view === "board" ? "#4F7CFF" : "#6B6F80",
              }}>▦ Board</button>
              <button onClick={() => setView("list")} style={{
                padding: "5px 10px", borderRadius: 4, border: "none", fontSize: 11, fontWeight: 600, cursor: "pointer",
                background: view === "list" ? "rgba(79,124,255,0.15)" : "transparent",
                color: view === "list" ? "#4F7CFF" : "#6B6F80",
              }}>☰ List</button>
            </div>
          )}
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ padding: "20px 28px" }}>
        {tab === "active" && (
          filteredActive.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#6B6F80" }}>
              <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.4 }}>📋</div>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>
                {activeRequests.length === 0 ? "No active requests" : "No matching requests"}
              </div>
              <div style={{ fontSize: 13 }}>
                {activeRequests.length === 0 ? "Click '+ New Request' to add your first one" : "Try adjusting your search"}
              </div>
            </div>
          ) : view === "board" ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, minHeight: 300 }}>
              <PriorityLane priority="high" items={highItems} onEdit={onEdit} onDelete={deleteRequest} onArchive={toggleDone} />
              <PriorityLane priority="medium" items={mediumItems} onEdit={onEdit} onDelete={deleteRequest} onArchive={toggleDone} />
              <PriorityLane priority="low" items={lowItems} onEdit={onEdit} onDelete={deleteRequest} onArchive={toggleDone} />
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {sortedActive.map((r, i) => (
                <div key={r.id} style={{ animation: `slideUp 0.2s ease ${i * 0.03}s both` }}>
                  <RequestCard req={r} onEdit={onEdit} onDelete={deleteRequest} onArchive={toggleDone} isDone={false} />
                </div>
              ))}
            </div>
          )
        )}

        {tab === "done" && (
          filteredDone.length === 0 ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#6B6F80" }}>
              <div style={{ fontSize: 40, marginBottom: 12, opacity: 0.4 }}>✓</div>
              <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>No completed requests yet</div>
              <div style={{ fontSize: 13 }}>Requests you mark as done will appear here</div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {filteredDone.map((r, i) => (
                <div key={r.id} style={{ animation: `slideUp 0.2s ease ${i * 0.03}s both` }}>
                  <RequestCard req={r} onEdit={onEdit} onDelete={deleteRequest} onArchive={toggleDone} isDone={true} />
                </div>
              ))}
            </div>
          )
        )}
      </div>

      {/* MODAL — only closes via X button */}
      <Modal open={modalOpen} onClose={closeModal}>
        <RequestForm
          initial={editing ? { project: editing.project, client: editing.client, deadline: editing.deadline, assetType: editing.assetType, priority: editing.priority, notes: editing.notes } : { ...EMPTY_REQUEST }}
          onSave={editing ? updateRequest : addRequest}
          onCancel={closeModal}
          title={editing ? "Edit Request" : "New Request"}
        />
      </Modal>
    </div>
  );
}
