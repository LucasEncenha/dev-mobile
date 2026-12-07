import { useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { coverUrl } from '../consultaLivros';
import { colors, serif } from '../tema';

function CoverImage({ id, title }) {
  const [failed, setFailed] = useState(false);

  return (
    <>
      <View style={styles.fallback} accessible={false}>
        <Text style={styles.initial}>{title.slice(0, 1).toLocaleUpperCase('pt-BR')}</Text>
      </View>
      {id && !failed ? (
        <Image
          source={{ uri: coverUrl(id) }}
          style={styles.image}
          resizeMode="cover"
          onError={() => setFailed(true)}
          accessible
          accessibilityLabel={`Capa de ${title}`}
        />
      ) : null}
    </>
  );
}

export default function BookCover({ book, large = false }) {
  return (
    <View style={[styles.frame, large && styles.large]}>
      <CoverImage key={book.coverId ?? 'none'} id={book.coverId} title={book.title} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    width: 54,
    height: 76,
    borderRadius: 7,
    backgroundColor: colors.warm,
    overflow: 'hidden',
  },
  large: { width: 104, height: 148, borderRadius: 10 },
  image: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  fallback: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  initial: { color: colors.accent, fontFamily: serif, fontSize: 32 },
});
