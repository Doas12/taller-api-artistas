import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import ExposicionForm from "../components/ExposicionForm";

function errorHandler(error) {
  if (!error.response) {
    return "No se pudo conectar con el servidor. Revisa tu conexión";
  }
  if (error.response.status === 404) {
    return "No se encontraron las exposiciones.";
  }
  return "Ocurrió un error al cargar las exposiciones.";
}

function ExposicionesPage() {
  const [exposiciones, setExposiciones] = useState([]);

  const [error, setError] = useState("");

  const [cargando, setCargando] = useState(true);

  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    async function fetchExposiciones() {
      try {
        const response = await api.get("/exposiciones/");
        setExposiciones(response.data);
        setError("");
      } catch (error) {
        setError(errorHandler(error));
      } finally {
        setCargando(false);
      }
    }

    fetchExposiciones();
  }, [recarga]);

  return (
    <>
      <section>
        <h1>Exposiciones</h1>

        <ExposicionForm onCreada={() => setRecarga((n) => n + 1)} />

        {cargando && <p>Cargando exposiciones...</p>}
        {error && <p role="alert">{error}</p>}
        {!cargando && !error && exposiciones.length === 0 && (
          <p>No hay exposiciones disponibles.</p>
        )}

        <ul>
          {exposiciones.map((exposicion) => (
            <li key={exposicion.id}>
              <h2>{exposicion.titulo}</h2>
              <p>
                Del {exposicion.fecha_inicio} al {exposicion.fecha_fin}
              </p>

              <ul>
                {exposicion.obras.map((obra) => (
                  <li key={obra.id}>
                    {obra.imagen && (
                      <img src={obra.imagen} alt={obra.titulo} width="150" />
                    )}
                    <p>
                      <Link to={`/obras/${obra.id}`}>{obra.titulo}</Link>
                    </p>
                    <p>Artista: {obra.artista.nombre}</p>
                    <p>Categoría: {obra.categoria?.nombre ?? "Sin categoría"}</p>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
export default ExposicionesPage;
