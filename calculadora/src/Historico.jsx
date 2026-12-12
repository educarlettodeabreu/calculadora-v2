import "./Historico.css";

export default function Historico({ registros, aoCarregar, mostrarhistorico }) {
  return (
    <div id="historico" className={mostrarhistorico ? "historicoativo" : undefined}>
      {registros.length > 0 ? (
        <ul>
          {registros.map(({ conta, res }, index) => (
            <li key={index}>
              <button type="button" className="history-entry" onClick={() => aoCarregar(conta)}>
                {conta} = {res}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="msg">Não há nada no histórico ainda.</p>
      )}
    </div>
  );
}
