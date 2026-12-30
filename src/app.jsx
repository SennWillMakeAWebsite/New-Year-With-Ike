
import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AnimatePresence,
  motion,
} from "framer-motion";
import {
  Heart,
  Sparkles,
  ArrowDown,
  ArrowRight,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Camera,
  Mail,
  Lock,
  LogOut,
  Plus,
  Trash2,
  Save,
  X,
  Star,
  CalendarDays,
  Upload,
  Download,
  Image as ImageIcon,
  Clock,
  Moon,
} from "lucide-react";
import { initialData } from "./data.js";

const STORAGE_KEY = "eternally-ike-data-v2";
const ADMIN_PASSWORD = "ike2027";

const fallbackData = {
  intro: {
    title: "Eternally, Ike.",
    subtitle: "A little universe made for you.",
    message:
      "Some people become a beautiful part of our story. This little space is dedicated to every moment, every memory, and every wish.",
  },
  timeline: [],
  memories: [],
  letters: [],
  wishes: [],
  stars: [],
};

function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      return {
        ...fallbackData,
        ...initialData,
        ...parsed,
      };
    }
  } catch (error) {
    console.error("Failed to load saved data:", error);
  }

  return {
    ...fallbackData,
    ...initialData,
  };
}

function safeArray(value) {
  return Array.isArray(value) ? value : [];
}

function getText(value, fallback = "") {
  if (typeof value === "string") return value;
  if (typeof value === "number") return String(value);
  return fallback;
}

function getTitle(item, fallback = "A memory") {
  return getText(
    item?.title || item?.name || item?.heading,
    fallback
  );
}

function getDescription(item) {
  return getText(
    item?.description ||
      item?.message ||
      item?.content ||
      item?.text,
    ""
  );
}

function getImage(item) {
  return getText(
    item?.image ||
      item?.imageUrl ||
      item?.photo ||
      item?.url,
    ""
  );
}

function makeId() {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function App() {
  const [data, setData] = useState(loadData);
  const [activePage, setActivePage] = useState("home");
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [selectedLetter, setSelectedLetter] = useState(null);
  const [toast, setToast] = useState("");
  const [adminOpen, setAdminOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [adminTab, setAdminTab] = useState("timeline");
  const [editingItem, setEditingItem] = useState(null);
  const [newWish, setNewWish] = useState("");
  const [now, setNow] = useState(Date.now());

  const timeline = safeArray(data.timeline);
  const memories = safeArray(data.memories);
  const letters = safeArray(data.letters);
  const wishes = safeArray(data.wishes);
  const stars = safeArray(data.stars);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (error) {
      console.error("Autosave failed:", error);
      notify("Penyimpanan gagal. Periksa ruang browser.");
    }
  }, [data]);

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  function notify(message) {
    setToast(message);
  }

  function updateData(key, value) {
    setData((previous) => ({
      ...previous,
      [key]: value,
    }));
  }

  function navigate(page) {
    setActivePage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function login() {
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      setPassword("");
      notify("Admin berhasil masuk");
    } else {
      notify("Password tidak sesuai");
    }
  }

  function logout() {
    setAuthenticated(false);
    setAdminOpen(false);
    setEditingItem(null);
    notify("Admin keluar");
  }

  function addItem(key) {
    const defaults = {
      timeline: {
        id: makeId(),
        title: "New chapter",
        date: "2026",
        description: "Write a little story here.",
      },
      memories: {
        id: makeId(),
        title: "A little memory",
        date: "2026",
        description: "A moment worth remembering.",
        image: "",
      },
      letters: {
        id: makeId(),
        title: "A letter for you",
        date: "2026",
        message: "Write your letter here.",
      },
      wishes: {
        id: makeId(),
        title: "A little wish",
        description: "A wish for the future.",
      },
    };

    updateData(key, [...safeArray(data[key]), defaults[key]]);
    notify("Item baru ditambahkan");
  }

  function saveItem(key, item) {
    const items = safeArray(data[key]);
    const exists = items.some((entry) => entry.id === item.id);

    updateData(
      key,
      exists
        ? items.map((entry) =>
            entry.id === item.id ? item : entry
          )
        : [...items, item]
    );

    setEditingItem(null);
    notify("Perubahan tersimpan");
  }

  function deleteItem(key, id) {
    updateData(
      key,
      safeArray(data[key]).filter((item) => item.id !== id)
    );
    setEditingItem(null);
    notify("Item dihapus");
  }

  function exportBackup() {
    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "eternally-ike-backup.json";
    link.click();
    URL.revokeObjectURL(url);
    notify("Backup berhasil dibuat");
  }

  function importBackup(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);

        if (!parsed || typeof parsed !== "object") {
          throw new Error("Invalid backup");
        }

        setData({
          ...fallbackData,
          ...parsed,
        });

        notify("Backup berhasil dipulihkan");
      } catch {
        notify("File backup tidak valid");
      }
    };

    reader.readAsText(file);
    event.target.value = "";
  }

  function addWish() {
    const message = newWish.trim();
    if (!message) return;

    updateData("wishes", [
      ...wishes,
      {
        id: makeId(),
        title: "A wish for us",
        description: message,
      },
    ]);

    setNewWish("");
    notify("Wish berhasil ditambahkan");
  }

  const countdown = useMemo(() => {
    const target = new Date("2027-01-01T00:00:00+07:00").getTime();
    const distance = Math.max(0, target - now);

    return {
      days: Math.floor(distance / 86400000),
      hours: Math.floor((distance % 86400000) / 3600000),
      minutes: Math.floor((distance % 3600000) / 60000),
      seconds: Math.floor((distance % 60000) / 1000),
    };
  }, [now]);

  const intro = data.intro || fallbackData.intro;

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,500;0,600;1,400;1,500&display=swap');

    :root {
      --pink: #e99ab5;
      --deep: #8e526c;
      --soft: #fff4f7;
      --paper: #fffdfd;
      --text: #543c48;
      --muted: #a58c97;
      --line: #f1dce5;
    }

    * { box-sizing: border-box; }

    html { scroll-behavior: smooth; }

    body {
      margin: 0;
      background: var(--paper);
      color: var(--text);
      font-family: 'DM Sans', sans-serif;
    }

    button, input, textarea { font: inherit; }

    button { cursor: pointer; }

    .app {
      min-height: 100vh;
      overflow: hidden;
      background:
        radial-gradient(circle at 10% 5%, #fff0f5 0, transparent 28%),
        radial-gradient(circle at 90% 35%, #fff3f7 0, transparent 30%),
        var(--paper);
    }

    .nav {
      width: 100%;
      padding: 20px 6%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
      position: absolute;
      top: 0;
      z-index: 20;
    }

    .brand {
      font-family: 'Playfair Display', serif;
      font-size: 21px;
      font-weight: 600;
      color: var(--deep);
      letter-spacing: -.5px;
      background: none;
      border: 0;
    }

    .nav-links {
      display: flex;
      align-items: center;
      gap: 22px;
    }

    .nav-links button {
      border: 0;
      background: none;
      color: var(--muted);
      font-size: 12px;
      font-weight: 600;
      transition: .2s;
    }

    .nav-links button:hover,
    .nav-links button.active { color: var(--deep); }

    .admin-trigger {
      border: 1px solid var(--line) !important;
      border-radius: 30px;
      padding: 9px 13px;
    }

    .hero {
      min-height: 100vh;
      padding: 140px 22px 90px;
      display: flex;
      align-items: center;
      justify-content: center;
      text-align: center;
      position: relative;
    }

    .hero-inner { max-width: 760px; }

    .eyebrow {
      color: var(--pink);
      text-transform: uppercase;
      font-size: 10px;
      letter-spacing: 4px;
      font-weight: 700;
      margin-bottom: 22px;
    }

    .hero h1 {
      font-family: 'Playfair Display', serif;
      font-size: clamp(55px, 10vw, 112px);
      line-height: 1.04;
      letter-spacing: -4px;
      color: var(--deep);
      margin: 0;
      font-weight: 400;
    }

    .hero h1 em { color: var(--pink); }

    .hero p {
      color: var(--muted);
      line-height: 1.9;
      font-size: 14px;
      max-width: 490px;
      margin: 25px auto;
    }

    .primary-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      border: 0;
      color: white;
      background: var(--deep);
      border-radius: 40px;
      padding: 14px 23px;
      font-weight: 600;
      font-size: 12px;
      transition: .25s;
    }

    .primary-button:hover {
      transform: translateY(-3px);
      background: #754158;
    }

    .secondary-button {
      border: 1px solid var(--line);
      background: white;
      color: var(--deep);
      padding: 12px 18px;
      border-radius: 30px;
      font-size: 12px;
    }

    .floating-heart {
      position: absolute;
      color: #edb6ca;
      opacity: .65;
      pointer-events: none;
    }

    .section {
      max-width: 1120px;
      margin: auto;
      padding: 100px 7%;
    }

    .section-heading {
      text-align: center;
      margin-bottom: 48px;
    }

    .section-heading span {
      color: var(--pink);
      text-transform: uppercase;
      font-size: 10px;
      letter-spacing: 3px;
      font-weight: 700;
    }

    .section-heading h2 {
      font-family: 'Playfair Display', serif;
      font-weight: 400;
      color: var(--deep);
      font-size: clamp(36px, 5vw, 55px);
      margin: 12px 0;
    }

    .section-heading p {
      color: var(--muted);
      font-size: 13px;
      line-height: 1.8;
    }

    .intro-card {
      max-width: 720px;
      margin: auto;
      text-align: center;
      background: white;
      border: 1px solid var(--line);
      border-radius: 25px;
      padding: 45px;
      box-shadow: 0 15px 55px #c78ba410;
    }

    .intro-card p {
      color: var(--muted);
      font-family: 'Playfair Display', serif;
      font-size: 20px;
      line-height: 1.9;
    }

    .timeline {
      max-width: 720px;
      margin: auto;
      position: relative;
    }

    .timeline:before {
      content: '';
      position: absolute;
      left: 14px;
      top: 10px;
      bottom: 10px;
      width: 1px;
      background: var(--line);
    }

    .timeline-item {
      position: relative;
      padding: 0 0 40px 48px;
    }

    .timeline-dot {
      position: absolute;
      left: 7px;
      top: 3px;
      width: 15px;
      height: 15px;
      background: var(--pink);
      border: 4px solid white;
      box-shadow: 0 0 0 1px var(--line);
      border-radius: 50%;
    }

    .timeline-item small {
      color: var(--pink);
      font-size: 10px;
      letter-spacing: 2px;
      text-transform: uppercase;
    }

    .timeline-item h3 {
      font-family: 'Playfair Display', serif;
      color: var(--deep);
      font-size: 25px;
      font-weight: 400;
      margin: 9px 0;
    }

    .timeline-item p {
      color: var(--muted);
      font-size: 13px;
      line-height: 1.8;
      margin: 0;
    }

    .gallery-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 28px;
    }

    .polaroid {
      background: white;
      padding: 12px 12px 22px;
      border: 1px solid #f2e5ea;
      box-shadow: 0 10px 30px #8e526c12;
      transform: rotate(-1deg);
      transition: .3s;
      cursor: pointer;
    }

    .polaroid:nth-child(even) { transform: rotate(1.5deg); }

    .polaroid:hover {
      transform: translateY(-8px) rotate(0);
      box-shadow: 0 18px 35px #8e526c20;
    }

    .polaroid img {
      width: 100%;
      aspect-ratio: 1 / 1.12;
      object-fit: cover;
      display: block;
      background: var(--soft);
    }

    .polaroid-placeholder {
      aspect-ratio: 1 / 1.12;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--pink);
      background: var(--soft);
    }

    .polaroid h3 {
      font-family: 'Playfair Display', serif;
      color: var(--deep);
      font-size: 18px;
      text-align: center;
      font-weight: 400;
      margin: 15px 0 5px;
    }

    .polaroid p {
      color: var(--muted);
      font-size: 10px;
      text-align: center;
      margin: 0;
    }

    .letters-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 18px;
    }

    .letter-card {
      background: white;
      border: 1px solid var(--line);
      border-radius: 18px;
      padding: 27px;
      text-align: left;
      cursor: pointer;
      transition: .25s;
    }

    .letter-card:hover { transform: translateY(-4px); }

    .letter-card h3 {
      font-family: 'Playfair Display', serif;
      color: var(--deep);
      font-size: 23px;
      font-weight: 400;
    }

    .letter-card p {
      color: var(--muted);
      font-size: 12px;
      line-height: 1.8;
    }

    .letter-open {
      color: var(--pink);
      font-size: 11px;
      font-weight: 700;
    }

    .wish-box {
      max-width: 650px;
      margin: auto;
      text-align: center;
    }

    .wish-list {
      display: grid;
      gap: 12px;
      margin-top: 30px;
    }

    .wish-item {
      background: white;
      border: 1px solid var(--line);
      border-radius: 15px;
      padding: 17px;
      text-align: left;
      color: var(--muted);
      font-family: 'Playfair Display', serif;
      font-size: 17px;
    }

    .wish-form {
      display: flex;
      gap: 10px;
      margin-top: 25px;
    }

    .wish-form input,
    .admin-form input,
    .admin-form textarea,
    .login-form input {
      width: 100%;
      padding: 13px 15px;
      border: 1px solid var(--line);
      border-radius: 12px;
      outline: none;
      background: white;
      color: var(--text);
      font-size: 13px;
    }

    .wish-form input:focus,
    .admin-form input:focus,
    .admin-form textarea:focus { border-color: var(--pink); }

    .countdown {
      background: linear-gradient(135deg, #fff0f5, #fff9fb);
      border: 1px solid var(--line);
      border-radius: 25px;
      padding: 45px 20px;
      text-align: center;
    }

    .countdown-grid {
      display: flex;
      justify-content: center;
      gap: 15px;
      flex-wrap: wrap;
      margin: 28px 0;
    }

    .count-unit {
      min-width: 85px;
      padding: 17px 10px;
      background: white;
      border: 1px solid var(--line);
      border-radius: 15px;
    }

    .count-unit strong {
      display: block;
      color: var(--deep);
      font-size: 30px;
      font-family: 'Playfair Display', serif;
      font-weight: 400;
    }

    .count-unit small {
      color: var(--muted);
      font-size: 9px;
      text-transform: uppercase;
      letter-spacing: 2px;
    }

    .ending {
      text-align: center;
      padding: 100px 20px;
      background: #fff5f8;
    }

    .ending h2 {
      font-family: 'Playfair Display', serif;
      font-size: clamp(40px, 7vw, 70px);
      color: var(--deep);
      font-weight: 400;
      margin: 15px 0;
    }

    .ending p {
      color: var(--muted);
      font-size: 13px;
    }

    footer {
      padding: 25px;
      text-align: center;
      color: var(--muted);
      font-size: 10px;
      letter-spacing: 1px;
    }

    .overlay {
      position: fixed;
      inset: 0;
      z-index: 50;
      background: #3d2634a8;
      backdrop-filter: blur(7px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 18px;
      overflow-y: auto;
    }

    .modal {
      width: 100%;
      max-width: 570px;
      max-height: 90vh;
      overflow-y: auto;
      background: white;
      border-radius: 23px;
      padding: 30px;
      position: relative;
      box-shadow: 0 25px 80px #32152330;
    }

    .modal-close {
      position: absolute;
      top: 15px;
      right: 15px;
      border: 0;
      background: var(--soft);
      color: var(--deep);
      border-radius: 50%;
      width: 35px;
      height: 35px;
      display: grid;
      place-items: center;
    }

    .modal h2 {
      font-family: 'Playfair Display', serif;
      font-weight: 400;
      font-size: 32px;
      color: var(--deep);
    }

    .modal p {
      color: var(--muted);
      line-height: 1.9;
      font-size: 13px;
      white-space: pre-wrap;
    }

    .modal img {
      width: 100%;
      max-height: 340px;
      object-fit: cover;
      border-radius: 13px;
    }

    .admin-modal { max-width: 760px; }

    .admin-tabs {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      padding: 5px 0 15px;
    }

    .admin-tabs button {
      border: 1px solid var(--line);
      background: white;
      color: var(--muted);
      border-radius: 30px;
      padding: 9px 14px;
      white-space: nowrap;
      font-size: 11px;
    }

    .admin-tabs button.active {
      background: var(--deep);
      color: white;
      border-color: var(--deep);
    }

    .admin-list {
      display: grid;
      gap: 10px;
      margin: 18px 0;
    }

    .admin-row {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      padding: 13px;
      background: var(--soft);
      border-radius: 12px;
    }

    .admin-row strong {
      font-size: 12px;
      color: var(--deep);
    }

    .admin-actions { display: flex; gap: 6px; }

    .icon-button {
      border: 1px solid var(--line);
      background: white;
      color: var(--deep);
      border-radius: 9px;
      padding: 8px;
    }

    .admin-form {
      display: grid;
      gap: 12px;
      margin-top: 20px;
    }

    .admin-form label {
      color: var(--deep);
      font-size: 11px;
      font-weight: 700;
    }

    .admin-form textarea {
      min-height: 110px;
      resize: vertical;
    }

    .admin-save {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      margin-top: 20px;
      flex-wrap: wrap;
    }

    .admin-save span {
      color: var(--muted);
      font-size: 10px;
    }

    .login-form {
      display: grid;
      gap: 14px;
      margin-top: 20px;
    }

    .toast {
      position: fixed;
      z-index: 100;
      bottom: 25px;
      left: 50%;
      transform: translateX(-50%);
      background: var(--deep);
      color: white;
      border-radius: 40px;
      padding: 13px 20px;
      font-size: 12px;
      box-shadow: 0 8px 25px #543c4830;
      max-width: calc(100% - 30                    }
                        aria-label="Next month"
                      >
                        <ChevronRight />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </section>

      {/* GALLERY */}
      <section className="gallery-section section-pad" id="gallery">
        <div className="section-head">
          <div>
            <div className="section-kicker">FRAGMENTS OF US</div>
            <h2>Collected <i>memories.</i></h2>
          </div>
          <p>
            Little things,
            <br />
            worth keeping forever.
          </p>
        </div>

        <div className="filter-row">
          {categories.map((category) => (
            <button
              key={category}
              className={`filter ${filter === category ? "active" : ""}`}
              onClick={() => setFilter(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="polaroid-grid">
          {filteredMemories.map((memory, index) => (
            <motion.button
              key={memory.id}
              className={`polaroid tilt-${index % 4}`}
              whileHover={{ y: -7, rotate: 0 }}
              onClick={() => setSelectedMemory(memory)}
            >
              <div className="polaroid-photo">
                {memory.image ? (
                  <img src={memory.image} alt={memory.title} />
                ) : (
                  <div className="photo-empty">
                    <Camera size={25} />
                    <span>YOUR PHOTO HERE</span>
                  </div>
                )}
                <span className="tape" />
              </div>

              <div className="polaroid-caption">
                <b>{memory.title}</b>
                <span>{memory.date} · {memory.category}</span>
                <small>{memory.caption}</small>
              </div>
            </motion.button>
          ))}
        </div>

        {filteredMemories.length === 0 && (
          <p className="gallery-note">No memories in this collection yet.</p>
        )}

        <div className="gallery-note">
          <span>✦</span>
          Every picture holds a little piece of time.
        </div>
      </section>

      {/* MEMORY MODAL */}
      <AnimatePresence>
        {selectedMemory && (
          <motion.div
            className="modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMemory(null)}
          >
            <motion.div
              className="memory-modal"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                className="modal-close"
                onClick={() => setSelectedMemory(null)}
              >
                <X size={17} />
              </button>

              {selectedMemory.image && (
                <img src={selectedMemory.image} alt={selectedMemory.title} />
              )}

              <span>{selectedMemory.date} · {selectedMemory.category}</span>
              <h3>{selectedMemory.title}</h3>
              <p>{selectedMemory.caption}</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* LETTERS */}
      <section className="letters-section section-pad" id="letters">
        <div className="section-head">
          <div>
            <div className="section-kicker">WORDS FROM THE HEART</div>
            <h2>Letters for <i>you.</i></h2>
          </div>
          <p>
            Written with care.
            <br />
            Kept with meaning.
          </p>
        </div>

        {currentLetter && (
          <div className="letter-stage">
            <span className="letter-decor decor-a">✧</span>
            <span className="letter-decor decor-b">♡</span>

            <AnimatePresence mode="wait">
              <motion.article
                className="letter-paper"
                key={letterIndex}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
              >
                <div className="letter-top">
                  <span>{currentLetter.label}</span>
                  <Heart size={15} />
                </div>

                <h3>{currentLetter.title}</h3>

                <div className="letter-body">
                  {currentLetter.body.split("\n").map((line, index) => (
                    <p key={index}>{line || "\u00A0"}</p>
                  ))}
                </div>

                <div className="letter-sign">
                  Always, <i>with care.</i>
                </div>

                <div className="letter-bottom">
                  <span>ETERNALLY, IKE.</span>
                  <span>♡</span>
                </div>
              </motion.article>
            </AnimatePresence>

            <div className="letter-nav">
              <button
                onClick={() =>
                  setLetterIndex((i) =>
                    (i - 1 + data.letters.length) % data.letters.length
                  )
                }
              >
                <ArrowLeft size={14} /> Previous
              </button>

              <div>
                {data.letters.map((letter, index) => (
                  <button
                    key={letter.label}
                    className={`dot ${letterIndex === index ? "active" : ""}`}
                    onClick={() => setLetterIndex(index)}
                  />
                ))}
              </div>

              <button
                onClick={() =>
                  setLetterIndex((i) => (i + 1) % data.letters.length)
                }
              >
                Next <ArrowRight size={14} />
              </button>
            </div>
          </div>
        )}
      </section>

      {/* CONSTELLATION */}
      <section className="constellation-section section-pad">
        <div className="section-head">
          <div>
            <div className="section-kicker">A SKY FULL OF MEANING</div>
            <h2>Little <i>constellations.</i></h2>
          </div>
          <p>
            Every star has
            <br />
            its own little story.
          </p>
        </div>

        <div className="sky-map">
          <div className="sky-grain" />
          <div className="sky-label">
            THE LITTLE UNIVERSE
            <br />
            <span>EST. 2026</span>
          </div>
          <div className="sky-moon">☾</div>

          <svg className="star-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
            {data.stars.slice(1).map((star, index) => (
              <line
                key={index}
                x1={data.stars[index].x}
                y1={data.stars[index].y}
                x2={star.x}
                y2={star.y}
                stroke="#e7bfd0"
                strokeOpacity=".45"
                strokeWidth=".18"
              />
            ))}
          </svg>

          {data.stars.map((star, index) => (
            <div
              className="sky-star"
              key={index}
              style={{ left: `${star.x}%`, top: `${star.y}%` }}
              title={star.detail}
            >
              <span />
              <i>{star.title}</i>
            </div>
          ))}

          <div className="sky-caption">
            SOME THINGS ARE WRITTEN IN THE STARS
          </div>
        </div>
      </section>

      {/* FUTURE WISHES */}
      <section className="future-section section-pad">
        <div className="future-orb" />

        <div className="future-inner">
          <div className="section-kicker">A PAGE NOT YET WRITTEN</div>

          <h2>Dear <i>future,</i></h2>

          <p className="future-lead">
            There are still so many beautiful things waiting
            to happen. Here are a few wishes for the chapters ahead.
          </p>

          <div className="wish-grid">
            {data.wishes.map((wish, index) => (
              <div className="wish-card" key={index}>
                <span>WISH {String(index + 1).padStart(2, "0")}</span>
                <p>{wish}</p>
                <Sparkles size={17} />
              </div>
            ))}
          </div>

          <div className="wish-footer">
            <span>WITH HOPE FOR TOMORROW</span>
            <span>♡</span>
          </div>
        </div>
      </section>

      {/* COUNTDOWN */}
      <section className="midnight-section section-pad">
        <div className="section-kicker">A NEW CHAPTER AWAITS</div>

        <div className="midnight-title">
          <span>COUNTING DOWN TO</span>
          <h2>January 1, 2027</h2>
          <p>May the next chapter be a beautiful one.</p>
        </div>

        <div className="countdown">
          {[
            ["DAYS", countdown.days],
            ["HOURS", countdown.hours],
            ["MINUTES", countdown.mins],
            ["SECONDS", countdown.secs]
          ].map(([label, value]) => (
            <div className="time-unit" key={label}>
              <strong>{String(value).padStart(2, "0")}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>

        <div className="midnight-flower">✧</div>

        <div className="midnight-foot">
          A LITTLE MORE TIME, A WHOLE NEW STORY
          <span>♡</span>
        </div>
      </section>

      {/* ENDING */}
      <section className="afterglow section-pad">
        <div className="afterglow-card">
          <div className="section-kicker">THE STORY DOESN'T END HERE</div>

          <h2>To be <i>continued.</i></h2>

                         <CalendarDays size={14} />
                    {data.timeline[activeMonth].date}
                  </span>

                  <h3>{data.timeline[activeMonth].title}</h3>
                  <p>{data.timeline[activeMonth].text}</p>

                  <div className="chapter-controls">
                    <span>
                      0{activeMonth + 1} <i>/ 12</i>
                    </span>

                    <div>
                      <button
                        aria-label="Previous month"
                        onClick={() =>
                          setActiveMonth(v => (v + 11) % 12)
                        }
                      >
                        <ChevronLeft />
                      </button>

                      <button
                        aria-label="Next month"
                        onClick={() =>
                          setActiveMonth(v => (v + 1) % 12)
                        }
                      >
                        <ChevronRight />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.article>
            </AnimatePresence>
          </div>
        </section>

        <section id="gallery" className="gallery-section section-pad">
          <div className="section-head">
            <div>
              <div className="section-kicker">
                CHAPTER 02 / FRAGMENTS OF FOREVER
              </div>
              <h2>
                Little <i>keepsakes.</i>
              </h2>
            </div>

            <p>
              Some pictures hold more than what
              <br />
              the camera could ever capture.
            </p>
          </div>

          <div className="filter-row">
            {categories.map(c => (
              <button
                key={c}
                className={filter === c ? "filter active" : "filter"}
                onClick={() => setFilter(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="polaroid-grid">
            {filtered.map((m, i) => (
              <motion.button
                layout
                key={m.id}
                className={`polaroid tilt-${i % 4}`}
                onClick={() => setSelected(m)}
                whileHover={{ y: -8, rotate: 0 }}
              >
                <div className="polaroid-photo">
                  {m.image ? (
                    <img src={m.image} alt={m.title} />
                  ) : (
                    <div className="photo-empty">
                      <Camera size={24} />
                      <span>ADD A MEMORY</span>
                    </div>
                  )}
                  <span className="tape" />
                </div>

                <div className="polaroid-caption">
                  <b>{m.title}</b>
                  <span>
                    {m.date} · {m.category}
                  </span>
                  <small>{m.caption}</small>
                </div>
              </motion.button>
            ))}
          </div>

          {!filtered.length && (
            <p className="empty-state">
              No memories in this category yet.
            </p>
          )}

          <div className="gallery-note">
            <span>✳</span> Every little thing has a place here.
          </div>
        </section>

        <section id="letters" className="letters-section section-pad">
          <div className="section-head">
            <div>
              <div className="section-kicker">
                CHAPTER 03 / WORDS THAT STAY
              </div>
              <h2>
                Letters, <i>for you.</i>
              </h2>
            </div>

            <p>
              Some things are easier to keep
              <br />
              when they're written down.
            </p>
          </div>

          <div className="letter-stage">
            <div className="letter-decor decor-a">♡</div>
            <div className="letter-decor decor-b">✳</div>

            <motion.div
              className="letter-paper"
              key={letter}
              initial={{ opacity: 0, rotateY: -12, x: 16 }}
              animate={{ opacity: 1, rotateY: 0, x: 0 }}
              transition={{ duration: 0.55 }}
            >
              <div className="letter-top">
                <span>{data.letters[letter].label}</span>
                <Heart size={17} />
              </div>

              <h3>{data.letters[letter].title}</h3>

              <div className="letter-body">
                {data.letters[letter].body.split("\n").map((line, i) => (
                  <p key={i}>{line || "\u00a0"}</p>
                ))}
              </div>

              <div className="letter-sign">
                Always, <i>with care.</i>
              </div>

              <div className="letter-bottom">
                <span>ETERNALLY, IKE.</span>
                <span>
                  {String(letter + 1).padStart(2, "0")} /{" "}
                  {String(data.letters.length).padStart(2, "0")}
                </span>
              </div>
            </motion.div>

            <div className="letter-nav">
              <button
                onClick={() =>
                  setLetter(v => (v + data.letters.length - 1) % data.letters.length)
                }
              >
                <ArrowLeft size={15} /> Previous
              </button>

              <div>
                {data.letters.map((_, i) => (
                  <button
                    key={i}
                    className={i === letter ? "dot active" : "dot"}
                    onClick={() => setLetter(i)}
                    aria-label={`Letter ${i + 1}`}
                  />
                ))}
              </div>

              <button
                onClick={() =>
                  setLetter(v => (v + 1) % data.letters.length)
                }
              >
                Next <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </section>

        <section id="constellation" className="constellation-section section-pad">
          <div className="section-head">
            <div>
              <div className="section-kicker">
                CHAPTER 04 / A MAP OF LITTLE LIGHTS
              </div>
              <h2>
                Our <i>constellation.</i>
              </h2>
            </div>

            <p>
              Every star marks a thought,
              <br />
              a wish, or a memory.
            </p>
          </div>

          <div className="sky-map">
            <div className="sky-grain" />

            <div className="sky-label">
              A SMALL UNIVERSE
              <br />
              <span>OF MEANINGFUL THINGS</span>
            </div>

            <svg
              className="star-lines"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <polyline
                points={data.stars.map(s => `${s.x},${s.y}`).join(" ")}
                fill="none"
                stroke="rgba(255,207,220,.4)"
                strokeWidth=".18"
                strokeDasharray="1 1"
              />
            </svg>

            {data.stars.map((s, i) => (
              <button
                key={i}
                className={`sky-star star-${i}`}
                style={{ left: `${s.x}%`, top: `${s.y}%` }}
                onClick={() =>
                  setSelected({
                    title: s.title,
                    caption: s.detail,
                    date: "A STAR IN OUR SKY",
                    image: ""
                  })
                }
              >
                <span />
                <i>{s.title}</i>
              </button>
            ))}

            <div className="sky-caption">
              TAP A STAR TO DISCOVER ITS NOTE
            </div>

            <div className="sky-moon">☾</div>
          </div>
        </section>

        <section id="future" className="future-section section-pad">
          <div className="future-orb" />

          <div className="future-inner">
            <div className="section-kicker">
              CHAPTER 05 / A PAGE NOT YET WRITTEN
            </div>

            <h2>
              Dear <i>2027,</i>
            </h2>

            <p className="future-lead">
              Please be kind. Bring soft mornings, brave beginnings,
              unexpected joy, and memories that feel like home.
            </p>

            <div className="wish-grid">
              {data.wishes.map((w, i) => (
                <div className="wish-card" key={i}>
                  <span>0{i + 1}</span>
                  <p>{w}</p>
                  <Sparkles size={17} />
                </div>
              ))}
            </div>

            <div className="wish-footer">
              <span>THE NEXT CHAPTER IS WAITING.</span>
              <span>♡</span>
            </div>
          </div>
        </section>

        <section className="midnight-section section-pad">
          <div className="section-kicker">
            THE FINAL MIDNIGHT / A NEW BEGINNING
          </div>

          <div className="midnight-title">
            <span>UNTIL THE CLOCK TURNS</span>
            <h2>
              {countdown.done
                ? "Hello, 2027."
                : "A little closer to 2027."}
            </h2>
            <p>May the next year hold more reasons to be grateful.</p>
          </div>

          <div className="countdown">
            {[
              ["DAYS", countdown.days],
              ["HOURS", countdown.hours],
              ["MINUTES", countdown.mins],
              ["SECONDS", countdown.secs]
            ].map(([label, val]) => (
              <div className="time-unit" key={label}>
                <strong>{String(val).padStart(2, "0")}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>

  className="letter-sign">Always, <i>with care.</i></div><div className="letter-bottom"><span>ETERNALLY, IKE.</span><span>{String(letter+1).padStart(2,"0")} / {String(data.letters.length).padStart(2,"0")}</span></div></motion.div><div className="letter-nav"><button onClick={()=>setLetter(v=>(v+data.letters.length-1)%data.letters.length)}><ArrowLeft size={15}/> Previous</button><div>{data.letters.map((_,i)=><button key={i} className={i===letter?"dot active":"dot"} onClick={()=>setLetter(i)} aria-label={`Letter ${i+1}`}/>)}</div><button onClick={()=>setLetter(v=>(v+1)%data.letters.length)}>Next <ArrowRight size={15}/></button></div></div>
      </section>

      <section id="constellation" className="constellation-section section-pad">
        <div className="section-head"><div><div className="section-kicker">CHAPTER 04 / A MAP OF LITTLE LIGHTS</div><h2>Our <i>constellation.</i></h2></div><p>Every star marks a thought,<br/>a wish, or a memory.</p></div>
        <div className="sky-map"><div className="sky-grain"/><div className="sky-label">A SMALL UNIVERSE<br/><span>OF MEANINGFUL THINGS</span></div><svg className="star-lines" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points={data.stars.map(s=>`${s.x},${s.y}`).join(" ")} fill="none" stroke="rgba(255,207,220,.4)" strokeWidth=".18" strokeDasharray="1 1"/></svg>{data.stars.map((s,i)=><button key={i} className={`sky-star star-${i}`} style={{left:`${s.x}%`,top:`${s.y}%`}} onClick={()=>setSelected({title:s.title,caption:s.detail,date:"A STAR IN OUR SKY",image:""})}><span/><i>{s.title}</i></button>)}<div className="sky-caption">TAP A STAR TO DISCOVER ITS NOTE</div><div className="sky-moon">☾</div></div>
      </section>

      <section id="future" className="future-section section-pad"><div className="future-orb"/><div className="future-inner"><div className="section-kicker">CHAPTER 05 / A PAGE NOT YET WRITTEN</div><h2>Dear <i>2027,</i></h2><p className="future-lead">Please be kind. Bring soft mornings, brave beginnings, unexpected joy, and memories that feel like home.</p><div className="wish-grid">{data.wishes.map((w,i)=><div className="wish-card" key={i}><span>0{i+1}</span><p>{w}</p><Sparkles size={17}/></div>)}</div><div className="wish-footer"><span>THE NEXT CHAPTER IS WAITING.</span><span>♡</span></div></div></section>

      <section className="midnight-section section-pad"><div className="section-kicker">THE FINAL MIDNIGHT / A NEW BEGINNING</div><div className="midnight-title"><span>UNTIL THE CLOCK TURNS</span><h2>{countdown.done?"Hello, 2027.":"A little closer to 2027."}</h2><p>May the next year hold more reasons to be grateful.</p></div><div className="countdown">{[["DAYS",countdown.days],["HOURS",countdown.hours],["MINUTES",countdown.mins],["SECONDS",countdown.secs]].map(([label,val])=><div className="time-unit" key={label}><strong>{String(val).padStart(2,"0")}</strong><span>{label}</span></div>)}</div><div className="midnight-flower">✳</div><p className="midnight-foot">A NEW YEAR. A CONTINUING STORY. <span>♡</span></p></section>

      <section className="afterglow section-pad"><div className="afterglow-card"><div className="section-kicker">THE AFTERGLOW</div><h2>To be <i>continued.</i></h2><p>This isn't the end of a story. Just a bookmark in a chapter we'll always be able to revisit.</p><button className="outline-button" onClick={()=>{scrollTo("top");setEntered(true);}}>Return to the beginning <ArrowUpRight size={16}/></button><div className="afterglow-sign">E <span>♡</span> I</div></div><footer><span>MADE WITH CARE · 2026 — 2027</span><button onClick={()=>setAdminOpen(true)}>PRIVATE ADMIN <LockKeyhole size={12}/></button><span>ETERNALLY, IKE.</span></footer></section>
    </main>

    <AnimatePresence>{selected && <motion.div className="modal-backdrop" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setSelected(null)}><motion.div className="memory-modal" initial={{scale:.92,y:16}} animate={{scale:1,y:0}} exit={{scale:.95}} onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setSelected(null)}><X/></button>{selected.image&&<img src={selected.image} alt={selected.title}/>}<span>{selected.date}</span><h3>{selected.title}</h3><p>{selected.caption}</p></motion.div></motion.div>}</AnimatePresence>
    <AnimatePresence>{adminOpen && <motion.div className="admin-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><div className="admin-panel"><div className="admin-header"><div><span className="section-kicker">PRIVATE WORKSPACE</span><h2>Site <i>studio.</i></h2></div><button className="icon-button" onClick={()=>setAdminOpen(false)}><X/></button></div>
      {!authed ? <form className="login-box" onSubmit={e=>{e.preventDefault();if(pass===PASS){setAuthed(true);sessionStorage.setItem(ADMIN_KEY,"yes");setPass("");}else notify("Incorrect passphrase");}}><div className="login-icon"><LockKeyhole/></div><h3>Welcome back.</h3><p>Enter the local demo passphrase to edit this experience.</p><input type="password" placeholder="Passphrase" value={pass} onChange={e=>setPass(e.target.value)}/><button className="primary-button" type="submit">Unlock studio <ArrowUpRight size={15}/></button><small>Demo passphrase: ike2027</small></form>
      : <><div className="admin-toolbar"><div className="admin-tabs">{["Overview","Timeline","Gallery","Letters","Wishes"].map(t=><button className={tab===t?"active":""} key={t} onClick={()=>setTab(t)}>{t}</button>)}</div><button className="logout" onClick={()=>{setAuthed(false);sessionStorage.removeItem(ADMIN_KEY);}}><LogOut size={14}/> Sign out</button></div>
      <div className="admin-content">
        {tab==="Overview"&&<><div className="admin-stats"><div><span>CHAPTERS</span><b>{data.timeline.length}</b></div><div><span>MEMORIES</span><b>{data.memories.length}</b></div><div><span>LETTERS</span><b>{data.letters.length}</b></div></div><div className="admin-card"><h3>Content backup</h3><p>Export your content as JSON before moving browsers or devices. Import it later to restore edits.</p><div className="admin-actions"><button onClick={exportData}><Download size={15}/> Export JSON</button><label><Upload size={15}/> Import JSON<input type="file" accept=".json,application/json" onChange={e=>e.target.files[0]&&importData(e.target.files[0])}/></label><button className="danger-soft" onClick={()=>{if(confirm("Reset all content to starter data?")){setData(initialData);notify("Content reset");}}}><Trash2 size={15}/> Reset</button></div></div><div className="admin-warning"><LockKeyhole size={16}/><p><b>Local-only admin.</b> Changes are stored in this browser, not shared with visitors on other devices. This demo login is not secure authentication.</p></div></>}
        {tab==="Timeline"&&<div className="editor-list">{data.timeline.map((m,i)=><div className="edit-card" key={i}><div className="edit-card-head"><b>{m.month} · {m.date}</b><label className="upload-mini"><Upload size={13}/> Image<input type="file" accept="image/*" onChange={e=>uploadImage(e.target.files[0],v=>patchArray("timeline",i,"image",v))}/></label></div><input value={m.title} onChange={e=>patchArray("timeline",i,"title",e.target.value)}/><textarea value={m.text} onChange={e=>patchArray("timeline",i,"text",e.target.value)}/>{m.image&&<button className="text-danger" onClick={()=>patchArray("timeline",i,"image","")}>Remove image</button>}</div>)}</div>}
        {tab==="Gallery"&&<><div className="admin-card"><h3>Memory gallery</h3><p>Images are saved locally in this browser. Keep files under 3 MB.</p><button className="primary-button" onClick={()=>setData(d=>({...d,memories:[...d.memories,{id:Date.now(),title:"New memory",caption:"Write a caption...",date:"2026",image:"",category:"Little moments"}]}))}><Plus size={15}/> Add memory</button></div><div className="editor-list">{data.memories.map((m,i)=><div className="edit-card" key={m.id}><div className="edit-card-head"><b>MEMORY {i+1}</b><button className="text-danger" onClick={()=>setData(d=>({...d,memories:d.memories.filter((_,j)=>j!==i)}))}><Trash2 size={14}/> Remove</button></div><input value={m.title} onChange={e=>patchArray("memories",i,"title",e.target.value)}/><input value={m.date} onChange={e=>patchArray("memories",i,"date",e.target.value)}/><input value={m.category} onChange={e=>patchArray("memories",i,"category",e.target.value)}/><textarea value={m.caption} onChange={e=>patchArray("memories",i,"caption",e.target.value)}/><label className="upload-wide"><Upload size={15}/> Upload photo (max 3 MB)<input type="file" accept="image/*" onChange={e=>uploadImage(e.target.files[0],v=>patchArray("memories",i,"image",v))}/></label>{m.image&&<img className="edit-thumb" src={m.image} alt="Memory preview"/>}</div>)}</div></>}
        {tab==="Letters"&&<div className="editor-list">{data.letters.map((l,i)=><div className="edit-card" key={i}><b>{l.label}</b><input value={l.title} onChange={e=>patchArray("letters",i,"title",e.target.value)}/><textarea className="letter-editor" value={l.body} onChange={e=>patchArray("letters",i,"body",e.target.value)}/></div>)}</div>}
        {tab==="Wishes"&&<div className="edit-card"><b>2027 WISHES</b>{data.wishes.map((w,i)=><div className="wish-edit" key={i}><input value={w} onChange={e=>setData(d=>({...d,wishes:d.wishes.map((x,j)=>j===i?e.target.value:x)}))}/><button className="text-danger" onClick={()=>setData(d=>({...d,wishes:d.wishes.filter((_,j)=>j!==i)}))}><X size={15}/></button></div>)}<button className="outline-button" onClick={()=>setData(d=>({...d,wishes:[...d.wishes,"A new wish for 2027."]}))}><Plus size={14}/> Add wish</button></div>}
      </div><div className="admin-save"><span><Save size={14}/> Auto-saved in this browser</span><button className="primary-button" onClick={()=>notify("Changes saved locally")}>Done <ArrowRight size={15}/></button></div></>}
    </div></motion.div>}</AnimatePresence>
    <AnimatePresence>{toast&&<motion.div className="toast" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity: 8 }}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

export default App;
