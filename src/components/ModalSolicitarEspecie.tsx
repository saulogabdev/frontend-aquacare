import { useState } from "react";
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { BotaoContorno, BotaoGradiente, MensagemErro } from "@/components/ui";
import { TipoSolicitacao } from "@/types";
import { useAuthContext } from "@/contexts/AuthContext";
import { criarSolicitacao } from "@/services/solicitacaoService";
import { ehSessaoExpirada, ErroApi, MENSAGEM_SESSAO_EXPIRADA } from "@/services/api";
import { cores, raio } from "@/theme";

type ModalSolicitarEspecieProps = {
    visivel: boolean;
    tipoInicial: TipoSolicitacao;
    nomeInicial: string;
    onFechar: () => void;
};

const opcoesTipo: { valor: TipoSolicitacao; rotulo: string; icone: "fish" | "leaf" }[] = [
    { valor: "ANIMAL", rotulo: "Peixe", icone: "fish" },
    { valor: "PLANTA", rotulo: "Planta", icone: "leaf" },
];

export default function ModalSolicitarEspecie({ visivel, tipoInicial, nomeInicial, onFechar }: ModalSolicitarEspecieProps) {
    const { token, sair } = useAuthContext();
    const [tipo, setTipo] = useState<TipoSolicitacao>(tipoInicial);
    const [nomePopular, setNomePopular] = useState(nomeInicial);
    const [nomeCientifico, setNomeCientifico] = useState("");
    const [observacao, setObservacao] = useState("");
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState("");
    const [enviado, setEnviado] = useState(false);

    async function enviar() {
        if (nomePopular.trim() === "") {
            setErro("Informe o nome da espécie.");
            return;
        }
        if (token === null) return;
        Keyboard.dismiss();
        setEnviando(true);
        setErro("");
        try {
            await criarSolicitacao(token, {
                tipo,
                nomePopular: nomePopular.trim(),
                nomeCientifico: nomeCientifico.trim() || null,
                observacao: observacao.trim() || null,
            });
            setEnviado(true);
        } catch (e) {
            if (ehSessaoExpirada(e)) {
                await sair(MENSAGEM_SESSAO_EXPIRADA);
                return;
            }
            // 404 = a rota ainda nao existe no backend
            if (e instanceof ErroApi && e.status === 404) {
                setErro("O envio de pedidos ainda não está disponível no servidor.");
            } else if (e instanceof Error) {
                setErro(e.message);
            }
        } finally {
            setEnviando(false);
        }
    }

    return (
        <Modal visible={visivel} transparent animationType="slide" onRequestClose={onFechar}>
            <KeyboardAvoidingView style={styles.fundo} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <Pressable style={styles.areaFora} onPress={onFechar} />

                <View style={styles.painel}>
                    <View style={styles.alca} />
                    <View style={styles.cabecalho}>
                        <View style={styles.textosCabecalho}>
                            <Text style={styles.titulo}>Solicitar espécie</Text>
                            <Text style={styles.subtitulo}>O administrador analisa e adiciona ao catálogo.</Text>
                        </View>
                        <Pressable onPress={onFechar} style={styles.fechar} accessibilityLabel="Fechar">
                            <Ionicons name="close" size={22} color={cores.textoSecundario} />
                        </Pressable>
                    </View>

                    <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
                        {enviado ? (
                            <View style={styles.sucesso}>
                                <Ionicons name="checkmark-circle" size={48} color="#15803d" />
                                <Text style={styles.textoSucesso}>Pedido enviado!</Text>
                                <Text style={styles.textoSecundario}>
                                    Quando o administrador adicionar {nomePopular.trim()} ao catálogo, ela aparecerá na aba Espécies.
                                </Text>
                                <BotaoGradiente texto="Fechar" onPress={onFechar} />
                            </View>
                        ) : (
                            <>
                                <View style={styles.opcoes}>
                                    {opcoesTipo.map((opcao) => {
                                        const ativa = tipo === opcao.valor;
                                        return (
                                            <Pressable key={opcao.valor} style={[styles.opcao, ativa && styles.opcaoAtiva]} onPress={() => setTipo(opcao.valor)}>
                                                <Ionicons name={opcao.icone} size={16} color={ativa ? cores.primaria : cores.textoSecundario} />
                                                <Text style={[styles.textoOpcao, ativa && styles.textoOpcaoAtiva]}>{opcao.rotulo}</Text>
                                            </Pressable>
                                        );
                                    })}
                                </View>

                                <Text style={styles.rotulo}>Nome popular *</Text>
                                <TextInput placeholderTextColor={cores.textoFraco} style={styles.campo} placeholder="Ex.: Tetra-limão" value={nomePopular} onChangeText={setNomePopular} />

                                <Text style={styles.rotulo}>Nome científico</Text>
                                <TextInput placeholderTextColor={cores.textoFraco} style={styles.campo} placeholder="Ex.: Hyphessobrycon pulchripinnis" value={nomeCientifico} onChangeText={setNomeCientifico} autoCapitalize="sentences" />

                                <Text style={styles.rotulo}>Observação</Text>
                                <TextInput
                                    placeholderTextColor={cores.textoFraco}
                                    style={[styles.campo, styles.campoGrande]}
                                    placeholder="Algo que ajude a identificar a espécie"
                                    value={observacao}
                                    onChangeText={setObservacao}
                                    multiline
                                    maxLength={255}
                                />

                                <MensagemErro texto={erro} />

                                <View style={styles.botoes}>
                                    <View style={styles.botao}>
                                        <BotaoContorno texto="Cancelar" onPress={onFechar} />
                                    </View>
                                    <View style={styles.botao}>
                                        <BotaoGradiente texto={enviando ? "Enviando..." : "Enviar pedido"} onPress={enviar} carregando={enviando} icone="send" />
                                    </View>
                                </View>
                            </>
                        )}
                    </ScrollView>
                </View>
            </KeyboardAvoidingView>
        </Modal>
    );
}

const styles = StyleSheet.create({
    fundo: {
        flex: 1,
        justifyContent: "flex-end",
        backgroundColor: "rgba(15, 23, 42, 0.45)",
    },
    areaFora: {
        flex: 1,
    },
    painel: {
        backgroundColor: cores.branco,
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        maxHeight: "88%",
        paddingBottom: 24,
    },
    alca: {
        alignSelf: "center",
        width: 40,
        height: 5,
        borderRadius: 999,
        backgroundColor: cores.borda,
        marginTop: 8,
    },
    cabecalho: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 8,
    },
    textosCabecalho: {
        flex: 1,
    },
    titulo: {
        fontSize: 20,
        fontWeight: "800",
        color: cores.texto,
    },
    subtitulo: {
        fontSize: 13,
        color: cores.textoSecundario,
    },
    fechar: {
        width: 36,
        height: 36,
        borderRadius: 999,
        backgroundColor: cores.bordaClara,
        alignItems: "center",
        justifyContent: "center",
    },
    conteudo: {
        paddingHorizontal: 20,
        paddingTop: 8,
        gap: 8,
    },
    opcoes: {
        flexDirection: "row",
        gap: 8,
        marginBottom: 4,
    },
    opcao: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        padding: 10,
        borderRadius: raio.pequeno,
        borderWidth: 2,
        borderColor: cores.borda,
    },
    opcaoAtiva: {
        borderColor: "#06b6d4",
        backgroundColor: cores.primariaClara,
    },
    textoOpcao: {
        color: cores.textoSecundario,
        fontWeight: "600",
    },
    textoOpcaoAtiva: {
        color: cores.primaria,
    },
    rotulo: {
        fontSize: 12,
        fontWeight: "600",
        color: "#374151",
        marginTop: 4,
    },
    campo: {
        color: cores.texto,
        backgroundColor: "#f9fafb",
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: raio.pequeno,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 15,
    },
    campoGrande: {
        minHeight: 80,
        textAlignVertical: "top",
    },
    botoes: {
        flexDirection: "row",
        gap: 10,
        marginTop: 8,
    },
    botao: {
        flex: 1,
    },
    sucesso: {
        alignItems: "center",
        gap: 10,
        paddingVertical: 12,
    },
    textoSucesso: {
        fontSize: 18,
        fontWeight: "800",
        color: cores.texto,
    },
    textoSecundario: {
        color: cores.textoSecundario,
        textAlign: "center",
        marginBottom: 8,
    },
});
