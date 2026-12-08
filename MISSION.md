# Halcyon Web

La web presenta los sistemas de Halcyon a pymes, clubes e instituciones. Permite explorar los servicios y enviar consultas de presupuesto.

Los archivos de la web se sirven desde Nginx. La API de Node guarda consultas y borradores en SQLite y usa el correo configurado en producción. Docker genera imágenes separadas para la web y la API. Staging usa su propio almacenamiento.
