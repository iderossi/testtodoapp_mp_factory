import { test } from "node:test";
import assert from "node:assert/strict";
import { aplicar } from "../src/lista.js";

const lista = () => [
  { id: "a", texto: "comprar pan", completada: false },
  { id: "b", texto: "pasear al perro", completada: true },
];
const editar = (id, texto) => ({ tipo: "editar", id, texto });
const borrar = (id) => ({ tipo: "borrar", id });

test("aplicar \"editar\" cambia el texto recortado de la Tarea indicada y conserva el resto", () => {
  const original = lista();
  const nueva = aplicar(original, editar("b", "  pasear al gato  "));
  assert.deepEqual(nueva, [
    { id: "a", texto: "comprar pan", completada: false },
    { id: "b", texto: "pasear al gato", completada: true },
  ]);
  assert.deepEqual(original, lista());
});

test("aplicar \"editar\" con texto vacío o solo espacios borra la Tarea", () => {
  const esperado = [{ id: "b", texto: "pasear al perro", completada: true }];
  assert.deepEqual(aplicar(lista(), editar("a", "")), esperado);
  assert.deepEqual(aplicar(lista(), editar("a", "  \t ")), esperado);
});

test("aplicar \"borrar\" quita la Tarea indicada sin modificar la Lista original", () => {
  const original = lista();
  assert.deepEqual(aplicar(original, borrar("a")), [
    { id: "b", texto: "pasear al perro", completada: true },
  ]);
  assert.deepEqual(original, lista());
});

test("aplicar \"borrar\" con un id inexistente devuelve la misma Lista", () => {
  const original = lista();
  assert.equal(aplicar(original, borrar("zzz")), original);
});

test("aplicar \"editar\" con un id inexistente devuelve la misma Lista", () => {
  const original = lista();
  assert.equal(aplicar(original, editar("zzz", "otra cosa")), original);
  assert.equal(aplicar(original, editar("zzz", "   ")), original);
});

test("aplicar \"editar\" con el mismo texto (recortado) devuelve la misma Lista", () => {
  const original = lista();
  assert.equal(aplicar(original, editar("a", "comprar pan")), original);
  assert.equal(aplicar(original, editar("a", "  comprar pan ")), original);
});
