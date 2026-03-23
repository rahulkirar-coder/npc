import React from "react";

const TITLE_STYLE: React.CSSProperties = {
    fontSize: "16px",
    fontWeight: "600",
    marginBottom: "12px",
    color: "#FF8C69",
    fontFamily: "'Lusail', sans-serif",
};

// Updated Gradient
const LEGEND_BAR_STYLE: React.CSSProperties = {
    height: "8px",
    borderRadius: "4px",
    background:
        "linear-gradient(to right, #1a6b62, #22937f, #2cb9a0, #5dd4b8, #d4a437, #e8a945, #f97316, #8b1538)",
    marginBottom: "8px",
};

const LABELS_STYLE: React.CSSProperties = {
    display: "flex",
    justifyContent: "space-between",
    fontSize: "14px",
    color: "#ccc",
    fontWeight: 500,
    fontFamily: "'Lusail', sans-serif",
};

interface FooterProps {
    title: string;
    minVal?: string | number;
    maxVal?: string | number;
}

export const Footer = ({ title, minVal, maxVal }: FooterProps) => {
    return (
        <div
            className="glass-effect"
            style={{
                padding: "8px",
                zIndex: 100,
                width: "100%",
                color: "#fff",
                pointerEvents: "auto",
            }}
        >
            <div style={TITLE_STYLE}>{title}</div>
            <div style={LEGEND_BAR_STYLE} />
            <div style={LABELS_STYLE}>
                <div>
                    <span>Low: {typeof minVal === "number" ? minVal.toLocaleString() : minVal}</span>
                </div>
                <span>High: {typeof maxVal === "number" ? maxVal.toLocaleString() : maxVal}</span>
            </div>
            {/* {
                (minVal !== undefined || maxVal !== undefined) && (
                    <div style={LABELS_STYLE}>
                        <span>
                            {typeof minVal === "number" ? minVal.toLocaleString() : minVal}
                        </span>
                        <span>
                            {typeof maxVal === "number" ? maxVal.toLocaleString() : maxVal}
                        </span>
                    </div>
                )
            } */}
        </div >
    );
};
