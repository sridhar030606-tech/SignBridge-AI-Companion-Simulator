import React, { useState, useEffect } from "react";
import { View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity, Alert } from "react-native";
import { useHistoryStore } from "../store/historyStore";
import HistoryCard from "../components/HistoryCard";
import { HistoryRepository } from "../database/repositories/HistoryRepository";

export const HistoryScreen: React.FC = () => {
  const historyRecords = useHistoryStore((state) => state.historyRecords);
  const setHistoryRecords = useHistoryStore((state) => state.setHistoryRecords);
  const clearHistoryState = useHistoryStore((state) => state.clearHistory);
  
  const [searchQuery, setSearchQuery] = useState<string>("");

  useEffect(() => {
    const loadHistory = async () => {
      const records = await HistoryRepository.getAll();
      setHistoryRecords(records);
    };
    loadHistory();
  }, [setHistoryRecords]);

  const handleDeleteItem = async (id: number) => {
    await HistoryRepository.delete(id);
    const updated = await HistoryRepository.getAll();
    setHistoryRecords(updated);
  };

  const handleWipeDb = async () => {
    Alert.alert(
      "Wipe History Logs",
      "Are you sure you want to delete all offline history logs? This action is permanent.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Wipe All",
          style: "destructive",
          onPress: async () => {
            await HistoryRepository.clearAll();
            clearHistoryState();
          },
        },
      ]
    );
  };

  const filteredHistory = historyRecords.filter(
    (item) =>
      item.translation.toLowerCase().includes(searchQuery.toLowerCase())
  );


  return (
    <View style={styles.container}>
      {/* Search and Wipe header */}
      <View style={styles.header}>
        <TextInput
          style={styles.searchBar}
          placeholder="Search sqlite history logs..."
          placeholderTextColor="#475569"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        <TouchableOpacity style={styles.wipeBtn} onPress={handleWipeDb}>
          <Text style={styles.wipeBtnText}>Wipe DB</Text>
        </TouchableOpacity>
      </View>

      {/* History List */}
      <FlatList
        data={filteredHistory}
        keyExtractor={(item) => (item.id || 0).toString()}
        renderItem={({ item }) => {
          const mappedItem = {
            id: item.id || 0,
            gesture: "SIGN",
            translation: item.translation,
            confidence: item.confidence,
            created_at: item.created_at || new Date().toISOString()
          };
          return <HistoryCard item={mappedItem} onDelete={handleDeleteItem} />;
        }}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No matching translations found.</Text>
            <Text style={styles.emptySub}>History events will be recorded here when using camera mode.</Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#020617",
    padding: 16,
  },
  header: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 16,
  },
  searchBar: {
    flex: 1,
    height: 40,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "#1e293b",
    borderRadius: 8,
    paddingHorizontal: 12,
    color: "#f8fafc",
    fontSize: 12,
  },
  wipeBtn: {
    backgroundColor: "rgba(244, 63, 94, 0.15)",
    borderWidth: 1,
    borderColor: "#f43f5e",
    borderRadius: 8,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  wipeBtnText: {
    color: "#f43f5e",
    fontSize: 12,
    fontWeight: "bold",
  },
  listContainer: {
    paddingBottom: 24,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 80,
  },
  emptyText: {
    color: "#64748b",
    fontSize: 14,
    fontWeight: "600",
  },
  emptySub: {
    color: "#475569",
    fontSize: 11,
    textAlign: "center",
    marginTop: 4,
    paddingHorizontal: 32,
  },
});

export default HistoryScreen;
