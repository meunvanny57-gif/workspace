import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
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
  ChevronRight
} from 'lucide-react';

import Auth from './Auth';
import Community from './Community';
import { supabase } from './supabase';
import './style.css';

const translations = {
  en: {
    home: 'Home',
    community: 'Community',
    jobs: 'Find Jobs',
    labor: 'Labor Rights AI',
    cv: 'CV Builder',
    notifications: 'Notifications',
    welcome: 'Your Career. Your Rights. Your Future.',
    subtitle: 'Build your career, understand your rights, and connect with opportunities in Cambodia.',
    menu: 'MENU',
    explore: 'Explore Workspace',
    communityDesc: 'Connect with professionals',
    jobsDesc: 'Discover career opportunities',
    laborDesc: 'Understand your labor rights',
    cvDesc: 'Create your professional CV',
    communityTitle: 'Community Feed',
    communitySubtitle: 'Connect, share and grow together.',
    viewAll: 'View All',
    askTitle: 'Ask Labor Rights AI',
    askSubtitle: 'Your Cambodia labor law assistant',
    askQuestion: 'What would you like to know?',
    askPlaceholder: 'Ask about salary, working hours, leave...',
    askButton: 'Ask AI Assistant',
    jobsTitle: 'Latest Job Opportunities',
    jobsSubtitle: 'Explore opportunities in Cambodia',
    viewJobs: 'View All Jobs',
    location: 'Phnom Penh',
    fullTime: 'Full-time',
    notice: 'WORKSPACE provides general information about Cambodian labor rights. For official legal advice, please consult the relevant authorities.',
    comingSoon: 'Coming Soon',
    logout: 'Sign Out',
    search: 'Search jobs, people...',
    footer: 'Your Career. Your Rights. Your Future.',
    post1: 'Welcome to WORKSPACE Cambodia! A place to connect with professionals, share knowledge and discover new opportunities.',
    post2: 'What skills do you think are most important for young professionals in Cambodia today?',
    job1: 'Marketing Executive',
    job2: 'Customer Service Officer',
    company1: 'Cambodia Digital',
    company2: 'Global Solutions',
    hello: 'Hello',
    mobileHome: 'Home',
    mobileCommunity: 'Community',
    mobileJobs: 'Jobs',
    mobileProfile: 'Profile'
  },

  km: {
    home: 'ទំព័រដើម',
    community: 'សហគមន៍',
    jobs: 'ស្វែងរកការងារ',
    labor: 'AI ច្បាប់ការងារ',
    cv: 'បង្កើត CV',
    notifications: 'ការជូនដំណឹង',
    welcome: 'អាជីពរបស់អ្នក។ សិទ្ធិរបស់អ្នក។ អនាគតរបស់អ្នក។',
    subtitle: 'អភិវឌ្ឍអាជីព ស្វែងយល់ពីសិទ្ធិការងារ និងស្វែងរកឱកាសថ្មីៗនៅកម្ពុជា។',
    menu: 'ម៉ឺនុយ',
    explore: 'ស្វែងយល់ពី WORKSPACE',
    communityDesc: 'ភ្ជាប់ទំនាក់ទំនងជាមួយអ្នកជំនាញ',
    jobsDesc: 'ស្វែងរកឱកាសការងារថ្មីៗ',
    laborDesc: 'ស្វែងយល់ពីសិទ្ធិការងាររបស់អ្នក',
    cvDesc: 'បង្កើតប្រវត្តិរូបការងាររបស់អ្នក',
    communityTitle: 'ព័ត៌មានសហគមន៍',
    communitySubtitle: 'ភ្ជាប់ទំនាក់ទំនង ចែករំលែក និងរីកចម្រើនជាមួយគ្នា។',
    viewAll: 'មើលទាំងអស់',
    askTitle: 'សួរ AI អំពីសិទ្ធិការងារ',
    askSubtitle: 'ជំនួយការច្បាប់ការងារកម្ពុជា',
    askQuestion: 'តើអ្នកចង់ដឹងអំពីអ្វី?',
    askPlaceholder: 'សួរអំពីប្រាក់ខែ ម៉ោងធ្វើការ ថ្ងៃឈប់សម្រាក...',
    askButton: 'សួរ AI',
    jobsTitle: 'ឱកាសការងារថ្មីៗ',
    jobsSubtitle: 'ស្វែងរកឱកាសការងារនៅកម្ពុជា',
    viewJobs: 'មើលការងារទាំងអស់',
    location: 'ភ្នំពេញ',
    fullTime: 'ពេញម៉ោង',
    notice: 'WORKSPACE ផ្ដល់ព័ត៌មានទូទៅអំពីសិទ្ធិការងារនៅកម្ពុជា។ សម្រាប់ការប្រឹក្សាផ្លូវច្បាប់ សូមទាក់ទងស្ថាប័នមានសមត្ថកិច្ច។',
    comingSoon: 'នឹងមានក្នុងពេលឆាប់ៗនេះ',
    logout: 'ចាកចេញ',
    search: 'ស្វែងរកការងារ និងមនុស្ស...',
    footer: 'អាជីពរបស់អ្នក។ សិទ្ធិរបស់អ្នក។ អនាគតរបស់អ្នក។',
    post1: 'សូមស្វាគមន៍មកកាន់ WORKSPACE Cambodia! កន្លែងសម្រាប់ភ្ជាប់ទំនាក់ទំនង ចែករំលែកចំណេះដឹង និងស្វែងរកឱកាសថ្មីៗ។',
    post2: 'តើអ្នកគិតថាជំនាញអ្វីខ្លះដែលសំខាន់សម្រាប់យុវជនដែលកំពុងចាប់ផ្ដើមអាជីពនៅកម្ពុជានាពេលបច្ចុប្បន្ន?',
    job1: 'បុគ្គលិកទីផ្សារ',
    job2: 'បុគ្គលិកសេវាអតិថិជន',
    company1: 'Cambodia Digital',
    company2: 'Global Solutions',
    hello: 'សួស្ដី',
    mobileHome: 'ទំព័រដើម',
    mobileCommunity: 'សហគមន៍',
    mobileJobs: 'ការងារ',
    mobileProfile: 'គណនី'
  }
};

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('en');
  const [active, setActive] = useState('home');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [question, setQuestion] = useState('');

  const t = translations[lang];

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;

      if (error) console.error(error.message);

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

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
    } else {
      setSession(null);
      setActive('home');
    }
  };

  const navigation = [
    { id: 'home', label: t.home, icon: Home },
    { id: 'community', label: t.community, icon: Users },
    { id: 'jobs', label: t.jobs, icon: BriefcaseBusiness },
    { id: 'labor', label: t.labor, icon: Scale },
    { id: 'cv', label: t.cv, icon: FileText },
    { id: 'notifications', label: t.notifications, icon: Bell }
  ];

  const features = [
    {
      id: 'community',
      title: t.community,
      desc: t.communityDesc,
      icon: Users,
      color: '#e8f0fb'
    },
    {
      id: 'jobs',
      title: t.jobs,
      desc: t.jobsDesc,
      icon: BriefcaseBusiness,
      color: '#e5f4ef'
    },
    {
      id: 'labor',
      title: t.labor,
      desc: t.laborDesc,
      icon: Scale,
      color: '#fff3e5'
    },
    {
      id: 'cv',
      title: t.cv,
      desc: t.cvDesc,
      icon: FileText,
      color: '#f0eafd'
    }
  ];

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

  if (!session) {
    return <Auth lang={lang} onLogin={() => setActive('home')} />;
  }

  const displayName =
    session.user?.user_metadata?.full_name ||
    session.user?.user_metadata?.name ||
    session.user?.email?.split('@')[0] ||
    'Workspace User';

  return (
    <div className="app">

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
            onClick={() => setLang(lang === 'en' ? 'km' : 'en')}
          >
            <Globe size={16} />
            {lang === 'en' ? 'KH' : 'EN'}
          </button>

          <button
            className="icon-btn"
            onClick={() => setActive('notifications')}
            aria-label="Notifications"
          >
            <Bell size={17} />
          </button>

          <button
            className="menu-btn"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X size={19} /> : <Menu size={19} />}
          </button>

        </div>
      </header>

      {/* MAIN LAYOUT */}
      <div className="layout">

        {/* SIDEBAR */}
        <aside className={`sidebar ${mobileMenu ? 'show' : ''}`}>

          <div className="side-label">{t.menu}</div>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={`nav-item ${active === item.id ? 'selected' : ''}`}
                onClick={() => {
                  setActive(item.id);
                  setMobileMenu(false);
                }}
              >
                <Icon size={18} />
                {item.label}
              </button>
            );
          })}

          <div className="side-card">
            <ShieldCheck size={25} />
            <b>{t.labor}</b>
            <p>{t.laborDesc}</p>
            <button onClick={() => setActive('labor')}>
              Explore <ArrowRight size={13} />
            </button>
          </div>

          <div className="side-foot">
            <User size={14} style={{ verticalAlign: 'middle' }} />
            {' '}{displayName}
          </div>

        </aside>

        {/* MAIN CONTENT */}
        <main className="main">

          {active === 'home' && (
            <>
              {/* WELCOME BANNER */}
              <section className="welcome">

                <div>
                  <div className="eyebrow">
                    <Sparkles size={13} style={{ verticalAlign: 'middle' }} />
                    {' '}WORKSPACE CAMBODIA
                  </div>

                  <h1>{t.welcome}</h1>
                  <p>{t.subtitle}</p>
                </div>

                <div className="welcome-art">
                  <div className="art-circle">W</div>
                  <span>CAREER • RIGHTS • FUTURE</span>
                </div>

              </section>

              {/* FEATURE CARDS */}
              <section className="feature-grid">

                {features.map((feature) => {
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

                      <ChevronRight size={16} className="feature-arrow" />
                    </button>
                  );
                })}

              </section>

              {/* CONTENT GRID */}
              <div className="content-grid">

                {/* COMMUNITY FEED */}
                <section>
                  <div className="section-head">
                    <div>
                      <div className="eyebrow">CONNECT & GROW</div>
                      <h2>{t.communityTitle}</h2>
                    </div>

                    <button
                      className="text-btn"
                      onClick={() => setActive('community')}
                    >
                      {t.viewAll} <ArrowRight size={14} />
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
                      <button onClick={() => setActive('community')}>
                        <Heart size={15} /> Like
                      </button>
                      <button onClick={() => setActive('community')}>
                        <MessageCircle size={15} /> Comment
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
                      <button onClick={() => setActive('community')}>
                        <Heart size={15} /> Like
                      </button>
                      <button onClick={() => setActive('community')}>
                        <MessageCircle size={15} /> Comment
                      </button>
                    </div>

                  </article>

                </section>

                {/* RIGHT COLUMN */}
                <section className="right-column">

                  {/* LABOR AI */}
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
                      onChange={(e) => setQuestion(e.target.value)}
                      placeholder={t.askPlaceholder}
                    />

                    <button
                      className="primary-btn"
                      onClick={() => {
                        if (!question.trim()) return;
                        setActive('labor');
                      }}
                    >
                      <Send size={14} />
                      {t.askButton}
                    </button>

                    <p className="disclaimer">
                      General information only. Not legal advice.
                    </p>

                  </div>

                  {/* JOB LISTINGS */}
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
                          <MapPin size={11} /> {t.location}
                          <Clock size={11} /> {t.fullTime}
                        </span>
                      </div>
                      <button
                        className="save"
                        onClick={() => setActive('jobs')}
                        aria-label="View job"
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
                          <MapPin size={11} /> {t.location}
                          <Clock size={11} /> {t.fullTime}
                        </span>
                      </div>
                      <button
                        className="save"
                        onClick={() => setActive('jobs')}
                        aria-label="View job"
                      >
                        <Bookmark size={16} />
                      </button>
                    </div>

                    <button
                      className="outline-btn"
                      onClick={() => setActive('jobs')}
                    >
                      {t.viewJobs} <ArrowRight size={14} />
                    </button>

                  </div>

                </section>

              </div>

              {/* NOTICE */}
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

          {/* COMMUNITY PAGE */}
          {active === 'community' && (
            <Community session={session} lang={lang} />
          )}

          {/* OTHER PAGES */}
          {active !== 'home' && active !== 'community' && (
            <div className="coming-page">

              <div className="ask-icon">
                {active === 'jobs' && <BriefcaseBusiness size={28} />}
                {active === 'labor' && <Scale size={28} />}
                {active === 'cv' && <FileText size={28} />}
                {active === 'notifications' && <Bell size={28} />}
              </div>

              <h2>
                {navigation.find((item) => item.id === active)?.label}
              </h2>

              <p>{t.comingSoon}</p>

              <button
                className="outline-btn"
                onClick={() => setActive('home')}
              >
                <Home size={15} />
                {t.home}
              </button>

            </div>
          )}

        </main>
      </div>

      {/* MOBILE BOTTOM NAV */}
      <nav className="mobile-nav">

        <button
          className={active === 'home' ? 'active' : ''}
          onClick={() => setActive('home')}
        >
          <Home size={19} />
          <small>{t.mobileHome}</small>
        </button>

        <button
          className={active === 'community' ? 'active' : ''}
          onClick={() => setActive('community')}
        >
          <Users size={19} />
          <small>{t.mobileCommunity}</small>
        </button>

        <button
          className={active === 'jobs' ? 'active' : ''}
          onClick={() => setActive('jobs')}
        >
          <BriefcaseBusiness size={19} />
          <small>{t.mobileJobs}</small>
        </button>

        <button
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <small>{t.logout}</small>
        </button>

      </nav>

    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
