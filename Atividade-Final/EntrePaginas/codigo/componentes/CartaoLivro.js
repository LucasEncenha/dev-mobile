import { Pressable, StyleSheet, Text, View } from 'react-native';
import BookCover from './CapaLivro';
import { colors, serif } from '../tema';

export default function BookCard({ book, onOpen, onRemove, disabled = false }) {
  return (
    <View style={styles.card}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Abrir detalhes de ${book.title}`}
        onPress={onOpen}
        style={({ pressed }) => [styles.content, pressed && styles.pressed]}
      >
        <BookCover book={book} />
        <View style={styles.meta}>
          <Text numberOfLines={2} style={styles.title}>{book.title}</Text>
          <Text numberOfLines={1} style={styles.author}>{book.authors || 'Autoria não informada'}</Text>
          {book.year != null && <Text style={styles.year}>{book.year}</Text>}
        </View>
        {!onRemove && <Text style={styles.arrow} accessible={false}>›</Text>}
      </Pressable>
      {onRemove && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Remover ${book.title} dos favoritos`}
          disabled={disabled}
          onPress={onRemove}
          style={({ pressed }) => [styles.remove, (pressed || disabled) && styles.pressed]}
        >
          <Text style={styles.removeLabel}>Remover</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 14, backgroundColor: colors.paper,
    borderWidth: 1, borderColor: colors.border,
  },
  content: { flex: 1, flexDirection: 'row', alignItems: 'center', padding: 10, gap: 12 },
  meta: { flex: 1, gap: 3 },
  title: { fontSize: 17, color: colors.ink, fontWeight: '700', fontFamily: serif, lineHeight: 22 },
  author: { fontSize: 13, color: colors.muted, lineHeight: 17 },
  year: { fontSize: 12, color: colors.muted },
  arrow: { color: colors.accent, fontSize: 28, marginRight: 6 },
  pressed: { opacity: 0.55 },
  remove: { justifyContent: 'center', paddingHorizontal: 11, minHeight: 44 },
  removeLabel: { color: colors.danger, fontWeight: '600', fontSize: 13 },
});
