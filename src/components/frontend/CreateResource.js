import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "./styles/common.css";
import "./styles/create-resource.css";

const API = "http://localhost:8000/api";

export default function CreateResource() {
  const navigate = useNavigate();
  const [language, setLanguage] = useState("fr");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState("");

  const [formData, setFormData] = useState({
    description: "",
    categoryId: "",
    restreint: false,
  });
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);

  const token = localStorage.getItem("token");

  const t = {
    fr: {
      title: "Créer une ressource",
      back: "← Retour",
      description: "Description",
      descriptionHint: "Décrivez votre ressource en quelques mots.",
      category: "Catégorie",
      selectCategory: "Sélectionner une catégorie",
      file: "Fichier (image ou vidéo)",
      fileHint: "Formats acceptés : jpg, png, webp, gif, mp4, webm. Max 200 Mo.",
      restreint: "Contenu restreint (réservé aux membres connectés)",
      submit: "Publier pour validation",
      saveDraft: "Enregistrer en brouillon",
      required: "Champ obligatoire",
      fileRequired: "Veuillez sélectionner un fichier.",
      success: "Ressource soumise pour validation !",
      error: "Erreur lors de la soumission.",
      loginRequired: "Vous devez être connecté pour créer une ressource.",
    },
    en: {
      title: "Create a resource",
      back: "← Back",
      description: "Description",
      descriptionHint: "Describe your resource in a few words.",
      category: "Category",
      selectCategory: "Select a category",
      file: "File (image or video)",
      fileHint: "Accepted formats: jpg, png, webp, gif, mp4, webm. Max 200 MB.",
      restreint: "Restricted content (members only)",
      submit: "Submit for review",
      saveDraft: "Save as draft",
      required: "Required field",
      fileRequired: "Please select a file.",
      success: "Resource submitted for review!",
      error: "Submission error.",
      loginRequired: "You must be logged in to create a resource.",
    },
  }[language];

  useEffect(() => {
    if (!token) {
      alert(t.loginRequired);
      navigate("/login");
      return;
    }
    fetch(`${API}/categories`, { headers: { Accept: "application/ld+json" } })
      .then((r) => r.json())
      .then((data) => setCategories(data["member"] || data["hydra:member"] || []))
      .catch(() => setCategories([]));
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === "checkbox" ? checked : value });
    if (errors[name]) setErrors({ ...errors, [name]: null });
  };

  const handleFile = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    setFile(f);
    if (f.type.startsWith("image/")) {
      setPreview(URL.createObjectURL(f));
    } else {
      setPreview(null);
    }
    if (errors.file) setErrors({ ...errors, file: null });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.description.trim()) newErrors.description = t.required;
    if (!formData.categoryId) newErrors.categoryId = t.required;
    if (!file) newErrors.file = t.fileRequired;
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e, draft = false) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setSubmitError("");

    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("description", formData.description);
      fd.append("category_id", formData.categoryId);
      fd.append("restreint", formData.restreint ? "1" : "0");

      console.log("Uploading to:", `${API}/resources/upload`);
      console.log("Token:", token ? "present" : "missing");
      console.log("File:", file?.name, file?.size, file?.type);
      console.log("Category:", formData.categoryId);

      const res = await fetch(`${API}/resources/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: fd,
      });

      console.log("Response status:", res.status);
      const data = await res.json();
      console.log("Response data:", data);

      if (res.ok) {
        navigate("/my-resources");
      } else {
        setSubmitError(data.error || t.error);
      }
    } catch (err) {
      console.error("Upload error:", err);
      setSubmitError(t.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <header className="navbar">
        <div className="logo">(Re)Sources Relationnelles</div>
        <div className="nav-buttons">
          <a href="/">{language === "fr" ? "Accueil" : "Home"}</a>
          <a href="/account">{language === "fr" ? "Mon compte" : "My account"}</a>
          <div className={`switch ${language === "en" ? "active" : ""}`}
               onClick={() => setLanguage(language === "fr" ? "en" : "fr")}>
            <div className="circle"></div>
            <span>{language === "fr" ? "FR" : "EN"}</span>
          </div>
        </div>
      </header>

      <main className="create-main" id="main-content">
        <button className="resource-back" onClick={() => navigate(-1)}>{t.back}</button>
        <h1 className="create-title">{t.title}</h1>

        {submitError && <div className="alert-error" role="alert">{submitError}</div>}

        <form className="create-form" onSubmit={handleSubmit} noValidate aria-label={t.title}>

          {/* DESCRIPTION */}
          <div className="form-group">
            <label htmlFor="description">{t.description} *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              className={errors.description ? "error" : ""}
              rows={3}
              aria-describedby="description-hint"
              aria-required="true"
            />
            <small id="description-hint">{t.descriptionHint}</small>
            {errors.description && <span className="error-text" role="alert">{errors.description}</span>}
          </div>

          {/* CATÉGORIE */}
          <div className="form-group">
            <label htmlFor="categoryId">{t.category} *</label>
            <select
              id="categoryId"
              name="categoryId"
              value={formData.categoryId}
              onChange={handleChange}
              className={errors.categoryId ? "error" : ""}
              aria-required="true"
            >
              <option value="">{t.selectCategory}</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            {errors.categoryId && <span className="error-text" role="alert">{errors.categoryId}</span>}
          </div>

          {/* FICHIER */}
          <div className="form-group">
            <label htmlFor="file">{t.file} *</label>
            <input
              id="file"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
              onChange={handleFile}
              className={`file-input ${errors.file ? "error" : ""}`}
              aria-describedby="file-hint"
              aria-required="true"
            />
            <small id="file-hint">{t.fileHint}</small>
            {errors.file && <span className="error-text" role="alert">{errors.file}</span>}
            {preview && <img src={preview} alt="Aperçu" className="file-preview" />}
            {file && !preview && <p className="file-name">📎 {file.name}</p>}
          </div>

          {/* RESTREINT */}
          <div className="form-group checkbox-group">
            <label>
              <input
                type="checkbox"
                name="restreint"
                checked={formData.restreint}
                onChange={handleChange}
              />
              <span>{t.restreint}</span>
            </label>
          </div>

          {/* BOUTONS */}
          <div className="create-actions">
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "..." : t.submit}
            </button>
          </div>
        </form>
      </main>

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
