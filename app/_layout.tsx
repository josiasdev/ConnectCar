import React, { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { initDatabase, findUserByEmail } from '../services/database'; // MUDANÇA: Importamos a função findUserByEmail
import { seedTestUsers } from '../services/testUsers';
import { ActivityIndicator, Platform, StyleSheet, View } from 'react-native';
import { User } from '../types/user'; // MUDANÇA: Usaremos nosso tipo User

// MUDANÇA: Atualizamos a assinatura da função signIn no tipo do contexto
type AuthContextType = {
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => void;
  user: User | null;
};

const AuthContext = React.createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const authContextValue = {
    // MUDANÇA: signIn agora é uma função async que realmente faz a autenticação
    signIn: async (email: string, password: string) => {
      const foundUser = await findUserByEmail(email);

      if (!foundUser) {
        throw new Error("Este e-mail não está cadastrado.");
      }

      if (foundUser.password !== password) {
        throw new Error("Senha incorreta para este e-mail.");
      }
      
      // Se tudo deu certo, define o usuário real no estado
      setUser(foundUser);
    },
    signOut: () => setUser(null),
    user,
  };

  return <AuthContext.Provider value={authContextValue}>{children}</AuthContext.Provider>;
}

// O restante do arquivo (RootLayoutNav e RootLayout) pode continuar o mesmo, pois ele já reage a 'user'
function RootLayoutNav() {
  const segments = useSegments();
  const router = useRouter();
  const { user } = useAuth();

  useEffect(() => {
    const inTabsGroup = segments[0] === '(tabs)';

    if (user && !inTabsGroup) {
      router.replace('/(tabs)/dashboard');
    } else if (!user && inTabsGroup) {
      router.replace('/');
    }
  }, [user, segments]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="register" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="details/[id]" />
    </Stack>
  );
}

export default function RootLayout() {
  const [dbReady, setDbReady] = useState(false);

  useEffect(() => {
    initDatabase()
      .then(() => seedTestUsers())
      .then(() => setDbReady(true))
      .catch((e) => console.error("Erro ao inicializar o banco de dados:", e));
  }, []);

  if (!dbReady) {
    return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}><ActivityIndicator size="large" /></View>;
  }

  const content = (
    <AuthProvider>
      <RootLayoutNav />
    </AuthProvider>
  );

  if (Platform.OS === 'web') {
    return (
      <View style={webStyles.outer}>
        <View style={webStyles.phoneFrame}>{content}</View>
      </View>
    );
  }

  return content;
}

const webStyles = StyleSheet.create({
  outer: {
    flex: 1,
    backgroundColor: '#0B0F19',
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneFrame: {
    width: '100%',
    maxWidth: 430,
    height: '100%',
    maxHeight: 932,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#1E293B',
    borderRadius: 24,
  },
});