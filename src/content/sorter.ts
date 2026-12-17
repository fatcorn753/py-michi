// 作品コース「フォルダ整理」。ダウンロードしたファイルを、拡張子ごとのフォルダへ振り分けるプログラムを作る。
// 採点は、練習用のフォルダを用意して動かし、出力と実行後のフォルダの中身を参照解と比べる。
// 手元で同じプログラムを作りながら進めるコースなので、解答例は見せない(noAnswer)
import type { Course, Unit } from './types';
import type { Files } from '../py/types';
import { L, r, src } from './util';

const DL = '練習用Downloads/';
const OUT = '練習用振り分け先/';

/** 練習用フォルダの中身を作る。名前の順に並ばないよう、わざと順不同で並べている(sorted を使う理由が見えるように)。
 * ファイルの中身はふつう空にする。上書きで消えていないかを見たいファイルだけ、extra で中身を入れる */
function folder(names: string[], extra: Files = {}): Files {
  const files: Files = {};
  for (const n of names) files[DL + n] = '';
  return { ...files, ...extra };
}

/** いつもの練習用フォルダ。ファイル 10 個とフォルダ 1 個。振り分け先には、すでに 猫.jpg がある */
const BASE = folder(
  ['旅行.mp4', '猫.jpg', '請求書.pdf', 'メモ.txt', '壁紙.JPG', '写真まとめ.zip', '拡張子なし', '企画書.docx', 'インストーラ.dmg', '図.png', '中のフォルダ/'],
  { [DL + '猫.jpg']: '新しい猫', [OUT + '画像/猫.jpg']: '元からあった猫' },
);

/** 隠しテスト用の別の中身。振り分け先はまだ無い */
const OTHER = folder(['説明書.PDF', '犬.png', '下書き', '動画.MP4', '地図.jpeg', '古い.zip', '予定.txt', '別のフォルダ/']);

/** 名前がかぶるものが 2 つある中身(猫 (3).jpg になるか確かめる) */
const TWICE = folder(['猫.jpg', '表.pdf'], { [DL + '猫.jpg']: '3 匹目の猫', [OUT + '画像/猫.jpg']: '元からあった猫', [OUT + '画像/猫 (2).jpg']: '2 匹目の猫' });

const RULES_PY = r`
RULES = {
    ".png": "画像", ".jpg": "画像", ".jpeg": "画像",
    ".pdf": "資料", ".docx": "資料",
    ".zip": "アーカイブ", ".dmg": "アーカイブ",
    ".mp4": "動画",
}`;

const RULES = { '.png': '画像', '.jpg': '画像', '.jpeg': '画像', '.pdf': '資料', '.docx': '資料', '.zip': 'アーカイブ', '.dmg': 'アーカイブ', '.mp4': '動画' };
const rulesJson = (extra: Record<string, string> = {}) => JSON.stringify({ ...RULES, ...extra }, null, 2);
const BROKEN_JSON = '{\n  ".png": "画像",\n  ".jpg": "画像",\n}';

// ───── 1. 一覧を出す ─────
const LIST: Unit = {
  id: 'fs-list', title: 'ファイルの一覧を出す',
  summary: 'pathlib の Path と iterdir で、フォルダの中にあるものの名前を 1 行ずつ出します。',
  kcs: ['fs-path'],
  lessons: [{
    id: 'l1', title: 'Path と iterdir',
    steps: [
      {
        kind: 'read', title: 'フォルダの中身を取り出す',
        body: L(
          '- このコースでは、ダウンロードしたファイルを「画像」「資料」などのフォルダへ自動で振り分けるプログラムを作ります。',
          '- サイトの中では、`練習用Downloads` という練習用のフォルダを使います。本物のフォルダは触りません。',
          '- `from pathlib import Path` で、ファイルやフォルダの場所を表す `Path` を使えるようにします。',
          '- `Path("練習用Downloads")` は、そのフォルダを指す Path です。`.iterdir()` で、中にあるもの(ファイルもフォルダも)を 1 つずつ取り出せます。',
          '- 取り出す順番は決まっていません。`sorted(…)` で名前の順に並べてから使います。',
          '- 取り出したものも Path です。`p.name` で、名前だけ(`猫.jpg` など)を取り出せます。',
        ),
        example: src(r`
          from pathlib import Path
          # 1. 調べるフォルダを Path にする
          folder = Path("練習用Downloads")
          # 2. 中身を名前の順に 1 つずつ取り出す
          for p in sorted(folder.iterdir()):
              # 3. 名前だけを出す
              print(p.name)
        `),
        files: folder(['b.txt', 'a.png', 'c/']),
      },
      {
        kind: 'problem', problem: {
          id: 'fs-list-c1', type: 'choice', kcs: ['fs-path'],
          prompt: '`for p in sorted(folder.iterdir()):` の中で `print(p)` と書くと、`猫.jpg` は何と出ますか。',
          code: src(r`
            from pathlib import Path
            folder = Path("練習用Downloads")
            for p in sorted(folder.iterdir()):
                print(p)
          `),
          choices: [
            { text: '猫.jpg', why: '名前だけを出すのは `p.name` です。p そのものは、フォルダを含めた場所を表します。' },
            { text: '練習用Downloads/猫.jpg', why: 'そのとおりです。p は「練習用Downloads の中の 猫.jpg」という場所です。名前だけなら `p.name` を使います。' },
            { text: 'エラーになる', why: 'Path は print できます。場所が文字で出ます。' },
          ],
          answer: 1,
        },
      },
      {
        kind: 'problem', problem: {
          id: 'fs-list-w1', type: 'write', kcs: ['fs-path', 'for'], noAnswer: true,
          prompt: '`練習用Downloads` の中にあるもの(ファイルもフォルダも)の名前を、名前の順に 1 行に 1 つずつ出してください。',
          starter: src(r`
            from pathlib import Path

            folder = Path("練習用Downloads")
            # ここに書く
          `),
          solution: src(r`
            from pathlib import Path

            folder = Path("練習用Downloads")
            for p in sorted(folder.iterdir()):
                print(p.name)
          `),
          tests: [{ files: BASE }, { files: OTHER, hidden: true }],
          hints: [
            '`for p in sorted(folder.iterdir()):` で、中身を名前の順に 1 つずつ p に入れられます。',
            '名前だけを出すには `print(p.name)` です。',
          ],
          explain: '手元の sorter.py でも、まず練習用のフォルダで同じものを動かしてみましょう。',
        },
      },
    ],
  }],
  check: [
    {
      id: 'fs-list-k1', type: 'write', kcs: ['fs-path', 'for'], noAnswer: true,
      prompt: '`練習用Downloads` の中にあるもの(ファイルもフォルダも)を数えて、`全部で 11 個` の形で 1 行だけ出してください。',
      starter: src(r`
        from pathlib import Path

        folder = Path("練習用Downloads")
        # ここに書く
      `),
      solution: src(r`
        from pathlib import Path

        folder = Path("練習用Downloads")
        n = 0
        for p in folder.iterdir():
            n += 1
        print("全部で", n, "個")
      `),
      tests: [{ files: BASE }, { files: OTHER, hidden: true }],
      hints: [
        '数を 0 で用意して、for の中で 1 ずつ足します。',
        '`print("全部で", n, "個")` のように渡すと、空白でつないで出ます。',
      ],
    },
  ],
};

// ───── 2. 行き先を判定する ─────
const JUDGE: Unit = {
  id: 'fs-judge', title: '行き先を判定する',
  summary: '拡張子(.jpg など)を見て、どのフォルダへ行くかを辞書で決めます。まだファイルは動かしません。',
  kcs: ['fs-suffix'],
  lessons: [{
    id: 'l1', title: 'suffix と辞書',
    steps: [
      {
        kind: 'read', title: '拡張子で分ける',
        body: L(
          '- `p.suffix` で拡張子を取り出せます。`猫.jpg` なら `.jpg`、拡張子のない名前なら空の文字列 `""` です。',
          '- `壁紙.JPG` のように大文字のこともあります。`.lower()` で小文字にそろえてから比べます。',
          '- 辞書は「キー → 値」の対応を集めたものです。`RULES = {".png": "画像", ".pdf": "資料"}` なら、`RULES[".png"]` は `"画像"` です。',
          '- 拡張子と行き先の対応は、辞書にまとめると見通しがよくなります。`RULES.get(キー, "そのまま")` は、キーがあればその値、なければ `"そのまま"` を返します。',
          '- フォルダは振り分けの対象にしません。`p.is_file()` が True のもの(ファイル)だけを扱い、それ以外は `continue` で飛ばします。',
        ),
        example: src(r`
          from pathlib import Path
          RULES = {".png": "画像", ".pdf": "資料"}
          for p in sorted(Path("練習用Downloads").iterdir()):
              # 1. フォルダは飛ばす
              if not p.is_file():
                  continue
              # 2. 拡張子を小文字にそろえて、辞書で行き先を引く
              dest = RULES.get(p.suffix.lower(), "そのまま")
              print(p.name, "→", dest)
        `),
        files: folder(['図.PNG', '表.pdf', 'メモ', '中/']),
      },
      {
        kind: 'problem', problem: {
          id: 'fs-judge-f1', type: 'fill', kcs: ['fs-suffix'],
          prompt: '`壁紙.JPG` のような大文字の拡張子も「画像」になるように、空欄を埋めてください。',
          code: src(r`
            from pathlib import Path
            RULES = {".jpg": "画像"}
            for p in sorted(Path("練習用Downloads").iterdir()):
                print(p.name, "→", RULES.get(p.suffix.___(), "そのまま"))
          `),
          answers: ['lower'],
          tests: [{ files: folder(['壁紙.JPG', '猫.jpg', 'メモ.txt']) }],
        },
      },
      {
        kind: 'problem', problem: {
          id: 'fs-judge-w1', type: 'write', kcs: ['fs-suffix', 'dict', 'if'], noAnswer: true,
          prompt: '`練習用Downloads` の中のファイルについて、名前の順に `猫.jpg → 画像` の形で行き先を出してください。辞書 RULES にない拡張子(拡張子なしも)は `そのまま` と出します。フォルダは何も出しません。',
          starter: src(r`
            from pathlib import Path
          `) + src(RULES_PY) + src(r`

            folder = Path("練習用Downloads")
            # ここに書く
          `),
          solution: src(r`
            from pathlib import Path
          `) + src(RULES_PY) + src(r`

            folder = Path("練習用Downloads")
            for p in sorted(folder.iterdir()):
                if not p.is_file():
                    continue
                dest = RULES.get(p.suffix.lower(), "そのまま")
                print(p.name, "→", dest)
          `),
          tests: [{ files: BASE }, { files: OTHER, hidden: true }],
          hints: [
            'フォルダを飛ばすには、for のすぐ下で `if not p.is_file():` と `continue` を使います。',
            '行き先は `RULES.get(p.suffix.lower(), "そのまま")` で引けます。',
          ],
          explain: '.get を使わずに if p.suffix.lower() in RULES: と else: で分けても同じことができます。',
        },
      },
    ],
  }],
  check: [
    {
      id: 'fs-judge-k1', type: 'choice', kcs: ['fs-suffix'],
      prompt: '`写真.tar.gz` の `p.suffix` は何ですか。',
      choices: [
        { text: '.tar.gz', why: 'suffix は最後の点から後ろだけです。すべての拡張子をまとめて取るのは `p.suffixes` です。' },
        { text: '.gz', why: 'そのとおりです。suffix は最後の点から後ろだけを返します。' },
        { text: '""(空の文字列)', why: '点があるので空にはなりません。空になるのは、名前に点がないときです。' },
      ],
      answer: 1,
    },
    {
      id: 'fs-judge-k2', type: 'write', kcs: ['fs-suffix', 'count'], noAnswer: true,
      prompt: '`練習用Downloads` の中のファイルを、行き先ごとに数えてください。RULES にないものは `そのまま` として数えます。最後に、行き先の名前の順(`sorted`)に `画像: 3` の形で出します。フォルダは数えません。',
      starter: src(r`
        from pathlib import Path
      `) + src(RULES_PY) + src(r`

        counts = {}
        # ここに書く
      `),
      solution: src(r`
        from pathlib import Path
      `) + src(RULES_PY) + src(r`

        counts = {}
        for p in Path("練習用Downloads").iterdir():
            if not p.is_file():
                continue
            dest = RULES.get(p.suffix.lower(), "そのまま")
            counts[dest] = counts.get(dest, 0) + 1
        for dest in sorted(counts):
            print(f"{dest}: {counts[dest]}")
      `),
      tests: [{ files: BASE }, { files: OTHER, hidden: true }],
      hints: [
        '数えるのは `counts[dest] = counts.get(dest, 0) + 1` の形です。',
        '出すときは `for dest in sorted(counts):` で、名前の順に取り出します。',
      ],
    },
  ],
};

// ───── 3. 移動する ─────
const MOVE_PY = r`
for p in sorted(downloads.iterdir()):
    if not p.is_file():
        continue
    name = RULES.get(p.suffix.lower())
    if name is None:
        continue
    folder = dest_root / name
    folder.mkdir(parents=True, exist_ok=True)
    target = folder / p.name
    if target.exists():
        print("スキップ:", p.name)
        continue
    shutil.move(p, target)
    print(p.name, "→", name)`;

const MOVE: Unit = {
  id: 'fs-move', title: 'ファイルを移動する',
  summary: '行き先のフォルダを作り、shutil.move でファイルを移します。同じ名前のファイルがあれば、上書きせずに飛ばします。',
  kcs: ['fs-move'],
  lessons: [{
    id: 'l1', title: 'mkdir と shutil.move',
    steps: [
      {
        kind: 'read', title: 'フォルダを作って移す',
        body: L(
          '- Path どうしは `/` でつなげます。`Path("練習用振り分け先") / "画像"` は、`練習用振り分け先/画像` を指します。',
          '- `folder.mkdir(parents=True, exist_ok=True)` で、フォルダを作ります。`parents=True` は途中のフォルダもまとめて作る、`exist_ok=True` はもうあってもエラーにしない、という意味です。',
          '- `import shutil` して `shutil.move(元, 先)` で、ファイルを移します。',
          '- 移す先に同じ名前のファイルがあると、上書きされて元のファイルが消えることがあります。`target.exists()` で先に確かめます。',
        ),
        example: src(r`
          import shutil
          from pathlib import Path
          # 1. 行き先のフォルダを作る(なければ)
          folder = Path("練習用振り分け先") / "画像"
          folder.mkdir(parents=True, exist_ok=True)
          # 2. 移す先の場所を決める
          target = folder / "図.png"
          # 3. 同じ名前がなければ移す
          if target.exists():
              print("スキップ: 図.png")
          else:
              shutil.move(Path("練習用Downloads") / "図.png", target)
              print("図.png → 画像")
        `),
        files: folder(['図.png']),
      },
      {
        kind: 'problem', problem: {
          id: 'fs-move-c1', type: 'choice', kcs: ['fs-move'],
          prompt: '`練習用振り分け先` がまだ無いときに、`(Path("練習用振り分け先") / "画像").mkdir()` を実行するとどうなりますか。',
          choices: [
            { text: '練習用振り分け先 と 画像 の両方が作られる', why: '途中のフォルダまで作るのは `parents=True` を付けたときだけです。' },
            { text: 'エラー(FileNotFoundError)になる', why: 'そのとおりです。親のフォルダが無いと作れません。`parents=True` を付けると、途中のフォルダもまとめて作ります。' },
            { text: '何も起きない', why: '作れないときは、黙って何もしないのではなくエラーになります。' },
          ],
          answer: 1,
        },
      },
      {
        kind: 'problem', problem: {
          id: 'fs-move-w1', type: 'write', kcs: ['fs-move', 'fs-suffix'], noAnswer: true,
          prompt: L(
            '`練習用Downloads` のファイルを、RULES の行き先(`練習用振り分け先/画像` など)へ名前の順に移してください。',
            '',
            '- 移したら `猫.jpg → 画像` の形で出します。',
            '- 行き先のフォルダが無ければ作ります。',
            '- 行き先に同じ名前のファイルがあれば、移さずに `スキップ: 猫.jpg` と出します。',
            '- RULES にないファイルとフォルダは、動かさず何も出しません。',
          ),
          starter: src(r`
            import shutil
            from pathlib import Path
          `) + src(RULES_PY) + src(r`

            downloads = Path("練習用Downloads")
            dest_root = Path("練習用振り分け先")
            # ここに書く
          `),
          solution: src(r`
            import shutil
            from pathlib import Path
          `) + src(RULES_PY) + src(r`

            downloads = Path("練習用Downloads")
            dest_root = Path("練習用振り分け先")
          `) + src(MOVE_PY),
          tests: [{ files: BASE }, { files: OTHER, hidden: true }],
          hints: [
            '行き先が無いもの(`RULES.get(…)` が None)とフォルダは、`continue` で飛ばします。',
            '`folder = dest_root / name` を作って `folder.mkdir(parents=True, exist_ok=True)`、`target = folder / p.name` が移す先です。',
            '`if target.exists():` ならスキップを出して `continue`。そうでなければ `shutil.move(p, target)` です。',
          ],
          explain: '手元で試すときも、まず練習用のフォルダで動かします。ぐちゃぐちゃになったら、練習用のフォルダを作り直してから何度でも試せます。',
        },
      },
    ],
  }],
  check: [
    {
      id: 'fs-move-k1', type: 'write', kcs: ['fs-move'], noAnswer: true,
      prompt: '移すプログラムを変えて、RULES にないファイル(拡張子なしも)を `練習用振り分け先/その他` へ移すようにしてください。出し方とスキップのしかたは今までと同じです(`メモ.txt → その他`)。フォルダは動かしません。',
      starter: src(r`
        import shutil
        from pathlib import Path
      `) + src(RULES_PY) + src(r`

        downloads = Path("練習用Downloads")
        dest_root = Path("練習用振り分け先")
      `) + src(MOVE_PY),
      solution: src(r`
        import shutil
        from pathlib import Path
      `) + src(RULES_PY) + src(r`

        downloads = Path("練習用Downloads")
        dest_root = Path("練習用振り分け先")
      `) + src(MOVE_PY.replace('name = RULES.get(p.suffix.lower())\n    if name is None:\n        continue', 'name = RULES.get(p.suffix.lower(), "その他")')),
      tests: [{ files: BASE }, { files: OTHER, hidden: true }],
      hints: [
        '`RULES.get(…)` の 2 つ目に、見つからなかったときの値を渡せます。',
      ],
    },
  ],
};

// ───── 4. ルールを JSON から読む ─────
const LOAD_PY = r`
try:
    with open("ルール.json", encoding="utf-8") as f:
        RULES = json.load(f)
except json.JSONDecodeError:
    print("ルール.json の書き方がまちがっています")
    sys.exit()`;

const JSON_UNIT: Unit = {
  id: 'fs-json', title: 'ルールをファイルから読む',
  summary: '拡張子と行き先の対応を JSON ファイルに書き出し、プログラムを書き換えずにルールを変えられるようにします。',
  kcs: ['fs-json'],
  lessons: [{
    id: 'l1', title: 'json.load と try',
    steps: [
      {
        kind: 'read', title: 'JSON を辞書として読む',
        body: L(
          '- JSON は、辞書やリストを文字で書く書き方です。`{".png": "画像", ".pdf": "資料"}` のように、Python の辞書とほぼ同じ形です(文字列は必ず `"` で囲みます)。',
          '- `import json` して、`with open("ルール.json", encoding="utf-8") as f:` の中で `json.load(f)` を呼ぶと、中身が辞書になって返ってきます。',
          '- 書き方を間違えた JSON(最後に余計な `,` があるなど)を読むと、`json.JSONDecodeError` というエラーになります。',
          '- `try:` の中でエラーが起きると、`except json.JSONDecodeError:` の中へ飛びます。そこで分かりやすい文を出し、`sys.exit()` でプログラムを止めます(`import sys` が要ります)。',
        ),
        example: src(r`
          import json
          # 1. ファイルを開いて、JSON を辞書として読む
          with open("設定.json", encoding="utf-8") as f:
              data = json.load(f)
          # 2. ふつうの辞書として使える
          print(data["名前"], data["年"])
        `),
        files: { '設定.json': '{"名前": "たま", "年": 3}' },
      },
      {
        kind: 'problem', problem: {
          id: 'fs-json-c1', type: 'choice', kcs: ['fs-json'],
          prompt: '次の JSON を json.load で読むとどうなりますか。',
          code: '{\n  ".png": "画像",\n  ".pdf": "資料",\n}\n',
          choices: [
            { text: '2 つの対応が入った辞書になる', why: 'Python の辞書なら最後の , は許されますが、JSON では許されません。' },
            { text: 'json.JSONDecodeError になる', why: 'そのとおりです。JSON では、最後の要素の後ろに , を書けません。' },
            { text: '空の辞書になる', why: '書き方が間違っているときは、空で返すのではなくエラーになります。' },
          ],
          answer: 1,
        },
      },
      {
        kind: 'problem', problem: {
          id: 'fs-json-w1', type: 'write', kcs: ['fs-json', 'fs-move'], noAnswer: true,
          prompt: L(
            '前の単元の移すプログラムを、ルールを `ルール.json` から読むように変えてください。',
            '',
            '- `ルール.json` は、`{".png": "画像", …}` の形の辞書です。',
            '- 書き方が間違っていて読めないときは、`ルール.json の書き方がまちがっています` と出して止まります(1 つも移しません)。',
            '- 移し方と出し方は、前の単元と同じです。',
          ),
          starter: src(r`
            import json
            import shutil
            import sys
            from pathlib import Path

            # ここで ルール.json を読んで RULES にする

            downloads = Path("練習用Downloads")
            dest_root = Path("練習用振り分け先")
          `) + src(MOVE_PY),
          solution: src(r`
            import json
            import shutil
            import sys
            from pathlib import Path
          `) + src(LOAD_PY) + src(r`

            downloads = Path("練習用Downloads")
            dest_root = Path("練習用振り分け先")
          `) + src(MOVE_PY),
          tests: [
            { files: { ...BASE, 'ルール.json': rulesJson() } },
            { files: { ...BASE, 'ルール.json': rulesJson({ '.txt': 'メモ' }) } },
            { files: { ...BASE, 'ルール.json': BROKEN_JSON } },
            { files: { ...OTHER, 'ルール.json': rulesJson({ '.txt': 'メモ', '.mp4': '映像' }) }, hidden: true },
          ],
          hints: [
            '`with open("ルール.json", encoding="utf-8") as f:` の中で `RULES = json.load(f)` とします。',
            '読む部分を `try:` で囲み、`except json.JSONDecodeError:` の中で文を出して `sys.exit()` します。',
          ],
          explain: 'ルールを足したくなったら、これからは ルール.json だけを書き換えれば済みます。',
        },
      },
    ],
  }],
  check: [
    {
      id: 'fs-json-k1', type: 'write', kcs: ['fs-json'], noAnswer: true,
      prompt: L(
        '`ルール.json` を読んで、ルールの数を `ルールは 8 個` の形で出してください。',
        '',
        '- `ルール.json` が無いときは `ルール.json が見つかりません` と出して止まります。',
        '- 書き方が間違っているときは `ルール.json の書き方がまちがっています` と出して止まります。',
      ),
      starter: src(r`
        import json
        import sys

        # ここに書く
      `),
      solution: src(r`
        import json
        import sys

        try:
            with open("ルール.json", encoding="utf-8") as f:
                RULES = json.load(f)
        except FileNotFoundError:
            print("ルール.json が見つかりません")
            sys.exit()
        except json.JSONDecodeError:
            print("ルール.json の書き方がまちがっています")
            sys.exit()
        print("ルールは", len(RULES), "個")
      `),
      tests: [
        { files: { 'ルール.json': rulesJson() } },
        { files: {} },
        { files: { 'ルール.json': BROKEN_JSON } },
        { files: { 'ルール.json': rulesJson({ '.txt': 'メモ' }) }, hidden: true },
      ],
      hints: [
        'ファイルが無いときのエラーは `FileNotFoundError` です。',
        '`except` は 2 つ続けて書けます。エラーの種類ごとに、出す文を変えられます。',
      ],
    },
  ],
};

// ───── 5. 名前がかぶったとき・試し実行 ─────
const UNIQUE_PY = r`
def free_name(target):
    """target と同じ名前があれば、猫 (2).jpg のように空いている名前を返す"""
    folder, stem, suffix = target.parent, target.stem, target.suffix
    n = 2
    while target.exists():
        target = folder / f"{stem} ({n}){suffix}"
        n += 1
    return target`;

const UNIQUE: Unit = {
  id: 'fs-unique', title: '名前がかぶったとき',
  summary: '同じ名前のファイルがあれば 猫 (2).jpg のような名前で移します。--dry-run を付けたときは、何をするかを出すだけにします。',
  kcs: ['fs-unique'],
  lessons: [{
    id: 'l1', title: 'stem と while、sys.argv',
    steps: [
      {
        kind: 'read', title: '空いている名前を探す',
        body: L(
          '- `p.stem` は拡張子を除いた名前です。`猫.jpg` なら `猫`、`p.suffix` は `.jpg` です。',
          '- `f"{p.stem} ({n}){p.suffix}"` で、`猫 (2).jpg` のような名前を作れます。',
          '- `while target.exists():` で、空いている名前が見つかるまで番号を 1 ずつ増やして試します。',
          '- `target.parent` は、target が入っているフォルダです。`target.parent / 新しい名前` で、同じフォルダの別の名前を指せます。',
        ),
        example: src(r`
          from pathlib import Path
          first = Path("練習用振り分け先/画像/猫.jpg")
          # 1. 元の名前の部分を先に取っておく
          stem, suffix = first.stem, first.suffix
          # 2. 同じ名前がある間は、番号を変えて試す
          target = first
          n = 2
          while target.exists():
              target = first.parent / f"{stem} ({n}){suffix}"
              n += 1
          # 3. 空いていた名前
          print(target.name)
        `),
        files: { [OUT + '画像/猫.jpg']: '1 匹目', [OUT + '画像/猫 (2).jpg']: '2 匹目' },
      },
      {
        kind: 'read', title: 'コマンドの引数で動き方を変える',
        body: L(
          '- `python3 sorter.py --dry-run` のように、コマンドの後ろに付けた言葉は `sys.argv` というリストに入ります(`import sys` が要ります)。',
          '- `sys.argv` の 1 つ目はプログラムの名前です。`"--dry-run" in sys.argv` で、付けたかどうかが分かります。',
          '- 試し実行(dry run)は、何をするかを出すだけで、ファイルもフォルダも変えない動き方です。本物のフォルダで動かす前に、まず試し実行で確かめるのが安全です。',
          '- このサイトでは「試しに動かすときのコマンドの引数」の欄に `--dry-run` と書くと、付けて動かせます。',
        ),
      },
      {
        kind: 'problem', problem: {
          id: 'fs-unique-c1', type: 'choice', kcs: ['fs-unique'],
          prompt: '`p = Path("練習用Downloads/旅行.mp4")` のとき、`f"{p.stem} (2){p.suffix}"` は何になりますか。',
          choices: [
            { text: '旅行.mp4 (2)', why: 'stem は拡張子を除いた名前なので、番号は拡張子の前に入ります。' },
            { text: '旅行 (2).mp4', why: 'そのとおりです。stem が `旅行`、suffix が `.mp4` です。' },
            { text: '練習用Downloads/旅行 (2).mp4', why: 'stem はフォルダを含まない名前の部分だけです。' },
          ],
          answer: 1,
        },
      },
      {
        kind: 'problem', problem: {
          id: 'fs-unique-w1', type: 'write', kcs: ['fs-unique', 'while', 'fs-move'], noAnswer: true,
          prompt: L(
            '移すプログラムを、名前がかぶってもスキップせずに移すように変えてください。',
            '',
            '- 行き先に同じ名前があれば `猫 (2).jpg`、それもあれば `猫 (3).jpg` …と、空いている名前で移します。元からあるファイルは変えません。',
            '- 移したら `猫.jpg → 画像/猫 (2).jpg` の形(行き先のフォルダ名 / 移した後の名前)で出します。',
            '- `--dry-run` を付けたときは、同じ行の頭に `(試し) ` を付けて出すだけにします。ファイルを移さず、フォルダも作りません。',
            '- ルールは RULES の辞書を使います(手元の sorter.py では、前の単元の ルール.json の読み込みと組み合わせます)。',
          ),
          starter: src(r`
            import shutil
            import sys
            from pathlib import Path
          `) + src(RULES_PY) + src(r`

            downloads = Path("練習用Downloads")
            dest_root = Path("練習用振り分け先")
          `) + src(MOVE_PY),
          solution: src(r`
            import shutil
            import sys
            from pathlib import Path
          `) + src(RULES_PY) + '\n' + src(UNIQUE_PY) + src(r`

            downloads = Path("練習用Downloads")
            dest_root = Path("練習用振り分け先")
            dry_run = "--dry-run" in sys.argv

            for p in sorted(downloads.iterdir()):
                if not p.is_file():
                    continue
                name = RULES.get(p.suffix.lower())
                if name is None:
                    continue
                folder = dest_root / name
                target = free_name(folder / p.name)
                if dry_run:
                    print(f"(試し) {p.name} → {name}/{target.name}")
                    continue
                folder.mkdir(parents=True, exist_ok=True)
                shutil.move(p, target)
                print(f"{p.name} → {name}/{target.name}")
          `),
          tests: [
            { files: BASE },
            { files: BASE, argv: ['--dry-run'] },
            { files: TWICE },
            { files: OTHER, hidden: true },
          ],
          hints: [
            '空いている名前を返す関数を作ると見通しがよくなります。`while target.exists():` の中で、`target.parent / f"…"` に作り直します。',
            '番号を付ける元の名前は、最初の `p.stem` を使います(猫 (2) (3).jpg にならないように)。',
            '`dry_run = "--dry-run" in sys.argv` を用意し、`if dry_run:` なら出して `continue`。mkdir と move はその後に置きます。',
          ],
          explain: '手元で本物のフォルダに使う前に、必ず python3 sorter.py --dry-run で何が起きるかを確かめましょう。',
        },
      },
    ],
  }],
  check: [
    {
      id: 'fs-unique-k1', type: 'choice', kcs: ['fs-unique'],
      prompt: '空いている名前を探す、次の関数の問題はどれですか(画像フォルダに 猫.jpg と 猫 (2).jpg があるとします)。',
      code: src(r`
        def free_name(target):
            n = 2
            while target.exists():
                target = target.parent / f"{target.stem} ({n}){target.suffix}"
            return target
      `),
      choices: [
        { text: '問題はない', why: 'n を増やしていないので、同じ名前を試し続けます。' },
        { text: 'n を増やしていないので、ずっと終わらない(または変な名前になる)', why: 'そのとおりです。while の中で `n += 1` を忘れると、番号が変わりません。さらに target.stem を使うと 猫 (2) (2).jpg のように重なっていきます。元の名前は while の前に取っておきます。' },
        { text: 'while ではなく if で十分', why: 'if だと 1 回しか確かめないので、猫 (2).jpg もあるときに上書きしてしまいます。' },
      ],
      answer: 1,
    },
    {
      id: 'fs-unique-k2', type: 'choice', kcs: ['fs-unique'],
      prompt: '`--dry-run` を付けたのに、空の `練習用振り分け先/動画` フォルダができてしまいました。何が原因でしょう。',
      choices: [
        { text: 'mkdir を、dry_run かどうかを確かめる前に呼んでいる', why: 'そのとおりです。試し実行では、フォルダを作るのも含めて何も変えないようにします。mkdir は `if dry_run:` の後に置きます。' },
        { text: 'shutil.move がフォルダを作った', why: 'dry run で move を呼んでいなければ、move は何もしていません。' },
        { text: 'sys.argv に --dry-run が入っていない', why: '入っていなければファイルも移っているはずです。フォルダだけができたなら、mkdir の位置を疑います。' },
      ],
      answer: 0,
    },
  ],
};

// ───── 6. 本物のフォルダで使う・自動で動かす(読み物) ─────
const AUTO: Unit = {
  id: 'fs-auto', title: '毎日自動で動かす',
  summary: '本物のダウンロードフォルダで使う手順と、macOS の launchd で毎日自動で動かす方法を読みます。ブラウザの中では動かせないので、手元のパソコンで試します。',
  kcs: ['fs-auto'],
  lessons: [{
    id: 'l1', title: '本物で使う手順と launchd',
    steps: [
      {
        kind: 'read', title: '本物のフォルダで使う前に',
        body: L(
          '- 本物のダウンロードフォルダは `Path.home() / "Downloads"` で指せます。`Path.home()` は自分のホームフォルダです。',
          '- 順番を守ります。1. まず `--dry-run` で動かし、出てきた行を全部読む。2. 問題がなければ、普通に動かす。3. 最後に自動実行を設定する。',
          '- 何を動かしたかを後から確かめられるよう、記録をファイルに残します。`logging` を使うと、時刻付きで書けます。',
        ),
      },
      {
        kind: 'read', title: '記録を残す',
        body: L(
          '次のように書くと、`logging.info(…)` で書いた行が、時刻付きで `記録.log` に足されていきます。',
          '',
          '```',
          'import logging',
          'from pathlib import Path',
          '',
          'LOG = Path(__file__).parent / "記録.log"',
          'logging.basicConfig(',
          '    filename=LOG, level=logging.INFO, encoding="utf-8",',
          '    format="%(asctime)s %(message)s",',
          ')',
          '',
          '# 移したところで',
          'logging.info(f"{p.name} → {name}/{target.name}")',
          '```',
          '',
          '- `Path(__file__).parent` は、そのプログラムが置いてあるフォルダです。自動で動かすと「今いるフォルダ」が自分のフォルダではなくなるので、ファイルの場所はこの形で決めておきます(ルール.json も同じです)。',
        ),
      },
      {
        kind: 'read', title: 'launchd で毎日動かす',
        body: L(
          '- macOS では、launchd という仕組みに「いつ・何を動かすか」を書いた plist ファイルを渡すと、決まった時刻に動かしてくれます。',
          '- `~/Library/LaunchAgents/com.example.sorter.plist` を作り、次のように書きます(`あなたの名前` と置き場所は自分のものに直します)。毎朝 9 時に動きます。',
          '',
          '```',
          '<?xml version="1.0" encoding="UTF-8"?>',
          '<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">',
          '<plist version="1.0">',
          '<dict>',
          '  <key>Label</key>',
          '  <string>com.example.sorter</string>',
          '  <key>ProgramArguments</key>',
          '  <array>',
          '    <string>/usr/bin/python3</string>',
          '    <string>/Users/あなたの名前/sorter/sorter.py</string>',
          '  </array>',
          '  <key>StartCalendarInterval</key>',
          '  <dict>',
          '    <key>Hour</key><integer>9</integer>',
          '    <key>Minute</key><integer>0</integer>',
          '  </dict>',
          '  <key>StandardErrorPath</key>',
          '  <string>/Users/あなたの名前/sorter/エラー.log</string>',
          '</dict>',
          '</plist>',
          '```',
          '',
          '- ターミナルで `launchctl bootstrap gui/$(id -u) ~/Library/LaunchAgents/com.example.sorter.plist` を実行すると登録されます。すぐ試すには `launchctl kickstart gui/$(id -u)/com.example.sorter` です。',
          '- やめるときは `launchctl bootout gui/$(id -u)/com.example.sorter` です。',
          '- plist の中の場所は、`~` を使わず `/Users/…` から書きます。launchd は `~` を読み替えてくれません。',
          '- 動いたかどうかは `記録.log` と `エラー.log` で確かめます。ダウンロードフォルダを読めないというエラー(Operation not permitted)が出たら、システム設定の「プライバシーとセキュリティ」で、python3 にフォルダへのアクセスを許可します。',
        ),
      },
      {
        kind: 'problem', problem: {
          id: 'fs-auto-c1', type: 'choice', kcs: ['fs-auto'],
          prompt: '手で動かすとうまくいくのに、launchd で動かすと `ルール.json` が見つからないと言われます。いちばん考えられる原因はどれですか。',
          choices: [
            { text: '`open("ルール.json")` が、そのときの「今いるフォルダ」から探していて、launchd ではそこが違う', why: 'そのとおりです。名前だけで開くと、今いるフォルダから探します。`Path(__file__).parent / "ルール.json"` のように、プログラムの置き場所から決めます。' },
            { text: 'launchd は JSON を読めない', why: '動かしているのは同じ python3 なので、読める・読めないは変わりません。変わるのは「今いるフォルダ」です。' },
            { text: 'ルール.json の書き方が間違っている', why: '書き方の間違いなら、手で動かしたときも同じエラーになるはずです。' },
          ],
          answer: 0,
        },
      },
    ],
  }],
  check: [
    {
      id: 'fs-auto-k1', type: 'choice', kcs: ['fs-auto'],
      prompt: '作ったプログラムを、本物のダウンロードフォルダに初めて使います。最初にすることはどれですか。',
      choices: [
        { text: 'launchd に登録して、明日の朝の結果を見る', why: '何が起きるか分からないまま自動にすると、気づかないうちにファイルが動きます。自動にするのは最後です。' },
        { text: '`python3 sorter.py --dry-run` で、何をするかを出して全部読む', why: 'そのとおりです。試し実行なら何も変えずに確かめられます。思わぬファイルが動かないか読んでから、普通に動かします。' },
        { text: 'いきなり `python3 sorter.py` で動かす', why: '練習用でうまくいっても、本物のフォルダには思わぬファイルがあるかもしれません。先に試し実行で確かめます。' },
      ],
      answer: 1,
    },
    {
      id: 'fs-auto-k2', type: 'choice', kcs: ['fs-auto'],
      prompt: 'plist の ProgramArguments に `~/sorter/sorter.py` と書いたら、自動実行が動きませんでした。なぜですか。',
      choices: [
        { text: 'launchd は `~` をホームフォルダに読み替えないから', why: 'そのとおりです。`~` を読み替えるのはターミナル(シェル)の働きです。plist には `/Users/…` から書きます。' },
        { text: '.py のファイルは launchd で動かせないから', why: 'python3 に .py の場所を渡せば動かせます。' },
        { text: '9 時ちょうどに Mac が起きていなかったから', why: 'それでも、次に起きたときに動きます。動かない原因は場所の書き方です。' },
      ],
      answer: 0,
    },
  ],
};

export const SORTER: Course = {
  id: 'sorter',
  title: '作品: フォルダ整理',
  summary: 'ダウンロードしたファイルを、拡張子ごとのフォルダ(画像・資料・アーカイブ・動画)へ自動で振り分けるプログラムを作ります。練習用のフォルダで一覧・判定・移動と進み、ルールのファイル化、名前がかぶったときの対策、試し実行、毎日の自動実行まで扱います。本編を終えると取り組めます。',
  units: [LIST, JUDGE, MOVE, JSON_UNIT, UNIQUE, AUTO],
};
