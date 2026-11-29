/**
 * Three.js CI/CD Pipeline with Jenkins - 3D Simulation
 * Complete Interactive Educational DevOps Visualization
 */

// Global App State
const state = {
  isRunning: false,
  isPaused: false,
  currentStage: 0,
  scenario: 'fail_and_rebuild', // 'fail_and_rebuild' | 'success' | 'fail_test'
  isRebuilding: false,
  speed: 1.0,
  soundEnabled: true,
  buildNumber: 104,
  stageProgress: 0, // 0 to 1 inside current stage
  targetCamera: null,
  targetLookAt: null,
  stationsData: [
    {
      id: 0,
      name: 'Developer Workstation',
      subtitle: 'Code, Local Test & Git Commit',
      icon: '💻',
      tags: ['VS Code', 'Git CLI', 'Unit Test', 'Feature Branch'],
      color: 0x38bdf8,
      status: 'idle',
      action: 'git commit -m "feat(api): optimize response"',
      packageInfo: 'Commit Hash: #c4f9a12',
      duration: '1.2s',
      nextAction: 'Đẩy commit lên Remote Repository',
      desc: 'Lập trình viên hoàn thành tính năng, kiểm thử cục bộ và thực hiện git commit để đưa mã nguồn vào hệ thống quản lý phiên bản.',
      story: '👨‍💻 Lập trình viên viết mã nguồn trên máy tính local (VS Code), chạy thử nghiệm sơ bộ và thực hiện git commit & git push. Đây là bước kích hoạt ban đầu của chu trình CI/CD.',
      coreRole: 'Nơi sản sinh hoặc chỉnh sửa mã nguồn. Đảm bảo code chạy ổn định trên máy cá nhân trước khi đưa vào luồng CI/CD.',
      workflow: [
        'Nhận yêu cầu tính năng / sửa lỗi từ Jira, tạo nhánh tính năng: git checkout -b feat/payment',
        'Lập trình trên IDE (VS Code, IntelliJ IDEA) và chạy linter kiểm tra chuẩn code',
        'Chạy Unit Test cục bộ trên máy dev để đảm bảo không gãy logic cơ bản',
        'Đóng gói thay đổi (git add .) và tạo commit kèm thông điệp rõ ràng',
        'Đẩy nhánh mã nguồn lên Remote Git: git push origin main'
      ],
      input: 'Yêu cầu tính năng (User Story / Jira Ticket) từ Product Manager',
      output: 'Git Commit (#c4f9a12) chứa mã nguồn sạch được đẩy lên nhánh chính',
      commands: 'git status\ngit add .\ngit commit -m "feat(api): optimize response"\ngit push origin main',
      failureScenario: 'Xảy ra xung đột mã nguồn (Merge Conflict) khi nhiều người cùng sửa 1 file -> Dev cần pull code mới về và giải quyết xung đột thủ công trước khi push lại.',
      jenkinsSnippet: '// Diễn ra ở máy Developer trước khi kích hoạt Jenkins\ngit push origin main',
      voiceText: 'Trạm một: Bàn làm việc của lập trình viên. Tại đây, lập trình viên hoàn thành tính năng, kiểm thử cục bộ và tạo commit, sau đó đẩy mã nguồn lên Git server bằng lệnh git push.'
    },
    {
      id: 1,
      name: 'Git Repository (GitHub/GitLab)',
      subtitle: 'Remote Repository & Webhook Event',
      icon: '🐙',
      tags: ['GitHub', 'GitLab', 'Webhook', 'Push Event'],
      color: 0xa855f7,
      status: 'idle',
      action: 'Webhook POST payload to /jenkins-webhook/',
      packageInfo: 'Git Tag: refs/heads/main',
      duration: '0.8s',
      nextAction: 'Kích hoạt Jenkins Controller',
      desc: 'Remote Git tiếp nhận commit mới. Ngay lập tức, cơ chế Webhook tự động bắn HTTP POST request thông báo sang Jenkins Controller.',
      story: '🐙 GitHub/GitLab nhận commit mới trên nhánh main và tự động phát lệnh Webhook (HTTP POST) sang Jenkins Master mà không cần bất kỳ sự can thiệp thủ công nào.',
      coreRole: 'Máy chủ lưu trữ mã nguồn tập trung (Single Source of Truth) và kích hoạt tự động hóa qua cơ chế Webhook Event.',
      workflow: [
        'Tiếp nhận gói commit mới qua kết nối an toàn SSH / HTTPS',
        'Xác thực quyền hạn lập trình viên (SSH Key / Personal Access Token / Branch Protection Rules)',
        'Ghi nhận lịch sử Git Log và cập nhật trạng thái nhánh main',
        'Kích hoạt Webhook: Tự động gửi gói tin HTTP POST Payload (JSON) tới máy chủ Jenkins Controller'
      ],
      input: 'Gói commit mã nguồn từ Developer Workstation',
      output: 'Tín hiệu Webhook HTTP POST Request gửi tới endpoint Jenkins',
      commands: 'POST https://jenkins.company.com/github-webhook/\nContent-Type: application/json\nHeaders: X-GitHub-Event: push\nPayload: { "ref": "refs/heads/main", "after": "c4f9a12" }',
      failureScenario: 'Webhook bị lỗi mạng hoặc sai Secret Token -> Jenkins không nhận được thông báo tự động. Cần kiểm tra mục Settings -> Webhooks trên GitHub.',
      jenkinsSnippet: 'triggers {\n    githubPush() // Lắng nghe sự kiện Webhook từ GitHub\n}',
      voiceText: 'Trạm hai: Máy chủ Git. Khi tiếp nhận commit mới trên nhánh main, cơ chế Webhook tự động gửi tín hiệu thông báo sang Jenkins Master ngay lập tức mà không cần ai bấm nút thủ công.'
    },
    {
      id: 2,
      name: 'Jenkins Master / Controller',
      subtitle: 'Pipeline Orchestration & Jenkinsfile',
      icon: '⚙️',
      tags: ['Jenkins Controller', 'Jenkinsfile', 'Build Dispatcher', 'Docker Agent'],
      color: 0xd24939,
      status: 'idle',
      action: 'Phân tích Jenkinsfile & Dispatch Worker',
      packageInfo: 'Job: backend-production-pipeline #104',
      duration: '1.5s',
      nextAction: 'Cấp phát Workspace & Build Agent',
      desc: 'Jenkins Master nhận webhook, khởi tạo Pipeline Run, đọc cú pháp Declarative Jenkinsfile và cấp phát container Worker/Agent để thực thi.',
      story: '⚙️ Jenkins Master ("Tổng tư lệnh") nhận thông báo Webhook, đọc cấu hình file Jenkinsfile, khởi tạo phiên bản Build và điều phối máy chủ Worker (Build Agent) thực thi.',
      coreRole: 'Bộ não trung tâm của toàn bộ hệ thống CI/CD: quản lý hàng đợi build, phân tích Jenkinsfile và điều phối các máy trạm Agent.',
      workflow: [
        'Nhận thông báo Webhook từ Git, xác thực và đưa Job vào hàng đợi (Build Queue)',
        'Đọc và phân tích file Jenkinsfile khai báo quy trình (Pipeline as Code)',
        'Cấp phát máy trạm Worker (Build Agent) dưới dạng Docker Container hoặc Virtual Machine cô lập',
        'Khởi tạo số hiệu phiên bản mới (Build #104) và cấp phát thư mục làm việc sạch sẽ (Clean Workspace)'
      ],
      input: 'Webhook HTTP Request từ GitHub/GitLab',
      output: 'Pipeline Instance đang chạy, phân bổ Executor và tài nguyên cho Worker',
      commands: 'java -jar jenkins.war\n# Jenkins Master tự động kích hoạt Agent:\ndocker run -d --name jenkins-agent-104 maven:3.8-openjdk-11',
      failureScenario: 'Hết tài nguyên Agent (CPU/RAM đầy) hoặc Docker Daemon gặp sự cố -> Job bị treo ở trạng thái Waiting for next available executor.',
      jenkinsSnippet: 'pipeline {\n    agent { docker { image "maven:3.8.6-openjdk-11" } }\n    environment {\n        APP_NAME = "api-service"\n    }\n}',
      voiceText: 'Trạm ba: Tổng tư lệnh Jenkins Master. Nhận webhook từ Git, Jenkins đọc file Jenkinsfile, khởi tạo phiên bản Build mới và cấp phát một máy trạm Agent cô lập để thực thi quy trình.'
    },
    {
      id: 3,
      name: 'Build & Compile Station',
      subtitle: 'Dependencies & Compilation',
      icon: '🔨',
      tags: ['Maven', 'Gradle', 'npm build', 'Compiler'],
      color: 0xf59e0b,
      status: 'idle',
      action: 'mvn clean compile -DskipTests=false',
      packageInfo: 'Artifact: target/api-gateway-1.0.jar',
      duration: '3.4s',
      nextAction: 'Chuyển sang phòng thí nghiệm Test',
      desc: 'Worker tải mã nguồn (Checkout SCM), tải toàn bộ thư viện dependencies và biên dịch mã nguồn thành file nhị phân (Binary/Jar/Dist).',
      story: '🔨 Máy trạm Build kéo toàn bộ mã nguồn về (Checkout SCM), tải các thư viện dependencies và biên dịch mã nguồn thành file nhị phân (Jar/Binary). Nếu lỗi cú pháp, pipeline sẽ dừng ngay!',
      coreRole: 'Biên dịch mã nguồn thô thành file nhị phân thực thi được. Đảm bảo toàn bộ thư viện cần thiết đều khớp và không có lỗi cú pháp.',
      workflow: [
        'Checkout SCM: Clone chính xác phiên bản commit (#c4f9a12) về thư mục làm việc của Worker',
        'Tải các thư viện phụ thuộc (Dependencies từ Maven Central hoặc npm registry)',
        'Trình biên dịch (javac / tsc / gcc) phân tích cú pháp và chuyển đổi code thành bytecode/binary',
        'Đóng gói sơ bộ thành file thực thi cục bộ (.jar, .war hoặc thư mục dist/)'
      ],
      input: 'Mã nguồn thô vừa kéo từ Git Repository',
      output: 'File nhị phân biên dịch thành công (target/api-gateway-1.0.jar)',
      commands: 'git checkout -f c4f9a12\nmvn clean compile -DskipTests=false\n# Hoặc Node.js:\nnpm ci && npm run build',
      failureScenario: 'Compilation Error: Lỗi cú pháp code, thiếu thư viện phụ thuộc hoặc xung đột phiên bản JDK/Node. Jenkins đánh dấu FAILURE và dừng quy trình.',
      jenkinsSnippet: 'stage("Build & Compile") {\n    steps {\n        sh "mvn clean compile"\n    }\n}',
      voiceText: 'Trạm bốn: Phòng biên dịch mã nguồn. Máy trạm kéo mã nguồn về, tải các thư viện phụ thuộc và biên dịch mã nguồn thành file nhị phân. Nếu có lỗi cú pháp, quy trình sẽ lập tức dừng lại.'
    },
    {
      id: 4,
      name: 'Automated Testing Lab',
      subtitle: 'Unit Test, SonarQube & Coverage',
      icon: '🧪',
      tags: ['JUnit', 'Jest', 'SonarQube', 'Security Scan'],
      color: 0x10b981,
      status: 'idle',
      action: 'mvn test && sonar-scanner',
      packageInfo: '142 Passed, 0 Failed, Coverage: 92%',
      duration: '4.1s',
      nextAction: 'Đóng gói Docker Container',
      desc: 'Thực thi kiểm thử tự động toàn diện: Unit Test, Integration Test và quét bảo mật mã nguồn (SAST/SonarQube). Đảm bảo chất lượng trước khi release.',
      story: '🧪 Hệ thống tự động kích hoạt hàng trăm bài Unit Test, Integration Test và quét lỗ hổng bảo mật SonarQube. Nếu code trượt bài test, Jenkins sẽ báo động đỏ và hủy release!',
      coreRole: 'Người gác cổng chất lượng (Quality Gatekeeper). Bảo đảm phần mềm không phát sinh lỗi tiềm ẩn, đạt chuẩn an toàn thông tin trước khi release.',
      workflow: [
        'Chạy toàn bộ bài kiểm thử đơn vị (Unit Tests - JUnit/PyTest/Jest)',
        'Chạy kiểm thử tích hợp (Integration Tests) với cơ sở dữ liệu giả lập (Testcontainers)',
        'Quét mã nguồn tĩnh (SAST) qua SonarQube: tìm lỗ hổng bảo mật, lỗi code smell và đánh giá nợ kỹ thuật',
        'Kiểm tra tiêu chuẩn Quality Gate: Đòi hỏi độ bao phủ (Coverage) >= 80% và 0 lỗi bảo mật nghiêm trọng'
      ],
      input: 'File nhị phân đã biên dịch kèm các bộ test case',
      output: 'Báo cáo kiểm thử chi tiết (Test Report: 142/142 Passed) và chứng nhận SonarQube Quality Gate',
      commands: 'mvn test\nsonar-scanner -Dsonar.projectKey=payment-api -Dsonar.host.url=http://sonar:9000',
      failureScenario: 'Test Failure (như trong kịch bản lỗi): Có test case bị gãy hoặc độ bao phủ < 80%. Jenkins lập tức bật còi báo động đỏ, dừng pipeline và gửi stacktrace về Developer!',
      jenkinsSnippet: 'stage("Automated Test") {\n    steps {\n        sh "mvn test"\n        waitForQualityGate abortPipeline: true\n    }\n}',
      voiceText: 'Trạm năm: Phòng kiểm thử tự động. Hệ thống kích hoạt hàng loạt bài Unit Test, Integration Test và quét bảo mật mã nguồn qua SonarQube. Đảm bảo chất lượng nghiêm ngặt trước khi đóng gói.'
    },
    {
      id: 5,
      name: 'Artifact & Docker Registry',
      subtitle: 'Containerization & Tagging',
      icon: '📦',
      tags: ['Docker Build', 'Docker Hub', 'Harbor', 'JFrog Nexus'],
      color: 0x0ea5e9,
      status: 'idle',
      action: 'docker push registry.io/app:v1.0.4',
      packageInfo: 'Digest: sha256:7b29a... (Size: 124MB)',
      duration: '2.5s',
      nextAction: 'Triển khai sang môi trường Staging',
      desc: 'Mã nguồn đã qua kiểm thử được đóng gói thành Docker Image bất biến (Immutable Image) với số hiệu build tương ứng và đẩy vào Private Container Registry.',
      story: '📦 Sau khi vượt qua bài kiểm tra chất lượng, mã nguồn được đóng gói thành Docker Image bất biến với số hiệu phiên bản (Tag) tương ứng và đẩy vào kho chứa Docker Registry.',
      coreRole: 'Đóng gói ứng dụng thành một Docker Image bất biến (Immutable Artifact), đảm bảo "chạy ở đâu cũng giống hệt nhau" (máy dev, staging, hay production).',
      workflow: [
        'Đọc file Dockerfile cấu hình môi trường ứng dụng tối giản',
        'Đóng gói file nhị phân vào container image (Multi-stage build)',
        'Gán nhãn định danh bất biến (Image Tagging) theo mã commit và số hiệu build: app:v1.0.4-c4f9a12',
        'Xác thực thông tin đăng nhập và đẩy (Push) image lên kho chứa Private Registry (Docker Hub / AWS ECR)'
      ],
      input: 'File nhị phân đã qua kiểm định an toàn + file cấu hình Dockerfile',
      output: 'Docker Image chính thức mang mã băm sha256 lưu trữ an toàn trên Registry',
      commands: 'docker build -t registry.company.com/app:v1.0.4 .\ndocker login -u $DOCKER_USER -p $DOCKER_PASS\ndocker push registry.company.com/app:v1.0.4',
      failureScenario: 'Hết dung lượng đĩa trên Agent hoặc sai tài khoản đăng nhập Registry (Unauthorized) -> Không thể đẩy image.',
      jenkinsSnippet: 'stage("Docker Package") {\n    steps {\n        sh "docker build -t registry.company.com/app:${BUILD_NUMBER} ."\n        sh "docker push registry.company.com/app:${BUILD_NUMBER}"\n    }\n}',
      voiceText: 'Trạm sáu: Kho chứa Docker Registry. Ứng dụng đã vượt qua bài kiểm tra sẽ được đóng gói thành Docker Image bất biến và đẩy lên kho lưu trữ an toàn với số hiệu phiên bản tương ứng.'
    },
    {
      id: 6,
      name: 'Staging Environment',
      subtitle: 'QA Validation & Acceptance Test',
      icon: '🎯',
      tags: ['Kubernetes QA', 'Smoke Test', 'Health Check', 'Acceptance'],
      color: 0x06b6d4,
      status: 'idle',
      action: 'kubectl rollout to namespace: staging',
      packageInfo: 'Pods: 2/2 Running, Health: 200 OK',
      duration: '3.0s',
      nextAction: 'Kích hoạt Continuous Deployment lên Production',
      desc: 'Triển khai tự động lên môi trường tiền sản xuất (Staging/QA). Chạy Smoke Test kiểm tra đường truyền và độ ổn định thực tế của dịch vụ.',
      story: '🎯 Jenkins tự động triển khai phiên bản mới lên môi trường Staging/QA. Đội ngũ kiểm thử hoặc kịch bản tự động sẽ chạy Smoke Test kiểm tra độ ổn định thực tế trước khi lên Production.',
      coreRole: 'Môi trường mô phỏng giống hệt 99% thực tế để tiến hành kiểm thử chấp nhận (UAT) mà không gây rủi ro cho người dùng thật.',
      workflow: [
        'Kết nối an toàn tới cụm Kubernetes Staging qua kubeconfig',
        'Kéo Docker Image mới từ Registry và cập nhật cấu hình Deployment trong namespace staging',
        'Chờ các Pods khởi động thành công (Running) và vượt qua Readiness Probe',
        'Chạy Smoke Test tự động kiểm tra các API cốt lõi (Health check, Login, Database ping)'
      ],
      input: 'Docker Image từ Container Registry',
      output: 'Môi trường Staging hoạt động ổn định, vượt qua bài kiểm tra Smoke Test (Health: 200 OK)',
      commands: 'kubectl apply -f k8s/staging/deployment.yaml\nkubectl rollout status deployment/app-staging -n staging\ncurl -f http://staging.internal/actuator/health',
      failureScenario: 'CrashLoopBackOff do sai cấu hình biến môi trường kết nối database trên staging -> Smoke test báo timeout, pipeline dừng lại.',
      jenkinsSnippet: 'stage("Deploy Staging") {\n    steps {\n        sh "kubectl apply -f k8s/staging/"\n        sh "curl -f http://staging.company.com/health"\n    }\n}',
      voiceText: 'Trạm bảy: Môi trường tiền sản xuất Staging. Jenkins tự động triển khai phiên bản mới lên Staging để chạy kiểm thử chấp nhận và Smoke Test kiểm tra đường truyền thực tế.'
    },
    {
      id: 7,
      name: 'Production Cluster (CD)',
      subtitle: 'Zero-Downtime Deployment & Traffic',
      icon: '🚀',
      tags: ['Kubernetes Prod', 'Rolling Update', 'Prometheus', 'Ingress'],
      color: 0x22c55e,
      status: 'idle',
      action: 'Rolling Update 4 Pods with 0s downtime',
      packageInfo: 'Live Users: 14,820 req/sec',
      duration: '2.8s',
      nextAction: 'Hoàn tất Pipeline & Gửi thông báo Slack',
      desc: 'Triển khai không gián đoạn (Rolling Update / Blue-Green) trực tiếp lên cụm Kubernetes Production. Phân phối lượng truy cập người dùng thật an toàn!',
      story: '🚀 Đỉnh cao của CD: Tự động triển khai lên cụm máy chủ Production (Kubernetes) theo chiến lược Rolling Update (0 giây downtime). Người dùng thật truy cập tính năng mới ngay lập tức!',
      coreRole: 'Đích đến cuối cùng của chu trình DevOps: Đưa tính năng mới đến tay khách hàng mà không gián đoạn dịch vụ dù chỉ 1 giây.',
      workflow: [
        'Triển khai Rolling Update: Thay thế từng Pod cũ bằng Pod mới một cách tuần tự',
        'Load Balancer (Ingress) kiểm tra độ sẵn sàng và bắt đầu phân bổ lưu lượng truy cập của người dùng thực tế sang Pod mới',
        'Tự động hủy các Pod phiên bản cũ sau khi Pod mới đã hoạt động hoàn toàn ổn định',
        'Hệ thống Prometheus & Grafana theo dõi độ trễ (Latency) và tỷ lệ lỗi (Error Rate) sau khi cập nhật',
        'Jenkins phát tín hiệu thông báo hoàn tất tới toàn công ty qua kênh Slack / Teams'
      ],
      input: 'Phiên bản ứng dụng đã được nghiệm thu 100% tại môi trường Staging',
      output: 'Ứng dụng chạy trực tiếp phục vụ hàng chục nghìn lượt truy cập thực tế/giây',
      commands: 'kubectl set image deployment/app-prod app=registry.company.com/app:v1.0.4 -n production\nkubectl rollout status deployment/app-prod -n production\n# Nếu có sự cố, rollback trong 2 giây:\n# kubectl rollout undo deployment/app-prod -n production',
      failureScenario: 'Tỷ lệ lỗi tăng đột biến trên production -> Hệ thống giám sát kích hoạt lệnh rollback tự động chỉ trong 2 giây (kubectl rollout undo) để khôi phục phiên bản trước.',
      jenkinsSnippet: 'stage("Deploy Production") {\n    steps {\n        sh "kubectl apply -f k8s/production/"\n    }\n    post {\n        success {\n            slackSend channel: "#devops", message: "🚀 Deploy Production Thành Công!"\n        }\n    }\n}',
      voiceText: 'Trạm tám: Triển khai sản phẩm thực tế lên cụm Kubernetes Production. Hệ thống áp dụng chiến lược Rolling Update không gián đoạn, người dùng thật có thể truy cập tính năng mới ngay lập tức.'
    }
  ],
};

// Web Audio API Sound Synthesizer
class SoundController {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    try {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
    } catch (e) {
      this.enabled = false;
    }
  }

  playTone(freq, type = 'sine', duration = 0.15, vol = 0.1) {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {}
  }

  playStepSound() {
    this.playTone(480, 'sine', 0.12, 0.08);
  }

  playTransitSound() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(750, this.ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.06, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.3);
    } catch (e) {}
  }

  playSuccessSound() {
    if (!this.enabled) return;
    const notes = [440, 554.37, 659.25, 880];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 'sine', 0.25, 0.12), idx * 100);
    });
  }

  playFailSound() {
    if (!this.enabled) return;
    const notes = [380, 310, 240, 180];
    notes.forEach((freq, idx) => {
      setTimeout(() => this.playTone(freq, 'sawtooth', 0.3, 0.15), idx * 120);
    });
  }
}

const sound = new SoundController();

// Voice Narrator with Studio Audio Files + Web Speech Fallback (Giọng nói tự nhiên, chất lượng cao)
class VoiceNarrator {
  constructor() {
    this.enabled = true;
    this.currentAudio = null;
    this.synth = window.speechSynthesis;
    this.voice = null;
    this.isSpeaking = false;
    this.initVoices();
  }

  initVoices() {
    if (!this.synth) return;
    const loadVoices = () => {
      try {
        const voices = this.synth.getVoices();
        // Priority: Natural / Neural Vietnamese voices first
        this.voice = voices.find(v => v.lang && v.lang.toLowerCase().includes('vi') && (v.name.includes('Natural') || v.name.includes('Neural') || v.name.includes('Google') || v.name.includes('HoaiMy')))
          || voices.find(v => v.lang && (v.lang.toLowerCase().includes('vi') || v.lang.toLowerCase().includes('vn')))
          || null;
      } catch (e) {}
    };
    loadVoices();
    if (this.synth.onvoiceschanged !== undefined) {
      this.synth.onvoiceschanged = loadVoices;
    }
  }

  // Play studio-recorded natural audio clip (.mp3) with Web Speech fallback
  playAudioClip(audioPath, fallbackText) {
    if (!this.enabled) return;
    this.stop();

    const audio = new Audio(audioPath);
    this.currentAudio = audio;
    audio.volume = 1.0;

    audio.onplay = () => {
      this.isSpeaking = true;
      this.updateAudioIndicator(true);
    };

    audio.onended = () => {
      this.isSpeaking = false;
      this.updateAudioIndicator(false);
      this.currentAudio = null;
    };

    audio.onerror = (err) => {
      console.warn('Không thể phát file âm thanh ' + audioPath + ', chuyển sang Web Speech API:', err);
      this.currentAudio = null;
      if (fallbackText) {
        this.speakFallback(fallbackText);
      } else {
        this.isSpeaking = false;
        this.updateAudioIndicator(false);
      }
    };

    audio.play().catch(e => {
      console.warn('Trình duyệt chặn autoplay âm thanh, thử Web Speech API:', e);
      if (fallbackText) {
        this.speakFallback(fallbackText);
      }
    });
  }

  speakStation(idx) {
    if (!this.enabled) return;
    const data = state.stationsData[idx];
    const text = data ? data.voiceText : '';
    const audioPath = `audio/station_${idx}.mp3`;
    this.playAudioClip(audioPath, text);
  }

  speakEvent(eventName, fallbackText) {
    if (!this.enabled) return;
    const audioPath = `audio/${eventName}.mp3`;
    this.playAudioClip(audioPath, fallbackText);
  }

  speakFallback(text) {
    if (!this.enabled || !this.synth) return;
    try {
      this.stop();
      const utterance = new SpeechSynthesisUtterance(text);
      if (this.voice) {
        utterance.voice = this.voice;
      }
      utterance.lang = 'vi-VN';
      utterance.rate = 1.0;
      utterance.pitch = 1.0;

      utterance.onstart = () => {
        this.isSpeaking = true;
        this.updateAudioIndicator(true);
      };
      utterance.onend = () => {
        this.isSpeaking = false;
        this.updateAudioIndicator(false);
      };
      utterance.onerror = () => {
        this.isSpeaking = false;
        this.updateAudioIndicator(false);
      };

      this.synth.speak(utterance);
    } catch (e) {
      console.warn('Speech error:', e);
    }
  }

  speak(text) {
    this.speakFallback(text);
  }

  stop() {
    if (this.currentAudio) {
      try {
        this.currentAudio.pause();
        this.currentAudio.currentTime = 0;
      } catch (e) {}
      this.currentAudio = null;
    }
    try {
      if (this.synth && (this.synth.speaking || this.synth.pending)) {
        this.synth.cancel();
      }
    } catch (e) {}
    this.isSpeaking = false;
    this.updateAudioIndicator(false);
  }

  updateAudioIndicator(speaking) {
    const wave = document.getElementById('narration-wave');
    if (wave) wave.style.display = speaking ? 'inline-flex' : 'none';

    document.querySelectorAll('.btn-listen-voice').forEach(btn => {
      if (speaking) btn.classList.add('speaking');
      else btn.classList.remove('speaking');
    });
  }
}

const voice = new VoiceNarrator();

// Procedural Texture Generators
function createGridTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#070b14';
  ctx.fillRect(0, 0, 512, 512);

  // Grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
  ctx.lineWidth = 1;
  const step = 32;
  for (let x = 0; x <= 512; x += step) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 512);
    ctx.stroke();
  }
  for (let y = 0; y <= 512; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  // Major accent marks
  ctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
  for (let x = 0; x <= 512; x += 128) {
    for (let y = 0; y <= 512; y += 128) {
      ctx.fillRect(x - 2, y - 2, 4, 4);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(12, 12);
  return texture;
}

function createScreenTexture(title, codeLines) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0a0e17';
  ctx.fillRect(0, 0, 256, 160);

  // Top header bar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 24);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 12px Consolas, monospace';
  ctx.fillText(title, 10, 16);

  // Window dots
  ctx.fillStyle = '#ef4444';
  ctx.beginPath(); ctx.arc(242, 12, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath(); ctx.arc(228, 12, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#10b981';
  ctx.beginPath(); ctx.arc(214, 12, 4, 0, Math.PI * 2); ctx.fill();

  // Code lines
  ctx.font = '10px Consolas, monospace';
  const colors = ['#a5b4fc', '#67e8f9', '#86efac', '#fde047', '#f472b6'];
  codeLines.forEach((line, idx) => {
    ctx.fillStyle = colors[idx % colors.length];
    ctx.fillText(line, 10, 44 + idx * 18);
  });

  return new THREE.CanvasTexture(canvas);
}

// 3D Scene Manager
class CICDScene {
  constructor() {
    this.container = document.getElementById('canvas-container');
    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.controls = null;
    this.clock = new THREE.Clock();

    // Visual Objects
    this.stationObjects = [];
    this.stationPositions = [
      new THREE.Vector3(-42, 0, 0),     // 0: Dev
      new THREE.Vector3(-30, 0, 10),    // 1: Git
      new THREE.Vector3(-16, 0, -6),    // 2: Jenkins
      new THREE.Vector3(-2, 0, 10),     // 3: Build
      new THREE.Vector3(12, 0, -6),     // 4: Test
      new THREE.Vector3(26, 0, 10),     // 5: Registry
      new THREE.Vector3(38, 0, -6),     // 6: Staging
      new THREE.Vector3(50, 0, 4)       // 7: Prod
    ];

    this.conduitCurves = [];
    this.conduitTubes = [];
    this.particlesList = [];
    this.payloadMesh = null;
    this.payloadLight = null;
    this.payloadTrail = [];

    // Interactive Raycaster
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.hoveredStation = null;

    // Animation variables
    this.rotatingComponents = [];
    this.pulsingRings = [];
    this.trafficParticles = null;

    this.init();
  }

  init() {
    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x070b14);
    this.scene.fog = new THREE.FogExp2(0x070b14, 0.007);

    // Camera setup
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 1000);
    this.camera.position.set(0, 45, 75);

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.container.appendChild(this.renderer.domElement);

    // OrbitControls
    this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.05;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.05; // Don't go under floor
    this.controls.minDistance = 15;
    this.controls.maxDistance = 150;
    this.controls.target.set(6, 4, 2);

    this.setupLighting();
    this.setupEnvironment();
    this.buildStations();
    this.buildConduits();
    this.buildPayloadObject();
    this.buildTrafficParticles();

    // Event Listeners
    window.addEventListener('resize', () => this.onWindowResize());
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    window.addEventListener('click', (e) => this.onMouseClick(e));

    // Start loop
    this.animate();
  }

  setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(0x1e293b, 1.2);
    this.scene.add(ambientLight);

    // Key directional light with shadows
    const dirLight = new THREE.DirectionalLight(0xffffff, 1.4);
    dirLight.position.set(20, 50, 40);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 160;
    dirLight.shadow.camera.left = -65;
    dirLight.shadow.camera.right = 65;
    dirLight.shadow.camera.top = 45;
    dirLight.shadow.camera.bottom = -45;
    dirLight.shadow.bias = -0.0005;
    this.scene.add(dirLight);

    // Colored accent rim lights
    const cyanRim = new THREE.DirectionalLight(0x38bdf8, 0.8);
    cyanRim.position.set(-50, 30, -30);
    this.scene.add(cyanRim);

    const jenkinsRim = new THREE.DirectionalLight(0xd24939, 0.6);
    jenkinsRim.position.set(0, 20, -40);
    this.scene.add(jenkinsRim);
  }

  setupEnvironment() {
    // Cyber Grid Floor
    const floorGeo = new THREE.PlaneGeometry(240, 240);
    const gridTexture = createGridTexture();
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x070b14,
      map: gridTexture,
      roughness: 0.8,
      metalness: 0.2
    });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Distant cyber horizon boundary ring
    const ringGeo = new THREE.RingGeometry(85, 87, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.25 });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.05;
    this.scene.add(ring);
  }

  // Build the 8 Stations with custom sci-fi geometry
  buildStations() {
    this.stationPositions.forEach((pos, idx) => {
      const stationGroup = new THREE.Group();
      stationGroup.position.copy(pos);
      stationGroup.userData = { id: idx, data: state.stationsData[idx] };

      // Base Platform
      const baseGeo = new THREE.CylinderGeometry(4.2, 4.6, 0.6, 32);
      const baseMat = new THREE.MeshStandardMaterial({
        color: 0x0f172a,
        roughness: 0.5,
        metalness: 0.8,
        wireframe: false
      });
      const baseMesh = new THREE.Mesh(baseGeo, baseMat);
      baseMesh.position.y = 0.3;
      baseMesh.receiveShadow = true;
      baseMesh.castShadow = true;
      stationGroup.add(baseMesh);

      // Status Ring on platform perimeter
      const statusRingGeo = new THREE.TorusGeometry(4.2, 0.12, 16, 64);
      const statusRingMat = new THREE.MeshStandardMaterial({
        color: 0x334155,
        emissive: 0x1e293b,
        emissiveIntensity: 0.4
      });
      const statusRing = new THREE.Mesh(statusRingGeo, statusRingMat);
      statusRing.rotation.x = Math.PI / 2;
      statusRing.position.y = 0.6;
      stationGroup.add(statusRing);
      stationGroup.userData.statusRing = statusRing;

      // Point light for station atmosphere
      const pLight = new THREE.PointLight(state.stationsData[idx].color, 0.6, 18);
      pLight.position.set(0, 3.5, 0);
      stationGroup.add(pLight);
      stationGroup.userData.pointLight = pLight;

      // Unique 3D Station Content
      switch (idx) {
        case 0: this.buildDevStation(stationGroup); break;
        case 1: this.buildGitStation(stationGroup); break;
        case 2: this.buildJenkinsMasterStation(stationGroup); break;
        case 3: this.buildBuildStation(stationGroup); break;
        case 4: this.buildTestStation(stationGroup); break;
        case 5: this.buildDockerRegistryStation(stationGroup); break;
        case 6: this.buildStagingStation(stationGroup); break;
        case 7: this.buildProductionStation(stationGroup); break;
      }

      // Add Floating Text Sprite Label above station
      const labelSprite = this.createTextSprite(`0${idx + 1}. ${state.stationsData[idx].name}`);
      labelSprite.position.set(0, 7.5, 0);
      stationGroup.add(labelSprite);
      stationGroup.userData.labelSprite = labelSprite;

      this.scene.add(stationGroup);
      this.stationObjects.push(stationGroup);
    });
  }

  // 0. Developer Station
  buildDevStation(group) {
    // Desk
    const deskGeo = new THREE.BoxGeometry(4.5, 0.2, 2.5);
    const deskMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.position.set(0, 1.6, 0);
    desk.castShadow = true;
    group.add(desk);

    // Legs
    const legGeo = new THREE.CylinderGeometry(0.08, 0.08, 1.6);
    const legMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8 });
    [[-1.9, -1], [1.9, -1], [-1.9, 1], [1.9, 1]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(legGeo, legMat);
      leg.position.set(lx, 0.8, lz);
      group.add(leg);
    });

    // Monitors (Dual Display)
    const monScreenTex1 = createScreenTexture('VS CODE - main.py', [
      'def process_payload(data):',
      '    validation = verify(data)',
      '    # Git: commit & push',
      '    return Response(200)'
    ]);
    const monScreenTex2 = createScreenTexture('GIT BASH TERMINAL', [
      '$ git status',
      '$ git add -A',
      '$ git commit -m "feat: done"',
      '$ git push origin main'
    ]);

    const monGeo = new THREE.BoxGeometry(1.6, 1.0, 0.08);
    const monMat1 = new THREE.MeshBasicMaterial({ map: monScreenTex1 });
    const monMat2 = new THREE.MeshBasicMaterial({ map: monScreenTex2 });

    const mon1 = new THREE.Mesh(monGeo, monMat1);
    mon1.position.set(-0.9, 2.4, -0.4);
    mon1.rotation.y = 0.15;
    group.add(mon1);

    const mon2 = new THREE.Mesh(monGeo, monMat2);
    mon2.position.set(0.9, 2.4, -0.4);
    mon2.rotation.y = -0.15;
    group.add(mon2);

    // Keyboard & Coffee Cup
    const kbGeo = new THREE.BoxGeometry(1.4, 0.05, 0.5);
    const kbMat = new THREE.MeshStandardMaterial({ color: 0x334155 });
    const kb = new THREE.Mesh(kbGeo, kbMat);
    kb.position.set(0, 1.72, 0.4);
    group.add(kb);

    const cupGeo = new THREE.CylinderGeometry(0.12, 0.1, 0.28);
    const cupMat = new THREE.MeshStandardMaterial({ color: 0xd24939 });
    const cup = new THREE.Mesh(cupGeo, cupMat);
    cup.position.set(1.4, 1.84, 0.4);
    group.add(cup);

    // Pulsing hologram above desk
    const holoRingGeo = new THREE.RingGeometry(0.5, 0.7, 32);
    const holoRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, side: THREE.DoubleSide, transparent: true, opacity: 0.7 });
    const holoRing = new THREE.Mesh(holoRingGeo, holoRingMat);
    holoRing.rotation.x = -Math.PI / 2;
    holoRing.position.set(0, 3.4, 0);
    group.add(holoRing);
    this.pulsingRings.push(holoRing);
  }

  // 1. Git Repository Station
  buildGitStation(group) {
    // Octagonal Database Tower
    const towerGeo = new THREE.CylinderGeometry(1.5, 2.0, 4.5, 8);
    const towerMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      metalness: 0.8,
      roughness: 0.3
    });
    const tower = new THREE.Mesh(towerGeo, towerMat);
    tower.position.y = 2.6;
    tower.castShadow = true;
    group.add(tower);

    // Glowing Commit Rings around tower
    [-0.8, 0, 0.8].forEach((offsetY, idx) => {
      const ringGeo = new THREE.TorusGeometry(1.9 - idx * 0.15, 0.08, 16, 32);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xa855f7,
        emissive: 0x9333ea,
        emissiveIntensity: 1.0
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 2.6 + offsetY;
      group.add(ring);
      this.rotatingComponents.push({ mesh: ring, speed: (idx % 2 === 0 ? 1 : -1) * 0.8 });
    });

    // Git Branching Tree Spheres
    const branchSpheres = [
      { x: -1.2, y: 4.8, z: 0, col: 0xec4899 },
      { x: 0, y: 5.2, z: 0.8, col: 0xa855f7 },
      { x: 1.2, y: 4.8, z: -0.4, col: 0x38bdf8 }
    ];
    branchSpheres.forEach(pt => {
      const sGeo = new THREE.SphereGeometry(0.35, 16, 16);
      const sMat = new THREE.MeshStandardMaterial({ color: pt.col, emissive: pt.col, emissiveIntensity: 0.8 });
      const sp = new THREE.Mesh(sGeo, sMat);
      sp.position.set(pt.x, pt.y, pt.z);
      group.add(sp);
    });

    // Webhook Satellite Dish
    const dishGeo = new THREE.ConeGeometry(0.7, 0.4, 16, 1, true);
    const dishMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, wireframe: true });
    const dish = new THREE.Mesh(dishGeo, dishMat);
    dish.position.set(0, 5.8, 0);
    dish.rotation.x = Math.PI;
    group.add(dish);
    this.rotatingComponents.push({ mesh: dish, speed: 2.0 });
  }

  // 2. Jenkins Controller / Master Station
  buildJenkinsMasterStation(group) {
    // Main Command Tower (Styled with Jenkins Identity)
    const basePillarGeo = new THREE.CylinderGeometry(2.2, 2.6, 5.0, 6);
    const basePillarMat = new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      metalness: 0.7,
      roughness: 0.2
    });
    const basePillar = new THREE.Mesh(basePillarGeo, basePillarMat);
    basePillar.position.y = 2.8;
    basePillar.castShadow = true;
    group.add(basePillar);

    // Glowing Jenkins Bow-tie / Core Emblem
    const emblemGeo = new THREE.TorusKnotGeometry(0.8, 0.22, 64, 16, 2, 3);
    const emblemMat = new THREE.MeshStandardMaterial({
      color: 0xd24939,
      emissive: 0xef4444,
      emissiveIntensity: 1.2,
      roughness: 0.3
    });
    const emblem = new THREE.Mesh(emblemGeo, emblemMat);
    emblem.position.set(0, 3.2, 2.2);
    emblem.scale.set(0.6, 0.6, 0.6);
    group.add(emblem);
    this.rotatingComponents.push({ mesh: emblem, speed: 1.2 });

    // Radar / Dispatcher Crown on top
    const crownGeo = new THREE.CylinderGeometry(2.4, 2.0, 0.4, 16);
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x111827, metalness: 0.9 });
    const crown = new THREE.Mesh(crownGeo, crownMat);
    crown.position.y = 5.4;
    group.add(crown);

    // Hologram Pipeline Orchestrator Ring
    const holoGeo = new THREE.RingGeometry(1.6, 2.0, 32);
    const holoMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85
    });
    const holo = new THREE.Mesh(holoGeo, holoMat);
    holo.rotation.x = Math.PI / 2;
    holo.position.y = 6.2;
    group.add(holo);
    this.rotatingComponents.push({ mesh: holo, speed: -1.5 });
  }

  // 3. Build & Compile Station
  buildBuildStation(group) {
    // 4 Support Columns
    const colGeo = new THREE.CylinderGeometry(0.18, 0.18, 4.2);
    const colMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.8 });
    [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]].forEach(([cx, cz]) => {
      const col = new THREE.Mesh(colGeo, colMat);
      col.position.set(cx, 2.4, cz);
      group.add(col);
    });

    // Top Platform with Laser Projector
    const roofGeo = new THREE.BoxGeometry(4.0, 0.4, 4.0);
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x0f172a });
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.position.y = 4.6;
    group.add(roof);

    // Compilation Laser (Vertical scanning beam)
    const laserGeo = new THREE.CylinderGeometry(0.06, 0.06, 3.4);
    const laserMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.8 });
    const laser = new THREE.Mesh(laserGeo, laserMat);
    laser.position.y = 2.6;
    group.add(laser);
    group.userData.buildLaser = laser;

    // Center Rotating Industrial Gear / Processor Cube
    const procGeo = new THREE.BoxGeometry(1.4, 1.4, 1.4);
    const procMat = new THREE.MeshStandardMaterial({
      color: 0x78350f,
      emissive: 0xd97706,
      emissiveIntensity: 0.6,
      wireframe: true
    });
    const proc = new THREE.Mesh(procGeo, procMat);
    proc.position.y = 2.4;
    group.add(proc);
    this.rotatingComponents.push({ mesh: proc, speed: 2.5 });
  }

  // 4. Automated Testing Lab
  buildTestStation(group) {
    // High-tech Gateway Arch
    const archMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.8 });
    const leftPillar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.5, 0.5), archMat);
    leftPillar.position.set(-1.8, 2.5, 0);
    group.add(leftPillar);

    const rightPillar = new THREE.Mesh(new THREE.BoxGeometry(0.5, 4.5, 0.5), archMat);
    rightPillar.position.set(1.8, 2.5, 0);
    group.add(rightPillar);

    const topBeam = new THREE.Mesh(new THREE.BoxGeometry(4.1, 0.5, 0.5), archMat);
    topBeam.position.set(0, 4.8, 0);
    group.add(topBeam);

    // Holographic Scanner Barrier Sheet
    const sheetGeo = new THREE.PlaneGeometry(3.1, 4.0);
    const sheetMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide
    });
    const sheet = new THREE.Mesh(sheetGeo, sheetMat);
    sheet.position.set(0, 2.6, 0);
    group.add(sheet);
    group.userData.testBarrier = sheet;

    // Test Matrix Floating Hologram Cubes (Unit tests passed)
    const testCubes = [];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        const cGeo = new THREE.BoxGeometry(0.25, 0.25, 0.25);
        const cMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
        const cube = new THREE.Mesh(cGeo, cMat);
        cube.position.set((c - 1) * 0.7, 5.6 + (r - 1) * 0.5, 0);
        group.add(cube);
        testCubes.push(cube);
      }
    }
    group.userData.testCubes = testCubes;
  }

  // 5. Docker Registry Station
  buildDockerRegistryStation(group) {
    // Storage Silo Cylinder
    const siloGeo = new THREE.CylinderGeometry(2.0, 2.2, 4.8, 16);
    const siloMat = new THREE.MeshStandardMaterial({
      color: 0x0c4a6e,
      roughness: 0.3,
      metalness: 0.8
    });
    const silo = new THREE.Mesh(siloGeo, siloMat);
    silo.position.y = 2.7;
    silo.castShadow = true;
    group.add(silo);

    // Stacked Container Pods (Docker Containers)
    const podGeo = new THREE.BoxGeometry(1.6, 0.6, 0.9);
    const podMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      emissive: 0x0369a1,
      emissiveIntensity: 0.4
    });
    [1.5, 2.6, 3.7].forEach((py, idx) => {
      const pod = new THREE.Mesh(podGeo, podMat);
      pod.position.set(0, py, 1.8);
      pod.rotation.y = (idx % 2 === 0 ? 0.1 : -0.1);
      group.add(pod);
    });

    // Registry Crane Arm on top
    const craneGeo = new THREE.BoxGeometry(2.8, 0.15, 0.2);
    const craneMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const crane = new THREE.Mesh(craneGeo, craneMat);
    crane.position.set(0, 5.4, 0);
    group.add(crane);
    this.rotatingComponents.push({ mesh: crane, speed: 1.0 });
  }

  // 6. Staging Environment Station
  buildStagingStation(group) {
    // 2 Replica Pods on platform
    [-1.2, 1.2].forEach((px) => {
      const serverGeo = new THREE.BoxGeometry(1.2, 3.2, 1.4);
      const serverMat = new THREE.MeshStandardMaterial({ color: 0x164e63, metalness: 0.8 });
      const server = new THREE.Mesh(serverGeo, serverMat);
      server.position.set(px, 2.0, 0);
      server.castShadow = true;
      group.add(server);

      // Server LED blinkers
      for (let i = 0; i < 4; i++) {
        const ledGeo = new THREE.BoxGeometry(0.8, 0.1, 0.05);
        const ledMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee });
        const led = new THREE.Mesh(ledGeo, ledMat);
        led.position.set(px, 1.2 + i * 0.6, 0.72);
        group.add(led);
      }
    });

    // Holographic Shield Dome (QA acceptance boundary)
    const domeGeo = new THREE.SphereGeometry(2.8, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const domeMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });
    const dome = new THREE.Mesh(domeGeo, domeMat);
    dome.position.y = 0.6;
    group.add(dome);
    this.rotatingComponents.push({ mesh: dome, speed: 0.4 });
  }

  // 7. Production Cluster Station
  buildProductionStation(group) {
    // Kubernetes 4-Pod Cluster
    const clusterPositions = [
      [-1.3, -1.3], [1.3, -1.3],
      [-1.3, 1.3], [1.3, 1.3]
    ];
    clusterPositions.forEach(([px, pz]) => {
      const podGeo = new THREE.CylinderGeometry(0.7, 0.7, 3.4, 16);
      const podMat = new THREE.MeshStandardMaterial({
        color: 0x064e3b,
        metalness: 0.8,
        roughness: 0.2
      });
      const pod = new THREE.Mesh(podGeo, podMat);
      pod.position.set(px, 2.0, pz);
      pod.castShadow = true;
      group.add(pod);

      // Ring of active traffic
      const trRingGeo = new THREE.TorusGeometry(0.85, 0.05, 8, 24);
      const trRingMat = new THREE.MeshBasicMaterial({ color: 0x34d399 });
      const trRing = new THREE.Mesh(trRingGeo, trRingMat);
      trRing.rotation.x = Math.PI / 2;
      trRing.position.set(px, 2.5, pz);
      group.add(trRing);
      this.rotatingComponents.push({ mesh: trRing, speed: 3.0 });
    });

    // Central Load Balancer Tower
    const lbGeo = new THREE.CylinderGeometry(0.9, 1.1, 4.6, 8);
    const lbMat = new THREE.MeshStandardMaterial({
      color: 0x022c22,
      emissive: 0x10b981,
      emissiveIntensity: 0.5
    });
    const lb = new THREE.Mesh(lbGeo, lbMat);
    lb.position.y = 2.6;
    group.add(lb);

    // Production Crown Globe
    const globeGeo = new THREE.IcosahedronGeometry(1.2, 2);
    const globeMat = new THREE.MeshBasicMaterial({ color: 0x22c55e, wireframe: true });
    const globe = new THREE.Mesh(globeGeo, globeMat);
    globe.position.y = 5.8;
    group.add(globe);
    this.rotatingComponents.push({ mesh: globe, speed: 1.5 });
  }

  // Text Sprite Factory for crisp labels in 3D
  createTextSprite(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 384;
    canvas.height = 72;
    const ctx = canvas.getContext('2d');

    // Rounded background box
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    const r = 12;
    ctx.beginPath();
    ctx.moveTo(r, 0);
    ctx.lineTo(384 - r, 0);
    ctx.quadraticCurveTo(384, 0, 384, r);
    ctx.lineTo(384, 72 - r);
    ctx.quadraticCurveTo(384, 72, 384 - r, 72);
    ctx.lineTo(r, 72);
    ctx.quadraticCurveTo(0, 72, 0, 72 - r);
    ctx.lineTo(0, r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Text
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 192, 36);

    const texture = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: texture, transparent: true });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(7.5, 1.4, 1);
    return sprite;
  }

  // Connecting Pipelines (Conduits between each adjacent station)
  buildConduits() {
    for (let i = 0; i < this.stationPositions.length - 1; i++) {
      const p1 = this.stationPositions[i].clone();
      const p2 = this.stationPositions[i + 1].clone();

      // Lift start and end off the ground to platform level
      p1.y = 1.6;
      p2.y = 1.6;

      // Arc curve midpoint
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      mid.y = 3.8;

      const curve = new THREE.CatmullRomCurve3([p1, mid, p2]);
      this.conduitCurves.push(curve);

      // Tube mesh
      const tubeGeo = new THREE.TubeGeometry(curve, 32, 0.18, 8, false);
      const tubeMat = new THREE.MeshStandardMaterial({
        color: 0x0284c7,
        emissive: 0x0369a1,
        emissiveIntensity: 0.35,
        transparent: true,
        opacity: 0.75,
        roughness: 0.2
      });
      const tube = new THREE.Mesh(tubeGeo, tubeMat);
      this.scene.add(tube);
      this.conduitTubes.push(tube);

      // Particle Flow along Conduit
      const particleCount = 20;
      const partGeo = new THREE.BufferGeometry();
      const posArr = new Float32Array(particleCount * 3);
      for (let p = 0; p < particleCount; p++) {
        const pt = curve.getPoint(p / particleCount);
        posArr[p * 3] = pt.x;
        posArr[p * 3 + 1] = pt.y;
        posArr[p * 3 + 2] = pt.z;
      }
      partGeo.setAttribute('position', new THREE.BufferAttribute(posArr, 3));
      const partMat = new THREE.PointsMaterial({
        color: 0x38bdf8,
        size: 0.55,
        transparent: true,
        opacity: 0.8
      });
      const pSystem = new THREE.Points(partGeo, partMat);
      pSystem.userData = { curve: curve, offsets: Array.from({ length: particleCount }, (_, idx) => idx / particleCount) };
      this.scene.add(pSystem);
      this.particlesList.push(pSystem);
    }
  }

  // The Flying "Build Payload" Object
  buildPayloadObject() {
    const group = new THREE.Group();

    // Central Glowing Cube
    const cubeGeo = new THREE.BoxGeometry(1.2, 1.2, 1.2);
    const cubeMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 1.0,
      metalness: 0.5,
      roughness: 0.2
    });
    const cube = new THREE.Mesh(cubeGeo, cubeMat);
    group.add(cube);
    group.userData.cubeMesh = cube;

    // Outer Orbiting Wireframe Diamond
    const diaGeo = new THREE.OctahedronGeometry(1.4, 0);
    const diaMat = new THREE.MeshBasicMaterial({ color: 0xffffff, wireframe: true, transparent: true, opacity: 0.8 });
    const dia = new THREE.Mesh(diaGeo, diaMat);
    group.add(dia);
    group.userData.diaMesh = dia;

    // Dedicated PointLight following the payload
    const pLight = new THREE.PointLight(0x38bdf8, 1.5, 12);
    group.add(pLight);
    group.userData.pointLight = pLight;

    // Initial position at Station 0
    group.position.copy(this.stationPositions[0]);
    group.position.y = 2.4;
    this.scene.add(group);
    this.payloadMesh = group;
  }

  // Live incoming user traffic particles around Production Cluster
  buildTrafficParticles() {
    const count = 60;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const angles = [];
    const radii = [];

    const prodCenter = this.stationPositions[7];
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const rad = 3.5 + Math.random() * 4.0;
      angles.push(ang);
      radii.push(rad);

      pos[i * 3] = prodCenter.x + Math.cos(ang) * rad;
      pos[i * 3 + 1] = 1.0 + Math.random() * 3.5;
      pos[i * 3 + 2] = prodCenter.z + Math.sin(ang) * rad;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({ color: 0x34d399, size: 0.45, transparent: true, opacity: 0.75 });
    this.trafficParticles = new THREE.Points(geo, mat);
    this.trafficParticles.userData = { angles, radii, center: prodCenter };
    this.scene.add(this.trafficParticles);
  }

  // Update Payload Visual Material based on active Stage
  updatePayloadStageVisual(stageIdx) {
    if (!this.payloadMesh) return;
    const stageColor = state.stationsData[stageIdx].color;
    const cube = this.payloadMesh.userData.cubeMesh;
    const pLight = this.payloadMesh.userData.pointLight;

    cube.material.color.setHex(stageColor);
    cube.material.emissive.setHex(stageColor);
    pLight.color.setHex(stageColor);

    // Scale effect
    this.payloadMesh.scale.set(1.4, 1.4, 1.4);
    setTimeout(() => {
      if (this.payloadMesh) this.payloadMesh.scale.set(1.0, 1.0, 1.0);
    }, 250);
  }

  // Mouse Raycasting & Hover Events
  onMouseMove(event) {
    this.mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
    this.mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.stationObjects, true);

    const tooltip = document.getElementById('tooltip-3d');

    if (intersects.length > 0) {
      let root = intersects[0].object;
      while (root.parent && typeof root.userData.id !== 'number' && root.parent !== this.scene) {
        root = root.parent;
      }

      if (root.userData && root.userData.data) {
        this.hoveredStation = root;
        document.body.style.cursor = 'pointer';
        if (tooltip) {
          tooltip.style.display = 'block';
          tooltip.style.left = `${event.clientX}px`;
          tooltip.style.top = `${event.clientY}px`;
          tooltip.textContent = `Trạm ${root.userData.id + 1}: ${root.userData.data.name}`;
        }
        return;
      }
    }

    this.hoveredStation = null;
    document.body.style.cursor = 'default';
    if (tooltip) tooltip.style.display = 'none';
  }

  onMouseClick(event) {
    // Only handle clicks if not clicking on UI overlay
    if (event.target && event.target.closest && event.target.closest('.interactive')) return;

    const mouse = new THREE.Vector2(
      (event.clientX / window.innerWidth) * 2 - 1,
      -(event.clientY / window.innerHeight) * 2 + 1
    );

    this.raycaster.setFromCamera(mouse, this.camera);
    const intersects = this.raycaster.intersectObjects(this.stationObjects, true);

    if (intersects.length > 0) {
      let root = intersects[0].object;
      while (root.parent && typeof root.userData.id !== 'number' && root.parent !== this.scene) {
        root = root.parent;
      }

      if (root.userData && typeof root.userData.id === 'number') {
        const id = root.userData.id;
        if (pipeline) pipeline.selectStation(id, true);
      }
    }
  }

  // Camera Smooth Preset Transitions
  setCameraPreset(preset) {
    switch (preset) {
      case 'overview':
        this.targetCamera = new THREE.Vector3(6, 45, 75);
        this.targetLookAt = new THREE.Vector3(6, 3, 2);
        break;
      case 'dev':
        this.targetCamera = new THREE.Vector3(-42, 10, 16);
        this.targetLookAt = new THREE.Vector3(-42, 2.5, 0);
        break;
      case 'git':
        this.targetCamera = new THREE.Vector3(-30, 12, 26);
        this.targetLookAt = new THREE.Vector3(-30, 3, 10);
        break;
      case 'jenkins':
        this.targetCamera = new THREE.Vector3(-16, 14, 12);
        this.targetLookAt = new THREE.Vector3(-16, 3.5, -6);
        break;
      case 'build':
        this.targetCamera = new THREE.Vector3(-2, 12, 26);
        this.targetLookAt = new THREE.Vector3(-2, 3, 10);
        break;
      case 'test':
        this.targetCamera = new THREE.Vector3(12, 12, 12);
        this.targetLookAt = new THREE.Vector3(12, 3.5, -6);
        break;
      case 'docker':
        this.targetCamera = new THREE.Vector3(26, 12, 26);
        this.targetLookAt = new THREE.Vector3(26, 3, 10);
        break;
      case 'prod':
        this.targetCamera = new THREE.Vector3(50, 14, 24);
        this.targetLookAt = new THREE.Vector3(50, 3, 4);
        break;
    }
  }

  // Focus directly on a station
  focusOnStation(idx) {
    const pos = this.stationPositions[idx];
    this.targetCamera = new THREE.Vector3(pos.x + 2, pos.y + 10, pos.z + 18);
    this.targetLookAt = new THREE.Vector3(pos.x, pos.y + 2.5, pos.z);

    const camSelect = document.getElementById('select-camera');
    if (camSelect) {
      const presets = ['dev', 'git', 'jenkins', 'build', 'test', 'docker', 'prod', 'prod'];
      if (presets[idx]) camSelect.value = presets[idx];
    }
  }

  onWindowResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  // Main Render Loop
  animate() {
    requestAnimationFrame(() => this.animate());

    const delta = this.clock.getDelta();
    const time = this.clock.getElapsedTime();

    // 1. Smooth Camera Movement (snappy 0.08)
    if (this.targetCamera && this.targetLookAt) {
      this.camera.position.lerp(this.targetCamera, 0.08);
      this.controls.target.lerp(this.targetLookAt, 0.08);
      if (this.camera.position.distanceTo(this.targetCamera) < 0.2) {
        this.targetCamera = null;
        this.targetLookAt = null;
      }
    }
    this.controls.update();

    // 2. Rotate components
    this.rotatingComponents.forEach(item => {
      item.mesh.rotation.y += item.speed * delta;
    });

    // 3. Pulse rings
    this.pulsingRings.forEach(ring => {
      const s = 1.0 + Math.sin(time * 3) * 0.15;
      ring.scale.set(s, s, s);
    });

    // 4. Update particle flow along conduits
    this.particlesList.forEach(ps => {
      const curve = ps.userData.curve;
      const offsets = ps.userData.offsets;
      const posAttr = ps.geometry.attributes.position;
      const speed = 0.4 * state.speed;

      for (let i = 0; i < offsets.length; i++) {
        offsets[i] = (offsets[i] + speed * delta) % 1.0;
        const pt = curve.getPoint(offsets[i]);
        posAttr.setXYZ(i, pt.x, pt.y, pt.z);
      }
      posAttr.needsUpdate = true;
    });

    // 5. Update Production Traffic Particles
    if (this.trafficParticles) {
      const { angles, radii, center } = this.trafficParticles.userData;
      const posAttr = this.trafficParticles.geometry.attributes.position;
      for (let i = 0; i < angles.length; i++) {
        angles[i] += (0.8 + (i % 3) * 0.4) * delta;
        const x = center.x + Math.cos(angles[i]) * radii[i];
        const z = center.z + Math.sin(angles[i]) * radii[i];
        posAttr.setX(i, x);
        posAttr.setZ(i, z);
      }
      posAttr.needsUpdate = true;
    }

    // 6. Animate Payload Drone
    if (this.payloadMesh) {
      this.payloadMesh.userData.diaMesh.rotation.y += 1.5 * delta;
      this.payloadMesh.userData.diaMesh.rotation.x += 1.0 * delta;
      // Gentle floating bobbing
      this.payloadMesh.userData.cubeMesh.position.y = Math.sin(time * 4) * 0.12;
    }

    // 7. Pipeline Transition Step updates
    if (pipeline) {
      pipeline.update(delta);
    }

    this.renderer.render(this.scene, this.camera);
  }
}

// Pipeline Controller (CI/CD State Machine)
class PipelineController {
  constructor() {
    this.sceneManager = null;
    this.stepTimer = 0;
    this.stageDuration = 4.0; // Seconds per stage transition
    this.isTransitioning = false;
    this.transitProgress = 0;
    this.startPos = new THREE.Vector3();
    this.endPos = new THREE.Vector3();
  }

  setSceneManager(mgr) {
    this.sceneManager = mgr;
    this.updateUI();
  }

  start() {
    sound.init();
    state.isRunning = true;
    state.isPaused = false;
    const centerBanner = document.getElementById('center-start-banner');
    if (centerBanner) centerBanner.classList.add('hidden');
    this.log(`[PIPELINE START] Khởi chạy Build #${state.buildNumber} với kịch bản: ${state.scenario.toUpperCase()}`, 'stage');
    this.setStageStatus(state.currentStage, 'running');
    this.selectStation(state.currentStage, true);
    this.updateUI();
    sound.playTransitSound();
  }

  pause() {
    state.isPaused = !state.isPaused;
    this.log(`[PIPELINE] Trạng thái: ${state.isPaused ? 'TẠM DỪNG' : 'TIẾP TỤC'}`, 'warn');
    if (state.isPaused && voice) voice.stop();
    this.updateUI();
  }

  reset() {
    state.isRunning = false;
    state.isPaused = false;
    state.currentStage = 0;
    this.isTransitioning = false;
    this.transitProgress = 0;
    state.buildNumber++;
    if (voice) voice.stop();

    const centerBanner = document.getElementById('center-start-banner');
    if (centerBanner) centerBanner.classList.remove('hidden');

    const rebuildBanner = document.getElementById('rebuild-banner');
    if (rebuildBanner) rebuildBanner.classList.add('hidden');
    state.isRebuilding = false;

    // Reset station statuses
    state.stationsData.forEach((st, idx) => {
      st.status = 'idle';
      const obj = this.sceneManager.stationObjects[idx];
      if (obj && obj.userData.statusRing) {
        obj.userData.statusRing.material.color.setHex(0x334155);
        obj.userData.statusRing.material.emissive.setHex(0x1e293b);
      }
    });

    // Reset Test barrier if was red
    const testBarrier = this.sceneManager.stationObjects[4].userData.testBarrier;
    if (testBarrier) {
      testBarrier.material.color.setHex(0x10b981);
    }

    // Reset payload position
    if (this.sceneManager.payloadMesh) {
      this.sceneManager.payloadMesh.position.copy(this.sceneManager.stationPositions[0]);
      this.sceneManager.payloadMesh.position.y = 2.4;
      this.sceneManager.updatePayloadStageVisual(0);
    }

    this.log(`----------------------------------------`, 'info');
    this.log(`[RESET] Đã khởi tạo lại môi trường cho Build #${state.buildNumber}`, 'info');
    this.updateUI();
    this.selectStation(0);
  }

  nextStep() {
    sound.init();
    if (state.currentStage < 7) {
      this.completeCurrentStageAndAdvance();
    }
  }

  completeCurrentStageAndAdvance() {
    const cur = state.currentStage;

    // Check if test failure scenario triggered at Stage 4 (Test Lab)
    const shouldFail = (cur === 4) && (state.scenario === 'fail_test' || (state.scenario === 'fail_and_rebuild' && !state.isRebuilding));
    if (shouldFail) {
      this.handleTestFailure();
      return;
    }

    // Mark current as SUCCESS
    this.setStageStatus(cur, 'success');
    sound.playStepSound();

    // Advance to next stage
    if (cur < 7) {
      const next = cur + 1;
      this.startTransition(cur, next);
    } else {
      // Completed full pipeline!
      state.isRunning = false;
      this.log(`[SUCCESS] Pipeline Build #${state.buildNumber} HOÀN TẤT THÀNH CÔNG!`, 'success');
      this.log(`[NOTIFICATION] Jenkins gửi Webhook thông báo thành công lên kênh Slack #devops!`, 'info');
      sound.playSuccessSound();

      const narrationEl = document.getElementById('narration-text');
      if (narrationEl) {
        if (state.isRebuilding) {
          narrationEl.textContent = `🎉 VÒNG LẶP SỬA LỖI & REBUILD THÀNH CÔNG (BUILD #${state.buildNumber}): Lỗi kiểm thử đã được lập trình viên sửa triệt để. Code vượt qua 100% bài test và đã deploy an toàn lên Production!`;
        } else {
          narrationEl.textContent = `🎉 PIPELINE HOÀN TẤT THÀNH CÔNG: Quy trình CI/CD tự động hóa kết thúc trọn vẹn, người dùng thực tế đang sử dụng phiên bản mới nhất!`;
        }
      }

      if (voice && voice.enabled) {
        if (state.isRebuilding) {
          voice.speakEvent('pipeline_success', "Chúc mừng! Vòng lặp sửa lỗi và rebuild đã thành công rực rỡ. Toàn bộ mã nguồn đã vượt qua kiểm thử và triển khai an toàn lên Production.");
        } else {
          voice.speakEvent('pipeline_success', "Chúc mừng! Toàn bộ quy trình CI/CD với Jenkins đã hoàn tất thành công. Ứng dụng đã sẵn sàng phục vụ người dùng trên Production.");
        }
      }

      this.updateUI();
    }
  }

  startTransition(fromIdx, toIdx) {
    this.isTransitioning = true;
    this.transitProgress = 0;
    state.currentStage = toIdx;
    this.setStageStatus(toIdx, 'running');
    this.sceneManager.updatePayloadStageVisual(toIdx);

    this.logStageDetails(toIdx);
    this.updateUI();
    sound.playTransitSound();
  }

  handleTestFailure() {
    state.isRunning = false;
    this.setStageStatus(4, 'failed');

    // Make test barrier flash red alarm
    const testBarrier = this.sceneManager.stationObjects[4].userData.testBarrier;
    if (testBarrier) {
      testBarrier.material.color.setHex(0xef4444);
    }

    // Flash Jenkins Master status ring red
    const jenkinsObj = this.sceneManager.stationObjects[2];
    if (jenkinsObj && jenkinsObj.userData.statusRing) {
      jenkinsObj.userData.statusRing.material.color.setHex(0xef4444);
      jenkinsObj.userData.statusRing.material.emissive.setHex(0xb91c1c);
    }

    this.log(`[TEST FAILED] 2 Unit Tests bị lỗi: AssertionError at test_payment_service.py:84`, 'error');
    this.log(`[SONARQUBE] Quality Gate FAILED (Coverage 64% < Yêu cầu 80%)`, 'error');
    this.log(`[JENKINS HALT] Pipeline lập tức dừng lại! Mã nguồn lỗi KHÔNG được đóng gói và KHÔNG deploy!`, 'error');
    this.log(`[SLACK ALERT] Gửi thông báo khẩn cấp tới Developer qua Webhook Slack kèm stacktrace!`, 'warn');
    sound.playFailSound();

    if (voice && voice.enabled) {
      voice.speakEvent('test_failed', "Cảnh báo! Phát hiện lỗi kiểm thử tự động. Jenkins đã ngừng khẩn cấp pipeline, kích hoạt lệnh rollback và gửi thông báo về máy lập trình viên để sửa bug.");
    }

    const narrationEl = document.getElementById('narration-text');
    if (narrationEl) {
      narrationEl.textContent = '🚨 PHÁT HIỆN LỖI KIỂM THỬ: Unit test bị hỏng! Jenkins lập tức dừng quy trình, phát còi cảnh báo và gửi báo cáo lỗi ngược về Developer để sửa bug.';
    }

    // Show Rebuild button
    const rebuildBanner = document.getElementById('rebuild-banner');
    if (rebuildBanner) {
      rebuildBanner.classList.remove('hidden');
    }

    this.updateUI();

    // If scenario is fail_and_rebuild, auto-trigger the feedback loop after 3s
    if (state.scenario === 'fail_and_rebuild') {
      setTimeout(() => {
        if (!state.isRunning && !state.isRebuilding) {
          this.executeRebuildLoop();
        }
      }, 3000);
    }
  }

  executeRebuildLoop() {
    const rebuildBanner = document.getElementById('rebuild-banner');
    if (rebuildBanner) rebuildBanner.classList.add('hidden');

    state.isRebuilding = true;
    state.isRunning = false;

    this.log(`========================================`, 'info');
    this.log(`[FEEDBACK LOOP] 🔁 BẮT ĐẦU QUY TRÌNH PHẢN HỒI LỖI & SỬA BUG (CI/CD FEEDBACK)`, 'stage');
    this.log(`[DEV WORKSTATION] Developer nhận thông báo Slack, phân tích stacktrace và tiến hành sửa code...`, 'info');

    const narrationEl = document.getElementById('narration-text');
    if (narrationEl) {
      narrationEl.textContent = '👨‍💻 DEVELOPER SỬA CODE: Lập trình viên nhận báo cáo lỗi từ Jenkins, sửa mã nguồn trong payment_service.py và chuẩn bị commit bản Hotfix...';
    }

    if (voice && voice.enabled) {
      voice.speakEvent('rebuild_fix', "Lập trình viên nhận báo cáo lỗi từ Jenkins, đang sửa code và commit hotfix lên Git để tự động kích hoạt build lại.");
    }

    // Focus camera on Developer Workstation
    this.selectStation(0);

    // Make payload return to developer station
    if (this.sceneManager.payloadMesh) {
      this.sceneManager.payloadMesh.position.copy(this.sceneManager.stationPositions[0]);
      this.sceneManager.payloadMesh.position.y = 2.4;
      this.sceneManager.updatePayloadStageVisual(0);
    }

    // After 2.6 seconds, commit and trigger rebuild
    setTimeout(() => {
      this.log(`[GIT HOTFIX] git add . && git commit -m "fix(payment): resolve null pointer exception"`, 'cmd');
      this.log(`[GIT PUSH] git push origin main -> Đẩy mã nguồn đã sửa lên Git Repository`, 'cmd');
      this.log(`[WEBHOOK EVENT] Git tự động bắn Webhook sang Jenkins Controller!`, 'info');

      state.buildNumber++;
      this.log(`[REBUILD] 🚀 KHỞI CHẠY BUILD #${state.buildNumber} (REBUILD SAU KHI FIX BUG)`, 'stage');

      if (narrationEl) {
        narrationEl.textContent = `🔁 TỰ ĐỘNG BUILD LẠI (BUILD #${state.buildNumber}): Code đã sửa lỗi được đẩy lên Git. Jenkins nhận Webhook và tự động chạy lại toàn bộ Pipeline từ đầu!`;
      }

      // Reset station indicators for fresh rebuild
      state.stationsData.forEach((st, idx) => {
        st.status = 'idle';
        const obj = this.sceneManager.stationObjects[idx];
        if (obj && obj.userData.statusRing) {
          obj.userData.statusRing.material.color.setHex(0x334155);
          obj.userData.statusRing.material.emissive.setHex(0x1e293b);
        }
      });

      // Restore Test Barrier to clean cyan/green
      const testBarrier = this.sceneManager.stationObjects[4].userData.testBarrier;
      if (testBarrier) {
        testBarrier.material.color.setHex(0x10b981);
      }

      // Restore Jenkins status
      const jenkinsObj = this.sceneManager.stationObjects[2];
      if (jenkinsObj && jenkinsObj.userData.statusRing) {
        jenkinsObj.userData.statusRing.material.color.setHex(0x334155);
        jenkinsObj.userData.statusRing.material.emissive.setHex(0x1e293b);
      }

      // Start the rebuild run
      state.currentStage = 0;
      state.isRunning = true;
      state.isPaused = false;
      this.setStageStatus(0, 'running');
      this.updateUI();
      sound.playTransitSound();
    }, 2800);
  }

  setStageStatus(idx, status) {
    state.stationsData[idx].status = status;
    const obj = this.sceneManager.stationObjects[idx];
    if (!obj || !obj.userData.statusRing) return;

    const ring = obj.userData.statusRing;
    if (status === 'running') {
      ring.material.color.setHex(0xf59e0b);
      ring.material.emissive.setHex(0xd97706);
    } else if (status === 'success') {
      ring.material.color.setHex(0x10b981);
      ring.material.emissive.setHex(0x059669);
    } else if (status === 'failed') {
      ring.material.color.setHex(0xef4444);
      ring.material.emissive.setHex(0xdc2626);
    }
  }

  selectStation(idx, triggerVoice = false) {
    this.selectedStationIdx = idx;
    this.sceneManager.focusOnStation(idx);
    const data = state.stationsData[idx];

    // Populate Basic Inspector UI
    const iconEl = document.getElementById('inspector-icon');
    if (iconEl) iconEl.textContent = data.icon;
    const titleEl = document.getElementById('inspector-title');
    if (titleEl) titleEl.textContent = `Trạm ${idx + 1}: ${data.name}`;
    const subEl = document.getElementById('inspector-subtitle');
    if (subEl) subEl.textContent = data.subtitle;

    // Status pill
    const pill = document.getElementById('inspector-status');
    if (pill) {
      pill.className = `status-pill status-${data.status}`;
      pill.textContent = data.status.toUpperCase();
    }

    // Core Role
    const roleEl = document.getElementById('inspector-core-role');
    if (roleEl) roleEl.textContent = data.coreRole || data.desc;

    // Workflow List
    const wfList = document.getElementById('inspector-workflow-list');
    if (wfList && data.workflow) {
      wfList.innerHTML = '';
      data.workflow.forEach(step => {
        const li = document.createElement('li');
        li.textContent = step;
        wfList.appendChild(li);
      });
    }

    // Commands Box
    const cmdBox = document.getElementById('inspector-cmd-box');
    if (cmdBox) cmdBox.textContent = data.commands || data.action;

    // IO
    const inputEl = document.getElementById('inspector-input-text');
    if (inputEl) inputEl.textContent = data.input || data.packageInfo;
    const outputEl = document.getElementById('inspector-output-text');
    if (outputEl) outputEl.textContent = data.output || data.nextAction;

    // Failure
    const failEl = document.getElementById('inspector-failure-text');
    if (failEl) failEl.textContent = data.failureScenario || 'Kiểm tra log console để tìm nguyên nhân.';

    // Tech Tags
    const tagsContainer = document.getElementById('inspector-tags');
    if (tagsContainer) {
      tagsContainer.innerHTML = '';
      data.tags.forEach(tag => {
        const span = document.createElement('span');
        span.className = 'tech-tag';
        span.textContent = tag;
        tagsContainer.appendChild(span);
      });
    }

    // Update Narration Banner
    const narrationEl = document.getElementById('narration-text');
    if (narrationEl && data.story) {
      narrationEl.textContent = data.story;
    }

    // Populate Deep Dive Modal
    const mIcon = document.getElementById('modal-icon');
    if (mIcon) mIcon.textContent = data.icon;
    const mTitle = document.getElementById('modal-title');
    if (mTitle) mTitle.textContent = `Trạm ${idx + 1}: ${data.name} (${data.subtitle})`;
    const mRole = document.getElementById('modal-role');
    if (mRole) mRole.textContent = data.coreRole || data.desc;

    const mWf = document.getElementById('modal-workflow');
    if (mWf && data.workflow) {
      mWf.innerHTML = '';
      data.workflow.forEach(step => {
        const li = document.createElement('li');
        li.textContent = step;
        mWf.appendChild(li);
      });
    }

    const mIn = document.getElementById('modal-input');
    if (mIn) mIn.textContent = data.input;
    const mOut = document.getElementById('modal-output');
    if (mOut) mOut.textContent = data.output;
    const mCmd = document.getElementById('modal-commands');
    if (mCmd) mCmd.textContent = data.commands;
    const mFail = document.getElementById('modal-failure');
    if (mFail) mFail.textContent = data.failureScenario;
    const mJk = document.getElementById('modal-jenkins');
    if (mJk) mJk.textContent = data.jenkinsSnippet;

    // Highlight dock item
    document.querySelectorAll('.stage-node').forEach((el, i) => {
      if (i === idx) el.classList.add('active-stage');
      else el.classList.remove('active-stage');
    });

    // Voiceover narration trigger if requested
    if (triggerVoice && voice && voice.enabled) {
      voice.speakStation(idx);
    }
  }

  log(text, type = 'info') {
    const term = document.getElementById('terminal-logs');
    const line = document.createElement('div');
    line.className = `log-line log-${type}`;

    const timestamp = new Date().toLocaleTimeString();
    line.textContent = `[${timestamp}] ${text}`;
    term.appendChild(line);
    term.scrollTop = term.scrollHeight;
  }

  logStageDetails(stageIdx) {
    const data = state.stationsData[stageIdx];
    this.log(`----------------------------------------`, 'info');
    this.log(`[STAGE ${stageIdx + 1}] BẮT ĐẦU: ${data.name.toUpperCase()}`, 'stage');
    this.log(`[EXECUTE] ${data.action}`, 'cmd');
    this.log(`[ARTIFACT] ${data.packageInfo}`, 'info');
  }

  update(delta) {
    if (!state.isRunning || state.isPaused) return;

    if (this.isTransitioning) {
      // Advance payload along conduit curve
      const curveIdx = state.currentStage - 1;
      const curve = this.sceneManager.conduitCurves[curveIdx];

      if (curve) {
        this.transitProgress += (delta * 0.45 * state.speed);
        if (this.transitProgress >= 1.0) {
          this.transitProgress = 1.0;
          this.isTransitioning = false;
          this.stepTimer = 0;
          // Landed at destination
          this.sceneManager.payloadMesh.position.copy(this.sceneManager.stationPositions[state.currentStage]);
          this.sceneManager.payloadMesh.position.y = 2.4;
          this.selectStation(state.currentStage, true);
        } else {
          const pt = curve.getPoint(this.transitProgress);
          this.sceneManager.payloadMesh.position.copy(pt);
        }
      }
    } else {
      // Station processing time
      this.stepTimer += delta * state.speed;
      if (this.stepTimer >= this.stageDuration) {
        this.stepTimer = 0;
        this.completeCurrentStageAndAdvance();
      }
    }
  }

  updateUI() {
    // Play/Pause button
    const playBtn = document.getElementById('btn-play-pause');
    const playBtnText = document.getElementById('play-btn-text');
    if (state.isRunning && !state.isPaused) {
      playBtnText.textContent = 'Tạm Dừng';
      playBtn.classList.remove('btn-primary');
      playBtn.classList.add('btn-active');
    } else if (state.isRunning && state.isPaused) {
      playBtnText.textContent = 'Tiếp Tục';
      playBtn.classList.add('btn-primary');
    } else {
      playBtnText.textContent = 'Bắt Đầu Pipeline';
      playBtn.classList.add('btn-primary');
      playBtn.classList.remove('btn-active');
    }

    // Overall Progress %
    const percent = Math.round((state.currentStage / 7) * 100);
    document.getElementById('pipeline-overall-percent').textContent = `${percent}% HOÀN THÀNH`;

    // Status Badge
    const badgeText = document.getElementById('build-badge-text');
    const dot = document.getElementById('status-dot');
    badgeText.textContent = `BUILD #${state.buildNumber} : ${state.isRunning ? 'ĐANG CHẠY' : (state.stationsData[4].status === 'failed' ? 'THẤT BẠI' : 'HOÀN TẤT')}`;
    if (state.stationsData[4].status === 'failed') {
      dot.style.backgroundColor = '#ef4444';
      dot.style.boxShadow = '0 0 8px #ef4444';
    } else if (state.isRunning) {
      dot.style.backgroundColor = '#f59e0b';
      dot.style.boxShadow = '0 0 8px #f59e0b';
    } else {
      dot.style.backgroundColor = '#10b981';
      dot.style.boxShadow = '0 0 8px #10b981';
    }

    // Dock stages classes
    document.querySelectorAll('.stage-node').forEach((node, i) => {
      const st = state.stationsData[i].status;
      node.className = 'stage-node';
      if (i === state.currentStage) node.classList.add('active-stage');
      if (st === 'success') node.classList.add('passed-stage');
      if (st === 'failed') node.classList.add('failed-stage');
    });
  }
}

// Global Action Handlers exposed on window for 100% reliable execution
let lastToggleTime = 0;
window.handlePlayPause = function(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  const now = Date.now();
  if (now - lastToggleTime < 350) {
    console.log('[DEBOUNCE] Bỏ qua click trùng lặp');
    return;
  }
  lastToggleTime = now;

  console.log('[ACTION] Bắt Đầu / Tạm Dừng Pipeline');
  if (!pipeline) return;
  if (!state.isRunning) {
    pipeline.start();
  } else {
    pipeline.pause();
  }
};

window.handleNextStep = function(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  console.log('[ACTION] Bước Tiếp');
  if (pipeline) pipeline.nextStep();
};

window.handleReset = function(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  console.log('[ACTION] Đặt Lại');
  if (pipeline) pipeline.reset();
};

window.handleScenarioChange = function(val) {
  state.scenario = val;
  if (pipeline) pipeline.log(`[CONFIG] Đã chuyển sang kịch bản: ${val === 'success' ? '100% THÀNH CÔNG' : 'LỖI KIỂM THỬ (TEST FAIL)'}`, 'warn');
};

window.handleSpeedChange = function(val) {
  state.speed = parseFloat(val);
};

window.handleCameraChange = function(val) {
  if (sceneApp) sceneApp.setCameraPreset(val);
};

window.handleSoundToggle = function(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  sound.enabled = !sound.enabled;
  const icon = document.getElementById('sound-icon');
  if (icon) icon.textContent = sound.enabled ? '🔊' : '🔇';
};

window.handleVoiceToggle = function(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  voice.enabled = !voice.enabled;
  if (!voice.enabled) {
    voice.stop();
  }
  const icon = document.getElementById('voice-icon');
  const txt = document.getElementById('voice-text');
  const btn = document.getElementById('btn-voice-toggle');
  if (icon) icon.textContent = voice.enabled ? '🎙️' : '🔇';
  if (txt) txt.textContent = voice.enabled ? 'Thuyết Minh: BẬT' : 'Thuyết Minh: TẮT';
  if (btn) {
    if (voice.enabled) btn.classList.add('active-voice');
    else btn.classList.remove('active-voice');
  }
};

window.speakCurrentStation = function(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  const currentIdx = (pipeline && typeof pipeline.selectedStationIdx === 'number') ? pipeline.selectedStationIdx : state.currentStage;
  if (voice) {
    voice.speakStation(currentIdx);
  }
};

window.selectStage = function(idx) {
  console.log('[ACTION] Chọn trạm:', idx);
  if (pipeline) pipeline.selectStation(idx, true);
};

window.switchTab = function(tabName) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));

  const btn = document.querySelector(`.tab-btn[data-tab="${tabName}"]`);
  if (btn) btn.classList.add('active');
  const content = document.getElementById(`tab-${tabName}`);
  if (content) content.classList.add('active');
};

window.handleClearLogs = function(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  const term = document.getElementById('terminal-logs');
  if (term) term.innerHTML = '';
};

window.triggerRebuildFix = function(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  console.log('[ACTION] Kích hoạt Sửa Bug & Rebuild Loop');
  if (pipeline) pipeline.executeRebuildLoop();
};

window.switchInspTab = function(tabName) {
  document.querySelectorAll('.insp-tab-btn').forEach(btn => {
    if (btn.getAttribute('data-insptab') === tabName) btn.classList.add('active');
    else btn.classList.remove('active');
  });

  const allTabs = ['overview', 'commands', 'io', 'trouble'];
  allTabs.forEach(name => {
    const el = document.getElementById(`insptab-${name}`);
    if (el) el.style.display = (name === tabName) ? 'block' : 'none';
  });
};

window.openDeepDiveModal = function(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  const modal = document.getElementById('deep-dive-modal');
  if (modal) modal.classList.add('active');
};

window.closeDeepDiveModal = function(e) {
  if (e && e.stopPropagation) e.stopPropagation();
  const modal = document.getElementById('deep-dive-modal');
  if (modal) modal.classList.remove('active');
};

// Global instances
let sceneApp = null;
let pipeline = null;

// Initialize on DOM Ready
function initApplication() {
  if (sceneApp && pipeline) return; // Prevent double init
  sceneApp = new CICDScene();
  pipeline = new PipelineController();
  pipeline.setSceneManager(sceneApp);

  window.sceneApp = sceneApp;
  window.pipeline = pipeline;

  // Select initial stage 0
  pipeline.selectStation(0);
}

if (document.readyState === 'loading') {
  window.addEventListener('DOMContentLoaded', initApplication);
} else {
  initApplication();
}
