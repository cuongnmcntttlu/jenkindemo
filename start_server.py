import http.server
import socketserver
import webbrowser
import os
import sys

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

def run():
    os.chdir(DIRECTORY)
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        url = f"http://localhost:{PORT}/index.html"
        print("=" * 60)
        print("   MÔ PHỎNG 3D QUY TRÌNH CI/CD VỚI JENKINS (THREE.JS)")
        print("=" * 60)
        print(f"[*] Máy chủ đang chạy tại: {url}")
        print("[*] Đang mở trình duyệt...")
        print("[*] Nhấn Ctrl + C để dừng máy chủ.")
        print("=" * 60)
        try:
            webbrowser.open(url)
        except Exception as e:
            print(f"Không thể tự mở trình duyệt: {e}")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nĐã dừng máy chủ.")

if __name__ == '__main__':
    run()
