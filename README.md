# 互動教學工具箱

用 Vue 3 + Vite 製作的課堂互動教學網站，協助教師快速管理課堂活動。

## 功能

- 學生分組抽籤：貼上學生名單後依組數隨機平均分配。
- 小組競賽積分：各組可即時加分、扣分與歸零。
- 報告計時管理：設定報告分鐘數，提供投影友善倒數計時。
- 即時數位測驗卷：建立選擇題、收集答案並立即顯示得分。

## 本機開發

```bash
npm install
npm run dev
```

## 測試與建置

```bash
npm test
npm run build
```

## 發佈

推送到 `main` 後會透過 GitHub Actions 自動部署到 GitHub Pages。
