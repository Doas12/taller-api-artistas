import { Routes, Route, Link } from 'react-router-dom';
import GaleriaPage from './pages/GaleriaPage';
import ObraDetallePage from './pages/ObraDetallePage';
import ArtistasPage from './pages/ArtistasPage';
import ArtistaDetallePage from './pages/ArtistaDetallePage';
import ExposicionesPage from './pages/ExposicionesPage';

export default function App() {
  return (
    <>
      <nav style={{ display: 'flex', gap: '1rem', padding: '1rem' }}>
        <Link to="/">Galería</Link>
        <Link to="/artistas">Artistas</Link>
        <Link to="/exposiciones">Exposiciones</Link>
      </nav>

      <main style={{ padding: '1rem' }}>
        <Routes>
          <Route path="/" element={<GaleriaPage />} />
          <Route path="/obras/:id" element={<ObraDetallePage />} />
          <Route path="/artistas" element={<ArtistasPage />} />
          <Route path="/artistas/:id" element={<ArtistaDetallePage />} />
          <Route path="/exposiciones" element={<ExposicionesPage />} />
          <Route path="*" element={<h2>Página no encontrada (404)</h2>} />
        </Routes>
      </main>
    </>
  );
}