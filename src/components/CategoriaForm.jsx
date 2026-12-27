import { useEffect, useState } from 'react';
import { crearCategoria, obtenerCategorias } from '../services/categoriasService';
import { procesarError } from '../utils/errores';

function CategoriaForm() {

  const [categorias, setCategorias] = useState([]);
  const [nombre, setNombre] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);


  // async espera la respuesta de la API antes de seguir.
  useEffect(() => {
    async function cargar() {
      try {
        const res = await obtenerCategorias();
        setCategorias(res.data);
      } catch (err) {
        setError(procesarError(err).general);
      }
    }
    cargar();
  }, []);

    async function enviar(e) {
    e.preventDefault();   // evita que la página se recargue
    if (!nombre.trim()) {
      setError('El nombre es obligatorio.');
      return;
    }

    setError('');
    setEnviando(true);
    try {

      const res = await crearCategoria(nombre.trim());
      setCategorias((actuales) => [...actuales, res.data]);
      setNombre('');
    } catch (err) {
      const { general, campos } = procesarError(err);
      setError(campos.nombre ?? general);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section>

      <h2>Categorías</h2>

      <p>{categorias.map((c) => c.nombre).join(', ') || 'Aún no hay categorías.'}</p>

      <form onSubmit={enviar}>
        <label>
          Nueva categoría{' '}
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </label>{' '}
        <button type="submit" disabled={enviando}>Crear</button>
      </form>

      {error && <small role="alert" style={{ color: 'crimson' }}>{error}</small>}
      
    </section>
  );
}

export default CategoriaForm