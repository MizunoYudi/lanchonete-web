import { useEffect, useState } from "react";
import { NOTAS, type Denominacao } from "../types";
import "./AdminSlotNotas.css";

interface EstoqueItem {
    nota: number;
    quantidade: number;
}

interface EstoqueResponse {
    totalNotas: number;
    totalValor: number;
    itens: EstoqueItem[];
}

export function AdminSlotNotas() {
    const [estoque, setEstoque] = useState<EstoqueItem[]>([]);
    const [notaSelecionada, setNotaSelecionada] = useState<Denominacao>(2);
    const [quantidadeAdicionar, setQuantidadeAdicionar] = useState<number>(1);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    async function carregarEstoque() {
        try {
            const response = await fetch("http://localhost:3001/api/slot/estoque");
            if (!response.ok) throw new Error("Erro ao carregar estoque");
            const dados: EstoqueResponse = await response.json();
            setEstoque(dados.itens);
            setErro("");
        } catch (err) {
            setErro("Falha ao carregar estoque");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarEstoque();
    }, []);

    async function handleAdicionarNotas() {
        if (quantidadeAdicionar <= 0) {
            setErro("Quantidade deve ser maior que 0");
            return;
        }

        try {
            const response = await fetch("http://localhost:3001/api/slot/estoque/adicionar", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    nota: notaSelecionada,
                    quantidade: quantidadeAdicionar,
                }),
            });

            const dados = await response.json();

            if (!response.ok) {
                setErro(dados.mensagem || "Erro ao adicionar notas");
                return;
            }

            setSucesso(dados.mensagem);
            setQuantidadeAdicionar(1);
            setErro("");
            await carregarEstoque();

            setTimeout(() => setSucesso(""), 3000);
        } catch (err) {
            setErro("Erro na requisição");
        }
    }

    const totalNotas = estoque.reduce((soma, item) => soma + item.quantidade, 0);
    const totalValor = estoque.reduce((soma, item) => soma + item.nota * item.quantidade, 0);

    return (
        <div className="admin-slot-container">
            <h2>Slot de Notas</h2>

            <div className="admin-resumo">
                <div className="resumo-item">
                    <span>Total de Notas</span>
                    <strong>{totalNotas}</strong>
                </div>
                <div className="resumo-item">
                    <span>Valor Total</span>
                    <strong>R$ {totalValor.toFixed(2)}</strong>
                </div>
            </div>

            {erro && <div className="admin-erro">{erro}</div>}
            {sucesso && <div className="admin-sucesso">{sucesso}</div>}

            <div className="admin-tabela">
                <h3>Estoque Atual</h3>
                {carregando ? (
                    <p>Carregando...</p>
                ) : estoque.length === 0 ? (
                    <p className="admin-vazio">Nenhuma nota em estoque</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Denominação</th>
                                <th>Quantidade</th>
                                <th>Valor Total</th>
                            </tr>
                        </thead>
                        <tbody>
                            {estoque.map((item) => (
                                <tr key={item.nota}>
                                    <td>R$ {item.nota}</td>
                                    <td>{item.quantidade}</td>
                                    <td>R$ {(item.nota * item.quantidade).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="admin-adicionar">
                <h3>Adicionar Notas</h3>
                <div className="admin-form-group">
                    <label>Denominação</label>
                    <select
                        value={notaSelecionada}
                        onChange={(e) => setNotaSelecionada(Number(e.target.value) as Denominacao)}
                    >
                        {NOTAS.map((n) => (
                            <option key={n} value={n}>
                                R$ {n}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="admin-form-group">
                    <label>Quantidade</label>
                    <input
                        type="number"
                        min="1"
                        value={quantidadeAdicionar}
                        onChange={(e) => setQuantidadeAdicionar(Number(e.target.value))}
                    />
                </div>

                <button onClick={handleAdicionarNotas} className="admin-button">
                    Adicionar {quantidadeAdicionar}x R$ {notaSelecionada}
                </button>
            </div>
        </div>
    );
}