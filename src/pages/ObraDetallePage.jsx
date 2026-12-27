// src/pages/ObraDetallePage.jsx
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';

export default function ObraDetallePage() {
  const { id } = useParams();

  // --- 1. Estados del detalle y formulario de comentarios ---
  const [obra, setObra] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorDetalle, setErrorDetalle] = useState('');

  const [autor, setAutor] = useState('');
  const [texto, setTexto] = useState('');
  const [erroresComentario, setErroresComentario] = useState({});
  const [enviando, setEnviando] = useState(false);

// --- 2. Carga del detalle de la obra (GET /api/obras/{id}/) ---
  const cargarDetalle = useCallback(async () => {
    try {
      const { data } = await api.get(`/obras/${id}/`);
      setObra(data);
      setErrorDetalle('');
    } catch (error) {
      const status = error.response?.status;
      if (!error.response) {
        setErrorDetalle('Error de red al cargar la obra.');
      } else if (status === 404) {
        setErrorDetalle('La obra solicitada no existe.');
      } else {
        setErrorDetalle('No se pudo cargar el detalle de la obra.');
      }
      setObra(null);
    } finally {
      setCargando(false);
    }
  }, [id]);

  useEffect(() => {
    let activo = true;

    async function iniciarDetalle() {
      try {
        const { data } = await api.get(`/obras/${id}/`);
        if (!activo) return;
        setObra(data);
        setErrorDetalle('');
      } catch (error) {
        if (!activo) return;
        const status = error.response?.status;
        if (!error.response) {
          setErrorDetalle('Error de red al cargar la obra.');
        } else if (status === 404) {
          setErrorDetalle('La obra solicitada no existe.');
        } else {
          setErrorDetalle('No se pudo cargar el detalle de la obra.');
        }
        setObra(null);
      } finally {
        if (activo) setCargando(false);
      }
    }

    iniciarDetalle();
    return () => {
      activo = false;
    };
  }, [id]);

  // --- 3. Agregar comentario (POST /api/comentarios/) ---
  const handleComentar = async (e) => {
    e.preventDefault();
    const autorLimpio = autor.trim();
    const textoLimpio = texto.trim();

    const erroresLocales = {};
    if (!autorLimpio) erroresLocales.autor = ['Este campo no puede estar en blanco.'];
    if (!textoLimpio) erroresLocales.texto = ['Este campo no puede estar en blanco.'];
    if (Object.keys(erroresLocales).length > 0) {
      setErroresComentario(erroresLocales);
      return;
    }

    setEnviando(true);
    try {
      await api.post('/comentarios/', {
        autor: autorLimpio,
        obra: Number(id),
        texto: textoLimpio,
      });
      setAutor('');
      setTexto('');
      setErroresComentario({});
      await cargarDetalle();
    } catch (error) {
      const data = error.response?.data;
      if (!error.response) {
        setErroresComentario({ general: 'Error de red al publicar el comentario.' });
      } else if (typeof data === 'string') {
        setErroresComentario({ general: 'No se pudo publicar el comentario.' });
      } else {
        setErroresComentario(data ?? { general: 'No se pudo publicar el comentario.' });
      }
    } finally {
      setEnviando(false);
    }
  };

  // --- 4. Eliminar comentario (DELETE /api/comentarios/{id}/) ---
  const handleEliminarComentario = async (comentarioId) => {
    if (!window.confirm('¿Eliminar este comentario?')) return;

    try {
      await api.delete(`/comentarios/${comentarioId}/`);
      await cargarDetalle();
    } catch (error) {
      const status = error.response?.status;
      if (status === 404) {
        setErroresComentario({ general: 'El comentario ya no existía.' });
        await cargarDetalle();
      } else if (!error.response) {
        setErroresComentario({ general: 'Error de red al eliminar el comentario.' });
      } else {
        setErroresComentario({ general: 'No se pudo eliminar el comentario.' });
      }
    }
  };

  // --- 5. Renderizado ---
  if (cargando) return <p>Cargando obra...</p>;
  if (errorDetalle) {
    return (
      <section>
        <p role="alert">{errorDetalle}</p>
        <Link to="/">Volver a la galería</Link>
      </section>
    );
  }
  if (!obra) return null;

  const comentarios = Array.isArray(obra.comentarios) ? obra.comentarios : [];

  return (
    <section>
      <Link to="/">← Volver a la galería</Link>

      <article>
        <h1>{obra.titulo}</h1>
        {obra.imagen && <img src={obra.imagen} alt={obra.titulo} />}
        <p>{obra.descripcion}</p>
        <p>Artista: {obra.artista?.nombre ?? `Artista #${obra.artista}`}</p>
        <p>Categoría: {obra.categoria?.nombre ?? 'Sin categoría'}</p>
      </article>

      <section aria-label="Comentarios">
        <h2>Comentarios ({comentarios.length})</h2>
        {erroresComentario.general && <p role="alert">{erroresComentario.general}</p>}

        <form onSubmit={handleComentar}>
          <input
            type="text"
            placeholder="Tu nombre"
            value={autor}
            onChange={(e) => setAutor(e.target.value)}
          />
          {erroresComentario.autor && <small>{erroresComentario.autor[0]}</small>}

          <textarea
            placeholder="Escribe un comentario..."
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
          {erroresComentario.texto && <small>{erroresComentario.texto[0]}</small>}

          <button type="submit" disabled={enviando}>
            {enviando ? 'Enviando...' : 'Publicar comentario'}
          </button>
        </form>

        {comentarios.length === 0 ? (
          <p>Aún no hay comentarios en esta obra.</p>
        ) : (
          <ul>
            {comentarios.map((comentario) => (
              <li key={comentario.id}>
                <strong>{comentario.autor}:</strong> {comentario.texto}
                <button
                  type="button"
                  onClick={() => handleEliminarComentario(comentario.id)}
                >
                  Eliminar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  );
}