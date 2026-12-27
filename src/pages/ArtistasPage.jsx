import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ArtistaForm from '../components/ArtistaForm';
import CategoriaForm from '../components/CategoriaForm';
import { crearArtista, obtenerArtistas } from '../services/artistasService';
import { procesarError } from '../utils/errores';

export default function ArtistasPage() {
  
  const [artistas, setArtistas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {

    async function cargar() {
      try {
        const res = await obtenerArtistas();
        setArtistas(res.data);
      } catch (err) {
        setError(procesarError(err).general);
      } finally {
        setCargando(false);
      }
    }
    cargar();
  }, []);

  // Los errores los captura ArtistaForm para mostrarlos bajo cada campo

  async function guardar(datos) {
    const res = await crearArtista(datos);
    setArtistas((actuales) => [...actuales, res.data]);
  }

  return (
    <>
      <h1>Artistas</h1>

      {cargando && <p>Cargando artistas...</p>}
      {error && <p role="alert" style={{ color: 'crimson' }}>{error}</p>}
      {!cargando && !error && artistas.length === 0 && <p>Aún no hay artistas.</p>}

      <ul style={{ display: "flex", flexWrap: "wrap", gap: "1rem", listStyle: "none"}}>
        {artistas.map((a) => (
          <li key={a.id}>
            <Link to={`/artistas/${a.id}`}>{a.nombre}</Link>
          </li>
        ))}
      </ul>

      <h2>Nuevo artista</h2>
      <ArtistaForm onGuardar={guardar} textoBoton="Crear artista" />

      <CategoriaForm />
    </>
  );
}
