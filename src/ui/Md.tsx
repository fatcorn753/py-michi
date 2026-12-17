import { Inline } from './Problems';

/** 教材の本文用のごく小さな整形。空行で段落、「- 」で箇条書き、`code` で等幅、``` の行で囲んだ塊はそのまま */
export function Md({ text }: { text: string }) {
  // ``` の行で区切ると、奇数番目がコードの塊になる(塊の中の空行で段落に分けないよう、先に切り出す)
  const parts = text.trim().split(/^\s*```\s*$/m);
  return (
    <div className="prose">
      {parts.flatMap((part, n) => {
        if (n % 2 === 1) return [<pre key={`c${n}`} className="output">{part.replace(/^\n/, '').replace(/\n$/, '')}</pre>];
        return part.trim().split(/\n\s*\n/).filter((b) => b.trim()).map((b, i) => {
          const lines = b.split('\n');
          if (lines.every((l) => l.trim().startsWith('- '))) {
            return <ul key={`${n}-${i}`}>{lines.map((l, j) => <li key={j}><Inline text={l.trim().slice(2)} /></li>)}</ul>;
          }
          return <p key={`${n}-${i}`}><Inline text={lines.join('')} /></p>;
        });
      })}
    </div>
  );
}
