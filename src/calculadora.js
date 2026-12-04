// Calculadora: máquina de estados de una calculadora de bolsillo. Funciones
// puras, sin DOM. La Vista Calculadora traduce clics y el teclado físico
// (teclado-calculadora.js) a teclas de este módulo y dibuja `textoEnVisor`.
//
// Uso: `estado = pulsar(estado, tecla)`, desde `CALCULADORA_INICIAL`.
// Teclas (cada una es un string de un carácter; las no-dígito, con nombre en
// `TECLAS`):
//   "0"…"9"            dígito
//   "."                punto decimal
//   "+" "−" "×" "÷"    operadores
//   "="                igual
//   "C"                borrar todo
//   "⌫"                borrar último
// Una tecla desconocida no cambia el estado.
//
// Reglas: cada operación se resuelve al ingresar el siguiente operador, sin
// precedencia (2 + 3 × 4 = 20); dos operadores seguidos ⇒ gana el último;
// después de =, un dígito empieza un número nuevo y un operador opera sobre
// el resultado; = sin operación pendiente no hace nada; un solo punto por
// número; la entrada tiene a lo sumo 12 dígitos (sin contar el 0 de
// "0.…"); el resultado se redondea a 12 cifras significativas; dividir por
// cero ⇒ "Error", del que sólo sale C.

// Teclas no-dígito, con nombre, para quien traduzca otras entradas a teclas
// de este módulo (p.ej. teclado-calculadora.js).
export const TECLAS = Object.freeze({
  SUMAR: "+",
  RESTAR: "−",
  MULTIPLICAR: "×",
  DIVIDIR: "÷",
  IGUAL: "=",
  PUNTO: ".",
  BORRAR_TODO: "C",
  BORRAR_ULTIMO: "⌫",
});

const OPERACIONES = {
  [TECLAS.SUMAR]: (a, b) => a + b,
  [TECLAS.RESTAR]: (a, b) => a - b,
  [TECLAS.MULTIPLICAR]: (a, b) => a * b,
  [TECLAS.DIVIDIR]: (a, b) => a / b,
};

// Dígitos que entran en el visor: tope de la entrada y de las cifras
// significativas de un resultado.
const MAXIMO_DE_DIGITOS = 12;

// Estado:
//   acumulado  número ya resuelto (resultado o primer operando), o null
//   operador   operador pendiente, o null (inicio o después de =)
//   entrada    texto del número que se está ingresando, o null
//   error      true tras dividir por cero
export const CALCULADORA_INICIAL = Object.freeze({
  acumulado: null,
  operador: null,
  entrada: null,
  error: false,
});

export function pulsar(estado, tecla) {
  if (tecla === TECLAS.BORRAR_TODO) return CALCULADORA_INICIAL;
  if (estado.error) return estado;
  if (/^[0-9]$/.test(tecla)) {
    if (cantidadDeDigitos(estado.entrada ?? "") >= MAXIMO_DE_DIGITOS) return estado;
    const entrada = estado.entrada === "0" ? tecla : (estado.entrada ?? "") + tecla;
    return { ...estado, entrada };
  }
  if (tecla === TECLAS.PUNTO) {
    if (estado.entrada?.includes(".")) return estado;
    return { ...estado, entrada: (estado.entrada ?? "0") + "." };
  }
  if (tecla in OPERACIONES) return resolver(estado, tecla);
  if (tecla === TECLAS.IGUAL) return resolver(estado, null);
  if (tecla === TECLAS.BORRAR_ULTIMO) {
    // Sólo borra el número que se está ingresando, nunca un resultado.
    if (estado.entrada === null) return estado;
    return { ...estado, entrada: estado.entrada.slice(0, -1) || "0" };
  }
  return estado;
}

// Texto a mostrar: "Error", el número que se está ingresando tal cual se
// tecleó ("0.", "1.50") o el último resultado.
export function textoEnVisor(estado) {
  if (estado.error) return "Error";
  return estado.entrada ?? formatear(estado.acumulado ?? 0);
}

// Cierra la entrada en curso: resuelve la operación pendiente (si hay) y
// deja `operador` esperando el próximo número. Sin entrada en curso sólo
// cambia el operador (operadores seguidos, = repetido). Un resultado no
// finito (dividir por cero) pasa al estado de error.
function resolver(estado, operador) {
  const { acumulado, entrada } = estado;
  let valor;
  if (entrada === null) valor = acumulado ?? 0;
  else if (estado.operador === null) valor = Number(entrada);
  else valor = OPERACIONES[estado.operador](acumulado, Number(entrada));
  if (!Number.isFinite(valor)) return { ...CALCULADORA_INICIAL, error: true };
  // Se guarda redondeado: lo que se ve es con lo que se sigue operando.
  const redondeado = Number(valor.toPrecision(MAXIMO_DE_DIGITOS));
  return { acumulado: redondeado, operador, entrada: null, error: false };
}

// Dígitos de un número escrito, sin contar el 0 entero de "0.…": así la
// entrada y el resultado tienen el mismo tope (0.333333333333).
function cantidadDeDigitos(texto) {
  return texto.replace(/^0\./, ".").replace(/[^0-9]/g, "").length;
}

// Texto de un resultado (ya redondeado a 12 cifras significativas): en
// notación decimal si entra en 12 dígitos (sin contar el 0 de "0.…"), si no
// en notación exponencial ("1e+12", "3.33333333333e-4").
function formatear(numero) {
  if (numero === 0) return "0";
  const [conCeros, textoExponente] = numero
    .toExponential(MAXIMO_DE_DIGITOS - 1)
    .split("e");
  const mantisa = conCeros.replace(/\.?0+$/, "");
  const exponente = Number(textoExponente);
  const significativas = cantidadDeDigitos(mantisa);
  const digitos =
    exponente >= 0
      ? Math.max(significativas, exponente + 1)
      : -exponente - 1 + significativas;
  if (digitos > MAXIMO_DE_DIGITOS) return `${mantisa}e${textoExponente}`;
  return numero.toFixed(Math.max(0, significativas - 1 - exponente));
}
