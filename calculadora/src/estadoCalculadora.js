import { Calcularequacao, MAX_EXPRESSAO } from "./Calcularequacao.js";

export const HISTORICO_MAX = 50;
const teclasValidas = /^[0-9.,+\-*/^√()]$/u;

export function iniciarEstado(historico = []) {
  return { equacao: "", erro: null, historico, mostrarhistorico: false, resultado: false };
}

export function estadoCalculadora(estado, acao) {
  if (acao.tipo === "alternar") return { ...estado, mostrarhistorico: !estado.mostrarhistorico };
  if (acao.tipo === "fechar") return { ...estado, mostrarhistorico: false };
  if (acao.tipo === "restaurar") {
    return { ...estado, equacao: acao.conta, erro: null, resultado: false, mostrarhistorico: false };
  }
  if (acao.tipo !== "tecla") return estado;

  const { valor } = acao;
  if (valor === "C") return { ...estado, equacao: "", erro: null, resultado: false };
  if (valor === "BACK") {
    return { ...estado, equacao: estado.equacao.slice(0, -1), erro: null, resultado: false };
  }
  if (valor === "=") {
    if (!estado.equacao || estado.resultado) return estado;
    try {
      const res = Calcularequacao(estado.equacao);
      const historico = [...estado.historico, { conta: estado.equacao, res }].slice(-HISTORICO_MAX);
      return { ...estado, equacao: res, erro: null, historico, resultado: true };
    } catch (erro) {
      return { ...estado, erro: erro.message || "Equação inválida" };
    }
  }
  if (!teclasValidas.test(valor)) return estado;
  const novaConta = estado.resultado && /^[0-9.,(√]$/.test(valor);
  const equacao = (novaConta ? "" : estado.equacao) + (valor === "," ? "." : valor);
  if (equacao.length > MAX_EXPRESSAO) return { ...estado, erro: "Equação longa demais" };
  return { ...estado, equacao, erro: null, resultado: false };
}
