
import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays,
  Camera, ChevronLeft, ChevronRight, Heart, LockKeyhole, LogOut,
  Menu, Plus, Save, Sparkles, Upload, X, Download, Trash2
} from "lucide-react";
import { initialData } from "./data";

const STORE = "eternally-ike-content-v1";
const ADMIN_KEY = "eternally-ike-admin-v1";
const PASS = "ike2027";

const readData = () => {
  try {
    return JSON.parse(localStorage.getItem(STORE)) || initialData;
  } catch {
    return initialData;
  }
};

const saveData = d => localStorage.setItem(STORE, JSON.stringify(d));

const scrollTo = id =>
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });

function App() {
  const [data, setData] = useState(readData);
  const [entered, setEntered] = useState(false);
  const [activeMonth, setActiveMonth] = useState(0);
  const [letter, setLetter] = useState(0);
  const [selected, setSelected] = useState(null);
  const [filter, setFilter] = useState("All");
  const [adminOpen, setAdminOpen] = useState(false);
  const [authed, setAuthed] = useState(
    sessionStorage.getItem(ADMIN_KEY) === "yes"
  );
  const [pass, setPass] = useState("");
  const [tab, setTab] = useState("Overview");
  const [toast, setToast] = useState("");
  const [now, setNow] = useState(Date.now());
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    saveData(data);
  }, [data]);

  const notify = message => {
    setToast(message);
    setTimeout(() => setToast(""), 2600);
  };

  const countdown = useMemo(() => {
    const target = new Date("2027-01-01T00:00:00+07:00").getTime();
    const diff = Math.max(0, target - now);

    return {
      days: Math.floor(diff / 86400000),
      hours: Math.floor(diff / 3600000) % 24,
      mins: Math.floor(diff / 60000) % 60,
      secs: Math.floor(diff / 1000) % 60,
      done: diff === 0
    };
  }, [now]);

  const categories = [
    "All",
    ...new Set(data.memories.map(m => m.category || "Unsorted"))
  ];

  const filtered = data.memories.filter(
    m => filter === "All" || (m.category || "Unsorted") === filter
  );

  const patchArray = (key, index, field, value) => {
    setData(d => ({
      ...d,
      [key]: d[key].map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const exportData = () => {
    const blob = new Blob(
      [JSON.stringify(data, null, 2)],
      { type: "application/json" }
    );

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "eternally-ike-content.json";
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importData = file => {
    const r = new FileReader();

    r.onload = () => {
      try {
        const parsed = JSON.parse(r.result);
        setData(parsed);
        notify("Content imported");
      } catch {
        notify("Invalid JSON file");
      }
    };

    r.readAsText(file);
  };

  const uploadImage = (file, callback) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      return notify("Please choose an image file");
    }

    if (file.size > 3 * 1024 * 1024) {
      return notify("Image must be under 3 MB");
    }

    const r = new FileReader();
    r.onload = () => callback(r.result);
    r.readAsDataURL(file);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <a
          className="brand"
          href="#top"
          onClick={e => {
            e.preventDefault();
            scrollTo("top");
          }}
        >
          <span className="brand-mark">e.</span>
          <span>ETERNALLY, IKE.</span>
        </a>

        <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
          {[
            ["Our 2026", "timeline"],
            ["Gallery", "gallery"],
            ["Letters", "letters"],
            ["Constellation", "constellation"],
            ["Dear 2027", "future"]
          ].map(([label, id]) => (
            <button
              key={id}
              onClick={() => {
                scrollTo(id);
                setMobileMenu(false);
              }}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="top-actions">
          <button
            className="icon-button"
            aria-label="Open menu"
            onClick={() => setMobileMenu(v => !v)}
          >
            <Menu size={19} />
          </button>

          <button
            className="admin-link"
            onClick={() => setAdminOpen(true)}
          >
            <LockKeyhole size={14} /> Admin
          </button>
        </div>
      </header>

      <main id="top">
        <section className="hero">
          <div className="hero-glow glow-one" />
          <div className="hero-glow glow-two" />

          <div className="hero-content">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="eyebrow"
            >
              <span />
              {data.intro.eyebrow}
              <span />
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.12 }}
            >
              {data.intro.title.split(",")[0]}
              <i>, IKE.</i>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.4 }}
            >
              {data.intro.subtitle}
            </motion.p>

            <motion.button
              className="primary-button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              onClick={() => {
                setEntered(true);
                scrollTo("timeline");
              }}
            >
              {entered ? "Continue the story" : data.intro.button}
              <ArrowUpRight size={16} />
            </motion.button>

            <div className="hero-foot">
              <span>AN OPEN LETTER TO TIME</span>
              <span>01 — 09 / A LITTLE UNIVERSE</span>
            </div>
          </div>

          <div className="hero-side-note">
            MADE OF MOMENTS <b>♡</b> KEPT WITH CARE
          </div>

          <div
            className="scroll-cue"
            onClick={() => scrollTo("timeline")}
          >
            <span>SCROLL TO EXPLORE</span>
            <ArrowDown size={15} />
          </div>

          <div className="hero-stamp">
            <Heart size={18} />
            <span>
              for the
              <br />
              days ahead
            </span>
          </div>
        </section>

        <section className="intro-strip section-pad">
          <div className="section-kicker">
            A NOTE BEFORE WE BEGIN <span>✳</span>
          </div>

          <p className="statement">
            Not every moment needs to be <em>loud</em> to be unforgettable.
            Some live quietly in the heart, becoming little pieces of a
            story we never want to lose.
          </p>

          <div className="signature">
            A little place for us <span>♡</span>
          </div>
        </section>

        <section id="timeline" className="timeline-section section-pad">
          <div className="section-head">
            <div>
              <div className="section-kicker">
                CHAPTER 01 / THE YEAR IN LITTLE PIECES
              </div>
              <h2>
                Our <i>2026.</i>
              </h2>
            </div>

            <p>
              Twelve months. Countless little details.
              <br />
              One year to look back on.
            </p>
          </div>

          <div className="timeline-layout">
            <div className="month-list">
              {data.timeline.map((m, i) => (
                <button
                  key={m.month}
                  className={activeMonth === i ? "month active" : "month"}
                  onClick={() => setActiveMonth(i)}
                >
                  <span>{m.month}</span>
                  <i>{String(i + 1).padStart(2, "0")}</i>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.article
                key={activeMonth}
                className="chapter-card"
                initial={{ opacity: 0, x: 18 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -18 }}
                transition={{ duration: 0.28 }}
              >
                <div className="chapter-image">
                  {data.timeline[activeMonth].image ? (
                    <img
                      src={data.timeline[activeMonth].image}
                      alt={data.timeline[activeMonth].title}
                    />
                  ) : (
                    <div className="image-placeholder">
                      <span className="placeholder-orbit">✳</span>
                      <span>
                        YOUR MEMORY
                        <br />
                        GOES HERE
                      </span>
                      <small>{data.timeline[activeMonth].date}</small>
                    </div>
                  )}

                  <span className="chapter-number">
                    CHAPTER {String(activeMonth + 1).padStart(2, "0")}
                  </span>
                </div>

                <div className="chapter-copy">
                  <span className="chapter-date">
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
    <AnimatePresence>{toast&&<motion.div className="toast" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opaci
