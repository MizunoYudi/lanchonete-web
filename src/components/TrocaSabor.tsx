import { useEffect, useState } from "react";
import { trocarSabor, getSaboresParaTroca, extrairMensagemErro } from "../api/api";
import {
    SABOR_LABELS,
    formatarTroco,
    type ResultadoCompra,
    type SaborParaTroca,
} from "../types";
import "./TrocaSabor.css";

interface TrocaSaborProps {
    clienteId: number;
    onSaldoAtualizado?: (saldo: number) => void;
}

export function TrocaSabor({ clienteId, onSaldoAtualizado }: TrocaSaborProps) {
    const [sabores, setSabores] = useState<SaborParaTroca[]>([]);
    const [saborAtual, setSaborAtual] = useState<string>();
    const [saborNovo, setSaborNovo] = useState("");
    const [resultado, setResultado] = useState<ResultadoCompra | null>(null);
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function carregar() {
        try {
            const dados = await getSaboresParaTroca(clienteId);
            setSaborAtual(dados.saborAtual);
            setSabores(dados.sabores);
            setErro("");
        } catch (err) {
            setErro(extrairMensagemErro(err));
        }
    }

    useEffect(() => {
        carregar();
    }, [clienteId]);

    const saborSelecionado = sabores.find((s) => s.sabor === saborNovo);

    async function handleTrocar() {
        if (!saborNovo) return;
        setErro("");
        setResultado(null);
        setCarregando(true);

        try {
            const data = await trocarSabor(clienteId, saborNovo);
            if (!data.sucesso) {
                setErro(data.mensagem);
            } else {
                setResultado(data);
                if (data.saldoAtual !== undefined) onSaldoAtualizado?.(data.saldoAtual);
                await carregar();
            }
        } catch (err) {
            setErro(extrairMensagemErro(err));
        } finally {
            setCarregando(false);
        }
    }

    if (!saborAtual) {
        return (
            <div className="troca-container">
                <h2>Trocar Sabor</h2>
                <p className="troca-vazio">Você precisa comprar uma coxinha primeiro</p>
            </div>
        );
    }

    return (
        <div className="troca-container">
            <h2>Trocar Sabor</h2>

            <div className="troca-atual">
                <span>Sabor Atual</span>
                <strong>{SABOR_LABELS[saborAtual] ?? saborAtual}</strong>
            </div>

            <div className="troca-form-group">
                <label>Novo Sabor</label>
                <select value={saborNovo} onChange={(e) => setSaborNovo(e.target.value)}>
                    <option value="">Selecione um sabor</option>
                    {sabores.map((s) => (
                        <option key={s.sabor} value={s.sabor}>
                            {SABOR_LABELS[s.sabor] ?? s.sabor} — R$ {s.preco.toFixed(2)}
                            {s.diferenca > 0
                                ? ` (+R$ ${s.diferenca.toFixed(2)})`
                                : s.diferenca < 0
                                  ? ` (-R$ ${Math.abs(s.diferenca).toFixed(2)})`
                                  : ""}
                        </option>
                    ))}
                </select>
            </div>

            {saborSelecionado && (
                <div className="troca-detalhes">
                    <div className="troca-info">
                        <span>Preço do novo sabor</span>
                        <strong>R$ {saborSelecionado.preco.toFixed(2)}</strong>
                    </div>
                    <div className="troca-info">
                        <span>
                            {saborSelecionado.diferenca > 0 ? "Você vai pagar" : "Você vai receber"}
                        </span>
                        <strong>
                            R$ {Math.abs(saborSelecionado.diferenca).toFixed(2)}
                        </strong>
                    </div>
                </div>
            )}

            {erro && <div className="troca-erro">{erro}</div>}

            <button
                onClick={handleTrocar}
                disabled={!saborNovo || carregando}
                className="troca-button"
            >
                {carregando ? "Trocando..." : "Confirmar Troca"}
            </button>

            {resultado && resultado.sucesso && (
                <div className="troca-resultado">
                    <h3>✓ Troca Realizada!</h3>
                    <div className="resultado-item">
                        <span>Novo Sabor</span>
                        <strong>{SABOR_LABELS[resultado.sabor!] ?? resultado.sabor}</strong>
                    </div>
                    {resultado.reembolso != null && resultado.reembolso > 0 ? (
                        <>
                            <div className="resultado-item">
                                <span>Você recebeu de volta</span>
                                <strong>R$ {resultado.reembolso.toFixed(2)}</strong>
                            </div>
                            {resultado.reembolsoEntregue && (
                                <div className="resultado-item">
                                    <span>Notas do reembolso</span>
                                    <strong>{formatarTroco(resultado.reembolsoEntregue)}</strong>
                                </div>
                            )}
                        </>
                    ) : (
                        <div className="resultado-item">
                            <span>Ajuste de saldo</span>
                            <strong>Diferença debitada / sem reembolso</strong>
                        </div>
                    )}
                    <div className="resultado-item destaque">
                        <span>Novo Saldo</span>
                        <strong>R$ {resultado.saldoAtual?.toFixed(2)}</strong>
                    </div>
                </div>
            )}
        </div>
    );
}