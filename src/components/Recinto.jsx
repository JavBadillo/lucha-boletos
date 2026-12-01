import './Recinto.css'

// Datos de prueba

const recinto = {
  nombre: 'Arena Pepe Cisneros',
  direccion: 'Calzada Madero 113, Centro',
  ciudad: 'Oaxaca',
  telefonos: [
    { texto: '951 000 0000', enlace: 'tel:+529510000000' },
    { texto: '951 000 0001', enlace: 'tel:+529510000001' },
  ],
  foto: '/images/venue/portada-arena.jpg',
  mapa: 'https://www.google.com/maps/place/Arena+Pepe+Cisneros/@17.0631709,-96.7330702,19.73z/data=!4m15!1m8!3m7!1s0x85c7221486a23ee9:0xf8001e0f05ded35a!2sFrancisco+I.+Madero+113,+Santa+Mar%C3%ADa+del+Marquesado,+Centro,+68000+Oaxaca+de+Ju%C3%A1rez,+Oax.!3b1!8m2!3d17.0631532!4d-96.7329311!16s%2Fg%2F11yjgrdb1d!3m5!1s0x85c7236da23f666b:0xa36bdb83c4a2c4bc!8m2!3d17.0631532!4d-96.7329311!16s%2Fg%2F11fk53_0tl?entry=ttu&g_ep=EgoyMDI2MTEyMy4wIKXMDSoASAFQAw%3D%3D',
}

export default function Recinto() {
  return (
    <section id="recinto" className="recinto" aria-labelledby="titulo-recinto">
      <div className="contenedor recinto-contenido">
        <img
          className="recinto-foto"
          src={recinto.foto}
          alt="Interior de la Arena Pepe Cisneros con el ring y el público"
          loading="lazy"
        />

        <div className="recinto-datos">
          <p className="recinto-etiqueta">Recinto</p>
          <h2 id="titulo-recinto">{recinto.nombre}</h2>
          <span className="recinto-linea" aria-hidden="true"></span>

          <dl className="recinto-lista">
            <div>
              <dt>Dirección</dt>
              <dd>
                {recinto.direccion}
                <br />
                {recinto.ciudad}
              </dd>
            </div>
            <div>
              <dt>Informes y ventas</dt>
              <dd>
                {recinto.telefonos.map((telefono) => (
                  <a
                    key={telefono.enlace}
                    href={telefono.enlace}
                    className="recinto-telefono"
                  >
                    {telefono.texto}
                  </a>
                ))}
              </dd>
            </div>
          </dl>

          <a
            href={recinto.mapa}
            className="recinto-enlace"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Cómo llegar a ${recinto.nombre} (se abre en una pestaña nueva)`}
          >
            Cómo llegar <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  )
}