# HilbertLab — Plan de desarrollo v1.0

> Simulador gráfico para el cálculo y análisis numérico de matrices de Hilbert de orden N × N.

| Información | Detalle |
|---|---|
| Materia | Métodos Numéricos |
| Unidad | Unidad 3 — Métodos matriciales |
| Versión objetivo | 1.0.0 |
| Tipo | Aplicación web SPA |
| Lenguaje | TypeScript |
| Arquitectura | Clean Architecture simplificada, tres capas |
| Despliegue | Vercel (plan Hobby): https://metodos-numericos-app-seven.vercel.app — el plan original proponía Azure Static Web Apps (sección 15) |
| Esfuerzo estimado | 13 horas efectivas, aproximadamente 3 jornadas |
| Estado | Versión 1.0: F0 a F5 completadas |

## 1. Descripción y justificación

HilbertLab es una aplicación educativa que permite generar matrices de Hilbert de orden N × N, realizar operaciones matriciales, visualizar los resultados e investigar la sensibilidad de estas matrices a las aproximaciones numéricas.

La matriz de Hilbert es simétrica y definida positiva en aritmética exacta. Su número de condición aumenta rápidamente con el orden, lo que permite estudiar cómo pequeñas perturbaciones en sus elementos pueden afectar el determinante y la inversa. Por ello, el proyecto no será únicamente una calculadora matricial: incluirá un experimento de precisión numérica y una explicación de los algoritmos utilizados.

La aplicación estará orientada a estudiantes y docentes de Métodos Numéricos. Se ejecutará directamente en el navegador, sin necesidad de usuarios, base de datos ni servidor de cálculo.

## 2. Objetivos

### 2.1. Objetivo general

Desarrollar una aplicación web interactiva para generar, calcular, visualizar y analizar matrices de Hilbert de orden N × N, mediante algoritmos matriciales propios y experimentos de precisión numérica.

### 2.2. Objetivos específicos

- Generar matrices de Hilbert de dimensiones configurables.
- Implementar el cálculo del determinante, transpuesta, menores, cofactores, adjunta e inversa.
- Comprobar la inversa mediante multiplicación matricial y cuantificar la desviación respecto a la identidad.
- Explicar los procedimientos matemáticos mediante fórmulas y pasos representativos.
- Visualizar matrices y el comportamiento de sus determinantes mediante gráficos interactivos.
- Evaluar el efecto del redondeo y truncamiento de los elementos de entrada.
- Calcular el número de condición mediante la norma infinito.
- Documentar los objetivos, tecnologías, arquitectura, algoritmos, implementación, pruebas y despliegue.
- Publicar la aplicación para su acceso desde cualquier navegador compatible.

## 3. Alcance de la versión 1.0

### 3.1. Funcionalidades incluidas

| Funcionalidad | Alcance |
|---|---|
| Generación matricial | Matrices cuadradas de 1 × 1 a 10 × 10; orden inicial 4 |
| Representación | Fracciones exactas de la matriz original y decimales configurables |
| Determinante | Eliminación gaussiana con pivoteo parcial |
| Transpuesta | Intercambio de filas y columnas |
| Menores y cofactores | Cálculo de menores y sus determinantes con signo |
| Adjunta | Transpuesta de la matriz de cofactores |
| Inversa | Método de la adjunta |
| Comprobación | Producto de la matriz por su inversa y error respecto a la identidad |
| Procedimiento | Fórmulas, pasos de alto nivel y ejemplo de un menor; no animación exhaustiva |
| Gráficos | Mapa de calor, superficie 3D y determinante según N |
| Análisis numérico | Redondeo, truncamiento, errores, residuo y número de condición |
| Documentación | Sección integrada en la aplicación y fuente Markdown en el repositorio |
| Interfaz | Responsive, en español, con navegación simple |
| Despliegue | GitHub y Azure Static Web Apps |

### 3.2. Fuera del alcance

- Backend independiente, API REST, base de datos y autenticación.
- Docker, Nginx, microservicios, Redux y contenedores de inyección de dependencias.
- Gauss-Jordan como algoritmo adicional de inversión.
- Métodos de Jacobi, Gauss-Seidel y relajaciones.
- Motor propio de aritmética racional de propósito general.
- Redondeo de cada operación intermedia, animaciones exhaustivas y exportaciones avanzadas.
- Generación automática de informes PDF o Word. Un informe académico puede prepararse después usando la documentación y resultados reales.

El límite de orden 10 es una decisión práctica de rendimiento, no una limitación matemática de la matriz de Hilbert.

## 4. Tecnologías seleccionadas

| Tecnología | Responsabilidad y justificación |
|---|---|
| React | Interfaz declarativa mediante componentes reutilizables. |
| TypeScript | Algoritmos tipados, estructuras matriciales y detección de errores en compilación. |
| Vite | Inicialización, servidor local y compilación de archivos estáticos. |
| Tailwind CSS | Estilos consistentes y diseño adaptable sin construir un sistema visual complejo. |
| Lucide React | Iconos para navegación y acciones. |
| Decimal.js | Aritmética decimal configurable para reducir la pérdida de precisión; no sustituye los algoritmos matriciales. |
| Plotly.js + react-plotly.js | Mapas de calor, superficie tridimensional y gráficos de líneas. |
| KaTeX | Presentación legible de fórmulas matemáticas. |
| React Router | Navegación entre las cinco páginas de la aplicación. |
| Vitest | Pruebas unitarias del dominio y casos de uso. |
| Git y GitHub | Versionamiento, repositorio y revisión del código. |
| GitHub Actions | Automatización de compilación, pruebas y publicación. |
| Azure Static Web Apps | Alojamiento estático con HTTPS, sin servidor de cálculo. |

### 4.1. Decisiones técnicas

- Usar `Decimal` en las operaciones del dominio; evitar `number` para valores matriciales que intervienen en cálculos.
- Usar `number` solamente para índices, dimensiones y conversiones destinadas a gráficos o presentación, sin retroalimentar el motor matemático.
- Generar las fracciones originales a partir de los índices (`1/(i+j-1)`); esta representación es exacta, pero el motor decimal utiliza aproximaciones de alta precisión.
- Configurar inicialmente 60 dígitos significativos para el motor de referencia. La cantidad de decimales mostrados es independiente de la precisión de cálculo.
- Utilizar funciones puras y matrices no mutadas por los algoritmos públicos.
- Cargar Plotly de forma diferida al acceder a visualización/análisis si su tamaño afecta la carga inicial.
- Instalar versiones compatibles y mantener `package-lock.json` en Git. Usar una versión LTS de Node.js compatible con Vite y fijarla en el repositorio y CI.

## 5. Arquitectura limpia simplificada

La arquitectura separará los cálculos de la interfaz. No se implementarán abstracciones empresariales que no sean necesarias en una SPA pequeña.

```mermaid
flowchart TD
    U[Usuario / navegador] --> P[Presentación: React, Tailwind, Plotly, KaTeX]
    P --> A[Aplicación: casos de uso]
    A --> D[Dominio: algoritmos y reglas matemáticas]
    D --> N[Decimal.js: soporte aritmético]
```

### 5.1. Capa de dominio — Domain

Contiene tipos, fórmulas, generación de matrices, determinantes, operaciones, inversión y análisis numérico. No importa React, componentes visuales, rutas ni casos de uso. Puede depender de Decimal.js como soporte aritmético deliberadamente elegido.

### 5.2. Capa de aplicación — Application

Coordina las funciones del dominio para resolver operaciones completas: generar y calcular una matriz, preparar resultados y comparar la matriz de referencia con una matriz aproximada. No contiene JSX ni depende de React. Devuelve resultados tipados y errores controlados.

### 5.3. Capa de presentación — Presentation

Contiene las páginas, componentes, hooks de React, formularios, navegación, fórmulas y gráficos. Los hooks llaman a los casos de uso y administran estados de interfaz. Las páginas no implementan algoritmos matemáticos.

### 5.4. Reglas de dependencia

- Presentación → Aplicación → Dominio.
- Aplicación y presentación pueden importar tipos de dominio cuando sea necesario.
- Dominio nunca importa las capas superiores.
- La configuración de Decimal se centraliza; usar una instancia clonada/configurada para evitar modificaciones globales entre experimentos.
- Mantener el estado de parámetros compartidos en React mediante un contexto pequeño o estado elevado; no incorporar Redux.

### 5.5. Estructura de carpetas propuesta

```text
HilbertLab/
├── public/
│   └── staticwebapp.config.json
├── src/
│   ├── domain/
│   │   ├── matrix.types.ts
│   │   ├── decimal.ts
│   │   ├── hilbert.ts
│   │   ├── determinant.ts
│   │   ├── operations.ts
│   │   ├── cofactors.ts
│   │   ├── inverse.ts
│   │   └── numerical-analysis.ts
│   ├── application/
│   │   ├── calculate-matrix.ts
│   │   ├── analyze-precision.ts
│   │   ├── visualization-data.ts
│   │   └── limits.ts
│   ├── presentation/
│   │   ├── components/
│   │   │   ├── controls/
│   │   │   ├── layout/
│   │   │   ├── math/
│   │   │   ├── matrix/
│   │   │   └── charts/
│   │   ├── hooks/
│   │   ├── state/
│   │   ├── format.ts
│   │   └── pages/
│   │       ├── HomePage.tsx
│   │       ├── CalculatorPage.tsx
│   │       ├── VisualizationPage.tsx
│   │       ├── AnalysisPage.tsx
│   │       └── DocumentationPage.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css
├── tests/
│   ├── hilbert.test.ts
│   ├── determinant.test.ts
│   ├── operations.test.ts
│   ├── inverse.test.ts
│   └── numerical-analysis.test.ts
├── docs/
│   ├── PLAN_DESARROLLO.md
│   └── DOCUMENTACION.md
├── .github/workflows/
├── .gitignore
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
└── README.md
```

`docs/DOCUMENTACION.md` será la fuente de la documentación integrada. Puede importarse como texto con Vite (`?raw`) y renderizarse con un visor Markdown sencillo que soporte KaTeX, o convertirse en contenido estático durante la compilación. Si se usan dependencias Markdown adicionales, deberán registrarse en el README. No mantener dos copias independientes del mismo contenido.

## 6. Fundamento matemático y algoritmos

En las fórmulas los índices comienzan en 1; en TypeScript comienzan en 0. Los algoritmos deben ser reutilizables para matrices cuadradas, aunque la interfaz se especialice en Hilbert.

### 6.1. Generación de la matriz de Hilbert

$$H_{ij}=\frac{1}{i+j-1},\quad 1\le i,j\le n$$

```text
GenerarHilbert(n):
    validar que n sea entero entre 1 y 10
    para i = 0 hasta n-1:
        para j = 0 hasta n-1:
            H[i,j] = Decimal(1) / Decimal(i+j+1)
    retornar H
```

Complejidad: O(n²). La representación fraccionaria de la matriz original se obtiene directamente de los índices y no requiere reconstruir fracciones desde decimales.

### 6.2. Determinante por eliminación gaussiana con pivoteo parcial

Se transforma una copia de la matriz en una matriz triangular superior, intercambiando filas cuando sea necesario para escoger un pivote de magnitud máxima. El determinante es el producto de los elementos de la diagonal, multiplicado por el signo de los intercambios.

$$\det(A)=(-1)^s\prod_{i=1}^{n}u_{ii}$$

```text
Determinante(A):
    si orden = 0: retornar 1
    U = copia(A)
    signo = 1
    para k = 0 hasta n-1:
        p = índice de fila con máximo |U[p,k]| entre k y n-1
        si U[p,k] = 0: retornar 0
        si p != k:
            intercambiar filas p y k
            signo = -signo
        para i = k+1 hasta n-1:
            factor = U[i,k] / U[k,k]
            U[i,k] = 0
            para j = k+1 hasta n-1:
                U[i,j] = U[i,j] - factor * U[k,j]
    retornar signo * producto de la diagonal de U
```

Complejidad: O(n³). El determinante de la matriz vacía vale 1, necesario para obtener los cofactores de matrices 1 × 1. No usar una tolerancia absoluta fija para declarar singularidad a partir del determinante: incluso matrices de Hilbert invertibles tienen determinantes extremadamente pequeños.

**Control de pivotes:** un pivote exactamente cero detiene la eliminación. Para identificar casos numéricamente sospechosos, registrar pivotes pequeños respecto a la escala de la matriz y la precisión de trabajo. Si el resultado es dudoso, repetir con mayor precisión (por ejemplo 100 dígitos) y mostrar advertencia si persiste la incertidumbre. No confundir un diagnóstico numérico con una prueba matemática de singularidad. En matrices de entrada redondeada o truncada se puede comprobar singularidad exactamente mediante un determinante entero de la matriz escalada; ver sección 7.4.

### 6.3. Transpuesta

$$(A^T)_{ij}=A_{ji}$$

```text
Transpuesta(A):
    para cada i, j:
        T[i,j] = A[j,i]
    retornar T
```

Complejidad: O(n²). En la matriz de Hilbert, Hᵀ = H debido a su simetría.

### 6.4. Menores y cofactores

El menor Mᵢⱼ es el determinante de la submatriz obtenida al eliminar la fila i y la columna j. El cofactor incorpora el signo correspondiente:

$$C_{ij}=(-1)^{i+j}M_{ij}$$

```text
Cofactores(A):
    para cada i, j:
        S = submatriz sin fila i ni columna j
        M[i,j] = Determinante(S)
        C[i,j] = signo(i+j) * M[i,j]
    retornar M y C
```

En índices desde cero, el signo sigue siendo positivo cuando i+j es par. Calcular una vez los menores y reutilizar los resultados. Complejidad de la matriz completa: O(n⁵), usando eliminación gaussiana para cada menor.

### 6.5. Matriz adjunta

$$\operatorname{adj}(A)=C^T$$

```text
Adjunta(C):
    retornar Transpuesta(C)
```

Complejidad: O(n²) cuando ya se conocen los cofactores.

### 6.6. Matriz inversa por el método de la adjunta

$$A^{-1}=\frac{\operatorname{adj}(A)}{\det(A)},\qquad \det(A)\ne 0$$

```text
Inversa(A):
    d = Determinante(A)
    si d = 0 o se confirma singularidad: retornar error controlado
    C = Cofactores(A)
    adj = Transpuesta(C)
    para cada i, j:
        inv[i,j] = adj[i,j] / d
    retornar inv
```

Complejidad total: O(n⁵). Reutilizar determinante, menores, cofactores y adjunta cuando el caso de uso ya los haya calculado. El método se elige por su valor didáctico y su coherencia con las operaciones requeridas, no porque sea el método de inversión más eficiente o estable en general.

### 6.7. Multiplicación matricial y comprobación

$$(AB)_{ij}=\sum_{k=1}^{n}a_{ik}b_{kj}$$

```text
Multiplicar(A, B):
    validar dimensiones compatibles
    para cada i, j:
        R[i,j] = 0
        para k = 0 hasta n-1:
            R[i,j] += A[i,k] * B[k,j]
    retornar R
```

Complejidad: O(n³). Se comprobará la inversa mediante P = HH⁻¹ y se mostrará la matriz P junto a la identidad I y su diferencia E = P − I. En el motor decimal, el resultado se interpreta como aproximado; no se fuerzan entradas a 0 o 1 para aparentar exactitud.

### 6.8. Fórmulas específicas de Hilbert para validación

El determinante de referencia puede calcularse independientemente mediante factoriales:

$$\det(H_n)=\frac{\prod_{k=0}^{n-1}(k!)^4}{\prod_{k=0}^{2n-1}k!}$$

Los elementos de la inversa exacta son enteros y se obtienen mediante:

$$(H_n^{-1})_{ij}=(-1)^{i+j}(i+j-1)\binom{n+i-1}{n-j}\binom{n+j-1}{n-i}\binom{i+j-2}{i-1}^{2}$$

Implementar factoriales y coeficientes binomiales con `BigInt` para obtener referencias exactas; convertir a `Decimal` desde cadenas cuando sea necesario. Estas fórmulas no sustituyen los algoritmos de eliminación y adjunta que se presentan al usuario. No se necesita una biblioteca general de fracciones. Se pueden guardar en `hilbert.ts`.

## 7. Análisis numérico

### 7.1. Dos matrices para cada experimento

- **H de referencia:** generada con 60 dígitos significativos.
- **H aproximada:** construida redondeando o truncando cada elemento de H a una cantidad seleccionada de decimales (1 a 12; valor inicial 4).

Ambas se procesan con el mismo motor de alta precisión para aislar el efecto de aproximar los datos de entrada. Cambiar la cantidad de decimales de visualización no modifica los valores internos. No se simulará en v1.0 la pérdida de precisión después de cada operación aritmética.

### 7.2. Métricas

Para el determinante:

$$e_a=|d_{aprox}-d_{ref}|$$

$$e_r(\%)=\frac{|d_{aprox}-d_{ref}|}{|d_{ref}|}\cdot100$$

Para la inversa se usará la norma infinito (máxima suma absoluta por fila):

$$\|A\|_\infty=\max_i\sum_j|a_{ij}|$$

$$e_{inv}(\%)=\frac{\|H_{aprox}^{-1}-H_{ref}^{-1}\|_\infty}{\|H_{ref}^{-1}\|_\infty}\cdot100$$

El número de condición de la matriz original se calculará mediante:

$$\kappa_\infty(H)=\|H\|_\infty\cdot\|H^{-1}\|_\infty$$

Un número de condición elevado indica sensibilidad a perturbaciones; no predice el error real exacto de todos los cálculos.

La comprobación de la inversa calculada se medirá como:

$$r=\|AA^{-1}_{calc}-I\|_\infty$$

En el análisis mostrar separadamente el residuo de la inversa de cada matriz respecto a su propia entrada y el error de la inversa aproximada frente a la de referencia. Un residuo pequeño no garantiza un error pequeño respecto a la matriz original cuando se modificaron los datos.

### 7.3. Redondeo y truncamiento

- Redondeo: aproximación al decimal más cercano, con empate alejándose de cero (`ROUND_HALF_UP`).
- Truncamiento: eliminación de dígitos sobrantes hacia cero (`ROUND_DOWN`).
- Aplicar `toDecimalPlaces(p, modo)` sobre cada valor. Para evitar casos límite en la entrada, se puede redondear la fracción original por división entera escalada si fuera necesario.

### 7.4. Singularidad y control de errores

Una matriz de Hilbert original siempre es invertible en aritmética exacta. Una matriz aproximada puede dejar de serlo. No calcular su inversa cuando se confirme singularidad. Mostrar determinante, datos de entrada y advertencia; representar las métricas de inversa como «No disponible», no como cero.

Para verificar exactamente los casos dudosos de la matriz aproximada, multiplicar sus elementos por 10^p (p = decimales de aproximación) y convertirlos a `BigInt`. La matriz escalada tiene entradas enteras y la misma condición de singularidad algebraica. Usar eliminación fraccionaria exacta de Bareiss como comprobación interna solamente si los pivotes o el residuo de la eliminación decimal generan dudas. Si no se implementa este control auxiliar en el tiempo previsto, informar «inversión numéricamente no fiable» en los casos ambiguos en vez de afirmar singularidad exacta. Este control no constituye un módulo nuevo de interfaz.

Controlar también dimensiones inválidas, divisiones por cero y resultados no finitos. Usar notación científica para valores muy pequeños o grandes; el determinante original no se debe mostrar como cero por simple formato.

## 8. Casos de uso y requisitos funcionales

| ID | Requisito | Criterio de aceptación |
|---|---|---|
| RF-01 | Generar Hilbert N × N | Acepta enteros 1–10; inicialmente N=4. |
| RF-02 | Representar la matriz | Permite fracciones originales y decimales; el formato no cambia los cálculos. |
| RF-03 | Calcular determinante | Coincide con la referencia dentro de la tolerancia definida. |
| RF-04 | Calcular transpuesta | Es idéntica a H para la matriz de Hilbert. |
| RF-05 | Calcular menores y cofactores | Muestra matrices correctas y patrón de signos. |
| RF-06 | Calcular adjunta | Coincide con la transpuesta de cofactores. |
| RF-07 | Calcular inversa | Utiliza adjunta/determinante y coincide con referencia numérica. |
| RF-08 | Comprobar inversa | Muestra el producto real y la norma del residuo. |
| RF-09 | Explicar procedimientos | Fórmula y pasos breves, con ejemplo del cálculo realizado. |
| RF-10 | Mostrar mapa de calor | Selecciona H o su inversa y muestra filas, columnas y magnitud. |
| RF-11 | Mostrar superficie 3D | Representa valores de la matriz elegida y permite rotación. |
| RF-12 | Graficar determinante según N | Presenta datos calculados para N=1–10 con escala logarítmica. |
| RF-13 | Simular aproximación | Permite seleccionar redondeo/truncamiento y 1–12 decimales. |
| RF-14 | Analizar errores | Compara resultados de referencia y aproximados, con métricas y advertencias. |
| RF-15 | Calcular condicionamiento | Muestra κ∞ de H e interpreta su significado. |
| RF-16 | Consultar documentación | Incluye los capítulos definidos en este plan. |
| RF-17 | Navegar entre módulos | Cinco páginas funcionales; parámetros compartidos consistentes. |

### Requisitos no funcionales

| ID | Requisito |
|---|---|
| RNF-01 | La aplicación funciona en navegadores modernos de escritorio y móvil. |
| RNF-02 | Los algoritmos no dependen de React ni manipulan el DOM. |
| RNF-03 | Las operaciones se realizan localmente, sin enviar matrices a un servidor. |
| RNF-04 | La interfaz muestra estados de cálculo y errores entendibles; no se bloquea por entradas inválidas. |
| RNF-05 | Los resultados de alta precisión se prueban hasta N=10; si alguna operación es lenta, medir y ajustar el alcance antes de añadir infraestructura. |
| RNF-06 | Los gráficos incluyen etiquetas, escalas y unidades cuando corresponda; no dependen únicamente del color. |
| RNF-07 | El proyecto puede compilarse con `npm ci` y `npm run build`. |
| RNF-08 | El repositorio no contiene credenciales; los secretos de despliegue se guardan en GitHub. |
| RNF-09 | La aplicación publicada funciona por HTTPS y soporta recargar rutas internas. |

## 9. Diseño de interfaz y navegación

Cinco páginas con navegación lateral en escritorio y menú compacto en móvil. Diseño científico limpio, fondo claro, azul oscuro como color principal, tarjetas de resultados, tablas desplazables horizontalmente y fórmulas legibles. No priorizar animaciones ni un sistema de diseño complejo.

| Ruta | Página | Contenido |
|---|---|---|
| `/` | Inicio | Presentación, objetivos, descripción y enlaces a los módulos. |
| `/calculadora` | Calculadora | Dimensión, formato, matriz, operaciones, resultado y procedimiento. |
| `/visualizacion` | Visualización | Mapa de calor, superficie 3D y curva del determinante. |
| `/analisis` | Análisis numérico | Parámetros de aproximación, matriz comparada, métricas y advertencias. |
| `/documentacion` | Documentación | Teoría, tecnología, implementación, algoritmos y manual. |

### 9.1. Calculadora

- Selector N de 1 a 10, con valor inicial 4.
- Botón Generar y selector de fracciones/decimales. La opción fraccionaria aplica a la matriz original y su transpuesta; la inversa se presenta con valores decimales de alta precisión o enteros de referencia cuando se indique expresamente.
- Tabla de matriz original y controles para seleccionar operación.
- Resultado escalar o matricial; explicación desplegable del procedimiento.
- Reutilizar los resultados al cambiar entre operaciones; invalidarlos al cambiar N o los parámetros que afectan al cálculo.

### 9.2. Visualización

1. **Mapa de calor:** matriz original o inversa; escala divergente centrada en cero para la inversa si se muestran valores con signo. Incluir valores en el tooltip.
2. **Superficie 3D:** ejes X=columna, Y=fila, Z=valor; navegación interactiva. Representar datos reales, no una interpolación presentada como información adicional.
3. **Determinante frente a N:** calcular para N de 1 a 10 y usar eje Y logarítmico para la magnitud positiva, o graficar log10(det) con etiqueta explícita. No graficar valores redondeados a cero.

### 9.3. Análisis

Mostrar los parámetros de entrada, las métricas definidas en la sección 7, tablas de comparación y un breve diagnóstico. Si la matriz aproximada es singular o no se puede invertir con fiabilidad, conservar el resto de la pantalla operativo.

## 10. Contratos de implementación sugeridos

Estos contratos son orientativos; adaptar los nombres al código real sin cambiar las responsabilidades.

```typescript
import type Decimal from 'decimal.js';

export type Matrix = Decimal[][];
export type ApproximationMode = 'round' | 'truncate';

export interface MatrixCalculation {
  order: number;
  original: Matrix;
  determinant: Decimal;
  transpose: Matrix;
  minors: Matrix;
  cofactors: Matrix;
  adjugate: Matrix;
  inverse: Matrix | null;
  product: Matrix | null;
  residual: Decimal | null;
  conditionNumber: Decimal | null;
  warnings: string[];
}

export interface PrecisionAnalysis {
  reference: MatrixCalculation;
  approximate: MatrixCalculation;
  decimals: number;
  mode: ApproximationMode;
  determinantAbsoluteError: Decimal;
  determinantRelativeErrorPercent: Decimal;
  inverseRelativeErrorPercent: Decimal | null;
  warnings: string[];
}
```

Funciones de dominio: `generateHilbert`, `determinant`, `transpose`, `getMinor`, `calculateCofactors`, `adjugate`, `inverse`, `multiply`, `identity`, `infinityNorm`, `conditionNumber`, `approximateMatrix`.

Casos de uso: `calculateMatrix(order)` y `analyzePrecision(order, decimals, mode)`. Se puede usar un auxiliar interno `calculateOperations(matrix)` para reutilizar el mismo flujo sobre las matrices de referencia y aproximada. No recalcular cofactores repetidamente en cada componente.

## 11. Plan de desarrollo por fases

El objetivo es completar una primera versión funcional con aproximadamente 13 horas de esfuerzo. La estimación supone experiencia previa con React y TypeScript y disponibilidad de GitHub y Azure. No constituye un plazo garantizado.

### F0 — Configuración y arquitectura (1 hora)

- [x] Crear repositorio GitHub: se usa `metodos-numericos-mv`, con la aplicación en la carpeta `hilbertlab/`.
- [x] Inicializar React + TypeScript + Vite.
- [x] Instalar y configurar las dependencias seleccionadas.
- [x] Crear estructura de carpetas, rutas y layout inicial.
- [x] Configurar scripts de prueba, compilación y lint.

**Entregable:** proyecto ejecutable localmente con las cinco rutas base.

**Criterio de cierre:** `npm run dev` inicia correctamente y `npm run build` compila.

### F1 — Motor matemático (3 horas)

- [x] Configurar Decimal.js y los tipos matriciales.
- [x] Implementar generación de Hilbert y operaciones básicas.
- [x] Implementar determinante por eliminación gaussiana con pivoteo.
- [x] Implementar menores, cofactores, adjunta e inversa.
- [x] Implementar producto, identidad y residuo.
- [x] Implementar referencias exactas específicas de Hilbert y validar N=1, 2, 3 y 4.

**Entregable:** motor matemático independiente con pruebas iniciales.

**Criterio de cierre:** los determinantes conocidos y la inversa 4 × 4 coinciden con sus referencias dentro de tolerancia; no se mutan las entradas.

### F2 — Interfaz gráfica (2,5 horas)

- [x] Construir inicio, navegación y layout responsive.
- [x] Implementar selector de N y formato de visualización.
- [x] Mostrar matrices, resultados y selección de operaciones.
- [x] Presentar procedimientos con KaTeX y ejemplos breves.
- [x] Integrar casos de uso y estados de error.

**Entregable:** calculadora matricial navegable y funcional.

**Criterio de cierre:** un usuario puede generar H₄, calcular todas las operaciones y comprobar la inversa desde la interfaz.

### F3 — Gráficos y análisis numérico (3 horas)

- [x] Implementar mapa de calor y superficie 3D.
- [x] Implementar curva de determinante frente a N.
- [x] Implementar redondeo y truncamiento de entradas.
- [x] Calcular errores, norma infinito y condicionamiento.
- [x] Manejar singularidad y casos numéricamente dudosos.
- [x] Integrar páginas de visualización y análisis.

**Entregable:** tres gráficos y experimento numérico funcional.

**Criterio de cierre:** cambiar N, modo y decimales produce resultados coherentes y no bloquea la interfaz; los casos sin inversa muestran advertencias.

### F4 — Documentación y pruebas finales (2,5 horas)

- [x] Redactar documentación a partir de la implementación real: `docs/DOCUMENTACION.md`, con los 14 capítulos de la sección 12 y resultados obtenidos con la aplicación.
- [x] Integrar su visualización dentro de la aplicación: la página Documentación convierte el Markdown con `marked` y las fórmulas con KaTeX.
- [x] Completar pruebas matemáticas hasta N=10 (153 pruebas aprobadas).
- [x] Revisar navegación, responsive, precisión y mensajes (escritorio y celular, sin errores de consola).
- [x] Completar README, referencias y manual de usuario.

**Entregable:** versión candidata con documentación y pruebas.

**Criterio de cierre:** pasan las pruebas obligatorias y la compilación; la documentación no afirma funcionalidades que no existen.

### F5 — Despliegue (1 hora)

Se publicó en Vercel en lugar de Azure Static Web Apps, por ser más simple para un sitio estático (sección 15.5).

- [x] Crear el proyecto en Vercel (plan Hobby).
- [x] Conectar el repositorio y rama `main`, con Root Directory `hilbertlab`.
- [x] Configurar la compilación (preset Vite) y el fallback de rutas (`vercel.json`).
- [x] Ejecutar compilación y despliegue. Las pruebas se ejecutan localmente con `npm test`; la compilación de Vercel no las ejecuta.
- [x] Verificar HTTPS, navegación y recarga de rutas internas en producción.
- [x] Registrar la URL pública real en README y documentación.

**Entregable:** aplicación pública lista para defensa.

**Criterio de cierre:** el sitio es accesible y permite realizar el ejemplo 4 × 4, cambiar dimensión y consultar documentación; la recarga de rutas internas funciona.

### Cronograma resumido

| Fase | Horas | Jornada sugerida |
|---|---:|---|
| F0 — Configuración | 1 | Día 1 |
| F1 — Motor matemático | 3 | Día 1 |
| F2 — Interfaz | 2,5 | Días 1–2 |
| F3 — Gráficos y análisis | 3 | Día 2 |
| F4 — Documentación y pruebas | 2,5 | Día 3 |
| F5 — Despliegue | 1 | Día 3 |
| **Total** | **13** | **3 jornadas** |

Prioridad: completar motor, calculadora, análisis y documentación antes de ajustes visuales. Si el tiempo es insuficiente, simplificar estilos y explicaciones visuales antes de eliminar la validación matemática.

## 12. Documentación técnica y educativa

El contenido debe ser comprensible para un docente de Métodos Numéricos y para estudiantes con conocimientos básicos de programación. No convertirlo en un manual de cada componente de React.

| Capítulo | Contenido esperado |
|---|---|
| 1. Introducción | Problema, justificación y presentación de HilbertLab. |
| 2. Objetivos | Objetivo general y objetivos específicos. |
| 3. Marco teórico | Definición, propiedades, simetría, invertibilidad y condicionamiento de Hilbert. |
| 4. Tecnologías | Qué herramienta se usó, su responsabilidad y por qué se eligió. |
| 5. Arquitectura | Diagrama de tres capas, dependencias y organización del código. |
| 6. Implementación | Cómo se construyeron el motor, casos de uso e interfaz; flujo de datos. |
| 7. Algoritmos | Fórmulas, pseudocódigo, entradas, salidas, ejemplos y complejidad. |
| 8. Visualización | Cómo se construye y cómo se interpreta cada gráfico. |
| 9. Análisis numérico | Experimentos de redondeo/truncamiento, métricas y resultados reales. |
| 10. Pruebas | Casos, referencias, tolerancias, resultados y limitaciones reales. |
| 11. Despliegue | Configuración de Vercel y URL publicada. |
| 12. Manual de usuario | Uso de la calculadora, gráficos y análisis. |
| 13. Conclusiones | Aprendizajes, alcance, limitaciones y posibles mejoras. |
| 14. Bibliografía | Referencias matemáticas y documentación tecnológica consultada. |

Cada algoritmo tendrá: propósito, entrada, salida, fórmula, pseudocódigo, ejemplo sencillo y complejidad. Incorporar fragmentos de TypeScript únicamente cuando ayuden a comprender la implementación. Añadir capturas y resultados después de ejecutar la aplicación. Evitar resultados experimentales inventados.

## 13. Plan de pruebas

### 13.1. Referencias conocidas

| N | Determinante exacto |
|---:|---|
| 1 | 1 |
| 2 | 1/12 |
| 3 | 1/2160 |
| 4 | 1/6048000 |

Para H₄, la inversa exacta de referencia es:

```text
[   16,  -120,   240,  -140 ]
[ -120,  1200, -2700,  1680 ]
[  240, -2700,  6480, -4200 ]
[ -140,  1680, -4200,  2800 ]
```

El número de condición en norma infinito de H₄ es 28 375.

### 13.2. Pruebas automatizadas mínimas (Vitest)

| ID | Prueba | Resultado esperado |
|---|---|---|
| CP-01 | Generación N=1, 4 y 10 | Dimensión y entradas correctas. |
| CP-02 | Determinante N=1–4 | Coincide con las referencias. |
| CP-03 | Determinante N=5–10 | Coincide con la fórmula específica de Hilbert. |
| CP-04 | Pivoteo con intercambio | Signo del determinante correcto. |
| CP-05 | Matriz singular simple | Determinante cero y no se obtiene inversa. |
| CP-06 | Transposición | Hᵀ=H. |
| CP-07 | Menores y cofactores N=1 y 2 | Caso vacío y signos correctos. |
| CP-08 | Adjunta | Coincide con transpuesta de cofactores. |
| CP-09 | Inversa N=1–10 | Coincide con fórmula independiente de Hilbert. |
| CP-10 | Producto por inversa | Residuo dentro de tolerancia. |
| CP-11 | Condición N=4 | Coincide con 28 375. |
| CP-12 | Redondeo y truncamiento de 2/3 a 4 decimales | 0,6667 y 0,6666. |
| CP-13 | Análisis de error | Fórmulas correctas y valores no negativos. |
| CP-14 | Entrada inválida | Rechaza 0, negativos, fracciones, NaN y N>10. |
| CP-15 | Matriz aproximada singular | Estado controlado; no se muestran métricas de inversa falsas. |
| CP-16 | Inmutabilidad | Las operaciones no modifican sus matrices de entrada. |

**Tolerancias iniciales:** para la matriz original, error relativo del determinante y de la inversa (norma infinito) ≤ 10⁻²⁰, y residuo infinito ≤ 10⁻²⁰ usando 60 dígitos significativos. Confirmarlas experimentalmente para N=1–10; si una prueba falla, revisar algoritmo, precisión y referencia antes de modificar la tolerancia. Para matrices aproximadas, el error frente a la referencia puede ser grande por diseño y no se usa como criterio de fallo. Validar el cálculo de esas métricas y los diagnósticos.

### 13.3. Pruebas manuales

- Navegar por las cinco páginas y recargar cada ruta.
- Generar matrices de tamaño mínimo, inicial y máximo.
- Cambiar formato sin cambiar los valores matemáticos.
- Revisar que la inversa y el determinante no se presenten con una exactitud que el cálculo no garantiza.
- Probar mapas de calor y superficie 3D con valores reales.
- Ejecutar experimentos con 1, 4 y 12 decimales.
- Revisar la interfaz en pantalla de escritorio y móvil.
- Verificar que el sitio publicado carga y opera sin backend.

## 14. Inicialización del proyecto

Ejecutar en un entorno con Node.js LTS compatible con las dependencias elegidas, npm y Git instalados.

```bash
npm create vite@latest hilbertlab -- --template react-ts
cd hilbertlab
npm install
npm install decimal.js plotly.js-dist-min react-plotly.js katex react-router-dom lucide-react
npm install -D tailwindcss @tailwindcss/vite vitest oxlint @types/react-plotly.js @types/katex @types/node
```

Configurar Tailwind para Vite según la versión instalada (la selección anterior corresponde al enfoque con plugin de Vite). Agregar `tailwindcss()` junto a `react()` en `vite.config.ts` y `@import "tailwindcss";` en el CSS principal. Importar el CSS de KaTeX una sola vez en el punto de entrada. Si se selecciona un renderizador Markdown, instalarlo durante la fase de documentación junto con los plugins de fórmulas compatibles.

Scripts esperados en `package.json` (conservar los demás scripts de Vite):

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  }
}
```

```bash
npm run dev
npm test
npm run build
npm run preview
```

No fijar versiones arbitrarias sin comprobar compatibilidad. Registrar las versiones instaladas en `package-lock.json` y definir la versión de Node en `.nvmrc` o equivalente. Estos comandos se ejecutaron en la F0; se usa `plotly.js-dist-min` (compilación minificada de Plotly.js) y oxlint como linter. Para instalar el proyecto ya creado basta con `npm ci`.

## 15. Despliegue en Microsoft Azure

> La aplicación terminó publicándose en **Vercel** (sección 15.5). Esta sección conserva la configuración planificada para Azure por si se quisiera usar más adelante; `public/staticwebapp.config.json` sigue en el repositorio.

### 15.1. Servicio elegido

Azure Static Web Apps es adecuado porque HilbertLab genera archivos HTML, CSS y JavaScript y ejecuta todos los cálculos en el navegador. No necesita Azure Container Apps, App Service, máquina virtual ni base de datos.

Se propone el plan Free. El costo previsto de alojamiento es 0 USD si el recurso está disponible en la suscripción y el uso permanece dentro de las cuotas gratuitas, sin agregar recursos de pago. Revisar las condiciones vigentes al crear el recurso.

### 15.2. Configuración propuesta

| Campo | Valor |
|---|---|
| Grupo de recursos | `rg-hilbertlab` |
| Nombre | `hilbertlab` (ajustar si no está disponible) |
| Plan | Free |
| Origen | GitHub |
| Repositorio | `metodos-numericos-mv` |
| Rama | `main` |
| Build preset | Custom |
| App location | `/hilbertlab` (la aplicación está en una subcarpeta del repositorio) |
| API location | Vacío |
| Output location | `dist` |

### 15.3. Navegación SPA

Crear `public/staticwebapp.config.json` para que Vite lo copie al directorio `dist`:

```json
{
  "navigationFallback": {
    "rewrite": "/index.html",
    "exclude": ["/assets/*", "/*.{js,css,png,svg,ico,woff2}"]
  }
}
```

Esto permite recargar las rutas de React Router sin recibir un error 404 del alojamiento estático.

### 15.4. Pasos de publicación

1. Subir el proyecto a GitHub y confirmar que la rama `main` compila.
2. En el portal de Azure, crear el recurso Static Web Apps y seleccionar el plan Free.
3. Autorizar GitHub y seleccionar repositorio y rama.
4. Configurar las rutas de compilación indicadas.
5. Revisar el workflow generado por Azure. Añadir una etapa previa de `npm ci`, pruebas y compilación con la versión de Node acordada; impedir la publicación si fallan las pruebas. Evitar compilar dos veces si se configura el despliegue de `dist` precompilado.
6. Mantener el token de despliegue en GitHub Secrets, nunca en el código.
7. Comprobar el resultado del workflow y abrir la URL asignada por Azure.
8. Ejecutar pruebas manuales en producción y registrar la URL real.

```mermaid
flowchart LR
    A[Desarrollo local] -->|git push| B[GitHub main]
    B --> C[GitHub Actions: pruebas y build]
    C --> D[Azure Static Web Apps]
    D --> E[Navegador HTTPS]
```

### 15.5. Publicación real en Vercel

| Ajuste | Valor |
|---|---|
| Plan | Hobby (gratuito) |
| Repositorio | `metodos-numericos-mv`, rama `main` |
| Root Directory | `hilbertlab` |
| Framework | Vite (`npm run build`, salida `dist`) |
| Rutas | `vercel.json` reescribe toda ruta a `index.html` |
| URL | https://metodos-numericos-app-seven.vercel.app |

Cada `git push` a `main` que cambia archivos de `hilbertlab/` genera un despliegue nuevo con HTTPS.

## 16. Preparación para la defensa

Ejemplo de demostración de 5 minutos:

| Tiempo | Demostración |
|---|---|
| 30 s | Presentar problema y objetivos. |
| 60 s | Generar H₄ y explicar la fórmula. |
| 60 s | Calcular determinante, transpuesta e inversa; comprobar identidad. |
| 60 s | Mostrar gráficos y cambiar N. |
| 60 s | Comparar redondeo/truncamiento y explicar error y condicionamiento. |
| 30 s | Explicar arquitectura, documentación y despliegue. |

Pregunta clave: ¿por qué usar una matriz de Hilbert? Porque permite estudiar la sensibilidad numérica de matrices invertibles y mostrar que una operación algebraicamente válida puede producir resultados sensibles a la aproximación de los datos. El determinante pequeño por sí solo no demuestra mal condicionamiento; el número de condición proporciona una medida apropiada.

## 17. Entregables y definición de terminado

- [x] Código fuente organizado en tres capas y publicado en GitHub.
- [x] Generador de Hilbert N × N, con rango inicial 1–10.
- [x] Todas las operaciones matriciales incluidas en el alcance.
- [x] Procedimiento didáctico y fórmulas visibles.
- [x] Tres gráficos funcionales.
- [x] Laboratorio de precisión, errores y condicionamiento.
- [x] Pruebas matemáticas automatizadas aprobadas.
- [x] Documentación técnica integrada y archivo Markdown fuente.
- [x] README con instrucciones de instalación y ejecución.
- [x] Aplicación pública con URL verificada (Vercel).

No considerar terminada la versión 1.0 hasta que las pruebas y el despliegue hayan sido comprobados. Las casillas marcadas en la sección 11 corresponden a tareas completadas y verificadas; las demás siguen pendientes.

## 18. Referencias iniciales

Consultar estas referencias durante la implementación y completar la bibliografía con las fuentes efectivamente utilizadas:

- Higham, N. J. — [What Is the Hilbert Matrix?](https://nhigham.com/2020/06/30/what-is-the-hilbert-matrix/).
- [React](https://react.dev/).
- [TypeScript](https://www.typescriptlang.org/docs/).
- [Vite](https://vite.dev/guide/).
- [Tailwind CSS](https://tailwindcss.com/docs/installation).
- [Decimal.js](https://mikemcl.github.io/decimal.js/).
- [Plotly.js](https://plotly.com/javascript/).
- [KaTeX](https://katex.org/docs/).
- [React Router](https://reactrouter.com/).
- [Vitest](https://vitest.dev/guide/).
- [GitHub Actions](https://docs.github.com/actions).
- [Azure Static Web Apps](https://learn.microsoft.com/azure/static-web-apps/).
- [Planes de Azure Static Web Apps](https://learn.microsoft.com/azure/static-web-apps/plans).

## 19. Decisiones y limitaciones del plan

- Se mantiene una arquitectura limpia pragmática, no una implementación empresarial estricta de Clean Architecture.
- El límite de orden 10, la precisión de 60 dígitos y las tolerancias iniciales se validarán mediante pruebas.
- La presentación de fracciones originales y las referencias con BigInt son exactas; los algoritmos generales de la aplicación trabajan en aritmética decimal de alta precisión, no en aritmética racional exacta.
- El método de la adjunta se elige para reutilizar operaciones didácticas; no se propone como algoritmo óptimo de inversión para grandes matrices.
- La estimación de 13 horas es orientativa. Si la configuración de dependencias o el acceso a Azure requiere trabajo adicional, ajustar el cronograma sin reducir los controles matemáticos esenciales.
- Las versiones de las dependencias están fijadas en `package-lock.json`; la URL de producción y los resultados de las pruebas se registran en README y en `docs/DOCUMENTACION.md`.

**Siguiente acción:** versión 1.0 terminada. Preparar la defensa siguiendo la sección 16.
