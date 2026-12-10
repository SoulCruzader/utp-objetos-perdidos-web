# Objetos Perdidos UTP

Aplicación web para reportar y buscar objetos perdidos o encontrados en la Universidad Tecnológica del Perú. La aplicación usa React, Vite y Supabase (Auth, Database y Storage).

## Configuración local

1. Instala Node.js 24 y las dependencias con `npm ci`.
2. Copia `.env.example` a `.env` y completa `VITE_SUPABASE_URL` y `VITE_SUPABASE_PUBLISHABLE_KEY` desde la configuración del proyecto Supabase. La clave publicable se usa en el cliente; nunca pongas una clave `service_role` en el frontend.
3. Ejecuta la migración `supabase/migrations/20261210000000_logica_reportes.sql` en Supabase SQL Editor o usando Supabase CLI enlazada al proyecto.
4. Ejecuta `npm run dev`.

## Funcionalidad

- Registro e inicio de sesión con correo institucional `@utp.edu.pe`.
- Publicación de reportes de objetos perdidos/encontrados, con foto opcional.
- Búsqueda por palabras clave, tipo y categoría.
- Vista de detalle y solicitud de devolución para objetos encontrados.

La aplicación solo lee el conjunto más reciente de hasta 100 reportes en la búsqueda. La configuración de Auth debe requerir confirmación de correo. Revisa las políticas RLS existentes del proyecto antes de aplicar la migración, ya que las políticas permisivas existentes se combinan con las nuevas.
