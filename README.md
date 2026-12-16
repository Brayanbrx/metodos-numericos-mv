<div align="center">

# HilbertLab

**Simulador gráfico para el cálculo y análisis numérico de matrices de Hilbert de orden N × N**

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Plotly](https://img.shields.io/badge/Plotly.js-gráficos-3F4F75?logo=plotly&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-153_pruebas-6E9F18?logo=vitest&logoColor=white)

| Estudiante | Código | Materia | Docente |
|:---:|:---:|:---:|:---:|
| Brayan Edgar Blanco Camacho | 219182965 | Métodos Numéricos · MV | Ramiro Burgoa |

**Aplicación en línea: https://metodos-numericos-app-seven.vercel.app**

</div>

![Pantalla de inicio de HilbertLab](hilbertlab/docs/capturas/inicio.png)

## ¿De qué trata?

HilbertLab es una aplicación web que hice para la **Unidad 3 (métodos matriciales)** de Métodos Numéricos. Genera matrices de Hilbert de 1 × 1 a 10 × 10, calcula sus operaciones matriciales con algoritmos programados desde cero y muestra **qué tan sensibles son estas matrices a los errores de redondeo**.

No es solo una calculadora: también explica cada procedimiento paso a paso, dibuja las matrices en 2D y 3D, y tiene un pequeño laboratorio para redondear o truncar los datos y medir cuánto cambian los resultados.

Todo se calcula **en el navegador**, con aritmética decimal de **60 dígitos significativos** ([Decimal.js](https://mikemcl.github.io/decimal.js/)). No hay servidor ni base de datos.

## ¿Por qué la matriz de Hilbert?

Cada elemento se define como:

$$H_{ij} = \frac{1}{i + j - 1}, \qquad 1 \le i, j \le n$$

Por ejemplo, para n = 3:

$$H_3 = \begin{pmatrix} 1 & \frac{1}{2} & \frac{1}{3} \\ \frac{1}{2} & \frac{1}{3} & \frac{1}{4} \\ \frac{1}{3} & \frac{1}{4} & \frac{1}{5} \end{pmatrix}$$

Parece una matriz inofensiva: es simétrica, definida positiva y siempre tiene inversa. Pero es uno de los ejemplos clásicos de matriz **mal condicionada**: su número de condición crece tan rápido que un error minúsculo en los datos puede arruinar la inversa. Estos son valores que calculó la aplicación:

| N | det(Hₙ) | κ∞(Hₙ) |
|:---:|:---:|:---:|
| 2 | 8.33 × 10⁻² | 27 |
| 4 | 1.65 × 10⁻⁷ | 28 375 |
| 6 | 5.37 × 10⁻¹⁸ | 2.91 × 10⁷ |
| 8 | 2.74 × 10⁻³³ | 3.39 × 10¹⁰ |
| 10 | 2.16 × 10⁻⁵³ | 3.54 × 10¹³ |

> Algo que aprendí haciendo el proyecto: un determinante pequeño **no** basta para decir que una matriz está mal condicionada. La medida correcta es el número de condición κ∞(H) = ‖H‖∞ · ‖H⁻¹‖∞.

## Funcionalidades

### Calculadora
- Generar Hₙ para N de 1 a 10 y verla como **fracciones exactas** o como decimales.
- **Determinante** por eliminación gaussiana con pivoteo parcial.
- **Transpuesta, menores, cofactores, adjunta e inversa** (método de la adjunta).
- **Comprobación** de la inversa: P = H·H⁻¹, la desviación E = P − I y el residuo ‖E‖∞.
- **Procedimiento explicado** para cada operación: fórmula, pasos, un ejemplo con los valores reales del cálculo y su complejidad.

### Visualización
- **Mapa de calor** de H o de H⁻¹, con escala de color lineal o logarítmica.
- **Superficie 3D** que se puede girar, con los datos reales marcados como puntos.
- **Curva de det(Hₙ) frente a N** en escala logarítmica.

### Análisis numérico
- Redondear o truncar las entradas de H a entre 1 y 12 decimales para obtener Ĥ.
- Error absoluto y relativo del determinante, error relativo de la inversa, residuos y **número de condición κ∞**.
- **Detección exacta de singularidad**: el determinante de Ĥ se calcula también con enteros (algoritmo de Bareiss), sin depender de tolerancias.
- Un diagnóstico que explica con palabras lo que significan los números.

### Documentación
- Marco teórico, algoritmos con pseudocódigo y complejidad, pruebas, despliegue y manual de usuario, dentro de la misma aplicación.
- Es el mismo texto que [hilbertlab/docs/DOCUMENTACION.md](hilbertlab/docs/DOCUMENTACION.md), con las fórmulas dibujadas con KaTeX.

## Capturas

<table>
  <tr>
    <td width="50%"><img src="hilbertlab/docs/capturas/mapa-de-calor.png" alt="Mapa de calor de la inversa de H5 en escala logarítmica"></td>
    <td width="50%"><img src="hilbertlab/docs/capturas/superficie-3d.png" alt="Superficie 3D de la inversa de H5"></td>
  </tr>
  <tr>
    <td align="center"><sub>Mapa de calor de H₅⁻¹ (escala logarítmica): los signos alternan como un tablero de ajedrez</sub></td>
    <td align="center"><sub>Superficie 3D de H₅⁻¹</sub></td>
  </tr>
</table>

![Curva del determinante de Hn frente a N](hilbertlab/docs/capturas/determinante.png)

<details>
<summary><b>Ver la calculadora con el procedimiento del determinante</b></summary>

![Calculadora con el procedimiento del determinante de H4](hilbertlab/docs/capturas/calculadora.png)

</details>

## El experimento que más me sorprendió

En la página de análisis redondeé las entradas de **H₁₀ a 4 decimales**:

![Análisis numérico de H10 redondeada a 4 decimales](hilbertlab/docs/capturas/analisis.png)

- Los datos cambian apenas un **0.0077 %**…
- …pero la inversa cambia un **100 %**: ya no se parece en nada a la original.
- El determinante de Ĥ resulta unas **5 × 10²² veces mayor** que el de H₁₀.

Y si se redondea a **1 decimal**, para N ≥ 8 la matriz se vuelve **singular** y deja de tener inversa, aunque Hₙ siempre es invertible en aritmética exacta. Ni siquiera con 12 decimales la inversa de H₁₀ sale bien: el error sigue entre 11.8 % y 38.8 %.

## Arquitectura

Usé una versión simplificada de **Clean Architecture** en tres capas, para que los algoritmos no dependan de React:

```mermaid
flowchart TD
    U[Usuario / navegador] --> P[Presentación<br/>React, Tailwind, Plotly, KaTeX]
    P --> A[Aplicación<br/>casos de uso]
    A --> D[Dominio<br/>algoritmos matemáticos]
    D --> N[Decimal.js<br/>aritmética de 60 dígitos]
```

```text
hilbertlab/src/
├── domain/        # Hilbert, determinante, cofactores, inversa, análisis numérico
├── application/   # casos de uso: calcular la matriz, analizar la precisión, datos de gráficos
└── presentation/  # páginas, componentes, gráficos, documentación y estado compartido
```

## Pruebas

El proyecto tiene **153 pruebas automatizadas** con Vitest. Cada resultado se compara con fórmulas exactas e independientes, el determinante por factoriales y la inversa con enteros y `BigInt`, para N de 1 a 10.

La tolerancia exigida es 10⁻²⁰. Los errores reales quedaron muy por debajo: para H₁₀, el error relativo de la inversa es de 6 × 10⁻⁴⁹ y el residuo ‖H·H⁻¹ − I‖∞ de 5 × 10⁻⁴⁰.

## Cómo ejecutarlo

Se necesita [Node.js](https://nodejs.org) **22.12 o superior**.

```bash
git clone https://github.com/Brayanbrx/metodos-numericos-mv.git
cd metodos-numericos-mv/hilbertlab
npm ci          # instala las dependencias
npm run dev     # abre http://localhost:5173
```

Otros comandos: `npm test` (pruebas), `npm run build` (compilación) y `npm run lint`. En Windows también se puede hacer doble clic en `setup.cmd`. Más detalles en [hilbertlab/README.md](hilbertlab/README.md).

## Publicación

La aplicación está publicada en **Vercel**: https://metodos-numericos-app-seven.vercel.app

Vercel compila la carpeta `hilbertlab` con `npm run build` y publica `dist/`. Cada `git push` a `main` genera una nueva versión. El archivo `hilbertlab/vercel.json` hace que las rutas internas (`/calculadora`, `/analisis`, …) funcionen al recargar la página.

## Estado del proyecto

- [x] **F0** · Configuración y arquitectura
- [x] **F1** · Motor matemático
- [x] **F2** · Interfaz y calculadora
- [x] **F3** · Gráficos y análisis numérico
- [x] **F4** · Documentación integrada y revisión final
- [x] **F5** · Publicación en Vercel

El plan completo, con requisitos, algoritmos y criterios de cada fase, está en [docs/PLAN_DESARROLLO.md](hilbertlab/docs/PLAN_DESARROLLO.md).

## Referencias

- Higham, N. J. — [What Is the Hilbert Matrix?](https://nhigham.com/2020/06/30/what-is-the-hilbert-matrix/)
- Choi, M.-D. (1983). Tricks or treats with the Hilbert matrix. *The American Mathematical Monthly*, 90(5), 301–312.
- [Decimal.js](https://mikemcl.github.io/decimal.js/) · [Plotly.js](https://plotly.com/javascript/) · [KaTeX](https://katex.org/) · [React](https://react.dev/) · [Vite](https://vite.dev/) · [Vitest](https://vitest.dev/)
- Bibliografía completa en el capítulo 14 de la [documentación](hilbertlab/docs/DOCUMENTACION.md).

---

<div align="center">

Hecho por **Brayan Edgar Blanco Camacho** (219182965) para **Métodos Numéricos · MV**

</div>
