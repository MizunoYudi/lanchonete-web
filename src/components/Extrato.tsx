import { useEffect, useState } from "react";
import { getExtrato, estornarCompra, extrairMensagemErro } from "../api/api";
import { SABOR_LABELS, type Movimentacao, type ResultadoCompra } from "../types";
import "./Extrato.css";

interface ExtratoProps {
    clienteId: number;
    onSaldoAtualizado?: (saldo: number) => void;
}

const ROTULO_OPERACAO: Record<string, string> = {
    COMPRA: "Compra",
    TROCA_SABOR: "Troca",
    CREDITO: "Crédito",
    ESTORNO: "Estorno",
};

export function Extrato({ clienteId, onSaldoAtualizado }: ExtratoProps) {
    const [movimentacoes, setMovimentacoes] = useState<Movimentacao[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [estornando, setEstornando] = useState<number | null>(null);

    async function carregar() {
        try {
            const dados = await getExtrato(clienteId);
            setMovimentacoes(dados);
            setErro("");
        } catch (err) {
            setErro(extrairMensagemErro(err));
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregar();
    }, [clienteId]);

    async function handleEstornar(movimentacaoId: number) {
        if (!confirm("Tem certeza que deseja estornar esta compra?")) return;

        setEstornando(movimentacaoId);
        try {
            const resultado = await estornarCompra(clienteId, movimentacaoId);
            if (!resultado.sucesso) {
                setErro(resultado.mensagem);
            } else {
                if (resultado.saldoAtual !== undefined) {
                    onSaldoAtualizado?.(resultado.saldoAtual);
                }
                await carregar();
            }
        } catch (err) {
            setErro(extrairMensagemErro(err));
        } finally {
            setEstornando(null);
        }
    }

    const totalConsumido = movimentacoes
        .filter((m) => m.tipoOperacao === "COMPRA" && !m.estornada)
        .reduce((sum, m) => sum + (m.valorNota - m.trocoDado), 0);

    return (
        <div className="extrato-container">
            <h2>Extrato</h2>

            <div className="extrato-resumo">
                <div className="resumo-item">
                    <span>Total Consumido</span>
                    <strong>R$ {totalConsumido.toFixed(2)}</strong>
                </div>
            </div>

            {erro && <div className="extrato-erro">{erro}</div>}

            {carregando ? (
                <p>Carregando...</p>
            ) : movimentacoes.length === 0 ? (
                <p className="extrato-vazio">Nenhuma movimentação</p>
            ) : (
                <table className="extrato-tabela">
                    <thead>
                        <tr>
                            <th>Data</th>
                            <th>Operação</th>
                            <th>Sabor</th>
                            <th>Valor</th>
                            <th>Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        {movimentacoes.map((mov) => (
                            <tr
                                key={mov.id}
                                className={mov.estornada ? "estornada" : ""}
                            >
                                <td>{new Date(mov.dataHora).toLocaleDateString("pt-BR")}</td>
                                <td>
                                    {ROTULO_OPERACAO[mov.tipoOperacao]}
                                    {mov.estornada && (
                                        <span className="badge-estornada">estornada</span>
                                    )}
                                </td>
                                <td>{SABOR_LABELS[mov.tipoSabor] ?? mov.tipoSabor}</td>
                                <td>
                                    R${" "}
                                    {(mov.valorNota - mov.trocoDado).toFixed(2)}
                                </td>
                                <td>
                                    {mov.tipoOperacao === "COMPRA" &&
                                    !mov.estornada ? (
                                        <button
                                            onClick={() => handleEstornar(mov.id)}
                                            disabled={estornando === mov.id}
                                            className="extrato-btn-estornar"
                                        >
                                            {estornando === mov.id
                                                ? "Estornando..."
                                                : "Estornar"}
                                        </button>
                                    ) : (
                                        <span>-</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}