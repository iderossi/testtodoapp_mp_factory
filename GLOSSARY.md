# Todo app

Aplicación web para anotar cosas por hacer y marcar cuáles ya se hicieron. Corre entera en el navegador de una persona.

## Language

**Tarea**:
Una cosa por hacer, descrita por un texto corto, que está **Pendiente** o **Completada**.
_Avoid_: Todo, ítem, nota

**Pendiente**:
Estado de una **Tarea** que todavía no se hizo. Toda **Tarea** nace pendiente.
_Avoid_: Activa, abierta

**Completada**:
Estado de una **Tarea** que ya se hizo. Una **Tarea** completada se puede volver a marcar como **Pendiente**.
_Avoid_: Hecha, terminada, cerrada

**Lista**:
El conjunto de todas las **Tareas** que la persona tiene guardadas en su navegador.
_Avoid_: Tablero, proyecto

**Filtro**:
Qué **Tareas** de la **Lista** se muestran: todas, solo **Pendientes** o solo **Completadas**.
_Avoid_: Pestaña, categoría

**Vista**:
Cada una de las pantallas de la app entre las que se navega desde el **Menú**: **Tareas** (la **Lista** con su **Filtro**), **Calculadora**, **Pomodoro** y **Acerca de**.
_Avoid_: Página, sección, pantalla

**Menú**:
La barra de navegación que lista las **Vistas** y marca la activa.
_Avoid_: Sidebar, nav, barra lateral

**Calculadora**:
La **Vista** con una calculadora de bolsillo: cada operación se resuelve al ingresar el siguiente operador, sin precedencia.
_Avoid_: Calc, calculador

### Pomodoro

**Pomodoro**:
Un intervalo de foco de duración fija. También da nombre a la **Vista** que lleva el reloj de **Pomodoros** y **Descansos**.
_Avoid_: Sesión, sprint, bloque

**Descanso**:
La pausa entre dos **Pomodoros**; es corto, salvo al cerrar un **Ciclo**, donde es largo.
_Avoid_: Break, pausa

**Ciclo**:
Una serie de cuatro **Pomodoros** con sus **Descansos**, que termina en un **Descanso** largo.
_Avoid_: Ronda, set
