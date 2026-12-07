import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import ScreenState from './codigo/componentes/EstadoTela';
import { initializeFavorites } from './codigo/favoritos';
import CatalogScreen from './codigo/telas/TelaCatalogo';
import DetailsScreen from './codigo/telas/TelaDetalhes';
import FavoritesScreen from './codigo/telas/TelaFavoritos';
import { colors } from './codigo/tema';

const Stack = createNativeStackNavigator();
const Tabs = createBottomTabNavigator();

const theme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: colors.accent, background: colors.background, text: colors.ink, border: colors.border, card: colors.paper },
};

function TabIcon({ mark, color }) {
  return <Text accessible={false} style={[styles.icon, { color }]}>{mark}</Text>;
}

function LibraryTabs() {
  return (
    <Tabs.Navigator screenOptions={{ headerShown: false, tabBarActiveTintColor: colors.accent, tabBarInactiveTintColor: colors.muted, tabBarStyle: styles.tabBar, tabBarLabelStyle: styles.tabLabel }}>
      <Tabs.Screen name="Catálogo" component={CatalogScreen} options={{ tabBarIcon: ({ color }) => <TabIcon mark="▤" color={color} /> }} />
      <Tabs.Screen name="Favoritos" component={FavoritesScreen} options={{ tabBarIcon: ({ color }) => <TabIcon mark="☆" color={color} /> }} />
    </Tabs.Navigator>
  );
}

export default function App() {
  const [databaseError, setDatabaseError] = useState(false);
  const [databaseAttempt, setDatabaseAttempt] = useState(0);

  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      {databaseError ? (
        <View style={styles.error}>
          <ScreenState title="Não foi possível abrir o banco local" onRetry={() => {
            setDatabaseAttempt((n) => n + 1);
            setDatabaseError(false);
          }} />
        </View>
      ) : (
        <SQLiteProvider key={databaseAttempt} databaseName="entre-paginas.db" onInit={initializeFavorites} onError={() => setDatabaseError(true)}>
          <NavigationContainer theme={theme}>
            <Stack.Navigator screenOptions={{ headerTintColor: colors.accent, headerTitleStyle: { fontWeight: '700' }, headerBackButtonDisplayMode: 'minimal' }}>
              <Stack.Screen name="Início" component={LibraryTabs} options={{ headerShown: false }} />
              <Stack.Screen
                name="Detalhes"
                component={DetailsScreen}
                options={({ navigation }) => ({
                  title: 'Detalhes do livro',
                  headerBackVisible: false,
                  headerLeft: () => (
                    <Pressable accessibilityRole="button" accessibilityLabel="Voltar" style={styles.backButton} onPress={() => navigation.goBack()}>
                      <Text style={styles.backMark} accessible={false}>‹</Text>
                    </Pressable>
                  ),
                })}
              />
            </Stack.Navigator>
          </NavigationContainer>
        </SQLiteProvider>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  icon: { fontSize: 25, lineHeight: 27 },
  tabBar: { backgroundColor: colors.paper, borderTopColor: colors.border, ...Platform.select({ web: { height: 59, paddingBottom: 5 } }) },
  tabLabel: { fontSize: 12, fontWeight: '600' },
  backButton: { minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  backMark: { fontSize: 32, lineHeight: 34, color: colors.accent },
  error: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20, backgroundColor: colors.background },
});
