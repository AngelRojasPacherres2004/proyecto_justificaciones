import FormJustificacion from "../components/FormJustificacion";

export default function JustificacionPage() {
  return (
    <main className="page-shell">
      <section className="hero-panel">
        <div className="hero-copy">
          <span className="eyebrow">Formulario interno</span>
          <h1>Justificación de Inasistencia</h1>
          <p>
            Registra tu solicitud de forma simple. Por ahora todo se procesa en
            el frontend con validaciones locales y simulación de envío.
          </p>
        </div>

        <div className="hero-card">
          <div className="hero-card__tag">Vista previa</div>
          <ul>
            <li>Validación de campos obligatorios</li>
            <li>DNI numérico de hasta 8 caracteres</li>
            <li>Adjunto en imagen o PDF</li>
          </ul>
        </div>
      </section>

      <section className="form-panel">
        <FormJustificacion />
      </section>
    </main>
  );
}
