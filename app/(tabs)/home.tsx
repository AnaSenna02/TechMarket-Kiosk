import React, { useCallback, useState } from "react";
import {
  Button,
  StyleSheet,
  View,
  Text,
  FlatList,
  ActivityIndicator,
  Image,
} from "react-native";

import { router, useFocusEffect } from "expo-router";
import { supabase } from "../../lib/supabase";

interface Product {
  id: number;
  title: string;
  price: number;
  description: string;
  image: string;
  category?: string;
}

export default function ProductListScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Função assíncrona para buscar os produtos no Supabase.
  const fetchProducts = async () => {
    setLoading(true);
    try {
      // Aqui acontece a "mágica": chamamos o Supabase ...
      const { data, error: dbError } = await supabase
        .from("products") // ... dizendo de qual tabela ('products') ...
        .select(" *")
        .order("id", { ascending: true }); // ... e ordená-las por ID.

      // Se o Supabase retornar um erro, nós o lançamos para ser capturado pelo bloco 'catch'.
      if (dbError) throw dbError;
      // Se a busca for bem-sucedida, atualizamos o estado 'products' com os dados recebidos.
      setProducts(data || []);
      // Limpamos qualquer erro anterior.
      setError(null);
    } catch (err: any) {
      // Se qualquer erro ocorrer no bloco 'try', ele é capturado aqui.
      setError("Ocorreu um erro ao buscar os produtos.");
      console.error(err.message);
    } finally {
      // O bloco 'finally' sempre executa, com sucesso ou erro, garantindo que o loading termine.
      setLoading(false);

      // ... queremos selecionar todas as colunas ('*') ...
    }
  };

  useFocusEffect(
    useCallback(() => {
      fetchProducts();
    }, [])
  );

  // Renderização condicional: Mostra um spinner enquanto os dados estão sendo carregados.
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />{" "}
      </View>
    );
  }
  // Renderização condicional: Mostra uma mensagem de erro se a busca falhar.
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }
  function handleConf() {
    router.navigate("/explore");
  }
  // Renderização principal: quando tudo está pronto.
  return (
    <View style={styles.container}>
      <View
        style={{
          margin: 20,
          flexDirection: "row",
          justifyContent: "space-around",
        }}
      >
        <Button title="Controle" color={"#1771e7ff"} onPress={handleConf} />
      </View>
      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.productContainer}>
            {/* 0 componente Image carrega a imagem a partir da URL fornecida pelo banco. */}
            <Image source={{ uri: item.image }} style={styles.productImage} />
            <View style={styles.infoContainer}>
              {/* Exibimos o ID para facilitar a edição/deleção na outra tela. */}
              <Text style={styles.productTitle} numberOfLines={2}>
                ({item.id}){item.title}
              </Text>
              <Text style={styles.productPrice}>
                R$ {item.price.toFixed(2)}
              </Text>
            </View>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FCF8F8" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { color: "red", fontSize: 16 },
  productContainer: {
    flexDirection: "row",
    padding: 10,
    marginVertical: 8,
    marginHorizontal: 16,
    backgroundColor: "#FBEFEF",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  productImage: {
    width: 100,
    height: 100,
    resizeMode: "contain",
    marginRight: 10,
  },
  infoContainer: { flex: 1, justifyContent: "center" },
  productTitle: { fontSize: 16, fontWeight: "bold" },
  productPrice: { fontSize: 18, color: "#F5AFAF", marginTop: 8 },
});
