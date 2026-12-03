# LuchaBoletos

Plataforma web de venta de boletos para funciones de lucha libre de la Arena Pepe Cisneros (Oaxaca). Proyecto escolar, versión 1.

**Sitio publicado:** (pega aquí tu dirección de Vercel)

## Tecnologías
React + Vite · Supabase (PostgreSQL, Auth, RLS) · GitHub · Vercel

## Funciones de la versión 1
- Cartelera, detalle de cada función, recinto e información.
- Registro e inicio de sesión.
- Plano interactivo con 410 asientos numerados y entrada general (200 lugares).
- Precios por zona y fila, validados en el servidor.
- Reserva temporal de 10 minutos, carrito modificable y pago simulado.
- Un boleto con código único por persona.

## Ejecutar en una computadora
1. `npm install`
2. Copiar `.env.example` como `.env.local` y escribir la dirección y la clave pública de Supabase.
3. `npm run dev`

## Base de datos
Los archivos `supabase/001` a `010` crean las tablas, los datos, la seguridad y las funciones, en ese orden.