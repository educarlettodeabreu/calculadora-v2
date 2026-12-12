import { useEffect, useReducer } from "react";
import "./App.css";
import Display from "./Display.jsx";
import Historico from "./Historico.jsx";
import Teclado from "./Teclado.jsx";
import { MAX_EXPRESSAO } from "./Calcularequacao.js";
import { estadoCalculadora, HISTORICO_MAX, iniciarEstado } from "./estadoCalculadora.js";

const CHAVE_HISTORICO = "calculadora-v2-historico";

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
    const teclado = (event) => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      const alvo = event.target instanceof Element ? event.target : null;
      if (alvo?.closest("input, textarea, select, [contenteditable]")) return;
      if (event.key === "Enter" && alvo?.closest("button:focus-visible, a:focus-visible")) return;

      if (event.key === "Escape" && mostrarhistorico) {
        event.preventDefault();
        dispatch({ tipo: "fechar" });
        document.getElementById("btn")?.focus();
        return;
      }

      const mapa = { Enter: "=", Backspace: "BACK", Delete: "C", Escape: "C", ",": "." };
      const valor = mapa[event.key] ?? event.key;
      if (Object.hasOwn(mapa, event.key) || /^[0-9.+\-*/^√()=]$/.test(valor)) {
        event.preventDefault();
        // Digitar uma expressão volta a usar Enter para calcular.
        if (event.key !== "Enter") alvo?.closest("button, a")?.blur();
        dispatch({ tipo: "tecla", valor });
      }
    };
    window.addEventListener("keydown", teclado);
    return () => window.removeEventListener("keydown", teclado);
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
