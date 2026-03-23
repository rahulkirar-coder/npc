import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { DownloadIcon, RefreshCcw } from "lucide-react";
import jsPDF from "jspdf";


import { LoadingOverlay } from "../components/LoadingOverlay";
import { BottomInputPanel } from "../components/AIChat";
import { RawiChatCard } from "../components/RawiChatCard";
import { Footer } from "../components/PopulationFooter";
import TogglePanel from "../components/TogglePanel";
import { FilterTags } from "../components/atoms";
import { ChartToggleBtn } from "../components/PopulationToggleBtn";
import { apiMethod } from "../api";
import type { AppState } from "../state/appReducer";

export const MainLayout = ({
  leftSideRaviChatData,
  leftSideChatInputData,
  middleTopData,
  middleBottomData,
  filterTagsSet,
  onReset,
  children,
  zoneData,
}: any) => {
  const [width, setWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 0);
  const [history, setHistory] = useState<any>([]);
  const isOpen = useSelector((state: AppState) => state.app.isRightPanelOpen);

  useEffect(() => {
    const resize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  const fetchQueryHistory = async () => {
    try {
      const sessionId = localStorage.getItem("sessionID");
      if (!sessionId) return;

      const response = await apiMethod.queryHistory({
        sessionId: sessionId,
        limit: 10,
        page: 1,
      });

      if (response?.data?.status === 200) {
        setHistory(response?.data?.history);
      }
    } catch (error) {
      console.error("Failed to fetch history:", error);
    }
  };

  useEffect(() => {
    fetchQueryHistory();
  }, [leftSideRaviChatData?.text]);

  /////////// Exporting
  const [isExporting, setIsExporting] = useState(false);

  const exportPDF = async () => {
    console.log("history", history);
    if (!history || history.length === 0) return;

    // ✅ Start loader
    setIsExporting(true);

    // ✅ Let UI render first (IMPORTANT)
    await new Promise((res) => setTimeout(res, 100));

    try {
      const startNewSession = window.confirm(
        "Your report is ready for download.\n\nClick 'OK' to start a new session (this will clear your current history).\nClick 'Cancel' to continue your current session."
      );

      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      let currentY = 15;

      // --- Header Section ---
      doc.setFont("helvetica", "bold");
      doc.setFontSize(12);
      doc.text("National Planning Council", 14, currentY);
      currentY += 6;

      doc.setFont("helvetica", "normal");
      doc.text("Al-Rawi, Census 2025", 14, currentY);
      currentY += 15;

      // --- Loop History ---
      for (let index = 0; index < history.length; index++) {
        const item = history[index];

        // --- Questions ---
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text("Questions", 14, currentY);
        currentY += 8;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);
        const questionLines = doc.splitTextToSize(
          item.question || "N/A",
          pageWidth - 28
        );

        doc.text(questionLines, 14, currentY);
        currentY += questionLines.length * 6 + 10;

        // --- RAWI Response ---
        doc.setFont("helvetica", "bold");
        doc.setFontSize(14);
        doc.text("RAWI Response", 14, currentY);
        currentY += 8;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(10);
        const summaryLines = doc.splitTextToSize(
          item.summary || "N/A",
          pageWidth - 28
        );

        doc.text(summaryLines, 14, currentY);
        currentY += summaryLines.length * 5 + 15;

        // --- Snapshot ---
        const snapshotLinks = item.snapshot
          ? item.snapshot.split(",").map((s: string) => s.trim())
          : [];

        if (snapshotLinks.length > 0) {
          doc.setFont("helvetica", "bold");
          doc.text("Snapshot", 14, currentY);
          currentY += 5;

          try {
            doc.addImage(
              snapshotLinks[0],
              "PNG",
              (pageWidth - 170) / 2,
              currentY,
              170,
              100
            );
            currentY += 110;
          } catch (e) {
            console.error("Snapshot error", e);
          }
        }

        // --- Relevant Charts ---
        if (snapshotLinks.length > 1) {
          if (currentY > 230) {
            doc.addPage();
            currentY = 20;
          }

          doc.setFont("helvetica", "bold");
          doc.text("Relevant Charts", 14, currentY);
          currentY += 10;

          for (let i = 1; i < snapshotLinks.length; i++) {
            if (currentY > 220) {
              doc.addPage();
              currentY = 20;
            }

            try {
              doc.addImage(
                snapshotLinks[i],
                "PNG",
                (pageWidth - 130) / 2,
                currentY,
                130,
                60
              );
              currentY += 70;
            } catch (e) {
              console.error("Chart error", e);
            }
          }
        }

        // --- Page Break ---
        if (index < history.length - 1) {
          doc.addPage();
          currentY = 15;
        }
      }

      // --- Save PDF ---
      doc.save(`RAWI_Export_${Date.now()}.pdf`);

      // --- Session Handling ---
      if (startNewSession) {
        localStorage.removeItem("sessionID");
        window.location.reload();
      }
    } catch (error) {
      console.error("Export failed:", error);
    } finally {
      // ✅ Stop loader
      setIsExporting(false);
    }
  };


  const isTablet = width >= 768 && width <= 1024;
  const isLaptop = width > 1024 && width <= 1536;
  const containerPadding = isTablet ? "25px" : isLaptop ? "45px" : "90px";

  const validFilterTags = filterTagsSet?.filter(
    (tag: any) => Array.isArray(tag.item) && tag.item.length > 0
  );

  return (
    <div style={{ ...styles.screen, paddingLeft: containerPadding, paddingRight: containerPadding }}>
      <LoadingOverlay />

      <div style={styles.leftPanel}>
        <div style={styles.leftInnerContainer}>
          <RawiChatCard {...leftSideRaviChatData} exportPDF={exportPDF} />
          <BottomInputPanel {...leftSideChatInputData} />
        </div>
      </div>

      <div style={styles.middlePanel}>
        {middleTopData && <TogglePanel {...middleTopData} />}
        {middleBottomData && <Footer {...middleBottomData} />}
      </div>

      <div style={styles.rightPanel}>
        <div style={{
          display: "flex",
          gap: "10px",
          fontSize: "12px",
          fontFamily: "'Lusail', sans-serif",
          justifyContent: "flex-end",
        }}>
          <p style={{ color: "#d4d4d8", fontSize: "16px", margin: 0 }}>
            {isExporting ? "Exporting..." : "Export PDF"}
          </p>
          {isExporting ? (
            <div className="spinner" />
          ) : (
            <DownloadIcon size={18} onClick={exportPDF} style={{ cursor: "pointer" }} />
          )}
        </div>

        <div style={{
          width: "100%",
          height: "100%",
          display: "flex",
          gap: "10px",
          justifyContent: isOpen ? "space-between" : "flex-end",
        }}>
          <div style={styles.toggleBtnWrapper}>
            <ChartToggleBtn />
          </div>

          <div style={{ ...styles.rightContentArea, width: isOpen ? "90%" : "0%" }}>
            {isOpen && (
              <div style={styles.filterHeader}>
                <div>
                  {zoneData && (
                    <div style={styles.zoneRow}>
                      <p style={styles.zoneLabel}>Selected Zone:</p>
                      <span style={styles.zoneValue}>{zoneData}</span>
                    </div>
                  )}
                  {validFilterTags?.length > 0 && <p style={styles.filterTitle}>Filters</p>}
                  <div style={styles.tagsContainer}>
                    {filterTagsSet?.map((item: any, index: any) => (
                      <FilterTags key={index} items={item?.item} onToggle={item?.toggle} />
                    ))}
                  </div>
                </div>
                <RefreshCcw size={25} onClick={onReset} style={styles.resetBtn} />
              </div>
            )}
            <div style={styles.childrenContainer}>{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Separate Styles Object ---
const styles: Record<string, React.CSSProperties> = {
  screen: {
    width: "100%",
    height: "100%",
    overflow: "hidden",
    pointerEvents: "none",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "50px",
  },
  leftPanel: {
    width: "25%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "50px 0px",
    pointerEvents: "auto",
  },
  leftInnerContainer: {
    width: "100%",
    height: "100%",
    background: "rgba(30, 41, 59, 0.8)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: "25px",
    padding: "10px 10px",
  },
  middlePanel: {
    width: "25%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: "10px",
    paddingBottom: "50px",
  },
  rightPanel: {
    width: "30%",
    height: "100%",
    padding: "10px 0px",
    paddingBottom: "50px",
    pointerEvents: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "5px",
  },
  toggleBtnWrapper: {
    width: "8%",
  },
  rightContentArea: {
    display: "flex",
    flexDirection: "column",
    transition: "width 0.3s ease", // Smooth transition for panel
  },
  filterHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "5px"
  },
  filterTitle: {
    fontSize: "15px",
    margin: 0,
    padding: 0,
    marginBottom: "5px",
    textDecoration: "underline",
    fontFamily: "'Lusail', sans-serif",
  },
  zoneRow: {
    display: "flex",
    gap: "5px",
  },
  zoneLabel: {
    fontSize: "15px",
    fontFamily: "'Lusail', sans-serif",
    margin: 0,
    padding: 0,
    marginBottom: "5px",
  },
  zoneValue: {
    fontWeight: "bold",
    textDecoration: "none",
    fontFamily: "'Lusail', sans-serif",
  },
  tagsContainer: {
    display: "flex",
    gap: 10,
    flexWrap: "wrap",
  },
  childrenContainer: {
    maxHeight: "95%",
    overflow: "hidden"
  },
  resetBtn: {
    pointerEvents: "auto",
    cursor: "pointer",
  },
};