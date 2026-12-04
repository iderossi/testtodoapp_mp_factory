import { test } from "node:test";
import assert from "node:assert/strict";
import { aplicar, serializar, deserializar } from "../src/lista.js";

const idFijo = (id) => () => id;
const agregar = (texto) => ({ tipo: "agregar", texto });

test("aplicar \"agregar\" crea una Tarea pendiente con el texto recortado", () => {
  const lista = aplicar([], agregar("  comprar pan  "), { crearId: idFijo("a") });
  assert.deepEqual(lista, [{ id: "a", texto: "comprar pan", completada: false }]);
});

test("aplicar \"agregar\" con texto vacío o solo espacios devuelve la misma Lista", () => {
  const lista = [{ id: "a", texto: "comprar pan", completada: false }];
  assert.equal(aplicar(lista, agregar(""), { crearId: idFijo("b") }), lista);
  assert.equal(aplicar(lista, agregar("   \t "), { crearId: idFijo("b") }), lista);
});

test("aplicar \"agregar\" mantiene el orden de creación y no modifica la Lista original", () => {
  const original = aplicar([], agregar("primera"), { crearId: idFijo("a") });
  const nueva = aplicar(original, agregar("segunda"), { crearId: idFijo("b") });
  assert.deepEqual(nueva.map((t) => t.texto), ["primera", "segunda"]);
  assert.deepEqual(original, [{ id: "a", texto: "primera", completada: false }]);
});

test("aplicar \"agregar\" genera ids distintos por defecto", () => {
  const lista = aplicar(aplicar([], agregar("una")), agregar("otra"));
  assert.equal(typeof lista[0].id, "string");
  assert.notEqual(lista[0].id, lista[1].id);
});

test("aplicar una acción desconocida devuelve la misma Lista sin lanzar", () => {
  const lista = [{ id: "a", texto: "comprar pan", completada: false }];
  assert.equal(aplicar(lista, { tipo: "volar", id: "a" }), lista);
  const vacia = [];
  assert.equal(aplicar(vacia, { tipo: "volar" }), vacia);
});

test("aplicar sin acción o con una acción sin tipo devuelve la misma Lista sin lanzar", () => {
  const lista = [{ id: "a", texto: "comprar pan", completada: false }];
  assert.equal(aplicar(lista, undefined), lista);
  assert.equal(aplicar(lista, null), lista);
  assert.equal(aplicar(lista, {}), lista);
});

test("serializar y deserializar devuelven la misma Lista", () => {
  const lista = [
    { id: "a", texto: "comprar pan", completada: false },
    { id: "b", texto: "pagar luz", completada: true },
  ];
  const texto = serializar(lista);
  assert.equal(typeof texto, "string");
  assert.deepEqual(deserializar(texto), lista);
});

test("deserializar devuelve una Lista vacía si el texto no es JSON válido o no hay nada guardado", () => {
  assert.deepEqual(deserializar("{esto no es json"), []);
  assert.deepEqual(deserializar(""), []);
  assert.deepEqual(deserializar(null), []);
  assert.deepEqual(deserializar(undefined), []);
});

test("deserializar devuelve una Lista vacía si el formato es inesperado", () => {
  assert.deepEqual(deserializar('{"id":"a"}'), []);
  assert.deepEqual(deserializar("42"), []);
  assert.deepEqual(deserializar('"hola"'), []);
  assert.deepEqual(deserializar("[1, 2]"), []);
  assert.deepEqual(deserializar('[{"id":"a","texto":"x"}]'), []);
  assert.deepEqual(deserializar('[{"id":1,"texto":"x","completada":false}]'), []);
  assert.deepEqual(deserializar('[{"id":"a","texto":7,"completada":false}]'), []);
  assert.deepEqual(deserializar('[{"id":"a","texto":"x","completada":"no"}]'), []);
  assert.deepEqual(deserializar('[null]'), []);
});

test("deserializar devuelve una Lista vacía si dos Tareas comparten id", () => {
  const repetido =
    '[{"id":"a","texto":"comprar pan","completada":false},' +
    '{"id":"a","texto":"pagar luz","completada":true}]';
  assert.deepEqual(deserializar(repetido), []);
});
