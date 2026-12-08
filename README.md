# halcyon-web

## Fábrica y despliegue

La rama `dev` se usa para staging y `main` para producción. Los workflows generan las imágenes `ghcr.io/ar-halcyon/halcyon-web` y `ghcr.io/ar-halcyon/halcyon-api` con el SHA del commit. La API de staging guarda los datos en un volumen independiente y tiene el correo deshabilitado. Producción conserva el volumen existente `halcyon_datos` y el redireccionamiento de `www`.

Validación local con Node 22.13 o posterior y Docker:

```sh
npm ci
npm run lint
npm run typecheck
npm test
npm run build
```

Para habilitar los despliegues, configurá `WEB_STAGING_DIR` y `WEB_PRODUCCION_DIR` con rutas que pueda escribir el usuario de despliegue. En producción, el directorio contiene el archivo `.env` de la API. Para staging, configurá el DNS de `web-staging.halcyon.com.ar` en el proveedor de la zona.

Para activar la fábrica, instalá la GitHub App de Halcyon en el repositorio y compartí las credenciales y variables de fábrica con este repo. Habilitá el repositorio para el token de lectura de la plataforma y agregá `ar-halcyon/halcyon-web` a su lista de repositorios. La rama `dev` debe existir antes de enviar el primer requerimiento.
