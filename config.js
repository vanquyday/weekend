/* =========================================================
   FILE CẤU HÌNH: anh chỉ cần sửa file này.
   Sửa chữ trong dấu "..." rồi lưu lại. Giữ nguyên dấu phẩy.
   ========================================================= */
window.CONFIG = {
  colors: {
    cream: "#fff6ea", pink: "#ffc2d6", rose: "#e8497a",
    lilac: "#ddccff", white: "#ffffff", ink: "#4a2c4f"
  },

  // Số lần né/đánh lừa ở mỗi màn trước khi bắt được (0 = không né)
  difficulty: { invite: 3, day: 2, time: 3, place: 4, food: 4, ending: 3 },
  missesBeforeMercy: 3,   // chạm hụt ngần này lần thì các thẻ đứng yên

  sound: true,

  // Dán link Web app của Google Apps Script vào đây (xem README).
  // Link này cũng dùng để đọc danh sách từ Sheet.
  // Để trống thì không tự gửi, chỉ có nút "Gửi thiệp cho anh".
  sendUrl: "https://script.google.com/macros/s/AKfycbyBSNqj3DfuqWNQ_rYiSwLGuMpKNZhg7Y3c-7Rau64HmDHXH2nyJulUK-N32FYH3KhJfw/exec",

  dates: {
    // Để trống [] thì game tự lấy các ngày cuối tuần sắp tới.
    // Muốn tự đặt: custom: ["Thứ Bảy 12/12", "Chủ Nhật 13/12"],
    custom: [],
    weekdays: [6, 0],     // 5 = Thứ Sáu, 6 = Thứ Bảy, 0 = Chủ Nhật
    count: 4
  },

  invite: {
    title: "Alo alo! Cuối tuần này em có lịch chưa?",
    busy: "Có, nhưng chưa biết đi đâu 🥺",   // nút chạy trốn
    free: "Không có, anh lên lịch đi 😼",    // nút đồng ý ngay
    taunts: ["Ơ, bấm nút kia cơ mà!", "Hụt rồi nhé 😝", "Mèo bảo là không được!"]
  },

  day: {
    title: "Em rảnh hôm nào?",
    hint: "Bắt lấy một ngày trên lịch nhé",
    win: "Ồ! Em bắt được ngày hẹn rồi à? Giỏi đấy!",
    taunts: ["Ngày này đang ngại 🙈", "Ơ, tờ lịch bay mất rồi!", "Suýt nữa thì được!"]
  },

  time: {
    title: "Mấy giờ anh qua đón?",
    hint: "Đồng hồ hôm nay hơi tăng động",
    win: "Chốt giờ! Anh sẽ đến đúng hẹn, còn em thì… cố nhé 😆",
    options: ["08:00", "09:00", "10:00", "14:00", "15:00", "16:00"],
    taunts: ["Em định ngủ đến chiều thật đấy à?", "Sớm thế, em dậy nổi không đó?",
             "Giờ này mèo còn đang ngủ!", "Tích tắc… trượt rồi!"]
  },

  place: {
    title: "Mình đi đâu chơi?",
    hint: "Thích chỗ nào thì phải bắt được chỗ đó",
    win: "Thôi được rồi, địa điểm này thuộc về em!",
    options: [
      { icon: "☕", name: "Đi cà phê" },
      { icon: "🎬", name: "Đi xem phim" },
      { icon: "🚶‍♀️", name: "Đi dạo phố" },
      { icon: "🛍️", name: "Trung tâm thương mại" },
      { icon: "🧺", name: "Đi picnic" },
      { icon: "🎡", name: "Khu vui chơi" },
      { icon: "📸", name: "Đi chụp ảnh" },
      { icon: "🎁", name: "Địa điểm bất ngờ" }
    ],
    taunts: ["Bắt em đi rồi tính!", "Nhanh tay lên cô gái!",
             "Địa điểm này không dễ có được đâu!", "Anh đã chuẩn bị kỹ nhưng hình như em hơi chậm."]
  },

  // Muốn ghi tên quán thật: { icon: "🍲", name: "Lẩu", shop: "Quán ABC" }
  food: {
    title: "Rồi mình ăn gì?",
    hint: "Món ngon biết chạy, em cẩn thận",
    win: "Gu ăn uống của em đúng là không thể đùa được!",
    options: [
      { icon: "🍲", name: "Lẩu", shop: "" },
      { icon: "🥩", name: "Nướng", shop: "" },
      { icon: "🍜", name: "Đồ Hàn Quốc", shop: "" },
      { icon: "🍣", name: "Đồ Nhật", shop: "" },
      { icon: "🍕", name: "Pizza", shop: "" },
      { icon: "🍢", name: "Đồ ăn vặt", shop: "" },
      { icon: "🧋", name: "Trà sữa & bánh ngọt", shop: "" }
    ],
    taunts: ["Món này nóng, chưa cầm được đâu!", "Đói chưa? Đói thì nhanh lên!",
             "Ơ, đồ ăn mọc chân kìa!", "Chuột vừa tha mất rồi 🐭"]
  },

  ending: {
    title: "Ăn xong mình làm gì nữa?",
    hint: "Màn cuối, mèo chơi hết sức đấy",
    win: "Kết thúc ngọt ngào thế này thì anh duyệt!",
    options: [
      { icon: "🌃", name: "Dạo đêm ngắm phố" },
      { icon: "🍦", name: "Đi ăn kem" },
      { icon: "🎤", name: "Hát karaoke" },
      { icon: "🌙", name: "Ngồi ngắm trăng" },
      { icon: "🧸", name: "Gắp thú bông" }
    ],
    taunts: ["Chưa muốn về đúng không?", "Bắt được thì anh chiều!", "Hơi chậm nha cô nương!"]
  },

  card: {
    title: "CHÚC MỪNG! EM ĐÃ ĐẶT ĐƯỢC LỊCH HẸN VỚI ANH ❤️",
    agree: "Đồng ý đi hẹn hò ❤️",
    restart: "Chọn lại từ đầu",
    final: "Vậy chốt nhé! Cuối tuần này anh qua đón. Nhớ xinh đẹp, còn lại cứ để anh lo! ❤️",
    send: "Gửi thiệp cho anh 💌",
    notice: "Bấm đồng ý là lịch hẹn bay thẳng đến anh nhé 💌",
    sending: "Chim bồ câu đang đưa thư… 🕊️",
    sent: "Anh nhận được rồi nha ✔",
    failed: "Thư bị mèo giữ lại rồi 😿"
  }
};
