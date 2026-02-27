import axios from "axios";
import AsyncStorage from '@react-native-async-storage/async-storage'; 
import * as jwtDecodeLib from "jwt-decode";
const API_BASE_URL = "http://172.12.0.99:5084"; 

//api hồ sơsơ

export const registerUser = async (userData) => {
  try {
    const response = await axios.post(`${API_BASE_URL}/api/users/register`, userData, {
      headers: { "Content-Type": "application/json" },
    });

    return response.data;
  } catch (error) {
    console.error(" Lỗi đăng ký:", error);
    return { error: error.response?.data?.message || "Đăng ký thất bại!" };
  }
};

export const loginUser = async (email, password) => {
  console.log("Bắt đầu loginUser, gửi yêu cầu đến:", `${API_BASE_URL}/api/users/login`);
  console.log("Dữ liệu gửi đi:", { email, password });

  try {
    const response = await axios.post(`${API_BASE_URL}/api/users/login`, { email, password });
    console.log("Phản hồi từ server:", response.data);

    if (response.data.token) {
      await AsyncStorage.setItem("userToken", response.data.token);
      const userData = {
        userId: response.data.user.userId, 
        email: response.data.user.email,
        userName: response.data.user.userName,
        age: response.data.user.age,
        gender: response.data.user.gender,
        avatar: response.data.user.avatar,
        location: response.data.user.location,
      };
      await AsyncStorage.setItem("user", JSON.stringify(userData));
      console.log("Đã lưu token và user vào AsyncStorage:", userData);
    }

    return response.data;
  } catch (error) {
    console.error(" Lỗi đăng nhập:", error);
    if (error.response) {
      console.log("Phản hồi từ backend (lỗi):", error.response.data);
      return { error: error.response.data.message || `Lỗi từ server: ${error.response.status}` };
    } else if (error.request) {
      console.log("Không nhận được phản hồi từ server:", error.request);
      return { error: "Không thể kết nối đến server!" };
    } else {
      console.log("Lỗi khác:", error.message);
      return { error: "Đăng nhập thất bại!" };
    }
  }
};

export const getPlayersBySport = async (sport) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    console.log("Token:", token);
    if (!token) {
      console.error(" Không tìm thấy token trong AsyncStorage");
      throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");
    }

    const apiUrl = `${API_BASE_URL}/api/Player/${encodeURIComponent(sport)}`;
    console.log("Calling API:", apiUrl);
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const data = await response.json();
    console.log("API Response:", data);

    if (!response.ok) {
      console.warn(" API trả về lỗi:", data);
      if (data?.message?.includes("Không có người chơi nào đăng ký môn này")) {
        return []; 
      }
      throw new Error(data.message || "Lỗi từ server");
    }

    return Array.isArray(data) ? data : []; 
  } catch (error) {
    console.error(" Lỗi khi gọi API:", error.message);
    return []; 
  }
};


export const registerSport = async (playerSport) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) {
      console.error(" Không tìm thấy token trong AsyncStorage");
      return { success: false }; // Không trả về lỗi chi tiết
    }

    const response = await fetch(`${API_BASE_URL}/api/Player/register`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(playerSport),
    });

    const data = await response.json();
    console.log("Phản hồi từ API registerSport:", data);

    if (!response.ok) {
      console.warn(" API trả về lỗi:", data.message);
      if (data.message === "Người dùng đã đăng ký môn thể thao này!") {
        return { success: false, alreadyRegistered: true };
      }
      return { success: false, error: data.message || "Lỗi không xác định" };
    }

    return { success: true, data }; // Trả về dữ liệu nếu thành công
  } catch (error) {
    console.error(" Lỗi khi đăng ký môn thể thao:", error.message);
    return { success: false }; // Không trả về lỗi chi tiết, chỉ trả về trạng thái thất bại
  }
};


export const logoutUser = async () => {
  try {
    // Xóa dữ liệu local
    await AsyncStorage.removeItem("userToken"); 
    await AsyncStorage.removeItem("user");
    console.log("✅ Đăng xuất thành công!");
    return { success: true, message: "Đăng xuất thành công." };
  } catch (error) {
    console.error(" Lỗi khi đăng xuất:", error);
    throw error;
  }
};

// API: Tab khám phá

export const getEvents = async () => {
  try {
    const token = await AsyncStorage.getItem("userToken"); 
    if (!token) throw new Error("Không tìm thấy token");

    const response = await axios.get(`${API_BASE_URL}/api/events`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy sự kiện:", error);
    throw error;
  }
};

export const createEvent = async (eventData) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    if (!eventData.eventName || !eventData.location || !eventData.matchFormat || !eventData.sportId) {
      throw new Error("Vui lòng nhập đầy đủ thông tin sự kiện!");
    }
    if (eventData.maxParticipants <= 0) {
      throw new Error("Số người tối đa phải lớn hơn 0!");
    }

    const response = await fetch(`${API_BASE_URL}/api/events`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(eventData),
    });

    const data = await response.json();
    if (!response.ok) throw new Error(data.message || "Lỗi từ server!");
    return data;
  } catch (error) {
    console.error("Lỗi khi tạo sự kiện:", error.message);
    throw new Error(error.message || "Không thể tạo sự kiện!");
  }
};

export const getEventById = async (eventId) => {
  try {
    const token = await AsyncStorage.getItem("userToken"); 
    if (!token) throw new Error("Không tìm thấy token");

    const response = await axios.get(`${API_BASE_URL}/api/events/${eventId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy chi tiết sự kiện:", error);
    throw error;
  }
};

export const updateEvent = async (eventId, eventData) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    console.log("Token gửi đi (updateEvent):", token);
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    if (!eventData.eventName || !eventData.location || !eventData.matchFormat) {
      throw new Error("Vui lòng nhập đầy đủ thông tin sự kiện!");
    }

    const response = await axios.put(`${API_BASE_URL}/api/events/${eventId}`, eventData, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.data;
  } catch (error) {
    console.error("Lỗi khi cập nhật sự kiện:", error.response?.data || error.message);
    throw new Error(error.response?.data?.message || "Không thể cập nhật sự kiện!");
  }
};

export const deleteEvent = async (eventId) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    console.log("Token gửi đi (deleteEvent):", token);
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    const response = await axios.delete(`${API_BASE_URL}/api/events/${eventId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    return response.data;
  } catch (error) {
    console.error("Lỗi khi xóa sự kiện:", error.response?.data || error.message);
    throw new Error(error.response?.data?.message || "Không thể xóa sự kiện!");
  }
};

export const joinEvent = async (eventId) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    console.log("Token gửi đi (joinEvent):", token);
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    const response = await axios.post(
      `${API_BASE_URL}/api/events/${eventId}/join`,
      {},
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return response.data;
  } catch (error) {
    console.error("Lỗi khi tham gia sự kiện:", error.response?.data || error.message);
    throw new Error(error.response?.data?.message || "Không thể tham gia sự kiện!");
  }
};

export const leaveEvent = async (eventId) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) {
      console.log("Không tìm thấy token!");
      return { success: false, message: "Không tìm thấy token!" };
    }

    const response = await fetch(`${API_BASE_URL}/api/events/${eventId}/leave`, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    const result = await response.json();
    if (response.ok) {
      console.log("Rời sự kiện thành công:", result.message);
      return { success: true, message: result.message, eventId: result.eventId };
    } else {
      console.log("Lỗi khi rời sự kiện:", result.message);
      return { success: false, message: result.message };
    }
  } catch (error) {
    console.error("Lỗi kết nối:", error);
    return { success: false, message: "Lỗi kết nối tới server!" };
  }
};

export const getSports = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/api/Sports`);
    console.log("Dữ liệu nhận được:", response.data);
    return response.data;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách môn thể thao:", error.response?.data || error.message);
    throw error;
  }
};

export const sendFriendRequest = async (targetUserId) => {
  const token = await AsyncStorage.getItem("userToken"); // Sửa: Sử dụng key "userToken"
  const response = await fetch(`${API_BASE_URL}/api/Player/friend-request`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ targetUserId }),
  });
  return response.json();
};

export const inviteToEvent = async (targetUserId, eventId) => {
  const token = await AsyncStorage.getItem("userToken"); // Sửa: Sử dụng key "userToken"
  const response = await fetch(`${API_BASE_URL}/api/Player/invite-event`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ targetUserId, eventId }),
  });
  return response.json();
};

export const getFriends = async () => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");
    console.log("Token gửi đi (getFriends):", token);

    const decodedToken = jwtDecodeLib.jwtDecode(token);
    console.log("Decoded token:", decodedToken);
    const currentTime = Date.now() / 1000;
    if (decodedToken.exp < currentTime) {
      await AsyncStorage.removeItem("userToken");
      await AsyncStorage.removeItem("user");
      throw new Error("Token đã hết hạn, vui lòng đăng nhập lại!");
    }

    const response = await fetch(`${API_BASE_URL}/api/friends`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    const text = await response.text();
    console.log("Phản hồi từ backend (getFriends):", text);
    let data = JSON.parse(text);
    if (!response.ok) {
      throw new Error(data.message || `Lỗi từ server: ${response.status}`);
    }
    return data;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách bạn bè:", error);
    throw error;
  }
};

export const searchFriends = async (keyword) => {
  try {
    const token = await AsyncStorage.getItem("userToken"); 
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    const response = await fetch(`${API_BASE_URL}/api/friends/search?keyword=${encodeURIComponent(keyword)}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const text = await response.text();
    console.log("Phản hồi từ backend (searchFriends):", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Phản hồi không phải JSON: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.message || `Lỗi từ server: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Lỗi khi tìm kiếm bạn bè:", error);
    throw error;
  }
};

export const getConversations = async () => {
  try {
    const token = await AsyncStorage.getItem("userToken"); 
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    const response = await fetch(`${API_BASE_URL}/api/friends/conversations`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const text = await response.text();
    console.log("Phản hồi từ backend (getConversations):", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Phản hồi không phải JSON: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.message || `Lỗi từ server: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách hội thoại:", error);
    throw error;
  }
};

export const getConversation = async (conversationId) => {
  try {
    const token = await AsyncStorage.getItem("userToken"); 
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    const response = await fetch(`${API_BASE_URL}/api/friends/conversations/${conversationId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const text = await response.text();
    console.log("Phản hồi từ backend (getConversation):", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Phản hồi không phải JSON: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.message || `Lỗi từ server: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Lỗi khi lấy chi tiết hội thoại:", error);
    throw error;
  }
};

// Gửi tin nhắn
export const sendMessage = async (conversationId, content, type) => {
  try {
    const token = await AsyncStorage.getItem("userToken"); 
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    const response = await fetch(`${API_BASE_URL}/api/friends/conversations/${conversationId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ content, type }),
    });

    const text = await response.text();
    console.log("Phản hồi từ backend (sendMessage):", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Phản hồi không phải JSON: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.message || `Lỗi từ server: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Lỗi khi gửi tin nhắn:", error);
    throw error;
  }
};

export const deleteConversation = async (conversationId) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    console.log("Token gửi đi (deleteConversation):", token);

    const response = await fetch(`${API_BASE_URL}/api/friends/conversations/${conversationId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const text = await response.text();
    console.log("Phản hồi từ backend (deleteConversation):", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Phản hồi không phải JSON: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.message || `Lỗi từ server: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Lỗi khi xóa hội thoại:", error);
    throw error;
  }
};

// Tab Thông báo

export const getNotifications = async () => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    const response = await fetch(`${API_BASE_URL}/api/notifications`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const text = await response.text();
    console.log("Phản hồi từ backend (getNotifications):", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Phản hồi không phải JSON: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.message || `Lỗi từ server: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Lỗi khi lấy danh sách thông báo:", error);
    throw error;
  }
};

export const getNotificationDetails = async (notificationId) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    const response = await fetch(`${API_BASE_URL}/api/notifications/${notificationId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const text = await response.text();
    console.log("Phản hồi từ backend (getNotificationDetails):", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Phản hồi không phải JSON: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.message || `Lỗi từ server: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Lỗi khi lấy chi tiết thông báo:", error);
    throw error;
  }
};

// Sơ đồ 3: Tương tác với thông báo (Chấp nhận/Từ chối yêu cầu kết bạn)
export const respondToNotification = async (notificationId, action) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    const response = await fetch(`${API_BASE_URL}/api/notifications/${notificationId}/respond`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action }),
    });

    const text = await response.text();
    console.log("Phản hồi từ backend (respondToNotification):", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Phản hồi không phải JSON: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.message || `Lỗi từ server: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Lỗi khi tương tác với thông báo:", error);
    throw error;
  }
}

export const deleteNotification = async (notificationId) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    const response = await fetch(`${API_BASE_URL}/api/notifications/${notificationId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const text = await response.text();
    console.log("Phản hồi từ backend (deleteNotification):", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Phản hồi không phải JSON: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.message || `Lỗi từ server: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Lỗi khi xóa thông báo:", error);
    throw error;
  }
};


export const deleteAllNotifications = async () => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    const response = await fetch(`${API_BASE_URL}/api/notifications/delete-all`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const text = await response.text();
    console.log("Phản hồi từ backend (deleteAllNotifications):", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Phản hồi không phải JSON: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.message || `Lỗi từ server: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Lỗi khi xóa tất cả thông báo:", error);
    throw error;
  }
};

// Sơ đồ 5: Đánh dấu tất cả thông báo là đã đọc
export const markAllNotificationsAsRead = async () => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");

    const response = await fetch(`${API_BASE_URL}/api/notifications/mark-all-read`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });

    const text = await response.text();
    console.log("Phản hồi từ backend (markAllNotificationsAsRead):", text);

    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error(`Phản hồi không phải JSON: ${text}`);
    }

    if (!response.ok) {
      throw new Error(data.message || `Lỗi từ server: ${response.status}`);
    }

    return data;
  } catch (error) {
    console.error("Lỗi khi đánh dấu tất cả thông báo là đã đọc:", error);
    throw error;
  }
};

  // API cập nhật hồ sơ
  export const updateProfile = async (profileData) => {
    try {
      const token = await AsyncStorage.getItem("userToken");
      if (!token) {
        throw new Error("Không tìm thấy token, vui lòng đăng nhập lại!");
      }
  
      const response = await axios.post(
        `${API_BASE_URL}/api/users/update-profile`,
        profileData,
        {
          headers: {
            "Authorization": `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );
  
      console.log("Phản hồi từ API updateProfile:", response.data);
      return response.data;
    } catch (error) {
      console.error(" Lỗi khi cập nhật hồ sơ:", error);
      if (error.response) {
        console.log("Phản hồi từ backend (updateProfile):", error.response.data);
        return { error: error.response.data.message || "Lỗi không xác định từ server!" };
      }
      return { error: "Không thể kết nối đến server!" };
    }
  };

// API lấy danh sách môn thể thao
export const getSportsList = async () => {
  try {
    const userToken = await AsyncStorage.getItem("userToken");
    if (!userToken) {
      return { error: "Bạn chưa đăng nhập!" };
    }

    const response = await axios.get(`${API_BASE_URL}/api/sports`, {
      headers: {
        Authorization: `Bearer ${userToken}`,
      },
    });

    return response.data;
  } catch (error) {
    console.error(" Lỗi khi lấy danh sách môn thể thao:", error);
    if (error.response) {
      console.log("Phản hồi từ backend (getSportsList):", error.response.data);
      return { error: error.response.data.message || `Lỗi từ server: ${error.response.status}` };
    } else if (error.request) {
      console.log("Không nhận được phản hồi từ server:", error.request);
      return { error: "Không thể kết nối đến server!" };
    } else {
      console.log("Lỗi khác:", error.message);
      return { error: "Yêu cầu lấy danh sách môn thể thao thất bại!" };
    }
  }
};

export const getRegisteredSports = async () => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) {
      return { error: "Không tìm thấy token, vui lòng đăng nhập lại!" };
    }

    // Kiểm tra token có hợp lệ và chưa hết hạn không
    try {
      const decodedToken = jwtDecodeLib.jwtDecode(token);
      const currentTime = Date.now() / 1000;
      if (decodedToken.exp < currentTime) {
        await AsyncStorage.removeItem("userToken");
        await AsyncStorage.removeItem("user");
        return { error: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại!" };
      }
    } catch (decodeError) {
      console.error("Lỗi khi giải mã token:", decodeError);
      return { error: "Token không hợp lệ, vui lòng đăng nhập lại!" };
    }

    const response = await axios.get(`${API_BASE_URL}/api/users/registered-sports`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    console.log("Phản hồi từ API getRegisteredSports:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Lỗi khi lấy danh sách môn thể thao đã đăng ký:", error);
    if (error.response) {
      console.log("Phản hồi từ backend (getRegisteredSports):", error.response.data);
      return { error: error.response.data.message || "Lỗi không xác định từ server!" };
    }
    return { error: "Không thể kết nối đến server!" };
  }
};

export const deleteRegisteredSport = async (sportId) => {
  try {
    const token = await AsyncStorage.getItem("userToken");
    if (!token) {
      return { error: "Không tìm thấy token, vui lòng đăng nhập lại!" };
    }

    // Kiểm tra token có hợp lệ và chưa hết hạn không
    try {
      const decodedToken = jwtDecodeLib.jwtDecode(token);
      const currentTime = Date.now() / 1000;
      if (decodedToken.exp < currentTime) {
        await AsyncStorage.removeItem("userToken");
        await AsyncStorage.removeItem("user");
        return { error: "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại!" };
      }
    } catch (decodeError) {
      console.error("Lỗi khi giải mã token:", decodeError);
      return { error: "Token không hợp lệ, vui lòng đăng nhập lại!" };
    }

    const response = await axios.delete(`${API_BASE_URL}/api/users/registered-sports/${sportId}`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    console.log("Phản hồi từ API deleteRegisteredSport:", response.data);
    return response.data;
  } catch (error) {
    console.error("❌ Lỗi khi xóa môn thể thao:", error);
    if (error.response) {
      console.log("Phản hồi từ backend (deleteRegisteredSport):", error.response.data);
      return { error: error.response.data.message || "Lỗi không xác định từ server!" };
    }
    return { error: "Không thể kết nối đến server!" };
  }
};