import { useState } from "react";

const FORMULARIO_VACIO = {
    titulo: "",
    fecha_inicio: "",
    fecha_fin: "",
};

function ExposicionForm() {
    const [formulario, setFormulario] = useState(FORMULARIO_VACIO);

    function handleChange(event) {
        const { name, value } = event.target;
        setFormulario({ ...formulario, [name]: value });
    }

    function handleSubmit(event) {
        event.preventDefault();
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

        <button type="submit">Crear exposición</button>
    </form>
    
    )
}


export default ExposicionForm;