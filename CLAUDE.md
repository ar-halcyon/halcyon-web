# Reglas de la fábrica de Halcyon Web

- Leé `MISSION.md` y la especificación del issue antes de editar.
- La web usa HTML, CSS y JavaScript. Nginx sirve los archivos estáticos y Node 22 atiende el formulario con SQLite. Conservá esta arquitectura salvo decisión aprobada.
- Escribí documentación, especificaciones e informes en español. Usá inglés en identificadores de código.
- Verificá los cambios con `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`. Las pruebas usan una base descartable y el envío de correo deshabilitado.
- Documentá la entrega en `.fabrica/informe.md` y la especificación aprobada en `specs/issue-N/spec.md`.
- Protegé los datos del formulario y evitá registrar valores sensibles. Leé las credenciales desde el entorno.
- Los cambios en los workflows, las skills y estas reglas los realiza un aprobador.
- La base de integración es `dev`. Producción recibe cambios mediante el pase supervisado desde Ramas.
