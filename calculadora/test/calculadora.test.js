import assert from "node:assert/strict";
import test from "node:test";
import { Calcularequacao as calcular, MAX_EXPRESSAO } from "../src/Calcularequacao.js";
import { estadoCalculadora as acao, HISTORICO_MAX, iniciarEstado } from "../src/estadoCalculadora.js";

for (const [expressao, resultado] of [
  ["8/2*2", "8"], ["8/2/2", "2"], ["10-2+3", "11"], ["10-2-3", "5"],
  ["2+3*4", "14"], ["2*(3+(4-1))*2", "24"],
  ["2^3^2", "512"], ["-2^2", "-4"], ["(-2)^2", "4"], ["2^-3", "0.125"],
  ["2*-3", "-6"], ["2--3", "5"], ["√(3^2+4^2)", "5"],
  ["0,1+0,2", "0.3"], [".5 + 2.5", "3"], ["1e+21*2", "2e+21"],
  ["8 ÷ 2 × 2", "8"], ["0", "0"],
]) {
  test(expressao + " = " + resultado, () => assert.equal(calcular(expressao), resultado));
}

for (const [expressao, erro] of [
  ["", /inválida/], ["1+(2", /inválida/], ["1+2)", /inválida/],
  ["2(3)", /inválida/], ["3..2", /inválida/], ["3+*", /inválida/],
  ["1 2", /inválida/], ["2foo", /inválida/], ["1/0", /Divisão por zero/],
  ["√(-1)", /Raiz de número negativo/], ["10^400", /fora do limite/],
  ["(".repeat(MAX_EXPRESSAO + 1), /longa demais/],
]) {
  test("rejeita " + expressao.slice(0, 24), () => assert.throws(() => calcular(expressao), erro));
}

const digitar = (estado, texto) => [...texto].reduce(
  (acc, valor) => acao(acc, { tipo: "tecla", valor }), estado
);

test("histórico recarrega a expressão e fecha o painel", () => {
  const s = digitar(iniciarEstado(), "8/2*2=");
  assert.deepEqual(s.historico, [{ conta: "8/2*2", res: "8" }]);
  const aberto = acao(s, { tipo: "alternar" });
  const selecionado = acao(aberto, { tipo: "restaurar", conta: aberto.historico[0].conta });
  assert.equal(selecionado.mostrarhistorico, false);
  assert.equal(selecionado.equacao, "8/2*2");
});

test("erro preserva a expressão para corrigir e não entra no histórico", () => {
  const s = digitar(iniciarEstado(), "2/0=");
  assert.equal(s.equacao, "2/0");
  assert.equal(s.erro, "Divisão por zero");
  assert.deepEqual(s.historico, []);
  const corrigido = digitar(acao(s, { tipo: "tecla", valor: "BACK" }), "2=");
  assert.equal(corrigido.equacao, "1");
  assert.equal(corrigido.erro, null);
});

test("após resultado, operador continua a conta e número inicia outra", () => {
  const s = digitar(iniciarEstado(), "2+3=");
  assert.equal(digitar(s, "*2=").equacao, "10");
  assert.equal(digitar(s, "7").equacao, "7");
  assert.equal(digitar(s, "=").historico.length, 1);
});

test("limita o histórico sem perder a conta mais recente", () => {
  let s = iniciarEstado();
  for (let i = 0; i <= HISTORICO_MAX; i++) s = digitar(s, i + "+1=");
  assert.equal(s.historico.length, HISTORICO_MAX);
  assert.equal(s.historico.at(-1).res, String(HISTORICO_MAX + 1));
});
