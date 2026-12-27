import api from './api';

export const obtenerCategorias = () => api.get('/categorias/');

export const crearCategoria = (nombre) => api.post('/categorias/', { nombre });
