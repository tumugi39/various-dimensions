# Various Dimensions 方向性メモ・ロードマップ

## 1. アドオン概要

- **プロジェクト名**: Various Dimensions（名前空間: `various_dim`）
- **対象**: Minecraft 統合版（Bedrock Edition `1.26.70`+）
- **目標**: 多種多様なカスタムディメンションを大量に追加するアドオン

---

## 2. 現在の実装済み土台（Baseline）

- **カスタムディメンション定義**: `various_dim:superflat`（`behavior_packs/h.tumugi_various/dimensions/superflat.json`）
- **独自バイオーム**: `various_dim:superflat_plains`
  - ビヘイビア: `behavior_packs/h.tumugi_various/biomes/superflat_plains.biome.json`
  - クライアント見た目: `resource_packs/h.tumugi_various/biomes/superflat_plains.client_biome.json`
- **独自ブロック**: `various_dim:superflat_block`
  - 定義: `behavior_packs/h.tumugi_various/blocks/superflat_block.json`
  - 仮テクスチャ: `resource_packs/h.tumugi_various/textures/blocks/superflat_block.png`（※後で差し替え予定）
- **スクリプト基盤**:
  - `CUSTOM_DIMENSIONS` レジストリ（`scripts/dimensions/registry.ts`）
  - 16×16 リージョンビットマップの DynamicProperty 永続化（`scripts/dimensions/chunkStore.ts`）
  - プレイヤー周囲の段階チャンク生成ループ（`scripts/dimensions/generatorLoop.ts`）
  - ワープ時の安全着地＆オーバーワールド帰還座標保存（`scripts/dimensions/travel.ts`）
  - 移動コマンド＆UI メニュー `/various_dim:dim`（`scripts/commands/dimensionCommand.ts`）

---

## 3. 方向性メモ（これから決める項目）

### 3.1 コンセプト・雰囲気

- **全体の方向性**: ごった煮（ジャンルを絞らず、面白いと思ったディメンションを幅広く追加）
- **ストーリー性**: そのうち（一旦考えない。各ディメンションごとの裏設定メモのみ残す）

### 3.2 ディメンションの移動手段（サバイバル導線）

- **基本方式**: **ハブ方式**（中継ディメンション「ヴォイド・ターミナル」を経由して各ディメンションへ移動）
- 開発・テスト用として `/various_dim:dim` コマンド＆UI も当面維持
- **オーバーワールド → ヴォイド・ターミナルの開通手順**:
  - 追加要素（オーバーワールド用）：
    - 独自ブロック **「ターミナルブロック」**: オーバーワールドでの採掘などで取得する想定
    - 独自アイテム **「ターミナルコネクター」**: クラフトで作成（エリトラ取得後くらいの進行度を想定）
    - 独自ブロック **「ターミナルアダプターブロック」**: 「ターミナルコネクター」＋「ターミナルブロック」からクラフト
  - 開通手順：
    1. ターミナルブロックをエンドポータルのように枠状に並べる
    2. 中心にターミナルアダプターブロックを設置する
    3. ターミナルアダプターブロックにターミナルコネクターを使用する → ポータルが開通し、ヴォイド・ターミナルへ移動可能になる

### 3.3 作りたいディメンションの系統

統合版のカスタムディメンションは `void` 生成 ＋ Script API によるチャンク生成をベースにしているため、以下の系統と相性が良い：

- **層状・フラット系**: 地層ブロックを変えた世界（鉱石多めの採掘特化、砂漠、氷原、建築用グリッド など）
- **浮島・スカイブロック系**: 空中に浮島が点在する世界（エーテル風、結晶の浮島 など）
- **構造物・迷宮系**: 無限ダンジョン、バックルーム風、巨大タワー、部屋が連なるグリッド世界 など
- **環境・ギミック特化系**: 低重力（跳躍上昇／低速落下）、常時暗闇・発光世界、特定モブ中心の世界 など

### 3.4 各ディメンションの独自要素

- [ ] 独自ブロック（地形素材・装飾ブロック・ポータル枠）
- [ ] 独自バイオーム（`client_biome` による空・霧・草・葉・水の配色）
- [ ] 独自アイテム / 独自モブ / 独自の進行・攻略目標

### 3.5 制作の優先順位

- [ ] まず数を増やしてバリエーションを楽しむか、1つずつ専用アイテム・ギミックまで作り込むか

---

## 4. ディメンション案リスト・詳細メモ

| キー | ディメンション ID | 系統 | 状態 | 概要 |
| :--- | :--- | :--- | :--- | :--- |
| `superflat` | `various_dim:superflat` | 層状・フラット | 実装済み | 独自バイオーム `various_dim:superflat_plains` 適用。後で独自ブロックテクスチャ差し替え予定 |
| `void_terminal` *(仮)* | `various_dim:void_terminal` *(仮)* | ハブ拠点 | 設計中 | ヴォイド・ターミナル。8つのポータルと中央コンソールを持つ円柱型の中継拠点 |
| `reverse_world` *(仮)* | `various_dim:reverse_world` *(仮)* | 反転地形 | アイデア | リバース・ワールド。上下反転したディメンション |
| `rejectionality` *(仮)* | `various_dim:rejectionality` *(仮)* | ギミック特化 | アイデア | リジェクショナリティ。他次元のブロック設置で爆発する敵対的な世界 |

### 4.1 ヴォイド・ターミナル（Void Terminal）

- 円柱型のハブ拠点ディメンション
- 周辺は高耐久・不可壊ブロックで構成する
- 拠点の円周上に **8つのポータル** を並べる
- 中央に高耐久・不可壊の独自ブロック **「ポータルコンソール」** を設置する
- 「ポータルコンソール」を操作することで、8つのポータルそれぞれに接続するディメンションを設定・切り替えられる（オーバーワールドも接続可能）

### 4.2 リバース・ワールド（Reverse World）

- 名前の通り、**上下反転したディメンション**
- 天井側に地形・地層が広がる構造など、生成方式や移動・重力ギミックの詳細は今後詰める

### 4.3 リジェクショナリティ（Rejectionality）

- **ブロック拒絶ギミック**: リジェクショナリティ固有のブロック以外を設置すると、ネザーのベッド爆発並みの威力で爆発する
- **裏設定メモ**: 「他次元のことを嫌っている」ため、今後このディメンションに住民（独自モブ等）を追加する際は基本敵対させる方針

---

## 5. 技術メモ（統合版 1.26.x の前提）

- **実験的機能不要**: JSON カスタムディメンションは `generator_type: "void"` を利用し、地形や構造物を Script API（`@minecraft/server` 2.12.0 安定版）でチャンク単位に生成する。
- **新規ディメンション追加の基本手順**:
  1. `behavior_packs/h.tumugi_various/dimensions/<key>.json` を作成する。
  2. 必要に応じて独自バイオーム（`.biome.json` / `.client_biome.json`）や独自ブロック・テクスチャを追加する。
  3. `scripts/dimensions/generators/` に地形/構造物ジェネレーターを用意し、`scripts/dimensions/registry.ts` の `CUSTOM_DIMENSIONS` に登録する。
