export function procesarError(error){

    const status = error.response?.status;
    const data = error.response?.data;

    if (!error.response){
        return {general: "error de red revisa tu conexion e intenta nuevamente", campos: {}};
    }

    if(status === 404){
        return {general: "no se encontro", campos: {} };

    }

    //Validación: { nombre: ["Este campo es requerido."] }
    if (status === 400 && data && typeof data == "object"){
        const campos = {};
        Object.entries(data).forEach(([campo, mensajes]) => {
        if (Array.isArray(mensajes)) campos[campo] = mensajes.join(' ');
        });

        if (Object.keys(campos).length > 0) {
            return { general: "revisa los datos del formulario.", campos};
        }
        return { general: "la solicitud no es válida", campos};

    }

    return {general: "ocurrio un error en el servidor. Intenta más tarde", campos: {} }
}

