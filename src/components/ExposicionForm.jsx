import { useEffect, useState } from "react";
import api from "../services/api";

const FORMULARIO_VACIO = {
  titulo: "",
  fecha_inicio: "",
  fecha_fin: "",
  obras: [],
};

//comprobar formato YYYY-MM-DD y que la fecha exista

function esFechaValida(texto) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(texto)) return false;
  const fecha = new Date(`${texto}T00:00:00Z`);
  return (
    !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(texto)
  );
}

function validar({ titulo, fecha_inicio, fecha_fin, obras }) {
  const errores = {};

  if (!titulo.trim()) {
    errores.titulo = "El título es obligatorio.";
  }
  if (!esFechaValida(fecha_inicio)) {
    errores.fecha_inicio = "Ingresa una fecha válida con formato YYYY-MM-DD.";
  }
  if (!esFechaValida(fecha_fin)) {
    errores.fecha_fin = "Ingresa una fecha válida con formato YYYY-MM-DD.";
  } else if (esFechaValida(fecha_inicio) && fecha_fin < fecha_inicio) {
    errores.fecha_fin = "No puede ser anterior a la fecha de inicio.";
  }
  if (obras.length === 0) {
    errores.obras = "Selecciona al menos una obra.";
  }

  return errores;
}

const CAMPOS = ["titulo", "fecha_inicio", "fecha_fin", "obras"];

// convierte la respuesta 400 de la API en un mensaje por campo

function obtenerErroresAPI(data) {
  const errores = {};

  CAMPOS.forEach((campo) => {
    if (data?.campo[campo]) {
      errores[campo] = [data[campo]]
        .flat()
        .flatMap((item) =>
          typeof item === "string" ? item : Object.values(item).flat(),
        )
        .join(" ");
    }
  });

  return errores;
}

//mensaje general para los errores que no pertenecen a un campo
function obtenerMensajeEnvio(error) {
  if (!error.response) {
    return "No se pudo conectar con el servidor.";
  }
  if (error.response.status === 404) {
    return "No se encontró el recurso solicitado.";
  }
  return "No se pudo crear la exposición. Intenta de nuevo.";
}

function ExposicionForm({ onCreada }) {
  const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

  const [obras, setObras] = useState([]);

  const [cargandoObras, setCargandoObras] = useState(true);

  const [errorObras, setErrorObras] = useState("");

  const [enviando, setEnviando] = useState(false);

  const [errorEnvio, setErrorEnvio] = useState("");

  const [exito, setExito] = useState("");

  const [errores, setErrores] = useState({});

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

  // agrega o quita el id de la obra segun se marque o desmarque

  function handleObraChange(event) {
    const id = Number(event.target.value);
    const seleccionadas = event.target.checked
      ? [...formulario.obras, id]
      : formulario.obras.filter((obraId) => obraId !== id);
    setFormulario({ ...formulario, obras: seleccionadas });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorEnvio("");
    setExito("");

    const nuevosErrores = validar(formulario);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    setEnviando(true);

    try {
      await api.post("/exposiciones/", formulario);
      setFormulario(FORMULARIO_VACIO);
      setExito("Exposición creada correctamente.");
      onCreada();
    } catch (error) {
      const erroresAPI =
        error.response?.status === 400
          ? obtenerErroresAPI(error.response.data)
          : {};
      if (Object.keys(erroresAPI).length > 0) {
        setErrores(erroresAPI);
      } else {
        setErrorEnvio(obtenerMensajeEnvio(error));
      }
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
      {errores.titulo && <p role="alert">{errores.titulo}</p>}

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
      {errores.fecha_inicio && <p role="alert">{errores.fecha_inicio}</p>}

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
      {errores.fecha_fin && <p role="alert">{errores.fecha_fin}</p>}

      <fieldset>
        <legend>Obras ({formulario.obras.length} seleccionadas)</legend>
        {cargandoObras && <p>Cargando obras...</p>}
        {errorObras && <p role="alert">{errorObras}</p>}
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
      {errores.obras && <p role="alert">{errores.obras}</p>}

      {errorEnvio && <p role="alert">{errorEnvio}</p>}
      {exito && <p role="status">{exito}</p>}

      <button type="submit" disabled={enviando}>
        {enviando ? "Creando..." : "Crear exposición"}
      </button>
    </form>
  );
}

export default ExposicionForm;
