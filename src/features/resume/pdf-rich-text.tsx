import { Text, View } from "@react-pdf/renderer";
import type { Style } from "@react-pdf/types";
import type { PdfFontSet } from "./pdf-styles";
import { parseInlineRuns, parseRichBlocks } from "./rich-text";

export function PdfRichInline({
  text,
  fonts,
}: {
  text: string;
  fonts: PdfFontSet;
}) {
  const runs = parseInlineRuns(text);
  return (
    <>
      {runs.map((run, idx) => {
        const fontFamily =
          run.bold && run.italic
            ? fonts.boldItalic
            : run.bold
              ? fonts.bold
              : run.italic
                ? fonts.italic
                : undefined;

        const style: Style = {};
        if (fontFamily) style.fontFamily = fontFamily;
        if (run.strike) style.textDecoration = "line-through";

        if (!fontFamily && !run.strike) {
          return <Text key={idx}>{run.text}</Text>;
        }
        return (
          <Text key={idx} style={style}>
            {run.text}
          </Text>
        );
      })}
    </>
  );
}

export function PdfRichBlocks({
  text,
  fonts,
  paragraphStyle,
  bulletRowStyle,
  bulletDotStyle,
  bulletTextStyle,
}: {
  text: string;
  fonts: PdfFontSet;
  paragraphStyle: Style;
  bulletRowStyle: Style;
  bulletDotStyle: Style;
  bulletTextStyle: Style;
}) {
  const blocks = parseRichBlocks(text);
  if (blocks.length === 0) return null;

  return (
    <View>
      {blocks.map((block, idx) => {
        const hasNext = idx < blocks.length - 1;
        if (block.type === "paragraph") {
          return (
            <Text
              key={idx}
              style={hasNext ? [paragraphStyle, { marginBottom: 2.5 }] : paragraphStyle}
            >
              <PdfRichInline text={block.text} fonts={fonts} />
            </Text>
          );
        }
        return (
          <View key={idx} style={hasNext ? { marginBottom: 2.5 } : undefined}>
            {block.items.map((item, iIdx) => (
              <View key={iIdx} style={bulletRowStyle}>
                <Text style={bulletDotStyle}>•</Text>
                <Text style={bulletTextStyle}>
                  <PdfRichInline text={item} fonts={fonts} />
                </Text>
              </View>
            ))}
          </View>
        );
      })}
    </View>
  );
}
