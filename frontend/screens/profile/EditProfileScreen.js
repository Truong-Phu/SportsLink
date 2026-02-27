import React, { useState, useEffect } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, StyleSheet, ActivityIndicator } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { updateProfile } from "../../Services/api";
import { Picker } from '@react-native-picker/picker';

const EditProfileScreen = ({ navigation }) => {
  const [form, setForm] = useState({
    userName: "",
    age: "",
    gender: "",
    location: "",
  });
  const [userNameError, setUserNameError] = useState("");
  const [ageError, setAgeError] = useState("");
  const [genderError, setGenderError] = useState("");
  const [locationError, setLocationError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Lấy thông tin user từ AsyncStorage khi màn hình được load
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("user");
        if (storedUser) {
          const userData = JSON.parse(storedUser);
          setForm({
            userName: userData.userName || "",
            age: userData.age ? userData.age.toString() : "",
            gender: userData.gender || "",
            location: userData.location || "",
          });
        }
      } catch (error) {
        console.error("Lỗi khi lấy thông tin user:", error);
        Alert.alert("Lỗi", "Không thể tải thông tin hồ sơ!");
      }
    };
    fetchUser();
  }, []);

  // Hàm kiểm tra tuổi
  const isValidAge = (age) => {
    const ageNum = parseInt(age, 10);
    return !isNaN(ageNum) && ageNum >= 13 && ageNum <= 100;
  };

  // Hàm kiểm tra giới tính
  const isValidGender = (gender) => {
    const validGenders = ["Male", "Female"];
    return validGenders.includes(gender);
  };

  // Hàm xử lý cập nhật hồ sơ
  const handleUpdateProfile = () => {
    // Reset lỗi trước khi kiểm tra
    setUserNameError("");
    setAgeError("");
    setGenderError("");
    setLocationError("");
  
    let hasError = false;
  
    if (!form.userName) {
      setUserNameError("Vui lòng nhập tên đăng nhập!");
      hasError = true;
    }
  
    if (!form.age) {
      setAgeError("Vui lòng nhập tuổi!");
      hasError = true;
    } else if (!isValidAge(form.age)) {
      setAgeError("Tuổi phải là số và nằm trong khoảng từ 13 đến 100!");
      hasError = true;
    }
  
    if (!form.gender) {
      setGenderError("Vui lòng chọn giới tính!");
      hasError = true;
    } else if (!isValidGender(form.gender)) {
      setGenderError("Giới tính chỉ được là 'Male' hoặc 'Female'!");
      hasError = true;
    }
  
    if (!form.location) {
      setLocationError("Vui lòng nhập địa điểm!");
      hasError = true;
    }
  
    if (hasError) return;
  
    // Hiển thị thông báo xác nhận trước khi lưu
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
          onPress: async () => {
            setIsLoading(true);
            try {
              const response = await updateProfile({
                userName: form.userName,
                age: parseInt(form.age),
                gender: form.gender,
                location: form.location,
              });
  
              if (response.error) {
                // Xử lý lỗi token hết hạn hoặc không hợp lệ
                if (
                  response.error.includes("Phiên đăng nhập đã hết hạn") ||
                  response.error.includes("Token không hợp lệ")
                ) {
                  Alert.alert("Lỗi", response.error, [
                    { text: "OK", onPress: () => navigation.navigate("LoginScreen") },
                  ]);
                } else {
                  Alert.alert("Lỗi", response.error);
                }
                setIsLoading(false);
                return;
              }
  
              // Cập nhật thông tin user trong AsyncStorage
              const updatedUser = {
                ...JSON.parse(await AsyncStorage.getItem("user")),
                userName: form.userName,
                age: parseInt(form.age),
                gender: form.gender,
                location: form.location,
              };
              await AsyncStorage.setItem("user", JSON.stringify(updatedUser));
  
              Alert.alert("Thành công", "Hồ sơ đã được cập nhật thành công!", [
                { text: "OK", onPress: () => navigation.goBack() },
              ]);
              setIsLoading(false);
            } catch (error) {
              console.error("Lỗi khi cập nhật hồ sơ:", error);
              Alert.alert("Lỗi", "Có lỗi xảy ra. Vui lòng thử lại!");
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chỉnh sửa hồ sơ</Text>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Tên đăng nhập"
          value={form.userName}
          onChangeText={(text) => setForm({ ...form, userName: text })}
        />
        {userNameError ? <Text style={styles.errorText}>{userNameError}</Text> : null}
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Tuổi"
          keyboardType="numeric"
          value={form.age}
          onChangeText={(text) => setForm({ ...form, age: text })}
        />
        {ageError ? <Text style={styles.errorText}>{ageError}</Text> : null}
      </View>

      <View style={styles.inputContainer}>
        <View style={styles.pickerContainer}>
          <Picker
            selectedValue={form.gender}
            onValueChange={(itemValue) => setForm({ ...form, gender: itemValue })}
            style={styles.picker}
          >
            <Picker.Item label="Chọn giới tính" value="" color="#7F8C8D" />
            <Picker.Item label="Male" value="Male" color="#000" />
            <Picker.Item label="Female" value="Female" color="#000" />
          </Picker>
        </View>
        {genderError ? <Text style={styles.errorText}>{genderError}</Text> : null}
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          placeholder="Địa điểm"
          value={form.location}
          onChangeText={(text) => setForm({ ...form, location: text })}
        />
        {locationError ? <Text style={styles.errorText}>{locationError}</Text> : null}
      </View>

      <TouchableOpacity
        style={[styles.button, isLoading && styles.buttonDisabled]}
        onPress={handleUpdateProfile}
        disabled={isLoading}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Lưu</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.backText}>Quay lại</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F0F0F0",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 30,
    color: "#2C3E50",
  },
  inputContainer: {
    width: "80%",
    marginBottom: 15,
  },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    paddingHorizontal: 15,
    backgroundColor: "#fff",
    fontSize: 16,
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 5,
    backgroundColor: "#fff",
  },
  picker: { borderWidth: 1, borderColor: "#ccc", borderRadius: 5, backgroundColor: "#fff" },
  
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: 5,
  },
  button: {
    backgroundColor: "#3498DB",
    paddingVertical: 12,
    paddingHorizontal: 40,
    borderRadius: 25,
    width: "80%",
    alignItems: "center",
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: "#A9CCE3",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  backText: {
    marginTop: 15,
    color: "#3498DB",
    fontSize: 16,
  },
});

export default EditProfileScreen;