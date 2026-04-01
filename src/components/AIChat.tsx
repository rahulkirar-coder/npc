import React, { useState, useEffect } from "react";
import { Mic, Send } from "lucide-react";
import { useScribe } from "@elevenlabs/react";
import { BASE_URL } from "../util";
import { useNavigate, useLocation } from "react-router-dom";
import { useMap } from "react-map-gl";
import { useDispatch } from "react-redux";
import { setLoading, setIsLocalLoading } from "../state/appReducer";
import { getRouteFromGraphScreen, mapCall } from "../utils/commonFunction";
import { apiMethod } from "../api";

import { v4 as uuidv4 } from 'uuid';
import html2canvas from "html2canvas";



// --- Styles ---
const INPUT_BAR_STYLE: React.CSSProperties = {
  width: "100%",
  backgroundColor: "rgba(19, 27, 40, 0.8)",
  border: "none",
  borderRadius: "30px",
  padding: "12px 20px",
  display: "flex",
  alignItems: "center",
  gap: "12px",
  color: "#fff",
  boxShadow: "0 4px 40px rgba(255, 255, 255, 0.15)",
  backdropFilter: "blur(35px)",
  WebkitBackdropFilter: "blur(35px)",
  pointerEvents: "auto",
  position: "relative",
};

const INPUT_FIELD_STYLE: React.CSSProperties = {
  background: "transparent",
  border: "none",
  color: "#e2e8f0",
  flex: 1,
  fontSize: "14px",
  outline: "none",
  fontFamily: "'Lusail', sans-serif",
  zIndex: 10,
};

const PEARL_ICON_STYLE: React.CSSProperties = {
  width: "28px",
  height: "28px",
  borderRadius: "50%",
  background: "radial-gradient(circle at 35% 35%, #ffffff, #e0e0e0, #a0a0a0)",
  boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
  zIndex: 10,
};

const ICON_STYLE: React.CSSProperties = {
  cursor: "pointer",
  zIndex: 10,
};

interface QuestionItem {
  question: string;
  screen: string;
}

interface BottomInputPanelProps {
  chips: string[];
  onSubmit: (text: string) => void;
  placeholder?: string;
  onDataUpdate?: (data: any) => void;
  // Added style prop for positioning overrides
  style?: React.CSSProperties;
}

export const BottomInputPanel: React.FC<BottomInputPanelProps> = ({
  chips,
  onSubmit,
  placeholder = "Ask RAWI about Qatar's urban Landscape...",
  onDataUpdate,
  style,
}) => {
  const [inputValue, setInputValue] = useState("");
  const [apiQuestions, setApiQuestions] = useState<QuestionItem[]>([]);

  const notCity = window.location.pathname !== "/city";

  const navigate = useNavigate();
  const location = useLocation();
  const { map } = useMap();
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_BASE_URL}/question/default`,
        );
        if (response.ok) {
          const json = await response.json();
          if (json.data && Array.isArray(json.data.defaultQuestions)) {
            const path = location.pathname.replace("/", "");
            if (!path) {
              setApiQuestions([]);
              return;
            }
            const screenKey = path.charAt(0).toUpperCase() + path.slice(1);
            // console.log({ screenKey });
            const matchedScreen = json.data.defaultQuestions.find(
              (s: any) => s.screen === screenKey,
            );
            // console.log({ matchedScreen }, matchedScreen.questions);
            if (matchedScreen && Array.isArray(matchedScreen.questions)) {
              // API returns string[], map to QuestionItem[]
              setApiQuestions(
                matchedScreen.questions.map((q: string) => ({
                  question: q,
                  screen: "",
                })),
              );
            } else {
              setApiQuestions([]);
            }
          }
        }
      } catch (error) {
        console.error("Error fetching questions:", error);
      }
    };

    fetchQuestions();
  }, [location.pathname]);

  const scribe = useScribe({
    modelId: "scribe_v2_realtime",
    onPartialTranscript: (data) => {
      if (data.text) setInputValue(data.text);
    },
    onCommittedTranscript: (data) => {
      if (data.text) setInputValue(data.text);
    },
  });

  const fetchTokenFromServer = async (): Promise<string> => {
    try {
      const response = await fetch(`${BASE_URL}/population/token`);
      const data = await response.json();
      return data.data.token || "";
    } catch (error) {
      console.error("Error fetching scribe token:", error);
      return "";
    }
  };

  const handleMicClick = async () => {
    if (scribe.isConnected) {
      await scribe.disconnect();
    } else {
      const token = await fetchTokenFromServer();
      if (token) {
        await scribe.connect({
          token,
          languageCode: "eng",
          microphone: {
            echoCancellation: true,
            noiseSuppression: true,
          },
        });
      }
    }
  };

  const htmlToCanvasBlob = async () => {
    try {
      console.log("2 htmlToCanvasBlob", "===@@@");
      const root = document.getElementById("dashboard-root");
      if (!root) return null;

      const canvas = await html2canvas(root, {
        useCORS: true,
        backgroundColor: null,
        scale: 2,
        logging: false
      });

      return new Promise((resolve) => {
        canvas.toBlob((blob) => {
          resolve(blob);
        }, "image/png");
      });

    } catch (err) {
      console.error("Canvas generation failed:", err);
      return null;
    }
  };

  const chartsToBlobs = async () => {
    try {
      const pathname = location.pathname;

      // Define chart IDs for each route
      const chartIdsByRoute = {
        "/population": ["chart-1", "chart-2", "chart-3", "chart-4"],
        "/building": ["chart-5", "chart-6", "chart-7"],
        "/employment": ["chart-8", "chart-9", "chart-10"],
        "/establishment": ["chart-11", "chart-12", "chart-13"],
        "/household": ["chart-14", "chart-15", "chart-16"],
      };

      // Get chart IDs for current route, fallback to population if route not found
      const chartIds = chartIdsByRoute[pathname as keyof typeof chartIdsByRoute] || chartIdsByRoute["/population"];

      // Map each ID to a promise that returns a Blob
      const blobPromises = chartIds.map(async (id) => {
        const el = document.getElementById(id);
        if (!el) return null;

        // Wait for render stability
        await new Promise((res) => setTimeout(res, 200));

        const canvas = await html2canvas(el, {
          useCORS: true,
          scale: 2,
          backgroundColor: "#000000",
        });

        return new Promise((resolve) => {
          canvas.toBlob((blob) => {
            resolve({ id, blob });
          }, "image/png");
        });
      });

      // Wait for all canvases to be converted to blobs
      const results = await Promise.all(blobPromises);

      // Filter out any null values (if an element wasn't found)
      return results.filter(result => result !== null);

    } catch (err) {
      console.error("Generating chart blobs failed:", err);
      return [];
    }
  };

  const extractBaseUrl = (url: string) => {
    console.log("4 extractBaseUrl", "===@@@");
    const parsed = new URL(url);
    return `${parsed.origin}${parsed.pathname}`;
  };

  const uploadImageToBlob = async (sasUrl: string, file: any) => {
    try {
      console.log("3 uploadImageToBlob", sasUrl, file, "===@@@");
      const response = await fetch(sasUrl, {
        method: "PUT",
        headers: {
          "x-ms-blob-type": "BlockBlob",
          "Content-Type": "image/png",
        },
        body: file,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      return extractBaseUrl(sasUrl);

    } catch (error) {
      console.error("Upload error:", error);
    }
  };

  const saveHistorySnapshot = async (imageUrl: string, chatId: string) => {
    try {
      const response = await apiMethod.queryHistorySnapshot({ link: imageUrl, chatId });
      if (response?.status !== 200) return;
      console.log("History snapshot saved", response?.data);
    } catch (error) {
      console.error("Save history snapshot error:", error);
    }
  };

  const getUrlAfterChat = async (chatId: string) => {
    try {
      // 1. Generate all blobs in parallel
      const [mainImageBlob, chartBlobs] = await Promise.all([
        htmlToCanvasBlob(),
        chartsToBlobs()
      ]);

      if (!mainImageBlob) return;

      // 2. Prepare all blobs for uploading (Main + Charts)
      const allFilesToUpload = [
        { blob: mainImageBlob, name: "main" },
        ...chartBlobs.map((c: any) => ({ blob: c.blob, name: c.id }))
      ];

      // 3. Upload them one by one (or in parallel) and collect URLs
      const uploadedUrls: string[] = [];

      for (const file of allFilesToUpload) {
        const uuid = `${uuidv4()}-${file.name}`;

        // Get a fresh SAS URL for each specific upload
        const response = await apiMethod.uploadURL(uuid);

        if (response?.status === 200) {
          const sasUrl = response.data.uploadUrl;
          const imageUrl = await uploadImageToBlob(sasUrl, file.blob);

          if (imageUrl) {
            uploadedUrls.push(imageUrl);
          }
        }
      }

      // 4. Join all URLs into one string separated by commas
      // Result: "url1, url2, url3, url4, url5"
      const finalCommaSeparatedLinks = uploadedUrls.join(", ");

      console.log("Final consolidated links:", finalCommaSeparatedLinks);

      // 5. Save everything in one go
      if (uploadedUrls.length > 0) {
        await saveHistorySnapshot(finalCommaSeparatedLinks, chatId);
      }

    } catch (error) {
      console.error("Process failed:", error);
    }
  };

  const handleSubmit = async (overrideText?: string) => {
    const queryText = overrideText || inputValue;
    if (!queryText.trim()) return;

    dispatch(setLoading(true, "Processing Query..."));
    dispatch(setIsLocalLoading(true));

    try {

      let sessionId = localStorage.getItem("sessionID");

      const response: any = await apiMethod.query(JSON.stringify({ query: queryText, threadId: sessionId ? sessionId : null }))

      console.log(response, "===@@@");

      if (response?.data?.status === 200) {
        const json = response?.data;
        const data = json?.ouptput;
        setInputValue("");

        localStorage.setItem("sessionID", json?.sessionId);

        if (notCity) {
          getUrlAfterChat(json?.chatId)
        }

        // ✅ NEW: Handle responseData (NO NAVIGATION)
        if (json?.responseData) {
          const responseData = json.responseData;

          const chatState = {
            queryData: null, // no graph
            summary: responseData.summary || "",
            question: responseData.query,
            recommendations: [],
            chatID: json?.chatId,
          };

          if (onDataUpdate) {
            onDataUpdate(chatState);
          }

          dispatch(setLoading(false));
          return;
        }

        const isGeneric = json.genericQuery;
        // Prioritize summary (markdown), fallback to txt
        const summaryText = data?.summary || data?.txt || "";
        const recommendations = [
          json.recommandationOne?.txt,
          json.recommandationTwo?.txt,
          json.recommandationThree?.txt,
        ].filter(Boolean);

        // 1. Generic Query: Stay on same screen, update Chat only
        if (isGeneric) {
          const chatState = {
            queryData: null, // No graph data
            summary: summaryText,
            question: data?.query,
            recommendations: recommendations,
            chatID: json?.chatId
          };

          // If on a screen that accepts updates, update it
          if (onDataUpdate) {
            onDataUpdate(chatState);
          }
          // Do not navigate
          dispatch(setLoading(false));
          return;
        }


        // 2. Specific Query: Navigate or Update Screen Data..
        if (data && data.graphScreeen) {
          let route = getRouteFromGraphScreen(data.graphScreeen)

          if (route) {
            // Data Payload
            const navigationState = {
              queryData: data,
              summary: summaryText, // Updated to use summary
              question: data.query, // Extracted query text from API response
              recommendations: recommendations,
              chatID: json?.chatId
            };

            // Check if we are already on this screen
            if (location.pathname === route && onDataUpdate) {
              onDataUpdate(navigationState);
              dispatch(setLoading(false));
              return;
            }

            // Navigate to new screen
            if (map) {
              mapCall(map, navigate, route, navigationState);
            } else {
              navigate(route, { state: navigationState });
            }
            return;
          }
        }
      }

      console.log(response, response?.response, "===@@@");

      onSubmit(queryText);
    } catch (error) {
      console.error("Error submitting query:", error);
      setInputValue("");
      onSubmit(queryText);
    } finally {
      dispatch(setLoading(false));
    }
  };

  const handleChipClick = (question: string, route?: string) => {
    // setInputValue(question);

    if (route) {
      if (map) {
        map.stop();
        map.flyTo({
          center: [51.5348, 25.2867],
          zoom: 9,
          pitch: 0,
          bearing: 0,
          duration: 2000,
          essential: true,
        });
        map.once("moveend", () => navigate(route));
      } else {
        navigate(route);
      }
    } else {
      handleSubmit(question);
    }
  };

  const chipsToDisplay = [
    ...(chips || []).map((c) => {
      let questionText = "";
      if (typeof c === "string") {
        questionText = c;
      } else if (c && typeof c === "object") {
        questionText = (c as any).Question || (c as any).question || "";
      }
      return { question: questionText, screen: "" };
    }),
    ...apiQuestions,
  ];

  const uniqueChips = chipsToDisplay
    .filter((v, i, a) => a.findIndex((t) => t.question === v.question) === i)
    .slice(0, 6);


  return (
    <div
      className={
        notCity
          ? ""
          : "bottom-middle-panel"
      }
      style={notCity ? { width: "100%" } : { width: "400px" }}
    >

      <div className="chips-container" style={{ width: notCity ? "100%" : "800px" }}>
        {uniqueChips.map((chip, index) => (
          <div
            key={index}
            className="action-chip"
            onClick={() => handleChipClick(chip.question, chip.screen)}
            style={notCity ? { width: "100%" } : { width: "" }}
          >
            {chip.question}
          </div>
        ))}
      </div>

      <div style={INPUT_BAR_STYLE} className="fancy">
        <div style={PEARL_ICON_STYLE} />
        <Mic
          size={18}
          color={scribe.isConnected ? "#ef4444" : "#94a3b8"}
          style={{
            ...ICON_STYLE,
            transform: scribe.isConnected ? "scale(1.1)" : "scale(1)",
          }}
          onClick={handleMicClick}
        />
        <input
          type="text"
          placeholder={scribe.isConnected ? "Listening..." : placeholder}
          style={INPUT_FIELD_STYLE}
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
        />
        <Send
          size={18}
          color="#94a3b8"
          style={ICON_STYLE}
          onClick={() => handleSubmit()}
        />
      </div>
    </div>
  );
};
