export default function PieDePagina() {
  return (
    <footer className="pie">
      <div className="contenedor">
        <div className="pie-columnas">
          <div>
            <p className="logotipo">
              Lucha<span>Boletos</span>
            </p>
            <p className="pie-texto">
              Venta de boletos para la lucha libre en México.
            </p>
          </div>
          <div>
            <h2 className="pie-titulo">Recinto</h2>
            <address className="pie-texto">
              Arena Pepe Cisneros
              <br />
              Calzada Madero 113
              <br />
              Centro, Oaxaca
            </address>
          </div>
        </div>
        <p className="pie-inferior">
          © 2026 LuchaBoletos. Proyecto escolar en desarrollo con datos de
          prueba.
        </p>
      </div>
    </footer>
  )
}