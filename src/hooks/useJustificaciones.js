import { useEffect, useMemo, useRef, useState } from "react";
import { guardarJustificacionEnSupabase } from "../services/justificacionesService";

const initialFormData = {
  dni: "",
  nombreCompleto: "",
  fechaInasistencia: "",
  motivo: "",
  descripcion: "",
  documento: null,
};

export function useJustificaciones() {
  const [formData, setFormData] = useState(initialFormData);
  const [errors, setErrors] = useState({});
  const [fileError, setFileError] = useState("");
  const [filePreview, setFilePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [submitMessage, setSubmitMessage] = useState("");
  const [submitError, setSubmitError] = useState("");
  const fileInputRef = useRef(null);

  const maxDate = useMemo(() => new Date().toISOString().split("T")[0], []);
  const remainingChars = 300 - formData.descripcion.length;

  const resetFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const clearFile = () => {
    if (filePreview?.url) {
      URL.revokeObjectURL(filePreview.url);
    }

    setFormData((current) => ({ ...current, documento: null }));
    setFilePreview(null);
    setFileError("");
    resetFileInput();
  };

  useEffect(() => {
    return () => {
      if (filePreview?.url) {
        URL.revokeObjectURL(filePreview.url);
      }
    };
  }, [filePreview]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setIsSubmitted(false);
    setSubmitMessage("");
    setSubmitError("");

    if (name === "dni") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 8);
      setFormData((current) => ({ ...current, dni: digitsOnly }));
      setErrors((current) => ({ ...current, dni: undefined }));
      return;
    }

    if (name === "descripcion") {
      setFormData((current) => ({ ...current, descripcion: value.slice(0, 300) }));
      setErrors((current) => ({ ...current, descripcion: undefined }));
      return;
    }

    setFormData((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setIsSubmitted(false);
    setSubmitMessage("");
    setSubmitError("");

    if (!file) {
      clearFile();
      return;
    }

    const isImage = file.type.startsWith("image/");
    const isPdf = file.type === "application/pdf";

    if (!isImage && !isPdf) {
      setFileError("Solo se permiten archivos de imagen o PDF.");
      setFilePreview(null);
      setFormData((current) => ({ ...current, documento: null }));
      resetFileInput();
      event.target.value = "";
      return;
    }

    if (filePreview?.url) {
      URL.revokeObjectURL(filePreview.url);
    }

    const preview = {
      name: file.name,
      type: isImage ? "image" : "pdf",
      url: isImage ? URL.createObjectURL(file) : "",
    };

    setFileError("");
    setFilePreview(preview);
    setFormData((current) => ({ ...current, documento: file }));
    setErrors((current) => ({ ...current, documento: undefined }));
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!formData.dni) nextErrors.dni = "El DNI es obligatorio.";
    else if (formData.dni.length !== 8) nextErrors.dni = "El DNI debe tener 8 digitos.";

    if (!formData.nombreCompleto.trim()) {
      nextErrors.nombreCompleto = "El nombre completo es obligatorio.";
    }

    if (!formData.fechaInasistencia) {
      nextErrors.fechaInasistencia = "La fecha es obligatoria.";
    } else if (formData.fechaInasistencia > maxDate) {
      nextErrors.fechaInasistencia = "No puedes seleccionar una fecha futura.";
    }

    if (!formData.motivo) nextErrors.motivo = "Selecciona un motivo.";

    if (!formData.descripcion.trim()) {
      nextErrors.descripcion = "La descripcion es obligatoria.";
    }

    if (!formData.documento) {
      nextErrors.documento = "Adjunta un documento.";
    }

    return nextErrors;
  };

  const resetForm = () => {
    if (filePreview?.url) {
      URL.revokeObjectURL(filePreview.url);
    }

    setFormData(initialFormData);
    setErrors({});
    setFileError("");
    setFilePreview(null);
    setSubmitMessage("");
    setSubmitError("");
    setIsSubmitted(false);
    resetFileInput();
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitMessage("");
    setSubmitError("");

    const nextErrors = validateForm();
    setErrors(nextErrors);

    if (Object.keys(nextErrors).length > 0) {
      setIsSubmitted(false);
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await guardarJustificacionEnSupabase(formData);
      resetForm();
      setIsSubmitted(true);
      setSubmitMessage(`Solicitud guardada correctamente. ID: ${result.id}`);
    } catch (error) {
      setIsSubmitted(false);
      setSubmitError(error instanceof Error ? error.message : "No se pudo guardar la solicitud.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    resetForm();
  };

  return {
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
  };
}
