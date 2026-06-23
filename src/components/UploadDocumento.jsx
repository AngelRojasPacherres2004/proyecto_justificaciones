export default function UploadDocumento({
  filePreview,
  fileError,
  requiredError,
  inputRef,
  onFileChange,
  onClearFile,
}) {
  return (
    <div className="field upload-card">
      <span>Adjuntar documento</span>
      <input
        ref={inputRef}
        type="file"
        accept="image/*,application/pdf"
        onChange={onFileChange}
      />
      <small>Se aceptan imágenes o PDF.</small>

      {fileError ? <small className="field-error">{fileError}</small> : null}
      {!fileError && requiredError ? <small className="field-error">{requiredError}</small> : null}

      {filePreview ? (
        <div className="file-preview">
          {filePreview.type === "image" ? (
            <img src={filePreview.url} alt="Vista previa del documento" />
          ) : (
            <div className="file-preview__pdf">
              <span>PDF</span>
              <strong>{filePreview.name}</strong>
            </div>
          )}
          <button type="button" className="button button-ghost" onClick={onClearFile}>
            Quitar archivo
          </button>
        </div>
      ) : null}
    </div>
  );
}
