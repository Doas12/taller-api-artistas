import { useEffect, useState } from "react";
import api from "../services/api";

const FORMULARIO_VACIO = {
  titulo: "",
  fecha_inicio: "",
  fecha_fin: "",
  obras: [],
};

function ExposicionForm({ onCreada }) {
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

  const [obras, setObras] = useState([]);

  const [cargandoObras, setCargandoObras] = useState(true);

  const [errorObras, setErrorObras] = useState("");

  const [enviando, setEnviando] = useState(false);

  const [errorEnvio, setErrorEnvio] = useState("");

  const [exito, setExito] = useState("");

  useEffect(() => {
    async function fetchObras() {
      try {
        const response = await api.get("/obras/");
        setObras(response.data);
      } catch (error) {
        setErrorObras(
          error.response
            ? "No se pudieron cargar las obras. Intenta de nuevo."
            : "No se pudo conectar con el servidor.",
        );
      } finally {
        setCargandoObras(false);
      }
    }

    fetchObras();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setFormulario({ ...formulario, [name]: value });
  }

  function handleObraChange(event) {
    const id = Number(event.target.value);
    const seleccionadas = event.target.checked
      ? [...formulario.obras, id]
      : formulario.obras.filter((obraId) => obraId !== id);
    setFormulario({ ...formulario, obras: seleccionadas });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setEnviando(true);
    setErrorEnvio("");
    setExito("");

    try {
      await api.post("/exposiciones/", formulario);
      setFormulario(FORMULARIO_VACIO);
      setExito("Exposición creada correctamente.");
      onCreada();
    } catch (error) {
      setErrorEnvio(
        error.response
          ? "No se pudo crear la exposicion. Revisa los datos ingresados."
          : "No se pudo conectar con el servidor.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Nueva exposición</h2>

      <label>
        Título
        <input
          type="text"
          name="titulo"
          value={formulario.titulo}
          onChange={handleChange}
        />
      </label>

      <label>
        Fecha de inicio
        <input
          type="text"
          name="fecha_inicio"
          placeholder="YYYY-MM-DD"
          value={formulario.fecha_inicio}
          onChange={handleChange}
        />
      </label>

      <label>
        Fecha de término
        <input
          type="text"
          name="fecha_fin"
          placeholder="YYYY-MM-DD"
          value={formulario.fecha_fin}
          onChange={handleChange}
        />
      </label>

      <fieldset>
        <legend>Obras ({formulario.obras.length} seleccionadas)</legend>
        {cargandoObras && <p>Cargando obras...</p>}
        {errorObras && <p role="alert">{errorObras}</p>}\
        {!cargandoObras && !errorObras && obras.length === 0 && (
          <p>No hay obras disponibles.</p>
        )}
        {obras.map((obra) => (
          <label key={obra.id}>
            <input
              type="checkbox"
              value={obra.id}
              checked={formulario.obras.includes(obra.id)}
              onChange={handleObraChange}
            />
            {obra.titulo} ({obra.artista.nombre})
          </label>
        ))}
      </fieldset>

      {errorEnvio && <p role="alert">{errorEnvio}</p>}
      {exito && <p role="status">{exito}</p>}

      <button type="submit" disabled={enviando}>
        {enviando ? "Creando..." : "Crear exposición"}
      </button>
    </form>
  );
}

export default ExposicionForm;
