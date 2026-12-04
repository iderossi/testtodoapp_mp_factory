import { test } from "node:test";
import assert from "node:assert/strict";
import { CALCULADORA_INICIAL, pulsar, textoEnPantalla } from "../src/calculadora.js";

// Texto en pantalla tras pulsar, desde el estado inicial, cada carácter de
// `teclas` como una tecla ("2+3=" ⇒ "2", "+", "3", "=").
function pantallaTras(teclas) {
  return textoEnPantalla([...teclas].reduce(pulsar, CALCULADORA_INICIAL));
}

test("la Calculadora arranca mostrando 0", () => {
  assert.equal(textoEnPantalla(CALCULADORA_INICIAL), "0");
});

test("suma, resta, multiplica y divide", () => {
  assert.equal(pantallaTras("2+3="), "5");
  assert.equal(pantallaTras("9−12="), "-3");
  assert.equal(pantallaTras("6×7="), "42");
  assert.equal(pantallaTras("7÷2="), "3.5");
});

test("cada operación se resuelve al ingresar el siguiente operador, sin precedencia", () => {
  assert.equal(pantallaTras("2+3×4="), "20");
  assert.equal(pantallaTras("2+3×"), "5");
  assert.equal(pantallaTras("10−4÷3×6="), "12");
});

test("con dos operadores seguidos gana el último", () => {
  assert.equal(pantallaTras("5+×3="), "15");
  assert.equal(pantallaTras("8÷−+2="), "10");
});

test("después de = un dígito empieza un número nuevo", () => {
  assert.equal(pantallaTras("2+3=7"), "7");
  assert.equal(pantallaTras("2+3=7+1="), "8");
});

test("después de = un operador sigue operando sobre el resultado", () => {
  assert.equal(pantallaTras("2+3=×4="), "20");
});

test("un = repetido no repite la última operación", () => {
  assert.equal(pantallaTras("2+3=="), "5");
  assert.equal(pantallaTras("2+3==="), "5");
});

test("el punto decimal arma números con decimales", () => {
  assert.equal(pantallaTras("1.5"), "1.5");
  assert.equal(pantallaTras("1.5+1.25="), "2.75");
  assert.equal(pantallaTras(".5"), "0.5");
  assert.equal(pantallaTras("2+3=.5"), "0.5");
});

test("el punto decimal no se ingresa dos veces en el mismo número", () => {
  assert.equal(pantallaTras("1.2.3"), "1.23");
  assert.equal(pantallaTras("1..5+1="), "2.5");
});

test("los ceros a la izquierda no se acumulan", () => {
  assert.equal(pantallaTras("007"), "7");
  assert.equal(pantallaTras("00.5"), "0.5");
});

test("⌫ borra el último dígito del número que se está ingresando", () => {
  assert.equal(pantallaTras("123⌫"), "12");
  assert.equal(pantallaTras("1.5⌫"), "1.");
  assert.equal(pantallaTras("1.5⌫⌫"), "1");
  assert.equal(pantallaTras("7⌫"), "0");
  assert.equal(pantallaTras("7⌫⌫"), "0");
  assert.equal(pantallaTras("2+34⌫="), "5");
});

test("⌫ no borra un resultado", () => {
  assert.equal(pantallaTras("12+3=⌫"), "15");
  assert.equal(pantallaTras("12+3+⌫"), "15");
});

test("C borra todo y vuelve a 0", () => {
  assert.equal(pantallaTras("12+3C"), "0");
  assert.equal(pantallaTras("12+3C4="), "4");
  assert.equal(pantallaTras("12+3=C"), "0");
});

test("dividir por cero muestra Error", () => {
  assert.equal(pantallaTras("5÷0="), "Error");
  assert.equal(pantallaTras("5÷0+"), "Error");
  assert.equal(pantallaTras("0÷0="), "Error");
});

test("en Error sólo C hace algo: dígitos, punto, operadores, = y ⌫ no salen", () => {
  assert.equal(pantallaTras("5÷0=7"), "Error");
  assert.equal(pantallaTras("5÷0=."), "Error");
  assert.equal(pantallaTras("5÷0=+2="), "Error");
  assert.equal(pantallaTras("5÷0=⌫"), "Error");
  assert.equal(pantallaTras("5÷0=="), "Error");
});

test("C sale del Error y la Calculadora vuelve a operar", () => {
  assert.equal(pantallaTras("5÷0=C"), "0");
  assert.equal(pantallaTras("5÷0=C2+3="), "5");
});

test("un resultado demasiado grande (no finito) muestra Error, del que sólo sale C", () => {
  const desborde = "999999999999" + "×999999999999".repeat(26);
  assert.equal(pantallaTras(desborde + "="), "Error");
  assert.equal(pantallaTras(desborde + "=7+1=⌫"), "Error");
  assert.equal(pantallaTras(desborde + "=C2+3="), "5");
});

test("= justo después de un operador lo descarta y deja el número", () => {
  assert.equal(pantallaTras("2+="), "2");
  assert.equal(pantallaTras("2+=3="), "3");
});

test("la entrada se limita a 12 dígitos", () => {
  assert.equal(pantallaTras("1234567890123"), "123456789012");
  assert.equal(pantallaTras("123456789012345+1="), "123456789013");
  assert.equal(pantallaTras("0.12345678901234"), "0.123456789012");
  assert.equal(pantallaTras("12345678901.23"), "12345678901.2");
});

test("el 0 de \"0.…\" no cuenta para el límite de 12 dígitos, igual que en un resultado", () => {
  assert.equal(pantallaTras("0.1111111111111"), "0.111111111111");
  assert.equal(pantallaTras(".1111111111111"), "0.111111111111");
});

test("con 12 dígitos todavía se puede poner el punto, y ⌫ vuelve a dejar lugar", () => {
  assert.equal(pantallaTras("123456789012."), "123456789012.");
  assert.equal(pantallaTras("123456789012⌫3"), "123456789013");
});

test("el resultado se redondea a 12 cifras significativas", () => {
  assert.equal(pantallaTras("0.1+0.2="), "0.3");
  assert.equal(pantallaTras("1.1×1.1="), "1.21");
  assert.equal(pantallaTras("1÷3="), "0.333333333333");
  assert.equal(pantallaTras("2÷3="), "0.666666666667");
  assert.equal(pantallaTras("10÷3="), "3.33333333333");
});

test("se sigue operando sobre el resultado redondeado", () => {
  assert.equal(pantallaTras("0.1+0.2=−0.3="), "0");
  assert.equal(pantallaTras("1÷3=×3="), "0.999999999999");
});

test("un resultado de más de 12 dígitos se muestra en notación exponencial", () => {
  assert.equal(pantallaTras("999999999999+1="), "1e+12");
  assert.equal(pantallaTras("123456789012×1000="), "1.23456789012e+14");
  assert.equal(pantallaTras("0−999999999999×10="), "-9.99999999999e+12");
  assert.equal(pantallaTras("1÷100000000000÷100="), "1e-13");
  assert.equal(pantallaTras("1÷3÷1000="), "3.33333333333e-4");
});

test("un resultado que entra en 12 dígitos no usa notación exponencial", () => {
  assert.equal(pantallaTras("999999999999+0="), "999999999999");
  assert.equal(pantallaTras("0.000001×0.000001="), "0.000000000001");
  assert.equal(pantallaTras("0.000001÷1000="), "0.000000001");
});

test("se sigue operando sobre un resultado en notación exponencial", () => {
  assert.equal(pantallaTras("999999999999+1=÷1000="), "1000000000");
});
