import React, { useState, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Alert, FlatList } from "react-native";
import { getEventById, updateEvent, deleteEvent, joinEvent, leaveEvent } from "../../Services/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import jwtDecode from "jwt-decode";

const EventDetailScreen = ({ route, navigation }) => {
  const { eventId } = route.params;
  const [event, setEvent] = useState(null);
  const [userId, setUserId] = useState(null);
  const [isParticipant, setIsParticipant] = useState(false);

  const fetchEventData = async () => {
    try {
      const user = await AsyncStorage.getItem("user");
      let currentUserId;

      if (user) {
        const parsedUser = JSON.parse(user);
        currentUserId = parsedUser.userId;
        if (!currentUserId) {
          const token = await AsyncStorage.getItem("userToken");
          if (token) {
            const decodedToken = jwtDecode(token);
            currentUserId = decodedToken.nameid;
            const updatedUser = { ...parsedUser, userId: currentUserId };
            await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
          } else {
            throw new Error("Không tìm thấy token trong AsyncStorage!");
          }
        }
      } else {
        const token = await AsyncStorage.getItem("userToken");
        if (token) {
          const decodedToken = jwtDecode(token);
          currentUserId = decodedToken.nameid;
          await AsyncStorage.setItem("user", JSON.stringify({ userId: currentUserId }));
        } else {
          throw new Error("Không tìm thấy token trong AsyncStorage!");
        }
      }

      setUserId(currentUserId);

      const data = await getEventById(eventId);
      console.log("Dữ liệu sự kiện từ API:", data);
      console.log("Participants:", data.participants);
      setEvent(data);

      console.log("ID người dùng:", currentUserId);

      const isJoined = data.participants?.some(participant =>
        String(participant.userId).toLowerCase() === String(currentUserId).toLowerCase()
      ) || false;
      console.log("Người dùng đã tham gia:", isJoined);
      setIsParticipant(isJoined);
    } catch (error) {
      Alert.alert("Lỗi", "Không thể tải chi tiết sự kiện.");
      console.error("Lỗi khi lấy dữ liệu sự kiện:", error);
    }
  };

  useEffect(() => {
    fetchEventData();
    const unsubscribe = navigation.addListener("focus", fetchEventData);
    return unsubscribe;
  }, [eventId, navigation]);

  // Thêm hàm handleViewPlayerDetails
  const handleViewPlayerDetails = (userId) => {
    console.log("Chuyển hướng đến chi tiết người chơi với userId:", userId);
    navigation.navigate("Home", { screen: "PlayerDetail", params: { userId },
    });
  };

  const handleEditEvent = () => {
    if (event.organizerId !== userId) {
      Alert.alert("Lỗi", "Bạn không có quyền chỉnh sửa sự kiện này.");
      return;
    }
    navigation.navigate("EditEventScreen", { event });
  };

  const handleDeleteEvent = async () => {
    if (event.organizerId !== userId) {
      Alert.alert("Lỗi", "Bạn không có quyền xóa sự kiện này.");
      return;
    }
    Alert.alert("Xác nhận", "Bạn có chắc chắn muốn xóa sự kiện này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        onPress: async () => {
          try {
            await deleteEvent(eventId);
            Alert.alert("Thành công", "Sự kiện đã được xóa!");
            navigation.goBack();
          } catch (error) {
            Alert.alert("Lỗi", "Không thể xóa sự kiện.");
          }
        },
      },
    ]);
  };

  const handleJoinEvent = async () => {
    try {
      if (event.participants && event.participants.length >= event.maxParticipants) {
        Alert.alert("Thông báo", "Sự kiện đã đủ người tham gia!");
        return;
      }
      const response = await joinEvent(eventId);
      console.log("Phản hồi từ joinEvent:", response);
      Alert.alert("Thành công", "Bạn đã tham gia sự kiện!");
      await fetchEventData();
    } catch (error) {
      Alert.alert("Lỗi", error.message || "Không thể tham gia sự kiện!");
    }
  };

  const handleLeaveEvent = async () => {
    try {
      const response = await leaveEvent(eventId);
      console.log("Phản hồi từ leaveEvent:", response);
      Alert.alert("Thành công", "Bạn đã hủy tham gia sự kiện!");
      await fetchEventData();
    } catch (error) {
      Alert.alert("Lỗi", error.message || "Không thể hủy tham gia sự kiện!");
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!event) return <Text>Đang tải...</Text>;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>{event.eventName}</Text>
      <Text style={styles.info}> Môn: {event.sportName}</Text>
      <Text style={styles.info}>📍 {event.location}</Text>
      <Text style={styles.info}>⏰ {formatDate(event.eventDate)}</Text>
      <Text style={styles.info}>👥 Tối đa: {event.maxParticipants} người</Text>
      <Text style={styles.info}>
        👥 Hiện tại: {event.participants?.length || 0}/{event.maxParticipants} người
      </Text>
      <Text style={styles.info}>
        Thể thức: {event.matchFormat === "daily" ? "Trận đấu thường ngày" : "Đấu giải"}
      </Text>

      <Text style={styles.sectionTitle}>Danh sách người tham gia:</Text>
      <FlatList
        data={event.participants}
        keyExtractor={(item) => item.userId.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.participantItem}
            onPress={() => handleViewPlayerDetails(item.userId)}
          >
            <Text style={styles.participant}>{item.userName}</Text>
          </TouchableOpacity>
        )}
        ListEmptyComponent={<Text style={styles.noParticipants}>Chưa có người tham gia.</Text>}
      />

      <TouchableOpacity
        style={isParticipant ? styles.leaveButton : styles.joinButton}
        onPress={isParticipant ? handleLeaveEvent : handleJoinEvent}
      >
        <Text style={styles.buttonText}>{isParticipant ? "Hủy tham gia" : "Tham gia"}</Text>
      </TouchableOpacity>

      {event.organizerId === userId && (
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.editButton} onPress={handleEditEvent}>
            <Text style={styles.buttonText}>Chỉnh sửa</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.deleteButton} onPress={handleDeleteEvent}>
            <Text style={styles.buttonText}>Xóa</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: "#f9f9f9" },
  title: { fontSize: 20, fontWeight: "bold", marginBottom: 10 },
  info: { fontSize: 16, color: "gray", marginBottom: 5 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginTop: 20, marginBottom: 10 },
  participantItem: { padding: 5 },
  participant: { fontSize: 16, color: "#007bff" },
  noParticipants: { fontSize: 16, color: "gray", textAlign: "center" },
  buttonContainer: { flexDirection: "row", justifyContent: "space-between", marginTop: 20 },
  editButton: { backgroundColor: "#007bff", padding: 10, borderRadius: 5, flex: 1, marginRight: 5 },
  deleteButton: { backgroundColor: "#dc3545", padding: 10, borderRadius: 5, flex: 1, marginLeft: 5 },
  joinButton: { backgroundColor: "#28a745", padding: 10, borderRadius: 5, marginTop: 20 },
  leaveButton: { backgroundColor: "#dc3545", padding: 10, borderRadius: 5, marginTop: 20 },
  buttonText: { color: "#fff", fontWeight: "bold", textAlign: "center" },
});

export default EventDetailScreen;