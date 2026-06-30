import { useState } from "react";
import { inserirCredito, extrairMensagemErro } from "../api/api";
import { NOTAS, type Denominacao, type ResultadoCompra } from "../types";
import "./InserirCredito.css";

interface InserirCreditoProps {
    clienteId: number;
    saldoAtual: number;
    onCreditoInserido?: (novoSaldo: number) => void;
}

export function InserirCredito({
    clienteId,
    saldoAtual,
    onCreditoInserido,
}: InserirCreditoProps) {
    const [valorNota, setValorNota] = useState<Denominacao>(10);
    const [resultado, setResultado] = useState<ResultadoCompra | null>(null);
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleInserirCredito() {
        setErro("");
        setResultado(null);
        setCarregando(true);

        try {
            const data = await inserirCredito(clienteId, valorNota);
            if (!data.sucesso) {
                setErro(data.mensagem);
            } else {
                setResultado(data);
                if (data.saldoAtual !== undefined) {
                    onCreditoInserido?.(data.saldoAtual);
                }
            }
        } catch (err) {
            setErro(extrairMensagemErro(err));
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="credito-container">
            <h2>Inserir Crédito</h2>

            <div className="credito-saldo">
                <span>Saldo Atual</span>
                <strong>R$ {saldoAtual.toFixed(2)}</strong>
            </div>

            <div className="credito-form-group">
                <label>Selecione a Nota</label>
                <select
                    value={valorNota}
                    onChange={(e) => setValorNota(Number(e.target.value) as Denominacao)}
                >
                    {NOTAS.map((n) => (
                        <option key={n} value={n}>
                            R$ {n}
                        </option>
                    ))}
                </select>
            </div>

            {erro && <div className="credito-erro">{erro}</div>}

            <button
                onClick={handleInserirCredito}
                disabled={carregando}
                className="credito-button"
            >
                {carregando ? "Inserindo..." : `Inserir R$ ${valorNota}`}
            </button>

            {resultado && resultado.sucesso && (
                <div className="credito-resultado">
                    <h3>✓ Crédito Inserido!</h3>
                    <div className="resultado-item">
                        <span>Nota Inserida</span>
                        <strong>R$ {valorNota}</strong>
                    </div>
                    <div className="resultado-item destaque">
                        <span>Novo Saldo</span>
                        <strong>R$ {resultado.saldoAtual?.toFixed(2)}</strong>
                    </div>
                </div>
            )}
        </div>
    );
}