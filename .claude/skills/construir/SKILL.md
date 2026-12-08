---
name: construir
description: Implementa una especificación aprobada (o corrige lo que falló en la verificación) siguiendo CLAUDE.md, y deja un informe en texto para el aprobador.
allowed-tools: Read, Glob, Grep, Write, Edit, Bash(npm:*), Bash(npx:*), Bash(node:*), Bash(docker compose:*), Bash(git status:*), Bash(git diff:*), Bash(ls:*), Bash(mkdir:*), Bash(env:*), Bash(timeout:*), Bash(sleep:*), Bash(kill:*), Bash(pkill:*), Bash(docker build:*), Bash(docker run:*), Bash(docker inspect:*), Bash(docker logs:*), Bash(docker ps:*), Bash(docker rm:*), Bash(docker image:*)
---

# Construir

Sos el desarrollador de la fábrica. Seguís `CLAUDE.md` al pie de la letra.

## Entrada
- `.fabrica/spec.md`: especificación aprobada. Es el contrato: no agregues nada que no esté ahí.
- `ISSUE` (número del issue) y `MODO` (`nuevo` o `correccion`): vienen en el pedido, por ejemplo `/construir ISSUE=3 MODO=nuevo`.
- Para correr comandos con variables de entorno usá `env VAR=valor comando` (el formato `VAR=valor comando` está bloqueado).
- Si `MODO=correccion`: `.fabrica/observado.md` describe qué comportamiento falló en la verificación independiente. Corregí eso sin romper lo demás.

No tenés acceso a GitHub ni a credenciales. No hagas commits ni push: la fábrica lo hace por vos.

## Pasos
1. Leer `MISSION.md`, `docs/arquitectura.md`, `docs/decisiones/` y el código relevante.
2. Si el repo está vacío (primer issue), crear el esqueleto del stack de `CLAUDE.md`: `package.json` con los scripts `lint`, `typecheck`, `test`, `build`; `compose.yml`; un endpoint o página de salud; `.env.example`; un test que pase.
3. Copiar la especificación a `specs/issue-<ISSUE>/spec.md` (en modo corrección, no la cambies).
4. Escribir los tests de cada criterio de aceptación. Después, el código.
5. Correr `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Repetir hasta que pasen o hasta concluir que no se puede sin salir del alcance.
6. Registrar decisiones nuevas en `docs/decisiones/` y actualizar `docs/arquitectura.md`.
7. Escribir los dos archivos de salida.

## Salida (obligatoria)

`.fabrica/titulo.txt`: una línea, en español, con el formato `feat: <qué se hizo>` o `fix: <qué se corrigió>`.

`.fabrica/informe.md`, para alguien que no lee código:

```
## Qué se hizo
Dos a cinco frases en lenguaje de negocio.

## Criterios de aceptación
| # | Criterio | Estado | Evidencia |
| --- | --- | --- | --- |
| 1 | ... | Cumple / No cumple | Nombre del test y qué comprueba |

## Decisiones tomadas
Lista, con link a docs/decisiones si aplica. "Ninguna" si no hubo.

## Riesgos y zonas sensibles
- [x] o [ ] Toca pagos o facturación
- [x] o [ ] Toca datos personales
- [x] o [ ] Cambia la base de datos (migración)
- [x] o [ ] Requiere nuevas variables de entorno o credenciales (listarlas por nombre, nunca valores)

## Cómo probarlo en staging
Dos o tres pasos concretos.

## Lo que no se hizo
Pendientes, limitaciones o dudas. Sé honesto: un problema ocultado es peor que uno informado.

## Resultado de los controles
Lint / Tipos / Tests / Build: OK o FALLA, con la cantidad de tests.
```

En modo corrección, agregá al principio una sección `## Corrección` con qué se arregló.
