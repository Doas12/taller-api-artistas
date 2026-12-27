import api from "./api";

function prepararDatos(artista) {
  const formData = new FormData();

  for (const campo in artista) {
    // si no se eligió una imagen, no se envía
    if (campo === "imagen" && !artista.imagen) continue;

    formData.append(campo, artista[campo]);
  }

  return formData;
}

export function obtenerArtistas() {
  return api.get("/artistas/");
}

export function obtenerArtista(id) {
  return api.get(`/artistas/${id}/`);
}

// para mostrar las obras en el perfil del artista
export function obtenerObrasDeArtista(id) {
  return api.get(`/obras/?artista=${id}`);
}

export function crearArtista(artista) {
  return api.post("/artistas/", prepararDatos(artista));
}

export function actualizarArtista(id, artista) {
  return api.patch(`/artistas/${id}/`, prepararDatos(artista));
}

export function eliminarArtista(id) {
  return api.delete(`/artistas/${id}/`);
}