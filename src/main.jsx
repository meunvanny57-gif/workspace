import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";

import {
  Home,
  Users,
  Scale,
  MessageCircle,
  FileText,
  BriefcaseBusiness,
  Building2,
  Bell,
  Search,
  Menu,
  X,
  Globe2,
  ArrowRight,
  Clock3,
  Bookmark,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  LogOut
} from "lucide-react";

import Auth from "./Auth";
import { supabase } from "./supabase";
import "./style.css";

const copy = {
  en: {
    tagline: "Your Career. Your Rights. Your Future.",
    welcome: "Welcome to WORKSPACE",
    intro: "A place to understand your rights, grow your career, and connect with Cambodia's working community.",
    search: "Search jobs, questions, or topics...",
    community: "Community",
    law: "Labor Law AI",
    questions: "Questions",
    cv: "CV Builder",
    jobs: "Find Jobs",
    companies: "Companies",
    feed: "Community highlights",
    seeAll: "See all",
    latest: "Latest opportunities",
    viewJobs: "View jobs",
    ask: "Ask about your workplace rights",
    askHint: "Describe your question in Khmer or English...",
    askBtn: "Start a question",
    rights: "Know your rights",
    rightsText: "Explore clear, source-based information about Cambodia's labor rules.",
    browse: "Explore topics",
    post1: "Does anyone know how annual leave is calculated for employees in Cambodia?",
    post2: "Sharing a reminder: always keep a copy of your employment agreement and payslips.",
    hr: "HR Officer",
    marketing: "Marketing Executive",
    full: "Full-time",
    phnom: "Phnom Penh",
    greeting: "Good morning",
    navHome: "Home",
    navCommunity: "Community",
    navAsk: "Ask AI",
    navJobs: "Jobs",
    navProfile: "Profile",
    logout: "Sign out",
    demo: "Preview mode",
    demoText: "Some features are still under development."
  },

  km: {
    tagline: "អាជីពរបស់អ្នក។ សិទ្ធិរបស់អ្នក។ អនាគតរបស់អ្នក។",
    welcome: "សូមស្វាគមន៍មកកាន់ WORKSPACE",
    intro: "កន្លែងស្វែងយល់ពីសិទ្ធិការងារ អភិវឌ្ឍអាជីព និងភ្ជាប់ទំនាក់ទំនងជាមួយសហគមន៍អ្នកធ្វើការនៅកម្ពុជា។",
    search: "ស្វែងរកការងារ សំណួរ ឬប្រធានបទ...",
    community: "សហគមន៍",
    law: "AI ច្បាប់ការងារ",
    questions: "សំណួរ",
    cv: "បង្កើត CV",
    jobs: "ស្វែងរកការងារ",
    companies: "ក្រុមហ៊ុន",
    feed: "ព័ត៌មានពីសហគមន៍",
    seeAll: "មើលទាំងអស់",
    latest: "ឱកាសការងារថ្មីៗ",
    viewJobs: "មើលការងារ",
    ask: "សួរអំពីសិទ្ធិនៅកន្លែងធ្វើការ",
    askHint: "សរសេរសំណួរជាភាសាខ្មែរ ឬអង់គ្លេស...",
    askBtn: "ចាប់ផ្ដើមសួរ",
    rights: "ស្វែងយល់ពីសិទ្ធិរបស់អ្នក",
    rightsText: "ស្វែងរកព័ត៌មានងាយយល់ និងមានប្រភពយោងអំពីច្បាប់ការងារកម្ពុជា។",
    browse: "ស្វែងយល់ប្រធានបទ",
    post1: "តើមានអ្នកដឹងទេថា ការគណនាថ្ងៃឈប់សម្រាកប្រចាំឆ្នាំសម្រាប់បុគ្គលិកនៅកម្ពុជាធ្វើដូចម្ដេច?",
    post2: "សូមរំលឹក៖ គួររក្សាទុកច្បាប់ចម្លងកិច្ចសន្យាការងារ និងបង្កាន់ដៃប្រាក់ខែជានិច្ច។",
    hr: "មន្ត្រីធនធានមនុស្ស",
    marketing: "ប្រធានផ្នែកទីផ្សារ",
    full: "ពេញម៉ោង",
    phnom: "ភ្នំពេញ",
    greeting: "អរុណសួស្តី",
    navHome: "ទំព័រដើម",
    navCommunity: "សហគមន៍",
    navAsk: "សួរ AI",
    navJobs: "ការងារ",
    navProfile: "គណនី",
    logout: "ចាកចេញ",
    demo: "របៀបបង្ហាញ",
    demoText: "មុខងារមួយចំនួនកំពុងស្ថិតក្នុងដំណាក់កាលអភិវឌ្ឍ។"
  }
};

function App() {
  const [lang, setLang] = useState("en");
  const [active, setActive] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [session, setSession] = useState(null);
  const [checking, setChecking] = useState(true);

  const t = copy[lang];

  useEffect(() => {
    let mounted = true;

    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();

      if (mounted) {
        if (!error) {
          setSession(data.session);
        }

        setChecking(false);
      }
    };

    checkSession();

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const logout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setSession(null);
  };

  if (checking) {
    return (
      <div style={{ padding: 50, textAlign: "center" }}>
        Loading WORKSPACE...
      </div>
    );
  }

  if (!session) {
    return <Auth lang={lang} onLogin={() => {}} />;
  }

  const nav = [
    ["home", Home, t.navHome],
    ["community", Users, t.navCommunity],
    ["ask", Scale, t.navAsk],
    ["jobs", BriefcaseBusiness, t.navJobs],
    ["profile", Building2, t.navProfile]
  ];

  const features = [
    ["community", Users, t.community, "#eaf2ff"],
    ["law", Scale, t.law, "#eaf7f5"],
    ["questions", MessageCircle, t.questions, "#fff4e8"],
    ["cv", FileText, t.cv, "#f2edff"],
    ["jobs", BriefcaseBusiness, t.jobs, "#eaf7f5"],
    ["companies", Building2, t.companies, "#fff4e8"]
  ];

  return (
    <div className="app">

      <header className="topbar">

        <a
          className="brand"
          href="#home"
          onClick={() => setActive("home")}
        >
          <span className="brandmark">W</span>

          <span>
            WORKSPACE
            <small>{t.tagline}</small>
          </span>
        </a>

        <div className="top-actions">

          <label className="search">
            <Search size={17} />
            <input placeholder={t.search} />
          </label>

          <button
            className="lang"
            onClick={() => setLang(lang === "en" ? "km" : "en")}
          >
            <Globe2 size={17} />
            {lang.toUpperCase()}
          </button>

          <button className="icon-btn" aria-label="Notifications">
            <Bell size={19} />
          </button>

          <button
            className="icon-btn"
            onClick={logout}
            title={t.logout}
          >
            <LogOut size={19} />
          </button>

          <button
            className="menu-btn"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X /> : <Menu />}
          </button>

        </div>
      </header>

      <div className="layout">

        <aside className={`sidebar ${mobileOpen ? "show" : ""}`}>

          <div className="side-label">WORKSPACE</div>

          {nav.map(([id, Icon, label]) => (
            <button
              key={id}
              className={`nav-item ${active === id ? "selected" : ""}`}
              onClick={() => {
                setActive(id);
                setMobileOpen(false);
              }}
            >
              <Icon size={19} />
              {label}
            </button>
          ))}

          <div className="side-card">
            <ShieldCheck size={20} />

            <b>{t.rights}</b>

            <p>{t.rightsText}</p>

            <button onClick={() => setActive("ask")}>
              {t.browse}
              <ArrowRight size={15} />
            </button>
          </div>

          <div className="side-foot">
            Cambodia · Khmer / English
          </div>

        </aside>

        <main className="main">

          <div className="welcome">

            <div>

              <div className="eyebrow">
                {t.greeting} · WORKSPACE
              </div>

              <h1>{t.welcome}</h1>

              <p>{t.intro}</p>

              <small>{session.user.email}</small>

            </div>

            <div className="welcome-art">
              <div className="art-circle">W</div>
              <span>CAREER • RIGHTS • COMMUNITY</span>
            </div>

          </div>

          <section className="feature-grid">

            {features.map(([id, Icon, label, color]) => (
              <button
                key={id}
                className="feature"
                onClick={() => setActive(id)}
              >

                <span
                  className="feature-icon"
                  style={{ background: color }}
                >
                  <Icon size={22} />
                </span>

                <span>
                  <b>{label}</b>
                  <small>Connect and learn together</small>
                </span>

                <ChevronRight
                  className="feature-arrow"
                  size={18}
                />

              </button>
            ))}

          </section>

          <section className="content-grid">

            <div className="feed-column">

              <div className="section-head">

                <div>
                  <span className="eyebrow">
                    CONNECT & SHARE
                  </span>

                  <h2>{t.feed}</h2>
                </div>

                <button
                  className="text-btn"
                  onClick={() => setActive("community")}
                >
                  {t.seeAll}
                  <ArrowRight size={16} />
                </button>

              </div>

              <article className="post">

                <div className="post-head">

                  <div className="avatar">SM</div>

                  <div>
                    <b>Sophea M.</b>
                    <small>Community member · 2h</small>
                  </div>

                  <button className="more">•••</button>

                </div>

                <p>{t.post1}</p>

                <div className="post-tags">
                  <span>Labor rights</span>
                  <span>Discussion</span>
                </div>

                <div className="post-actions">
                  <button>
                    <MessageCircle size={16} /> 12
                  </button>

                  <button>
                    <Bookmark size={16} /> Save
                  </button>
                </div>

              </article>

              <article className="post">

                <div className="post-head">

                  <div className="avatar avatar-two">DK</div>

                  <div>
                    <b>Dara K.</b>
                    <small>Community member · 5h</small>
                  </div>

                  <button className="more">•••</button>

                </div>

                <p>{t.post2}</p>

                <div className="post-actions">
                  <button>
                    <MessageCircle size={16} /> 8
                  </button>

                  <button>
                    <Bookmark size={16} /> Save
                  </button>
                </div>

              </article>

            </div>

            <div className="right-column">

              <section className="ask-card">

                <div className="ask-title">

                  <span className="ask-icon">
                    <Sparkles size={18} />
                  </span>

                  <div>
                    <b>{t.law}</b>
                    <small>Khmer & English · Cambodia-focused</small>
                  </div>

                </div>

                <h3>{t.ask}</h3>

                <textarea
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder={t.askHint}
                />

                <button
                  className="primary-btn"
                  onClick={() => setActive("ask")}
                >
                  {t.askBtn}
                  <ArrowRight size={16} />
                </button>

                <p className="disclaimer">
                  AI information is not a substitute for legal advice.
                </p>

              </section>

              <section className="jobs-card">

                <div className="section-head compact">

                  <h3>{t.latest}</h3>

                  <button
                    className="text-btn"
                    onClick={() => setActive("jobs")}
                  >
                    {t.seeAll}
                  </button>

                </div>

                <div className="job">

                  <div className="company-icon">HR</div>

                  <div>
                    <b>{t.hr}</b>
                    <small>People & Culture · {t.phnom}</small>

                    <span>
                      <Clock3 size={13} />
                      {t.full}
                    </span>
                  </div>

                  <button className="save">
                    <Bookmark size={17} />
                  </button>

                </div>

                <div className="job">

                  <div className="company-icon blue">MK</div>

                  <div>
                    <b>{t.marketing}</b>
                    <small>Digital team · {t.phnom}</small>

                    <span>
                      <Clock3 size={13} />
                      {t.full}
                    </span>
                  </div>

                  <button className="save">
                    <Bookmark size={17} />
                  </button>

                </div>

                <button
                  className="outline-btn"
                  onClick={() => setActive("jobs")}
                >
                  {t.viewJobs}
                  <ArrowRight size={16} />
                </button>

              </section>

            </div>

          </section>

          <div className="notice">

            <Sparkles size={17} />

            <span>
              <b>{t.demo}:</b> {t.demoText}
            </span>

          </div>

          <footer>
            © 2026 WORKSPACE Cambodia

            <span>
              Built for careers, rights, and community.
            </span>
          </footer>

        </main>

      </div>

      <nav className="mobile-nav">

        {nav.map(([id, Icon, label]) => (
          <button
            key={id}
            className={active === id ? "active" : ""}
            onClick={() => setActive(id)}
          >
            <Icon size={19} />
            <small>{label}</small>
          </button>
        ))}

      </nav>

    </div>
  );
}

createRoot(document.getElementById("root")).render(<App />);
