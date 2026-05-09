import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./styles/common.css";
import "./styles/dashboard.css";

const API = "http://localhost:8000/api";

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState("fr");
  const [tab, setTab] = useState("stats");
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newCategory, setNewCategory] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [roleModal, setRoleModal] = useState(null);
  const [selectedRole, setSelectedRole] = useState("ROLE_USER");

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Accept: "application/json" };

  const t = {
    fr: {
      title: "Administration",
      stats: "Statistiques",
      users: "Utilisateurs",
      categories: "Catégories",
      totalUsers: "Utilisateurs",
      totalResources: "Ressources",
      totalViews: "Vues totales",
      totalFavorites: "Favoris totaux",
      exportCSV: "Exporter CSV",
      email: "Email",
      name: "Nom",
      role: "Rôle",
      status: "Statut",
      actions: "Actions",
      active: "Actif",
      inactive: "Inactif",
      activate: "Activer",
      deactivate: "Désactiver",
      changeRole: "Changer le rôle",
      confirm: "Confirmer",
      cancel: "Annuler",
      addCategory: "Ajouter une catégorie",
      categoryName: "Nom de la catégorie",
      add: "Ajouter",
      delete: "Supprimer",
      noUsers: "Aucun utilisateur.",
      noCategories: "Aucune catégorie.",
      required: "Champ obligatoire.",
      back: "← Retour",
    },
    en: {
      title: "Administration",
      stats: "Statistics",
      users: "Users",
      categories: "Categories",
      totalUsers: "Users",
      totalResources: "Resources",
      totalViews: "Total views",
      totalFavorites: "Total favorites",
      exportCSV: "Export CSV",
      email: "Email",
      name: "Name",
      role: "Role",
      status: "Status",
      actions: "Actions",
      active: "Active",
      inactive: "Inactive",
      activate: "Activate",
      deactivate: "Deactivate",
      changeRole: "Change role",
      confirm: "Confirm",
      cancel: "Cancel",
      addCategory: "Add a category",
      categoryName: "Category name",
      add: "Add",
      delete: "Delete",
      noUsers: "No users.",
      noCategories: "No categories.",
      required: "Required field.",
      back: "← Back",
    },
  }[language];

  useEffect(() => {
    if (!token) { navigate("/login"); return; }
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, catsRes] = await Promise.all([
        fetch(`${API}/admin/stats`, { headers }),
        fetch(`${API}/admin/users`, { headers }),
        fetch(`${API}/categories`, { headers: { ...headers, Accept: "application/ld+json" } }),
      ]);
      setStats(await statsRes.json());
      setUsers(await usersRes.json());
      const catsData = await catsRes.json();
      setCategories(catsData["member"] || catsData["hydra:member"] || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const toggleUserStatus = async (userId, currentStatus) => {
    await fetch(`${API}/admin/users/${userId}/toggle-status`, { method: "PATCH", headers });
    setUsers(users.map((u) => u.id === userId ? { ...u, status: !currentStatus } : u));
  };

  const changeRole = async () => {
    if (!roleModal) return;
    await fetch(`${API}/admin/users/${roleModal.id}/role`, {
      method: "PATCH", headers,
      body: JSON.stringify({ role: selectedRole }),
    });
    setUsers(users.map((u) => u.id === roleModal.id ? { ...u, roles: [selectedRole, "ROLE_USER"] } : u));
    setRoleModal(null);
  };

  const addCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.trim()) { setCategoryError(t.required); return; }
    const res = await fetch(`${API}/categories`, {
      method: "POST",
      headers: { ...headers, Accept: "application/ld+json" },
      body: JSON.stringify({ name: newCategory }),
    });
    if (res.ok) {
      setNewCategory("");
      setCategoryError("");
      loadAll();
    }
  };

  const deleteCategory = async (id) => {
    await fetch(`${API}/categories/${id}`, { method: "DELETE", headers });
    setCategories(categories.filter((c) => c.id !== id));
  };

  const exportCSV = () => {
    window.open(`${API}/admin/stats/export?token=${token}`, "_blank");
  };

  const getRoleLabel = (roles) => {
    if (roles?.includes("ROLE_SUPER_ADMIN")) return { label: "Super Admin", cls: "role-super" };
    if (roles?.includes("ROLE_ADMIN"))       return { label: "Admin",       cls: "role-admin" };
    if (roles?.includes("ROLE_MODERATOR"))   return { label: "Modérateur",  cls: "role-moderator" };
    return { label: "Citoyen", cls: "role-user" };
  };

  return (
    <div className="page">
      <header className="navbar">
        <div className="logo">(Re)Sources Relationnelles</div>
        <div className="nav-buttons">
          <a href="/account">{language === "fr" ? "Mon compte" : "My account"}</a>
          <a href="/moderator">{language === "fr" ? "Modération" : "Moderation"}</a>
          <div className={`switch ${language === "en" ? "active" : ""}`}
               onClick={() => setLanguage(language === "fr" ? "en" : "fr")}>
            <div className="circle"></div>
            <span>{language === "fr" ? "FR" : "EN"}</span>
          </div>
        </div>
      </header>

      <main className="dashboard-main" id="main-content">
        <h1 className="dashboard-title">{t.title}</h1>

        {/* TABS */}
        <div className="dashboard-tabs" role="tablist">
          {[
            { id: "stats",      label: t.stats },
            { id: "users",      label: `${t.users} (${users.length})` },
            { id: "categories", label: `${t.categories} (${categories.length})` },
          ].map((tab_) => (
            <button key={tab_.id} role="tab" aria-selected={tab === tab_.id}
              className={`tab-btn ${tab === tab_.id ? "active" : ""}`}
              onClick={() => setTab(tab_.id)}>
              {tab_.label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="dashboard-loading"><div className="spinner"></div></div>
        ) : (
          <>
            {/* STATISTIQUES */}
            {tab === "stats" && stats && (
              <section aria-label={t.stats}>
                <div className="stats-grid">
                  <div className="stat-card">
                    <span className="stat-value">{stats.totalUsers}</span>
                    <span className="stat-label">{t.totalUsers}</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-value">{stats.totalResources}</span>
                    <span className="stat-label">{t.totalResources}</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-value">{stats.totalViews}</span>
                    <span className="stat-label">{t.totalViews}</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-value">{stats.totalFavorites}</span>
                    <span className="stat-label">{t.totalFavorites}</span>
                  </div>
                </div>
                <button className="tab-btn" onClick={exportCSV} style={{ marginTop: "16px" }}>
                  ⬇ {t.exportCSV}
                </button>
              </section>
            )}

            {/* UTILISATEURS */}
            {tab === "users" && (
              <section aria-label={t.users}>
                {users.length === 0 ? (
                  <p className="empty-state">{t.noUsers}</p>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table className="users-table">
                      <thead>
                        <tr>
                          <th>{t.name}</th>
                          <th>{t.email}</th>
                          <th>{t.role}</th>
                          <th>{t.status}</th>
                          <th>{t.actions}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {users.map((u) => {
                          const roleInfo = getRoleLabel(u.roles);
                          return (
                            <tr key={u.id}>
                              <td>{u.name} {u.surname}</td>
                              <td>{u.email}</td>
                              <td>
                                <span className={`role-badge ${roleInfo.cls}`}>{roleInfo.label}</span>
                              </td>
                              <td>
                                <span className={u.status ? "status-active" : "status-inactive"}>
                                  {u.status ? t.active : t.inactive}
                                </span>
                              </td>
                              <td>
                                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                                  <button className={u.status ? "btn-refuse" : "btn-approve"}
                                    style={{ fontSize: "12px", padding: "4px 10px", minHeight: "36px" }}
                                    onClick={() => toggleUserStatus(u.id, u.status)}>
                                    {u.status ? t.deactivate : t.activate}
                                  </button>
                                  <button className="tab-btn"
                                    style={{ fontSize: "12px", padding: "4px 10px", minHeight: "36px" }}
                                    onClick={() => { setRoleModal(u); setSelectedRole(u.roles?.[0] || "ROLE_USER"); }}>
                                    {t.changeRole}
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}

            {/* CATÉGORIES */}
            {tab === "categories" && (
              <section aria-label={t.categories}>
                <form onSubmit={addCategory} style={{ display: "flex", gap: "10px", marginBottom: "20px", flexWrap: "wrap" }}>
                  <div className="form-group" style={{ flex: 1, minWidth: "200px" }}>
                    <input
                      type="text"
                      value={newCategory}
                      onChange={(e) => { setNewCategory(e.target.value); setCategoryError(""); }}
                      placeholder={t.categoryName}
                      className={categoryError ? "error" : ""}
                      style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid #334155", background: "#0f172a", color: "white", fontSize: "14px", outline: "none", width: "100%" }}
                    />
                    {categoryError && <span className="error-text">{categoryError}</span>}
                  </div>
                  <button type="submit" className="btn-approve" style={{ minHeight: "44px", padding: "8px 20px" }}>
                    + {t.add}
                  </button>
                </form>

                {categories.length === 0 ? (
                  <p className="empty-state">{t.noCategories}</p>
                ) : (
                  <ul className="moderation-list">
                    {categories.map((c) => (
                      <li key={c.id} className="moderation-item">
                        <div className="moderation-info">
                          <p className="moderation-description">{c.name}</p>
                        </div>
                        <button className="btn-refuse"
                          style={{ fontSize: "12px", padding: "6px 14px" }}
                          onClick={() => deleteCategory(c.id)}
                          aria-label={`${t.delete} ${c.name}`}>
                          {t.delete}
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </>
        )}
      </main>

      {/* MODAL CHANGEMENT DE RÔLE */}
      {roleModal && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal">
            <h2 style={{ color: "#f1f5f9", margin: 0 }}>{t.changeRole}</h2>
            <p style={{ color: "#94a3b8", fontSize: "14px" }}>{roleModal.email}</p>
            <select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              style={{ padding: "10px", borderRadius: "8px", border: "1px solid #334155", background: "#0f172a", color: "white", fontSize: "14px", width: "100%" }}
            >
              <option value="ROLE_USER">Citoyen</option>
              <option value="ROLE_MODERATOR">Modérateur</option>
              <option value="ROLE_ADMIN">Administrateur</option>
            </select>
            <div className="modal-actions">
              <button className="btn-approve" onClick={changeRole}>{t.confirm}</button>
              <button className="btn-secondary" onClick={() => setRoleModal(null)}>{t.cancel}</button>
            </div>
          </div>
        </div>
      )}

      <footer className="footer">
        <div className="footer-container">
          <div className="footer-column"><button>Contact</button></div>
          <div className="footer-column"><button>À propos</button></div>
          <div className="footer-column"><button>Accessibilité</button></div>
        </div>
      </footer>
    </div>
  );
}
