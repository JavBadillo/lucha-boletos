import Encabezado from './components/Encabezado.jsx'
import PieDePagina from './components/PieDePagina.jsx'
import Inicio from './pages/Inicio.jsx'

export default function App() {
  return (
    <div className="aplicacion">
      <Encabezado />
      <main className="principal">
        <Inicio />
      </main>
      <PieDePagina />
    </div>
  )
}