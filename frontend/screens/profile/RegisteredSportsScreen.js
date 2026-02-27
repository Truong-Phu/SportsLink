import React, { useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from "react-native";
import { getRegisteredSports, deleteRegisteredSport } from "../../Services/api";

const RegisteredSportsScreen = ({ navigation }) => {
  const [registeredSports, setRegisteredSports] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Lấy danh sách môn thể thao đã đăng ký khi màn hình được load
  const fetchRegisteredSports = async () => {
    setIsLoading(true);
    setError(null);

    try {
      const token = await AsyncStorage.getItem("userToken");
      console.log("Token từ AsyncStorage:", token); // Thêm log để kiểm tra token
      if (!token) {
        throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");
      }

      const response = await getRegisteredSports();
      if (response.error) {
        if (
          response.error.includes("Phiên đăng nhập đã hết hạn") ||
          response.error.includes("Token không hợp lệ")
        ) {
          Alert.alert("Lỗi", response.error, [
            { text: "OK", onPress: () => navigation.navigate("LoginScreen") },
          ]);
          return;
        }
        setError(response.error);
        setRegisteredSports([]);
      } else {
        console.log("Phản hồi từ API getRegisteredSports:", response); // Thêm log để kiểm tra phản hồi
        setRegisteredSports(response);
      }
    } catch (error) {
      console.error("Lỗi khi lấy danh sách môn thể thao đã đăng ký:", error);
      if (error.response) {
        const errorMessage = error.response.data.message || `Lỗi từ server: ${error.response.status}`;
        setError(errorMessage);
        if (error.response.status === 401) {
          Alert.alert("Lỗi", "Token không hợp lệ. Vui lòng đăng nhập lại.", [
            { text: "OK", onPress: () => navigation.navigate("LoginScreen") },
          ]);
          return;
        }
      } else if (error.request) {
        setError("Không thể kết nối đến server!");
      } else {
        setError(error.message || "Lỗi không xác định!");
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRegisteredSports();
  }, []);

  // Xử lý xóa môn thể thao
  const handleDeleteSport = (sportId) => {
    Alert.alert(
      "Xác nhận",
      "Bạn có chắc chắn muốn xóa môn thể thao này?",
      [
        {
          text: "Hủy",
          style: "cancel",
        },
        {
          text: "Xóa",
          onPress: async () => {
            try {
              const token = await AsyncStorage.getItem("userToken");
              console.log("Token từ AsyncStorage (delete):", token); // Thêm log để kiểm tra token
              if (!token) {
                throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");
              }

              const response = await deleteRegisteredSport(sportId);
              if (response.error) {
                if (
                  response.error.includes("Phiên đăng nhập đã hết hạn") ||
                  response.error.includes("Token không hợp lệ")
                ) {
                  Alert.alert("Lỗi", response.error, [
                    { text: "OK", onPress: () => navigation.navigate("LoginScreen") },
                  ]);
                  return;
                }
                Alert.alert("Lỗi", response.error);
                return;
              }

              // Cập nhật danh sách sau khi xóa
              setRegisteredSports(registeredSports.filter((sport) => sport.id !== sportId));
              Alert.alert("Thành công", "Đã xóa môn thể thao thành công!");
            } catch (error) {
              console.error("Lỗi khi xóa môn thể thao:", error);
              if (error.response) {
                const errorMessage = error.response.data.message || `Lỗi từ server: ${error.response.status}`;
                Alert.alert("Lỗi", errorMessage);
                if (error.response.status === 401) {
                  Alert.alert("Lỗi", "Token không hợp lệ. Vui lòng đăng nhập lại.", [
                    { text: "OK", onPress: () => navigation.navigate("LoginScreen") },
                  ]);
                  return;
                }
              } else if (error.request) {
                Alert.alert("Lỗi", "Không thể kết nối đến server!");
              } else {
                Alert.alert("Lỗi", error.message || "Lỗi không xác định!");
              }
            }
          },
        },
      ]
    );
  };

  // Hiển thị mỗi môn thể thao trong danh sách
  const renderSportItem = ({ item }) => (
    <View style={styles.sportItem}>
      <View style={styles.sportInfo}>
        <Text style={styles.sportName}>{item.name}</Text>
      </View>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteSport(item.id)}
      >
        <Text style={styles.deleteButtonText}>Xóa</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Danh sách môn thể thao đã đăng ký</Text>

      {isLoading ? (
        <ActivityIndicator size="large" color="#007bff" style={styles.loading} />
      ) : error ? (
        <Text style={styles.errorText}>Lỗi: {error}</Text>
      ) : registeredSports.length === 0 ? (
        <Text style={styles.emptyText}>Bạn chưa đăng ký môn thể thao nào!</Text>
      ) : (
        <FlatList
          data={registeredSports}
          renderItem={renderSportItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContainer}
        />
      )}

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>Quay lại</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#f8f9fa" },
  title: { fontSize: 24, fontWeight: "bold", marginBottom: 20, textAlign: "center" },
  listContainer: { paddingBottom: 20 },
  sportItem: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  sportInfo: { flex: 1 },
  sportName: { fontSize: 18, fontWeight: "bold", color: "#007bff" },
  deleteButton: {
    backgroundColor: "#dc3545",
    paddingVertical: 8,
    paddingHorizontal: 15,
    borderRadius: 5,
  },
  deleteButtonText: { color: "#fff", fontSize: 14, fontWeight: "bold" },
  loading: { marginVertical: 20 },
  errorText: { fontSize: 16, color: "red", textAlign: "center", marginVertical: 20 },
  emptyText: { fontSize: 16, color: "#6c757d", textAlign: "center", marginVertical: 20 },
  backText: { fontSize: 16, color: "#007bff", textAlign: "center", marginTop: 20 },
});

export default RegisteredSportsScreen;