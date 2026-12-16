import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Modal,
  TextInput,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import { SafeAreaView } from 'react-native-safe-area-context';

import { Link, useFocusEffect } from 'expo-router';

import { FontAwesome5 } from '@expo/vector-icons';

import { getOrders, addOrder } from '../../services/database';

import { Order, OrderPayload } from '../../types/order'; // Certifique-se que o caminho está correto

import { OrderCard } from '../../components/OrderCard/OrderCard'; // Certifique-se que o caminho está correto
import { useAuth } from '../../app/_layout';

import { GeocodePlace, searchPlaces } from '../../services/geocoding';

// Função para formatar a data como YYYY-MM-DD

const formatDate = (date: Date) => date.toISOString().split('T')[0];

const SEARCH_DEBOUNCE_MS = 400;
const MIN_QUERY_LENGTH = 3;

interface AddressSearchFieldProps {
  placeholder: string;
  value: string;
  selected: boolean;
  onChangeText: (text: string) => void;
  onSelectPlace: (place: GeocodePlace) => void;
}

function AddressSearchField({
  placeholder,
  value,
  selected,
  onChangeText,
  onSelectPlace,
}: AddressSearchFieldProps) {
  const [suggestions, setSuggestions] = useState<GeocodePlace[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const query = value.trim();
    if (selected || query.length < MIN_QUERY_LENGTH) {
      return;
    }

    let cancelled = false;

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await searchPlaces(query, { limit: 5 });
        if (cancelled) return;
        setSuggestions(results);
        setError(
          results.length === 0 ? 'Nenhum endereço encontrado. Você pode digitar manualmente.' : null
        );
      } catch {
        if (cancelled) return;
        setSuggestions([]);
        setError('Busca indisponível. Continue digitando o endereço manualmente.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [value, selected]);

  const query = value.trim();
  const showSuggestions =
    focused &&
    !selected &&
    query.length >= MIN_QUERY_LENGTH &&
    (loading || suggestions.length > 0 || error !== null);

  const handleChangeText = (text: string) => {
    setSuggestions([]);
    setError(null);
    setLoading(false);
    onChangeText(text);
  };

  return (
    <View style={styles.addressField}>
      <TextInput
        placeholder={placeholder}
        placeholderTextColor="#999"
        style={[styles.input, styles.addressInput]}
        value={value}
        onChangeText={handleChangeText}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        autoCapitalize="words"
        autoCorrect={false}
      />

      {selected && <Text style={styles.fieldHint}>Coordenadas confirmadas ✓</Text>}

      {showSuggestions && (
        <View style={styles.suggestions}>
          {loading && <ActivityIndicator color="#34D399" style={styles.suggestionLoading} />}
          {!loading && error && <Text style={styles.fieldError}>{error}</Text>}
          {!loading &&
            suggestions.map((place, index) => (
              <TouchableOpacity
                key={`${place.lat}-${place.lng}-${index}`}
                style={styles.suggestionItem}
                onPressIn={() => {
                  onSelectPlace(place);
                  setSuggestions([]);
                  setError(null);
                  setLoading(false);
                  setFocused(false);
                }}>
                <Text style={styles.suggestionLabel} numberOfLines={1}>
                  {place.label}
                </Text>
                <Text style={styles.suggestionAddress} numberOfLines={2}>
                  {place.address}
                </Text>
              </TouchableOpacity>
            ))}
        </View>
      )}
    </View>
  );
}

export default function OrdersScreen() {
  const { user } = useAuth();
  const isDriver = user?.role !== 'client';
  const [orders, setOrders] = useState<Order[]>([]);

  const [loading, setLoading] = useState(true);

  const [selectedDate, setSelectedDate] = useState(new Date());

  // Lógica para o seletor de datas

  const [dates] = useState<Date[]>(() => {
    const today = new Date();
    return Array.from({ length: 15 }, (_, i) => {
      const newDate = new Date(today);
      newDate.setDate(today.getDate() + (i - 7));
      return newDate;
    });
  });

  const loadOrders = useCallback(async () => {
    setLoading(true);

    try {
      const dateString = formatDate(selectedDate);

      const localOrders = await getOrders(dateString);

      setOrders(localOrders);
    } catch (error) {
      console.error('Falha ao carregar pedidos', error);
    } finally {
      setLoading(false);
    }
  }, [selectedDate]);

  useFocusEffect(
    useCallback(() => {
      loadOrders();
    }, [loadOrders])
  );

  // Estados e lógica para o modal de criação

  const [isModalVisible, setModalVisible] = useState(false);

  const [customerName, setCustomerName] = useState('');

  const [pickupAddress, setPickupAddress] = useState('');

  const [dropoffAddress, setDropoffAddress] = useState('');

  const [pickupPlace, setPickupPlace] = useState<GeocodePlace | null>(null);

  const [dropoffPlace, setDropoffPlace] = useState<GeocodePlace | null>(null);

  const [searchQuery, setSearchQuery] = useState('');

  const filteredOrders = orders.filter((order) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const hay =
      `${order.payload.customer_name} ${order.payload.pickup_address} ${order.payload.dropoff_address}`.toLowerCase();
    return hay.includes(q);
  });

  const handleCreateOrder = async () => {
    if (!customerName || !pickupPlace || !dropoffPlace) {
      Alert.alert(
        'Atenção',
        'Informe o cliente e selecione as sugestões de endereço de coleta e entrega.'
      );

      return;
    }

    try {
      const orderId = `ORD-${Date.now()}`;

      const payload: OrderPayload = {
        customer_name: customerName,

        pickup_address: pickupPlace.address,

        dropoff_address: dropoffPlace.address,

        pickup_lat: pickupPlace.lat,
        pickup_lng: pickupPlace.lng,

        dropoff_lat: dropoffPlace.lat,
        dropoff_lng: dropoffPlace.lng,
      };

      await addOrder(orderId, payload, formatDate(selectedDate));

      Alert.alert('Sucesso!', 'Rota cadastrada com sucesso.');

      setModalVisible(false);

      setCustomerName('');

      setPickupAddress('');

      setDropoffAddress('');

      setPickupPlace(null);

      setDropoffPlace(null);

      loadOrders();
    } catch (e) {
      console.error('Erro ao criar pedido:', e);

      Alert.alert('Erro', 'Não foi possível criar o pedido.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Seletor de Datas */}

      <View style={styles.dateSelectorContainer}>
        <FlatList
          horizontal
          data={dates}
          keyExtractor={(item) => item.toISOString()}
          renderItem={({ item }) => {
            const isSelected = formatDate(item) === formatDate(selectedDate);

            return (
              <TouchableOpacity
                onPress={() => setSelectedDate(item)}
                style={[styles.dateButton, isSelected && styles.dateButtonSelected]}>
                <Text style={[styles.dayText, isSelected && styles.selectedText]}>
                  {item
                    .toLocaleDateString('pt-BR', { weekday: 'short' })
                    .toUpperCase()
                    .replace('.', '')}
                </Text>

                <Text style={[styles.dateText, isSelected && styles.selectedText]}>
                  {item.getDate()}
                </Text>
              </TouchableOpacity>
            );
          }}
          showsHorizontalScrollIndicator={false}
          // Para centralizar a data de hoje ao iniciar

          initialScrollIndex={7}
          getItemLayout={(data, index) => ({ length: 70, offset: 70 * index, index })}
        />
      </View>

      {/* Busca de rotas (origem/destino/cliente) */}
      <View style={styles.searchContainer}>
        <TextInput
          placeholder="Buscar por origem, destino ou cliente..."
          placeholderTextColor="#718096"
          style={styles.searchInput}
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>

      {/* Lista de Pedidos */}

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      ) : (
        <FlatList
          data={filteredOrders}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Link href={{ pathname: '/details/[id]', params: { id: item.id } }} asChild>
              <TouchableOpacity>
                <OrderCard order={item} />
              </TouchableOpacity>
            </Link>
          )}
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={{ color: '#A0AEC0' }}>
                {searchQuery.trim()
                  ? 'Nenhuma rota encontrada para a busca.'
                  : 'Nenhum pedido para esta data.'}
              </Text>
            </View>
          }
          contentContainerStyle={{ paddingTop: 10, paddingBottom: 100 }}
        />
      )}

      {/* Botão Flutuante (FAB) */}
      {isDriver && (
        <TouchableOpacity style={styles.fab} onPress={() => setModalVisible(true)}>
          <FontAwesome5 name="plus" size={20} color="white" />
        </TouchableOpacity>
      )}

      {/* ----- INÍCIO DO CÓDIGO DO MODAL ----- */}

      <Modal
        visible={isModalVisible}
        onRequestClose={() => setModalVisible(false)}
        transparent={true}
        animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Cadastrar Rota</Text>

            <TextInput
              placeholder="Nome do Cliente"
              placeholderTextColor="#999"
              style={styles.input}
              value={customerName}
              onChangeText={setCustomerName}
            />

            <AddressSearchField
              placeholder="Endereço de Coleta"
              value={pickupAddress}
              selected={pickupPlace !== null}
              onChangeText={(text) => {
                setPickupAddress(text);
                setPickupPlace(null);
              }}
              onSelectPlace={(place) => {
                setPickupAddress(place.address);
                setPickupPlace(place);
              }}
            />

            <AddressSearchField
              placeholder="Endereço de Entrega"
              value={dropoffAddress}
              selected={dropoffPlace !== null}
              onChangeText={(text) => {
                setDropoffAddress(text);
                setDropoffPlace(null);
              }}
              onSelectPlace={(place) => {
                setDropoffAddress(place.address);
                setDropoffPlace(place);
              }}
            />

            <TouchableOpacity style={styles.button} onPress={handleCreateOrder}>
              <Text style={styles.buttonText}>Salvar Pedido</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, styles.buttonClose]}
              onPress={() => setModalVisible(false)}>
              <Text style={styles.buttonText}>Cancelar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

// Estilos

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0F1E' },

  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  dateSelectorContainer: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1A202C',
  },

  dateButton: {
    backgroundColor: 'transparent',
    paddingVertical: 10,
    marginHorizontal: 5,
    borderRadius: 8,
    alignItems: 'center',
    width: 60,
  },

  dateButtonSelected: { backgroundColor: '#34D399', borderRadius: 24 },

  dayText: { color: '#A0AEC0', fontSize: 12, marginBottom: 4 },

  dateText: { color: 'white', fontWeight: 'bold', fontSize: 18 },

  selectedText: { color: '#1A202C' },

  fab: {
    position: 'absolute',
    width: 60,
    height: 60,
    alignItems: 'center',
    justifyContent: 'center',
    right: 20,
    bottom: 20,
    backgroundColor: '#34D399',
    borderRadius: 30,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.3,
    shadowRadius: 5,
  },

  // Estilos do Modal

  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)',
  },

  modalContent: {
    width: '90%',
    backgroundColor: '#1A202C',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },

  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 20, color: 'white' },

  input: {
    width: '100%',
    backgroundColor: '#2D3748',
    color: 'white',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },
  addressField: { width: '100%', marginBottom: 15 },
  addressInput: { marginBottom: 0 },
  fieldHint: { color: '#34D399', fontSize: 12, marginTop: 4 },
  suggestions: {
    backgroundColor: '#2D3748',
    borderRadius: 8,
    marginTop: 6,
    overflow: 'hidden',
  },
  suggestionLoading: { paddingVertical: 10 },
  fieldError: { color: '#FBD38D', fontSize: 12, padding: 10 },
  suggestionItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#1A202C',
  },
  suggestionLabel: { color: 'white', fontSize: 14, fontWeight: '600' },
  suggestionAddress: { color: '#A0AEC0', fontSize: 12, marginTop: 2 },
  searchContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  searchInput: {
    backgroundColor: '#1A202C',
    color: 'white',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#2D3748',
  },

  button: {
    backgroundColor: '#34D399',
    borderRadius: 8,
    padding: 15,
    elevation: 2,
    width: '100%',
    alignItems: 'center',
  },

  buttonClose: { backgroundColor: '#EF4444', marginTop: 10 },

  buttonText: { color: 'white', fontWeight: 'bold', textAlign: 'center' },
});
