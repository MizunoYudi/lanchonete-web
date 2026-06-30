import { useEffect, useState } from "react";
import "./AdminPromocoes.css";

interface Promocao {
    id: number;
    sabor: string;
    desconto: number;
    ativo: boolean;
}

const SABORES = ["frango", "catupiry", "carne", "queijo"];

export function AdminPromocoes() {
    const [promocoes, setPromocoes] = useState<Promocao[]>([]);
    const [saborSelecionado, setSaborSelecionado] = useState<string>("frango");
    const [desconto, setDesconto] = useState<number>(10);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [editando, setEditando] = useState<string | null>(null);
    const [novoDesconto, setNovoDesconto] = useState<number>(10);

    async function carregarPromocoes() {
        try {
            const response = await fetch("http://localhost:3001/api/promocao/listar");
            if (!response.ok) throw new Error("Erro ao carregar promoções");
            const dados = await response.json();
            setPromocoes(dados);
            setErro("");
        } catch (err) {
            setErro("Falha ao carregar promoções");
        } finally {
            setCarregando(false);
        }
    }

    useEffect(() => {
        carregarPromocoes();
    }, []);

    async function handleCriarPromocao() {
        if (desconto <= 0 || desconto > 100) {
            setErro("Desconto deve estar entre 0 e 100%");
            return;
        }

        if (promocoes.some((p) => p.sabor.toLowerCase() === saborSelecionado.toLowerCase())) {
            setErro("Este sabor já possui uma promoção");
            return;
        }

        try {
            const response = await fetch("http://localhost:3001/api/promocao/criar", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    sabor: saborSelecionado,
                    desconto: desconto / 100,
                }),
            });

            const dados = await response.json();

            if (!dados.sucesso) {
                setErro(dados.mensagem || "Erro ao criar promoção");
                return;
            }

            setSucesso(`Promoção de ${saborSelecionado} criada com ${desconto.toFixed(0)}% de desconto`);
            setDesconto(10);
            setErro("");
            await carregarPromocoes();

            setTimeout(() => setSucesso(""), 3000);
        } catch (err) {
            setErro("Erro na requisição");
        }
    }

    async function handleAtualizarDesconto(sabor: string) {
        if (novoDesconto <= 0 || novoDesconto > 100) {
            setErro("Desconto deve estar entre 0 e 100%");
            return;
        }

        try {
            const response = await fetch(`http://localhost:3001/api/promocao/${sabor}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ desconto: novoDesconto / 100 }),
            });

            const dados = await response.json();

            if (!dados.sucesso) {
                setErro(dados.mensagem || "Erro ao atualizar promoção");
                return;
            }

            setSucesso(`Desconto de ${sabor} atualizado para ${novoDesconto.toFixed(0)}%`);
            setEditando(null);
            setErro("");
            await carregarPromocoes();

            setTimeout(() => setSucesso(""), 3000);
        } catch (err) {
            setErro("Erro na requisição");
        }
    }

    async function handleRemoverPromocao(sabor: string) {
        if (!confirm(`Tem certeza que deseja remover a promoção de ${sabor}?`)) {
            return;
        }

        try {
            const response = await fetch(`http://localhost:3001/api/promocao/${sabor}`, {
                method: "DELETE",
            });

            const dados = await response.json();

            if (!dados.sucesso) {
                setErro(dados.mensagem || "Erro ao remover promoção");
                return;
            }

            setSucesso(`Promoção de ${sabor} removida`);
            setErro("");
            await carregarPromocoes();

            setTimeout(() => setSucesso(""), 3000);
        } catch (err) {
            setErro("Erro na requisição");
        }
    }

    return (
        <div className="admin-promocoes-container">
            <h2>Gerenciar Promoções</h2>

            {erro && <div className="admin-erro">{erro}</div>}
            {sucesso && <div className="admin-sucesso">{sucesso}</div>}

            <div className="admin-tabela">
                <h3>Promoções Ativas</h3>
                {carregando ? (
                    <p>Carregando...</p>
                ) : promocoes.length === 0 ? (
                    <p className="admin-vazio">Nenhuma promoção ativa</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Sabor</th>
                                <th>Desconto</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {promocoes.map((promo) => (
                                <tr key={promo.sabor}>
                                    <td>
                                        <strong>{promo.sabor.charAt(0).toUpperCase() + promo.sabor.slice(1)}</strong>
                                    </td>
                                    <td>
                                        {editando === promo.sabor ? (
                                            <div className="edit-desconto">
                                                <input
                                                    type="number"
                                                    min="0"
                                                    max="100"
                                                    value={novoDesconto}
                                                    onChange={(e) => setNovoDesconto(Number(e.target.value))}
                                                />
                                                <span>%</span>
                                            </div>
                                        ) : (
                                            `${(promo.desconto * 100).toFixed(0)}%`
                                        )}
                                    </td>
                                    <td>
                                        {editando === promo.sabor ? (
                                            <div className="acoes-edit">
                                                <button
                                                    onClick={() => handleAtualizarDesconto(promo.sabor)}
                                                    className="btn-salvar"
                                                >
                                                    ✓ Salvar
                                                </button>
                                                <button
                                                    onClick={() => setEditando(null)}
                                                    className="btn-cancelar"
                                                >
                                                    ✕ Cancelar
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="acoes">
                                                <button
                                                    onClick={() => {
                                                        setEditando(promo.sabor);
                                                        setNovoDesconto(promo.desconto * 100);
                                                    }}
                                                    className="btn-editar"
                                                >
                                                    Editar
                                                </button>
                                                <button
                                                    onClick={() => handleRemoverPromocao(promo.sabor)}
                                                    className="btn-remover"
                                                >
                                                    Remover
                                                </button>
                                            </div>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            <div className="admin-criar">
                <h3>Criar Nova Promoção</h3>
                <div className="admin-form-group">
                    <label>Sabor</label>
                    <select value={saborSelecionado} onChange={(e) => setSaborSelecionado(e.target.value)}>
                        {SABORES.map((sabor) => (
                            <option key={sabor} value={sabor}>
                                {sabor.charAt(0).toUpperCase() + sabor.slice(1)}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="admin-form-group">
                    <label>Desconto (%)</label>
                    <div className="desconto-input">
                        <input
                            type="number"
                            min="0"
                            max="100"
                            value={desconto}
                            onChange={(e) => setDesconto(Number(e.target.value))}
                        />
                        <span>%</span>
                    </div>
                </div>

                <button onClick={handleCriarPromocao} className="admin-button">
                    Criar Promoção ({desconto.toFixed(0)}% de desconto)
                </button>
            </div>
        </div>
    );
}