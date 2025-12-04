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
import { supabase } from "../lib/supabase";
import { Product } from "../types/product";

export default function ShowcaseScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Função assíncrona para buscar os produtos no Supabase.
  const fetchProducts = async () => {
    setLoading(true);
    try {
      // Chamamos o Supabase para buscar todos os produtos
      const { data, error: dbError } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: true });

      if (dbError) throw dbError;
      setProducts(data || []);
      setError(null);
    } catch (err: any) {
      setError("Ocorreu um erro ao buscar os produtos.");
      console.error(err.message);
    } finally {
      setLoading(false);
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
        <ActivityIndicator size="large" color="#007AFF" />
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

  const handleLogout = () => {
    router.replace("/");
  };

  // Renderização principal: quando tudo está pronto.
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>📦 Catálogo de Produtos</Text>
        <Button title="Voltar" onPress={handleLogout} color="#dc3545" />
      </View>

      {products.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>Nenhum produto disponível</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.productContainer}>
              {/* Componente Image carrega a imagem a partir da URL fornecida pelo banco */}
              <Image
                source={{ uri: item.image }}
                style={styles.productImage}
              />
              <View style={styles.infoContainer}>
                <Text style={styles.productTitle} numberOfLines={2}>
                  {item.title}
                </Text>
                <Text style={styles.productDescription} numberOfLines={2}>
                  {item.description}
                </Text>
                <Text style={styles.productPrice}>
                  R$ {item.price.toFixed(2)}
                </Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8f8f8" },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#1771e7",
  },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { color: "red", fontSize: 16 },
  emptyText: { fontSize: 18, color: "#999" },
  productContainer: {
    flexDirection: "row",
    padding: 10,
    marginVertical: 8,
    marginHorizontal: 16,
    backgroundColor: "#ffffff",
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
  productTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 4 },
  productDescription: { fontSize: 12, color: "#666", marginBottom: 8 },
  productPrice: { fontSize: 18, color: "#2e8b57", fontWeight: "bold" },
});
