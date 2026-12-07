import { useCallback, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useSQLiteContext } from 'expo-sqlite';
import { SafeAreaView } from 'react-native-safe-area-context';
import BookCard from '../componentes/CartaoLivro';
import ScreenState from '../componentes/EstadoTela';
import { listFavorites, removeFavorite } from '../favoritos';
import { colors, readableWidth, serif } from '../tema';

export default function FavoritesScreen({ navigation }) {
  const db = useSQLiteContext();
  const [books, setBooks] = useState([]);
  const [status, setStatus] = useState('loading');
  const [reload, setReload] = useState(0);
  const [busy, setBusy] = useState(false);
  const [writeError, setWriteError] = useState('');
  const removing = useRef(false);

  useFocusEffect(useCallback(() => {
    let active = true;
    setStatus('loading');
    setWriteError('');
    listFavorites(db).then((savedBooks) => {
      if (active) {
        setBooks(savedBooks);
        setStatus('ready');
      }
    }).catch(() => {
      if (active) setStatus('error');
    });
    return () => { active = false; };
  }, [db, reload]));

  async function remove(book) {
    if (removing.current) return;
    removing.current = true;
    setBusy(true);
    setWriteError('');
    try {
      await removeFavorite(db, book.id);
      setBooks((previous) => previous.filter((item) => item.id !== book.id));
    } catch {
      setWriteError('Não foi possível remover este livro. Tente novamente.');
    } finally {
      removing.current = false;
      setBusy(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <FlatList
        data={status === 'ready' ? books : []}
        keyExtractor={(book) => book.id}
        style={readableWidth}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={(
          <View style={styles.header}>
            <Text accessibilityRole="header" style={styles.title}>Favoritos</Text>
            <Text style={styles.description}>Seus livros salvos neste dispositivo.</Text>
            {writeError !== '' && <Text accessibilityLiveRegion="polite" style={styles.error}>{writeError}</Text>}
          </View>
        )}
        ListEmptyComponent={status === 'loading' ? (
          <ScreenState loading title="Carregando favoritos…" />
        ) : status === 'error' ? (
          <ScreenState title="Não foi possível ler os favoritos" onRetry={() => setReload((n) => n + 1)} />
        ) : (
          <ScreenState title="Sua lista está vazia" message="Abra um livro no catálogo e toque em Salvar nos favoritos." />
        )}
        renderItem={({ item }) => (
          <BookCard book={item} disabled={busy} onOpen={() => navigation.navigate('Detalhes', { book: item })} onRemove={() => remove(item)} />
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { backgroundColor: colors.background, flex: 1 },
  list: { paddingHorizontal: 20, paddingTop: 26, paddingBottom: 24 },
  header: { marginBottom: 18 },
  title: { color: colors.ink, fontFamily: serif, fontWeight: '700', fontSize: 34 },
  description: { color: colors.muted, fontSize: 15, lineHeight: 22, marginTop: 5 },
  error: { color: colors.danger, marginTop: 10 },
  separator: { height: 8 },
});
