import React, { useState, useEffect } from "react";
import { 
  View, 
  Text, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  ActivityIndicator,
  KeyboardAvoidingView,
  ScrollView,
  Platform
} from "react-native";
import { useRouter } from "expo-router";
import tw from "twrnc";
import Logo from "../components/Logo/Logo";

import {addUser } from "../services/database";
import { UserRole } from "../types/user";

const RegisterScreen = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<UserRole>("driver");
  const [loading, setLoading] = useState(false);

  const router = useRouter();


  const handleRegister = async () => {

    if (!name || !email || !password) {
      Alert.alert("Erro", "Por favor, preencha todos os campos.");
      return;
    }

    setLoading(true);
    try {
      await addUser(name, email, password, role);
      if (Platform.OS === "web") {
        window.alert("Usuário cadastrado com sucesso!");
        router.replace("/");
      } else {
        Alert.alert("Sucesso", "Usuário cadastrado com sucesso!",
          [{ text: "OK", onPress: () => router.replace("/")}]
        );
      }
    } catch (error: any) {
      console.error(error);
      if (error.message.includes("UNIQUE constraint failed")) {
        Alert.alert("Erro no Cadastro", "Este e-mail já está em uso.");
      } else {
        Alert.alert("Erro no Cadastro", "Não foi possível salvar os dados localmente.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (

    <KeyboardAvoidingView
      behavior={"padding"}
      keyboardVerticalOffset={20}
      style={tw`flex-1 bg-gray-500`}
    >
      
      <ScrollView
        contentContainerStyle={tw`flex-grow justify-center items-center p-6`}
        keyboardShouldPersistTaps="handled"
      >

      <Logo/>
      <Text style={tw`text-white text-2xl font-bold mb-6`}>ConnectCar</Text>

      <View style={tw`w-full mb-4`}>
        <Text style={tw`text-white mb-2`}>Nome:</Text>
        <TextInput
          style={tw`w-full h-12 bg-gray-800 text-white px-4 rounded-lg`}
          value={name}
          onChangeText={setName}
          placeholder="Digite seu nome"
          placeholderTextColor="#aaa"
          editable={!loading}
        />
      </View>

      <View style={tw`w-full mb-4`}>
        <Text style={tw`text-white mb-2`}>Email:</Text>
        <TextInput
          style={tw`w-full h-12 bg-gray-800 text-white px-4 rounded-lg`}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          placeholder="Digite seu email"
          placeholderTextColor="#aaa"
          editable={!loading}
        />
      </View>

      <View style={tw`w-full mb-6`}>
        <Text style={tw`text-white mb-2`}>Senha:</Text>
        <TextInput
          style={tw`w-full h-12 bg-gray-800 text-white px-4 rounded-lg`}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="Digite sua senha"
          placeholderTextColor="#aaa"
          editable={!loading}
        />
      </View>

      <View style={tw`w-full mb-5`}>
        <Text style={tw`text-white mb-2`}>Perfil:</Text>
        <View style={tw`flex-row gap-3`}>
          <TouchableOpacity
            style={tw.style(
              `flex-1 p-3 rounded-lg border`,
              role === "driver"
                ? "bg-green-600 border-green-400"
                : "bg-gray-800 border-gray-600"
            )}
            onPress={() => setRole("driver")}
            disabled={loading}
          >
            <Text style={tw`text-white text-center font-semibold`}>
              Motorista
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={tw.style(
              `flex-1 p-3 rounded-lg border`,
              role === "client"
                ? "bg-green-600 border-green-400"
                : "bg-gray-800 border-gray-600"
            )}
            onPress={() => setRole("client")}
            disabled={loading}
          >
            <Text style={tw`text-white text-center font-semibold`}>
              Remetente
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <TouchableOpacity
        style={tw.style(
          `w-full bg-green-500 p-3 rounded-lg flex-row justify-center items-center`,
          loading && "bg-green-800"
        )}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={tw`text-white text-center text-lg font-semibold`}>
            Cadastrar
          </Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity
        style={tw`p-4`}
        onPress={() => router.replace("/")}
        disabled={loading}
      >
        <Text style={tw`text-blue-300 text-center`}>
          Já tem uma conta? Faça Login
        </Text>
      </TouchableOpacity>
      </ScrollView>
      </KeyboardAvoidingView>
  );
};

export default RegisterScreen;