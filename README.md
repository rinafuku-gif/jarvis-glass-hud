# jarvis-glass-hud

ブラウザまたはWebViewで動く、小型ディスプレイ向けのTypeScript HUDサンプルです。
ローカルのbrain stubからメッセージを定期取得し、狭い画面に読みやすく表示します。

## ローカル起動

Node.js 20以降を用意してください。

```bash
npm install
cp .env.example .env.local
```

ターミナルを2つ開き、stubとHUDを起動します。

```bash
npm run stub
npm run dev
```

Viteが表示したローカルURLをブラウザで開くと、架空の応答が順番に表示されます。

## 環境変数

| 変数 | 必須 | 既定値 | 用途 |
| --- | --- | --- | --- |
| `VITE_BRAIN_URL` | いいえ | `http://localhost:5050` | メッセージ取得先 |
| `VITE_POLL_INTERVAL_MS` | いいえ | `2000` | 取得間隔。500ミリ秒未満にはできません |

ブラウザへ埋め込まれる `VITE_` 変数に、APIキー、トークン、個人情報を設定しないでください。

## API契約

`GET /api/messages/latest` が `message` と `createdAt` を含むJSONを返す想定です。
`GET /health` はstubの生存確認用です。

## コマンド

```bash
npm test
npm run build
npm run security:scan
```

## 含むもの

- 文字幅を考慮したHUD用折り返し
- 安全なDOM更新によるメッセージ表示
- タイムアウト付きポーリング
- Node.js標準機能だけで動くローカルbrain stub
- 折り返しと取得処理のテスト

## 意図的に含めないもの

- 実際のサーバー名、私設ネットワーク名、端末名、個人名、セッション名
- 音声入力、音声合成、外部AI、カレンダー、タスク等の実運用連携
- 実機への配布物、署名済みパッケージ、配布手順
- 秘密を含む環境ファイル、ログ、ビルド成果物
- 私有バックエンド固有のWebSocketイベントや通知仕様

元実装の実運用ブリッジは、接続先と組織固有の契約が密結合しており、そのままの公開は安全ではないため除外しました。代わりに、最小のHTTP契約とローカルstubで表示・再試行・折り返しを確認できる構成にしています。実機対応を追加する場合は、公式SDKの公開条件を確認し、`src/main.ts` の表示部分をアダプターとして置き換えてください。

## セキュリティ

- 実接続先を設定する場合はTLSを使い、認証情報はブラウザへ渡さないでください。
- CORSは必要なオリジンだけに限定してください。付属stubはローカルデモ専用です。
- 取得メッセージは `textContent` で表示し、HTMLとして解釈しません。
- 公開前に `npm run security:scan` を再実行し、Gitの追跡対象と履歴も別途確認してください。

検査手順と直近の結果は `SECURITY_SCAN.md` に記録します。

## ライセンス

MIT License。詳細は [LICENSE](./LICENSE) を参照してください。
