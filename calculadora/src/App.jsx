import { useEffect, useReducer } from "react";
import "./App.css";
import Display from "./Display.jsx";
import Historico from "./Historico.jsx";
import Teclado from "./Teclado.jsx";
import { MAX_EXPRESSAO } from "./Calcularequacao.js";
import { estadoCalculadora, HISTORICO_MAX, iniciarEstado } from "./estadoCalculadora.js";

const CHAVE_HISTORICO = "calculadora-v2-historico";
const DURACAO_MINIMA_TECLA = 120;

function estadoInicial() {
  try {
    const salvo = JSON.parse(window.localStorage.getItem(CHAVE_HISTORICO) ?? "[]");
    const historico = Array.isArray(salvo)
      ? salvo.filter((item) => (
        typeof item?.conta === "string" && item.conta.length <= MAX_EXPRESSAO &&
        typeof item.res === "string" && item.res.length <= MAX_EXPRESSAO
      )).slice(-HISTORICO_MAX)
      : [];
    return iniciarEstado(historico);
  } catch {
    return iniciarEstado();
  }
}

function App() {
  const [{ equacao, erro, historico, mostrarhistorico }, dispatch] =
    useReducer(estadoCalculadora, undefined, estadoInicial);
  const aoClicar = (valor) => dispatch({ tipo: "tecla", valor });
  const alternar = () => dispatch({ tipo: "alternar" });

  useEffect(() => {
    try {
      window.localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(historico));
    } catch {
      // O histórico funciona durante a sessão mesmo sem armazenamento.
    }
  }, [historico]);

  useEffect(() => {
    const botoesPressionados = new Map();
    const codigos = new Map();
    const limparTeclas = () => {
      for (const [botao, estado] of botoesPressionados) {
        window.clearTimeout(estado.timer);
        botao.classList.remove("tecla-ativa");
      }
      botoesPressionados.clear();
      codigos.clear();
    };
    const ativarBotao = (event, botao) => {
      if (!botao) return;
      const codigo = event.code || event.key;
      if (codigos.has(codigo)) return;
      codigos.set(codigo, botao);
      const anterior = botoesPressionados.get(botao);
      window.clearTimeout(anterior?.timer);
      botoesPressionados.set(botao, { inicio: performance.now() });
      botao.classList.add("tecla-ativa");
    };
    const soltarBotao = (event) => {
      const codigo = event.code || event.key;
      const botao = codigos.get(codigo);
      if (!botao) return;
      codigos.delete(codigo);
      if ([...codigos.values()].includes(botao)) return;
      const estado = botoesPressionados.get(botao);
      const restante = DURACAO_MINIMA_TECLA - (performance.now() - estado.inicio);
      estado.timer = window.setTimeout(() => {
        botao.classList.remove("tecla-ativa");
        botoesPressionados.delete(botao);
      }, Math.max(0, restante));
    };
    const teclado = (event) => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      const alvo = event.target instanceof Element ? event.target : null;
      if (alvo?.closest("input, textarea, select, [contenteditable]")) return;
      const focado = alvo?.closest("button:focus-visible");
      if ((event.key === "Enter" || event.key === " ") && focado) {
        if (focado.matches("#calculadora button[data-tecla]")) ativarBotao(event, focado);
        return; // Deixa o navegador acionar o botão focado uma única vez.
      }

      if (event.key === "Escape" && mostrarhistorico) {
        event.preventDefault();
        dispatch({ tipo: "fechar" });
        document.getElementById("btn")?.focus();
        return;
      }

      const mapa = { Enter: "=", Backspace: "BACK", Delete: "C", Escape: "C", ",": ".", c: "C", C: "C" };
      const valor = mapa[event.key] ?? event.key;
      if (Object.hasOwn(mapa, event.key) || /^[0-9.+\-*/^√()=]$/.test(valor)) {
        event.preventDefault();
        // Digitar uma expressão volta a usar Enter para calcular.
        if (event.key !== "Enter") alvo?.closest("button, a")?.blur();
        ativarBotao(event, document.querySelector(`#calculadora button[data-tecla="${CSS.escape(valor)}"]`));
        dispatch({ tipo: "tecla", valor });
      }
    };
    window.addEventListener("keydown", teclado);
    window.addEventListener("keyup", soltarBotao);
    window.addEventListener("blur", limparTeclas);
    return () => {
      window.removeEventListener("keydown", teclado);
      window.removeEventListener("keyup", soltarBotao);
      window.removeEventListener("blur", limparTeclas);
      limparTeclas();
    };
  }, [mostrarhistorico]);

  return (
    <div id="calculadora" className={mostrarhistorico ? "history-open" : undefined}>
      <Display
        valor={erro ?? equacao}
        historicoAberto={mostrarhistorico}
        mostrarhistorico={alternar}
        aoClicar={aoClicar}
      />
      <Historico
        registros={historico}
        aoCarregar={(conta) => {
          dispatch({ tipo: "restaurar", conta });
          document.getElementById("valor-display")?.focus();
        }}
        mostrarhistorico={mostrarhistorico}
      />
      <Teclado aoClicar={aoClicar} />
    </div>
  );
}

export default App;
