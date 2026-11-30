import { API_URL, apiFetch, erroDaResposta } from "./api";
import { Alerta, Animal, AnimalAquario, DadosAnimalAquario, NovoAnimal } from "@/types";

function cabecalhos(token: string) {
    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`,
    };
}

export async function listarAnimais(token: string): Promise<Animal[]> {
    const response = await apiFetch(`${API_URL}/animal/listar-todos`, {
        method: "GET",
        headers: cabecalhos(token),
    });

    if (!response.ok) {
        throw await erroDaResposta(response, "Falha ao listar as espécies");
    }

    const animais: Animal[] = await response.json();
    return animais;
}

export async function listarAnimaisDoAquario(token: string, idAquario: number): Promise<AnimalAquario[]> {
    const response = await apiFetch(`${API_URL}/animal-aquario/aquario/${idAquario}`, {
        method: "GET",
        headers: cabecalhos(token),
    });

    if (!response.ok) {
        throw await erroDaResposta(response, "Falha ao listar os peixes do aquário");
    }

    const associacoes: AnimalAquario[] = await response.json();
    return associacoes;
}

// incompatibilidade vem como 400 com o motivo
export async function associarAnimal(token: string, dados: DadosAnimalAquario): Promise<Alerta[]> {
    const response = await apiFetch(`${API_URL}/animal-aquario/associar`, {
        method: "POST",
        headers: cabecalhos(token),
        body: JSON.stringify(dados),
    });

    if (!response.ok) {
        throw await erroDaResposta(response, "Falha ao adicionar a espécie");
    }

    const alertas: Alerta[] = await response.json();
    return alertas;
}

export async function atualizarQuantidade(token: string, idAssociacao: number, dados: DadosAnimalAquario): Promise<void> {
    const response = await apiFetch(`${API_URL}/animal-aquario/${idAssociacao}`, {
        method: "PUT",
        headers: cabecalhos(token),
        body: JSON.stringify(dados),
    });

    if (!response.ok) {
        throw await erroDaResposta(response, "Falha ao atualizar a quantidade");
    }
}

export async function removerAnimalDoAquario(token: string, idAssociacao: number): Promise<void> {
    const response = await apiFetch(`${API_URL}/animal-aquario/${idAssociacao}`, {
        method: "DELETE",
        headers: cabecalhos(token),
    });

    if (!response.ok) {
        throw await erroDaResposta(response, "Falha ao remover a espécie");
    }
}

// mesmo tipo de agua, compativeis com os peixes atuais e que ainda nao estao no aquario
export async function listarEspeciesRecomendadas(token: string, idAquario: number): Promise<Animal[]> {
    const response = await apiFetch(`${API_URL}/aquarios/${idAquario}/especies-recomendadas`, {
        method: "GET",
        headers: cabecalhos(token),
    });

    if (!response.ok) {
        throw await erroDaResposta(response, "Falha ao buscar as espécies recomendadas");
    }

    const recomendadas: Animal[] = await response.json();
    return recomendadas;
}

// so admin; o backend recusa nome cientifico repetido
export async function cadastrarAnimal(token: string, novo: NovoAnimal): Promise<void> {
    const response = await apiFetch(`${API_URL}/animal/cadastrar`, {
        method: "POST",
        headers: cabecalhos(token),
        body: JSON.stringify(novo),
    });

    if (!response.ok) {
        throw await erroDaResposta(response, "Falha ao cadastrar a espécie");
    }
}
