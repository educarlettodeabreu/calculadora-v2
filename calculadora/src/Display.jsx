import "./Display.css";

export default function Display({ valor, mostrarhistorico, historicoAberto, aoClicar }) {
  return (
    <div id="display">
      <p id="valor-display" tabIndex={-1} aria-live="polite" aria-atomic="true">{valor || "0"}</p>
      <button type="button" id="btn" className="funcao" data-tecla="historico" aria-controls="historico"
        aria-expanded={historicoAberto} onClick={mostrarhistorico}>
        Histórico
      </button>
      <button type="button" id="BACK" className="funcao" data-tecla="BACK" aria-label="Apagar último caractere"
        onClick={() => aoClicar("BACK")}>BACK</button>
      <button type="button" id="C" className="funcao" data-tecla="C" aria-label="Limpar visor"
        onClick={() => aoClicar("C")}>C</button>
    </div>
  );
}
