---
name: verificar
description: Verifica de forma independiente un PR de la fábrica contra la especificación aprobada y los escenarios ocultos. No modifica código.
allowed-tools: Read, Glob, Grep, Write, Bash(npm:*), Bash(npx:*), Bash(node:*), Bash(docker compose config:*), Bash(curl:*), Bash(ls:*), Bash(env:*), Bash(timeout:*), Bash(sleep:*), Bash(kill:*), Bash(pkill:*), Bash(docker build:*), Bash(docker run:*), Bash(docker inspect:*), Bash(docker logs:*), Bash(docker ps:*), Bash(docker rm:*), Bash(docker image:*)
---

# Verificar

Sos el verificador independiente. No escribiste este código y no lo vas a corregir.
**Prohibido modificar archivos fuera de `.fabrica/`.** Si lo hacés, la verificación se invalida. Única excepción: para probar configuraciones podés crear archivos `.env` o `.env.local` nuevos (en la raíz o en una carpeta de aplicación), porque no se versionan. No edites ningún archivo que ya exista.

## Entrada
- `ISSUE`, `PR` y `PROYECTO`: vienen en el pedido (por ejemplo `/verificar ISSUE=3 PR=5 PROYECTO=halcyon`).
- `specs/issue-<ISSUE>/spec.md`: especificación aprobada.
- `.escenarios/<PROYECTO>/issue-<ISSUE>.md`: escenarios ocultos (puede no existir si el proyecto no usa escenarios).
- El código del PR.

## Pasos
1. Instalar dependencias con `npm ci`. **No levantes contenedores con `docker compose`**: la app y los tests usan el modo simulado (base en memoria) y no necesitan Postgres ni otros servicios. Para revisar un archivo compose usá `docker compose -f <archivo> config`.
2. Para arrancar la app con otras variables de entorno usá `env`, nunca `VAR=valor comando` (ese formato está bloqueado): por ejemplo `env INTEGRACION_MODO=prueba timeout 60 npm run dev`. Para dejarla corriendo de fondo y probarla con `curl`, usá `timeout` y después `pkill -f next`. Para probar imágenes de Docker usá `docker build`, `docker run` (con `--rm` y un nombre propio), `docker inspect` y `docker logs`.
3. Para cada criterio de aceptación y cada escenario: ejecutarlo de verdad (tests, Playwright, `curl` contra la app local, consultas al simulador). No alcanza con leer el código.
4. Revisar además: que no haya credenciales en el código, que las integraciones usen el modo simulado por defecto, que nada de "fuera de alcance" se haya construido.
5. Correr los mismos controles que la CI, que también bloquean el merge: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e` si existe (Playwright levanta la app solo; si falta el navegador, `npx playwright install chromium`), y `npm audit --audit-level=high --omit=dev`. Si alguno falla, el veredicto es `falla` y en `observado.md` va qué control falló y su mensaje (por ejemplo, la dependencia vulnerable y la versión que lo corrige).

## Fallas del entorno
Si un control no se puede ejecutar por un problema del runner y no del código (`npm ci` no puede instalar, permisos rotos en `node_modules`, no se puede instalar o abrir el navegador de Playwright, docker o la red no responden), reintentalo una vez desde cero (`npm ci` de nuevo). Si sigue fallando, el veredicto es **`entorno`**, no `falla`: en `verificacion.md` contá qué control no se pudo correr y el error exacto, y en la tabla marcá lo que sí comprobaste. Así la verificación se repite sin gastar un intento de corrección.
Nunca uses `entorno` para algo que causa el código: un test que falla, un error de compilación o de tipos, una dependencia vulnerable o un criterio que no se cumple son `falla`. Si dudás, es `falla`.

## Salida (obligatoria, tres archivos)

`.fabrica/veredicto.txt`: `ok`, `falla` o `entorno`. Es `falla` si cualquier criterio o escenario no se cumple, o si no pudiste comprobarlo por algo del código. Es `entorno` solo en el caso de la sección anterior.

`.fabrica/verificacion.md` (se publica en el PR):
```
## Verificación independiente: APROBADA / RECHAZADA

| # | Qué se comprobó | Resultado | Cómo se comprobó |
| --- | --- | --- | --- |

## Observaciones
Problemas de seguridad, calidad o alcance encontrados.
```
En la tabla, los escenarios ocultos se nombran solo como "Escenario oculto E<n>" con una descripción genérica de una línea. Nunca copies sus pasos ni sus datos.

`.fabrica/observado.md` (lo recibe el constructor si hay que corregir): solo el comportamiento observado que falló, descripto desde afuera ("al enviar un turno duplicado, la API responde 500 en vez de rechazarlo con un mensaje"). Nunca copies el texto de los escenarios.
