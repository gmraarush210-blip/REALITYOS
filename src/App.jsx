import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Bell,
  BookOpen,
  Camera,
  ChevronRight,
  CircleHelp,
  Compass,
  Cpu,
  FileImage,
  FolderOpen,
  Home,
  Layers3,
  Lightbulb,
  Menu,
  Plus,
  Search,
  Settings,
  Sparkles,
  Upload,
  X,
  Zap,
} from "lucide-react";
import "./App.css";

const navigation = [
  { label: "Overview", icon: Home },
  { label: "World Scanner", icon: Camera },
  { label: "Object Passport", icon: FileImage },
  { label: "Connection Lab", icon: Layers3 },
  { label: "Learning Layer", icon: BookOpen },
  { label: "Memory Space", icon: FolderOpen },
];

const discoveries = [
  {
    name: "ESP32 Development Board",
    category: "Electronics",
    detail: "Microcontroller · 38 pins",
    icon: Cpu,
    color: "violet",
    time: "Today",
  },
  {
    name: "Wireless Headphones",
    category: "Technology",
    detail: "Audio · Bluetooth",
    icon: Activity,
    color: "cyan",
    time: "Yesterday",
  },
  {
    name: "Monstera Plant",
    category: "Nature",
    detail: "Plant · Tropical",
    icon: Lightbulb,
    color: "green",
    time: "2 days ago",
  },
];

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [preview, setPreview] = useState("");
  const [fileName, setFileName] = useState("");
  const fileInput = useRef(null);

  function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (preview) URL.revokeObjectURL(preview);
    setPreview(URL.createObjectURL(file));
    setFileName(file.name);
  }

  function openScanner() {
    setActivePage("World Scanner");
    setMobileMenu(false);
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Sparkles size={22} /></div>
          <div>
            <div className="brand-name">REALITY<span>OS</span></div>
            <div className="brand-caption">YOUR WORLD. DECODED.</div>
          </div>
          <button className="mobile-close" onClick={() => setMobileMenu(false)}>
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
                {item.label === "World Scanner" && <span className="nav-new">NEW</span>}
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-tip">
            <div className="tip-icon"><Lightbulb size={17} /></div>
            <div>
              <strong>Curiosity starts here.</strong>
              <p>Scan something around you and discover what makes it work.</p>
            </div>
          </div>
          <button className="nav-item settings-item" onClick={() => setActivePage("Settings")}>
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

      {mobileMenu && <button className="mobile-backdrop" onClick={() => setMobileMenu(false)} />}

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu-button" onClick={() => setMobileMenu(true)}>
            <Menu size={21} />
          </button>
          <div className="breadcrumb">
            <span>Workspace</span><ChevronRight size={14} /><strong>{activePage}</strong>
          </div>
          <div className="topbar-actions">
            <div className="system-status"><span /> SYSTEM ONLINE</div>
            <button className="icon-button" aria-label="Search"><Search size={19} /></button>
            <button className="icon-button" aria-label="Notifications"><Bell size={19} /></button>
            <div className="top-avatar">R</div>
          </div>
        </header>

        <div className="page-content">
          {activePage === "Overview" ? (
            <>
              <motion.section
                className="welcome-section"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div>
                  <div className="eyebrow"><span className="eyebrow-line" /> VISUAL INTELLIGENCE PLATFORM</div>
                  <h1>Your world,<br /><span>decoded.</span></h1>
                  <p className="welcome-description">
                    Every object has a story. Scan the world around you and
                    uncover the knowledge hidden in plain sight.
                  </p>
                  <button className="primary-button" onClick={openScanner}>
                    <Camera size={18} /> Start exploring <ArrowUpRight size={17} />
                  </button>
                </div>
                <div className="hero-visual" aria-label="Abstract visual intelligence illustration">
                  <div className="orbit orbit-one" />
                  <div className="orbit orbit-two" />
                  <div className="orbit orbit-three" />
                  <div className="hero-core">
                    <div className="core-inner"><Sparkles size={37} /></div>
                  </div>
                  <div className="floating-chip chip-top"><Zap size={14} /> VISION CORE</div>
                  <div className="floating-chip chip-bottom"><Compass size={14} /> EXPLORE ANYTHING</div>
                  <div className="hero-dot dot-one" />
                  <div className="hero-dot dot-two" />
                </div>
              </motion.section>

              <section className="stats-grid">
                <div className="stat-card">
                  <div className="stat-icon violet"><Camera size={19} /></div>
                  <div><span className="stat-label">DISCOVERIES</span><strong>03</strong><small>Your exploration history</small></div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon cyan"><Layers3 size={19} /></div>
                  <div><span className="stat-label">CONNECTIONS</span><strong>08</strong><small>Ideas linked together</small></div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon green"><BookOpen size={19} /></div>
                  <div><span className="stat-label">LEARNING</span><strong>02</strong><small>Lessons explored</small></div>
                </div>
              </section>

              <section className="content-grid">
                <div className="scanner-card">
                  <div className="section-heading">
                    <div>
                      <div className="eyebrow">VISION CORE / 01</div>
                      <h2>Scan your world</h2>
                      <p>Give an object a closer look.</p>
                    </div>
                    <div className="heading-icon"><Camera size={21} /></div>
                  </div>

                  <div
                    className={`upload-zone ${preview ? "has-preview" : ""}`}
                    onClick={() => fileInput.current?.click()}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) => {
                      event.preventDefault();
                      const file = event.dataTransfer.files?.[0];
                      if (file) handleFile({ target: { files: [file] } });
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter" || event.key === " ") fileInput.current?.click();
                    }}
                  >
                    {preview ? (
                      <>
                        <img className="image-preview" src={preview} alt="Selected object preview" />
                        <div className="preview-label">
                          <span>{fileName}</span>
                          <button onClick={(event) => {
                            event.stopPropagation();
                            URL.revokeObjectURL(preview);
                            setPreview("");
                            setFileName("");
                          }}><X size={15} /></button>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="upload-icon"><Upload size={23} /></div>
                        <strong>Drop an image here</strong>
                        <span>or click to browse your files</span>
                        <small>JPG, PNG or WEBP · Image preview only</small>
                      </>
                    )}
                  </div>
                  <input ref={fileInput} type="file" accept="image/*" hidden onChange={handleFile} />
                  <div className="scanner-footer">
                    <span><span className="status-dot" /> {preview ? "IMAGE READY FOR FUTURE ANALYSIS" : "AWAITING YOUR DISCOVERY"}</span>
                    <button className="text-button" onClick={() => fileInput.current?.click()}>
                      Choose image <ArrowUpRight size={15} />
                    </button>
                  </div>
                  {preview && <p className="preview-note">This is a local image preview. AI recognition is not connected yet.</p>}
                </div>

                <div className="passport-card">
                  <div className="section-heading">
                    <div>
                      <div className="eyebrow">OBJECT PASSPORT / 02</div>
                      <h2>Featured discovery</h2>
                      <p>A closer look at technology.</p>
                    </div>
                    <button className="subtle-icon" onClick={() => setActivePage("Object Passport")} aria-label="Open passport"><ArrowUpRight size={18} /></button>
                  </div>
                  <div className="passport-art">
                    <div className="circuit circuit-a" />
                    <div className="circuit circuit-b" />
                    <div className="board-illustration">
                      <div className="board-chip">ESP32</div>
                      <div className="board-pins" />
                      <div className="board-detail" />
                      <div className="board-light" />
                    </div>
                    <div className="art-tag">DEMO OBJECT</div>
                  </div>
                  <div className="passport-info">
                    <div><span className="category-label">ELECTRONICS / MICROCONTROLLER</span><h3>ESP32 Development Board</h3></div>
                    <button className="round-arrow" onClick={() => setActivePage("Object Passport")}><ArrowUpRight size={18} /></button>
                  </div>
                  <div className="passport-meta"><span><Cpu size={14} /> Processing unit</span><span><Activity size={14} /> Connected device</span></div>
                </div>
              </section>

              <section className="discoveries-section">
                <div className="section-heading discoveries-heading">
                  <div><div className="eyebrow">YOUR MEMORY SPACE / 03</div><h2>Recent discoveries</h2></div>
                  <button className="text-button" onClick={() => setActivePage("Memory Space")}>View all <ArrowUpRight size={15} /></button>
                </div>
                <div className="discoveries-grid">
                  {discoveries.map((item, index) => {
                    const Icon = item.icon;
                    return (
                      <motion.button
                        className="discovery-card"
                        key={item.name}
                        onClick={() => setActivePage("Object Passport")}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.08 }}
                      >
                        <div className={`discovery-icon ${item.color}`}><Icon size={21} /></div>
                        <div className="discovery-details">
                          <strong>{item.name}</strong>
                          <span>{item.category} · {item.detail}</span>
                        </div>
                        <span className="discovery-time">{item.time}</span>
                        <ChevronRight size={16} className="discovery-arrow" />
                      </motion.button>
                    );
                  })}
                </div>
              </section>
            </>
          ) : (
            <motion.section className="coming-soon" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <div className="coming-icon"><Sparkles size={30} /></div>
              <div className="eyebrow">REALITYOS MODULE</div>
              <h1>{activePage}</h1>
              <p>This module is part of the REALITYOS roadmap. We're building it step by step.</p>
              <button className="primary-button" onClick={() => setActivePage("Overview")}>
                <Home size={17} /> Back to overview
              </button>
            </motion.section>
          )}
          <footer className="page-footer">
            <span>REALITYOS © 2026</span>
            <span>BUILT FOR THE CURIOUS <Sparkles size={12} /></span>
            <span>VISION SYSTEM <i /></span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default App;