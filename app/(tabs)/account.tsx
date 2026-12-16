import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome5 } from '@expo/vector-icons';
import { useAuth } from '../../app/_layout'; // Importando nosso hook de autenticação
import { getRatingSummary, updateUserProfile } from '../../services/database';

export default function AccountScreen() {
  // 1. Pegamos os dados do usuário e a função signOut do nosso contexto global
  const { user, signOut } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [address, setAddress] = useState(user?.address ?? '');
  const [vehicle, setVehicle] = useState(user?.vehicle ?? '');
  const [role, setRole] = useState<'driver' | 'client'>(user?.role === 'client' ? 'client' : 'driver');
  const [saving, setSaving] = useState(false);
  const [ratingSummary, setRatingSummary] = useState<{ average: number; total: number }>({ average: 0, total: 0 });

  useEffect(() => {
    getRatingSummary()
      .then(setRatingSummary)
      .catch((error) => console.error('Erro ao carregar avaliações:', error));
  }, []);

  const handleSaveProfile = async () => {
    if (!user) return;
    if (!name.trim()) {
      Alert.alert('Erro', 'O nome não pode ficar vazio.');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile(user.id, {
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        vehicle: vehicle.trim(),
        role,
      });
      Alert.alert('Sucesso', 'Dados atualizados com sucesso!');
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      Alert.alert('Erro', 'Não foi possível atualizar os dados.');
    } finally {
      setSaving(false);
    }
  };

  // Função para confirmar e executar o logout
  const handleSignOut = () => {
    Alert.alert(
      "Sair da Conta",
      "Você tem certeza que deseja sair?",
      [
        {
          text: "Cancelar",
          style: "cancel"
        },
        { 
          text: "Sim, Sair", 
          onPress: () => signOut(), // 2. Chamamos a função signOut do contexto
          style: "destructive"
        }
      ]
    );
  };

  // Se, por algum motivo, o usuário não estiver disponível, não renderiza nada
  if (!user) {
    return null; 
  }

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>Minha Conta</Text>
      
      <ScrollView contentContainerStyle={styles.content}>
        <View>
          <View style={styles.userInfoCard}>
            <View style={styles.avatar}>
              <FontAwesome5 name="user-alt" size={40} color="#34D399" />
            </View>
            <View>
              <Text style={styles.userName}>{name || user.name}</Text>
              <Text style={styles.userEmail}>{user.email}</Text>
              <Text style={styles.userRole}>
                {role === 'client' ? 'Remetente' : 'Motorista'}
              </Text>
            </View>
          </View>

          <View style={styles.formCard}>
            <Text style={styles.sectionTitle}>Perfil ({role === 'client' ? 'Remetente' : 'Motorista'})</Text>
            <Text style={styles.label}>Tipo de perfil</Text>
            <View style={styles.roleRow}>
              <TouchableOpacity
                style={[styles.roleChip, role === 'driver' && styles.roleChipActive]}
                onPress={() => setRole('driver')}
              >
                <Text style={[styles.roleChipText, role === 'driver' && styles.roleChipTextActive]}>Motorista</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.roleChip, role === 'client' && styles.roleChipActive]}
                onPress={() => setRole('client')}
              >
                <Text style={[styles.roleChipText, role === 'client' && styles.roleChipTextActive]}>Remetente</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Nome</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Seu nome"
              placeholderTextColor="#718096"
            />
            <Text style={styles.label}>Telefone</Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={setPhone}
              placeholder="(00) 00000-0000"
              placeholderTextColor="#718096"
              keyboardType="phone-pad"
            />
            <Text style={styles.label}>{role === 'client' ? 'Endereço padrão (coleta/entrega)' : 'Endereço base'}</Text>
            <TextInput
              style={styles.input}
              value={address}
              onChangeText={setAddress}
              placeholder={role === 'client' ? 'Endereço principal para envios' : 'Cidade/base de operação'}
              placeholderTextColor="#718096"
            />
            {role === 'driver' && (
              <>
                <Text style={styles.label}>Veículo (opcional)</Text>
                <TextInput
                  style={styles.input}
                  value={vehicle}
                  onChangeText={setVehicle}
                  placeholder="Ex.: Fiorino branca - ABC1D23"
                  placeholderTextColor="#718096"
                />
              </>
            )}
            <TouchableOpacity
              style={styles.saveButton}
              onPress={handleSaveProfile}
              disabled={saving}
            >
              <Text style={styles.saveButtonText}>
                {saving ? 'Salvando...' : 'Salvar Alterações'}
              </Text>
            </TouchableOpacity>
          </View>
          <View style={styles.ratingCard}>
            <Text style={styles.sectionTitle}>Avaliações</Text>
            <Text style={styles.ratingValue}>
              {ratingSummary.total > 0 ? `${ratingSummary.average.toFixed(1)} / 5` : 'Sem avaliações'}
            </Text>
            <Text style={styles.ratingHint}>
              {ratingSummary.total > 0
                ? `${ratingSummary.total} avaliação(ões) • média simples (método estilo Uber/iFood)`
                : 'Após entregas concluídas, as notas 1-5 aparecem aqui.'}
            </Text>
          </View>
        </View>

        {/* Botão de Logout */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
          <FontAwesome5 name="sign-out-alt" size={20} color="#EF4444" />
          <Text style={styles.logoutButtonText}>Sair</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0F1E',
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    padding: 16,
  },
  content: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between', // Empurra o botão de logout para baixo
  },
  userInfoCard: {
    backgroundColor: '#1A202C',
    borderRadius: 12,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#2D3748',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 20,
  },
  userName: {
    color: 'white',
    fontSize: 22,
    fontWeight: 'bold',
  },
  userEmail: {
    color: '#A0AEC0',
    fontSize: 16,
    marginTop: 4,
  },
  userRole: {
    color: '#34D399',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 4,
  },
  formCard: {
    backgroundColor: '#1A202C',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
    gap: 8,
  },
  sectionTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  label: {
    color: '#A0AEC0',
    fontSize: 13,
  },
  input: {
    backgroundColor: '#2D3748',
    color: 'white',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
  },
  saveButton: {
    backgroundColor: '#34D399',
    borderRadius: 10,
    padding: 14,
    alignItems: 'center',
    marginTop: 8,
  },
  saveButtonText: {
    color: '#0A0F1E',
    fontSize: 15,
    fontWeight: 'bold',
  },
  roleRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 8,
  },
  roleChip: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#2D3748',
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#2D3748',
  },
  roleChipActive: {
    borderColor: '#34D399',
    backgroundColor: 'rgba(52, 211, 153, 0.12)',
  },
  roleChipText: {
    color: '#A0AEC0',
    fontWeight: '600',
  },
  roleChipTextActive: {
    color: '#34D399',
  },
  ratingCard: {
    backgroundColor: '#1A202C',
    borderRadius: 12,
    padding: 16,
    marginTop: 16,
  },
  ratingValue: {
    color: '#FBBF24',
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  ratingHint: {
    color: '#A0AEC0',
    fontSize: 13,
  },
  logoutButton: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)', // Fundo vermelho transparente
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#EF4444', // Borda vermelha
  },
  logoutButtonText: {
    color: '#EF4444',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
});