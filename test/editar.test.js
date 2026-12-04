import { test } from "node:test";
import assert from "node:assert/strict";
import { editarTarea, borrarTarea } from "../src/lista.js";

const lista = () => [
  { id: "a", texto: "comprar pan", completada: false },
  { id: "b", texto: "pasear al perro", completada: true },
];

test("editarTarea cambia el texto recortado de la Tarea indicada y conserva el resto", () => {
  const original = lista();
  const nueva = editarTarea(original, "b", "  pasear al gato  ");
  assert.deepEqual(nueva, [
    { id: "a", texto: "comprar pan", completada: false },
    { id: "b", texto: "pasear al gato", completada: true },
  ]);
  assert.deepEqual(original, lista());
});

test("editarTarea con texto vacío o solo espacios borra la Tarea", () => {
  const esperado = [{ id: "b", texto: "pasear al perro", completada: true }];
  assert.deepEqual(editarTarea(lista(), "a", ""), esperado);
  assert.deepEqual(editarTarea(lista(), "a", "  \t "), esperado);
});

test("borrarTarea quita la Tarea indicada sin modificar la Lista original", () => {
  const original = lista();
  assert.deepEqual(borrarTarea(original, "a"), [
    { id: "b", texto: "pasear al perro", completada: true },
  ]);
  assert.deepEqual(original, lista());
});

test("borrarTarea con un id inexistente devuelve la misma Lista", () => {
  const original = lista();
  assert.equal(borrarTarea(original, "zzz"), original);
});

test("editarTarea con un id inexistente devuelve la misma Lista", () => {
  const original = lista();
  assert.equal(editarTarea(original, "zzz", "otra cosa"), original);
  assert.equal(editarTarea(original, "zzz", "   "), original);
});

test("editarTarea con el mismo texto (recortado) devuelve la misma Lista", () => {
  const original = lista();
  assert.equal(editarTarea(original, "a", "comprar pan"), original);
  assert.equal(editarTarea(original, "a", "  comprar pan "), original);
});
