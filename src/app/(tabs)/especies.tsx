import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Card, EstadoVazio, MensagemErro, Tela, TituloTela } from "@/components/ui";
import { cores, raio } from "@/theme";
import EspecieCard from "@/components/EspecieCard";
import PlantaCard from "@/components/PlantaCard";
import ModalSolicitarEspecie from "@/components/ModalSolicitarEspecie";
import { useAquarioContext } from "@/contexts/AquarioContext";
import { useEspecieContext } from "@/contexts/EspecieContext";
import { usePeixesDoAquario } from "@/hooks/usePeixesDoAquario";
import { usePlantasDoAquario } from "@/hooks/usePlantasDoAquario";
import { useEspeciesRecomendadas } from "@/hooks/useEspeciesRecomendadas";
import { Alerta } from "@/types";
import { CICLAGEM_DIAS } from "@/utils/ciclagem";
import { formatarData } from "@/utils/formatar";

export default function Especies() {
    const { aquarios, idSelecionado } = useAquarioContext();
    const aquarioSelecionado = aquarios.find((a) => a.id === idSelecionado);
    const { animais, carregando, erro } = useEspecieContext();
    const { peixes, carregando: carregandoPeixes, erro: erroPeixes, adicionar, remover } = usePeixesDoAquario();
    const { catalogo, plantas, carregando: carregandoPlantas, erro: erroPlantas, adicionar: adicionarPlanta, remover: removerPlanta } = usePlantasDoAquario();
    const { recomendadas, ultimoRegistro, carregando: carregandoRecomendadas, erro: erroRecomendadas, recarregar: recarregarRecomendadas } = useEspeciesRecomendadas();
    const [aba, setAba] = useState<"peixes" | "plantas">("peixes");
    const [filtro, setFiltro] = useState<"recomendadas" | "todas">("recomendadas");
    const [busca, setBusca] = useState("");
    const [pedindo, setPedindo] = useState(false);
    const [erroRemover, setErroRemover] = useState("");

    const termo = busca.trim().toLowerCase();
    // sem aquario selecionado nao ha o que recomendar: mostra o catalogo todo
    const mostrandoRecomendadas = filtro === "recomendadas" && aquarioSelecionado !== undefined;
    const listaBase = mostrandoRecomendadas ? recomendadas : animais;
    const animaisFiltrados = listaBase.filter(
        (a) => a.nomePopular.toLowerCase().includes(termo) || a.nomeCientifico.toLowerCase().includes(termo)
    );
    const plantasFiltradas = catalogo.filter(
        (p) => p.nomePopular.toLowerCase().includes(termo) || p.nomeCientifico.toLowerCase().includes(termo)
    );

    async function removerDoAquario(idAssociacao: number) {
        setErroRemover("");
        try {
            await removerPlanta(idAssociacao);
        } catch (e) {
            if (e instanceof Error) {
                setErroRemover(e.message);
            }
        }
    }

    function trocarAba(nova: "peixes" | "plantas") {
        setAba(nova);
        setBusca("");
        setErroRemover("");
    }

    // a recomendacao depende dos peixes do aquario: muda a cada peixe adicionado ou removido
    async function adicionarPeixe(idAnimal: number, quantidade: number): Promise<Alerta[]> {
        const alertas = await adicionar(idAnimal, quantidade);
        await recarregarRecomendadas();
        return alertas;
    }

    async function removerPeixe(idAssociacao: number) {
        setErroRemover("");
        try {
            await remover(idAssociacao);
            await recarregarRecomendadas();
        } catch (e) {
            if (e instanceof Error) {
                setErroRemover(e.message);
            }
        }
    }

    return (
        <Tela>
            <TituloTela titulo="Espécies" subtitulo="Catálogo e espécies do seu aquário" />

            <View style={styles.seletor}>
                {(["peixes", "plantas"] as const).map((opcao) => {
                    const ativa = aba === opcao;
                    return (
                        <Pressable key={opcao} style={[styles.opcaoSeletor, ativa && styles.opcaoAtiva]} onPress={() => trocarAba(opcao)}>
                            <Ionicons
                                name={opcao === "peixes" ? "fish" : "leaf"}
                                size={16}
                                color={ativa ? cores.primaria : cores.textoSecundario}
                            />
                            <Text style={[styles.textoSeletor, ativa && styles.textoSeletorAtivo]}>
                                {opcao === "peixes" ? "Peixes" : "Plantas"}
                            </Text>
                        </Pressable>
                    );
                })}
            </View>

            {aba === "plantas" && (
                <>
                    <Card>
                        <Text style={styles.tituloSecao}>
                            {aquarioSelecionado ? `Plantas no ${aquarioSelecionado.nome}` : "Nenhum aquário selecionado"}
                        </Text>
                        {carregandoPlantas && plantas.length === 0 && <ActivityIndicator color={cores.primaria} />}
                        {aquarioSelecionado && !carregandoPlantas && plantas.length === 0 && (
                            <EstadoVazio icone="leaf-outline" titulo="Nenhuma planta ainda" texto="Adicione pelo catálogo abaixo. O diagnóstico confere luz, CO₂ e compatibilidade com os peixes." />
                        )}
                        {plantas.map((item) => (
                            <View key={item.id} style={styles.linhaPeixe}>
                                <Ionicons name="leaf" size={18} color="#15803d" />
                                <Text style={styles.nomePeixe}>
                                    {item.planta?.nomePopular ?? `Planta #${item.idPlanta}`}
                                </Text>
                                <Text style={styles.quantidade}>{item.quantidade} un.</Text>
                                <Pressable onPress={() => removerDoAquario(item.id)} style={styles.botaoRemover} accessibilityLabel="Remover">
                                    <Ionicons name="trash-outline" size={18} color={cores.perigo} />
                                </Pressable>
                            </View>
                        ))}
                        <MensagemErro texto={erroRemover} />
                    </Card>

                    <View style={styles.busca}>
                        <Ionicons name="search" size={18} color={cores.textoFraco} />
                        <TextInput placeholderTextColor={cores.textoFraco}
                        style={styles.campoBusca}
                        placeholder="Buscar planta..."
                        value={busca}
                        onChangeText={setBusca}
                        />
                    </View>

                    <MensagemErro texto={erroPlantas} />
                    {!carregandoPlantas && erroPlantas === "" && plantasFiltradas.length === 0 && (
                        <Text style={styles.textoAviso}>Nenhuma planta encontrada.</Text>
                    )}

                    {plantasFiltradas.map((planta) => (
                        <PlantaCard
                            key={planta.idPlanta}
                            planta={planta}
                            onAdicionar={aquarioSelecionado ? (quantidade) => adicionarPlanta(planta.idPlanta, quantidade) : undefined}
                        />
                    ))}
            <Pressable style={styles.linkPedido} onPress={() => setPedindo(true)}>
                <Ionicons name="add-circle-outline" size={18} color={cores.primaria} />
                <Text style={styles.textoLinkPedido}>Não encontrou? Solicite a espécie ao administrador</Text>
            </Pressable>
                </>
            )}

            {aba === "peixes" && (
            <>
            {/* aviso, nao bloqueio */}
            {aquarioSelecionado && aquarioSelecionado.emCiclagem && (
                <View style={styles.avisoCiclagem}>
                    <Ionicons name="warning" size={20} color="#b45309" />
                    <Text style={styles.textoAvisoCiclagem}>
                        Este aquário está em ciclagem (dia {aquarioSelecionado.diasMontagem} de {CICLAGEM_DIAS}).
                        Não é indicado adicionar animais agora.
                    </Text>
                </View>
            )}

            <Card>
                <Text style={styles.tituloSecao}>
                    {aquarioSelecionado ? `No aquário ${aquarioSelecionado.nome}` : "Nenhum aquário selecionado"}
                </Text>
                {carregandoPeixes && <ActivityIndicator color="#0891b2" />}
                <MensagemErro texto={erroPeixes} />
                {aquarioSelecionado && !carregandoPeixes && peixes.length === 0 && (
                    <EstadoVazio icone="fish-outline" titulo="Nenhuma espécie ainda" texto="Adicione pelo catálogo abaixo: sem espécies, o diagnóstico não consegue avaliar a água." />
                )}
                {peixes.map((peixe) => (
                    <View key={peixe.id} style={styles.linhaPeixe}>
                        <Ionicons name="fish" size={18} color={cores.primaria} />
                        <Text style={styles.nomePeixe}>
                            {peixe.animal?.nomePopular ?? `Espécie #${peixe.idAnimal}`}
                        </Text>
                        <Text style={styles.quantidade}>{peixe.quantidade} un.</Text>
                        <Pressable onPress={() => removerPeixe(peixe.id)} style={styles.botaoRemover} accessibilityLabel="Remover">
                            <Ionicons name="trash-outline" size={18} color={cores.perigo} />
                        </Pressable>
                    </View>
                ))}
                <MensagemErro texto={erroRemover} />
            </Card>

            <View style={styles.busca}>
                <Ionicons name="search" size={18} color={cores.textoFraco} />
                <TextInput placeholderTextColor={cores.textoFraco}
                style={styles.campoBusca}
                placeholder="Buscar espécie..."
                value={busca}
                onChangeText={setBusca}
                />
            </View>

            {aquarioSelecionado && (
                <View style={styles.filtros}>
                    {(["recomendadas", "todas"] as const).map((opcao) => {
                        const ativo = filtro === opcao;
                        return (
                            <Pressable key={opcao} style={[styles.filtro, ativo && styles.filtroAtivo]} onPress={() => setFiltro(opcao)}>
                                {opcao === "recomendadas" && (
                                    <Ionicons name="sparkles" size={14} color={ativo ? cores.branco : cores.primaria} />
                                )}
                                <Text style={[styles.textoFiltro, ativo && styles.textoFiltroAtivo]}>
                                    {opcao === "recomendadas" ? "Recomendadas" : "Todas"}
                                </Text>
                            </Pressable>
                        );
                    })}
                </View>
            )}

            {mostrandoRecomendadas && (
                <Text style={styles.explicacao}>
                    Espécies de {aquarioSelecionado.tipoAgua === "DOCE" ? "água doce" : "água salgada"} compatíveis
                    com os peixes do {aquarioSelecionado.nome}
                    {ultimoRegistro
                        ? ` e com a água do último registro (${formatarData(ultimoRegistro.dataHora)}: pH ${ultimoRegistro.ph}, ${ultimoRegistro.temperatura} °C).`
                        : ". Registre os parâmetros para considerar também a água."}
                </Text>
            )}

            {(mostrandoRecomendadas ? carregandoRecomendadas : carregando) && <ActivityIndicator color="#0891b2" />}
            <MensagemErro texto={mostrandoRecomendadas ? erroRecomendadas : erro} />
            {!(mostrandoRecomendadas ? carregandoRecomendadas : carregando) && animaisFiltrados.length === 0 && (
                <Text style={styles.textoAviso}>
                    {mostrandoRecomendadas && termo === ""
                        ? "Nenhuma espécie do catálogo é compatível com os peixes e a água atuais."
                        : "Nenhuma espécie encontrada."}
                </Text>
            )}

            {animaisFiltrados.map((animal) => (
                <EspecieCard
                    key={animal.idAnimal}
                    animal={animal}
                    onAdicionar={aquarioSelecionado ? (quantidade) => adicionarPeixe(animal.idAnimal, quantidade) : undefined}
                />
            ))}
            <Pressable style={styles.linkPedido} onPress={() => setPedindo(true)}>
                <Ionicons name="add-circle-outline" size={18} color={cores.primaria} />
                <Text style={styles.textoLinkPedido}>Não encontrou? Solicite a espécie ao administrador</Text>
            </Pressable>
            </>
            )}

            {/* montado so quando aberto: cada pedido comeca com o formulario limpo */}
            {pedindo && (
                <ModalSolicitarEspecie
                    visivel
                    tipoInicial={aba === "plantas" ? "PLANTA" : "ANIMAL"}
                    nomeInicial={busca.trim()}
                    onFechar={() => setPedindo(false)}
                />
            )}
        </Tela>
    );
}

const styles = StyleSheet.create({
    linkPedido: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 14,
        borderWidth: 1,
        borderStyle: "dashed",
        borderColor: cores.primaria,
        borderRadius: raio.pequeno,
    },
    textoLinkPedido: {
        color: cores.primaria,
        fontWeight: "600",
    },
    filtros: {
        flexDirection: "row",
        gap: 8,
    },
    filtro: {
        flexDirection: "row",
        alignItems: "center",
        gap: 4,
        paddingHorizontal: 14,
        paddingVertical: 7,
        borderRadius: raio.pilula,
        borderWidth: 1,
        borderColor: cores.primaria,
        backgroundColor: cores.branco,
    },
    filtroAtivo: {
        backgroundColor: cores.primaria,
    },
    textoFiltro: {
        color: cores.primaria,
        fontWeight: "600",
        fontSize: 13,
    },
    textoFiltroAtivo: {
        color: cores.branco,
    },
    explicacao: {
        color: cores.textoSecundario,
        fontSize: 13,
    },
    seletor: {
        flexDirection: "row",
        backgroundColor: cores.bordaClara,
        borderRadius: raio.pilula,
        padding: 4,
        gap: 4,
    },
    opcaoSeletor: {
        flex: 1,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 6,
        paddingVertical: 8,
        borderRadius: raio.pilula,
    },
    opcaoAtiva: {
        backgroundColor: cores.branco,
    },
    textoSeletor: {
        color: cores.textoSecundario,
        fontWeight: "600",
    },
    textoSeletorAtivo: {
        color: cores.primaria,
    },
    avisoCiclagem: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        backgroundColor: "#fef3c7",
        borderWidth: 1,
        borderColor: "#fcd34d",
        borderRadius: raio.medio,
        padding: 14,
    },
    textoAvisoCiclagem: {
        flex: 1,
        color: "#b45309",
        fontSize: 14,
    },
    tituloSecao: {
        fontSize: 18,
        fontWeight: "bold",
        color: cores.texto,
    },
    linhaPeixe: {
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        padding: 10,
        borderRadius: raio.pequeno,
        borderWidth: 1,
        borderColor: cores.bordaClara,
    },
    nomePeixe: {
        flex: 1,
        color: cores.texto,
        fontWeight: "600",
    },
    quantidade: {
        color: cores.textoSecundario,
        fontWeight: "bold",
    },
    botaoRemover: {
        width: 34,
        height: 34,
        borderRadius: raio.pilula,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: cores.perigoClaro,
    },
    busca: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        backgroundColor: cores.branco,
        borderWidth: 1,
        borderColor: cores.borda,
        borderRadius: raio.pequeno,
        paddingHorizontal: 12,
    },
    campoBusca: {
        color: cores.texto,
        flex: 1,
        paddingVertical: 12,
    },
    textoAviso: {
        color: cores.textoSecundario,
        textAlign: "center",
    },
});
