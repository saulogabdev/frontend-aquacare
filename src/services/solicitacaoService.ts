import { API_URL, apiFetch, erroDaResposta } from "./api";
import { NovaSolicitacao, SolicitacaoEspecie, StatusSolicitacao } from "@/types";

function cabecalhos(token: string) {
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
    };
}

export async function criarSolicitacao(token: string, nova: NovaSolicitacao): Promise<void> {
    const response = await apiFetch(`${API_URL}/solicitacao/cadastrar`, {
        method: "POST",
        headers: cabecalhos(token),
        body: JSON.stringify(nova),
    });

    if (!response.ok) {
        throw await erroDaResposta(response, "Falha ao enviar o pedido");
    }
}

// so admin
export async function listarSolicitacoes(token: string): Promise<SolicitacaoEspecie[]> {
    const response = await apiFetch(`${API_URL}/solicitacao/listar`, {
        method: "GET",
        headers: cabecalhos(token),
    });

    if (!response.ok) {
        throw await erroDaResposta(response, "Falha ao listar os pedidos");
    }

    const solicitacoes: SolicitacaoEspecie[] = await response.json();
    return solicitacoes;
}

// so admin
export async function atualizarStatusSolicitacao(token: string, idSolicitacao: number, status: StatusSolicitacao): Promise<void> {
    const response = await apiFetch(`${API_URL}/solicitacao/${idSolicitacao}/status`, {
        method: "PUT",
        headers: cabecalhos(token),
        body: JSON.stringify({ status }),
    });

    if (!response.ok) {
        throw await erroDaResposta(response, "Falha ao atualizar o pedido");
    }
}
