import React from "react";
import { TypewriterText } from "../utils/commonFunction";

// --- Styles ---
const COLORS = {
  bg: "#15161A",
  gold: "#D4AF37",
  textMain: "#EAEAEA",
  textMuted: "#9CA3AF",
  border: "#3F3F46",
  buttonBg: "#232326",
};

const CARD_STYLE: React.CSSProperties = {
  width: "100%",
  maxHeight: "60%",
  borderRadius: "12px",
  padding: "24px 24px 0px 24px",
  fontFamily: "'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
  display: "flex",
  flexDirection: "column",
  gap: "16px",
  position: "relative",
  pointerEvents: "auto",
};

const HEADER_STYLE: React.CSSProperties = {
  width: "100%",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  marginBottom: "8px",
};

const BRAND_WRAPPER: React.CSSProperties = {
  display: "flex",
  alignItems: "center",
  gap: "12px",
};

const PEARL_STYLE: React.CSSProperties = {
  width: "24px",
  height: "24px",
  borderRadius: "50%",
  background: "radial-gradient(circle at 30% 30%, #ffffff, #FDE68A, #927533)",
  boxShadow: "0 0 10px rgba(253, 230, 138, 0.4)",
};

const RAWI_TEXT_STYLE: React.CSSProperties = {
  fontFamily: "'Lusail', sans-serif",
  fontSize: "20px",
  fontWeight: "700",
  color: COLORS.gold,
  letterSpacing: "0.5px",
};

const TITLE_SECTION_STYLE: React.CSSProperties = {
  width: "100%",
  display: "flex",
  alignItems: "center",
  gap: "10px",
};

const GOLD_PIPE_STYLE: React.CSSProperties = {
  width: "3px",
  height: "18px",
  backgroundColor: COLORS.gold,
  borderRadius: "2px",
};

const ITALIC_TITLE_STYLE: React.CSSProperties = {
  fontFamily: "'Lusail', sans-serif",
  fontStyle: "italic",
  color: "#d4d4d8",
  fontSize: "20px",
};

const BODY_TEXT_STYLE: React.CSSProperties = {
  fontFamily: "'Lusail', sans-serif",
  width: "100%",
  fontSize: "18px",
  lineHeight: "1.6",
  color: COLORS.textMain,
  whiteSpace: "pre-wrap",
  maxHeight: "400px",
  overflow: "scroll",
};


// --- Main Component ---
interface RawiChatCardProps {
  text: string;
  question?: string;
}

export const RawiChatCard: React.FC<RawiChatCardProps> = ({
  question,
  text,
}) => {

  return (
    <div style={CARD_STYLE}>
      {/* Header */}
      <div style={HEADER_STYLE}>
        <div style={BRAND_WRAPPER}>
          <div style={PEARL_STYLE} />
          <span style={RAWI_TEXT_STYLE}>Rawi</span>
        </div>
      </div>

      {/* Context Title with Gold Pipe */}
      {question && (
        <div style={TITLE_SECTION_STYLE}>
          <div style={GOLD_PIPE_STYLE} />
          <span style={ITALIC_TITLE_STYLE}>"{question}"</span>
        </div>
      )}

      {/* Main Body Text */}
      <div style={BODY_TEXT_STYLE} className="custom-scroll">
        <TypewriterText text={text} />
      </div>

    </div>
  );
};
