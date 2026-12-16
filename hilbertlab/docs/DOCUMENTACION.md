# Documentación de HilbertLab

Simulador gráfico para el cálculo y análisis numérico de matrices de Hilbert.
Métodos Numéricos · MV — Docente: Ramiro Burgoa — Brayan Edgar Blanco Camacho (219182965).

## 1. Introducción

La matriz de Hilbert de orden $n$ es una matriz cuadrada cuyas entradas son fracciones muy simples:

$$
H_{ij} = \frac{1}{i+j-1}, \qquad 1 \le i, j \le n
$$

A pesar de esa sencillez, es uno de los ejemplos clásicos de matriz **mal condicionada**: un cambio diminuto en sus entradas produce cambios enormes en su inversa. Por eso aparece en casi todos los cursos de Métodos Numéricos cuando se habla de errores de redondeo y estabilidad.

HilbertLab es una aplicación web que permite generar $H_n$ para $n$ entre 1 y 10, calcular sus operaciones matriciales mostrando el procedimiento, dibujar la matriz y su determinante, y medir qué pasa cuando las entradas se redondean o truncan. Todo se calcula en el navegador, sin servidor, con aritmética decimal de 60 dígitos significativos.

La idea no es solo tener una calculadora, sino poder **ver** el mal condicionamiento: por ejemplo, que $\det(H_{10}) \approx 2.16 \times 10^{-53}$ aunque $H_{10}$ sea invertible, o que redondear $H_{10}$ a 4 decimales cambia los datos un 0.0077 % y la inversa un 100 %.

## 2. Objetivos

### Objetivo general

Desarrollar una aplicación web interactiva para generar, calcular, visualizar y analizar matrices de Hilbert de orden $N \times N$, mediante algoritmos matriciales propios y experimentos de precisión numérica.

### Objetivos específicos

- Generar matrices de Hilbert de orden configurable, de 1 × 1 a 10 × 10.
- Calcular determinante, transpuesta, menores, cofactores, adjunta e inversa con algoritmos propios.
- Comprobar la inversa multiplicándola por la matriz y medir la desviación respecto a la identidad.
- Explicar los procedimientos con fórmulas y un ejemplo representativo.
- Visualizar la matriz y el comportamiento del determinante con gráficos interactivos.
- Evaluar el efecto de redondear o truncar las entradas y calcular el número de condición en norma infinito.
- Documentar el proyecto y publicarlo para usarlo desde cualquier navegador.

## 3. Marco teórico

### Definición y ejemplo

Con índices desde 1, la entrada $(i, j)$ vale $1/(i+j-1)$. Para $n = 4$:

$$
H_4 = \begin{pmatrix}
1 & \tfrac{1}{2} & \tfrac{1}{3} & \tfrac{1}{4} \\
\tfrac{1}{2} & \tfrac{1}{3} & \tfrac{1}{4} & \tfrac{1}{5} \\
\tfrac{1}{3} & \tfrac{1}{4} & \tfrac{1}{5} & \tfrac{1}{6} \\
\tfrac{1}{4} & \tfrac{1}{5} & \tfrac{1}{6} & \tfrac{1}{7}
\end{pmatrix}
$$

Las entradas solo dependen de $i + j$, así que son constantes a lo largo de cada antidiagonal (es una matriz de Hankel).

### Propiedades

- **Simétrica:** $H_{ij} = H_{ji}$, porque $i + j - 1 = j + i - 1$. Por lo tanto $H^T = H$.
- **Definida positiva:** $x^T H x > 0$ para todo $x \ne 0$. Se debe a que $H_{ij} = \int_0^1 t^{i+j-2}\,dt$, de modo que $x^T H x = \int_0^1 \big(\sum_i x_i t^{i-1}\big)^2 dt > 0$. En consecuencia, $H_n$ es **invertible** para todo $n$.
- **Determinante exacto:** existe una fórmula cerrada con factoriales,

$$
\det(H_n) = \frac{\prod_{k=0}^{n-1} (k!)^4}{\prod_{k=0}^{2n-1} k!}
$$

  que siempre es el inverso de un entero. Por ejemplo $\det(H_4) = 1/6\,048\,000$.

- **Inversa exacta con enteros:** todas las entradas de $H_n^{-1}$ son enteros,

$$
(H_n^{-1})_{ij} = (-1)^{i+j}\,(i+j-1)\binom{n+i-1}{n-j}\binom{n+j-1}{n-i}\binom{i+j-2}{i-1}^2
$$

  Sus signos alternan como un tablero de ajedrez y crecen muy rápido con $n$.

HilbertLab usa estas dos fórmulas solo como **referencias** para validar los algoritmos generales; no las usa para calcular los resultados que muestra.

### Condicionamiento

La norma infinito de una matriz es la mayor suma de valores absolutos por fila:

$$
\lVert A \rVert_\infty = \max_i \sum_j |a_{ij}|
$$

El número de condición en esa norma es

$$
\kappa_\infty(A) = \lVert A \rVert_\infty \, \lVert A^{-1} \rVert_\infty
$$

y mide cuánto puede amplificarse un error relativo de los datos en el resultado. Como regla práctica, si $\kappa_\infty \approx 10^k$ pueden perderse hasta unos $k$ dígitos correctos. Para Hilbert, $\kappa_\infty(H_4) = 28\,375$ y $\kappa_\infty(H_{10}) \approx 3.5 \times 10^{13}$.

Un determinante pequeño **no** basta para decir que una matriz está mal condicionada: $10^{-3} I$ tiene determinante diminuto y $\kappa = 1$. En Hilbert ambas cosas ocurren a la vez, pero lo que mide la sensibilidad es $\kappa$.

## 4. Tecnologías

| Tecnología | Para qué se usa en HilbertLab |
|---|---|
| React 19 | Interfaz por componentes: páginas, tablas de matrices, controles. |
| TypeScript | Tipos para matrices y resultados; muchos errores se detectan al compilar. |
| Vite | Servidor de desarrollo y compilación a archivos estáticos. |
| Tailwind CSS 4 | Estilos y diseño adaptable a celular, con una paleta propia definida en `src/index.css`. |
| Decimal.js | Aritmética decimal de 60 dígitos (y 100 cuando hace falta). No sustituye a los algoritmos: solo da los números. |
| BigInt (JavaScript) | Aritmética entera exacta para las referencias y para decidir si una matriz aproximada es singular. |
| KaTeX | Fórmulas matemáticas en la interfaz y en esta documentación. |
| Plotly.js | Mapa de calor, superficie 3D y gráfico del determinante. Se descarga solo al abrir Visualización. |
| React Router | Navegación entre las cinco páginas. |
| marked | Convierte este archivo Markdown en la página «Documentación». |
| IBM Plex Sans y Mono | Tipografía del texto y de las matrices, servida desde el propio proyecto. |
| Vitest | Pruebas automáticas del motor matemático y de los casos de uso. |
| oxlint | Revisión estática del código. |
| Git, GitHub y Vercel | Control de versiones, repositorio y publicación del sitio. |

Se eligió Decimal.js porque los números de JavaScript (`number`, doble precisión) tienen unos 16 dígitos significativos. Con $\kappa_\infty(H_{10}) \approx 10^{13}$ quedarían apenas 3 dígitos confiables en la inversa; con 60 dígitos el margen es amplio.

## 5. Arquitectura

La aplicación sigue una arquitectura limpia simplificada de tres capas. Cada capa solo depende de la de abajo:

```text
Presentación   src/presentation/   páginas, componentes, gráficos, formato
     │
     ▼
Aplicación     src/application/    casos de uso: calculateMatrix, analyzePrecision
     │
     ▼
Dominio        src/domain/         matrices, determinante, cofactores, inversa, Hilbert
```

- **Dominio:** funciones puras que reciben matrices de `Decimal` y devuelven matrices nuevas, sin modificar las de entrada. No sabe nada de React ni de la pantalla.
- **Aplicación:** combina las funciones del dominio para una tarea completa (por ejemplo, calcular todas las operaciones de $H_n$ reutilizando los cofactores) y convierte los errores en mensajes.
- **Presentación:** muestra los resultados. Convierte a `number` solo para dibujar los gráficos, sin devolver esos valores al motor.

Organización del código:

```text
hilbertlab/
├── docs/                    plan y esta documentación
├── public/                  favicon y configuración de rutas
├── src/
│   ├── domain/              hilbert, operations, determinant, cofactors, inverse, numerical-analysis
│   ├── application/         calculate-matrix, analyze-precision, visualization-data
│   └── presentation/        pages, components, hooks, state, docs, format
└── tests/                   pruebas con Vitest
```

## 6. Implementación

### Motor matemático

Cada matriz es un arreglo de filas de `Decimal`. El motor usa un constructor de Decimal.js **clonado** con 60 dígitos significativos y redondeo al más cercano, para no tocar la configuración global. Los algoritmos toman la precisión de los propios datos: si se les pasa una matriz creada con 100 dígitos, trabajan con 100 dígitos.

Las fracciones exactas de $H_n$ (las que se ven en «Fracciones») se generan directamente de los índices, como pares de enteros $1 / (i+j-1)$; no se reconstruyen a partir de decimales.

### Casos de uso

- `calculateMatrix(n)` genera $H_n$ y calcula determinante, transpuesta, menores, cofactores, adjunta, inversa, producto $H H^{-1}$, residuo y número de condición. Los menores se calculan **una sola vez** y de ellos salen los cofactores, la adjunta y la inversa. También calcula el error relativo del determinante frente a la fórmula exacta.
- `analyzePrecision(n, p, modo)` construye $\hat H$ redondeando o truncando $H_n$ a $p$ decimales, la procesa con el mismo motor y compara ambos resultados (capítulo 9).
- `determinantSeries()` calcula $\det(H_n)$ para $n = 1$ a 10 para el gráfico del determinante.

### Interfaz y flujo de datos

```text
Usuario elige N ──► estado compartido (orden, formato, decimales)
                         │
                         ▼
               hook useMatrixCalculation(N) ──► calculateMatrix(N) ──► dominio
                         │                          (resultado en caché por N)
                         ▼
               página: tablas, fórmulas KaTeX, gráficos
```

El orden $N$ se comparte entre Calculadora, Visualización y Análisis: si se cambia en una página, las otras lo usan. Los resultados se guardan en caché por orden, así que volver a un $N$ ya calculado es inmediato. Mientras se calcula un $N$ grande, la página sigue respondiendo y muestra «Calculando…».

Cada página se descarga por separado, y Plotly (la librería más pesada) solo se carga al abrir Visualización.

## 7. Algoritmos

### 7.1 Generación de $H_n$

- **Entrada:** $n$ entero entre 1 y 10. **Salida:** matriz $n \times n$ de `Decimal`.
- **Fórmula:** con índices desde 0 en el código, $H[i][j] = 1/(i+j+1)$.
- **Complejidad:** $O(n^2)$.
- Si $n$ no es un entero entre 1 y 10, se devuelve un error controlado en lugar de calcular.

### 7.2 Determinante por eliminación gaussiana con pivoteo parcial

- **Propósito:** calcular $\det(A)$ de forma estable.
- **Entrada:** matriz cuadrada $A$. **Salida:** $\det(A)$, los pivotes, el número de intercambios y dos diagnósticos (pivote cero y pivote muy pequeño).
- **Fórmula:** al triangular $A$ en $U$ con $s$ intercambios de filas,

$$
\det(A) = (-1)^s \prod_{k=1}^{n} u_{kk}
$$

```text
para k = 1 hasta n:
    p ← fila con el mayor |a[i][k]| para i ≥ k        (pivoteo parcial)
    si a[p][k] = 0: devolver det = 0 (pivote cero)
    si p ≠ k: intercambiar filas p y k; s ← s + 1
    para i = k+1 hasta n:
        f ← a[i][k] / a[k][k]
        fila i ← fila i − f · fila k
det ← (−1)^s · producto de los pivotes a[k][k]
```

- **Ejemplo:** para $\begin{pmatrix} 1 & 2 \\ 3 & 4 \end{pmatrix}$ se intercambian las filas (pivote 3), queda $u_{22} = 2 - \tfrac{1}{3}\cdot 4 = \tfrac{2}{3}$ y $\det = (-1)^1 \cdot 3 \cdot \tfrac{2}{3} = -2$.
- **Complejidad:** $O(n^3)$.
- **Diagnóstico de pivote pequeño:** si algún pivote es menor que $\max|a_{ij}| \cdot 10^{10-P}$ (con $P$ los dígitos de trabajo), se muestra una advertencia. Es un aviso, no una prueba de singularidad. Con $H_n$ y 60 dígitos no aparece.

### 7.3 Transpuesta

$(A^T)_{ij} = A_{ji}$, en $O(n^2)$. Para Hilbert sirve para comprobar la simetría: la aplicación compara $H^T$ con $H$ entrada por entrada.

### 7.4 Menores y cofactores

- **Fórmula:** $M_{ij}$ es el determinante de la submatriz que queda al quitar la fila $i$ y la columna $j$; el cofactor es $C_{ij} = (-1)^{i+j} M_{ij}$.
- Cada menor se calcula con el algoritmo 7.2. Para $n = 1$ el único menor es el determinante de la matriz vacía, que vale 1.
- **Complejidad:** $n^2$ determinantes de orden $n-1$, es decir $O(n^5)$. Es el paso más costoso de la aplicación; con $n \le 10$ sigue siendo rápido.

### 7.5 Adjunta e inversa

- **Adjunta:** $\operatorname{adj}(A) = C^T$, la transpuesta de la matriz de cofactores.
- **Inversa por el método de la adjunta:**

$$
A^{-1} = \frac{1}{\det(A)}\,\operatorname{adj}(A), \qquad \det(A) \ne 0
$$

- Si el determinante calculado es exactamente cero, no se divide: se informa que la matriz es singular.
- **Complejidad:** $O(n^5)$ por los cofactores; la división final es $O(n^2)$.

### 7.6 Comprobación de la inversa

Se multiplica $P = A\,A^{-1}$ sin forzar ninguna entrada a 0 o a 1, se resta la identidad y se mide el **residuo**

$$
r = \lVert A A^{-1} - I \rVert_\infty
$$

El producto matricial es $O(n^3)$. Para $H_{10}$ el residuo es $4.9 \times 10^{-40}$.

### 7.7 Número de condición

$\kappa_\infty(A) = \lVert A \rVert_\infty \lVert A^{-1} \rVert_\infty$ usando la inversa ya calculada. Ejemplo: $\lVert H_4 \rVert_\infty = 25/12$ (primera fila), $\lVert H_4^{-1} \rVert_\infty = 13\,620$, y $\kappa_\infty(H_4) = 28\,375$.

### 7.8 Redondeo y truncamiento

- **Redondeo** a $p$ decimales: al valor más cercano; los empates se alejan de cero. Ejemplo: $2/3 \to 0.6667$ con $p = 4$.
- **Truncamiento:** se eliminan los dígitos sobrantes hacia cero. Ejemplo: $2/3 \to 0.6666$.
- Se aproximan solo las **entradas** de $H$; después todas las operaciones se hacen con 60 dígitos. Así la diferencia entre $H$ y $\hat H$ se debe solo a la aproximación de los datos.

### 7.9 Singularidad exacta con enteros (Bareiss)

Al aproximar, $\hat H$ puede volverse singular. Decidirlo con decimales sería dudoso, porque un determinante de $10^{-60}$ podría ser cero o no. Por eso se escala: $K = 10^p \hat H$ es una matriz de **enteros**, calculada directamente desde las fracciones $1/d$ (redondeo: $\lfloor (2 \cdot 10^p + d) / (2d) \rfloor$; truncamiento: $\lfloor 10^p / d \rfloor$).

Sobre $K$ se aplica la eliminación de Bareiss, en la que todas las divisiones son exactas:

$$
a_{ij}^{(k+1)} = \frac{a_{ij}^{(k)} a_{kk}^{(k)} - a_{ik}^{(k)} a_{kj}^{(k)}}{a_{k-1,k-1}^{(k-1)}}
$$

El resultado es $\det(K)$ exacto, y $\hat H$ es singular si y solo si $\det(K) = 0$. Complejidad: $O(n^3)$ operaciones con enteros grandes.

## 8. Visualización

Los gráficos están en la página **Visualización** y se dibujan con Plotly. Cada uno tiene debajo «Ver los datos en tabla» con los mismos valores.

- **Mapa de calor:** cada celda es una entrada de $H_n$ o de $H_n^{-1}$. Para $H_n$ se usa una escala azul de claro a oscuro: el máximo (1) está arriba a la izquierda y los valores bajan a lo largo de las antidiagonales. Para $H_n^{-1}$ se usa una escala divergente (rojo para negativos, gris en cero, azul para positivos), que muestra el patrón de tablero de ajedrez. Con la escala **logarítmica** se dibuja $\operatorname{signo}(v)\log_{10}|v|$, para ver a la vez entradas de órdenes de magnitud muy distintos. El valor se escribe dentro de cada celda hasta $N = 6$ (o $N = 5$ en la inversa); para órdenes mayores se ve al pasar el cursor.
- **Superficie 3D:** eje X = columna, eje Y = fila, eje Z = valor. Los puntos negros son los datos reales; la superficie solo los une y no añade información. Se puede girar arrastrando.
- **Determinante según N:** $\det(H_n)$ para $n = 1$ a 10 con el eje vertical **logarítmico**; cada marca es una potencia de 10. El punto del orden elegido se destaca en color ladrillo. Ningún valor se redondea a cero: el logaritmo se calcula con Decimal.js antes de convertir a `number`.

## 9. Análisis numérico

### Experimento

En la página **Análisis numérico** se elige $N$, el modo (redondeo o truncamiento) y los decimales $p$ de 1 a 12. La aplicación:

1. Construye $\hat H$ aproximando cada entrada de $H_N$ a $p$ decimales.
2. Decide con enteros (algoritmo 7.9) si $\hat H$ es singular.
3. Calcula determinante, inversa, residuo y $\kappa_\infty$ de $\hat H$ con 60 dígitos.
4. Comprueba que el cálculo decimal sea **fiable**: el determinante decimal debe coincidir con el exacto con error relativo $\le 10^{-20}$ y el residuo debe ser $\le 10^{-20}$. Si no, repite con 100 dígitos; si aun así no cumple, no muestra métricas de la inversa y lo advierte.
5. Compara $H$ con $\hat H$.

### Métricas

| Métrica | Fórmula |
|---|---|
| Perturbación de los datos | $\lVert \hat H - H \rVert_\infty / \lVert H \rVert_\infty \cdot 100$ |
| Error del determinante | $\lvert \det \hat H - \det H \rvert / \lvert \det H \rvert \cdot 100$ |
| Error de la inversa | $\lVert \hat H^{-1} - H^{-1} \rVert_\infty / \lVert H^{-1} \rVert_\infty \cdot 100$ |
| Amplificación | error de la inversa ÷ perturbación de los datos |
| Dígitos en riesgo | $\log_{10} \kappa_\infty(H)$ |

### Resultados para $H_{10}$

Valores obtenidos con la aplicación (dos o tres cifras significativas):

| p | Modo | Cambio en los datos | Error del determinante | Error de la inversa | ¿$\hat H$ singular? |
|---|---|---|---|---|---|
| 1 | Redondeo | 9.6 % | 100 % | No disponible | Sí |
| 1 | Truncamiento | 21 % | 4.62 × 10⁴⁴ % | 100 % | No |
| 2 | Redondeo | 0.83 % | 3.74 × 10³⁶ % | 100 % | No |
| 3 | Redondeo | 0.094 % | 8.94 × 10³⁰ % | 100 % | No |
| 4 | Redondeo | 0.0077 % | 4.93 × 10²⁴ % | 100 % | No |
| 4 | Truncamiento | 0.01 % | 2.22 × 10²⁴ % | 100 % | No |
| 6 | Redondeo | 8.9 × 10⁻⁵ % | 1.94 × 10¹⁵ % | 100 % | No |
| 8 | Redondeo | 6.6 × 10⁻⁷ % | 3.6 × 10⁹ % | 100 % | No |
| 10 | Redondeo | 7.9 × 10⁻⁹ % | 32 700 % | 99.9 % | No |
| 12 | Redondeo | 7.9 × 10⁻¹¹ % | 27.2 % | 38.8 % | No |
| 12 | Truncamiento | 1.2 × 10⁻¹⁰ % | 8.89 % | 11.8 % | No |

Lo que muestran estos resultados:

- Con 4 decimales los datos cambian menos de una centésima de por ciento, pero la inversa de $\hat H$ ya no se parece a la de $H$ (error del 100 %) y el determinante de $\hat H$ es unas $5 \times 10^{22}$ veces mayor que el de $H$.
- Ni siquiera con 12 decimales, el máximo que permite la aplicación, la inversa de $H_{10}$ sale bien: el error sigue siendo de 11.8 % a 38.8 %. Es coherente con $\kappa_\infty(H_{10}) \approx 3.5 \times 10^{13}$: hacen falta unos 13 dígitos solo para no perderlo todo.
- Al recorrer las 240 combinaciones (N de 1 a 10, p de 1 a 12, dos modos), $\hat H$ resulta singular solo al **redondear a 1 decimal** con $N = 8$, 9 y 10. En todas las demás el cálculo con 60 dígitos fue fiable y no hizo falta repetir con 100.

## 10. Pruebas

Las pruebas automáticas están en `hilbertlab/tests/` y se ejecutan con `npm test` (Vitest). Hay 153 casos, todos aprobados. Los principales:

| Grupo | Qué se comprueba |
|---|---|
| Generación | Dimensiones, $H_{ij} = 1/(i+j-1)$, simetría y último elemento $1/19$ en $H_{10}$; rechazo de órdenes inválidos (0, −1, 2.5, 11, NaN, infinito). |
| Determinante | $\det(H_n)$ contra la fórmula de factoriales para $n = 1$ a 10; signo con intercambios de filas; matrices singulares; matriz vacía. |
| Menores, cofactores y adjunta | Casos de 1 × 1, 2 × 2 y 3 × 3 calculados a mano. |
| Inversa | $H_n^{-1}$ contra la fórmula exacta con enteros para $n = 1$ a 10; $H_4^{-1}$ del plan; inversa de una matriz singular. |
| Comprobación | $\lVert H_n H_n^{-1} - I \rVert_\infty \le 10^{-20}$ para $n = 1$ a 10. |
| Número de condición | $\kappa_\infty(H_4) = 28\,375$, $\kappa_\infty(I) = 1$, crecimiento con $N$. |
| Redondeo y truncamiento | $2/3$ a 4 decimales, empates, versión decimal igual a la versión entera para todo $N$, $p$ y modo. |
| Bareiss | Determinantes conocidos, singularidad exacta, intercambio de filas. |
| Análisis | Métricas de $\hat H_4$, caso singular de $H_{10}$ con 1 decimal, las 240 combinaciones con resultado coherente. |
| Inmutabilidad | Ninguna operación modifica sus matrices de entrada. |
| Formato y documentación | Notación científica, superíndices, fracciones; esta documentación se procesa sin errores de KaTeX; las cifras de la página de inicio coinciden con el motor. |

### Tolerancias y resultados reales

La tolerancia de referencia es $10^{-20}$ (error relativo). Los errores reales con 60 dígitos son mucho menores:

| N | $\det(H_n)$ calculado | $\kappa_\infty(H_n)$ | Error relativo de det | Error relativo de $H_n^{-1}$ | Residuo |
|---|---|---|---|---|---|
| 1 | 1 | 1 | 0 | 0 | 0 |
| 2 | 0.0833333 | 27 | 3.6 × 10⁻⁶⁰ | 1.7 × 10⁻⁶⁰ | 2.0 × 10⁻⁵⁹ |
| 3 | 4.62963 × 10⁻⁴ | 748 | 7.6 × 10⁻⁵⁹ | 7.6 × 10⁻⁵⁹ | 1.2 × 10⁻⁵⁷ |
| 4 | 1.65344 × 10⁻⁷ | 28 375 | 1.4 × 10⁻⁵⁷ | 1.4 × 10⁻⁵⁷ | 3.2 × 10⁻⁵⁵ |
| 5 | 3.7493 × 10⁻¹² | 943 656 | 1.2 × 10⁻⁵⁵ | 1.2 × 10⁻⁵⁵ | 4.1 × 10⁻⁵³ |
| 6 | 5.3673 × 10⁻¹⁸ | 2.907 × 10⁷ | 3.2 × 10⁻⁵⁴ | 3.2 × 10⁻⁵⁴ | 5.8 × 10⁻⁵¹ |
| 7 | 4.8358 × 10⁻²⁵ | 9.852 × 10⁸ | 6.4 × 10⁻⁵³ | 6.4 × 10⁻⁵³ | 1.3 × 10⁻⁴⁷ |
| 8 | 2.73705 × 10⁻³³ | 3.387 × 10¹⁰ | 9.6 × 10⁻⁵² | 9.5 × 10⁻⁵² | 4.4 × 10⁻⁴⁵ |
| 9 | 9.72023 × 10⁻⁴³ | 1.100 × 10¹² | 2.0 × 10⁻⁵⁰ | 2.0 × 10⁻⁵⁰ | 1.2 × 10⁻⁴² |
| 10 | 2.16418 × 10⁻⁵³ | 3.536 × 10¹³ | 6.2 × 10⁻⁴⁹ | 6.2 × 10⁻⁴⁹ | 4.9 × 10⁻⁴⁰ |

Los errores crecen con $N$ al ritmo de $\kappa_\infty$, como predice la teoría, pero con 60 dígitos quedan unos 40 dígitos de margen incluso en $H_{10}$.

### Limitaciones

- El orden máximo es 10. Es una decisión de rendimiento (los cofactores cuestan $O(n^5)$), no una limitación matemática.
- La aplicación muestra un ejemplo representativo de cada procedimiento, no todos los pasos intermedios de la eliminación.
- Las pruebas cubren el motor y los casos de uso; la interfaz se revisó manualmente en el navegador (escritorio y celular), sin pruebas automáticas de interfaz.

## 11. Despliegue

La aplicación es un sitio estático: Vite genera HTML, CSS y JavaScript en la carpeta `dist/`, y todos los cálculos ocurren en el navegador. No necesita servidor de cálculo ni base de datos.

Se publica en **Vercel** (plan gratuito Hobby), conectado al repositorio de GitHub:

| Ajuste | Valor |
|---|---|
| Repositorio | `Brayanbrx/metodos-numericos-mv`, rama `main` |
| Root Directory | `hilbertlab` |
| Framework | Vite |
| Comando de compilación | `npm run build` (revisión de tipos con `tsc -b` y luego `vite build`) |
| Carpeta publicada | `dist` |
| Rutas | `vercel.json` redirige toda ruta a `index.html`, para que recargar `/analisis` o `/calculadora` funcione |

Cada `git push` a `main` que cambia algo dentro de `hilbertlab/` genera un nuevo despliegue automático, con HTTPS incluido.

URL pública: https://metodos-numericos-app-seven.vercel.app

El plan original proponía Azure Static Web Apps; se cambió a Vercel por ser más simple de configurar para un proyecto estático. El archivo `public/staticwebapp.config.json` se conserva por si se quisiera publicar en Azure. La compilación de Vercel no ejecuta las pruebas: se ejecutan localmente con `npm test` antes de subir cambios.

## 12. Manual de usuario

### Inicio

Presenta la matriz $H_4$, tres datos de $H_{10}$ con enlaces a la página donde se pueden comprobar y la lista de módulos. Arriba de cada página están la materia, el docente y el estudiante.

### Calculadora

1. Escribe el orden **N** (de 1 a 10) y pulsa **Generar**. Si el valor no es válido, aparece un mensaje debajo del campo.
2. Elige el **Formato de la matriz**: *Fracciones* (exactas) o *Decimales*. Con decimales, elige cuántos mostrar (2 a 30). Esto solo cambia la presentación: los cálculos siempre usan 60 dígitos.
3. Elige una **operación**: Determinante, Transpuesta, Menores, Cofactores, Adjunta, Inversa o Comprobación H·H⁻¹.
4. Abre **Procedimiento** para ver las fórmulas y un ejemplo calculado paso a paso.

### Visualización

1. Elige el **Orden N** y la **Matriz** a dibujar: $H$ o $H^{-1}$.
2. En el mapa de calor, cambia la **Escala de color** entre *Lineal* y *Logarítmica*.
3. Pasa el cursor sobre una celda o un punto para ver su valor. La superficie 3D se gira arrastrando.
4. Abre **Ver los datos en tabla** debajo de cada gráfico para ver los números.

### Análisis numérico

1. Elige el **Orden N**, la **Aproximación** (*Redondeo* o *Truncamiento*) y los **Decimales de Ĥ** (1 a 12).
2. En **Resultado** se ve la cifra principal (cuántas veces crece el error, o «det Ĥ = 0» si $\hat H$ es singular), una explicación y las cuatro métricas.
3. **Comparación** pone lado a lado determinante, número de condición, residuo y precisión de trabajo de $H$ y $\hat H$.
4. En **Matrices** se puede ver $\hat H$, $H^{-1}$ o $\hat H^{-1}$.

El orden $N$ es el mismo en las tres páginas: si lo cambias en una, las demás lo usan.

### Ejecutar en una computadora

```bash
git clone https://github.com/Brayanbrx/metodos-numericos-mv.git
cd metodos-numericos-mv/hilbertlab
npm install
npm run dev      # servidor local
npm test         # pruebas
npm run build    # compilación a dist/
```

Se necesita Node.js 22.12 o superior.

## 13. Conclusiones

- La matriz de Hilbert muestra de forma muy clara la diferencia entre **invertible** y **numéricamente invertible**: $H_{10}$ es invertible en aritmética exacta, pero con datos de 4 decimales su inversa calculada no tiene ninguna cifra correcta.
- El número de condición explica lo observado: con $\kappa_\infty(H_{10}) \approx 3.5 \times 10^{13}$, un error relativo de $10^{-4}$ en los datos puede crecer hasta valores del orden de $10^{9}$; en la práctica, el error de la inversa llega al 100 %.
- Trabajar con 60 dígitos significativos permite separar los dos efectos: el error del algoritmo (del orden de $10^{-49}$ en $H_{10}$) es despreciable frente al error causado por aproximar los datos.
- Decidir la singularidad con aritmética entera exacta (Bareiss) evita confundir un determinante muy pequeño con un cero.
- El método de la adjunta es útil para enseñar (muestra menores, cofactores y adjunta), pero cuesta $O(n^5)$; para matrices grandes convendría la factorización LU o Gauss-Jordan, $O(n^3)$.

Posibles mejoras: permitir órdenes mayores con LU, redondear también las operaciones intermedias (simulando una calculadora de $p$ dígitos), exportar resultados y agregar pruebas automáticas de la interfaz.

## 14. Bibliografía

### Matemática

- Hilbert, D. (1894). Ein Beitrag zur Theorie des Legendre'schen Polynoms. *Acta Mathematica*, 18, 155–159.
- Choi, M.-D. (1983). Tricks or treats with the Hilbert matrix. *The American Mathematical Monthly*, 90(5), 301–312.
- Bareiss, E. H. (1968). Sylvester's identity and multistep integer-preserving Gaussian elimination. *Mathematics of Computation*, 22(103), 565–578.
- Higham, N. J. (2002). *Accuracy and Stability of Numerical Algorithms* (2.ª ed.). SIAM.
- Golub, G. H. y Van Loan, C. F. (2013). *Matrix Computations* (4.ª ed.). Johns Hopkins University Press.
- Burden, R. L., Faires, J. D. y Burden, A. M. (2017). *Análisis numérico* (10.ª ed.). Cengage Learning.

### Tecnología

- Decimal.js: https://mikemcl.github.io/decimal.js/
- React: https://react.dev/
- Vite: https://vite.dev/
- Tailwind CSS: https://tailwindcss.com/
- KaTeX: https://katex.org/
- Plotly.js: https://plotly.com/javascript/
- React Router: https://reactrouter.com/
- marked: https://marked.js.org/
- Vitest: https://vitest.dev/
- Vercel: https://vercel.com/docs
