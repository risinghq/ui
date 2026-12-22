// Splits source code into coloured spans at render time, so a page ships the
// spans and no highlighter. One pattern per language, tried in order at each
// position; it colours what a reader scans for and does not parse.

export type CodeLang = "ts" | "python" | "bash" | "json" | "html" | "text";

export type TokenKind =
  | "comment"
  | "string"
  | "number"
  | "keyword"
  | "function"
  | "type"
  | "property";

export type CodeToken = { text: string; kind?: TokenKind };

const NUMBER = String.raw`\b\d[\d_]*(?:\.\d+)?\b`;
const QUOTED = String.raw`"(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'`;
const CALL = String.raw`\b[A-Za-z_$][\w$]*(?=\()`;
const TYPE = String.raw`\b[A-Z][\w$]*\b`;

const words = (list: string) => `\\b(?:${list.split(" ").join("|")})\\b`;

const GRAMMARS: Record<
  Exclude<CodeLang, "text">,
  Partial<Record<TokenKind, string>>
> = {
  ts: {
    comment: String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`,
    string: `${QUOTED}|` + String.raw`\`(?:[^\`\\]|\\.)*\``,
    keyword: words(
      "as async await break case catch class const continue default else export extends false finally for from function if import in interface let new null of return string boolean switch throw true try type typeof undefined void while",
    ),
    function: CALL,
    type: TYPE,
    property: String.raw`\b[A-Za-z_$][\w$]*(?=\??:)`,
    number: NUMBER,
  },
  python: {
    comment: String.raw`#[^\n]*`,
    string: String.raw`"""[\s\S]*?"""|` + QUOTED,
    keyword: words(
      "and as async await break class continue def elif else except False finally for from if import in is lambda None not or pass raise return True try while with yield",
    ),
    function: CALL,
    type: TYPE,
    property: String.raw`\b[a-z_]\w*(?==[^=])`,
    number: NUMBER,
  },
  bash: {
    comment: String.raw`(?<=^|\s)#[^\n]*`,
    string: String.raw`"(?:[^"\\]|\\.)*"|'[^']*'`,
    function: String.raw`(?<=^|\n|[|;&]\s*)[a-z][\w.-]*`,
    property: String.raw`(?<=\s)--?[A-Za-z][\w-]*`,
    keyword: String.raw`\$\{?\w+\}?`,
    number: NUMBER,
  },
  json: {
    property: String.raw`"(?:[^"\\\n]|\\.)*"(?=\s*:)`,
    string: String.raw`"(?:[^"\\\n]|\\.)*"`,
    keyword: words("true false null"),
    number: String.raw`-?` + NUMBER,
  },
  html: {
    comment: String.raw`<!--[\s\S]*?-->`,
    keyword: String.raw`(?<=<\/?)[A-Za-z][\w-]*`,
    property: String.raw`\b[a-z][\w-]*(?==")`,
    string: String.raw`(?<==)"[^"]*"`,
  },
};

const compiled = new Map<CodeLang, RegExp>();

function pattern(lang: Exclude<CodeLang, "text">): RegExp {
  let regex = compiled.get(lang);
  if (!regex) {
    const groups = Object.entries(GRAMMARS[lang]).map(
      ([kind, source]) => `(?<${kind}>${source})`,
    );
    regex = new RegExp(groups.join("|"), "g");
    compiled.set(lang, regex);
  }
  return regex;
}

/** The spans of `code`, one list per line. Joined, they give back `code`. */
export function highlight(code: string, lang: CodeLang): CodeToken[][] {
  const lines: CodeToken[][] = [[]];
  // A block comment spans lines, so each one closes its span and opens another.
  const push = (text: string, kind?: TokenKind) => {
    for (const [i, part] of text.split("\n").entries()) {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ text: part, kind });
    }
  };
  if (lang === "text") {
    push(code);
    return lines;
  }
  let at = 0;
  for (const match of code.matchAll(pattern(lang))) {
    push(code.slice(at, match.index));
    const kind = Object.entries(match.groups ?? {}).find(
      ([, text]) => text !== undefined,
    )?.[0];
    push(match[0], kind as TokenKind);
    at = match.index + match[0].length;
  }
  push(code.slice(at));
  return lines;
}
