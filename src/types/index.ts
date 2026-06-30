export interface Cliente {
    id: number;
    nome: string;
    email?: string;
    saldo?: number;
    ultimaSaborGuardado?: string | null;
}

export interface TrocoPorDenominacao {
    "2"?: number;
    "5"?: number;
    "10"?: number;
    "20"?: number;
    "50"?: number;
    "100"?: number;
    "200"?: number;
}

export interface ResultadoCompra {
    sucesso: boolean;
    mensagem: string;
    sabor?: string;
    precoPago?: number;
    precoFinal?: number;
    trocoDado?: number;
    trocoEntregue?: TrocoPorDenominacao;
    reembolso?: number;
    reembolsoEntregue?: TrocoPorDenominacao;
    saldoAtual?: number;
    estado?: string;
}

export interface PrecoItem {
    sabor: string;
    precoBase: number;
    precoFinal: number;
    emPromocao: boolean;
    desconto: number;
}

export interface SaborParaTroca {
    sabor: string;
    preco: number;
    diferenca: number;
}

export interface SaboresParaTrocaResponse {
    saborAtual?: string;
    precoAtual?: number;
    sabores: SaborParaTroca[];
}

export interface Movimentacao {
    id: number;
    clienteId: number;
    dataHora: string;
    valorNota: number;
    tipoSabor: string;
    tipoOperacao: "COMPRA" | "TROCA_SABOR" | "CREDITO" | "ESTORNO";
    trocoDado: number;
    reembolso: number;
    estado?: string | null;
    estornada: boolean;
    referenciaId?: number | null;
}

export interface SaldoResponse {
    clienteId: number;
    saldo: number;
}

export const NOTAS = [2, 5, 10, 20, 50, 100, 200] as const;
export type Denominacao = typeof NOTAS[number];

export const SABOR_LABELS: Record<string, string> = {
    frango: "Frango",
    catupiry: "Catupiry",
    carne: "Carne",
    queijo: "Queijo",
};

export function formatarTroco(troco?: TrocoPorDenominacao): string {
    if (!troco) return "Sem troco";
    const partes = Object.entries(troco)
        .filter(([, qtd]) => qtd && qtd > 0)
        .sort(([a], [b]) => Number(b) - Number(a))
        .map(([nota, qtd]) => `${qtd}x R$ ${nota}`);
    return partes.length > 0 ? partes.join(", ") : "Sem troco";
}