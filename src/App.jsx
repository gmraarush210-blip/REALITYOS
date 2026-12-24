import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity, ArrowUpRight, Bell, BookOpen, Camera, CheckCircle2, ChevronRight,
  CircleHelp, Cpu, FileImage, FolderOpen, Home, Layers3, Lightbulb, Menu,
  MessageCircle, ScanLine, Search, Settings, Sparkles, Upload, X, Zap,
} from "lucide-react";
import "./App.css";

const navigation = [
  { label: "Overview", icon: Home },
  { label: "World Scanner", icon: Camera },
  { label: "Object Passport", icon: FileImage },
  { label: "Ask the Object", icon: MessageCircle },
  { label: "Connection Lab", icon: Layers3 },
  { label: "Learning Layer", icon: BookOpen },
  { label: "Memory Space", icon: FolderOpen },
];

const samplePassports = {
  "ESP32 Development Board": {
    name: "ESP32 Development Board",
    category: "Electronics / Microcontroller",
    summary: "A compact development board built around the ESP32 family of microcontrollers. This is an illustrative sample passport, not an analysis of your uploaded image.",
    components: [
      "ESP32 microcontroller module",
      "USB interface (board-dependent)",
      "GPIO pin headers",
      "Power regulation circuitry",
    ],
    uses: [
      "IoT prototypes",
      "Wireless sensor projects",
      "Learning embedded programming",
    ],
    principle: "A microcontroller runs programmed instructions and can read inputs, process data, and control connected components. Exact board features vary by model.",
  },
  "Wireless Headphones": {
    name: "Wireless Headphones",
    category: "Technology / Audio",
    summary: "Wireless headphones deliver audio from a compatible device without a physical audio cable.",
    components: [
      "Speaker drivers",
      "Bluetooth module",
      "Rechargeable battery",
      "Control buttons or touch controls",
    ],
    uses: [
      "Listening to music",
      "Online meetings",
      "Watching videos",
    ],
    principle: "Bluetooth sends digital audio wirelessly from a paired device to the headphones, where the speaker drivers convert the signal into sound.",
  },
  "Monstera Plant": {
    name: "Monstera Plant",
    category: "Nature / Tropical Plant",
    summary: "Monstera is a tropical plant recognised by its large green leaves, which often develop distinctive splits and holes as they mature.",
    components: [
      "Leaves",
      "Stem",
      "Roots",
      "Aerial roots",
    ],
    uses: [
      "Indoor decoration",
      "Learning about tropical plants",
      "Studying plant growth",
    ],
    principle: "Like other green plants, Monstera uses light energy for photosynthesis, taking in water and carbon dioxide to produce sugars.",
  },
};

const seedDiscoveries = [
  {
    name: "ESP32 Development Board",
    category: "Electronics",
    detail: "Microcontroller · sample",
    time: "Sample",
    color: "violet",
  },
  {
    name: "Wireless Headphones",
    category: "Technology",
    detail: "Audio · Bluetooth · sample",
    time: "Sample",
    color: "cyan",
  },
  {
    name: "Monstera Plant",
    category: "Nature",
    detail: "Plant · Tropical · sample",
    time: "Sample",
    color: "green",
  },
];

function App() {
  // Start at the welcome screen on every fresh app launch.
  // Keep the local profile only to help prefill the demo sign-in flow.
  const [currentUser, setCurrentUser] = useState(null);
  const [authMode, setAuthMode] = useState("welcome");
  const [showSplash, setShowSplash] = useState(true);
  const [authName, setAuthName] = useState("");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authConfirm, setAuthConfirm] = useState("");
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    const splashTimer = window.setTimeout(() => setShowSplash(false), 1900);
    return () => window.clearTimeout(splashTimer);
  }, []);

  function completeAuth(name, email) {
    const profile = { name, email };
    localStorage.setItem("realityos-user", JSON.stringify(profile));
    setCurrentUser(profile);
    setAuthError("");
  }

  function handleAuthSubmit(event) {
    event.preventDefault();
    setAuthError("");
    if (!authEmail.trim() || !authPassword) {
      setAuthError("Enter your email and password to continue.");
      return;
    }
    if (authMode === "signup") {
      if (!authName.trim()) { setAuthError("Enter your name."); return; }
      if (authPassword.length < 8) { setAuthError("Use at least 8 characters for the password."); return; }
      if (authPassword !== authConfirm) { setAuthError("Your passwords do not match."); return; }
      completeAuth(authName.trim(), authEmail.trim().toLowerCase());
    } else {
      const savedProfile = (() => {
        try { return JSON.parse(localStorage.getItem("realityos-user") || "null"); }
        catch { return null; }
      })();
      const name = savedProfile?.email === authEmail.trim().toLowerCase()
        ? savedProfile.name : authEmail.trim().split("@")[0];
      completeAuth(name || "Explorer", authEmail.trim().toLowerCase());
    }
  }

  function logout() {
    localStorage.removeItem("realityos-user");
    setCurrentUser(null);
    setAuthMode("welcome");
    setAuthPassword("");
    setAuthConfirm("");
    stopCamera();
  }
  const [activePage, setActivePage] = useState("Overview");
  const [selectedPassport, setSelectedPassport] = useState(
    "ESP32 Development Board"
  );

  const [mobileMenu, setMobileMenu] = useState(false);
  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("");
  const [scanStatus, setScanStatus] = useState("idle");
  const [backendStatus, setBackendStatus] = useState("Not tested");

  const [analysisStatus, setAnalysisStatus] = useState("idle");
  const [analysisResult, setAnalysisResult] = useState("");
  const [analysisError, setAnalysisError] = useState("");

  const [cameraError, setCameraError] = useState("");
  const [cameraActive, setCameraActive] = useState(false);

  const [saved, setSaved] = useState(() => {
    try {
      return JSON.parse(
        localStorage.getItem("realityos-saved") || "[]"
      );
    } catch {
      return [];
    }
  });

  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [askStatus, setAskStatus] = useState("idle");
  const [askError, setAskError] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [compactMode, setCompactMode] = useState(() => localStorage.getItem("realityos-compact") === "true");
  const [quizChoice, setQuizChoice] = useState("");
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizError, setQuizError] = useState("");
  const [quizIndex, setQuizIndex] = useState(0);
  const [accountOpen, setAccountOpen] = useState(false);
  const [connectionCategory, setConnectionCategory] = useState("smart-home");

  const fileInput = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        "realityos-saved",
        JSON.stringify(saved)
      );
    } catch {
      // Browser storage may be unavailable.
    }
  }, [saved]);

  useEffect(() => {
    if (activePage !== "Learning Layer") return;
    let cancelled = false;
    setQuizLoading(true);
    setQuizError("");
    fetch("/api/quiz", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ context: analysisResult || "", objectName: fileName || "", searchedTopics: searchHistory }) })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Could not load learning questions.");
        if (!Array.isArray(data.questions) || !data.questions.length) throw new Error("No questions were returned.");
        if (!cancelled) { setQuizQuestions(data.questions); setQuizIndex(0); setQuizChoice(""); setQuizSubmitted(false); }
      })
      .catch((error) => { if (!cancelled) setQuizError(error.message || "Learning questions are unavailable."); })
      .finally(() => { if (!cancelled) setQuizLoading(false); });
    return () => { cancelled = true; };
  }, [activePage, analysisResult, fileName, searchHistory]);

  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }

      streamRef.current?.getTracks().forEach((track) => {
        track.stop();
      });
    };
  }, [preview]);

  function stopCamera() {
    streamRef.current?.getTracks().forEach((track) => {
      track.stop();
    });

    streamRef.current = null;
    setCameraActive(false);
  }

  function handleFile(file) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setCameraError(
        "Please choose an image file (JPG, PNG or WEBP)."
      );
      return;
    }

    if (file.size > 12 * 1024 * 1024) {
      setCameraError(
        "Please choose an image smaller than 12 MB."
      );
      return;
    }

    setPreview((oldPreview) => {
      if (oldPreview) {
        URL.revokeObjectURL(oldPreview);
      }

      return URL.createObjectURL(file);
    });

    setFileName(file.name);
    setScanStatus("ready");
    setAnalysisStatus("idle");
    setAnalysisResult("");
    setAnalysisError("");
    setCameraError("");

    stopCamera();
  }

  async function startCamera() {
    setCameraError("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Camera access is not available in this browser. Use image upload instead."
      );
      return;
    }

    try {
      stopCamera();

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });

      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) {
        throw new Error("Camera preview element is unavailable.");
      }

      video.srcObject = stream;
      await new Promise((resolve) => {
        if (video.readyState >= 2) {
          resolve();
        } else {
          video.onloadedmetadata = resolve;
        }
      });
      await video.play();
      setCameraActive(true);
    } catch {
      setCameraError(
        "Camera permission was denied or no camera was found. You can still upload an image."
      );
    }
  }

  function captureCamera() {
    const video = videoRef.current;

    if (!video || !video.videoWidth) {
      setCameraError(
        "Wait for the camera preview to become ready, then capture."
      );
      return;
    }

    const canvas = document.createElement("canvas");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");
    context.drawImage(video, 0, 0);

    canvas.toBlob(
      (blob) => {
        if (blob) {
          handleFile(
            new File(
              [blob],
              `realityos-capture-${Date.now()}.jpg`,
              { type: "image/jpeg" }
            )
          );
        }
      },
      "image/jpeg",
      0.9
    );
  }

  function saveSamplePassport() {
    const passport = samplePassports[selectedPassport];

    const entry = {
      id: Date.now(),
      name: passport.name,
      category: passport.category,
      detail: "Illustrative sample passport",
      savedAt: new Date().toLocaleString(),
    };

    setSaved((current) => [
      entry,
      ...current.filter(
        (item) => item.name !== entry.name
      ),
    ]);
  }

  function saveAnalyzedPassport() {
    if (
      analysisStatus !== "success" ||
      !analysisResult
    ) {
      return;
    }

    const entry = {
      id: Date.now(),
      name: "AI-analyzed object",
      category: "AI image analysis",
      detail: fileName || "Generated from uploaded image",
      analysis: analysisResult,
      savedAt: new Date().toLocaleString(),
    };

    setSaved((current) => [
      entry,
      ...current,
    ]);
  }

  async function submitQuestion(event) {
    event.preventDefault();
    if (!question.trim()) return;
    setSearchHistory((items) => [...items.slice(-9), question.trim()]);
    setAskStatus("loading");
    setAskError("");
    setAnswer("");
    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: question.trim(), context: analysisResult || "" }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "The AI could not answer.");
      setAnswer(data.answer || "No answer was returned. Please try again.");
      setQuestion("");
    } catch (error) {
      setAskError(error.message || "Could not reach the AI service.");
    } finally {
      setAskStatus("idle");
    }
  }

  async function checkBackend() {
    setBackendStatus("Checking...");

    try {
      const response = await fetch(
        "/api/health"
      );

      if (!response.ok) {
        throw new Error("Backend request failed");
      }

      const data = await response.json();

      setBackendStatus(data.message);
    } catch {
      setBackendStatus(
        "Backend connection failed"
      );
    }
  }

  async function analyzeImage() {
    if (!preview) {
      setAnalysisError(
        "Upload or capture an image first."
      );
      return;
    }

    setAnalysisStatus("loading");
    setAnalysisError("");
    setAnalysisResult("");

    try {
      const imageBlob = await fetch(preview).then(
        (response) => response.blob()
      );

      const bitmap = await createImageBitmap(imageBlob);

      const maxDimension = 1600;

      const scale = Math.min(
        1,
        maxDimension /
          Math.max(bitmap.width, bitmap.height)
      );

      const canvas = document.createElement("canvas");

      canvas.width = Math.max(
        1,
        Math.round(bitmap.width * scale)
      );

      canvas.height = Math.max(
        1,
        Math.round(bitmap.height * scale)
      );

      const context = canvas.getContext("2d");

      context.drawImage(
        bitmap,
        0,
        0,
        canvas.width,
        canvas.height
      );

      bitmap.close();

      const image = canvas.toDataURL(
        "image/jpeg",
        0.82
      );

      const response = await fetch(
        "/api/analyze",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ image }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "Image analysis failed."
        );
      }

      setAnalysisResult(
        data.result || "The AI did not return a result."
      );

      setAnalysisStatus("success");
    } catch (error) {
      setAnalysisError(
        error.message ||
          "Could not analyze the image. Check that the backend is running."
      );

      setAnalysisStatus("error");
    }
  }
    function renderScanner() {
    return (
      <motion.section
        className="module-page"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="eyebrow">VISION CORE / 01</div>
        <h1>World Scanner</h1>
        <p className="module-intro">
          Upload a photo or use your camera to identify an object.
        </p>

        <div className="module-grid scanner-module-grid">
          <div className="module-panel">
            <div className="section-heading">
              <div>
                <h2>Image input</h2>
                <p>JPG, PNG or WEBP · Maximum 12 MB</p>
              </div>
              <ScanLine size={22} />
            </div>

            <div
              className={`upload-zone module-upload ${preview ? "has-preview" : ""}`}
              onClick={() => fileInput.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFile(e.dataTransfer.files?.[0]);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  fileInput.current?.click();
                }
              }}
            >
              {preview ? (
                <>
                  <img className="image-preview" src={preview} alt="Selected object" />
                  <div className="preview-label">
                    <span>{fileName}</span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreview("");
                        setFileName("");
                        setScanStatus("idle");
                        setAnalysisStatus("idle");
                        setAnalysisResult("");
                        setAnalysisError("");
                      }}
                    >
                      <X size={15} />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <div className="upload-icon"><Upload size={24} /></div>
                  <strong>Drop an image here</strong>
                  <span>or click to browse your files</span>
                </>
              )}
            </div>

            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => handleFile(e.target.files?.[0])}
            />

            <div className="action-row">
              <button
                className="primary-button"
                onClick={() => fileInput.current?.click()}
              >
                <Upload size={17} /> Upload image
              </button>

              <button className="secondary-button" onClick={startCamera}>
                <Camera size={17} /> Open camera
              </button>
            </div>

            {cameraError && <p className="inline-error">{cameraError}</p>}

            <div className="camera-frame">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{
                  display: cameraActive ? "block" : "none",
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  transform: "scaleX(-1)",
                }}
                aria-label="Live camera preview"
              />
              {!cameraActive && (
                <div className="camera-placeholder">
                  <Camera size={20} /> Camera preview appears here when enabled.
                </div>
              )}
            </div>

            <button className="secondary-button" onClick={captureCamera}>
              Capture photo
            </button>

            <button
              className="primary-button"
              onClick={analyzeImage}
              disabled={!preview || analysisStatus === "loading"}
              style={{ marginTop: "12px" }}
            >
              <Sparkles size={17} />
              {analysisStatus === "loading"
                ? "Analyzing image..."
                : "Analyze image with AI"}
            </button>

            {analysisError && (
              <p className="inline-error">{analysisError}</p>
            )}

            {analysisResult && (
              <div className="answer-card" style={{ marginTop: "14px" }}>
                <strong>AI object analysis</strong>
                <p style={{ whiteSpace: "pre-wrap" }}>{analysisResult}</p>
                <button
                  className="secondary-button"
                  onClick={() => setActivePage("Object Passport")}
                  style={{ marginTop: "12px" }}
                >
                  View Object Passport <ArrowUpRight size={16} />
                </button>
              </div>
            )}

            <div style={{ marginTop: "15px" }}>
              <button className="primary-button" onClick={checkBackend}>
                Test Backend Connection
              </button>
              <p>{backendStatus}</p>
            </div>

            {preview && (
              <div className="scan-ready">
                <CheckCircle2 size={17} />
                Image selected and ready for AI analysis.
              </div>
            )}
          </div>

          <div className="module-panel">
            <div className="eyebrow">ANALYSIS STATUS</div>
            <h2>
              {analysisStatus === "success"
                ? "Analysis complete"
                : scanStatus === "ready"
                  ? "Image prepared"
                  : "Waiting for an image"}
            </h2>

            <p>
              {analysisStatus === "success"
                ? "Your image has been analyzed. Open Object Passport to view the result."
                : "Upload or capture an image to begin."}
            </p>

            <div className="notice-card">
              <Sparkles size={18} />
              <div>
                <strong>Cloudflare AI vision</strong>
                <p>
                  Your image is sent to the Express backend for AI-powered
                  object recognition.
                </p>
              </div>
            </div>

            <div className="scan-steps">
              <span><CheckCircle2 size={15} /> Image input</span>
              <span>
                {analysisStatus === "success"
                  ? <CheckCircle2 size={15} />
                  : <CircleHelp size={15} />}
                Object recognition — {analysisStatus}
              </span>
              <span>
                {analysisStatus === "success"
                  ? <CheckCircle2 size={15} />
                  : <CircleHelp size={15} />}
                Object Passport
              </span>
            </div>
          </div>
        </div>
      </motion.section>
    );
  }

  function renderPassport() {
    const samplePassport = samplePassports[selectedPassport];
    const hasLiveAnalysis = analysisStatus === "success" && analysisResult;

    return (
      <motion.section
        className="module-page"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="eyebrow">OBJECT INTELLIGENCE / 02</div>
        <h1>Object Passport</h1>
        <p className="module-intro">
          Your object profile, generated from image recognition.
        </p>

        {hasLiveAnalysis ? (
          <div className="module-panel passport-detail">
            <div className="passport-detail-top">
              <div className="stat-icon violet">
                <Cpu size={25} />
              </div>
              <div>
                <span className="category-label">AI IMAGE ANALYSIS</span>
                <h2>{fileName || "Analyzed object"}</h2>
                <span className="sample-label">
                  GENERATED FROM YOUR UPLOADED IMAGE
                </span>
              </div>
            </div>

            {preview && (
              <img
                src={preview}
                alt="Analyzed object"
                style={{
                  width: "100%",
                  maxWidth: "420px",
                  maxHeight: "300px",
                  objectFit: "contain",
                  borderRadius: "14px",
                  margin: "18px 0",
                }}
              />
            )}

            <h3>AI-generated analysis</h3>
            <p style={{ whiteSpace: "pre-wrap", lineHeight: 1.8 }}>
              {analysisResult}
            </p>

            <button
              className="primary-button"
              onClick={saveAnalyzedPassport}
              style={{ marginTop: "18px" }}
            >
              <FolderOpen size={17} /> Save AI passport
            </button>
          </div>
        ) : (
          <div className="module-panel passport-detail">
            <div className="passport-detail-top">
              <div className="stat-icon violet">
                <Cpu size={25} />
              </div>
              <div>
                <span className="category-label">{samplePassport.category}</span>
                <h2>{samplePassport.name}</h2>
                <span className="sample-label">
                  ILLUSTRATIVE SAMPLE · NOT GENERATED FROM YOUR IMAGE
                </span>
              </div>
            </div>

            <p>{samplePassport.summary}</p>

            <div className="passport-columns">
              <div>
                <h3>Possible components</h3>
                <ul>
                  {samplePassport.components.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>

              <div>
                <h3>Common applications</h3>
                <ul>
                  {samplePassport.uses.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            </div>

            <h3>How it works</h3>
            <p>{samplePassport.principle}</p>

            <button className="primary-button" onClick={saveSamplePassport}>
              <FolderOpen size={17} /> Save sample passport
            </button>

            <p style={{ marginTop: "15px" }}>
              To create a real passport, first analyze an image in World Scanner.
            </p>
            <button
              className="secondary-button"
              onClick={() => setActivePage("World Scanner")}
            >
              Open World Scanner
            </button>
          </div>
        )}
      </motion.section>
    );
  }

  function renderAsk() {
    return (
      <motion.section
        className="module-page"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="eyebrow">CONTEXTUAL EXPLORATION / 03</div>
        <h1>Ask the Object</h1>

        <p className="module-intro">
          Ask follow-up questions about your object.
        </p>

        <div className="module-panel ask-panel">
          <div className="assistant-message">
            <div className="assistant-avatar"><Sparkles size={18} /></div>
            <div>
              <strong>REALITYOS Guide</strong>
              <p>
                {analysisResult
                  ? "Your latest image analysis is available in this workspace."
                  : "Ask REALITYOS Guide anything. Scan an object whenever you want more specific answers."}
              </p>
            </div>
          </div>

          <form className="ask-form" onSubmit={submitQuestion}>
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about components, function or applications…"
            />
            <button className="primary-button" type="submit" disabled={askStatus === "loading"}>
              <ArrowUpRight size={17} /> {askStatus === "loading" ? "Thinking..." : "Ask AI"}
            </button>
          </form>

          {askError && <p className="inline-error" role="alert">{askError}</p>}
          {answer && (
            <div className="answer-card">
              <strong>REALITYOS AI response</strong>
              <p style={{ whiteSpace: "pre-wrap" }}>{answer}</p>
            </div>
          )}
          <p className="module-intro">{analysisResult ? "Answers use your latest scan as context when relevant." : "General questions work without a scan. Scan an object for more contextual answers."}</p>
        </div>
      </motion.section>
    );
  }

  function renderConnections() {
    const scenarios = {
      "smart-home": {
        title: "Smart home ecosystem",
        summary: "Explore how a phone, smart speaker, lighting and sensors could coordinate in a home.",
        items: [
          { name: "Smartphone", role: "Control interface", method: "Wi-Fi / Bluetooth", note: "Often used to configure and control compatible devices." },
          { name: "Smart speaker", role: "Voice interface", method: "Wi-Fi", note: "May connect to compatible home platforms and services." },
          { name: "Smart light", role: "Lighting device", method: "Wi-Fi / Zigbee / Matter", note: "The supported protocol depends on the exact model and hub." },
          { name: "Motion sensor", role: "Environmental input", method: "Zigbee / Thread / Wi-Fi", note: "Can trigger an automation when paired with a compatible hub." },
        ],
      },
      "iot-project": {
        title: "IoT project ecosystem",
        summary: "A conceptual sensor-to-controller-to-action flow for a connected prototype.",
        items: [
          { name: "Sensor", role: "Collects a reading", method: "GPIO / I²C / UART", note: "Check voltage, pinout and interface before connecting." },
          { name: "ESP32 controller", role: "Processes data", method: "GPIO / Wi-Fi / Bluetooth LE", note: "Exact interfaces depend on the board and firmware." },
          { name: "Dashboard", role: "Displays readings", method: "Wi-Fi / HTTP / MQTT", note: "Requires compatible firmware and a configured service." },
          { name: "Actuator", role: "Performs an action", method: "Driver / relay / GPIO", note: "Use suitable driver circuitry and electrical protection." },
        ],
      },
      "personal-tech": {
        title: "Personal technology ecosystem",
        summary: "Explore common ways personal devices exchange data and work together.",
        items: [
          { name: "Smartphone", role: "Primary device", method: "Bluetooth / Wi-Fi / NFC", note: "Connection options vary by phone and operating system." },
          { name: "Smartwatch", role: "Wearable companion", method: "Bluetooth LE", note: "Usually needs its manufacturer's app and supported phone." },
          { name: "Wireless earbuds", role: "Audio accessory", method: "Bluetooth", note: "Pairing and multipoint support vary by model." },
          { name: "Laptop", role: "Productivity device", method: "Wi-Fi / Bluetooth / USB", note: "Can share files or peripherals when both devices support it." },
        ],
      },
    };
    const scenario = scenarios[connectionCategory];
    return (
      <motion.section className="module-page" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="eyebrow">ECOSYSTEM INTELLIGENCE / 04</div>
        <h1>Connection Lab</h1>
        <p className="module-intro">Discover possible device relationships, communication methods and compatibility checks. REALITYOS provides recommendations here; it does not pair with or control devices.</p>

        <div className="module-panel">
          <div className="section-heading">
            <div><h2>Explore an ecosystem</h2><p>Choose a system to reveal a conceptual connection map.</p></div>
            <Layers3 size={22}/>
          </div>
          <div className="connection-category-tabs">
            <button className={connectionCategory === "smart-home" ? "primary-button" : "secondary-button"} onClick={() => setConnectionCategory("smart-home")}>Smart home</button>
            <button className={connectionCategory === "iot-project" ? "primary-button" : "secondary-button"} onClick={() => setConnectionCategory("iot-project")}>IoT projects</button>
            <button className={connectionCategory === "personal-tech" ? "primary-button" : "secondary-button"} onClick={() => setConnectionCategory("personal-tech")}>Personal tech</button>
          </div>
          <div className="connection-summary">
            <span className="category-label">CONCEPTUAL CONNECTION MAP</span>
            <h2>{scenario.title}</h2>
            <p>{scenario.summary}</p>
          </div>
          <div className="connection-discovery-grid">
            {scenario.items.map((item, index) => (
              <div className="connection-discovery-card" key={item.name}>
                <span className="node-number">0{index + 1}</span>
                <strong>{item.name}</strong>
                <span className="connection-role">{item.role}</span>
                <div className="connection-method"><Activity size={14}/> {item.method}</div>
                <p>{item.note}</p>
                {index < scenario.items.length - 1 && <div className="connection-link-label"><ChevronRight size={15}/> Potential relationship</div>}
              </div>
            ))}
          </div>
          <div className="notice-card">
            <Lightbulb size={18}/>
            <div><strong>Compatibility and safety check</strong><p>Before connecting anything, verify the exact product model, supported protocol, app or hub requirements, firmware, power ratings and security settings. Similar-looking devices are not automatically compatible.</p></div>
          </div>
          <div className="connection-status-note"><span className="status-dot"/> Recommendation mode · No physical device connection has been made or verified.</div>
        </div>
      </motion.section>
    );
  }

  function renderLearning() {
    const current = quizQuestions[quizIndex];
    const isCorrect = current && quizChoice === current.answer;
    return (
      <motion.section className="module-page" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="eyebrow">LEARNING LAYER / 05</div>
        <h1>Learn by exploring</h1>
        <p className="module-intro">Personalised practice generated from your latest scan or searched object.</p>
        <div className="module-grid">
          <div className="module-panel lesson-card">
            <div className="stat-icon cyan"><BookOpen size={22} /></div>
            <span className="category-label">PERSONALISED LEARNING</span>
            <h2>{fileName || (analysisResult ? "Your latest scanned object" : "Explore any topic")}</h2>
            <p>{analysisResult ? "Your AI scan is used to create questions about the object's identity, parts, purpose and working principles." : "Ask AI about a topic or scan an object, then return here to get a tailored quiz."}</p>
            <h3>Learning path</h3>
            <p>Understand the basics, test your knowledge, and review explanations after each answer.</p>
            <button className="secondary-button" onClick={() => setActivePage("World Scanner")}>Scan an object <ArrowUpRight size={15}/></button>
          </div>
          <div className="module-panel">
            <div className="eyebrow">KNOWLEDGE CHECK</div>
            <h2>{quizLoading ? "Building your quiz…" : current?.question || "Your quiz is getting ready"}</h2>
            {quizLoading && <p className="module-intro">Creating multiple-choice questions from your latest exploration…</p>}
            {!quizLoading && quizError && <><p className="inline-error">{quizError}</p><button className="secondary-button" onClick={() => setActivePage("Overview")}>Return to overview</button></>}
            {!quizLoading && current && <>
              <p className="module-intro">Question {quizIndex + 1} of {quizQuestions.length}</p>
              {current.options.map((option) => <label className="quiz-option" key={option}><input type="radio" name="learning-quiz" value={option} checked={quizChoice === option} onChange={() => { setQuizChoice(option); setQuizSubmitted(false); }}/>{option}</label>)}
              <button className="primary-button" disabled={!quizChoice} onClick={() => setQuizSubmitted(true)}>Check answer</button>
              {quizSubmitted && <div className={isCorrect ? "quiz-correct" : "inline-error"}><strong>{isCorrect ? "Correct!" : "Not quite."}</strong><p>{current.explanation}</p></div>}
              {quizSubmitted && <button className="secondary-button" style={{marginTop:12}} onClick={() => { setQuizIndex((i) => (i + 1) % quizQuestions.length); setQuizChoice(""); setQuizSubmitted(false); }}>{quizIndex === quizQuestions.length - 1 ? "Restart quiz" : "Next question"} <ChevronRight size={15}/></button>}
            </>}
          </div>
        </div>
      </motion.section>
    );
  }
  function renderMemory() {
    return (
      <motion.section
        className="module-page"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="eyebrow">PERSONAL KNOWLEDGE LIBRARY / 06</div>
        <h1>Memory Space</h1>
        <p className="module-intro">
          Your saved passports are stored in this browser on this device.
        </p>

        <div className="module-panel">
          <div className="section-heading">
            <div>
              <h2>Your saved discoveries</h2>
              <p>{saved.length} saved item{saved.length === 1 ? "" : "s"}</p>
            </div>
            <FolderOpen size={22} />
          </div>

          {saved.length ? (
            <div className="saved-list">
              {saved.map((item) => (
                <div className="saved-item" key={item.id}>
                  <div className="stat-icon violet">
                    <FileImage size={19} />
                  </div>
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.category} · {item.detail}</span>
                    <small>{item.savedAt}</small>
                    {item.analysis && (
                      <p style={{ whiteSpace: "pre-wrap" }}>
                        {item.analysis}
                      </p>
                    )}
                  </div>
                  <button
                    className="subtle-icon"
                    aria-label={`Remove ${item.name}`}
                    onClick={() =>
                      setSaved((current) =>
                        current.filter((x) => x.id !== item.id)
                      )
                    }
                  >
                    <X size={17} />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <FolderOpen size={28} />
              <strong>Your library is empty</strong>
              <p>Analyze and save an object passport to see it here.</p>
              <button
                className="secondary-button"
                onClick={() => setActivePage("Object Passport")}
              >
                Open Object Passport
              </button>
            </div>
          )}
        </div>
      </motion.section>
    );
  }

  function renderOverview() {
    return (
      <>
        <motion.section
          className="welcome-section"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div>
            <div className="eyebrow">
              <span className="eyebrow-line" />
              VISUAL INTELLIGENCE PLATFORM
            </div>
            <h1>Your world,<br /><span>decoded.</span></h1>
            <p className="welcome-description">
              Every object has a story. Scan the world around you and
              uncover the knowledge hidden in plain sight.
            </p>
            <button
              className="primary-button"
              onClick={() => setActivePage("World Scanner")}
            >
              <Camera size={18} /> Start exploring
              <ArrowUpRight size={17} />
            </button>
          </div>

          <div className="hero-visual">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />
            <div className="hero-core">
              <div className="core-inner"><Sparkles size={37} /></div>
            </div>
            <div className="floating-chip chip-top">
              <Zap size={14} /> VISION CORE
            </div>
            <div className="floating-chip chip-bottom">
              <Activity size={14} /> EXPLORE ANYTHING
            </div>
            <div className="hero-dot dot-one" />
            <div className="hero-dot dot-two" />
          </div>
        </motion.section>

        <section className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon violet"><Camera size={19} /></div>
            <div>
              <span className="stat-label">SAVED SCANS</span>
              <strong>{String(saved.length).padStart(2, "0")}</strong>
              <small>Your local library</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon cyan"><Layers3 size={19} /></div>
            <div>
              <span className="stat-label">MODULES</span>
              <strong>06</strong>
              <small>Interactive workspaces</small>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon green"><BookOpen size={19} /></div>
            <div>
              <span className="stat-label">LEARNING</span>
              <strong>01</strong>
              <small>Sample lesson available</small>
            </div>
          </div>
        </section>

        <section className="content-grid">
          <div className="scanner-card">
            <div className="section-heading">
              <div>
                <div className="eyebrow">VISION CORE / 01</div>
                <h2>Scan your world</h2>
                <p>Upload or capture an object image.</p>
              </div>
              <div className="heading-icon"><Camera size={21} /></div>
            </div>

            <div
              className="upload-zone"
              onClick={() => setActivePage("World Scanner")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setActivePage("World Scanner");
                }
              }}
            >
              <div className="upload-icon"><Upload size={23} /></div>
              <strong>Open World Scanner</strong>
              <span>Upload an image or use your camera</span>
              <small>AI recognition powered by Cloudflare</small>
            </div>

            <div className="scanner-footer">
              <span>
                <span className="status-dot" /> SCANNER READY
              </span>
              <button
                className="text-button"
                onClick={() => setActivePage("World Scanner")}
              >
                Open scanner <ArrowUpRight size={15} />
              </button>
            </div>
          </div>

          <div className="passport-card">
            <div className="section-heading">
              <div>
                <div className="eyebrow">OBJECT PASSPORT / 02</div>
                <h2>Featured discovery</h2>
                <p>Explore your latest AI analysis or a sample passport.</p>
              </div>
              <button
                className="subtle-icon"
                onClick={() => setActivePage("Object Passport")}
              >
                <ArrowUpRight size={18} />
              </button>
            </div>

            <div className="passport-art">
              <div className="circuit circuit-a" />
              <div className="circuit circuit-b" />
              <div className="board-illustration">
                <div className="board-chip">REALITYOS</div>
                <div className="board-pins" />
                <div className="board-detail" />
                <div className="board-light" />
              </div>
              <div className="art-tag">
                {analysisResult ? "AI ANALYSIS" : "SAMPLE OBJECT"}
              </div>
            </div>

            <div className="passport-info">
              <div>
                <span className="category-label">
                  {analysisResult ? "AI IMAGE ANALYSIS" : "ELECTRONICS / MICROCONTROLLER"}
                </span>
                <h3>
                  {analysisResult ? fileName : "ESP32 Development Board"}
                </h3>
              </div>
              <button
                className="round-arrow"
                onClick={() => setActivePage("Object Passport")}
              >
                <ArrowUpRight size={18} />
              </button>
            </div>

            <div className="passport-meta">
              <span><Cpu size={14} /> Object recognition</span>
              <span><Activity size={14} /> AI powered</span>
            </div>
          </div>
        </section>

        <section className="discoveries-section">
          <div className="section-heading discoveries-heading">
            <div>
              <div className="eyebrow">STARTER EXAMPLES</div>
              <h2>Explore sample passports</h2>
            </div>
            <button
              className="text-button"
              onClick={() => setActivePage("Memory Space")}
            >
              Memory Space <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="discoveries-grid">
            {seedDiscoveries.map((item) => (
              <button
                className="discovery-card"
                key={item.name}
                onClick={() => {
                  setSelectedPassport(item.name);
                  setActivePage("Object Passport");
                }}
              >
                <div className={`discovery-icon ${item.color}`}>
                  <FileImage size={21} />
                </div>
                <div className="discovery-details">
                  <strong>{item.name}</strong>
                  <span>{item.category} · {item.detail}</span>
                </div>
                <span className="discovery-time">{item.time}</span>
                <ChevronRight size={16} className="discovery-arrow" />
              </button>
            ))}
          </div>
        </section>
      </>
    );
  }


  function renderSettings() {
    return (
      <motion.section className="module-page" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="eyebrow">WORKSPACE PREFERENCES / 07</div>
        <h1>Settings</h1>
        <p className="module-intro">Manage this browser's REALITYOS workspace preferences and saved data.</p>
        <div className="module-panel">
          <div className="section-heading"><div><h2>Workspace preferences</h2><p>These preferences are stored on this device.</p></div><Settings size={22}/></div>
          <label className="quiz-option"><input type="checkbox" checked={compactMode} onChange={(e) => { setCompactMode(e.target.checked); localStorage.setItem("realityos-compact", String(e.target.checked)); }} /> Use compact workspace preference</label>
          <div className="section-heading" style={{ marginTop: 24 }}><div><h2>Account</h2><p>{currentUser?.email || "Local explorer profile"}</p></div></div>
          <button className="secondary-button" onClick={logout}>Sign out</button>
          <div className="section-heading" style={{ marginTop: 28 }}><div><h2>Memory management</h2><p>{saved.length} saved discovery items in this browser.</p></div></div>
          <button className="secondary-button" disabled={!saved.length} onClick={() => { if (window.confirm("Delete all saved discoveries from this browser?")) setSaved([]); }}>Clear saved discoveries</button>
          <p className="module-intro" style={{ marginTop: 14 }}>Your saved discoveries and demo profile are browser-local, not synced to an online account.</p>
          <button className="primary-button" onClick={checkBackend}>Check backend connection</button>
          <p>{backendStatus}</p>
        </div>
      </motion.section>
    );
  }

  const pageRenderers = {
    "World Scanner": renderScanner,
    "Object Passport": renderPassport,
    "Ask the Object": renderAsk,
    "Connection Lab": renderConnections,
    "Learning Layer": renderLearning,
    "Memory Space": renderMemory,
    "Settings": renderSettings,
  };

  if (showSplash) {
    return (
      <main className="splash-screen" aria-label="REALITYOS is starting">
        <div className="splash-orbit splash-orbit-one" />
        <div className="splash-orbit splash-orbit-two" />
        <div className="splash-content">
          <div className="splash-logo"><Sparkles size={42} strokeWidth={1.8} /></div>
          <div className="splash-wordmark">REALITY<span>OS</span></div>
          <div className="splash-loading"><span /> INITIALIZING YOUR WORLD</div>
        </div>
        <div className="splash-corner">WORLD INTERFACE / 01</div>
      </main>
    );
  }

  if (!currentUser) {
    return (
      <div className="auth-shell">
        <header className="auth-nav">
          <button className="auth-brand" onClick={() => setAuthMode("welcome")} aria-label="REALITYOS home">
            <span className="auth-logo"><Sparkles size={22} /></span>
            <span>REALITY<span>OS</span></span>
          </button>
          <div className="auth-nav-links">
            <button onClick={() => setAuthMode("welcome")}>Home</button>
            <button onClick={() => setAuthMode("welcome")}>Explore</button>
            <button className="auth-nav-login" onClick={() => setAuthMode("login")}>Login</button>
            <button className="primary-button" onClick={() => setAuthMode("signup")}>Get started <ArrowUpRight size={15}/></button>
          </div>
        </header>
        {authMode === "welcome" ? (
          <main className="simple-welcome">
            <div className="simple-welcome-card">
              <div className="simple-welcome-logo"><Sparkles size={34}/></div>
              <div className="simple-welcome-name">REALITY<span>OS</span></div>
              <p className="simple-welcome-tagline">YOUR WORLD. DECODED.</p>
              <p className="simple-welcome-copy">Discover the world around you with AI.</p>
              <button className="primary-button simple-welcome-action" onClick={() => setAuthMode("login")}>Sign in <ArrowUpRight size={17}/></button>
              <button className="secondary-button simple-welcome-action" onClick={() => setAuthMode("signup")}>Create account</button>
            </div>
          </main>
        ) : (
          <main className="auth-form-wrap">
            <form className="auth-card" onSubmit={handleAuthSubmit}>
              <div className="auth-card-logo"><span className="auth-logo"><Sparkles size={22}/></span></div>
              <div className="eyebrow">{authMode === "signup" ? "START YOUR JOURNEY" : "WELCOME BACK"}</div>
              <h1>{authMode === "signup" ? "Create your account" : "Continue exploring"}</h1>
              <p>{authMode === "signup" ? "Set up your REALITYOS explorer profile." : "Sign in to open your personal workspace."}</p>
              {authMode === "signup" && <label className="auth-field">Full name<input value={authName} onChange={e=>setAuthName(e.target.value)} placeholder="Your name" autoComplete="name"/></label>}
              <label className="auth-field">Email address<input type="email" value={authEmail} onChange={e=>setAuthEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required/></label>
              <label className="auth-field">Password<input type="password" value={authPassword} onChange={e=>setAuthPassword(e.target.value)} placeholder="At least 8 characters" autoComplete={authMode === "signup" ? "new-password" : "current-password"} required/></label>
              {authMode === "signup" && <label className="auth-field">Confirm password<input type="password" value={authConfirm} onChange={e=>setAuthConfirm(e.target.value)} placeholder="Re-enter password" autoComplete="new-password" required/></label>}
              {authError && <p className="auth-error" role="alert">{authError}</p>}
              <button className="primary-button auth-submit" type="submit">{authMode === "signup" ? "Create account" : "Login"} <ArrowUpRight size={17}/></button>
              <div className="auth-switch">{authMode === "signup" ? "Already have an account?" : "New to REALITYOS?"} <button type="button" onClick={()=>{setAuthError("");setAuthMode(authMode === "signup" ? "login" : "signup");}}> {authMode === "signup" ? "Login" : "Create an account"}</button></div>
              <button type="button" className="auth-back" onClick={()=>setAuthMode("welcome")}>← Back to home</button>
            </form>
            <p className="auth-demo-note">Demo authentication only · Do not use a real or reused password.</p>
          </main>
        )}
        <footer className="auth-footer">REALITYOS · YOUR WORLD, DECODED.</footer>
      </div>
    );
  }

  return (
    <div className={`app-shell ${compactMode ? "compact-mode" : ""}`}>
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Sparkles size={22} /></div>
          <div>
            <div className="brand-name">REALITY<span>OS</span></div>
            <div className="brand-caption">YOUR WORLD. DECODED.</div>
          </div>
          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
          >
            <X size={20} />
          </button>
        </div>

        <div className="workspace-label">WORKSPACE</div>

        <nav className="navigation">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.label}
                className={`nav-item ${activePage === item.label ? "active" : ""}`}
                onClick={() => {
                  setActivePage(item.label);
                  setMobileMenu(false);
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
                {item.label === "World Scanner" && (
                  <span className="nav-new">NEW</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Lightbulb size={17} /></div>
            <div>
              <strong>Curiosity starts here.</strong>
              <p>
                Scan something around you and discover what makes it work.
              </p>
            </div>
          </div>

          <button
            className="nav-item settings-item"
            onClick={() => setActivePage("Settings")}
          >
            <Settings size={18} />
            <span>Settings</span>
          </button>

          <div className="profile">
            <div className="avatar">R</div>
            <div className="profile-text">
              <strong>Explorer</strong>
              <span>Personal workspace</span>
            </div>
            <ChevronRight size={17} />
          </div>
        </div>
      </aside>

      {mobileMenu && (
        <button
          className="mobile-backdrop"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <main className="main-area">
        <header className="topbar">
          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenu((open) => !open)}
            aria-label={mobileMenu ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenu}
          >
            <Menu size={23} />
          </button>
          <div className="topbar-title">
            <span>WORKSPACE</span>
            <strong>{activePage}</strong>
          </div>
          <div className="topbar-actions">
            <span className="system-status"><span/> SYSTEM ONLINE</span>
            <div className="notification-wrap">
              <button className="subtle-icon" aria-label="Notifications" aria-expanded={notificationsOpen} onClick={() => setNotificationsOpen((open) => !open)}>
                <Bell size={19} />
              </button>
              {notificationsOpen && <div className="notification-panel">
                <div className="notification-heading"><strong>Notifications</strong><span>REALITYOS updates</span></div>
                <div className="notification-item"><span className="notification-dot live-dot"/><div><strong>Workspace is ready</strong><p>Your REALITYOS scanner and learning tools are available.</p></div></div>
                <div className="notification-item"><span className={analysisResult ? "notification-dot live-dot" : "notification-dot"}/><div><strong>{analysisResult ? "Latest scan completed" : "No scan yet"}</strong><p>{analysisResult ? "Your object analysis is ready to explore in Object Passport." : "Scan or upload an object to create your first passport."}</p></div></div>
                <div className="notification-item"><span className={saved.length ? "notification-dot live-dot" : "notification-dot"}/><div><strong>{saved.length} saved discoveries</strong><p>Your saved items are stored in this browser.</p></div></div>
                <button className="text-button" onClick={() => { setActivePage(analysisResult ? "Object Passport" : "World Scanner"); setNotificationsOpen(false); }}>{analysisResult ? "View latest passport" : "Start scanning"} <ArrowUpRight size={14}/></button>
              </div>}
            </div>
            <div className="account-wrap">
              <button className="top-avatar" title="Account" aria-label="Account" aria-expanded={accountOpen} onClick={() => { setAccountOpen((open) => !open); setNotificationsOpen(false); }}>{(currentUser.name || "E").slice(0,1).toUpperCase()}</button>
              {accountOpen && <div className="account-panel">
                <div className="account-panel-avatar">{(currentUser.name || "E").slice(0,1).toUpperCase()}</div>
                <strong>{currentUser.name || "Explorer"}</strong><span>{currentUser.email}</span>
                <div className="account-divider"/>
                <button onClick={() => { setActivePage("Settings"); setAccountOpen(false); }}><Settings size={15}/> Manage your REALITYOS account</button>
                <button onClick={() => { setActivePage("Memory Space"); setAccountOpen(false); }}><FolderOpen size={15}/> Your saved discoveries</button>
                <button className="account-signout" onClick={() => { setAccountOpen(false); logout(); }}>Sign out</button>
                <small>Demo profile · stored on this device</small>
              </div>}
            </div>
          </div>
        </header>

        <div className="page-content">
          {activePage === "Overview"
            ? renderOverview()
            : pageRenderers[activePage]
              ? pageRenderers[activePage]()
              : renderOverview()}
        </div>
      </main>
    </div>
  );
}

export default App;