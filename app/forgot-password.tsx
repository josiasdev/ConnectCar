import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import tw from "twrnc";
import Logo from "../components/Logo/Logo";
import { findUserByEmail, resetPasswordByEmail } from "../services/database";

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleReset = async () => {
    setErrorMessage("");
    if (!email.trim() || !newPassword.trim()) {
      const msg = "Preencha o e-mail e a nova senha.";
      setErrorMessage(msg);
      Alert.alert("Erro", msg);
      return;
    }

    setLoading(true);
    try {
      const user = await findUserByEmail(email.trim());
      if (!user) {
        const msg = "Este e-mail não está cadastrado.";
        setErrorMessage(msg);
        Alert.alert("Não encontrado", msg);
        return;
      }

      await resetPasswordByEmail(email.trim(), newPassword);
      const successMsg = "Sua senha foi trocada com sucesso!";
      if (Platform.OS === "web") {
        window.alert(successMsg);
        router.replace("/");
      } else {
        Alert.alert("Sucesso", successMsg, [
          { text: "OK", onPress: () => router.replace("/") },
        ]);
      }
    } catch (error) {
      console.error("Erro ao recuperar acesso:", error);
      const msg = "Não foi possível redefinir a senha.";
      setErrorMessage(msg);
      Alert.alert("Erro", msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={tw`flex-1 justify-center items-center bg-[#0A0F1E] p-6`}>
      <Logo />
      <Text style={tw`text-white text-2xl font-bold mb-2`}>Recuperar Acesso</Text>
      <Text style={tw`text-gray-400 text-center mb-6`}>
        Informe seu e-mail cadastrado e defina uma nova senha.
      </Text>

      <View style={tw`w-full mb-4`}>
        <Text style={tw`text-white mb-1`}>E-mail:</Text>
        <TextInput
          style={tw`border border-gray-400 text-white p-3 rounded-lg`}
          value={email}
          onChangeText={setEmail}
          placeholder="Digite seu e-mail"
          placeholderTextColor="#aaa"
          keyboardType="email-address"
          autoCapitalize="none"
          editable={!loading}
        />
      </View>

      <View style={tw`w-full mb-6`}>
        <Text style={tw`text-white mb-1`}>Nova Senha:</Text>
        <TextInput
          style={tw`border border-gray-400 text-white p-3 rounded-lg`}
          value={newPassword}
          onChangeText={setNewPassword}
          placeholder="Digite a nova senha"
          placeholderTextColor="#aaa"
          secureTextEntry
          editable={!loading}
        />
      </View>

      {errorMessage ? (
        <Text style={tw`text-red-400 text-center mb-4`}>{errorMessage}</Text>
      ) : null}

      <TouchableOpacity
        style={tw.style(
          `w-full bg-green-500 p-3 rounded-lg flex-row justify-center items-center`,
          loading && "bg-green-800"
        )}
        onPress={handleReset}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={tw`text-white text-center text-lg font-semibold`}>
            Redefinir Senha
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={tw`p-4`}
        onPress={() => router.replace("/")}
        disabled={loading}
      >
        <Text style={tw`text-blue-300 text-center`}>Voltar para o Login</Text>
      </TouchableOpacity>
    </View>
  );
}
