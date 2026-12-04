import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import {
  excluirTarefa,
  excluirTodasAsTarefas,
  inserirTarefa,
  listarTarefas,
  obterBanco,
} from './banco';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <SafeAreaView style={estilos.fundo}>
        <KeyboardAvoidingView
          style={estilos.tela}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Text accessibilityRole="header" style={estilos.titulo}>
            Lista de tarefas
          </Text>
          <TelaTarefas />
        </KeyboardAvoidingView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

function TelaTarefas() {
  const banco = useRef(null);
  const [tarefas, setTarefas] = useState(null);
  const [titulo, setTitulo] = useState('');
  const [erroTitulo, setErroTitulo] = useState(false);
  const [erroLista, setErroLista] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  const [salvando, setSalvando] = useState(false);
  const operacaoEmAndamento = useRef(false);

  useEffect(() => {
    let ativa = true;
    async function carregarTarefas() {
      try {
        const conexao = await obterBanco();
        const registros = await listarTarefas(conexao);
        if (ativa) {
          banco.current = conexao;
          setTarefas(registros);
        }
      } catch {
        if (ativa) setErroLista(true);
      }
    }
    carregarTarefas();

    return () => {
      ativa = false;
    };
  }, [tentativa]);

  async function executarAlteracao(alterar, mensagemDeErro) {
    if (operacaoEmAndamento.current) return;

    operacaoEmAndamento.current = true;
    setSalvando(true);
    try {
      await alterar();
    } catch {
      Alert.alert('Erro no banco de dados', mensagemDeErro);
    } finally {
      operacaoEmAndamento.current = false;
      setSalvando(false);
    }
  }

  function adicionar() {
    if (operacaoEmAndamento.current) return;

    const nome = titulo.trim();
    if (!nome) {
      setErroTitulo(true);
      return;
    }

    executarAlteracao(async () => {
      const novaTarefa = await inserirTarefa(banco.current, nome);
      setTarefas((atuais) => [novaTarefa, ...atuais]);
      setTitulo('');
      setErroTitulo(false);
      Keyboard.dismiss();
    }, 'Não foi possível adicionar a tarefa.');
  }

  function excluir(id) {
    executarAlteracao(async () => {
      await excluirTarefa(banco.current, id);
      setTarefas((atuais) => atuais.filter((tarefa) => tarefa.id !== id));
    }, 'Não foi possível excluir a tarefa.');
  }

  function confirmarLimpeza() {
    if (operacaoEmAndamento.current) return;

    Alert.alert('Limpar todas as tarefas?', 'Todas as tarefas serão excluídas.', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Limpar tudo',
        style: 'destructive',
        onPress: () => {
          executarAlteracao(async () => {
            await excluirTodasAsTarefas(banco.current);
            setTarefas([]);
          }, 'Não foi possível limpar a lista.');
        },
      },
    ]);
  }

  if (erroLista) {
    return (
      <FalhaAoCarregar
        mensagem="Não foi possível carregar as tarefas."
        aoTentarNovamente={() => {
          setErroLista(false);
          setTentativa((total) => total + 1);
        }}
      />
    );
  }

  if (tarefas === null) {
    return (
      <ActivityIndicator
        accessibilityLabel="Carregando tarefas"
        color="#146553"
        style={estilos.carregando}
      />
    );
  }

  return (
    <FlatList
      data={tarefas}
      keyExtractor={(tarefa) => String(tarefa.id)}
      extraData={salvando}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={estilos.conteudoLista}
      ListHeaderComponent={
        <>
          <View style={estilos.formulario}>
            <Text style={estilos.rotulo}>Nova tarefa</Text>
            <TextInput
              accessibilityLabel="Nova tarefa"
              autoCapitalize="sentences"
              editable={!salvando}
              onChangeText={(valor) => {
                setTitulo(valor);
                setErroTitulo(false);
              }}
              onSubmitEditing={adicionar}
              placeholder="Ex. Revisar a atividade"
              placeholderTextColor="#536760"
              returnKeyType="done"
              style={[estilos.campo, erroTitulo && estilos.campoInvalido]}
              submitBehavior="submit"
              value={titulo}
            />
            {erroTitulo && (
              <Text accessibilityRole="alert" style={estilos.erro}>
                Digite o nome da tarefa.
              </Text>
            )}
            <Botao texto="Adicionar" aoPressionar={adicionar} desativado={salvando} />
          </View>

          <View style={estilos.cabecalhoLista}>
            <Text accessibilityRole="header" style={estilos.contagem}>
              {tarefas.length === 1 ? '1 tarefa' : `${tarefas.length} tarefas`}
            </Text>
            <Botao
              texto="Limpar tudo"
              aoPressionar={confirmarLimpeza}
              desativado={salvando || tarefas.length === 0}
              destrutivo
            />
          </View>
        </>
      }
      ListEmptyComponent={<Text style={estilos.listaVazia}>Nenhuma tarefa cadastrada.</Text>}
      renderItem={({ item }) => (
        <View style={estilos.item}>
          <Text style={estilos.nomeTarefa}>{item.titulo}</Text>
          <Botao
            texto="Excluir"
            rotulo={`Excluir tarefa ${item.titulo}`}
            aoPressionar={() => excluir(item.id)}
            desativado={salvando}
            destrutivo
          />
        </View>
      )}
    />
  );
}

function FalhaAoCarregar({ mensagem, aoTentarNovamente }) {
  return (
    <View style={estilos.formulario}>
      <Text accessibilityRole="alert" style={estilos.erro}>{mensagem}</Text>
      <Botao texto="Tentar novamente" aoPressionar={aoTentarNovamente} />
    </View>
  );
}

function Botao({ texto, rotulo, aoPressionar, desativado = false, destrutivo = false }) {
  return (
    <Pressable
      accessibilityLabel={rotulo ?? texto}
      accessibilityRole="button"
      accessibilityState={{ disabled: desativado }}
      disabled={desativado}
      onPress={aoPressionar}
      style={({ pressed }) => [
        estilos.botao,
        destrutivo && estilos.botaoDestrutivo,
        pressed && estilos.pressionado,
        desativado && estilos.desativado,
      ]}
    >
      <Text style={[estilos.textoBotao, destrutivo && estilos.erro]}>{texto}</Text>
    </Pressable>
  );
}

const estilos = StyleSheet.create({
  fundo: { flex: 1, backgroundColor: '#F3F6F4' },
  tela: { flex: 1, width: '100%', maxWidth: 600, alignSelf: 'center', paddingHorizontal: 20 },
  titulo: { fontSize: 34, fontWeight: '800', color: '#13352B', marginTop: 20, marginBottom: 18 },
  formulario: {
    gap: 12,
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#D6E1DC',
  },
  rotulo: { fontSize: 15, fontWeight: '700', color: '#234338' },
  campo: {
    minHeight: 50,
    backgroundColor: '#F5F8F6',
    borderColor: '#B6C9C0',
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
    color: '#13352B',
  },
  campoInvalido: { borderColor: '#9F302C' },
  erro: { color: '#9F302C' },
  botao: {
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 46,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
    backgroundColor: '#146553',
  },
  botaoDestrutivo: { backgroundColor: '#FBEDEB', flexShrink: 1 },
  textoBotao: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  pressionado: { opacity: 0.75 },
  desativado: { opacity: 0.55 },
  carregando: { marginTop: 24 },
  conteudoLista: { paddingBottom: 24 },
  cabecalhoLista: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 46,
    gap: 8,
    marginTop: 18,
    marginBottom: 10,
  },
  contagem: { fontSize: 18, fontWeight: '700', color: '#234338' },
  listaVazia: {
    padding: 18,
    textAlign: 'center',
    borderRadius: 12,
    borderColor: '#B6C9C0',
    borderWidth: 1,
    color: '#536760',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 12,
    marginBottom: 8,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderColor: '#D6E1DC',
    borderWidth: 1,
  },
  nomeTarefa: { flex: 1, fontSize: 16, color: '#13352B' },
});
