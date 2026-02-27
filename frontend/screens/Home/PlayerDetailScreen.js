import React, { useState, useEffect } from "react";
import { View, Text, Image, TouchableOpacity, Alert, ActivityIndicator, StyleSheet} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { sendFriendRequest } from "../../Services/api";

const API_BASE_URL = "http://172.12.0.99:5084"; // Địa chỉ backend của bạn

const PlayerDetailScreen = ({ route, navigation }) => {
  const { playerId } = route.params; // playerId là Guid (chuỗi)
  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);

  // Lấy thông tin chi tiết người chơi
  const fetchPlayerDetails = async () => {
    try {
      const token = await AsyncStorage.getItem("userToken"); 
      const response = await fetch(`${API_BASE_URL}/api/Player/details/${playerId}`, {
        method: "GET",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      if (response.ok) {
        setPlayer(data);
      } else {
        throw new Error(data.message || "Không thể tải thông tin người chơi.");
      }
    } catch (error) {
      Alert.alert("Lỗi", error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlayerDetails();
  }, []);

  // Gửi yêu cầu kết bạn
  const handleFriendRequest = async () => {
    Alert.alert(
      "Xác nhận",
      "Bạn có chắc chắn muốn gửi yêu cầu kết bạn?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "OK",
          onPress: async () => {
            try {
              const data = await sendFriendRequest(playerId);
              Alert.alert("Thành công", data.message);
            } catch (error) {
              Alert.alert("Lỗi", error.message);
            }
          },
        },
      ]
    );
  };

  // Mời tham gia sự kiện
  const handleInviteEvent = async () => {
    try {
      const token = await AsyncStorage.getItem("userToken"); // Sửa từ "token" thành "userToken"
      const response = await fetch(`${API_BASE_URL}/api/Player/invite-event`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          targetUserId: playerId,
          eventId: "some-event-id", // Thay bằng eventId thực tế từ logic của bạn
        }),
      });
      const data = await response.json();
      if (response.ok) {
        Alert.alert("Thành công", data.message || "Lời mời tham gia sự kiện đã được gửi!");
      } else {
        throw new Error(data.message || "Không thể gửi lời mời.");
      }
    } catch (error) {
      Alert.alert("Lỗi", error.message);
    }
  };

  // Chuyển hướng đến màn hình Chat
  const handleSendMessage = () => {
    navigation.navigate("Friends", { recipientId: playerId });
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#0000ff" />
      </View>
    );
  }

  if (!player) {
    return (
      <View style={styles.container}>
        <Text>Không tìm thấy thông tin người chơi.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: player.avatar || "https://via.placeholder.com/100" }}
        style={styles.avatar}
      />
      <Text style={styles.name}>{player.userName}</Text>
      <Text>Tuổi: {player.age}</Text>
      <Text>Giới tính: {player.gender}</Text>
      <Text>Vị trí: {player.location}</Text>
      <Text>Môn thể thao: {player.sport}</Text>

      <View style={styles.buttonContainer}>
        <TouchableOpacity style={styles.button} onPress={handleFriendRequest}>
          <Text style={styles.buttonText}>Kết bạn</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={handleInviteEvent}>
          <Text style={styles.buttonText}>Mời tham gia sự kiện</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={handleSendMessage}>
          <Text style={styles.buttonText}>Gửi tin nhắn</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#F0F0F0", 
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60, // Bo tròn ảnh đại diện
    marginBottom: 20,
    borderWidth: 2, // Viền cho ảnh đại diện
    borderColor: "#3498DB",
  },
  name: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2C3E50", // Màu chữ đẹp
    marginBottom: 10,
  },
  detailsText: {
    fontSize: 16,
    color: "#34495E",
    marginBottom: 5,
  },
  buttonContainer: {
    marginTop: 30,
    width: "100%",
    paddingHorizontal: 20,
  },
  button: {
    backgroundColor: "#3498DB", // Màu xanh nổi bật
    borderRadius: 8,
    marginVertical: 10,
    paddingVertical: 10,
  },
  buttonText: {
    textAlign: "center",
    fontSize: 16,
    fontWeight: "bold",
    color: "#fff",
  },
});

export default PlayerDetailScreen;