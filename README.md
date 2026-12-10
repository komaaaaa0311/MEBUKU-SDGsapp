# Earth Renew — 小学5・6年生向け SDGs 学習アプリ
## アクセス
https://komaaaaa0311.github.io/earth-renew-vite/
## 起動方法 (Windows / VS Code)
1. ZIPを解凍し、`earth-renew-vite` フォルダをVS Codeで開く。
2. Node.js 22 LTSを用意する（Node.js 22系推奨）。
3. ターミナルで `npm install` を実行する。
4. 成功したら `npm run dev` を実行し、表示されたURL（通常 http://localhost:5173/ ）を開く。

PowerShellでnpm.ps1の実行ポリシーエラーが出た場合は `npm.cmd install` と `npm.cmd run dev` を使用する。
旧Next.jsフォルダには上書きせず、新しいフォルダで作業する。
本番用ファイルは `npm run build` で dist に作成し、`npm run preview` で確認できる。

## ファイル構成
- `index.html` : Viteの入口
- `src/main.tsx` : Reactの起動
- `src/App.tsx` : 画面と状態管理、出題処理
- `src/_components/Quiz.tsx` : 3択クイズ、解説
- `src/_components/Landscape.tsx` : 町・森・海のSVGイラスト
- `src/_data/questions.ts` : 17目標のやさしい解説と150問（目標ごと8問＋基礎14問）
- `src/_lib/progress.ts` : LocalStorageとポイント計算
- `src/style.css` : CSS（Tailwindなし）
- `vite.config.ts` : Vite設定

## ゲーム
正解するたび10PT。20回正解（200PT）で町、40回で森、60回で海がきれいになる。正解済みでない問題を優先し、全問正解後は復習できる。進捗はLocalStorageに保存する。問題が変わったため旧版とは別キー earth-renew-kids-v2 を使う。旧版の記録には触れない。ブラウザやURL（ポートを含む）が変わると記録を共有できない。

## 問題の追加
questions.tsのitemsに `[目標番号, 問題, 正解, 選択肢2, 選択肢3, 解説]` を追加する。正解は先頭に記載し、Quiz側で表示順を変える。目標番号0は基本問題。既存の問題の順番を変更すると保存済みIDとの対応が変わるので、追加は末尾に行う。

参考: 国連 SDGs https://sdgs.un.org/goals
