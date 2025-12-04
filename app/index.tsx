import React, { useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Alert,
  Keyboard,
  TouchableWithoutFeedback,
  Image,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { router } from "expo-router";

export default function LoginScreen() {
  const [password, setPassword] = useState("");

  const ADMIN_PASSWORD = "1234"; // Senha fixa para acesso admin

  const handleClientAccess = () => {
    // Acesso direto ao modo cliente (vitrine)
    router.replace("/CatalogoProdutos");
  };

  const handleAdminAccess = () => {
    // Solicita a senha para acesso ao modo admin
    if (password === ADMIN_PASSWORD) {
      router.replace("/admin");
      setPassword(""); // Limpa a senha após acesso bem-sucedido
    } else {
      Alert.alert("Acesso Negado", "Senha de administrador incorreta.");
      setPassword("");
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>

        <View style={styles.content}>
          <View style={styles.logoWrap}>
            <Image source={require("../assets/images/logo.png")} style={styles.logo} />
            <Text style={styles.slogan}>Sua loja de perfumaria!</Text>

          </View>

          <View style={styles.actionsWrap}>
            <View style={[styles.buttonSection, styles.pillCard]}>
            <Text style={styles.text}>Produtos</Text>
              <TouchableOpacity style={styles.clientButton} onPress={handleClientAccess} activeOpacity={0.85}>
                <Text style={styles.clientButtonText}>VER VITRINE</Text>
              </TouchableOpacity>
            </View>

            <View style={[styles.buttonSection, styles.pillCard]}>
              <TextInput
                style={styles.passwordInput}
                placeholder="Senha de gerente"
                placeholderTextColor="#aaa"
                secureTextEntry={true}
                value={password}
                onChangeText={setPassword}
                editable={true}
                returnKeyType="done"
                onSubmitEditing={handleAdminAccess}
                accessibilityLabel="Campo de senha do gerente"
              />
              <TouchableOpacity style={styles.adminButton} onPress={handleAdminAccess} activeOpacity={0.85} accessibilityLabel="Acessar gerenciamento">
                <Text style={styles.adminButtonText}>ACESSAR GERENCIAMENTO</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2025 TechMarket Solutions</Text>
        </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FCF8F8",
    justifyContent: "space-between",
    paddingHorizontal: 20,
  },
  header: {
    marginTop: 60,
    marginBottom: 40,
    alignItems: "center",
  },

  text: {
    fontSize: 15,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  title: {
    fontSize: 48,
    fontWeight: "bold",
    color: "#e60000",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 18,
    color: "#666",
    fontWeight: "600",
  },
  content: {
    flex: 1,
    justifyContent: "center",
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#333",
    textAlign: "center",
  },
  buttonSection: {
    backgroundColor: "#FBEFEF",
    borderRadius: 12,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  modeLabel: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#333",
  },
  modeDescription: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
    lineHeight: 20,
  },
  passwordInput: {
    backgroundColor: "#F9DFDF",
    borderWidth: 1,
    borderColor: "#F5AFAF",
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  /* logo and layout helpers */
  logoWrap: {
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  logo: {
    width: 160,
    height: 160,
    resizeMode: "contain",
  },
  slogan: {
    marginTop: 8,
    color: "#666",
  },
  actionsWrap: {
    marginBottom: 40,
    gap: 12,
  },
  pillCard: {
    borderRadius: 30,
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginHorizontal: 12,
  },
  clientButton: {
    backgroundColor: "#F5AFAF",
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: "center",
    width: "100%",
  },
  clientButtonText: {
    color: "#4a2a2a",
    fontWeight: "700",
    fontSize: 16,
  },
  adminButton: {
    backgroundColor: "#F5AFAF",
    paddingVertical: 16,
    borderRadius: 30,
    alignItems: "center",
    width: "100%",
  },
  adminButtonText: {
    color: "#4a2a2a",
    fontWeight: "700",
    fontSize: 15,
  },
  divider: {
    textAlign: "center",
    color: "#999",
    fontSize: 16,
    fontWeight: "bold",
    marginVertical: 10,
  },
  footer: {
    paddingBottom: 39,
    alignItems: "center",
  },
  footerText: {
    fontSize: 12,
    color: "#999",
  },
});
