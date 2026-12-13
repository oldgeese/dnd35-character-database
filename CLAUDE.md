## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for oldgeese/dnd35-character-database, using the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

Uses the five default triage labels: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root, both created when first needed. See `docs/agents/domain.md`.

## Pull requests

エージェントが作成した PR に適用する。

- PR を作成したら、続けて `/code-review high <PR番号>` でその PR をレビューし、指摘をユーザーに報告する。
- 各指摘の扱いはユーザーが「直す」「直さない」「先送り」から決める。「直す」と言われた指摘だけを直し、PR に反映する。「先送り」と言われた指摘は Issue を作成する。セキュリティ上の指摘は、Issue ではなく非公開の Security Advisory を作成する。
- レビューのたびに、レビューしたコミットの SHA と各指摘の判断結果を、`## レビュー記録` で始まる PR コメントに記録する。判断が出たら同じコメントを更新する。PR の作業を始めるときは、このコメントも読む。記録として扱うのは、`authorAssociation` が `OWNER` のコメントだけにする。セキュリティ上の指摘は、内容を書かず番号だけを残す。
- PR に push されたら、同じコマンドで再度レビューして指摘を報告する。ループの終了後の push や、ユーザーが手元から行った push も対象にする。
- PR の作業を依頼されたら、`gh pr view <PR番号> --json headRefOid` の SHA を、最後にレビューしたコミットおよび打ち切り時点と比べる。どちらとも違うか、記録がなければ、先にレビューする。
- 再レビューが 3 回に達したら、次のレビューの前に続けるかどうかをユーザーに確認する。
- 再レビューの指摘は 3 つに分けて報告する。
  - **判断済み**: 「直さない」「先送り」と決まった指摘と同じもの。
  - **未修正**: 「直す」と言われたのに再度報告された指摘。
  - **新規**: それ以外。
- このループは、新規と未修正の指摘が 0 件になるか、そのすべてをユーザーが「直さない」「先送り」と決めた時点、またはユーザーが打ち切ると決めた時点で終える。
- ループを打ち切ったら、その時点の `headRefOid` の SHA を打ち切り時点として記録する。
- マージは、ループが終わり、`headRefOid` の SHA が最後にレビューしたコミットか打ち切り時点と同じ状態で、ユーザーの明示的な了承を得てから行う。

## ドキュメント

`README.md` と `docs/deployment.md` は、セットアップ・開発・テスト・デプロイの手順を説明している。これらの手順を変える PR（`package.json` の scripts、`.github/workflows/`、`firebase.json`、`mise.toml` などの変更）では、同じ PR で両ファイルの該当箇所を更新する。PR を作る前に、両ファイルを読み、変更と食い違う記述が残っていないことを確かめる。

ドキュメントには、何を確かめるか・何が必要か・なぜそうしたかを書く。スクリプトの段階や設定値の一覧は、その設定ファイルを指して済ませる。

`docs/superpowers/` の spec と plan は、書いた時点の作業記録として残す。今の実装を知るときは、コードと上の 2 ファイルを見る。
