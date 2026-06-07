import { Text } from "react-native";

const S: Record<string, string> = {
  activity: "≋",
  "alert-circle": "⚠",
  "alert-triangle": "⚠",
  "arrow-left": "←",
  award: "★",
  "bar-chart-2": "▐",
  book: "☰",
  briefcase: "▨",
  calendar: "▦",
  camera: "⊡",
  check: "✓",
  "check-circle": "✓",
  "check-square": "✓",
  "chevron-down": "∨",
  "chevron-right": "›",
  "chevron-up": "∧",
  clipboard: "≡",
  cpu: "⚡",
  "dollar-sign": "$",
  "edit-2": "✎",
  "file-text": "≡",
  grid: "⊞",
  heart: "♡",
  home: "⌂",
  inbox: "⊟",
  info: "ⓘ",
  layers: "▤",
  list: "≡",
  map: "⊕",
  "map-pin": "◎",
  "maximize-2": "⤢",
  "more-horizontal": "···",
  package: "▨",
  phone: "☏",
  "play-circle": "▶",
  plus: "+",
  "plus-circle": "⊕",
  "refresh-cw": "↺",
  save: "↓",
  search: "⌕",
  settings: "⚙",
  shield: "⛨",
  star: "★",
  tag: "◈",
  tool: "⚒",
  truck: "▶",
  "upload-cloud": "↑",
  user: "◉",
  users: "◉◉",
  x: "✕",
  "x-circle": "✕",
  zap: "⚡",
  trash: "🗑",
  "trash-2": "🗑",
};

type Props = {
  name: string;
  size?: number;
  color?: string;
};

export function Icon({ name, size = 20, color = "#000" }: Props) {
  return (
    <Text
      style={{
        fontSize: size,
        color,
        textAlign: "center",
        includeFontPadding: false,
      }}
      allowFontScaling={false}
    >
      {S[name] ?? "●"}
    </Text>
  );
}
