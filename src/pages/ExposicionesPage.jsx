import { useEffect, useState } from "react";
import api from "../services/api";

function formatearFecha(fecha) {
  return fecha.split("-").reverse().join("-") ;
}

function ExposicionesPage() {
  const [exposiciones, setExposiciones] = useState([]);

  useEffect(() => {
    async function fetchExposiciones() {
      try {
        const response = await api.get("/exposiciones");
        setExposiciones(response.data);
      } catch (error) {
        console.error(error.response?.status, error.response?.data ?? error.message);
      }
    }

    fetchExposiciones();
  }, []);

  return (
  <>
  <section>

    <h1>Exposiciones</h1>

    <ul>
      {exposiciones.map((exposicion) => (
        <li key={exposicion.id}>
          <h2>{exposicion.titulo}</h2>
          <p>
            Del {formatearFecha(exposicion.fecha_inicio)} al{" "}
            {formatearFecha(exposicion.fecha_fin)}
          </p>
        </li>
      ))}
    </ul>

  </section>
  </>
  );
}

export default ExposicionesPage;