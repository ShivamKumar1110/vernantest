import React, { useState } from "react";

/**
 * Put the API URL in .env.local (Vite):
 * VITE_API_URL=https://vernanbackend.ezlab.in/api/contact-us/
 *
 * NOTE: This value is used by the client to call the API but is never rendered to the page.
 */
const API_URL = import.meta.env.VITE_API_URL || "https://vernanbackend.ezlab.in/api/contact-us/";

function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  // user-facing status only (no raw JSON)
  const [status, setStatus] = useState(null);
  const [apiError, setApiError] = useState(null);

  function handleChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors(prev => ({ ...prev, [e.target.name]: null }));
    setApiError(null);
    setStatus(null);
  }

  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = "Name is required";
    if (!form.email.trim()) errs.email = "Email is required";
    else if (!validateEmail(form.email.trim())) errs.email = "Enter a valid email";
    if (!form.phone.trim()) errs.phone = "Phone is required";
    if (!form.message.trim()) errs.message = "Message is required";
    return errs;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError(null);
    setStatus(null);

    const v = validate();
    if (Object.keys(v).length > 0) {
      setErrors(v);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        message: form.message
      };

      const resp = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      // try to parse JSON but do not expose it to the UI
      let parsed = null;
      try { parsed = await resp.json(); } catch (err) { /* ignore parse errors */ }

      if (resp.ok) {
        // Friendly message for users only — no raw JSON shown
        setStatus("Form Submitted");
        setForm({ name: "", email: "", phone: "", message: "" });

        // Dev-only: keep full response available in console when developing
        if (import.meta.env.DEV) {
          console.debug("Contact API response (dev-only):", parsed);
        }
      } else {
        // Do not show full server JSON to the user. Show a friendly fallback.
        setApiError("Submission failed. Please try again.");
        if (import.meta.env.DEV) {
          console.debug("Contact API error (dev-only):", resp.status, parsed);
        }
      }
    } catch (err) {
      setApiError("Network error. Please check your connection.");
      if (import.meta.env.DEV) {
        console.debug("Contact API network error (dev-only):", err);
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit} noValidate>
      <div className="row">
        <label>
          Name
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Your name"
            aria-invalid={!!errors.name}
          />
          {errors.name && <div className="error">{errors.name}</div>}
        </label>

        <label>
          Email
          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="you@example.com"
            aria-invalid={!!errors.email}
          />
          {errors.email && <div className="error">{errors.email}</div>}
        </label>
      </div>

      <div className="row">
        <label className="full">
          Phone
          <input
            name="phone"
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 0000000000"
            aria-invalid={!!errors.phone}
          />
          {errors.phone && <div className="error">{errors.phone}</div>}
        </label>
      </div>

      <div className="row">
        <label className="full">
          Message
          <textarea
            name="message"
            value={form.message}
            onChange={handleChange}
            placeholder="Write your message..."
            rows={5}
            aria-invalid={!!errors.message}
          />
          {errors.message && <div className="error">{errors.message}</div>}
        </label>
      </div>

      <div className="actions">
        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Submitting..." : "Submit"}
        </button>
      </div>

      {/* Friendly user-facing states only */}
      {apiError && <div className="error api-error" role="alert">{apiError}</div>}
      {status && <div className="success" role="status" aria-live="polite">{status}</div>}
    </form>
  );
}
