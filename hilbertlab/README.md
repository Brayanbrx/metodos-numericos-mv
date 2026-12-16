# HilbertLab — instalación y comandos

Simulador gráfico para el cálculo y análisis numérico de matrices de Hilbert de orden N × N.
Aplicación web (React + TypeScript + Vite) que realiza todos los cálculos en el navegador.

| Estudiante | Código | Materia | Docente |
|---|---|---|---|
| Brayan Edgar Blanco Camacho | 219182965 | Métodos Numéricos · MV | Ramiro Burgoa |

> La presentación del proyecto, con capturas y resultados, está en el [README principal](../README.md).
> La documentación técnica y el manual de usuario están en [docs/DOCUMENTACION.md](docs/DOCUMENTACION.md) (también dentro de la aplicación).
> El plan completo está en [docs/PLAN_DESARROLLO.md](docs/PLAN_DESARROLLO.md).
> Aplicación publicada: https://metodos-numericos-app-seven.vercel.app

## Requisitos

- [Node.js](https://nodejs.org) LTS **22.12 o superior** (la versión de referencia está en `.nvmrc`).
- npm (se instala junto con Node.js).

No se necesita ninguna otra instalación global: las librerías del proyecto se instalan en la carpeta `node_modules`.

## Instalación

### Windows

Doble clic en `setup.cmd`, o desde una terminal en la carpeta del proyecto:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup.ps1
```

Si Node.js no está instalado, el script puede instalarlo con winget:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup.ps1 -InstallNode
```

### macOS / Linux

```bash
bash setup.sh
```

Si usas [nvm](https://github.com/nvm-sh/nvm), el script selecciona automáticamente la versión de `.nvmrc`.

### Manual (cualquier sistema)

```bash
npm ci          # instala las versiones exactas de package-lock.json
npm test        # pruebas
npm run build   # compilación
```

Los scripts de instalación comprueban la versión de Node, ejecutan `npm ci`, las pruebas y la compilación.
Usa `-SkipVerify` (Windows) o `--skip-verify` (macOS/Linux) para instalar sin probar ni compilar.

## Comandos

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo en http://localhost:5173 |
| `npm test` | Ejecuta las pruebas una vez (Vitest) |
| `npm run test:watch` | Pruebas en modo observación |
| `npm run build` | Compila la aplicación en `dist/` |
| `npm run preview` | Sirve la compilación de `dist/` localmente |
| `npm run lint` | Revisión estática del código (oxlint) |

## Tecnologías

React, TypeScript, Vite, Tailwind CSS, Decimal.js, Plotly.js, KaTeX, marked, React Router, Lucide React, IBM Plex (tipografía) y Vitest.
