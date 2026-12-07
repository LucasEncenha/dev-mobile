import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, serif } from '../tema';

export default function ScreenState({ title, message, loading = false, onRetry }) {
  return (
    <View style={styles.container} accessibilityLiveRegion="polite">
      {loading && <ActivityIndicator color={colors.accent} />}
      <Text style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
      {onRetry && (
        <Pressable accessibilityRole="button" onPress={onRetry} style={styles.button}>
          <Text style={styles.action}>Tentar novamente</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { borderWidth: 1, borderColor: colors.border, borderRadius: 14, backgroundColor: colors.paper, alignItems: 'center', padding: 22, gap: 8 },
  title: { fontFamily: serif, fontSize: 20, fontWeight: '700', color: colors.ink, textAlign: 'center' },
  message: { fontSize: 14, lineHeight: 21, textAlign: 'center', color: colors.muted },
  button: { paddingHorizontal: 14, justifyContent: 'center', minHeight: 44 },
  action: { color: colors.accent, fontWeight: '700' },
});
