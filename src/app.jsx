import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown, ArrowLeft, ArrowRight, Heart, Lock, X, Plus,
  Trash2, ImagePlus, Download, Upload, Sparkles, Star,
  ChevronLeft, ChevronRight, Menu, PenLine, CalendarDays,
  Flower2, Eye, EyeOff, Save, LogOut
} from "lucide-react";
import "./style.css";

const KEY = "eternally-ike-v2";

const defaults = {
  timeline: [
    { date: "THE BEGINNING", title: "Where it all began", text: "Every beautiful story starts somewhere. This is where ours began.", image: "" },
    { date: "LITTLE MOMENTS", title: "The moments in between", text: "The ordinary moments became extraordinary because they were shared.", image: "" },
    { date: "STILL HERE", title: "Choosing the story", text: "Through every chapter, there is always something worth remembering.", image: "" }
  ],
  memories: [
    { title: "A little moment", date: "Our memory", caption: "A moment worth keeping.", category: "Moments", image: "" },
    { title: "Somewhere in time", date: "Our memory", caption: "One of those days.", category: "Days", image: "" },
    { title: "Just us", date: "Our memory", caption: "A memory that stays.", category: "Moments", image: "" }
  ],
  letters: [
    { title: "To Ike,", label: "A LETTER FOR YOU", body: "Dear Ike,\n\nThere are things that are difficult to put into words, but this little space is my attempt to keep them somewhere.\n\nThank you for being part of my story. I hope the days ahead bring us more moments worth remembering.\n\nWith love,\nSenn." },
    { title: "A note for the future", label: "SOMEDAY", body: "Dear future us,\n\nI hope we never forget the little things. The conversations, the laughter, the quiet moments, and all the small reasons to be grateful.\n\nMay we keep growing, learning, and making memories." }
  ],
  wishes: [
    "More days filled with laughter.",
    "More memories worth keeping.",
    "More courage to grow together.",
    "A future filled with good things."
  ],
  stars: [
    { x: 18, y: 30, label: "You" },
    { x: 38, y: 17, label: "Me" },
    { x: 57, y: 36, label: "Us" },
    { x: 78, y: 19, label: "Always" },
    { x: 83, y: 65, label: "Forever" },
    { x: 34, y: 72, label: "♡" },
    { x: 60, y: 78, label: "2027" }
  ]
};

const clone = value => JSON.parse(JSON.stringify(value));
const readData = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    return saved ? { ...clone(defaults), ...saved } : clone(defaults);
  } catch {
    return clone(defaults);
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 35 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] } }
};

function Reveal({ children, className = "" }) {
  return (
    <motion.div
      className={className}
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.15 }}
    >
      {children}
    </motion.div>
  );
}

function SectionHeading({ label, title, description }) {
  return (
    <Reveal className="section-heading">
      <span className="eyebrow">{label}</span>
      <h2>{title}</h2>
      {description && <p>{description}</p>}
    </Reveal>
  );
}

export default function App() {
  const [data, setData] = useState(readData);
  const [activeMemory, setActiveMemory] = useState(null);
  const [letterIndex, setLetterIndex] = useState(0);
  const [activeStar, setActiveStar] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState("Overview");
  const [toast, setToast] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [now, setNow] = useState(Date.now());
  const [wishInput, setWishInput] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(data));
    } catch {
      setToast("Browser storage is full. Export a backup.");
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

  useEffect(() => {
    const close = event => {
      if (event.key === "Escape") {
        setActiveMemory(null);
        setAdminOpen(false);
        setActiveStar(null);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);

  const notify = message => setToast(message);
  const update = (key, value) => setData(old => ({ ...old, [key]: value }));

  const goTo = id => {
    setMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const target = new Date("2027-01-01T00:00:00+07:00").getTime();
  const remaining = Math.max(0, target - now);
  const countdown = {
    days: Math.floor(remaining / 86400000),
    hours: Math.floor((remaining % 86400000) / 3600000),
    minutes: Math.floor((remaining % 3600000) / 60000),
    seconds: Math.floor((remaining % 60000) / 1000)
  };

  const currentLetter = data.letters[
    Math.min(letterIndex, Math.max(0, data.letters.length - 1))
  ];

  const addItem = key => {
    const templates = {
      timeline: { date: "NEW CHAPTER", title: "A new chapter", text: "Write your story here.", image: "" },
      memories: { title: "New memory", date: "A special day", caption: "Write a caption.", category: "Moments", image: "" },
      letters: { title: "A letter for you", label: "A NEW LETTER", body: "Dear Ike,\n\nWrite your letter here." },
      wishes: "A new wish for the future.",
      stars: { x: 50, y: 50, label: "New star" }
    };
    update(key, [...(data[key] || []), templates[key]]);
    notify("New item added");
  };

  const removeItem = (key, index) => {
    update(key, data[key].filter((_, i) => i !== index));
    notify("Item removed");
  };

  const editItem = (key, index, field, value) => {
    update(key, data[key].map((item, i) => {
      if (i !== index) return item;
      if (typeof item === "string") return value;
      return { ...item, [field]: value };
    }));
  };

  const uploadImage = (file, callback) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return notify("Choose an image file.");
    if (file.size > 2 * 1024 * 1024) return notify("Maximum image size is 2 MB.");
    const reader = new FileReader();
    reader.onload = () => callback(String(reader.result));
    reader.onerror = () => notify("Could not read image.");
    reader.readAsDataURL(file);
  };

  const exportBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "eternally-ike-backup.json";
    a.click();
    URL.revokeObjectURL(url);
    notify("Backup downloaded");
  };

  const importBackup = file => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        if (!parsed || typeof parsed !== "object") throw new Error();
        setData({ ...clone(defaults), ...parsed });
        notify("Backup restored");
      } catch {
        notify("Invalid backup file");
      }
    };
    reader.readAsText(file);
  };

  const login = event => {
    event.preventDefault();
    if (password === "ike2027") {
      setLoggedIn(true);
      setPassword("");
      notify("Admin access granted");
    } else {
      notify("Incorrect password");
    }
  };

  const addWish = event => {
    event.preventDefault();
    if (!wishInput.trim()) return;
    update("wishes", [...data.wishes, wishInput.trim()]);
    setWishInput("");
    notify("Wish added");
  };

  const navItems = [
    ["Story", "story"],
    ["Memories", "memories"],
    ["Letters", "letters"],
    ["Future", "future"]
  ];

  return (
    <div className="site-shell">
      <div className="grain" aria-hidden="true" />

      <header className="topbar">
        <button className="wordmark" onClick={() => goTo("home")}>
          E<span>.</span>I <i>♡</i>
        </button>

        <nav className={menuOpen ? "navigation open" : "navigation"}>
          {navItems.map(([label, id]) => (
            <button key={id} onClick={() => goTo(id)}>{label}</button>
          ))}
          <button className="nav-admin" onClick={() => setAdminOpen(true)}>
            <Lock size={13} /> Admin
          </button>
        </nav>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(value => !value)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? <X /> : <Menu />}
        </button>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <motion.div
            className="hero-sparkle sparkle-one"
            animate={{ rotate: 360, scale: [0.8, 1.2, 0.8] }}
            transition={{ duration: 9, repeat: Infinity, ease: "linear" }}
          >✳</motion.div>
          <motion.div
            className="hero-sparkle sparkle-two"
            animate={{ y: [0, -15, 0], rotate: [0, 15, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >♡</motion.div>

          <Reveal className="hero-copy">
            <span className="eyebrow hero-eyebrow">A DIGITAL LOVE LETTER · 2027</span>
            <h1>ETERNALLY<span>,</span><br /><em>IKE.</em></h1>
            <p className="hero-description">
              A little place for our memories, our words, and all the
              beautiful things still waiting to happen.
            </p>
            <div className="hero-buttons">
              <button className="button-primary" onClick={() => goTo("story")}>
                Explore our story <ArrowRight size={16} />
              </button>
              <button className="button-quiet" onClick={() => goTo("memories")}>
                The memories <ArrowDown size={15} />
              </button>
            </div>
            <div className="hero-signature">
              <span /> MADE WITH LOVE, KEPT WITH CARE
            </div>
          </Reveal>

          <motion.div
            className="hero-art"
            initial={{ opacity: 0, y: 45, rotate: 5 }}
            animate={{ opacity: 1, y: 0, rotate: -4 }}
            transition={{ duration: 1.1, delay: 0.25 }}
          >
            <div className="hero-art-back" />
            <div className="hero-polaroid">
              <div className="hero-photo">
                <div className="photo-sun" />
                <div className="photo-hill hill-one" />
                <div className="photo-hill hill-two" />
                <span>YOUR PHOTO HERE</span>
              </div>
              <p>somewhere in our universe ♡</p>
            </div>
            <motion.div
              className="floating-note"
              animate={{ y: [0, -8, 0], rotate: [3, 0, 3] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <Heart size={17} fill="currentColor" />
              <span>my favorite person</span>
            </motion.div>
            <div className="art-date">DEC 31<br /><b>2026</b></div>
          </motion.div>

          <button className="scroll-cue" onClick={() => goTo("story")}>
            SCROLL TO FEEL THE STORY <span />
          </button>
        </section>

        <section className="intro-strip">
          <span>ONE STORY</span><i>✳</i><span>TWO HEARTS</span><i>✳</i><span>ENDLESS CHAPTERS</span>
        </section>

        <section className="section story-section" id="story">
          <SectionHeading
            label="01 — OUR STORY"
            title={<>Every story has <em>a beginning.</em></>}
            description="A collection of chapters that make this story ours."
          />

          <div className="timeline">
            {data.timeline.map((item, index) => (
              <Reveal className="timeline-row" key={`${item.title}-${index}`}>
                <div className="timeline-marker">
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <i />
                </div>
                <div className="timeline-card">
                  <div className="timeline-copy">
                    <span className="eyebrow">{item.date}</span>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                  {item.image && <img src={item.image} alt={item.title} />}
                  <span className="timeline-heart">♡</span>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="section memories-section" id="memories">
          <SectionHeading
            label="02 — THE LITTLE THINGS"
            title={<>Moments we <em>keep.</em></>}
            description="Tiny pieces of time, saved in one little corner."
          />

          <div className="memory-grid">
            {data.memories.map((memory, index) => (
              <motion.button
                className={`memory-card memory-${index % 4}`}
                key={`${memory.title}-${index}`}
                onClick={() => setActiveMemory(memory)}
                whileHover={{ y: -9, rotate: index % 2 ? 1.5 : -1.5 }}
                whileTap={{ scale: 0.97 }}
              >
                <div className="memory-image">
                  {memory.image
                    ? <img src={memory.image} alt={memory.title} />
                    : <div className="memory-placeholder">
                        <Flower2 size={32} strokeWidth={1} />
                        <span>YOUR MEMORY</span>
                      </div>}
                  <span className="memory-open"><Eye size={15} /></span>
                </div>
                <div className="memory-caption">
                  <strong>{memory.title}</strong>
                  <span>{memory.date}</span>
                </div>
              </motion.button>
            ))}
          </div>
          <p className="gallery-hint"><Sparkles size={13} /> TAP A POLAROID TO OPEN THE MEMORY</p>
        </section>

        <section className="letter-section" id="letters">
          <div className="letter-decoration">♡</div>
          <SectionHeading
            label="03 — WORDS FROM THE HEART"
            title={<>Letters that <em>stay.</em></>}
            description="Some words deserve a place beyond the moment."
          />

          {currentLetter ? (
            <div className="letter-layout">
              <div className="letter-index">
                <span>THE LETTER COLLECTION</span>
                <strong>{String(letterIndex + 1).padStart(2, "0")}</strong>
                <i>—</i>
                <span>{String(data.letters.length).padStart(2, "0")}</span>
              </div>
              <AnimatePresence mode="wait">
                <motion.article
                  className="letter-paper"
                  key={letterIndex}
                  initial={{ opacity: 0, x: 25, rotate: 1 }}
                  animate={{ opacity: 1, x: 0, rotate: 0 }}
                  exit={{ opacity: 0, x: -25 }}
                  transition={{ duration: 0.35 }}
                >
                  <div className="letter-paper-top">
                    <span>{currentLetter.label}</span><Heart size={17} />
                  </div>
                  <h3>{currentLetter.title}</h3>
                  <p>{currentLetter.body}</p>
                  <div className="letter-paper-bottom">
                    <span>ALWAYS,</span><span>♡</span>
                  </div>
                </motion.article>
              </AnimatePresence>
              <div className="letter-controls">
                <button
                  disabled={letterIndex === 0}
                  onClick={() => setLetterIndex(i => i - 1)}
                  aria-label="Previous letter"
                ><ChevronLeft /></button>
                <span>{letterIndex + 1} / {data.letters.length}</span>
                <button
                  disabled={letterIndex >= data.letters.length - 1}
                  onClick={() => setLetterIndex(i => i + 1)}
                  aria-label="Next letter"
                ><ChevronRight /></button>
              </div>
            </div>
          ) : (
            <p className="empty-state">No letters yet. Add one from the admin panel.</p>
          )}
        </section>

        <section className="section constellation-section" id="constellation">
          <SectionHeading
            label="04 — WRITTEN IN THE STARS"
            title={<>Some things are <em>infinite.</em></>}
            description="Every little light holds a word. Tap a star to discover it."
          />
          <div className="constellation">
            <div className="constellation-label">OUR LITTLE UNIVERSE · 2027</div>
            <svg className="star-lines" viewBox="0 0 100 100" preserveAspectRatio="none">
              <polyline points={data.stars.map(s => `${s.x},${s.y}`).join(" ")} />
            </svg>
            {data.stars.map((star, index) => (
              <motion.button
                key={`${star.label}-${index}`}
                className="constellation-star"
                style={{ left: `${star.x}%`, top: `${star.y}%` }}
                onClick={() => setActiveStar(star)}
                animate={{ opacity: [0.55, 1, 0.55], scale: [0.85, 1.15, 0.85] }}
                transition={{ duration: 2 + index * 0.3, repeat: Infinity }}
                aria-label={`Star: ${star.label}`}
              >
                <span /><i>{star.label}</i>
              </motion.button>
            ))}
            <div className="constellation-bottom">CONNECTED BY LITTLE THINGS, HELD BY LOVE</div>
          </div>
        </section>

        <section className="future-section" id="future">
          <div className="future-glow" />
          <Reveal className="future-content">
            <span className="eyebrow">05 — WHAT COMES NEXT</span>
            <h2>To more days,<br /><em>with you.</em></h2>
            <p>Not every wish needs to be big. Sometimes the best ones are the simplest.</p>
            <div className="wish-list">
              {data.wishes.map((wish, index) => (
                <motion.div
                  className="wish-item"
                  key={`${wish}-${index}`}
                  initial={{ opacity: 0, x: -15 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                >
                  <span>♡</span><p>{wish}</p>
                </motion.div>
              ))}
            </div>
            <form className="wish-form" onSubmit={addWish}>
              <input
                value={wishInput}
                onChange={event => setWishInput(event.target.value)}
                placeholder="Add a little wish..."
                maxLength={120}
                aria-label="Add a wish"
              />
              <button type="submit" aria-label="Add wish"><Plus size={17} /></button>
            </form>
          </Reveal>
        </section>

        <section className="countdown-section">
          <span className="eyebrow">A NEW PAGE IS WAITING</span>
          <h2>Until the next chapter.</h2>
          <div className="countdown-grid">
            {Object.entries(countdown).map(([unit, value]) => (
              <div className="countdown-unit" key={unit}>
                <strong>{String(value).padStart(2, "0")}</strong>
                <span>{unit.toUpperCase()}</span>
              </div>
            ))}
          </div>
          <p>Whatevne-flex;align-items:center;gap:7px}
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
