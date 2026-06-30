import axios from "axios";
import type {
    Cliente,
    ResultadoCompra,
    Movimentacao,
    Denominacao,
    SaldoResponse,
    PrecoItem,
    SaboresParaTrocaResponse,
} from "../types";

const API_BASE_URL = "http://localhost:3001/api";

export const api = axios.create({ baseURL: API_BASE_URL });

export async function login(email: string, senha: string): Promise<Cliente> {
    const { data } = await api.post("/cliente/login", { email, senha });
    return data;
}

export async function registrar(nome: string, email: string, senha: string): Promise<Cliente> {
    const { data } = await api.post("/cliente/registrar", { nome, email, senha });
    return data;
}

export async function getSabores(): Promise<string[]> {
    const { data } = await api.get("/coxinha/sabores");
    return data;
}

export async function getPrecos(): Promise<PrecoItem[]> {
    const { data } = await api.get("/coxinha/precos");
    return data;
}

export async function getSaboresParaTroca(clienteId: number): Promise<SaboresParaTrocaResponse> {
    const { data } = await api.get(`/coxinha/sabores-para-troca/${clienteId}`);
    return data;
}

export async function comprarCoxinha(
    clienteId: number,
    sabor: string,
    valorNota: Denominacao
): Promise<ResultadoCompra> {
    const { data } = await api.post("/coxinha/comprar", { clienteId, sabor, valorNota });
    return data;
}

export async function trocarSabor(clienteId: number, saborNovo: string): Promise<ResultadoCompra> {
    const { data } = await api.post("/coxinha/trocar", { clienteId, saborNovo });
    return data;
}

export async function estornarCompra(clienteId: number, movimentacaoId: number): Promise<ResultadoCompra> {
    const { data } = await api.post("/coxinha/estornar", { clienteId, movimentacaoId });
    return data;
}

export async function getExtrato(clienteId: number): Promise<Movimentacao[]> {
    const { data } = await api.get(`/cliente/${clienteId}/extrato`);
    return data;
}

export async function inserirCredito(clienteId: number, valorNota: Denominacao): Promise<ResultadoCompra> {
    const { data } = await api.post("/cliente/credito", { clienteId, valorNota });
    return data;
}

export async function consultarSaldo(clienteId: number): Promise<SaldoResponse> {
    const { data } = await api.get(`/cliente/${clienteId}/saldo`);
    return data;
}

export function extrairMensagemErro(erro: unknown): string {
    if (axios.isAxiosError(erro)) {
        return erro.response?.data?.mensagem ?? erro.response?.data?.erro ?? "Não foi possível conectar à API";
    }
    return "Erro inesperado";
}