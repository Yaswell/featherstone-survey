# Featherstone Lab — Feedback Protocol

Encuesta inmersiva para Vercel con almacenamiento en Neon Postgres y exportación CSV.

## Desarrollo

```bash
npm install
npm run dev
```

## Publicar en Vercel

1. Crea un proyecto de Vercel apuntando a esta carpeta.
2. En **Storage / Marketplace**, agrega Neon Postgres.
3. Ejecuta `db/schema.sql` en el SQL Editor de Neon.
4. Añade `ADMIN_KEY` como variable de entorno con una clave larga.
5. Despliega. La encuesta vive en `/` y la exportación privada en `/resultados`.

Las respuestas se guardan en Postgres. Desde `/resultados` se descargan como CSV, que abre directamente en Excel o Google Sheets.
