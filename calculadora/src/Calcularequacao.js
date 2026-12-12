export const MAX_EXPRESSAO = 1024;

const invalida = () => new Error("Equação inválida");
const foraDoLimite = () => new Error("Resultado fora do limite");

export function Calcularequacao(expressao) {
  if (typeof expressao !== "string" || expressao.trim() === "") throw invalida();
  if (expressao.length > MAX_EXPRESSAO) throw new Error("Equação longa demais");

  const texto = expressao.replaceAll(",", ".").replaceAll("×", "*")
    .replaceAll("÷", "/").replaceAll("−", "-");
  const tokens = texto.match(/\d+\.?\d*(?:[eE][+-]?\d+)?|\.\d+(?:[eE][+-]?\d+)?|[^\s]/g);
  let posicao = 0;

  function consumir(token) {
    if (tokens[posicao] !== token) return false;
    posicao += 1;
    return true;
  }

  function finito(valor) {
    if (!Number.isFinite(valor)) throw foraDoLimite();
    return valor;
  }

  function primario() {
    if (consumir("(")) {
      const valor = soma();
      if (!consumir(")")) throw invalida();
      return valor;
    }
    const token = tokens[posicao];
    if (!token || !/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(token)) throw invalida();
    posicao += 1;
    return finito(Number(token));
  }

  function potencia() {
    const base = primario();
    // A potência é associativa à direita.
    return consumir("^") ? finito(base ** unario()) : base;
  }

  function unario() {
    if (consumir("+")) return unario();
    if (consumir("-")) return -unario();
    if (consumir("√")) {
      const valor = unario();
      if (valor < 0) throw new Error("Raiz de número negativo");
      return Math.sqrt(valor);
    }
    return potencia();
  }

  function produto() {
    let valor = unario();
    while (tokens[posicao] === "*" || tokens[posicao] === "/") {
      const operador = tokens[posicao++];
      const direita = unario();
      if (operador === "/" && direita === 0) throw new Error("Divisão por zero");
      valor = finito(operador === "*" ? valor * direita : valor / direita);
    }
    return valor;
  }

  function soma() {
    let valor = produto();
    while (tokens[posicao] === "+" || tokens[posicao] === "-") {
      const operador = tokens[posicao++];
      const direita = produto();
      valor = finito(operador === "+" ? valor + direita : valor - direita);
    }
    return valor;
  }

  const resultado = soma();
  if (posicao !== tokens.length) throw invalida();
  // Remove resíduos binários como 0.30000000000000004 do visor.
  return String(Number.isInteger(resultado) ? resultado : Number(resultado.toPrecision(15)));
}
