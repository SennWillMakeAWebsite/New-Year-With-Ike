
import React, { useEffect, useMemo, useState } from "react";
import {
  AnimatePresence,
  motion
} from "framer-motion";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Camera,
  ChevronLeft,
  ChevronRight,
  Heart,
  Lock,
  LogOut,
  Moon,
  Plus,
  Save,
  Sparkles,
  Star,
  X
} from "lucide-react";
import { initialData } from "./data.js";

const ADMIN_PASSWORD = "ike2027";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 }
};

function App() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem("eternally-ike-data");
      return saved ? JSON.parse(saved) : initialData;
    } catch {
      return initialData;
    }
  });

  const [monthIndex, setMonthIndex] = useState(0);
  const [letterIndex, setLetterIndex] = useState(0);
  const [filter, setFilter] = useState("All");
  const [selectedMemory, setSelectedMemory] = useState(null);
  const [adminOpen, setAdminOpen] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [tab, setTab] = useState("Overview");
  const [toast, setToast] = useState("");

  useEffect(() => {
    localStorage.setItem("eternally-ike-data", JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const notify = (message) => setToast(message);

  const categories = useMemo(
    () => ["All", ...new Set(data.memories.map((m) => m.category))],
    [data.memories]
  );

  const filteredMemories =
    filter === "All"
      ? data.memories
      : data.memories.filter((m) => m.category === filter);

  const currentMonth = data.timeline[monthIndex];
  const currentLetter = data.letters[letterIndex];

  const countdown = useMemo(() => {
    const target = new Date("2027-01-01T00:00:00+07:00");
    const now = new Date();
    const diff = Math.max(0, target.getTime() - now.getTime());

    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor((diff / 3600000) % 24),
      mins: Math.floor((diff / 60000) % 60),
      secs: Math.floor((diff / 1000) % 60)
    };
  }, []);

  const updateTimeline = (index, field, value) => {
    setData((prev) => ({
      ...prev,
      timeline: prev.timeline.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const updateMemory = (index, field, value) => {
    setData((prev) => ({
      ...prev,
      memories: prev.memories.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const updateLetter = (index, field, value) => {
    setData((prev) => ({
      ...prev,
      letters: prev.letters.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleLogin = (e) => {
    e.preventDefault();

    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      setPassword("");
      notify("Welcome back.");
    } else {
      notify("Incorrect password.");
    }
  };

  const exportData = () => {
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
  };

  const importData = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const imported = JSON.parse(reader.result);
        if (!imported.timeline || !imported.memories) {
          throw new Error("Invalid data");
        }
        setData(imported);
        notify("Data imported successfully.");
      } catch {
        notify("Invalid backup file.");
      }
    };

    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="app-shell">

      {/* NAVIGATION */}
      <header className="topbar">
        <a className="brand" href="#home">
          <span className="brand-mark">E.</span>
          <span>ETERNALLY, IKE.</span>
        </a>

        <nav className="nav-links">
          <button onClick={() => document.getElementById("story")?.scrollIntoView({ behavior: "smooth" })}>Story</button>
          <button onClick={() => document.getElementById("gallery")?.scrollIntoView({ behavior: "smooth" })}>Memories</button>
          <button onClick={() => document.getElementById("letters")?.scrollIntoView({ behavior: "smooth" })}>Letters</button>
        </nav>

        <div className="top-actions">
          <button
            className="admin-link"
            onClick={() => setAdminOpen(true)}
          >
            <Lock size={13} /> Private access
          </button>
        </div>
      </header>

      {/* HERO */}
      <section className="hero" id="home">
        <div className="hero-glow glow-one" />
        <div className="hero-glow glow-two" />

        <div className="hero-stamp">
          <span>Made with</span>
          <Heart size={17} />
          <span>for you</span>
        </div>

        <motion.div
          className="hero-content"
          initial="hidden"
          animate="visible"
          variants={fadeUp}
          transition={{ duration: 0.9 }}
        >
          <div className="eyebrow">
            <span />
            {data.intro.eyebrow}
            <span />
          </div>

          <h1>
            ETERNALLY, <i>IKE.</i>
          </h1>

          <p>{data.intro.subtitle}</p>

          <button
            className="primary-button"
            onClick={() =>
              document.getElementById("story")?.scrollIntoView({
                behavior: "smooth"
              })
            }
          >
            {data.intro.button}
            <ArrowRight size={15} />
          </button>
        </motion.div>

        <div className="hero-foot">
          <span>A DIGITAL COLLECTION OF MOMENTS</span>
          <span>2026 — 2027</span>
        </div>

        <div
          className="scroll-cue"
          onClick={() =>
            document.getElementById("story")?.scrollIntoView({
              behavior: "smooth"
            })
          }
        >
          <ArrowDown size={13} /> SCROLL TO EXPLORE
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="intro-strip section-pad">
        <div className="section-kicker">
          A SMALL NOTE <span>♡</span>
        </div>

        <h2 className="statement">
          Some people become part of our story in ways
          <em> words can never fully explain.</em>
        </h2>

        <div className="signature">
          A little universe, made for you.
          <span>♡</span>
        </div>
      </section>

      {/* TIMELINE */}
      <section className="timeline-section section-pad" id="story">
        <div className="section-head">
          <div>
            <div className="section-kicker">CHAPTERS OF TIME</div>
            <h2>Our little <i>timeline.</i></h2>
          </div>
          <p>
            Twelve months.
            <br />
            Countless little moments.
          </p>
        </div>

        <div className="timeline-layout">
          <div className="month-list">
            {data.timeline.map((item, index) => (
              <button
                key={item.month}
                className={`month ${monthIndex === index ? "active" : ""}`}
                onClick={() => setMonthIndex(index)}
              >
                {item.month}
                <i>✦</i>
              </button>
            ))}
          </div>

          {currentMonth && (
            <AnimatePresence mode="wait">
              <motion.div
                className="chapter-card"
                key={monthIndex}
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.3 }}
              >
                <div className="chapter-image">
                  {currentMonth.image ? (
                    <img src={currentMonth.image} alt={currentMonth.title} />
                  ) : (
                    <div className="image-placeholder">
                      <span className="placeholder-orbit">✧</span>
                      <span>A MEMORY WILL LIVE HERE</span>
                      <small>{currentMonth.month} / 2026</small>
                    </div>
                  )}
                  <span className="chapter-number">
                    CHAPTER {String(monthIndex + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="chapter-copy">
                  <div className="chapter-date">
                    <CalendarDays size={13} />
                    {currentMonth.date}
                  </div>

                  <h3>{currentMonth.title}</h3>
                  <p>{currentMonth.text}</p>

                  <div className="chapter-controls">
                    <span>
                      {String(monthIndex + 1).padStart(2, "0")}
                      <i> / {String(data.timeline.length).padStart(2, "0")}</i>
                    </span>

                    <div>
                      <button
                        onClick={() =>
                          setMonthIndex((i) =>
                            (i - 1 + data.timeline.length) % data.timeline.length
                          )
                        }
                        aria-label="Previous month"
                      >
                        <ChevronLeft />
                      </button>
                      <button
                        onClick={() =>
                          setMonthIndex((i) =>
                            (i + 1) % data.timeline.length
                          )
                        }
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
