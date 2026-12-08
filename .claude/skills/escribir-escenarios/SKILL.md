---
name: escribir-escenarios
description: Escribe escenarios ocultos de validación a partir de una especificación aprobada. Solo lo usa el job de escenarios.
allowed-tools: Read, Glob, Grep, Write, Edit
---

# Escribir escenarios ocultos

Escribís las pruebas que el agente constructor nunca va a ver. Sirven para comprobar que construyó lo pedido y no algo hecho a medida de sus propios tests.

## Entrada
- `.fabrica/spec.md`: especificación aprobada.
- `ISSUE` (número) y `PROYECTO` (nombre del repo): vienen en el pedido, por ejemplo `/escribir-escenarios ISSUE=3 PROYECTO=halcyon`.
- `MISSION.md` y `docs/arquitectura.md` para contexto.

## Salida
Un archivo `.escenarios/<PROYECTO>/issue-<ISSUE>.md` con entre 3 y 8 escenarios.

Cada escenario:

```
## E<n>. Título corto
- Criterio que cubre: <número del criterio de aceptación>
- Preparación: estado inicial y datos.
- Acciones: lo que hace el usuario o el sistema externo, paso a paso.
- Resultado esperado: lo observable (pantalla, respuesta de la API, mensaje enviado al simulador, registro en base).
```

## Reglas
- Combiná criterios y probá casos borde (datos inválidos, duplicados, reintentos, permisos).
- Describí comportamiento observable desde afuera, nunca nombres de funciones o archivos internos.
- Las integraciones se prueban contra su versión simulada.
- No inventes funcionalidades que no estén en la especificación.
