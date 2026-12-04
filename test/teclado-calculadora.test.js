import { test } from "node:test";
import assert from "node:assert/strict";
import { teclaDesdeEvento } from "../src/teclado-calculadora.js";

const EN_CALCULADORA = { vista: "calculadora", foco: null };

// Tecla de calculadora para una tecla física sin modificadores, con la
// Vista Calculadora activa y el foco fuera de los botones.
function tecla(key) {
  return teclaDesdeEvento({ key }, EN_CALCULADORA);
}

test("los dígitos y el punto ingresan números", () => {
  assert.equal(tecla("0"), "0");
  assert.equal(tecla("7"), "7");
  assert.equal(tecla("."), ".");
});

test("+ - * / son los operadores de la Calculadora", () => {
  assert.equal(tecla("+"), "+");
  assert.equal(tecla("-"), "−");
  assert.equal(tecla("*"), "×");
  assert.equal(tecla("/"), "÷");
});

test("Enter y = dan el resultado, Escape es C y Backspace es ⌫", () => {
  assert.equal(tecla("Enter"), "=");
  assert.equal(tecla("="), "=");
  assert.equal(tecla("Escape"), "C");
  assert.equal(tecla("Backspace"), "⌫");
});

test("las demás teclas no son de la Calculadora", () => {
  for (const key of ["a", "x", " ", "Tab", "Shift", "ArrowUp", "F5", "Delete", "constructor"]) {
    assert.equal(tecla(key), null, key);
  }
});

test("con Ctrl, Meta o Alt la tecla queda para los atajos del navegador", () => {
  for (const modificador of ["ctrlKey", "metaKey", "altKey"]) {
    for (const key of ["1", "+", "-", "Enter", "Backspace"]) {
      assert.equal(
        teclaDesdeEvento({ key, [modificador]: true }, EN_CALCULADORA),
        null,
        `${modificador} + ${key}`,
      );
    }
  }
});

test("Shift no impide la tecla (+ y * se escriben con Shift en muchos teclados)", () => {
  assert.equal(teclaDesdeEvento({ key: "+", shiftKey: true }, EN_CALCULADORA), "+");
  assert.equal(teclaDesdeEvento({ key: "*", shiftKey: true }, EN_CALCULADORA), "×");
});

test("con otra Vista activa las teclas no son de la Calculadora", () => {
  for (const vista of ["tareas", "acerca-de"]) {
    for (const key of ["1", ".", "+", "-", "Enter", "=", "Escape", "Backspace"]) {
      assert.equal(teclaDesdeEvento({ key }, { vista, foco: null }), null, `${vista}: ${key}`);
    }
  }
});

test("Enter sobre un botón o enlace con foco queda para el clic nativo: un solo efecto", () => {
  const sobreBoton = { vista: "calculadora", foco: "activable" };
  assert.equal(teclaDesdeEvento({ key: "Enter" }, sobreBoton), null);
  // Las demás teclas no tienen acción nativa sobre un botón: siguen andando.
  assert.equal(teclaDesdeEvento({ key: "=" }, sobreBoton), "=");
  assert.equal(teclaDesdeEvento({ key: "7" }, sobreBoton), "7");
  assert.equal(teclaDesdeEvento({ key: "Escape" }, sobreBoton), "C");
  assert.equal(teclaDesdeEvento({ key: "Backspace" }, sobreBoton), "⌫");
});
