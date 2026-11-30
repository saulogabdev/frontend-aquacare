import { ReactNode, useState } from "react";
import { Keyboard, KeyboardTypeOptions, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { BotaoContorno, BotaoGradiente, MensagemErro } from "@/components/ui";
import { Agressividade, Nivel, NovoAnimal, PadraoTerritorial, RegiaoNado } from "@/types";
import { cores, raio } from "@/theme";

type EspecieFormProps = {
    // vem do pedido do usuario, quando o admin cadastra a partir dele
    nomePopularInicial?: string;
    nomeCientificoInicial?: string;
    onSalvar: (novo: NovoAnimal) => Promise<void>;
    onCancelar: () => void;
};

function paraNumero(valor: string): number | null {
    const texto = valor.replace(",", ".").trim();
    if (texto === "") return null;
    const numero = Number(texto);
    return isNaN(numero) ? null : numero;
}

function Campo({ rotulo, valor, onMudar, teclado = "decimal-pad", placeholder }: {
    rotulo: string;
    valor: string;
    onMudar: (texto: string) => void;
    teclado?: KeyboardTypeOptions;
    placeholder?: string;
}) {
    return (
        <View style={styles.campoArea}>
            <Text style={styles.rotulo}>{rotulo}</Text>
            <TextInput
                placeholderTextColor={cores.textoFraco}
                style={styles.campo}
                value={valor}
                onChangeText={onMudar}
                keyboardType={teclado}
                placeholder={placeholder}
            />
        </View>
    );
}

function Opcoes<T extends string>({ rotulo, opcoes, valor, onMudar }: {
    rotulo: string;
    opcoes: { valor: T; rotulo: string }[];
    valor: T;
    onMudar: (valor: T) => void;
}) {
    return (
        <View style={styles.campoArea}>
            <Text style={styles.rotulo}>{rotulo}</Text>
            <View style={styles.linha}>
                {opcoes.map((opcao) => {
                    const ativa = opcao.valor === valor;
                    return (
                        <Pressable key={opcao.valor} style={[styles.opcao, ativa && styles.opcaoAtiva]} onPress={() => onMudar(opcao.valor)}>
                            <Text style={[styles.textoOpcao, ativa && styles.textoOpcaoAtiva]}>{opcao.rotulo}</Text>
                        </Pressable>
                    );
                })}
            </View>
        </View>
    );
}

function Secao({ titulo, children }: { titulo: string; children: ReactNode }) {
    return (
        <View style={styles.secao}>
            <View style={styles.divisoria}>
                <Text style={styles.textoDivisoria}>{titulo}</Text>
                <View style={styles.traco} />
            </View>
            {children}
        </View>
    );
}

const opcoesNivel: { valor: Nivel; rotulo: string }[] = [
    { valor: "BAIXA", rotulo: "Baixa" },
    { valor: "MEDIA", rotulo: "Média" },
    { valor: "ALTA", rotulo: "Alta" },
];

export default function EspecieForm({ nomePopularInicial = "", nomeCientificoInicial = "", onSalvar, onCancelar }: EspecieFormProps) {
    const [nomePopular, setNomePopular] = useState(nomePopularInicial);
    const [nomeCientifico, setNomeCientifico] = useState(nomeCientificoInicial);
    const [descricao, setDescricao] = useState("");

    const [salgada, setSalgada] = useState(false);
    const [phMin, setPhMin] = useState("");
    const [phMax, setPhMax] = useState("");
    const [tempMin, setTempMin] = useState("");
    const [tempMax, setTempMax] = useState("");
    const [ghMin, setGhMin] = useState("");
    const [ghMax, setGhMax] = useState("");
    const [salinidadeMin, setSalinidadeMin] = useState("");
    const [salinidadeMax, setSalinidadeMax] = useState("");

    const [agressividade, setAgressividade] = useState<Agressividade>("PACIFICO");
    const [territorial, setTerritorial] = useState<PadraoTerritorial>("NAO_TERRITORIAL");
    const [regiaoNado, setRegiaoNado] = useState<RegiaoNado>("MEIO");
    const [tamanho, setTamanho] = useState("");
    const [habitoAlimentar, setHabitoAlimentar] = useState("");
    const [cardume, setCardume] = useState("");

    const [sensAmonia, setSensAmonia] = useState<Nivel>("MEDIA");
    const [sensNitrito, setSensNitrito] = useState<Nivel>("MEDIA");
    const [sensNitrato, setSensNitrato] = useState<Nivel>("MEDIA");

    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState("");

    // devolve a mensagem do primeiro problema, ou "" se estiver tudo certo
    function validar(): string {
        if (nomePopular.trim() === "" || nomeCientifico.trim() === "") return "Informe o nome popular e o científico.";
        const ph = [paraNumero(phMin), paraNumero(phMax)];
        const temp = [paraNumero(tempMin), paraNumero(tempMax)];
        if (ph.includes(null) || temp.includes(null)) return "Informe as faixas de pH e de temperatura.";
        if (ph[0]! > ph[1]! || temp[0]! > temp[1]!) return "O mínimo não pode ser maior que o máximo.";
        if (!(paraNumero(tamanho)! > 0)) return "Informe o tamanho médio (cm).";
        if (salgada && (paraNumero(salinidadeMin) === null || paraNumero(salinidadeMax) === null)) {
            return "Espécie de água salgada precisa da faixa de salinidade.";
        }
        if ((paraNumero(ghMin) === null) !== (paraNumero(ghMax) === null)) return "Informe o GH mínimo e o máximo, ou deixe os dois vazios.";
        return "";
    }

    async function salvar() {
        const mensagem = validar();
        if (mensagem !== "") {
            setErro(mensagem);
            return;
        }
        Keyboard.dismiss();
        setSalvando(true);
        setErro("");
        const cardumeNumero = paraNumero(cardume);
        try {
            await onSalvar({
                nomePopular: nomePopular.trim(),
                nomeCientifico: nomeCientifico.trim(),
                descricao: descricao.trim(),
                phMin: paraNumero(phMin)!,
                phMax: paraNumero(phMax)!,
                tempMin: paraNumero(tempMin)!,
                tempMax: paraNumero(tempMax)!,
                ghMin: paraNumero(ghMin),
                ghMax: paraNumero(ghMax),
                // o backend considera agua salgada quando ha faixa de salinidade
                salinidadeMin: salgada ? paraNumero(salinidadeMin) : null,
                salinidadeMax: salgada ? paraNumero(salinidadeMax) : null,
                agressividade,
                padraoTerritorial: territorial,
                tamanhoMedio: paraNumero(tamanho)!,
                regiaoNado,
                habitoAlimentar: habitoAlimentar.trim(),
                lc50Amonia: null,
                lc50Nitrito: null,
                sensibilidadeAmonia: sensAmonia,
                sensibilidadeNitrito: sensNitrito,
                sensibilidadeNitrato: sensNitrato,
                quantidadeMinimaGrupo: cardumeNumero === null ? null : Math.round(cardumeNumero),
            });
        } catch (e) {
            if (e instanceof Error) {
                setErro(e.message);
            }
        } finally {
            setSalvando(false);
        }
    }

    return (
        <View style={styles.container}>
            <Secao titulo="Identificação">
                <Campo rotulo="Nome popular *" valor={nomePopular} onMudar={setNomePopular} teclado="default" placeholder="Ex.: Tetra-limão" />
                <Campo rotulo="Nome científico *" valor={nomeCientifico} onMudar={setNomeCientifico} teclado="default" placeholder="Ex.: Hyphessobrycon pulchripinnis" />
                <Campo rotulo="Descrição" valor={descricao} onMudar={setDescricao} teclado="default" placeholder="Uma frase sobre a espécie" />
            </Secao>

            <Secao titulo="Água">
                <Opcoes
                    rotulo="Tipo de água"
                    opcoes={[{ valor: "DOCE", rotulo: "Doce" }, { valor: "SALGADA", rotulo: "Salgada" }]}
                    valor={salgada ? "SALGADA" : "DOCE"}
                    onMudar={(v) => setSalgada(v === "SALGADA")}
                />
                <View style={styles.linha}>
                    <Campo rotulo="pH mín. *" valor={phMin} onMudar={setPhMin} />
                    <Campo rotulo="pH máx. *" valor={phMax} onMudar={setPhMax} />
                </View>
                <View style={styles.linha}>
                    <Campo rotulo="Temp. mín. (°C) *" valor={tempMin} onMudar={setTempMin} />
                    <Campo rotulo="Temp. máx. (°C) *" valor={tempMax} onMudar={setTempMax} />
                </View>
                <View style={styles.linha}>
                    <Campo rotulo="GH mín. (°dGH)" valor={ghMin} onMudar={setGhMin} />
                    <Campo rotulo="GH máx. (°dGH)" valor={ghMax} onMudar={setGhMax} />
                </View>
                {salgada && (
                    <View style={styles.linha}>
                        <Campo rotulo="Salinidade mín. *" valor={salinidadeMin} onMudar={setSalinidadeMin} />
                        <Campo rotulo="Salinidade máx. *" valor={salinidadeMax} onMudar={setSalinidadeMax} />
                    </View>
                )}
            </Secao>

            <Secao titulo="Comportamento">
                <Opcoes
                    rotulo="Agressividade"
                    opcoes={[
                        { valor: "PACIFICO", rotulo: "Pacífico" },
                        { valor: "SEMI_AGRESSIVO", rotulo: "Semi" },
                        { valor: "AGRESSIVO", rotulo: "Agressivo" },
                    ]}
                    valor={agressividade}
                    onMudar={setAgressividade}
                />
                <Opcoes
                    rotulo="Territorialismo"
                    opcoes={[
                        { valor: "NAO_TERRITORIAL", rotulo: "Não territorial" },
                        { valor: "TERRITORIAL", rotulo: "Territorial" },
                    ]}
                    valor={territorial}
                    onMudar={setTerritorial}
                />
                <Opcoes
                    rotulo="Região de nado"
                    opcoes={[
                        { valor: "TOPO", rotulo: "Topo" },
                        { valor: "MEIO", rotulo: "Meio" },
                        { valor: "FUNDO", rotulo: "Fundo" },
                    ]}
                    valor={regiaoNado}
                    onMudar={setRegiaoNado}
                />
                <View style={styles.linha}>
                    <Campo rotulo="Tamanho médio (cm) *" valor={tamanho} onMudar={setTamanho} />
                    <Campo rotulo="Cardume mínimo" valor={cardume} onMudar={setCardume} teclado="number-pad" />
                </View>
                <Campo rotulo="Hábito alimentar" valor={habitoAlimentar} onMudar={setHabitoAlimentar} teclado="default" placeholder="Ex.: Onívoro" />
            </Secao>

            <Secao titulo="Sensibilidade">
                <Opcoes rotulo="Amônia" opcoes={opcoesNivel} valor={sensAmonia} onMudar={setSensAmonia} />
                <Opcoes rotulo="Nitrito" opcoes={opcoesNivel} valor={sensNitrito} onMudar={setSensNitrito} />
                <Opcoes rotulo="Nitrato" opcoes={opcoesNivel} valor={sensNitrato} onMudar={setSensNitrato} />
            </Secao>

            <Text style={styles.nota}>* obrigatórios</Text>
            <MensagemErro texto={erro} />

            <View style={styles.botoes}>
                <View style={styles.botao}>
                    <BotaoContorno texto="Cancelar" onPress={onCancelar} />
                </View>
                <View style={styles.botao}>
                    <BotaoGradiente texto={salvando ? "Salvando..." : "Cadastrar"} onPress={salvar} carregando={salvando} icone="checkmark" />
                </View>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        gap: 14,
    },
    secao: {
        gap: 10,
    },
    divisoria: {
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
    },
    textoDivisoria: {
        fontSize: 11,
        fontWeight: "bold",
        color: cores.textoFraco,
        textTransform: "uppercase",
        letterSpacing: 0.5,
    },
    traco: {
        flex: 1,
        height: 1,
        backgroundColor: cores.bordaClara,
    },
    linha: {
        flexDirection: "row",
        gap: 10,
    },
    campoArea: {
        flex: 1,
        gap: 4,
    },
    rotulo: {
        fontSize: 12,
        fontWeight: "600",
        color: "#374151",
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
    opcao: {
        flex: 1,
        alignItems: "center",
        paddingVertical: 9,
        borderRadius: raio.pequeno,
        borderWidth: 2,
        borderColor: cores.borda,
        backgroundColor: cores.branco,
    },
    opcaoAtiva: {
        borderColor: "#06b6d4",
        backgroundColor: cores.primariaClara,
    },
    textoOpcao: {
        color: cores.textoSecundario,
        fontWeight: "600",
        fontSize: 13,
    },
    textoOpcaoAtiva: {
        color: cores.primaria,
    },
    nota: {
        fontSize: 11,
        color: cores.textoFraco,
    },
    botoes: {
        flexDirection: "row",
        gap: 10,
    },
    botao: {
        flex: 1,
    },
});
