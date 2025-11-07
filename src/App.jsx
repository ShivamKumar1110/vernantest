import React from "react";
import ContactForm from "./components/ContactForm";

export default function App() {
  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>EZ Labs — Contact Us</h1>
        <p className="subtitle">Recreated from provided Adobe XD / Figma</p>
      </header>

      <main className="main-content">
        <ContactForm />
      </main>

      <footer className="app-footer">© 2025 EZ Labs</footer>
    </div>
  );
}
