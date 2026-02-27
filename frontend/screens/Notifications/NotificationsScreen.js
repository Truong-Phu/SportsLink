import React, { useState, useEffect } from "react";
import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet } from "react-native";
import { getNotifications, deleteNotification, deleteAllNotifications, markAllNotificationsAsRead } from "../../Services/api";

const NotificationsScreen = ({ navigation }) => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      const data = await getNotifications();
      setNotifications(data);
    } catch (error) {
      Alert.alert("Lỗi", "Không thể tải danh sách thông báo!");
    }
  };

  const handleDeleteNotification = async (notificationId) => {
    Alert.alert(
      "Xác nhận",
      "Bạn có chắc chắn muốn xóa thông báo này?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteNotification(notificationId);
              setNotifications(notifications.filter(n => n.notificationId !== notificationId));
              Alert.alert("Thành công", "Thông báo đã được xóa.");
            } catch (error) {
              Alert.alert("Lỗi", "Không thể xóa thông báo!");
            }
          },
        },
      ]
    );
  };

  const handleDeleteAllNotifications = async () => {
    Alert.alert(
      "Xác nhận",
      "Bạn có chắc chắn muốn xóa tất cả thông báo?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: async () => {
            try {
              await deleteAllNotifications();
              setNotifications([]);
              Alert.alert("Thành công", "Tất cả thông báo đã được xóa.");
            } catch (error) {
              Alert.alert("Lỗi", "Không thể xóa tất cả thông báo!");
            }
          },
        },
      ]
    );
  };

  const handleMarkAllAsRead = async () => {
    Alert.alert(
      "Xác nhận",
      "Bạn có chắc chắn muốn đánh dấu tất cả thông báo là đã đọc?",
      [
        { text: "Hủy", style: "cancel" },
        {
          text: "Xác nhận",
          onPress: async () => {
            try {
              await markAllNotificationsAsRead();
              setNotifications(notifications.map(n => ({ ...n, isRead: true })));
              Alert.alert("Thành công", "Tất cả thông báo đã được đánh dấu là đã đọc.");
            } catch (error) {
              Alert.alert("Lỗi", "Không thể đánh dấu tất cả thông báo là đã đọc!");
            }
          },
        },
      ]
    );
  };

  const renderNotification = ({ item }) => (
    <TouchableOpacity
      style={[styles.notificationItem, item.isRead ? styles.read : styles.unread]}
      onPress={() => navigation.navigate("NotificationDetails", { notificationId: item.notificationId })}
    >
      <Text style={styles.notificationContent}>{item.content}</Text>
      <Text style={styles.notificationTime}>{new Date(item.createdAt).toLocaleString()}</Text>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDeleteNotification(item.notificationId)}
      >
        <Text style={styles.deleteButtonText}>Xóa</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Thông báo</Text>
        {notifications.length > 0 && (
          <View style={styles.headerButtons}>
            <TouchableOpacity style={styles.headerButton} onPress={handleMarkAllAsRead}>
              <Text style={styles.headerButtonText}>Đánh dấu tất cả đã đọc</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.headerButton} onPress={handleDeleteAllNotifications}>
              <Text style={styles.headerButtonText}>Xóa tất cả</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
      {notifications.length === 0 ? (
        <Text style={styles.emptyText}>Bạn chưa có thông báo nào</Text>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotification}
          keyExtractor={(item) => item.notificationId}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  title: { fontSize: 24, fontWeight: "bold" },
  headerButtons: { flexDirection: "row" },
  headerButton: { marginLeft: 10 },
  headerButtonText: { color: "#007bff", fontSize: 16 },
  notificationItem: { padding: 15, marginBottom: 10, borderRadius: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  read: { backgroundColor: "#f0f0f0" },
  unread: { backgroundColor: "#e0f7fa" },
  notificationContent: { fontSize: 16, flex: 1 },
  notificationTime: { fontSize: 12, color: "#666", marginLeft: 10 },
  deleteButton: { backgroundColor: "#ff4444", padding: 5, borderRadius: 5 },
  deleteButtonText: { color: "#fff", fontSize: 12 },
  emptyText: { textAlign: "center", marginTop: 20, fontSize: 16, color: "#666" },
});

export default NotificationsScreen;