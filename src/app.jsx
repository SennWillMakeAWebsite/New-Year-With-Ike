
import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Heart, Sparkles, ArrowRight, ArrowUpRight, ChevronLeft,
  ChevronRight, Camera, LockKeyhole, X, Plus, Trash2,
  Download, Upload, LogOut, Save
} from "lucide-react";
import { initialData } from "./data.js";

const STORAGE_KEY = "eternally-ike-data-v2";
const ADMIN_PASSWORD = "ike2027";
const clone = (v) => JSON.parse(JSON.stringify(v));
const arr = (v) => Array.isArray(v) ? v : [];
const makeId = () => Date.now() + Math.random();

function loadData() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (!saved) return clone(initialData);
    return {
      ...clone(initialData),
      ...saved,
      intro: { ...initialData.intro, ...(saved.intro || {}) },
      timeline: arr(saved.timeline),
      memories: arr(saved.memories),
      letters: arr(saved.letters),
      wishes: arr(saved.wishes),
      stars: arr(saved.stars)
    };
  } catch {
    return clone(initialData);
  }
}

export default function App() {
  const [data, setData] = useState(loadData);
  const [page, setPage] = useState("home");
  const [chapter, setChapter] = useState(0);
  const [letterIndex, setLetterIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [adminTab, setAdminTab] = useState("Overview");
  const [toast, setToast] = useState("");
  const [filter, setFilter] = useState("All");
  const [now, setNow] = useState(Date.now());

  const timeline = arr(data.timeline);
  const memories = arr(data.memories);
  const letters = arr(data.letters);
  const wishes = arr(data.wishes);
  const stars = arr(data.stars);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      setToast("Storage browser penuh. Export backup terlebih dahulu.");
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

  const notify = (message) => setToast(message);

  const update = (key, value) =>
    setData((old) => ({ ...old, [key]: value }));

  const goTo = (id) => {
    setPage(id);
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  };

  const categories = [
    "All",
    ...new Set(memories.map((m) => m.category || "Little moments"))
  ];

  const visibleMemories = filter === "All"
    ? memories
    : memories.filter((m) => (m.category || "Little moments") === filter);

  const currentLetter = letters.length
    ? letters[Math.min(letterIndex, letters.length - 1)]
    : null;

  const countdown = useMemo(() => {
    const target = new Date("2027-01-01T00:00:00+07:00").getTime();
    const remaining = Math.max(0, target - now);
    return {
      done: remaining === 0,
      days: Math.floor(remaining / 86400000),
      hours: Math.floor((remaining % 86400000) / 3600000),
      minutes: Math.floor((remaining % 3600000) / 60000),
      seconds: Math.floor((remaining % 60000) / 1000)
    };
  }, [now]);

  function patch(key, index, field, value) {
    update(key, arr(data[key]).map((item, i) => {
      if (i !== index) return item;
      if (typeof item === "string") return value;
      return { ...item, [field]: value };
    }));
  }

  function addItem(key) {
    const defaults = {
      timeline: {
        month: "NEW CHAPTER",
        title: "A new chapter",
        text: "Write this memory here.",
        date: "2027",
        image: ""
      },
      memories: {
        id: makeId(),
        title: "A little memory",
        caption: "Write the story behind this photo.",
        date: "2027",
        image: "",
        category: "Little moments"
      },
      letters: {
        label: `LETTER ${String(letters.length + 1).padStart(2, "0")}`,
        title: "A note for you",
        body: "Dear Ike,\n\nWrite your letter here."
      },
      wishes: "A new wish for the future."
    };
    update(key, [...arr(data[key]), defaults[key]]);
    notify("Item added");
  }

  function removeItem(key, index) {
    update(key, arr(data[key]).filter((_, i) => i !== index));
    notify("Item removed");
  }

  function uploadImage(file, callback) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      notify("Please select an image.");
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      notify("Image maximum size is 3 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => callback(String(reader.result));
    reader.onerror = () => notify("Image could not be read.");
    reader.readAsDataURL(file);
  }

  function exportBackup() {
    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "eternally-ike-backup.json";
    link.click();
    URL.revokeObjectURL(url);
    notify("Backup exported");
  }

  function importBackup(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || typeof parsed !== "object") throw new Error();
        setData({
          ...clone(initialData),
          ...parsed,
          timeline: arr(parsed.timeline),
          memories: arr(parsed.memories),
          letters: arr(parsed.letters),
          wishes: arr(parsed.wishes),
          stars: arr(parsed.stars)
        });
        notify("Backup restored");
      } catch {
        notify("Invalid backup file");
      }
    };
    reader.readAsText(file);
  }

  function login(e) {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      setPassword("");
      notify("Welcome back");
    } else {
      notify("Incorrect password");
    }
  }

  const css = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500;1,600&display=swap');
    :root{--pink:#e9a5bd;--rose:#a65e7b;--deep:#75465d;--ink:#563c49;--muted:#a68d98;--line:#f0dce4;--paper:#fffdfd;--soft:#fff3f7}
    *{box-sizing:border-box}
    html{scroll-behavior:smooth}
    body{margin:0;background:var(--paper);color:var(--ink);font-family:'DM Sans',sans-serif}
    button,input,textarea{font:inherit}
    button{cursor:pointer;touch-action:manipulation}
    .app{overflow:hidden;background:radial-gradient(circle at 8% 4%,#fff0f5,transparent 25%),radial-gradient(circle at 95% 35%,#fff3f7,transparent 28%),var(--paper)}
    .nav{height:76px;padding:0 6%;display:flex;align-items:center;justify-content:space-between;position:absolute;top:0;left:0;width:100%;z-index:10}
    .brand{border:0;background:none;color:var(--deep);font:600 22px 'Playfair Display'}
    .nav-links{display:flex;align-items:center;gap:23px}
    .nav-links button{border:0;background:none;color:var(--muted);font-size:11px;font-weight:700}
    .nav-links button:hover{color:var(--rose)}
    .admin-trigger{border:1px solid var(--line)!important;border-radius:30px;padding:10px 14px!important;display:flex;align-items:center;gap:7px}
    .hero{min-height:100vh;padding:145px 22px 90px;display:grid;place-items:center;text-align:center;position:relative}
    .hero-inner{max-width:780px;position:relative;z-index:1}
    .eyebrow,.kicker{color:var(--pink);font-size:10px;font-weight:700;letter-spacing:3px;text-transform:uppercase}
    .hero h1{font:500 clamp(55px,10vw,112px)/1.05 'Playfair Display';letter-spacing:-4px;color:var(--deep);margin:22px 0}
    .hero h1 em,.section h2 i{color:var(--pink);font-weight:500}
    .hero p{max-width:480px;margin:0 auto 30px;color:var(--muted);font-size:14px;line-height:1.9}
    .primary{display:inline-flex;align-items:center;gap:10px;border:0;border-radius:40px;background:var(--deep);color:white;padding:14px 22px;font-size:12px;font-weight:700;transition:.2s}
    .primary:hover{transform:translateY(-3px);background:#60384b}
    .float-heart{position:absolute;color:#edbfd0;opacity:.7;animation:float 5s ease-in-out infinite}
    .float-heart.a{left:13%;top:32%}.float-heart.b{right:14%;top:25%;animation-delay:1s}.float-heart.c{right:20%;bottom:20%;animation-delay:2s}
    @keyframes float{50%{transform:translateY(-14px) rotate(12deg)}}
    .section{max-width:1120px;margin:auto;padding:100px 7%;scroll-margin-top:20px}
    .section-head{text-align:center;margin-bottom:48px}
    .section-head h2{font:500 clamp(37px,5vw,56px) 'Playfair Display';color:var(--deep);margin:12px 0}
    .section-head p{font-size:13px;line-height:1.8;color:var(--muted)}
    .about-card{max-width:730px;margin:auto;padding:45px;text-align:center;background:#fff;border:1px solid var(--line);border-radius:26px;box-shadow:0 18px 60px #8e526c0b}
    .about-card p{font:20px/1.9 'Playfair Display';color:var(--muted);margin:0}
    .chapter-card{max-width:760px;margin:auto;padding:35px;background:#fff;border:1px solid var(--line);border-radius:24px;box-shadow:0 15px 45px #8e526c0b}
    .chapter-top{display:flex;justify-content:space-between;color:var(--pink);font-size:11px;letter-spacing:2px}
    .chapter-card h3{font:36px 'Playfair Display';color:var(--deep);margin:25px 0 8px}
    .chapter-card p{color:var(--muted);line-height:1.9;font-size:14px}
    .chapter-controls{display:flex;justify-content:space-between;align-items:center;margin-top:28px}
    .chapter-controls button,.letter-nav button{border:1px solid var(--line);background:white;color:var(--deep);border-radius:30px;padding:10px 14px;display:inline-flex;align-items:center;gap:7px}
    .timeline{max-width:720px;margin:55px auto 0;position:relative}
    .timeline:before{content:'';position:absolute;left:13px;top:10px;bottom:10px;width:1px;background:var(--line)}
    .timeline-item{position:relative;padding:0 0 35px 48px}
    .timeline-dot{position:absolute;left:6px;top:3px;width:15px;height:15px;border:4px solid white;border-radius:50%;background:var(--pink);box-shadow:0 0 0 1px var(--line)}
    .timeline-item small{color:var(--pink);font-size:10px;letter-spacing:2px}
    .timeline-item h3{font:25px 'Playfair Display';font-weight:500;color:var(--deep);margin:8px 0}
    .timeline-item p{font-size:13px;line-height:1.8;color:var(--muted);margin:0}
    .timeline-item img{width:100%;max-height:260px;object-fit:cover;border-radius:12px;margin-top:15px}
    .filters{display:flex;justify-content:center;gap:9px;flex-wrap:wrap;margin-bottom:30px}
    .filters button{border:1px solid var(--line);border-radius:30px;padding:8px 15px;background:white;color:var(--muted);font-size:11px}
    .filters button.active{background:var(--deep);color:white;border-color:var(--deep)}
    .gallery{display:grid;grid-template-columns:repeat(3,1fr);gap:25px}
    .polaroid{border:1px solid #f1e5e9;background:white;padding:11px 11px 20px;box-shadow:0 12px 28px #8e526c12;transform:rotate(-1deg);text-align:center;color:var(--deep);width:100%}
    .polaroid:nth-child(even){transform:rotate(1.3deg)}
    .polaroid:hover{transform:translateY(-7px) rotate(0)}
    .polaroid img,.photo-empty{width:100%;aspect-ratio:1/1.08;object-fit:cover;background:var(--soft)}
    .photo-empty{display:grid;place-content:center;gap:8px;color:var(--pink)}
    .photo-empty span{font-size:9px;letter-spacing:2px}
    .polaroid b{display:block;font:19px 'Playfair Display';margin:14px 0 5px}
    .polaroid small{display:block;color:var(--muted);font-size:10px}
    .letter-wrap{max-width:700px;margin:auto}
    .letter-paper{min-height:390px;padding:42px 48px;background:linear-gradient(135deg,#fff 0%,#fff9fb 100%);border:1px solid var(--line);box-shadow:0 18px 55px #8e526c10}
    .letter-top,.letter-bottom{display:flex;justify-content:space-between;align-items:center;color:var(--pink);font-size:10px;letter-spacing:2px}
    .letter-paper h3{font:34px 'Playfair Display';color:var(--deep);margin:35px 0 20px}
    .letter-body{font:16px/2 'Playfair Display';color:#806875;white-space:pre-wrap}
    .letter-sign{font:italic 17px 'Playfair Display';color:var(--rose);margin-top:28px}
    .letter-bottom{margin-top:35px;padding-top:18px;border-top:1px solid var(--line)}
    .letter-nav{display:flex;justify-content:space-between;align-items:center;margin-top:22px}
    .dots{display:flex;gap:8px}
    .dots button{width:7px;height:7px;border:0;border-radius:50%;background:#ead5de;padding:0}
    .dots button.active{background:var(--rose);transform:scale(1.4)}
    .sky{height:390px;position:relative;overflow:hidden;border-radius:24px;background:radial-gradient(ellipse at 50% 50%,#78536d,#342d43 75%);box-shadow:0 20px 50px #49354c22}
    .sky:before{content:'';position:absolute;inset:0;background-image:radial-gradient(#fff 1px,transparent 1px);background-size:37px 37px;opacity:.22}
    .sky-label{position:absolute;top:25px;left:28px;color:#f8dce7;font-size:10px;letter-spacing:2px;line-height:1.8}
    .sky-star{position:absolute;border:0;background:none;color:#ffe5ee;text-align:center;transform:translate(-50%,-50%)}
    .sky-star span{display:block;width:9px;height:9px;margin:auto;background:#fff;border-radius:50%;box-shadow:0 0 14px 5px #f9c8db;animation:glow 2s infinite alternate}
    .sky-star i{display:block;margin-top:9px;font:italic 12px 'Playfair Display';white-space:nowrap}
    @keyframes glow{to{box-shadow:0 0 22px 8px #f9c8db}}
    .sky-caption{position:absolute;bottom:22px;left:0;right:0;text-align:center;color:#f4d7e3;font-size:9px;letter-spacing:2px}
    .future{background:linear-gradient(140deg,#fff3f7,#fffafc);border-radius:30px;padding:60px 7%;text-align:center}
    .future h2{font:58px 'Playfair Display';color:var(--deep);margin:15px}
    .future-lead{max-width:570px;margin:0 auto 35px;color:var(--muted);line-height:1.9;font-size:13px}
    .wish-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:13px;max-width:700px;margin:auto}
    .wish-card{display:flex;align-items:center;gap:14px;text-align:left;padding:17px;background:#fff;border:1px solid var(--line);border-radius:14px}
    .wish-card span{font-size:10px;color:var(--pink)}
    .wish-card p{font:15px 'Playfair Display';color:var(--deep);margin:0}
    .countdown{text-align:center;padding:65px 15px}
    .countdown-grid{display:flex;justify-content:center;gap:clamp(12px,4vw,45px);margin:30px 0}
    .time strong{display:block;font:clamp(34px,6vw,58px) 'Playfair Display';color:var(--deep)}
    .time span{font-size:9px;letter-spacing:2px;color:var(--pink)}
    .countdown h2{font:38px 'Playfair Display';color:var(--deep);margin:15px}
    .countdown p{font-size:13px;color:var(--muted)}
    .footer{text-align:center;padding:45px 20px 55px;color:var(--muted);font-size:9px;letter-spacing:2px}
    .footer button{display:flex;align-items:center;gap:7px;margin:18px auto 0;border:0;background:none;color:var(--rose);font-size:10px;letter-spacing:1px}
    .modal-backdrop,.admin-overlay{position:fixed;inset:0;z-index:50;background:#3426339c;display:grid;place-items:center;padding:18px;backdrop-filter:blur(8px)}
    .modal{width:min(500px,100%);max-height:90vh;overflow:auto;background:white;border-radius:20px;padding:28px;position:relative}
    .modal img{width:100%;max-height:300px;object-fit:cover;border-radius:12px}
    .modal h3{font:30px 'Playfair Display';color:var(--deep)}
    .modal p{color:var(--muted);line-height:1.8}
    .close{position:absolute;right:12px;top:12px;border:0;background:#fff;border-radius:50%;padding:8px;color:var(--deep);z-index:2}
    .admin-panel{width:min(900px,100%);max-height:92vh;overflow:auto;background:#fff;border-radius:22px;padding:25px;box-shadow:0 25px 80px #261a243d}
    .admin-head{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid var(--line);padding-bottom:18px}
    .admin-head h2{font:32px 'Playfair Display';color:var(--deep);margin:5px 0}
    .admin-tabs{display:flex;gap:7px;overflow:auto;padding:18px 0}
    .admin-tabs button,.admin-actions button{border:1px solid var(--line);background:white;color:var(--deep);border-radius:25px;padding:9px 13px;font-size:11px;white-space:nowrap;display:inline-flex;align-items:center;gap:6px}
    .admin-tabs button.active{background:var(--deep);color:white}
    .admin-content{display:grid;gap:13px}
    .admin-card,.edit-card{padding:17px;border:1px solid var(--line);border-radius:14px;background:#fffafb}
    .admin-card h3{font:22px 'Playfair Display';color:var(--deep);margin:0 0 8px}
    .admin-card p,.hint{font-size:12px;line-height:1.7;color:var(--muted)}
    .stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
    .stats div{background:var(--soft);border-radius:12px;padding:15px}
    .stats span{display:block;font-size:9px;color:var(--muted);letter-spacing:1px}
    .stats b{font:27px 'Playfair Display';color:var(--deep)}
    .admin-actions{display:flex;gap:8px;flex-wrap:wrap}
    .edit-card{display:grid;gap:9px}
    .edit-card input,.edit-card textarea,.login input{width:100%;padding:11px 12px;border:1px solid var(--line);border-radius:9px;background:white;color:var(--ink);outline:none}
    .edit-card textarea{min-height:90px;resize:vertical}
    .edit-row{display:flex;justify-content:space-between;align-items:center;color:var(--rose);font-size:11px}
    .edit-row button,.remove{border:0;background:none;color:#b45c75;display:inline-flex;align-items:center;gap:5px}
    .upload{display:inline-flex;align-items:center;gap:8px;font-size:11px;color:var(--rose);cursor:pointer}
    .upload input{display:none}
    .thumb{width:100px;height:80px;object-fit:cover;border-radius:8px}
    .login{max-width:360px;margin:35px auto;text-align:center}
    .login h3{font:28px 'Playfair Display';color:var(--deep)}
    .login p{font-size:12px;color:var(--muted);line-height:1.7}
    .login input{margin:12px 0}
    .admin-save{display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);margin-top:18px;padding-top:16px;color:var(--muted);font-size:10px}
    .toast{position:fixed;z-index:80;bottom:22px;left:50%;transform:translateX(-50%);background:var(--deep);color:white;padding:12px 19px;border-radius:30px;font-size:12px;box-shadow:0 8px 25px #543c4830}
    @media(max-width:700px){.nav{height:66px;padding:0 5%}.nav-links{gap:10px}.nav-links button:not(.admin-trigger){display:none}.brand{font-size:19px}.hero h1{letter-spacing:-2px}.section{padding:75px 6%}.about-card{padding:28px 22px}.about-card p{font-size:17px}.gallery{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.polaroid{padding:8px 8px 15px}.polaroid b{font-size:16px}.letter-paper{padding:28px 23px;min-height:360px}.letter-paper h3{font-size:28px}.letter-body{font-size:14px}.sky{height:330px}.wish-grid{grid-template-columns:1fr}.future{padding:45px 20px}.future h2{font-size:47px}.admin-panel{padding:17px}.admin-save{gap:10px}.admin-save span{max-width:55%}}
    @media(max-width:380px){.gallery{grid-template-columns:1fr}.chapter-card{padding:24px}.countdown-grid{gap:12px}}
  `;

  return (
    <div className="app" id="home">
      <style>{css}</style>

      <nav className="nav">
        <button className="brand" onClick={() => goTo("home")}>ETERNALLY, IKE. ♡</button>
        <div className="nav-links">
          <button onClick={() => goTo("chapters")}>CHAPTERS</button>
          <button onClick={() => goTo("gallery")}>MEMORIES</button>
          <button onClick={() => goTo("letters")}>LETTERS</button>
          <button className="admin-trigger" onClick={() => setAdminOpen(true)}>
            <LockKeyhole size={12}/> ADMIN
          </button>
        </div>
      </nav>
      <main>
        <section className="hero" id="hero">
          <div className="hero-content">
            <span className="hero-eyebrow">
              {data.intro?.eyebrow || "A LITTLE CORNER OF MY UNIVERSE"}
            </span>

            <h1 className="hero-title">
              ETERNALLY,
              <span> IKE.</span>
              <span className="hero-heart">♡</span>
            </h1>

            <p className="hero-subtitle">
              {data.intro?.subtitle ||
                "Some stories are too beautiful to be left behind. This one is ours."}
            </p>

            <div className="hero-actions">
              <button
                className="primary-button"
                onClick={() => goTo("chapters")}
              >
                Explore Our Story
                <ArrowRight size={16} />
              </button>

              <button
                className="text-button"
                onClick={() => goTo("gallery")}
              >
                View Memories <span>↗</span>
              </button>
            </div>

            <div className="hero-caption">
              <span className="caption-line" />
              <span>MADE WITH LOVE, KEPT FOREVER</span>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-decoration hero-decoration-one">♡</div>
            <div className="hero-decoration hero-decoration-two">✳</div>

            <div className="hero-photo-frame">
              <div className="hero-photo">
                <span className="photo-placeholder">I & YOU</span>
              </div>
              <div className="hero-photo-label">
                <span>our little universe</span>
                <span>♡</span>
              </div>
            </div>

            <div className="hero-floating-note">
              <span>01 / FOREVER</span>
              <p>You're my favorite chapter.</p>
            </div>
          </div>

          <button
            className="hero-scroll"
            onClick={() => goTo("chapters")}
            aria-label="Scroll to chapters"
          >
            <span>SCROLL TO DISCOVER</span>
            <span className="scroll-line" />
          </button>
        </section>
