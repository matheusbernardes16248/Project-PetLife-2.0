import { FontFamily } from '@/constants/theme';
import {
  Text,
  TextInput,
  type StyleProp,
  type TextStyle,
} from 'react-native';

const defaultFont: TextStyle = { fontFamily: FontFamily.body };

function withDefaultFont(
  style: StyleProp<TextStyle> | undefined,
): StyleProp<TextStyle> {
  if (style == null) return defaultFont;
  if (Array.isArray(style)) return [defaultFont, ...style];
  return [defaultFont, style];
}

type WithDefaultStyle = {
  defaultProps?: { style?: StyleProp<TextStyle> };
};

const TextWithDefaults = Text as typeof Text & WithDefaultStyle;
const TextInputWithDefaults = TextInput as typeof TextInput & WithDefaultStyle;

const textPrev = TextWithDefaults.defaultProps ?? {};
TextWithDefaults.defaultProps = {
  ...textPrev,
  style: withDefaultFont(textPrev.style),
};

const inputPrev = TextInputWithDefaults.defaultProps ?? {};
TextInputWithDefaults.defaultProps = {
  ...inputPrev,
  style: withDefaultFont(inputPrev.style),
};
