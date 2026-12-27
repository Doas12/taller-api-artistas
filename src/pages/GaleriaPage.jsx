// src/pages/GaleriaPage.jsx
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const FORM_INICIAL = {
  titulo: '',
  descripcion: '',
  artista: '',
  categoria: '',
  imagen: null,
};

// Normaliza errores de DRF (400/404), HTML de Django (string) o red sin exponer trazas crudas.
function normalizarErrorApi(error, mensajeGenerico) {
  const status = error.response?.status;
  const data = error.response?.data;

  if (!error.response) {
    return { general: 'Sin conexión con la API. Revisa tu red.' };
  }
  if (typeof data === 'string') {
    return { general: mensajeGenerico };
  }
  if (status === 404) {
    return { general: data?.detail || 'El recurso solicitado no existe.' };
  }
  return data ?? { general: mensajeGenerico };
}

export default function GaleriaPage() {
  // --- 1. Estados de obras, catálogos, filtros y formularios ---
  const [obras, setObras] = useState([]);
  const [artistas, setArtistas] = useState([]);
  const [categorias, setCategorias] = useState([]);

  const [filtroArtista, setFiltroArtista] = useState('');
  const [filtroCategoria, setFiltroCategoria] = useState('');

  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [editForm, setEditForm] = useState({ titulo: '', descripcion: '', categoria: '' });

  const [cargando, setCargando] = useState(true);
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState('');

  // --- 2. Carga de obras filtradas (GET /api/obras/) ---
  const cargarObras = useCallback(async (artistaId = '', categoriaId = '') => {
    setCargando(true);
    try {
      const { data } = await api.get('/obras/', {
        params: {
          artista: artistaId || undefined,
          categoria: categoriaId || undefined,
        },
      });
      setObras(Array.isArray(data) ? data : []);
      setErrores({});
    } catch (error) {
      setErrores(normalizarErrorApi(error, 'No se pudieron cargar las obras.'));
    } finally {
      setCargando(false);
    }
  }, []);

  // --- 3. Carga inicial de artistas, categorías y galería ---
  useEffect(() => {
    let activo = true;

    async function iniciarVista() {
      try {
        const [resArtistas, resCategorias, resObras] = await Promise.all([
          api.get('/artistas/'),
          api.get('/categorias/'),
          api.get('/obras/'),
        ]);
        if (!activo) return;
        setArtistas(Array.isArray(resArtistas.data) ? resArtistas.data : []);
        setCategorias(Array.isArray(resCategorias.data) ? resCategorias.data : []);
        setObras(Array.isArray(resObras.data) ? resObras.data : []);
        setErrores({});
      } catch (error) {
        if (!activo) return;
        setErrores(normalizarErrorApi(error, 'No se pudieron cargar los datos iniciales.'));
      } finally {
        if (activo) setCargando(false);
      }
    }

    iniciarVista();
    return () => {
      activo = false;
    };
  }, []);

  // --- 4. Crear obra (POST /api/obras/ con FormData) ---
  const handleCrearObra = async (e) => {
    e.preventDefault();
    setAviso('');

    const formData = new FormData();
    formData.append('titulo', form.titulo.trim());
    formData.append('descripcion', form.descripcion.trim());
    formData.append('artista', form.artista);
    if (form.categoria) formData.append('categoria', form.categoria);
    if (form.imagen) formData.append('imagen', form.imagen);

    try {
      await api.post('/obras/', formData);
      setForm(FORM_INICIAL);
      setErrores({});
      setAviso('Obra creada correctamente.');
      await cargarObras(filtroArtista, filtroCategoria);
    } catch (error) {
      setErrores(normalizarErrorApi(error, 'No se pudo crear la obra.'));
    }
  };

  // --- 5. Editar obra (PATCH /api/obras/{id}/) ---
  const iniciarEdicion = (obra) => {
    setEditandoId(obra.id);
    setEditForm({
      titulo: obra.titulo ?? '',
      descripcion: obra.descripcion ?? '',
      categoria: obra.categoria?.id ?? obra.categoria ?? '',
    });
    setErrores({});
  };

  const handleGuardarEdicion = async (id) => {
    setAviso('');
    const payload = {
      titulo: editForm.titulo.trim(),
      descripcion: editForm.descripcion.trim(),
      categoria: editForm.categoria ? Number(editForm.categoria) : null,
    };

    try {
      await api.patch(`/obras/${id}/`, payload);
      setEditandoId(null);
      setErrores({});
      setAviso('Obra actualizada.');
      await cargarObras(filtroArtista, filtroCategoria);
    } catch (error) {
      setErrores(normalizarErrorApi(error, 'No se pudo actualizar la obra.'));
    }
  };

  // --- 6. Eliminar obra (DELETE /api/obras/{id}/) ---
  const handleEliminarObra = async (id) => {
    const confirmado = window.confirm(
      '¿Eliminar esta obra? También se eliminarán sus comentarios.'
    );
    if (!confirmado) return;

    setAviso('');
    try {
      await api.delete(`/obras/${id}/`);
      setAviso('Obra eliminada.');
      await cargarObras(filtroArtista, filtroCategoria);
    } catch (error) {
      if (error.response?.status === 404) {
        setAviso('La obra ya no existía.');
        await cargarObras(filtroArtista, filtroCategoria);
      } else {
        setErrores(normalizarErrorApi(error, 'No se pudo eliminar la obra.'));
      }
    }
  };

  // --- 7. Renderizado ---
  return (
    <section>
      <h1>Galería de Obras</h1>
      {aviso && <p>{aviso}</p>}
      {errores.general && <p role="alert">{errores.general}</p>}

      <div>
        <select
          aria-label="Filtrar por artista"
          value={filtroArtista}
          onChange={(e) => {
            const valor = e.target.value;
            setFiltroArtista(valor);
            cargarObras(valor, filtroCategoria);
          }}
        >
          <option value="">Todos los artistas</option>
          {artistas.map((artista) => (
            <option key={artista.id} value={artista.id}>
              {artista.nombre}
            </option>
          ))}
        </select>

        <select
          aria-label="Filtrar por categoría"
          value={filtroCategoria}
          onChange={(e) => {
            const valor = e.target.value;
            setFiltroCategoria(valor);
            cargarObras(filtroArtista, valor);
          }}
        >
          <option value="">Todas las categorías</option>
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.nombre}
            </option>
          ))}
        </select>
      </div>

      <form onSubmit={handleCrearObra}>
        <h2>Nueva obra</h2>

        <input
          type="text"
          placeholder="Título"
          value={form.titulo}
          onChange={(e) => setForm({ ...form, titulo: e.target.value })}
        />
        {errores.titulo && <small>{errores.titulo[0]}</small>}

        <select
          aria-label="Artista de la obra"
          value={form.artista}
          onChange={(e) => setForm({ ...form, artista: e.target.value })}
        >
          <option value="">Selecciona un artista</option>
          {artistas.map((artista) => (
            <option key={artista.id} value={artista.id}>
              {artista.nombre}
            </option>
          ))}
        </select>
        {errores.artista && <small>{errores.artista[0]}</small>}

        <select
          aria-label="Categoría de la obra"
          value={form.categoria}
          onChange={(e) => setForm({ ...form, categoria: e.target.value })}
        >
          <option value="">Sin categoría</option>
          {categorias.map((categoria) => (
            <option key={categoria.id} value={categoria.id}>
              {categoria.nombre}
            </option>
          ))}
        </select>

        <input
          type="file"
          accept="image/*"
          onChange={(e) => setForm({ ...form, imagen: e.target.files?.[0] ?? null })}
        />
        {errores.imagen && <small>{errores.imagen[0]}</small>}

        <textarea
          placeholder="Descripción"
          value={form.descripcion}
          onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
        />
        {errores.descripcion && <small>{errores.descripcion[0]}</small>}

        <button type="submit">Publicar obra</button>
      </form>

      {cargando ? (
        <p>Cargando obras...</p>
      ) : obras.length === 0 ? (
        <p>No hay obras para mostrar.</p>
      ) : (
        <div>
          {obras.map((obra) => {
            const nombreArtista = obra.artista?.nombre ?? `Artista #${obra.artista}`;
            const nombreCategoria = obra.categoria?.nombre ?? 'Sin categoría';

            return (
              <article key={obra.id}>
                {obra.imagen && <img src={obra.imagen} alt={obra.titulo} />}
                <h3>
                  <Link to={`/obras/${obra.id}`}>{obra.titulo}</Link>
                </h3>
                <p>Artista: {nombreArtista}</p>
                <p>Categoría: {nombreCategoria}</p>

                {editandoId === obra.id ? (
                  <div>
                    <input
                      type="text"
                      value={editForm.titulo}
                      onChange={(e) => setEditForm({ ...editForm, titulo: e.target.value })}
                    />
                    <textarea
                      value={editForm.descripcion}
                      onChange={(e) => setEditForm({ ...editForm, descripcion: e.target.value })}
                    />
                    <select
                      value={editForm.categoria}
                      onChange={(e) => setEditForm({ ...editForm, categoria: e.target.value })}
                    >
                      <option value="">Sin categoría</option>
                      {categorias.map((categoria) => (
                        <option key={categoria.id} value={categoria.id}>
                          {categoria.nombre}
                        </option>
                      ))}
                    </select>
                    <button type="button" onClick={() => handleGuardarEdicion(obra.id)}>
                      Guardar
                    </button>
                    <button type="button" onClick={() => setEditandoId(null)}>
                      Cancelar
                    </button>
                  </div>
                ) : (
                  <div>
                    <button type="button" onClick={() => iniciarEdicion(obra)}>
                      Editar
                    </button>
                    <button type="button" onClick={() => handleEliminarObra(obra.id)}>
                      Eliminar
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}