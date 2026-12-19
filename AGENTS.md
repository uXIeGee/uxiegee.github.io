# sakura-blog

Vite + 原生 HTML / CSS / JS 的靜態部落格，文章是 Markdown 檔，部署到 https://uxiegee.github.io/ 。

- 開發伺服器：`npm run dev`（port 3000）；本機 curl 要加 `--noproxy '*'`（Shadowrocket 代理會攔）
- 驗證：專案沒有測試與 Linter，改完後執行 `npm run build`，建置成功即可（輸出到 `dist/`）
- 靜態資源放在 `public/`；程式碼全用絕對路徑（`/assets`、`/posts`），只能部署成使用者站點，改成專案頁要改 Vite `base` 與所有路徑

## 部署

- 推送到 `main` 會觸發 `.github/workflows/deploy.yml`（Actions → deploy-pages）自動部署；倉庫 Settings → Pages → Source 必須是「GitHub Actions」
- 改動走分支＋PR，由使用者合併部署，不要直接推 `main`
- 推送前用 `gh auth status` 確認登入的是 `uXIeGee`（大寫 I）；本機 `~/.ssh/id_ed25519` 屬於另一個帳號，不能用
- 倉庫內 git 作者必須是 `uXIeGee <125238245+uXIeGee@users.noreply.github.com>`；全域設定是舊信箱，新 clone 後要先 `git config --local` 設好
- worktree 裡沒有 `node_modules`：在 worktree 根目錄 `ln -s ../../../node_modules node_modules` 就能 build，不要 `git add` 它

## 發文規則

### 先確認是哪幾篇
使用者說「這 N 篇文章」卻沒指明時，先問清楚是哪幾篇，不要自行挑 Obsidian 最新的筆記上傳。

### 檔案位置（id = 檔名，不含 `.md`，用英文小寫與連字號）

| 內容 | 位置 | 說明 |
|---|---|---|
| 文章 | `public/posts/<id>.md` | 網站實際讀取的檔案（`src/main.js` 以 `/posts/<id>.md` 抓取） |
| 原稿 | `posts/<id>.md` | 與上面內容完全相同，兩份要一起改 |
| 索引 | `public/posts.json` | 在陣列**最前面**加條目（依新到舊排序，上下篇導覽靠這個順序） |
| 圖片 | `public/assets/images/posts/<id>/` | md 內用絕對路徑 `/assets/images/posts/<id>/xxx.png` |

`posts.json` 條目格式（首頁卡片、標題、日期、封面、搜尋都讀這裡，不讀 md 的 front matter；只改 front matter 不會生效）：

```json
{
  "id": "my-post",
  "title": "文章标题",
  "date": "2026-12-19",
  "category": "工具技巧",
  "heat": 0,
  "comments": 0,
  "summary": "一句话摘要",
  "cover": "https://imgapi.xl0408.top/index.php?postid=45&type=url&itype=image",
  "file": "/posts/my-post.md"
}
```

- 可選欄位 `updated`：文章頂部「上次編輯時間」優先用它，未填則用 `date`
- 現有分類：`工具技巧`、`网络安全`、`语言模型`；新分類直接寫，分類頁會自動出現
- md 開頭仍保留同樣欄位的 front matter（`title`、`date`、`category`、`tags`、`heat`、`comments`、`summary`、`cover`），作為原稿紀錄

### 內容
- 文章用**簡體中文**，不保留繁體
- 發文只轉內容，不改程式碼
- 知更系列封面一律用 `https://imgapi.xl0408.top/index.php?postid=45&type=url&itype=image`（`coverSrc()` 會自動加參數，讓每篇拿到不同的圖）

### Obsidian 筆記轉換

| Obsidian 語法 | 轉成 |
|---|---|
| callout `> [!warning] 標題` | `> **⚠️ 標題**`（引用第一行是粗體 emoji 標題） |
| `==重點==` | `<mark>重點</mark>` |
| 折疊題 `> [!question]- 題目` | `<details><summary>題目</summary>…</details>`；summary 內的反引號改成 `<code>` |
| `[[站外筆記]]` | 純文字 |
| `![[圖片.png]]` | 圖片複製到 `public/assets/images/posts/<id>/`，改成 `![圖說](/assets/images/posts/<id>/圖片.png)` |

### 排版效果（`src/main.js` 的 `enhanceArticle()` 自動處理）
- 引用第一行 `**emoji 標題**` → 提示框：⚠️ warning、⛔❌ danger、ℹ️ info、💡 tip、✅ success、📖📝📌❓ note
- 第一個標題之前的一般引用 → 導言樣式
- 圖片前後要空行、自成一段，才會變成帶圖說的 `<figure>`（圖說 = alt 文字）；站上已有圖片燈箱
- 表格自動包成可橫向捲動的容器；`<details>` 自動套問答卡片樣式

### 發文後驗證
1. `npm run build` 成功
2. `npm run dev` 後開 `http://localhost:3000/#/archives/<id>` 檢查排版；用 agent-browser 重新 build 後要開新的 `--session`，否則會吃到舊 JS 快取
