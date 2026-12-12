import "./Display.css";

export default function Display({ valor, mostrarhistorico, historicoAberto, aoClicar }) {
  return (
    <div id="display">
      <p id="valor-display" tabIndex={-1} aria-live="polite" aria-atomic="true">{valor || "0"}</p>
      <button type="button" id="btn" className="funcao" aria-controls="historico"
        aria-expanded={historicoAberto} onClick={mostrarhistorico}>
        Histórico
      </button>
      <button type="button" id="BACK" className="funcao" aria-label="Apagar último caractere"
        onClick={() => aoClicar("BACK")}>BACK</button>
      <button type="button" id="C" className="funcao" aria-label="Limpar visor"
        onClick={() => aoClicar("C")}>C</button>
    </div>
  );
}
