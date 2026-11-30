import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useRouter } from "expo-router";
import { useAuthContext } from "@/contexts/AuthContext";
import { useAquarioContext } from "@/contexts/AquarioContext";
import { Card, Tela, TituloTela } from "@/components/ui";
import ModalEditarConta from "@/components/ModalEditarConta";
import { cores, gradientes, raio } from "@/theme";
import { formatarData, iniciais } from "@/utils/formatar";

function Linha({ icone, rotulo, valor }: { icone: keyof typeof Ionicons.glyphMap; rotulo: string; valor: string }) {
    return (
        <View style={styles.linha}>
            <View style={styles.iconeLinha}>
                <Ionicons name={icone} size={18} color={cores.primaria} />
            </View>
            <View style={styles.textosLinha}>
                <Text style={styles.rotulo}>{rotulo}</Text>
                <Text style={styles.valor}>{valor}</Text>
            </View>
        </View>
    );
}

export default function Perfil() {
    const router = useRouter();
    const { usuario, sair } = useAuthContext();
    const [editando, setEditando] = useState(false);
    const { aquarios } = useAquarioContext();

    return (
        <Tela>
            <TituloTela titulo="Perfil" />

            <Card style={styles.cartaoUsuario}>
                <LinearGradient colors={gradientes.marca} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.avatar}>
                    <Text style={styles.textoAvatar}>{usuario ? iniciais(usuario.nome) : "?"}</Text>
                </LinearGradient>
                <Text style={styles.nome}>{usuario?.nome ?? "Carregando..."}</Text>
                {usuario && <Text style={styles.email}>{usuario.email}</Text>}
                {usuario?.role === "ADMIN" && <Text style={styles.selo}>Administrador</Text>}
                {usuario && (
                    <Pressable style={styles.botaoEditar} onPress={() => setEditando(true)}>
                        <Ionicons name="create-outline" size={16} color={cores.primaria} />
                        <Text style={styles.textoEditar}>Editar conta</Text>
                    </Pressable>
                )}
            </Card>

            {usuario && (
                <Card>
                    <Linha icone="calendar-outline" rotulo="Membro desde" valor={formatarData(usuario.dataCadastro)} />
                    <Linha icone="fish-outline" rotulo="Aquários cadastrados" valor={String(aquarios.length)} />
                </Card>
            )}

            {usuario?.role === "ADMIN" && (
                <Pressable style={styles.botaoAdmin} onPress={() => router.push("/admin")}>
                    <Ionicons name="shield-checkmark-outline" size={20} color="#6d28d9" />
                    <Text style={styles.textoAdmin}>Administração</Text>
                    <Ionicons name="chevron-forward" size={18} color="#6d28d9" />
                </Pressable>
            )}

            <Pressable style={styles.botaoSair} onPress={() => sair()}>
                <Ionicons name="log-out-outline" size={20} color={cores.perigo} />
                <Text style={styles.textoSair}>Sair da conta</Text>
            </Pressable>

            {editando && <ModalEditarConta onFechar={() => setEditando(false)} />}
        </Tela>
    );
}

const styles = StyleSheet.create({
    cartaoUsuario: {
        alignItems: "center",
        gap: 4,
        paddingVertical: 24,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: raio.pilula,
        alignItems: "center",
        justifyContent: "center",
        marginBottom: 8,
    },
    textoAvatar: {
        color: cores.branco,
        fontSize: 28,
        fontWeight: "800",
    },
    nome: {
        fontSize: 20,
        fontWeight: "800",
        color: cores.texto,
    },
    email: {
        color: cores.textoSecundario,
    },
    selo: {
        marginTop: 6,
        backgroundColor: "#ede9fe",
        color: "#6d28d9",
        fontWeight: "bold",
        fontSize: 12,
        paddingHorizontal: 10,
        paddingVertical: 3,
        borderRadius: raio.pilula,
        overflow: "hidden",
    },
    linha: {
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
    },
    iconeLinha: {
        width: 38,
        height: 38,
        borderRadius: raio.pequeno,
        backgroundColor: cores.primariaClara,
        alignItems: "center",
        justifyContent: "center",
    },
    textosLinha: {
        flex: 1,
    },
    rotulo: {
        fontSize: 13,
        color: cores.textoSecundario,
    },
    valor: {
        fontSize: 15,
        fontWeight: "600",
        color: cores.texto,
    },
    botaoEditar: {
        flexDirection: "row",
        alignItems: "center",
        gap: 6,
        marginTop: 12,
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: raio.pilula,
        borderWidth: 1,
        borderColor: cores.primaria,
    },
    textoEditar: {
        color: cores.primaria,
        fontWeight: "bold",
    },
    botaoAdmin: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: "#f5f3ff",
        borderWidth: 1,
        borderColor: "#ddd6fe",
        borderRadius: raio.pequeno,
        paddingVertical: 14,
        paddingHorizontal: 16,
    },
    textoAdmin: {
        flex: 1,
        color: "#6d28d9",
        fontWeight: "bold",
        fontSize: 15,
    },
    botaoSair: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        backgroundColor: cores.branco,
        borderWidth: 1,
        borderColor: "#fecaca",
        borderRadius: raio.pequeno,
        paddingVertical: 14,
    },
    textoSair: {
        color: cores.perigo,
        fontWeight: "bold",
        fontSize: 15,
    },
});
