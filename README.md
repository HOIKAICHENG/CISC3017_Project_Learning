# CISC3017 生物信息學 · 機器學習實驗互動教學手冊

> **線上訪問（GitHub Pages）**：https://hoikaicheng.github.io/CISC3017_Project_Learning/

本網站根據澳門大學 **CISC3017 Bioinformatics**（Simon James Fong 教授示範錄影與課程作業）整理而成，提供 **繁體中文 / English 雙語切換**、**逐步點擊路徑**、**31 張高解析度實操截圖（支援點擊放大）**、**常見報錯排雷** 以及 **互動式計算機與報告清單**。

## 網站內容結構

| 頁面 | 內容說明 |
| :--- | :--- |
| [`index.html`](index.html) | **總覽與學習路線圖**：結構化 vs 非結構化資料對照、五套工具矩陣、六段課程錄影索引、作業繳交要求 |
| [`exercise5.html`](exercise5.html) | **練習五（結構化表格）**：肺癌（完整 11 步實操 + 互動式混淆矩陣與指標計算器）、腎臟病（化驗指標對比）、早期胃癌（內視鏡形態測量與 MinFeret 圖解） |
| [`exercise6.html`](exercise6.html) | **練習六（非結構化影像）**：實驗一（影像分類與 Colab 五類癌症神經網路）、實驗二（QuPath 0.5.1 四環同心圓 + RT / ANN / KNN 三分類器 + **互動式同心環比例計算器**）、CVAT 矩形標註與 Roboflow 目標檢測 |
| [`cheatsheet.html`](cheatsheet.html) | **速查手冊與排雷指南**：三資料集總比較表、18 個核心名詞白話辭典、10 大常見報錯 FAQ、一鍵複製報告段落範本 |
| [`script.html`](script.html) | **完整帶時間軸講稿檢索**：六段錄影（約 8 小時 25 分）完整英語旁白，支援分段篩選與關鍵字即時搜尋 |

## 資料夾架構

```text
.
├── .nojekyll
├── README.md
├── index.html
├── exercise5.html
├── exercise6.html
├── cheatsheet.html
├── script.html
└── assets/
    ├── css/style.css
    ├── js/app.js
    └── figures/
        ├── ex5/   # 練習五 18 張示範截圖
        └── ex6/   # 練習六 13 張示範截圖
```

## 本機預覽

直接雙擊 `index.html`，或在根目錄啟動靜態伺服器：

```bash
python -m http.server 8000
```

然後瀏覽 `http://localhost:8000`。
