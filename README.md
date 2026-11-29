# Mô Phỏng 3D Quy Trình CI/CD Với Jenkins (Three.js Simulation)

Ứng dụng trực quan hóa 3D không gian tương tác (Interactive 3D Web Application) mô phỏng chi tiết từng giai đoạn trong chu trình phát triển phần mềm hiện đại **CI/CD** (Continuous Integration & Continuous Deployment) với trọng tâm là **Jenkins**.

---

## 🌟 Tính Năng Nổi Bật

1. **Mô hình hóa 8 trạm làm việc 3D (3D Stations)**:
   - **Trạm 1 (Developer Workstation)**: Lập trình viên viết code trên VS Code, commit & push git.
   - **Trạm 2 (Git Repository / SCM)**: GitHub / GitLab tiếp nhận commit và kích hoạt **Webhook**.
   - **Trạm 3 (Jenkins Master / Controller)**: "Tổng tư lệnh" Jenkins đọc file `Jenkinsfile`, lập lịch và điều phối tác vụ.
   - **Trạm 4 (Build & Compile Station)**: Máy trạm Worker biên dịch mã nguồn (`mvn compile` / `npm build`) với hiệu ứng laser quét.
   - **Trạm 5 (Automated Testing Lab)**: Phòng kiểm thử tự động (Unit Test, Integration Test, SonarQube Quality Gate). Có rào chắn quét bảo mật.
   - **Trạm 6 (Docker Registry & Artifacts)**: Đóng gói Docker Image (`docker build & push`) đưa vào kho chứa an toàn.
   - **Trạm 7 (Staging / QA Environment)**: Triển khai kiểm thử chấp nhận (Acceptance Test & Smoke Test) trên môi trường thử nghiệm.
   - **Trạm 8 (Production Kubernetes Cluster)**: Triển khai Rolling Update không gián đoạn (Zero-downtime) phục vụ hàng nghìn lượt truy cập trực tiếp.

2. **Dòng dữ liệu di chuyển 3D (Payload Capsule & Energy Conduits)**:
   - Các đường ống dữ liệu phát quang nối liền các trạm.
   - Viên nang "Build Payload" di chuyển mượt mà dọc theo đường spline cong, đổi màu và trạng thái qua từng trạm.

3. **Bảng điều khiển tương tác (Interactive HUD)**:
   - **Bắt Đầu / Tạm Dừng / Đặt Lại (Play / Pause / Reset)**: Chạy tự động hoặc điều khiển thủ công từng bước.
   - **Kịch bản kiểm thử (Scenarios)**:
     - *Thành công 100%*: Đi từ Code tới Production suôn sẻ.
     - *Thử nghiệm lỗi (Test Failure)*: Mô phỏng tình huống Unit Test / SonarQube bị trượt, Jenkins lập tức cảnh báo đỏ, dừng pipeline, không đóng gói, không deploy và gửi alert về Slack.
   - **Terminal Console Output**: Xuất log trực tiếp theo thời gian thực giống hệt giao diện console của Jenkins.
   - **Góc nhìn camera (Camera Presets)**: Chuyển đổi linh hoạt giữa góc nhìn toàn cảnh (Overview) và phóng to vào từng trạm riêng biệt.
   - **Hiệu ứng âm thanh điện tử (Synth Web Audio)**: Tiếng di chuyển laser, chime khi thành công và còi báo động khi có lỗi.

---

## 🚀 Cách Khởi Chạy

### Cách 1: Chạy trực tiếp qua trình duyệt
Mở trực tiếp file `index.html` trong bất kỳ trình duyệt hiện đại nào (Chrome, Edge, Firefox, Brave):
```
D:\Day_hoc\jenkins_cicd_threejs\index.html
```

### Cách 2: Khởi chạy máy chủ cục bộ bằng Python
Mở Terminal / PowerShell tại thư mục này và chạy:
```bash
python start_server.py
```
Trình duyệt sẽ tự động mở trang web tại địa chỉ: `http://localhost:8080/index.html`.

---

## 🛠️ Công Nghệ Sử Dụng
- **Three.js (r128)**: Thư viện đồ họa WebGL 3D.
- **Three.js OrbitControls**: Điều khiển xoay, phóng to, thu nhỏ góc nhìn mượt mà.
- **Web Audio API**: Bộ tổng hợp âm thanh hiệu ứng Synth tích hợp sẵn, không phụ thuộc file âm thanh ngoài.
- **HTML5 Canvas Procedural Textures**: Sinh vân bề mặt màn hình code, chip vi xử lý và lưới sàn điện tử trực tiếp bằng Canvas 2D.
- **Modern Glassmorphism CSS**: Giao diện điều khiển phong cách Cyberpunk / DevOps dark-mode hiện đại.
