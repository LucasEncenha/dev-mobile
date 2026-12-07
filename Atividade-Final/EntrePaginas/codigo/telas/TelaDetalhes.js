import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchDescription } from '../consultaLivros';
import BookCover from '../componentes/CapaLivro';
import { getFavorite, removeFavorite, saveFavorite } from '../favoritos';
import { colors, readableWidth, serif } from '../tema';

export default function DetailsScreen({ route }) {
  const { book } = route.params;
  const db = useSQLiteContext();
  const [saved, setSaved] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [readAttempt, setReadAttempt] = useState(0);
  const [cachedDescription, setCachedDescription] = useState(book.description ?? '');
  const [remoteDescription, setRemoteDescription] = useState('');
  const [descriptionStatus, setDescriptionStatus] = useState('loading');
  const [descriptionAttempt, setDescriptionAttempt] = useState(0);
  const writing = useRef(false);
  const description = remoteDescription || cachedDescription;

  useEffect(() => {
    let active = true;
    setError('');
    getFavorite(db, book.id).then((item) => {
      if (active) {
        setSaved(Boolean(item));
        if (item?.description) setCachedDescription(item.description);
      }
    }).catch(() => {
      if (active) setError('Não foi possível consultar os favoritos.');
    });
    return () => { active = false; };
  }, [db, book.id, readAttempt]);

  useEffect(() => {
    const controller = new AbortController();
    setDescriptionStatus('loading');
    fetchDescription(book.id, controller.signal).then((text) => {
      if (!controller.signal.aborted) {
        setRemoteDescription(text);
        setDescriptionStatus('ready');
      }
    }).catch(() => {
      if (!controller.signal.aborted) setDescriptionStatus('error');
    });
    return () => controller.abort();
  }, [book.id, descriptionAttempt]);

  async function toggleFavorite() {
    if (saved === null || writing.current) return;
    writing.current = true;
    setBusy(true);
    setError('');
    try {
      if (saved) await removeFavorite(db, book.id);
      else await saveFavorite(db, { ...book, description: description || null });
      setSaved(!saved);
    } catch {
      setError('Não foi possível atualizar os favoritos. Tente novamente.');
    } finally {
      writing.current = false;
      setBusy(false);
    }
  }

  return (
    <SafeAreaView edges={['bottom', 'left', 'right']} style={styles.screen}>
      <ScrollView style={readableWidth} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <BookCover book={book} large />
          <View style={styles.meta}>
            <Text accessibilityRole="header" style={styles.title}>{book.title}</Text>
            <Text style={styles.author}>{book.authors || 'Autoria não informada'}</Text>
          </View>
        </View>
        <View style={styles.stats}>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Primeira publicação</Text>
            <Text style={styles.statValue}>{book.year ?? 'Não informada'}</Text>
          </View>
          <View style={styles.stat}>
            <Text style={styles.statLabel}>Edições no catálogo</Text>
            <Text style={styles.statValue}>{book.editions ?? 'Não informadas'}</Text>
          </View>
        </View>
        <Pressable
          accessibilityRole="button"
          onPress={toggleFavorite}
          disabled={busy || saved === null}
          style={({ pressed }) => [styles.favoriteButton, saved && styles.savedButton, (pressed || busy || saved === null) && styles.dim]}
        >
          <Text style={[styles.buttonLabel, saved && styles.savedLabel]}>
            {busy ? 'Atualizando…' : saved ? 'Remover dos favoritos' : 'Salvar nos favoritos'}
          </Text>
        </Pressable>
        {saved && <Text accessibilityLiveRegion="polite" style={styles.savedStatus}>Salvo neste dispositivo</Text>}
        {error !== '' && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
        {error !== '' && saved === null && (
          <Pressable accessibilityRole="button" style={styles.retry} onPress={() => setReadAttempt((n) => n + 1)}>
            <Text style={styles.retryLabel}>Tentar ler os favoritos novamente</Text>
          </Pressable>
        )}
        <View style={styles.description}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>Sobre a obra</Text>
          {description !== '' ? (
            <Text selectable style={styles.body}>{description}</Text>
          ) : descriptionStatus === 'loading' ? (
            <ActivityIndicator color={colors.accent} accessibilityLabel="Carregando descrição" style={styles.loader} />
          ) : descriptionStatus === 'error' ? (
            <>
              <Text style={styles.body}>A descrição não carregou. Confira sua conexão.</Text>
              <Pressable accessibilityRole="button" style={styles.retry} onPress={() => setDescriptionAttempt((n) => n + 1)}>
                <Text style={styles.retryLabel}>Tentar novamente</Text>
              </Pressable>
            </>
          ) : (
            <Text style={styles.body}>A Open Library não disponibiliza uma descrição para esta obra.</Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: 20, paddingBottom: 34 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 18 },
  meta: { flex: 1, gap: 8 },
  title: { fontFamily: serif, fontSize: 29, lineHeight: 34, fontWeight: '700', color: colors.ink },
  author: { fontSize: 15, lineHeight: 20, color: colors.muted },
  stats: { flexDirection: 'row', gap: 8, marginBottom: 14 },
  stat: { flex: 1, padding: 12, backgroundColor: colors.warm, borderRadius: 10, gap: 5 },
  statLabel: { color: colors.muted, fontSize: 12 },
  statValue: { fontWeight: '700', fontSize: 16, color: colors.ink },
  favoriteButton: { justifyContent: 'center', alignItems: 'center', padding: 12, minHeight: 48, borderRadius: 10, backgroundColor: colors.accent },
  savedButton: { backgroundColor: colors.accentLight, borderColor: colors.accent, borderWidth: 1 },
  dim: { opacity: 0.55 },
  buttonLabel: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  savedLabel: { color: colors.accent },
  savedStatus: { color: colors.accent, textAlign: 'center', marginTop: 8, fontSize: 13 },
  error: { color: colors.danger, marginTop: 10 },
  description: { marginTop: 22, backgroundColor: colors.paper, padding: 16, borderRadius: 13, borderColor: colors.border, borderWidth: 1 },
  sectionTitle: { fontFamily: serif, fontSize: 23, fontWeight: '700', color: colors.ink, marginBottom: 8 },
  body: { color: colors.muted, fontSize: 15, lineHeight: 23 },
  loader: { alignSelf: 'flex-start', marginVertical: 8 },
  retry: { minHeight: 44, justifyContent: 'center' },
  retryLabel: { color: colors.accent, fontWeight: '700' },
});
