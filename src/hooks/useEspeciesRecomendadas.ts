import { useCallback, useState } from "react";
import { useFocusEffect } from "expo-router";
import { Animal, RegistroParametro } from "@/types";
import { useAuthContext } from "@/contexts/AuthContext";
import { useAquarioContext } from "@/contexts/AquarioContext";
import { listarEspeciesRecomendadas } from "@/services/especieService";
import { listarRegistros } from "@/services/registroService";
import { ehSessaoExpirada, MENSAGEM_SESSAO_EXPIRADA } from "@/services/api";

export function useEspeciesRecomendadas() {
    const { token, sair } = useAuthContext();
    const { idSelecionado } = useAquarioContext();
    const [doBackend, setDoBackend] = useState<Animal[]>([]);
    const [ultimoRegistro, setUltimoRegistro] = useState<RegistroParametro | null>(null);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");

    const recarregar = useCallback(async () => {
        if (token === null || idSelecionado === null) {
            setDoBackend([]);
            setUltimoRegistro(null);
            return;
        }
        setCarregando(true);
        setErro("");
        try {
            const [especies, registros] = await Promise.all([
                listarEspeciesRecomendadas(token, idSelecionado),
                listarRegistros(token, idSelecionado),
            ]);
            setDoBackend(especies);
            const ordenados = [...registros].sort((a, b) => b.dataHora.localeCompare(a.dataHora));
            setUltimoRegistro(ordenados[0] ?? null);
        } catch (error) {
            if (ehSessaoExpirada(error)) {
                await sair(MENSAGEM_SESSAO_EXPIRADA);
                return;
            }
            if (error instanceof Error) {
                setErro(error.message);
            }
        } finally {
            setCarregando(false);
        }
    }, [token, idSelecionado, sair]);

    useFocusEffect(
        useCallback(() => {
            recarregar();
        }, [recarregar])
    );

    // o backend filtra pelos peixes do aquario; aqui tambem pela agua medida no ultimo registro
    const recomendadas = ultimoRegistro === null
        ? doBackend
        : doBackend.filter((animal) =>
            ultimoRegistro.ph >= animal.phMin && ultimoRegistro.ph <= animal.phMax &&
            ultimoRegistro.temperatura >= animal.tempMin && ultimoRegistro.temperatura <= animal.tempMax
        );

    return { recomendadas, ultimoRegistro, carregando, erro, recarregar };
}
