# ルームアドバイザー

部屋の写真を撮影するだけで、**購入するとよい家具**と**今ある家具の配置アドバイス**を教えてくれるWebアプリです。

## 機能

- **カメラで撮影** … スマホやPCのカメラでその場で撮影
- **写真をアップロード** … 既存の写真を選択して分析
- **AIアドバイス** … 写真をもとに「おすすめの家具」と「配置の提案」を日本語で表示

## セットアップ

### 1. 依存関係のインストール

```bash
cd furniture-suggestion-app
npm install
```

### 2. OpenAI API キーの設定

写真の分析には OpenAI の GPT-4 Vision を使います。

1. [OpenAI API Keys](https://platform.openai.com/api-keys) でAPIキーを取得
2. プロジェクト直下に `.env.local` を作成し、次を記述：

```
OPENAI_API_KEY=sk-あなたのAPIキー
```

`.env.example` をコピーしてリネームしても構いません。

### 3. 開発サーバーの起動

```bash
npm run dev
```

ブラウザで [http://localhost:3000](http://localhost:3000) を開いてください。

## 使い方

1. 「カメラで撮影」または「写真を選ぶ」で部屋の画像を用意
2. 「アドバイスをもらう」をクリック
3. 表示された「購入をおすすめする家具」と「配置アドバイス」を参考にする

## 技術スタック

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- OpenAI API (gpt-4o)
