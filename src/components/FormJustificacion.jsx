import UploadDocumento from "./UploadDocumento";
import { useJustificaciones } from "../hooks/useJustificaciones";

const motivos = ["Salud", "Personal", "Familiar", "Otro"];

export default function FormJustificacion() {
  const {
    formData,
    errors,
    isSubmitting,
    isSubmitted,
    submitMessage,
    submitError,
    filePreview,
    fileError,
    handleChange,
    handleFileChange,
    handleSubmit,
    handleReset,
    clearFile,
    fileInputRef,
    maxDate,
    remainingChars,
  } = useJustificaciones();

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      <div className="form-card__header">
        <div>
          <h2>Datos de la justificación</h2>
          <p>Completa todos los campos para simular el envío.</p>
        </div>
        {isSubmitted ? <span className="status-pill success">Enviado</span> : <span className="status-pill">Pendiente</span>}
      </div>

      <div className="grid-2">
        <label className="field">
          <span>DNI</span>
          <input
            type="text"
            name="dni"
            inputMode="numeric"
            maxLength={8}
            value={formData.dni}
            onChange={handleChange}
            placeholder="12345678"
            aria-invalid={Boolean(errors.dni)}
          />
          {errors.dni ? <small className="field-error">{errors.dni}</small> : null}
        </label>

        <label className="field">
          <span>Nombre completo</span>
          <input
            type="text"
            name="nombreCompleto"
            value={formData.nombreCompleto}
            onChange={handleChange}
            placeholder="Nombre y apellidos"
            aria-invalid={Boolean(errors.nombreCompleto)}
          />
          {errors.nombreCompleto ? (
            <small className="field-error">{errors.nombreCompleto}</small>
          ) : null}
        </label>
      </div>

      <div className="grid-2">
        <label className="field">
          <span>Fecha de la inasistencia</span>
          <input
            type="date"
            name="fechaInasistencia"
            value={formData.fechaInasistencia}
            onChange={handleChange}
            max={maxDate}
            aria-invalid={Boolean(errors.fechaInasistencia)}
          />
          {errors.fechaInasistencia ? (
            <small className="field-error">{errors.fechaInasistencia}</small>
          ) : null}
        </label>

        <label className="field">
          <span>Motivo</span>
          <select
            name="motivo"
            value={formData.motivo}
            onChange={handleChange}
            aria-invalid={Boolean(errors.motivo)}
          >
            <option value="">Selecciona una opción</option>
            {motivos.map((motivo) => (
              <option key={motivo} value={motivo}>
                {motivo}
              </option>
            ))}
          </select>
          {errors.motivo ? <small className="field-error">{errors.motivo}</small> : null}
        </label>
      </div>

      <label className="field">
        <span>Descripción</span>
        <textarea
          name="descripcion"
          value={formData.descripcion}
          onChange={handleChange}
          maxLength={300}
          rows={5}
          placeholder="Explica brevemente la razón de la inasistencia"
          aria-invalid={Boolean(errors.descripcion)}
        />
        <div className="field-meta">
          <small className="field-error">{errors.descripcion || "\u00a0"}</small>
          <small>{remainingChars} caracteres restantes</small>
        </div>
      </label>

      <UploadDocumento
        filePreview={filePreview}
        fileError={fileError}
        requiredError={errors.documento}
        inputRef={fileInputRef}
        onFileChange={handleFileChange}
        onClearFile={clearFile}
      />

      {submitMessage ? (
        <div
          className={`alert ${isSubmitted ? "alert-success" : "alert-info"}`}
          role="status"
          aria-live="polite"
        >
          {submitMessage}
        </div>
      ) : null}

      {submitError ? (
        <div className="alert alert-error" role="alert" aria-live="assertive">
          {submitError}
        </div>
      ) : null}

      <div className="actions">
        <button type="button" className="button button-secondary" onClick={handleReset} disabled={isSubmitting}>
          Limpiar
        </button>
        <button type="submit" className="button button-primary" disabled={isSubmitting}>
          {isSubmitting ? "Enviando..." : "Enviar solicitud"}
        </button>
      </div>
    </form>
  );
}
