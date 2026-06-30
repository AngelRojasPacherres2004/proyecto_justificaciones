import { getSupabaseClient } from "../lib/supabaseClient";

const BUCKET_NAME = "justificaciones-documentos";
const TABLE_NAME = "justificaciones";

function sanitizeFileName(fileName) {
  return fileName
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9._-]/g, "");
}

function buildDocumentoPath(dni, file) {
  const safeFileName = sanitizeFileName(file.name);
  const timestamp = Date.now();
  return `${dni}/${timestamp}-${safeFileName}`;
}

export function createJustificacion(data) {
  return {
    ...data,
    createdAt: new Date().toISOString(),
  };
}

export async function guardarJustificacionEnSupabase(formData) {
  const supabase = getSupabaseClient();
  const documentoPath = buildDocumentoPath(formData.dni, formData.documento);

  const { error: uploadError } = await supabase.storage
    .from(BUCKET_NAME)
    .upload(documentoPath, formData.documento, {
      contentType: formData.documento.type,
      upsert: false,
    });

  if (uploadError) {
    throw new Error(`No se pudo subir el documento: ${uploadError.message}`);
  }

  const { data: publicUrlData } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(documentoPath);

  const payload = {
    dni: formData.dni,
    nombre_completo: formData.nombreCompleto,
    fecha_inasistencia: formData.fechaInasistencia,
    motivo: formData.motivo,
    descripcion: formData.descripcion,
    documento_nombre: formData.documento.name,
    documento_path: documentoPath,
    documento_url: publicUrlData.publicUrl,
    documento_tipo: formData.documento.type,
  };

  const { data, error } = await supabase
    .from(TABLE_NAME)
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    await supabase.storage.from(BUCKET_NAME).remove([documentoPath]);
    throw new Error(`No se pudo guardar la justificacion: ${error.message}`);
  }

  return data;
}

// Placeholders por si quieres extender consultas despues.
export async function listarJustificacionesDeSupabase() {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from(TABLE_NAME)
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(`No se pudieron listar las justificaciones: ${error.message}`);
  }

  return data;
}
