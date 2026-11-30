import { useState } from "react";
import { Keyboard, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { BotaoContorno, BotaoGradiente, MensagemErro } from "@/components/ui";
import { useAuthContext } from "@/contexts/AuthContext";
import { cores, raio } from "@/theme";

type ModalEditarContaProps = {
    onFechar: () => void;
};

// montado so quando aberto, entao os campos sempre comecam com os dados atuais
export default function ModalEditarConta({ onFechar }: ModalEditarContaProps) {
    const { usuario, editarConta } = useAuthContext();
    const [nome, setNome] = useState(usuario?.nome ?? "");
    const [email, setEmail] = useState(usuario?.email ?? "");
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");

    async function salvar() {
        if (nome.trim() === "" || email.trim() === "") {
            setErro("Preencha o nome e o e-mail.");
            return;
        }
        if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
            setErro("Informe um e-mail válido.");
            return;
        }
        Keyboard.dismiss();
        setSalvando(true);
        setErro("");
        try {
            await editarConta(nome.trim(), email.trim());
            onFechar();
        } catch (e) {
            if (e instanceof Error) {
                setErro(e.message);
            }
        } finally {
            setSalvando(false);
        }
    }

    return (
        <Modal visible transparent animationType="slide" onRequestClose={onFechar}>
            <KeyboardAvoidingView style={styles.fundo} behavior={Platform.OS === "ios" ? "padding" : undefined}>
                <Pressable style={styles.areaFora} onPress={onFechar} />

                <View style={styles.painel}>
                    <View style={styles.alca} />
                    <View style={styles.cabecalho}>
                        <Text style={styles.titulo}>Editar conta</Text>
                        <Pressable onPress={onFechar} style={styles.fechar} accessibilityLabel="Fechar">
                            <Ionicons name="close" size={22} color={cores.textoSecundario} />
                        </Pressable>
                    </View>

                    <ScrollView contentContainerStyle={styles.conteudo} keyboardShouldPersistTaps="handled">
                        <Text style={styles.rotulo}>Nome</Text>
                        <TextInput placeholderTextColor={cores.textoFraco} style={styles.campo} placeholder="Seu nome" value={nome} onChangeText={setNome} />

                        <Text style={styles.rotulo}>E-mail</Text>
                        <TextInput
                            placeholderTextColor={cores.textoFraco}
                            style={styles.campo}
                            placeholder="seu@email.com"
                            value={email}
                            onChangeText={setEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                        <Text style={styles.nota}>O e-mail também é usado para entrar no app e recuperar a senha.</Text>

                        <MensagemErro texto={erro} />

                        <View style={styles.botoes}>
                            <View style={styles.botao}>
                                <BotaoContorno texto="Cancelar" onPress={onFechar} />
                            </View>
                            <View style={styles.botao}>
                                <BotaoGradiente texto={salvando ? "Salvando..." : "Salvar"} onPress={salvar} carregando={salvando} icone="checkmark" />
                            </View>
                        </View>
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
        paddingHorizontal: 20,
        paddingTop: 12,
        paddingBottom: 8,
    },
    titulo: {
        fontSize: 20,
        fontWeight: "800",
        color: cores.texto,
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
    nota: {
        fontSize: 12,
        color: cores.textoFraco,
    },
    botoes: {
        flexDirection: "row",
        gap: 10,
        marginTop: 8,
    },
    botao: {
        flex: 1,
    },
});
