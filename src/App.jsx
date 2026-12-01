import { Routes, Route } from 'react-router-dom'
import Encabezado from './components/Encabezado.jsx'
import PieDePagina from './components/PieDePagina.jsx'
import ScrollAlInicio from './components/ScrollAlInicio.jsx'
import Inicio from './pages/Inicio.jsx'
import Cartelera from './pages/Cartelera.jsx'
import DetalleEvento from './pages/DetalleEvento.jsx'
import NoEncontrado from './pages/NoEncontrado.jsx'

export default function App() {
  return (
    <div className="aplicacion">
      <ScrollAlInicio />
      <Encabezado />
      <main className="principal">
        <Routes>
          <Route path="/" element={<Inicio />} />
          <Route path="/cartelera" element={<Cartelera />} />
          <Route path="/evento/:id" element={<DetalleEvento />} />
          <Route path="*" element={<NoEncontrado />} />
        </Routes>
      </main>
      <PieDePagina />
    </div>
  )
}