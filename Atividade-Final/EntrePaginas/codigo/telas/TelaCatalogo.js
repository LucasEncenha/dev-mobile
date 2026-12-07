import { useEffect, useState } from 'react';
import { FlatList, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { initialQuery, searchBooks } from '../consultaLivros';
import BookCard from '../componentes/CartaoLivro';
import ScreenState from '../componentes/EstadoTela';
import { colors, readableWidth, serif } from '../tema';

export default function CatalogScreen({ navigation }) {
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState({ term: initialQuery, isInitial: true });
  const [books, setBooks] = useState([]);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setBooks([]);

    searchBooks(search.term, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setBooks(result);
          setStatus('ready');
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) setStatus('error');
      });

    return () => controller.abort();
  }, [search]);

  function submit() {
    const term = draft.trim();
    Keyboard.dismiss();
    setSearch(term ? { term, isInitial: false } : { term: initialQuery, isInitial: true });
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <FlatList
        data={books}
        keyExtractor={(book) => book.id}
        style={readableWidth}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={(
          <View>
            <View style={styles.hero}>
              <Text accessibilityRole="header" style={styles.name}>Entre Páginas</Text>
              <Text style={styles.subtitle}>Busque livros por título ou autor.</Text>
            </View>
            <View style={styles.searchRow}>
              <TextInput
                accessibilityLabel="Buscar livros por título ou autor"
                style={styles.input}
                autoCorrect={false}
                value={draft}
                onChangeText={setDraft}
                onSubmitEditing={submit}
                placeholder="Ex.: Dom Casmurro"
                placeholderTextColor={colors.muted}
                returnKeyType="search"
                maxLength={120}
              />
              <Pressable accessibilityRole="button" onPress={submit} style={({ pressed }) => [styles.searchButton, pressed && styles.pressed]}>
                <Text style={styles.buttonLabel}>Buscar</Text>
              </Pressable>
            </View>
            <View style={styles.headingRow}>
              <Text accessibilityRole="header" style={styles.heading}>
                {search.isInitial ? initialQuery : 'Resultados da busca'}
              </Text>
              {status === 'ready' && books.length > 0 && <Text style={styles.count}>{books.length} {books.length === 1 ? 'livro' : 'livros'}</Text>}
            </View>
            {!search.isInitial && <Text style={styles.query} numberOfLines={2}>“{search.term}”</Text>}
          </View>
        )}
        ListEmptyComponent={status === 'error' ? (
          <ScreenState title="A busca não carregou" message="Confira sua conexão e tente novamente." onRetry={() => setSearch({ ...search })} />
        ) : status === 'loading' ? (
          <ScreenState loading title="Buscando livros…" />
        ) : (
          <ScreenState title="Nenhum livro encontrado" message="Experimente outro título ou o nome do autor." />
        )}
        renderItem={({ item }) => <BookCard book={item} onOpen={() => navigation.navigate('Detalhes', { book: item })} />}
        ListFooterComponent={books.length > 0 ? <Text style={styles.source}>Dados da Open Library</Text> : null}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background, flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 24 },
  hero: { paddingHorizontal: 20, paddingVertical: 24, borderRadius: 18, backgroundColor: colors.accent, marginBottom: 14 },
  name: { color: '#FFFFFF', fontFamily: serif, fontSize: 33, fontWeight: '700' },
  subtitle: { color: '#EFF5E9', fontSize: 14, lineHeight: 21, marginTop: 5 },
  searchRow: { flexDirection: 'row', gap: 8, marginBottom: 22 },
  input: { flex: 1, paddingHorizontal: 12, minHeight: 48, borderRadius: 10, borderColor: colors.border, borderWidth: 1, color: colors.ink, backgroundColor: colors.paper, fontSize: 15 },
  searchButton: { justifyContent: 'center', borderRadius: 10, paddingHorizontal: 17, backgroundColor: colors.accent },
  buttonLabel: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  pressed: { opacity: 0.72 },
  headingRow: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 10 },
  heading: { flexShrink: 1, fontSize: 24, fontFamily: serif, color: colors.ink, fontWeight: '700' },
  count: { color: colors.muted, fontSize: 13 },
  query: { color: colors.muted, fontSize: 14, marginTop: -5, marginBottom: 10 },
  separator: { height: 8 },
  source: { color: colors.muted, marginTop: 16, textAlign: 'center', fontSize: 12 },
});
