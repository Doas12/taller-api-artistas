import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ArtistaForm from '../components/ArtistaForm';
import { actualizarArtista, eliminarArtista, obtenerArtista, obtenerObrasDeArtista,} from '../services/artistasService';
import { procesarError } from '../utils/errores';

function ArtistaDetallePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [artista, setArtista] = useState(null);
  const [obras, setObras] = useState([]);
  const [error, setError] = useState('');
  const [editando, setEditando] = useState(false);

  useEffect(() => {
    async function cargar() {
      try {
        const resArtista = await obtenerArtista(id);
        setArtista(resArtista.data);

        const resObras = await obtenerObrasDeArtista(id);
        setObras(resObras.data);
      } catch (err) {
        setError(procesarError(err).general);
      }
    }
    cargar();
  }, [id]);

  async function guardar(datos) {
    const res = await actualizarArtista(id, datos);
    setArtista(res.data);
    setEditando(false);
  }

  async function eliminar() {
    if (!confirm('¿Eliminar este artista? También se borrarán todas sus obras.')) return;

    try {
      await eliminarArtista(id);
      navigate('/artistas');
    } catch (err) {
      setError(procesarError(err).general);
    }
  }

  if (!artista) {
    return (
      <>
        <p>{error || 'Cargando...'}</p>
        <Link to="/artistas">Volver a artistas</Link>
      </>
    );
  }

  return (
    <>
      <Link to="/artistas">Volver a artistas</Link>
      <h1>{artista.nombre}</h1>
      {artista.imagen && <img src={artista.imagen} alt={artista.nombre} width={200} />}
      <p>{artista.biografia || 'Sin biografía.'}</p>
      <p>Contacto: {artista.contacto || 'No informado'}</p>

      {error && <p style={{ color: 'crimson' }}>{error}</p>}

      <button onClick={() => setEditando(!editando)}>
        {editando ? 'Cancelar' : 'Editar'}
      </button>{' '}
      <button onClick={eliminar}>Eliminar artista</button>

      {editando && (
        <ArtistaForm artista={artista} onGuardar={guardar} textoBoton="Guardar cambios" />
      )}

      <h2>Obras</h2>
      {obras.length === 0 && <p>Este artista aún no tiene obras.</p>}
      <ul>
        {obras.map((obra) => (
          <li key={obra.id}>
            <Link to={`/obras/${obra.id}`}>{obra.titulo}</Link>
            {' - '}
            {obra.categoria?.nombre ?? 'Sin categoría'}
          </li>
        ))}
      </ul>
    </>
  );
}

export default ArtistaDetallePage;