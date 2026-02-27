import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ActivityIndicator, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as jwtDecodeLib from "jwt-decode";
import { registerSport, getSports } from '../../Services/api';
import { Picker } from '@react-native-picker/picker';

const AddSport = ({ navigation }) => {
  const [selectedSport, setSelectedSport] = useState('');
  const [sportsList, setSportsList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState(null);

  // Kiểm tra trạng thái đăng nhập và lấy userId
  useEffect(() => {
    const checkToken = async () => {
      try {
        const token = await AsyncStorage.getItem("userToken");
        if (!token) {
          Alert.alert("Lỗi", "Vui lòng đăng nhập để tiếp tục!", [
            { text: "OK", onPress: () => navigation.navigate("LoginScreen") }
          ]);
          return;
        }

        const decodedToken = jwtDecodeLib.jwtDecode(token);
        const currentTime = Date.now() / 1000;
        if (decodedToken.exp < currentTime) {
          await AsyncStorage.removeItem("userToken");
          await AsyncStorage.removeItem("user");
          Alert.alert("Phiên đăng nhập đã hết hạn", "Vui lòng đăng nhập lại!", [
            { text: "OK", onPress: () => navigation.navigate("LoginScreen") }
          ]);
          return;
        }

        const storedUser = await AsyncStorage.getItem("user");
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setUserId(userData.userId);
        } else {
          Alert.alert("Lỗi", "Không thể lấy thông tin người dùng. Vui lòng đăng nhập lại!", [
            { text: "OK", onPress: () => navigation.navigate("LoginScreen") }
          ]);
        }
      } catch (error) {
        console.error("Lỗi khi kiểm tra token:", error);
        Alert.alert("Lỗi", "Không thể xác thực phiên đăng nhập. Vui lòng đăng nhập lại!", [
          { text: "OK", onPress: () => navigation.navigate("LoginScreen") }
        ]);
      }
    };
    checkToken();
  }, [navigation]);

  // Lấy danh sách môn thể thao từ API
  useEffect(() => {
    const fetchSports = async () => {
      try {
        setLoading(true);
        const sports = await getSports();
        console.log("Danh sách môn thể thao:", sports);
        setSportsList(sports);
        if (sports.length > 0) {
          setSelectedSport(''); // Không chọn mặc định, để hiển thị placeholder
        }
      } catch (error) {
        console.error("Lỗi khi lấy danh sách môn thể thao:", error);
        Alert.alert("Lỗi", "Không thể lấy danh sách môn thể thao. Vui lòng thử lại!");
      } finally {
        setLoading(false);
      }
    };
    fetchSports();
  }, []);

  const handleAddSport = async () => {
    if (!userId) {
      Alert.alert("Lỗi", "Không thể xác định người dùng. Vui lòng đăng nhập lại!");
      return;
    }

    if (!selectedSport) {
      Alert.alert("Lỗi", "Vui lòng chọn một môn thể thao!");
      return;
    }

    setLoading(true);
    try {
      const response = await registerSport({ userId, sport: selectedSport });
      if (response.success) {
        Alert.alert(
          "Xác nhận",
          "Bạn có chắc chắn muốn lưu thay đổi?",
          [
            {
              text: "Hủy",
              style: "cancel",
            },
            {
              text: "Lưu",
              onPress: () => {
                Alert.alert("Thành công", "Đã đăng ký");
                navigation.goBack();
              },
            },
          ]
        );
      } else if (response.alreadyRegistered) {
        Alert.alert("Thông báo", "Môn thể thao này đã đăng ký");
      }
    } catch (error) {
      console.error("Lỗi trong handleAddSport:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Thêm Môn Thể Thao</Text>
      {loading ? (
        <ActivityIndicator size="large" color="#3498DB" />
      ) : sportsList.length === 0 ? (
        <Text style={styles.errorText}>Không có môn thể thao nào để hiển thị.</Text>
      ) : (
        <>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={selectedSport}
              onValueChange={(itemValue) => setSelectedSport(itemValue)}
              style={styles.picker}
            >
              <Picker.Item label="Chọn môn thể thao" value="" color="#7F8C8D" />
              {sportsList.map((sport) => (
                <Picker.Item
                  key={sport.sportId}
                  label={sport.sportName}
                  value={sport.sportName}
                  color="#000"
                />
              ))}
            </Picker>
          </View>
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleAddSport}
            disabled={loading}
          >
            <Text style={styles.buttonText}>Thêm</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F0F0F0',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#2C3E50',
  },
  pickerContainer: {
    width: '80%',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 5,
    backgroundColor: '#fff',
    marginBottom: 20,
  },
  picker: { borderWidth: 1, borderColor: "#ccc", borderRadius: 5, backgroundColor: "#fff" },

  button: {
    backgroundColor: '#3498DB',
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
    width: '80%',
    alignItems: 'center',
  },
  buttonDisabled: {
    backgroundColor: '#A9CCE3',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorText: {
    color: 'red',
    fontSize: 16,
    textAlign: 'center',
  },
});

export default AddSport;