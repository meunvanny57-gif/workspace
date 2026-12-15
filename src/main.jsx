import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";

import {
  Home,
  Users,
  BriefcaseBusiness,
  Scale,
  FileText,
  Bell,
  LogOut,
  Globe,
  Menu,
  X,
  User,
  ArrowRight,
  Sparkles,
  Search,
  MessageCircle,
  Heart,
  MapPin,
  Clock,
  Bookmark,
  Bot,
  ShieldCheck,
  Send,
  ChevronRight,
  CheckCheck,
  RefreshCw
} from "lucide-react";

import Auth from "./Auth";
import Community from "./Community";
import Profile from "./Profile";
import { supabase } from "./supabase";

import "./style.css";

const translations = {
  en: {
    home: "Home",
    community: "Community",
    jobs: "Find Jobs",
    labor: "Labor Rights AI",
    cv: "CV Builder",
    notifications: "Notifications",
    profile: "Profile",

    welcome: "Your Career. Your Rights. Your Future.",
    subtitle:
      "Build your career, understand your rights, and connect with opportunities in Cambodia.",

    menu: "MENU",
    explore: "Explore Workspace",

    communityDesc: "Connect with professionals",
    jobsDesc: "Discover career opportunities",
    laborDesc: "Understand your labor rights",
    cvDesc: "Create your professional CV",

    communityTitle: "Community Feed",
    communitySubtitle: "Connect, share and grow together.",
    viewAll: "View All",

    askTitle: "Ask Labor Rights AI",
    askSubtitle: "Your Cambodia labor law assistant",
    askQuestion: "What would you like to know?",
    askPlaceholder: "Ask about salary, working hours, leave...",
    askButton: "Ask AI Assistant",

    jobsTitle: "Latest Job Opportunities",
    jobsSubtitle: "Explore opportunities in Cambodia",
    viewJobs: "View All Jobs",

    location: "Phnom Penh",
    fullTime: "Full-time",

    notice:
      "WORKSPACE provides general information about Cambodian labor rights. For official legal advice, please consult the relevant authorities.",

    comingSoon: "Coming Soon",
    logout: "Sign Out",
    search: "Search jobs, people...",

    footer: "Your Career. Your Rights. Your Future.",

    post1:
      "Welcome to WORKSPACE Cambodia! A place to connect with professionals, share knowledge and discover new opportunities.",

    post2:
      "What skills do you think are most important for young professionals in Cambodia today?",

    job1: "Marketing Executive",
    job2: "Customer Service Officer",

    company1: "Cambodia Digital",
    company2: "Global Solutions",

    mobileHome: "Home",
    mobileCommunity: "Community",
    mobileAskAI: "Ask AI",
    mobileJobs: "Jobs",
    mobileProfile: "Profile",

    markAll: "Mark all as read",
    noNotifications: "You're all caught up!",
    loading: "Loading notifications...",
    justNow: "Just now",
    unread: "unread",
    refresh: "Refresh"
  },

  km: {
    home: "ទំព័រដើម",
    community: "សហគមន៍",
    jobs: "ស្វែងរកការងារ",
    labor: "AI ច្បាប់ការងារ",
    cv: "បង្កើត CV",
    notifications: "ការជូនដំណឹង",
    profile: "ប្រវត្តិរូប",

    welcome: "អាជីពរបស់អ្នក។ សិទ្ធិរបស់អ្នក។ អនាគតរបស់អ្នក។",

    subtitle:
      "អភិវឌ្ឍអាជីព ស្វែងយល់ពីសិទ្ធិការងារ និងស្វែងរកឱកាសថ្មីៗនៅកម្ពុជា។",

    menu: "ម៉ឺនុយ",
    explore: "ស្វែងយល់ពី WORKSPACE",

    communityDesc: "ភ្ជាប់ទំនាក់ទំនងជាមួយអ្នកជំនាញ",
    jobsDesc: "ស្វែងរកឱកាសការងារថ្មីៗ",
    laborDesc: "ស្វែងយល់ពីសិទ្ធិការងាររបស់អ្នក",
    cvDesc: "បង្កើតប្រវត្តិរូបការងាររបស់អ្នក",

    communityTitle: "ព័ត៌មានសហគមន៍",
    communitySubtitle: "ភ្ជាប់ទំនាក់ទំនង ចែករំលែក និងរីកចម្រើនជាមួយគ្នា។",
    viewAll: "មើលទាំងអស់",

    askTitle: "សួរ AI អំពីសិទ្ធិការងារ",
    askSubtitle: "ជំនួយការច្បាប់ការងារកម្ពុជា",
    askQuestion: "តើអ្នកចង់ដឹងអំពីអ្វី?",
    askPlaceholder: "សួរអំពីប្រាក់ខែ ម៉ោងធ្វើការ ថ្ងៃឈប់សម្រាក...",
    askButton: "សួរ AI",

    jobsTitle: "ឱកាសការងារថ្មីៗ",
    jobsSubtitle: "ស្វែងរកឱកាសការងារនៅកម្ពុជា",
    viewJobs: "មើលការងារទាំងអស់",

    location: "ភ្នំពេញ",
    fullTime: "ពេញម៉ោង",

    notice:
      "WORKSPACE ផ្ដល់ព័ត៌មានទូទៅអំពីសិទ្ធិការងារនៅកម្ពុជា។ សម្រាប់ការប្រឹក្សាផ្លូវច្បាប់ សូមទាក់ទងស្ថាប័នមានសមត្ថកិច្ច។",

    comingSoon: "នឹងមានក្នុងពេលឆាប់ៗនេះ",
    logout: "ចាកចេញ",
    search: "ស្វែងរកការងារ និងមនុស្ស...",

    footer: "អាជីពរបស់អ្នក។ សិទ្ធិរបស់អ្នក។ អនាគតរបស់អ្នក។",

    post1:
      "សូមស្វាគមន៍មកកាន់ WORKSPACE Cambodia! កន្លែងសម្រាប់ភ្ជាប់ទំនាក់ទំនង ចែករំលែកចំណេះដឹង និងស្វែងរកឱកាសថ្មីៗ។",

    post2:
      "តើអ្នកគិតថាជំនាញអ្វីខ្លះដែលសំខាន់សម្រាប់យុវជនដែលកំពុងចាប់ផ្ដើមអាជីពនៅកម្ពុជានាពេលបច្ចុប្បន្ន?",

    job1: "បុគ្គលិកទីផ្សារ",
    job2: "បុគ្គលិកសេវាអតិថិជន",

    company1: "Cambodia Digital",
    company2: "Global Solutions",

    mobileHome: "ទំព័រដើម",
    mobileCommunity: "សហគមន៍",
    mobileAskAI: "សួរ AI",
    mobileJobs: "ការងារ",
    mobileProfile: "គណនី",

    markAll: "អានទាំងអស់",
    noNotifications: "មិនមានការជូនដំណឹងថ្មីទេ!",
    loading: "កំពុងផ្ទុកការជូនដំណឹង...",
    justNow: "ទើបតែនេះ",
    unread: "មិនទាន់អាន",
    refresh: "ផ្ទុកឡើងវិញ"
  }
};

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  const [lang, setLang] = useState("en");
  const [active, setActive] = useState("home");

  const [mobileMenu, setMobileMenu] = useState(false);
  const [question, setQuestion] = useState("");

  const [notifications, setNotifications] = useState([]);
  const [notificationLoading, setNotificationLoading] = useState(false);
  const [notificationOpen, setNotificationOpen] = useState(false);

  const notificationRef = useRef(null);

  const t = translations[lang];

  const unreadCount = notifications.filter(
    item => !item.is_read
  ).length;

  // =====================================
  // AUTHENTICATION
  // =====================================

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;

      if (error) {
        console.error(error.message);
      }

      setSession(data?.session ?? null);
      setLoading(false);
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
      setLoading(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // =====================================
  // NOTIFICATION SYSTEM
  // =====================================

  const loadNotifications = async (silent = false) => {
    if (!session?.user?.id) return;

    if (!silent) {
      setNotificationLoading(true);
    }

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      console.error("Notification error:", error.message);
      setNotificationLoading(false);
      return;
    }

    const items = data || [];

    const actorIds = [
      ...new Set(
        items
          .map(item => item.actor_id)
          .filter(Boolean)
      )
    ];

    let profileMap = {};

    if (actorIds.length > 0) {
      const { data: profiles, error: profileError } =
        await supabase
          .from("profiles")
          .select("id,display_name,avatar_url")
          .in("id", actorIds);

      if (!profileError) {
        profileMap = Object.fromEntries(
          (profiles || []).map(profile => [
            profile.id,
            profile
          ])
        );
      }
    }

    setNotifications(
      items.map(item => ({
        ...item,
        actor: profileMap[item.actor_id] || null
      }))
    );

    setNotificationLoading(false);
  };

  useEffect(() => {
    if (!session?.user?.id) {
      setNotifications([]);
      return;
    }

    loadNotifications();

    const timer = setInterval(() => {
      loadNotifications(true);
    }, 30000);

    return () => clearInterval(timer);
  }, [session?.user?.id]);

  // =====================================
  // CLOSE NOTIFICATION PANEL
  // =====================================

  useEffect(() => {
    const handleOutside = event => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("touchstart", handleOutside);

    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("touchstart", handleOutside);
    };
  }, []);

  // =====================================
  // MARK AS READ
  // =====================================

  const markAsRead = async notificationId => {
    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notificationId)
      .eq("user_id", session.user.id);

    if (error) {
      alert(error.message);
      return false;
    }

    setNotifications(prev =>
      prev.map(item =>
        item.id === notificationId
          ? { ...item, is_read: true }
          : item
      )
    );

    return true;
  };

  const markAllAsRead = async () => {
    if (!unreadCount) return;

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", session.user.id)
      .eq("is_read", false);

    if (error) {
      alert(error.message);
      return;
    }

    setNotifications(prev =>
      prev.map(item => ({
        ...item,
        is_read: true
      }))
    );
  };

  const openNotification = async item => {
    if (!item.is_read) {
      await markAsRead(item.id);
    }

    setNotificationOpen(false);

    if (
      item.notification_type === "like" ||
      item.notification_type === "comment" ||
      item.notification_type === "follow"
    ) {
      setActive("community");
      return;
    }

    if (
      item.notification_type === "connection_request" ||
      item.notification_type === "connection_accepted"
    ) {
      setActive("notifications");
    }
  };

  // =====================================
  // LOGOUT
  // =====================================

  const handleLogout = async () => {
    const confirmed = window.confirm(
      lang === "km"
        ? "តើអ្នកប្រាកដថាចង់ចាកចេញមែនទេ?"
        : "Are you sure you want to sign out?"
    );

    if (!confirmed) return;

    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    setSession(null);
    setNotifications([]);
    setNotificationOpen(false);
    setActive("home");
  };

  // =====================================
  // NAVIGATION
  // =====================================

  const navigation = [
    { id: "home", label: t.home, icon: Home },
    { id: "community", label: t.community, icon: Users },
    { id: "jobs", label: t.jobs, icon: BriefcaseBusiness },
    { id: "labor", label: t.labor, icon: Scale },
    { id: "cv", label: t.cv, icon: FileText },
    { id: "notifications", label: t.notifications, icon: Bell },
    { id: "profile", label: t.profile, icon: User }
  ];

  const features = [
    {
      id: "community",
      title: t.community,
      desc: t.communityDesc,
      icon: Users,
      color: "#e8f0fb"
    },
    {
      id: "jobs",
      title: t.jobs,
      desc: t.jobsDesc,
      icon: BriefcaseBusiness,
      color: "#e5f4ef"
    },
    {
      id: "labor",
      title: t.labor,
      desc: t.laborDesc,
      icon: Scale,
      color: "#fff3e5"
    },
    {
      id: "cv",
      title: t.cv,
      desc: t.cvDesc,
      icon: FileText,
      color: "#f0eafd"
    }
  ];

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <div className="auth-overlay">
        <div className="auth-card">
          <div className="auth-logo">W</div>
          <h2>WORKSPACE</h2>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  // =====================================
  // LOGIN
  // =====================================

  if (!session) {
    return (
      <Auth
        lang={lang}
        onLogin={() => setActive("home")}
      />
    );
  }

  const metadata = session.user?.user_metadata || {};

  const displayName =
    metadata.full_name ||
    metadata.name ||
    session.user?.email?.split("@")[0] ||
    "Workspace User";

  // =====================================
  // NOTIFICATION HELPERS
  // =====================================

  const notificationIcon = type => {
    if (type === "like") return <Heart size={17} />;
    if (type === "comment") return <MessageCircle size={17} />;
    if (type === "follow") return <Users size={17} />;

    if (type === "connection_request") {
      return <User size={17} />;
    }

    if (type === "connection_accepted") {
      return <CheckCheck size={17} />;
    }

    return <Bell size={17} />;
  };

  const notificationTitle = item => {
    const actorName =
      item.actor?.display_name ||
      (lang === "km" ? "អ្នកប្រើប្រាស់ម្នាក់" : "Someone");

    const messages = {
      like:
        lang === "km"
          ? `${actorName} បាន Like Post របស់អ្នក`
          : `${actorName} liked your post`,

      comment:
        lang === "km"
          ? `${actorName} បាន Comment លើ Post របស់អ្នក`
          : `${actorName} commented on your post`,

      follow:
        lang === "km"
          ? `${actorName} បាន Follow អ្នក`
          : `${actorName} started following you`,

      connection_request:
        lang === "km"
          ? `${actorName} បានផ្ញើសំណើ Connect`
          : `${actorName} sent you a connection request`,

      connection_accepted:
        lang === "km"
          ? `${actorName} បានទទួលយក Connection របស់អ្នក`
          : `${actorName} accepted your connection`
    };

    return (
      messages[item.notification_type] ||
      item.message ||
      item.title
    );
  };

  const timeAgo = date => {
    const seconds = Math.floor(
      (Date.now() - new Date(date).getTime()) / 1000
    );

    if (seconds < 60) return t.justNow;

    if (seconds < 3600) {
      return lang === "km"
        ? `${Math.floor(seconds / 60)} នាទីមុន`
        : `${Math.floor(seconds / 60)}m ago`;
    }

    if (seconds < 86400) {
      return lang === "km"
        ? `${Math.floor(seconds / 3600)} ម៉ោងមុន`
        : `${Math.floor(seconds / 3600)}h ago`;
    }

    return new Date(date).toLocaleDateString(
      lang === "km" ? "km-KH" : "en-US"
    );
  };

  // =====================================
  // MAIN APP
  // =====================================

  return (
    <div className={`app ${lang === "km" ? "khmer-mode" : "english-mode"}`}>

      {/* TOPBAR */}

      <header className="topbar">

        <div className="brand">
          <div className="brandmark">W</div>

          <div>
            WORKSPACE
            <small>Cambodia</small>
          </div>
        </div>

        <div className="top-actions">

          <div className="search">
            <Search size={16} />
            <input placeholder={t.search} />
          </div>

          <button
            className="lang"
            onClick={() =>
              setLang(lang === "en" ? "km" : "en")
            }
          >
            <Globe size={16} />
            {lang === "en" ? "KH" : "EN"}
          </button>

          {/* NOTIFICATION BUTTON */}

          <div
            className="notification-wrapper"
            ref={notificationRef}
          >

            <button
              className={`icon-btn notification-trigger ${
                notificationOpen ? "notification-active" : ""
              }`}
              onClick={() => {
                setNotificationOpen(prev => !prev);

                if (!notificationOpen) {
                  loadNotifications();
                }
              }}
              aria-label="Notifications"
              aria-expanded={notificationOpen}
            >
              <Bell size={18} />

              {unreadCount > 0 && (
                <span className="notification-badge">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>

            {notificationOpen && (
              <div className="notification-panel">

                <div className="notification-header">
                  <div>
                    <h3>{t.notifications}</h3>

                    <small>
                      {unreadCount} {t.unread}
                    </small>
                  </div>

                  <button
                    className="notification-refresh"
                    onClick={() => loadNotifications()}
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>

                {unreadCount > 0 && (
                  <button
                    className="mark-all-btn"
                    onClick={markAllAsRead}
                  >
                    <CheckCheck size={14} />
                    {t.markAll}
                  </button>
                )}

                <div className="notification-list">

                  {notificationLoading ? (
                    <div className="notification-empty">
                      {t.loading}
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="notification-empty">
                      <Bell size={28} />
                      <p>{t.noNotifications}</p>
                    </div>
                  ) : (
                    notifications.map(item => (
                      <button
                        key={item.id}
                        className={`notification-item ${
                          !item.is_read ? "unread" : ""
                        }`}
                        onClick={() => openNotification(item)}
                      >
                        <div
                          className={`notification-icon type-${
                            item.notification_type || "default"
                          }`}
                        >
                          {notificationIcon(item.notification_type)}
                        </div>

                        <div className="notification-content">
                          <b>{notificationTitle(item)}</b>
                          <small>{timeAgo(item.created_at)}</small>
                        </div>

                        {!item.is_read && (
                          <span className="notification-dot" />
                        )}
                      </button>
                    ))
                  )}

                </div>

                <button
                  className="notification-footer"
                  onClick={() => {
                    setNotificationOpen(false);
                    setActive("notifications");
                  }}
                >
                  {t.viewAll}
                  <ArrowRight size={14} />
                </button>

              </div>
            )}

          </div>

          <button
            className="menu-btn"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X size={19} /> : <Menu size={19} />}
          </button>

        </div>
      </header>

      {/* LAYOUT */}

      <div className="layout">

        {/* SIDEBAR */}

        <aside className={`sidebar ${mobileMenu ? "show" : ""}`}>

          <div className="side-label">{t.menu}</div>

          {navigation.map(item => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${
                  active === item.id ? "selected" : ""
                }`}
                onClick={() => {
                  setActive(item.id);
                  setMobileMenu(false);
                }}
              >
                <Icon size={18} />
                {item.label}

                {item.id === "notifications" &&
                  unreadCount > 0 && (
                    <span className="sidebar-notification-count">
                      {unreadCount > 99 ? "99+" : unreadCount}
                    </span>
                  )}
              </button>
            );
          })}

          <div className="side-card">
            <ShieldCheck size={25} />

            <b>{t.labor}</b>
            <p>{t.laborDesc}</p>

            <button onClick={() => setActive("labor")}>
              {t.explore}
              <ArrowRight size={13} />
            </button>
          </div>

          <div className="side-foot">
            <User size={14} />
            {" "}{displayName}

            <button
              className="sidebar-logout"
              onClick={handleLogout}
            >
              <LogOut size={14} />
              {t.logout}
            </button>
          </div>

        </aside>

        {/* MAIN */}

        <main className="main">

          {/* HOME */}

          {active === "home" && (
            <>

              <section className="welcome">

                <div>
                  <div className="eyebrow">
                    <Sparkles size={13} />
                    {" "}WORKSPACE CAMBODIA
                  </div>

                  <h1>{t.welcome}</h1>
                  <p>{t.subtitle}</p>
                </div>

                <div className="welcome-art">
                  <div className="art-circle">W</div>
                  <span>CAREER • RIGHTS • FUTURE</span>
                </div>

              </section>

              {/* FEATURES */}

              <section className="feature-grid">

                {features.map(feature => {
                  const Icon = feature.icon;

                  return (
                    <button
                      key={feature.id}
                      className="feature"
                      onClick={() => setActive(feature.id)}
                    >
                      <div
                        className="feature-icon"
                        style={{ background: feature.color }}
                      >
                        <Icon size={20} />
                      </div>

                      <div>
                        <b>{feature.title}</b>
                        <small>{feature.desc}</small>
                      </div>

                      <ChevronRight
                        size={16}
                        className="feature-arrow"
                      />
                    </button>
                  );
                })}

              </section>

              {/* CONTENT GRID */}

              <div className="content-grid">

                <section>

                  <div className="section-head">

                    <div>
                      <div className="eyebrow">CONNECT & GROW</div>
                      <h2>{t.communityTitle}</h2>
                    </div>

                    <button
                      className="text-btn"
                      onClick={() => setActive("community")}
                    >
                      {t.viewAll}
                      <ArrowRight size={14} />
                    </button>

                  </div>

                  <article className="post">

                    <div className="post-head">
                      <div className="avatar">W</div>

                      <div>
                        <b>WORKSPACE Cambodia</b>
                        <small>Official Community</small>
                      </div>
                    </div>

                    <p>{t.post1}</p>

                    <div className="post-tags">
                      <span>#WORKSPACE</span>
                      <span>#Cambodia</span>
                      <span>#Career</span>
                    </div>

                    <div className="post-actions">
                      <button onClick={() => setActive("community")}>
                        <Heart size={15} />
                        Like
                      </button>

                      <button onClick={() => setActive("community")}>
                        <MessageCircle size={15} />
                        Comment
                      </button>
                    </div>

                  </article>

                  <article className="post">

                    <div className="post-head">
                      <div className="avatar avatar-two">C</div>

                      <div>
                        <b>Career Discussion</b>
                        <small>Community Question</small>
                      </div>
                    </div>

                    <p>{t.post2}</p>

                    <div className="post-actions">
                      <button onClick={() => setActive("community")}>
                        <Heart size={15} />
                        Like
                      </button>

                      <button onClick={() => setActive("community")}>
                        <MessageCircle size={15} />
                        Comment
                      </button>
                    </div>

                  </article>

                </section>

                {/* RIGHT COLUMN */}

                <section className="right-column">

                  <div className="ask-card">

                    <div className="ask-title">

                      <div className="ask-icon">
                        <Bot size={19} />
                      </div>

                      <div>
                        <b>{t.askTitle}</b>
                        <small>{t.askSubtitle}</small>
                      </div>

                    </div>

                    <h3>{t.askQuestion}</h3>

                    <textarea
                      value={question}
                      onChange={e => setQuestion(e.target.value)}
                      placeholder={t.askPlaceholder}
                    />

                    <button
                      className="primary-btn"
                      onClick={() => {
                        if (!question.trim()) return;
                        setActive("labor");
                      }}
                    >
                      <Send size={14} />
                      {t.askButton}
                    </button>

                    <p className="disclaimer">
                      General information only. Not legal advice.
                    </p>

                  </div>

                  {/* JOBS */}

                  <div className="jobs-card">

                    <div className="section-head compact">
                      <h3>{t.jobsTitle}</h3>
                    </div>

                    <div className="job">

                      <div className="company-icon">CD</div>

                      <div>
                        <b>{t.job1}</b>
                        <small>{t.company1}</small>

                        <span>
                          <MapPin size={11} />
                          {t.location}
                          <Clock size={11} />
                          {t.fullTime}
                        </span>
                      </div>

                      <button
                        className="save"
                        onClick={() => setActive("jobs")}
                      >
                        <Bookmark size={16} />
                      </button>

                    </div>

                    <div className="job">

                      <div className="company-icon blue">GS</div>

                      <div>
                        <b>{t.job2}</b>
                        <small>{t.company2}</small>

                        <span>
                          <MapPin size={11} />
                          {t.location}
                          <Clock size={11} />
                          {t.fullTime}
                        </span>
                      </div>

                      <button
                        className="save"
                        onClick={() => setActive("jobs")}
                      >
                        <Bookmark size={16} />
                      </button>

                    </div>

                    <button
                      className="outline-btn"
                      onClick={() => setActive("jobs")}
                    >
                      {t.viewJobs}
                      <ArrowRight size={14} />
                    </button>

                  </div>

                </section>

              </div>

              <div className="notice">
                <ShieldCheck size={17} />
                <span>{t.notice}</span>
              </div>

              <footer>
                <span>© 2026 WORKSPACE Cambodia</span>
                <span>{t.footer}</span>
              </footer>

            </>
          )}

          {/* COMMUNITY */}

          {active === "community" && (
            <Community
              session={session}
              lang={lang}
            />
          )}

          {/* PROFILE */}

          {active === "profile" && (
            <Profile
              session={session}
              lang={lang}
            />
          )}

          {/* NOTIFICATIONS */}

          {active === "notifications" && (
            <section className="full-notifications">

              <div className="section-head">

                <div>
                  <div className="eyebrow">WORKSPACE</div>
                  <h2>{t.notifications}</h2>
                </div>

                <button
                  className="text-btn"
                  onClick={() => loadNotifications()}
                >
                  <RefreshCw size={15} />
                  {t.refresh}
                </button>

              </div>

              {unreadCount > 0 && (
                <button
                  className="mark-all-btn"
                  onClick={markAllAsRead}
                >
                  <CheckCheck size={15} />
                  {t.markAll}
                </button>
              )}

              {notificationLoading ? (
                <div className="notification-empty full">
                  {t.loading}
                </div>
              ) : notifications.length === 0 ? (
                <div className="notification-empty full">
                  <Bell size={32} />
                  <p>{t.noNotifications}</p>
                </div>
              ) : (
                notifications.map(item => (
                  <button
                    key={item.id}
                    className={`notification-item full-item ${
                      !item.is_read ? "unread" : ""
                    }`}
                    onClick={() => openNotification(item)}
                  >
                    <div
                      className={`notification-icon type-${
                        item.notification_type || "default"
                      }`}
                    >
                      {notificationIcon(item.notification_type)}
                    </div>

                    <div className="notification-content">
                      <b>{notificationTitle(item)}</b>
                      <small>{timeAgo(item.created_at)}</small>
                    </div>

                    {!item.is_read && (
                      <span className="notification-dot" />
                    )}
                  </button>
                ))
              )}

            </section>
          )}

          {/* OTHER PAGES */}

          {active !== "home" &&
            active !== "community" &&
            active !== "profile" &&
            active !== "notifications" && (

              <div className="coming-page">

                <div className="ask-icon">
                  {active === "jobs" && (
                    <BriefcaseBusiness size={28} />
                  )}

                  {active === "labor" && (
                    <Scale size={28} />
                  )}

                  {active === "cv" && (
                    <FileText size={28} />
                  )}
                </div>

                <h2>
                  {navigation.find(
                    item => item.id === active
                  )?.label}
                </h2>

                <p>{t.comingSoon}</p>

                <button
                  className="outline-btn"
                  onClick={() => setActive("home")}
                >
                  <Home size={15} />
                  {t.home}
                </button>

              </div>
            )}

        </main>

      </div>

      {/* MOBILE NAVIGATION */}

      <nav className="mobile-nav">

        <button
          className={active === "home" ? "active" : ""}
          onClick={() => setActive("home")}
          aria-label={t.mobileHome}
        >
          <Home size={19} />
          <small>{t.mobileHome}</small>
        </button>

        <button
          className={active === "community" ? "active" : ""}
          onClick={() => setActive("community")}
          aria-label={t.mobileCommunity}
        >
          <Users size={19} />
          <small>{t.mobileCommunity}</small>
        </button>

        {/* CENTER ASK AI BUTTON */}

        <button
          className={`mobile-ask-ai ${
            active === "labor" ? "active" : ""
          }`}
          onClick={() => {
            setActive("labor");
            setMobileMenu(false);
          }}
          aria-label={t.mobileAskAI}
        >
          <span className="mobile-ask-ai-icon">
            <Bot size={22} />
          </span>
          <small>{t.mobileAskAI}</small>
        </button>

        <button
          className={active === "jobs" ? "active" : ""}
          onClick={() => setActive("jobs")}
          aria-label={t.mobileJobs}
        >
          <BriefcaseBusiness size={19} />
          <small>{t.mobileJobs}</small>
        </button>

        <button
          className={active === "notifications" ? "active" : ""}
          onClick={() => setActive("notifications")}
          aria-label={t.notifications}
        >
          <span className="mobile-nav-icon-wrap">
            <Bell size={19} />

            {unreadCount > 0 && (
              <span className="mobile-notification-badge">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </span>

          <small>
            {lang === "km" ? "ជូនដំណឹង" : "Alerts"}
          </small>
        </button>

        <button
          className={active === "profile" ? "active" : ""}
          onClick={() => setActive("profile")}
          aria-label={t.mobileProfile}
        >
          <User size={19} />
          <small>{t.mobileProfile}</small>
        </button>

      </nav>

    </div>
  );
}

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
