import { createContext, ReactNode, useContext, useEffect, useState } from "react";
import { Animal } from "@/types";
import { listarAnimais } from "@/services/especieService";
import { ehSessaoExpirada, MENSAGEM_SESSAO_EXPIRADA } from "@/services/api";
import { useAuthContext } from "./AuthContext";

// catalogo e o mesmo para todos os aquarios, carregado uma vez
type EspecieContextType = {
    animais: Animal[];
    carregando: boolean;
    erro: string;
    recarregar: () => void;
};

const EspecieContext = createContext<EspecieContextType | null>(null);

export function EspecieProvider({ children }: { children: ReactNode }) {
    const { token, sair } = useAuthContext();
    const [animais, setAnimais] = useState<Animal[]>([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");
    // mudar a versao dispara o efeito de novo (ex.: o admin cadastrou uma especie)
    const [versao, setVersao] = useState(0);

    useEffect(() => {
        async function carregarAnimais() {
            if (token === null) {
                setAnimais([]);
                setErro("");
                return;
            }
            setCarregando(true);
            setErro("");
            try {
                setAnimais(await listarAnimais(token));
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
        }
        carregarAnimais();
    }, [token, sair, versao]);

    return (
        <EspecieContext.Provider value={{ animais, carregando, erro, recarregar: () => setVersao((v) => v + 1) }}>
            {children}
        </EspecieContext.Provider>
    );
}

export function useEspecieContext() {
    const contexto = useContext(EspecieContext);
    if (!contexto) {
        throw new Error("useEspecieContext deve ser usado dentro de um EspecieProvider");
    }
    return contexto;
}
