#!/usr/bin/env bash
# HilbertLab - instalacion de dependencias (macOS / Linux / Git Bash)
#
# Uso:
#   bash setup.sh                # instala, prueba y compila
#   bash setup.sh --skip-verify  # solo instala
#
# Las librerias del proyecto se instalan en ./node_modules (no en el sistema).
# Si falta Node.js, el script indica como instalarlo (nvm usa el archivo .nvmrc).

set -euo pipefail
cd "$(dirname "$0")"

MIN_NODE="22.12.0"
SKIP_VERIFY=0
[ "${1:-}" = "--skip-verify" ] && SKIP_VERIFY=1

step() { printf '\n==> %s\n' "$1"; }
ok()   { printf '    OK: %s\n' "$1"; }
fail() { printf '\nERROR: %s\n' "$1" >&2; exit 1; }

version_ge() { [ "$(printf '%s\n%s\n' "$2" "$1" | sort -V | head -n1)" = "$2" ]; }

# 1. Node.js
step "Comprobando Node.js (minimo $MIN_NODE)"
if [ -s "${NVM_DIR:-$HOME/.nvm}/nvm.sh" ]; then
  set +u  # nvm no es compatible con 'set -u'
  # shellcheck disable=SC1091
  . "${NVM_DIR:-$HOME/.nvm}/nvm.sh"
  nvm install >/dev/null && nvm use >/dev/null || true
  set -u
fi

if ! command -v node >/dev/null 2>&1; then
  fail "Node.js no esta instalado. Instala Node.js LTS (>= $MIN_NODE) desde https://nodejs.org o con nvm: 'nvm install' en esta carpeta."
fi
NODE_VERSION="$(node -v | sed 's/^v//')"
version_ge "$NODE_VERSION" "$MIN_NODE" || fail "Node $NODE_VERSION es demasiado antiguo; se requiere >= $MIN_NODE."
ok "Node $NODE_VERSION"
command -v npm >/dev/null 2>&1 || fail "npm no se encuentra en el PATH."
ok "npm $(npm -v)"

# 2. Dependencias del proyecto (versiones exactas de package-lock.json)
step "Instalando dependencias del proyecto en ./node_modules"
if [ -f package-lock.json ]; then npm ci; else npm install; fi
ok "Dependencias instaladas"

# 3. Verificacion
if [ "$SKIP_VERIFY" -eq 0 ]; then
  step "Ejecutando pruebas";  npm test;      ok "Pruebas aprobadas"
  step "Compilando";          npm run build; ok "Compilacion correcta (carpeta dist)"
fi

printf '\nListo. Para iniciar la aplicacion:\n    npm run dev     -> http://localhost:5173\n'
