import React, { useCallback, useState } from "react";
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  Button,
  ScrollView,
  Alert,
  Keyboard,
  FlatList,
  Image,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
} from "react-native";
import { router, useFocusEffect } from "expo-router";
import { supabase } from "../lib/supabase";
import { Product } from "../types/product";

export default function AdminScreen() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Estados para cada campo do formulário
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");

  // Buscar produtos do Supabase
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const { data, error: dbError } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: true });

      if (dbError) throw dbError;
      setProducts(data || []);
      setError(null);
    } catch (err: any) {
      setError("Erro ao buscar produtos");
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

  // Limpar formulário
  const clearForm = () => {
    setTitle("");
    setPrice("");
    setDescription("");
    setImage("");
    setEditingId(null);
    Keyboard.dismiss();
  };

  // Abrir modal para novo produto
  const handleNewProduct = () => {
    clearForm();
    setShowFormModal(true);
  };

  // Editar produto
  const handleEditProduct = (product: Product) => {
    setEditingId(product.id);
    setTitle(product.title);
    setPrice(product.price.toString());
    setDescription(product.description);
    setImage(product.image);
    setShowFormModal(true);
  };

  // Salvar produto (adicionar ou atualizar)
  const handleSaveProduct = async () => {
    if (!title || !price || !description || !image) {
      Alert.alert("Atenção", "Preencha todos os campos.");
      return;
    }

    try {
      if (editingId) {
        // Atualizar produto existente
        const { error } = await supabase
          .from("products")
          .update({
            title,
            price: parseFloat(price),
            description,
            image,
          })
          .eq("id", editingId);

        if (error) throw error;
        Alert.alert("Sucesso", "Produto atualizado!");
      } else {
        // Adicionar novo produto
        const { error } = await supabase.from("products").insert([
          {
            title,
            price: parseFloat(price),
            description,
            image,
            category: "app-add",
          },
        ]);

        if (error) throw error;
        Alert.alert("Sucesso", "Produto adicionado!");
      }

      setShowFormModal(false);
      clearForm();
      fetchProducts();
    } catch (err: any) {
      Alert.alert("Erro", err.message);
    }
  };

  // Deletar produto
  const handleDeleteProduct = (id: number) => {
    Alert.alert(
      "Confirmar Exclusão",
      "Tem certeza que deseja deletar este produto?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Deletar",
          style: "destructive",
          onPress: async () => {
            try {
              const { error } = await supabase
                .from("products")
                .delete()
                .eq("id", id);

              if (error) throw error;
              Alert.alert("Sucesso", "Produto deletado!");
              fetchProducts();
            } catch (err: any) {
              Alert.alert("Erro", err.message);
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    router.replace("/");
  };

  if (loading && products.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#007AFF" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🔐 Gerenciamento</Text>
        <Button title="Sair" onPress={handleLogout} color="#dc3545" />
      </View>

      {/* Botão para novo produto */}
      <View style={styles.addButtonContainer}>
        <Button
          title="+ Adicionar Novo Produto"
          onPress={handleNewProduct}
          color="#1771e7"
        />
      </View>

      {/* Lista de produtos */}
      {products.length === 0 ? (
        <View style={styles.center}>
          <Text style={styles.emptyText}>Nenhum produto cadastrado</Text>
        </View>
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 16 }}
          renderItem={({ item }) => (
            <View style={styles.productCard}>
              <Image
                source={{ uri: item.image }}
                style={styles.productImage}
              />
              <View style={styles.productInfo}>
                <Text style={styles.productTitle}>{item.title}</Text>
                <Text style={styles.productDescription} numberOfLines={2}>
                  {item.description}
                </Text>
                <Text style={styles.productPrice}>
                  R$ {item.price.toFixed(2)}
                </Text>
              </View>
              <View style={styles.actionButtons}>
                <TouchableOpacity
                  style={styles.editButton}
                  onPress={() => handleEditProduct(item)}
                >
                  <Text style={styles.buttonText}>✏️ Editar</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeleteProduct(item.id)}
                >
                  <Text style={styles.buttonText}>🗑️ Deletar</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      )}

      {/* Modal para formulário */}
      <Modal
        visible={showFormModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowFormModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingId ? "Editar Produto" : "Novo Produto"}
              </Text>
              <TouchableOpacity onPress={() => setShowFormModal(false)}>
                <Text style={styles.closeButton}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.form}
              keyboardShouldPersistTaps="handled"
            >
              <TextInput
                style={styles.input}
                placeholder="Título do Produto"
                value={title}
                onChangeText={setTitle}
              />
              <TextInput
                style={styles.input}
                placeholder="Preço"
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
              />
              <TextInput
                style={[styles.input, { height: 80, textAlignVertical: "top" }]}
                placeholder="Descrição"
                value={description}
                onChangeText={setDescription}
                multiline
              />
              <TextInput
                style={styles.input}
                placeholder="URL da Imagem"
                value={image}
                onChangeText={setImage}
                keyboardType="url"
                autoCapitalize="none"
              />

              <View style={styles.buttonContainer}>
                <Button
                  title="Salvar"
                  onPress={handleSaveProduct}
                  color="#1771e7"
                />
                <Button
                  title="Cancelar"
                  onPress={() => setShowFormModal(false)}
                  color="gray"
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FCF8F8",
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    backgroundColor: "#FBEFEF",
    borderBottomWidth: 1,
    borderBottomColor: "#F5AFAF",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#e60000",
  },
  addButtonContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyText: {
    fontSize: 18,
    color: "#999",
  },
  productCard: {
     backgroundColor: "#FBEFEF",
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
    flexDirection: "row",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.22,
    shadowRadius: 2.22,
    elevation: 3,
  },
  productImage: {
    width: 80,
    height: 80,
    resizeMode: "contain",
    marginRight: 12,
  },
  productInfo: {
    flex: 1,
  },
  productTitle: {
    fontSize: 15,
    fontWeight: "bold",
    marginBottom: 4,
  },
  productDescription: {
    fontSize: 12,
    color: "#666",
    marginBottom: 6,
  },
  productPrice: {
    fontSize: 14,
    color: "#F5AFAF",
    fontWeight: "bold",
  },
  actionButtons: {
    justifyContent: "center",
    gap: 8,
  },
  editButton: {
    backgroundColor: "#ff8c00",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
  },
  deleteButton: {
    backgroundColor: "#dc3545",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 4,
  },
  buttonText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "bold",
    textAlign: "center",
  },
  // Modal Styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: "#fff",
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  closeButton: {
    fontSize: 28,
    color: "#999",
  },
  form: {
    padding: 16,
  },
  input: {
    backgroundColor: "#f9f9f9",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    fontSize: 14,
  },
  buttonContainer: {
    gap: 10,
    marginTop: 10,
  },
});
