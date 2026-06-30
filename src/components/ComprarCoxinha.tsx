import { useEffect, useState } from "react";
import { comprarCoxinha, getPrecos, extrairMensagemErro } from "../api/api";
import {
    NOTAS,
    SABOR_LABELS,
    formatarTroco,
    type Denominacao,
    type ResultadoCompra,
    type PrecoItem,
} from "../types";
import "./ComprarCoxinha.css";

interface ComprarCoxinhaProps {
    clienteId: number;
    onSaldoAtualizado?: (saldo: number) => void;
}

export function ComprarCoxinha({ clienteId, onSaldoAtualizado }: ComprarCoxinhaProps) {
    const [precos, setPrecos] = useState<PrecoItem[]>([]);
    const [sabor, setSabor] = useState("");
    const [valorNota, setValorNota] = useState<Denominacao>(10);
    const [resultado, setResultado] = useState<ResultadoCompra | null>(null);
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    useEffect(() => {
        getPrecos()
            .then(setPrecos)
            .catch((err) => setErro(extrairMensagemErro(err)));
    }, []);

    const precoSelecionado = precos.find((p) => p.sabor === sabor);

    async function handleComprar() {
        if (!sabor) return;
        setErro("");
        setResultado(null);
        setCarregando(true);
        try {
            const data = await comprarCoxinha(clienteId, sabor, valorNota);
            if (!data.sucesso) {
                setErro(data.mensagem);
            } else {
                setResultado(data);
                if (data.saldoAtual !== undefined) onSaldoAtualizado?.(data.saldoAtual);
            }
        } catch (err) {
            setErro(extrairMensagemErro(err));
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="comprar-container">
            <h2>Comprar Coxinha</h2>

            <div className="comprar-form-group">
                <label>Sabor</label>
                <select value={sabor} onChange={(e) => setSabor(e.target.value)}>
                    <option value="">Selecione um sabor</option>
                    {precos.map((p) => (
                        <option key={p.sabor} value={p.sabor}>
                            {SABOR_LABELS[p.sabor] ?? p.sabor} — R$ {p.precoFinal.toFixed(2)}
                            {p.emPromocao ? " (promo)" : ""}
                        </option>
                    ))}
                </select>
            </div>

            {precoSelecionado && (
                <div className="comprar-preco">
                    <span>Preço</span>
                    <strong>
                        R$ {precoSelecionado.precoFinal.toFixed(2)}
                        {precoSelecionado.emPromocao && (
                            <em className="comprar-promo"> · promoção</em>
                        )}
                    </strong>
                </div>
            )}

            <div className="comprar-form-group">
                <label>Valor da Nota</label>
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

            {erro && <div className="comprar-erro">{erro}</div>}

            <button
                onClick={handleComprar}
                disabled={!sabor || carregando}
                className="comprar-button"
            >
                {carregando ? "Comprando..." : "Comprar"}
            </button>

            {resultado && resultado.sucesso && (
                <div className="comprar-resultado">
                    <h3>✓ Compra Realizada!</h3>
                    <div className="resultado-item">
                        <span>Sabor</span>
                        <strong>{SABOR_LABELS[resultado.sabor!] ?? resultado.sabor}</strong>
                    </div>
                    <div className="resultado-item">
                        <span>Preço</span>
                        <strong>R$ {resultado.precoPago?.toFixed(2)}</strong>
                    </div>
                    <div className="resultado-item">
                        <span>Nota inserida</span>
                        <strong>R$ {valorNota}</strong>
                    </div>
                    <div className="resultado-item">
                        <span>Troco</span>
                        <strong>R$ {(resultado.trocoDado ?? 0).toFixed(2)}</strong>
                    </div>
                    {resultado.trocoDado != null && resultado.trocoDado > 0 && (
                        <div className="resultado-item">
                            <span>Notas do troco</span>
                            <strong>{formatarTroco(resultado.trocoEntregue)}</strong>
                        </div>
                    )}
                    <div className="resultado-item destaque">
                        <span>Saldo</span>
                        <strong>R$ {resultado.saldoAtual?.toFixed(2)}</strong>
                    </div>
                </div>
            )}
        </div>
    );
}