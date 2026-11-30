import { useCallback, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import Ionicons from "@expo/vector-icons/Ionicons";
import { CabecalhoCard, Card, EstadoVazio, MensagemErro, Tela, TituloTela } from "@/components/ui";
import EspecieForm from "@/components/EspecieForm";
import { useAuthContext } from "@/contexts/AuthContext";
import { useEspecieContext } from "@/contexts/EspecieContext";
import { NovoAnimal, SolicitacaoEspecie, StatusSolicitacao } from "@/types";
import { cadastrarAnimal } from "@/services/especieService";
import { atualizarStatusSolicitacao, listarSolicitacoes } from "@/services/solicitacaoService";
import { ehSessaoExpirada, ErroApi, MENSAGEM_SESSAO_EXPIRADA } from "@/services/api";
import { cores, raio } from "@/theme";
import { formatarData } from "@/utils/formatar";

// formulario aberto: vazio (nova especie) ou preenchido a partir de um pedido
type FormAberto = { chave: string; nomePopular: string; nomeCientifico: string; idSolicitacao: number | null };

export default function Admin() {
    const { token, usuario, sair } = useAuthContext();
    const { recarregar: recarregarCatalogo } = useEspecieContext();
    const [solicitacoes, setSolicitacoes] = useState<SolicitacaoEspecie[]>([]);
    const [carregando, setCarregando] = useState(false);
    const [erro, setErro] = useState("");
    const [form, setForm] = useState<FormAberto | null>(null);
    const [mensagem, setMensagem] = useState("");

    const recarregar = useCallback(async () => {
        if (token === null) return;
        setCarregando(true);
        setErro("");
        try {
            setSolicitacoes(await listarSolicitacoes(token));
        } catch (e) {
            if (ehSessaoExpirada(e)) {
                await sair(MENSAGEM_SESSAO_EXPIRADA);
                return;
            }
            if (e instanceof ErroApi && e.status === 404) {
                setErro("A lista de pedidos ainda não está disponível no servidor.");
            } else if (e instanceof Error) {
                setErro(e.message);
            }
        } finally {
            setCarregando(false);
        }
    }, [token, sair]);

    useFocusEffect(
        useCallback(() => {
            recarregar();
        }, [recarregar])
    );

    if (usuario?.role !== "ADMIN") {
        return (
            <Tela>
                <Card>
                    <EstadoVazio icone="lock-closed-outline" titulo="Acesso restrito" texto="Somente administradores podem acessar esta área." />
                </Card>
            </Tela>
        );
    }

    const pendentes = solicitacoes.filter((s) => s.status === "PENDENTE");

    async function mudarStatus(idSolicitacao: number, status: StatusSolicitacao) {
        if (token === null) return;
        setErro("");
        try {
            await atualizarStatusSolicitacao(token, idSolicitacao, status);
            await recarregar();
        } catch (e) {
            if (e instanceof Error) {
                setErro(e.message);
            }
        }
    }

    async function cadastrar(novo: NovoAnimal) {
        if (token === null || form === null) return;
        await cadastrarAnimal(token, novo); // erro sobe para o formulario
        recarregarCatalogo();
        if (form.idSolicitacao !== null) {
            await mudarStatus(form.idSolicitacao, "ATENDIDA");
        }
        setMensagem(`${novo.nomePopular} foi adicionada ao catálogo.`);
        setForm(null);
    }

    function abrirForm(pedido?: SolicitacaoEspecie) {
        setMensagem("");
        setForm({
            chave: pedido ? `pedido-${pedido.idSolicitacao}` : `nova-${Date.now()}`,
            nomePopular: pedido?.nomePopular ?? "",
            nomeCientifico: pedido?.nomeCientifico ?? "",
            idSolicitacao: pedido?.idSolicitacao ?? null,
        });
    }

    return (
        <Tela>
            <TituloTela titulo="Administração" subtitulo="Catálogo de espécies e pedidos dos usuários" />

            {mensagem !== "" && (
                <View style={styles.sucesso}>
                    <Ionicons name="checkmark-circle" size={20} color="#15803d" />
                    <Text style={styles.textoSucesso}>{mensagem}</Text>
                </View>
            )}

            <Card>
                <CabecalhoCard titulo="Cadastrar espécie" acao={form ? undefined : "Nova"} onAcao={() => abrirForm()} />
                {form ? (
                    <EspecieForm
                        key={form.chave}
                        nomePopularInicial={form.nomePopular}
                        nomeCientificoInicial={form.nomeCientifico}
                        onSalvar={cadastrar}
                        onCancelar={() => setForm(null)}
                    />
                ) : (
                    <Text style={styles.texto}>Só o administrador pode adicionar espécies ao catálogo.</Text>
                )}
            </Card>

            <Card>
                <CabecalhoCard titulo={`Pedidos pendentes (${pendentes.length})`} />
                {carregando && <ActivityIndicator color={cores.primaria} />}
                <MensagemErro texto={erro} />
                {!carregando && erro === "" && pendentes.length === 0 && (
                    <EstadoVazio icone="mail-open-outline" titulo="Nenhum pedido pendente" texto="Os pedidos feitos na aba Espécies aparecem aqui." />
                )}
                {pendentes.map((pedido) => (
                    <View key={pedido.idSolicitacao} style={styles.pedido}>
                        <View style={styles.linhaPedido}>
                            <View style={[styles.iconePedido, pedido.tipo === "PLANTA" && styles.iconePlanta]}>
                                <Ionicons
                                    name={pedido.tipo === "PLANTA" ? "leaf" : "fish"}
                                    size={18}
                                    color={pedido.tipo === "PLANTA" ? "#15803d" : cores.primaria}
                                />
                            </View>
                            <View style={styles.textosPedido}>
                                <Text style={styles.nome}>{pedido.nomePopular}</Text>
                                {pedido.nomeCientifico && <Text style={styles.cientifico}>{pedido.nomeCientifico}</Text>}
                                <Text style={styles.meta}>
                                    {pedido.nomeUsuario} · {formatarData(pedido.dataSolicitacao)}
                                </Text>
                            </View>
                        </View>
                        {pedido.observacao && <Text style={styles.observacao}>“{pedido.observacao}”</Text>}
                        <View style={styles.acoes}>
                            <Pressable style={[styles.botaoAcao, styles.botaoRecusar]} onPress={() => mudarStatus(pedido.idSolicitacao, "RECUSADA")}>
                                <Ionicons name="close" size={16} color={cores.perigo} />
                                <Text style={[styles.textoAcao, { color: cores.perigo }]}>Recusar</Text>
                            </Pressable>
                            {pedido.tipo === "ANIMAL" ? (
                                <Pressable style={[styles.botaoAcao, styles.botaoCadastrar]} onPress={() => abrirForm(pedido)}>
                                    <Ionicons name="add" size={16} color={cores.primariaEscura} />
                                    <Text style={[styles.textoAcao, { color: cores.primariaEscura }]}>Cadastrar</Text>
                                </Pressable>
                            ) : (
                                <Pressable style={[styles.botaoAcao, styles.botaoCadastrar]} onPress={() => mudarStatus(pedido.idSolicitacao, "ATENDIDA")}>
                                    <Ionicons name="checkmark" size={16} color={cores.primariaEscura} />
                                    <Text style={[styles.textoAcao, { color: cores.primariaEscura }]}>Marcar atendido</Text>
                                </Pressable>
                            )}
                        </View>
                    </View>
                ))}
            </Card>
        </Tela>
    );
}

const styles = StyleSheet.create({
    sucesso: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: "#dcfce7",
        borderRadius: raio.pequeno,
        padding: 12,
    },
    textoSucesso: {
        flex: 1,
        color: "#15803d",
        fontWeight: "600",
    },
    texto: {
        color: cores.textoSecundario,
    },
    pedido: {
        borderWidth: 1,
        borderColor: cores.bordaClara,
        borderRadius: raio.pequeno,
        padding: 12,
        gap: 8,
    },
    linhaPedido: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
    },
    iconePedido: {
        width: 36,
        height: 36,
        borderRadius: raio.pequeno,
        backgroundColor: cores.primariaClara,
        alignItems: "center",
        justifyContent: "center",
    },
    iconePlanta: {
        backgroundColor: "#dcfce7",
    },
    textosPedido: {
        flex: 1,
    },
    nome: {
        fontSize: 15,
        fontWeight: "bold",
        color: cores.texto,
    },
    cientifico: {
        fontStyle: "italic",
        color: cores.textoSecundario,
        fontSize: 13,
    },
    meta: {
        color: cores.textoFraco,
        fontSize: 12,
    },
    observacao: {
        color: "#374151",
        fontSize: 13,
    },
    acoes: {
        flexDirection: "row",
        gap: 8,
    },
    botaoAcao: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 4,
        paddingVertical: 8,
        borderRadius: 10,
    },
    botaoRecusar: {
        backgroundColor: cores.perigoClaro,
    },
    botaoCadastrar: {
        backgroundColor: cores.primariaClara,
    },
    textoAcao: {
        fontWeight: "bold",
        fontSize: 13,
    },
});
