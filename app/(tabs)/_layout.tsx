import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons'; // Biblioteca de ícones

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Oculta o título no topo de cada tela
        tabBarActiveTintColor: '#34D399', // Cor do ícone ativo (verde menta)
        tabBarInactiveTintColor: '#A0AEC0', // Cor do ícone inativo (cinza)
        tabBarShowLabel: true,
        tabBarStyle: {
          backgroundColor: '#1A202C', // Cor de fundo da barra de abas
          borderTopWidth: 0, // Remove a linha superior
          height: 64,
          paddingBottom: 8,
          paddingTop: 6,
        },
      }}
    >
      <Tabs.Screen
        name="dashboard"
        options={{
          title: 'Início',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="speedometer-outline" size={size ?? 22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: 'Pedidos',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="cube-outline" size={size ?? 22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="details/[id]"
        options={{
          title: 'Detalhes',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="information-circle-outline" size={size ?? 22} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="account"
        options={{
          title: 'Conta',
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-outline" size={size ?? 22} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="chat/[orderId]"
        options={{
          href: null,
          title: 'Chat',
        }}
      />
    </Tabs>
  );
}