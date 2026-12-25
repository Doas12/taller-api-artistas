import { useState } from "react";
import { procesarError } from "../utils/errores";


//se usa ese formato regular para hacer una validacion de formato de correo
const FORMATO_CORREO= /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SIN_ERRORES = { general: "", campos: {}}
//props artista, onGuardar y texto boton
function ArtistaForm({ artista, onGuardar, textoBoton}){

    const [datos, setDatos] = useState({

        nombre: artista?.nombre ?? "",
        biografia: artista?.biografia ?? "",
        contacto: artista?.contacto ?? "",
    });
    
    const [imagen, setImagen] = useState(null);
    const [errores, setErrores] = useState(SIN_ERRORES);
    const [enviando, setEnviando] = useState(false);

    const cambiar = (e) => setDatos({ ...datos, [e.target.name]: e.target.value})

    async function enviar(e) {

    e.preventDefault();

    const formulario = e.target;

    const limpios = {

      nombre: datos.nombre.trim(),
      biografia: datos.biografia.trim(),
      contacto: datos.contacto.trim(),
    };

    // Validación antes de llamar a la API
    const campos = {};
    
    if (!limpios.nombre) campos.nombre = 'El nombre es obligatorio.';

    if (limpios.contacto && !FORMATO_CORREO.test(limpios.contacto)) {
      campos.contacto = 'Ingresa un correo válido, ejemplo: nombre@correo.cl';
    }

    if (Object.keys(campos).length > 0) {
      setErrores({ general: '', campos });
      return;
    }

    setErrores(SIN_ERRORES);
    setEnviando(true);


    try {
      await onGuardar({ ...limpios, imagen });
      if (!artista) {   // solo al crear se limpia el formulario
        setDatos({ nombre: '', biografia: '', contacto: '' });
        setImagen(null);
        formulario.reset();
      }
    } catch (error) {
      setErrores(procesarError(error));
    } finally {
      setEnviando(false);
    }
    
  }

  const errorDe = (campo) => errores.campos[campo] && <small style={{ color: 'crimson' }}>{errores.campos[campo]}</small>;

  return (

    <form onSubmit={enviar} noValidate style={{ display: 'grid', gap: '0.5rem', maxWidth: 400 }}>
      {errores.general && <p role="alert" style={{ color: 'crimson' }}>{errores.general}</p>}

      <label>
        Nombre
        <input name="nombre" value={datos.nombre} onChange={cambiar} maxLength={100} />
      </label>
      {errorDe('nombre')}

      <label>
        Biografía
        <textarea name="biografia" value={datos.biografia} onChange={cambiar} rows={3} />
      </label>
      {errorDe('biografia')}

      <label>
        Correo de contacto
        <input type="email" name="contacto" value={datos.contacto} onChange={cambiar} />
      </label>
      {errorDe('contacto')}

      <label>
        Imagen (opcional)
        <input type="file" accept="image/*" onChange={(e) => setImagen(e.target.files[0] ?? null)} />
      </label>
      {errorDe('imagen')}

      <button type="submit" disabled={enviando}>
        {enviando ? 'Guardando...' : textoBoton}
      </button>
    </form>
  );
}

export default ArtistaForm