# 輕合 CoCalm

> 無痛分組，安心合作 — 大學生低焦慮匿名分組媒合、微觀焦慮 Check-in 與師長 SEL 班級經營平台。

本專案為純前端 React + Vite + Tailwind CSS v4 + TypeScript 單頁應用（SPA），狀態儲存於瀏覽器 `localStorage`，可透過 GitHub Actions 一鍵自動部署至 **GitHub Pages**。

---

## 技術棧

- **核心框架**：React 19 + TypeScript 7
- **建置工具**：Vite 8（支援 `VITE_BASE_PATH` 子路徑建置）
- **樣式系統**：Tailwind CSS v4（`@tailwindcss/vite`）
- **字體與圖示**：Google Fonts（Noto Sans TC、Spline Sans Mono、Material Symbols Outlined）
- **CI/CD 部署**：GitHub Actions → GitHub Pages

---

## 專案結構

```text
.
├── .github/
│   └── workflows/
│       └── deploy.yml       # GitHub Actions 自動型別檢查、建置與部署至 GitHub Pages
├── design/                  # 原始 HTML 設計稿參考
├── src/
│   ├── components/          # 共用介面元件（AppShell 等）
│   ├── context/             # 全域狀態與頁面路由（AppContext，使用 localStorage 持久化）
│   ├── data/                # 預設種子資料（seedData.ts）
│   ├── screens/             # 學生端與教師端各功能頁面
│   ├── App.tsx              # 頁面切換入口
│   ├── index.css            # Tailwind CSS v4 主題變數與全域樣式
│   ├── main.tsx             # React 掛載入口
│   └── types.ts             # TypeScript 型別定義
├── .env.example             # 環境變數範例檔
├── .gitignore               # Git 忽略清單
├── index.html               # HTML 入口
├── package.json             # 專案資訊、指令與相依套件
├── tsconfig.json            # TypeScript 設定
└── vite.config.ts           # Vite 建置與路徑設定
```

---

## 環境需求

- **Node.js**：`>= 20.19.0`（建議使用 Node.js 22 LTS，與 GitHub Actions 一致）
- **npm**：隨 Node.js 內建

> **Windows PowerShell 提示**：若執行 `npm` 時出現「因為這個系統上已停用指令碼執行，所以無法載入 `npm.ps1`」，請改用 `npm.cmd`（例如 `npm.cmd install`、`npm.cmd run dev`），或於 PowerShell 執行 `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`。

---

## 快速開始（本機開發）

### 1. 安裝相依套件

```bash
npm install
```

### 2. 啟動開發伺服器

```bash
npm run dev
```

啟動後請開啟瀏覽器前往：`http://localhost:3000`

### 3. 常用指令

| 指令 | 說明 |
| --- | --- |
| `npm run dev` | 啟動 Vite 開發伺服器（連接埠 `3000`，支援區域網路存取） |
| `npm run build` | 建置正式環境靜態檔案至 `dist/` |
| `npm run preview` | 本機預覽 `dist/` 建置結果（連接埠 `4173`） |
| `npm run typecheck` | 執行 TypeScript 型別檢查（`tsc --noEmit`） |
| `npm run lint` | 同 `typecheck`，執行型別檢查 |
| `npm run clean` | 跨平台清除 `dist/` 建置輸出資料夾 |

---

## 建置與子路徑測試

預設建置會使用根路徑 `/`：

```bash
npm run build
```

若要本機模擬 GitHub Pages 子路徑（例如 `/40-million/`）：

- **macOS / Linux**：
  ```bash
  VITE_BASE_PATH=/40-million/ npm run build
  ```
- **Windows PowerShell**：
  ```powershell
  $env:VITE_BASE_PATH="/40-million/"
  npm.cmd run build
  Remove-Item Env:VITE_BASE_PATH
  ```

---

## GitHub Actions 自動部署（GitHub Pages）

本專案已於 [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) 建立完整的 CI/CD 部署流程：

- **觸發條件**：
  - 每次 `push` 到 `main` 分支時自動執行
  - 支援至 GitHub Repository → **Actions** → **Deploy to GitHub Pages** 手動觸發（`workflow_dispatch`）
- **流程步驟**：
  1. 檢出程式碼並設定 Node.js 22 與 npm 快取
  2. `npm ci` 依 `package-lock.json` 嚴格安裝套件
  3. `npm run typecheck` 執行型別檢查（失敗即中止部署）
  4. `actions/configure-pages@v5` 自動取得 GitHub Pages `base_path`
  5. 以對應的 `VITE_BASE_PATH` 執行 `npm run build`
  6. 上傳 `./dist` 並透過 `actions/deploy-pages@v4` 發布上線

### 首次啟用設定步驟

1. 將變更推送至 GitHub 的 `main` 分支。
2. 前往 GitHub Repository → **Settings** → **Pages**。
3. 在 **Build and deployment** → **Source** 下拉選單選擇 **GitHub Actions**。
4. 前往 **Actions** 分頁確認 `Deploy to GitHub Pages` 工作流程執行完成。
5. 部署成功後，網站將於以下網址上線（依倉庫名稱而定）：
   - `https://<你的帳號>.github.io/<倉庫名稱>/`（本專案為 `https://ctxie1.github.io/40-million/`）

---

## `.gitignore` 設計說明

[`.gitignore`](.gitignore) 已涵蓋以下類別，避免誤傳不必要或敏感檔案：

- **相依套件**：`node_modules/`、`.pnp.*`、`.pnpm-store/`
- **建置輸出與快取**：`dist/`、`dist-ssr/`、`build/`、`.vite/`、`.cache/`、`.turbo/`、`*.tsbuildinfo`、`*.local`
- **測試報告與覆蓋率**：`coverage/`、`.nyc_output/`、`playwright-report/`、`test-results/`、`cypress/` 產物
- **環境變數與隱私機密檔**：`.env`、`.env.*`（保留 `!.env.example`）、`*.pem`、`*.key`、`*.crt`、`*.p12`、`*.pfx`、`*.jks`、`secrets/`、`credentials*.json`、`service-account*.json`
- **日誌檔**：`logs/`、`*.log`、`npm-debug.log*`、`yarn-*.log*`、`pnpm-debug.log*`
- **編輯器與作業系統暫存檔**：`.vscode/*`（保留 `!.vscode/extensions.json`）、`.idea/`、`.DS_Store`、`Thumbs.db`、`Desktop.ini`、`*.swp`、`*.tmp`、`*.bak` 等

---

## 變更與驗證紀錄

本次工程初始化與部署整備已完成以下項目：

1. **重整 `package.json` 並安裝套件**
   - 更新專案名稱為 `cocalm`、版本 `1.0.0`、補充 `description` 與 `engines.node >= 20.19.0`。
   - 將僅用於建置／開發的工具（`vite`、`@vitejs/plugin-react`、`@tailwindcss/vite`、`tailwindcss`、`typescript`、`@types/*`）正確移至 `devDependencies`。
   - 移除原始範本中未在 `src/` 使用的套件（`@google/genai`、`express`、`dotenv`、`lucide-react`、`tsx`、`autoprefixer`、`esbuild`、`@types/express`），並同步自 `vite.config.ts` 的 `optimizeDeps.include` 移除 `lucide-react`；若後續需串接 Gemini API 或 Express 後端，可再依需求重新安裝。
   - 新增 `typecheck` 指令，並將 `clean` 改為跨平台 Node.js 指令（相容 Windows / macOS / Linux）。
   - 執行 `npm install` 產生 `package-lock.json`（`found 0 vulnerabilities`）。
2. **優化 `vite.config.ts` 並驗證建置與啟動**
   - 加入 `base: process.env.VITE_BASE_PATH || '/'`，確保 GitHub Pages 子路徑載入資源不會發生 404。
   - 將 `__dirname` 改為 ESM 標準的 `import.meta.dirname`，消除 Vite 8 native loader 警告。
   - 通過 `npm run typecheck`、`npm run build`、子路徑 `VITE_BASE_PATH=/40-million/` 建置與 `npm run clean` 驗證。
   - 啟動 `npm run dev` 並驗證 `http://127.0.0.1:3000/` 回傳 HTTP `200`。
3. **新增 GitHub Actions 部署工作流程**
   - 建立 `.github/workflows/deploy.yml`，整合型別檢查、子路徑建置與 GitHub Pages 自動部署，並設定最小權限與 `concurrency` 防護。
4. **完善 `.gitignore`**
   - 補充快取、測試報告、私鑰／機密憑證、日誌、編輯器與作業系統暫存檔規則，並保留 `.env.example`。
5. **撰寫 `README.md`**
   - 完整記錄環境需求、本機開發指令、子路徑建置、GitHub Pages 啟用步驟、`.gitignore` 規則與本次操作驗證紀錄。

> **關於 `.env.example`**：目前版本為純前端原型，未在 `src/` 中引用 `GEMINI_API_KEY` 或 `APP_URL`。未來若導入後端或外部 API，請複製 `.env.example` 為 `.env` 並填入實際金鑰（切勿將 `.env` 提交至 Git）。
