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
  Sparkles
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
    explore: 'Explore Workspace',
    getStarted: 'Get Started',
    communityDesc: 'Connect with professionals and share your experiences.',
    jobsDesc: 'Discover new career opportunities in Cambodia.',
    laborDesc: 'Learn about Cambodia labor law and understand your rights.',
    cvDesc: 'Create a professional CV for your next opportunity.',
    comingSoon: 'Coming Soon',
    logout: 'Sign Out',
    welcomeBack: 'Welcome to WORKSPACE',
    menu: 'Menu'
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
    explore: 'ស្វែងយល់ពី WORKSPACE',
    getStarted: 'ចាប់ផ្តើម',
    communityDesc: 'ភ្ជាប់ទំនាក់ទំនងជាមួយអ្នកជំនាញ និងចែករំលែកបទពិសោធន៍។',
    jobsDesc: 'ស្វែងរកឱកាសការងារថ្មីៗនៅកម្ពុជា។',
    laborDesc: 'ស្វែងយល់អំពីច្បាប់ការងារ និងសិទ្ធិរបស់អ្នក។',
    cvDesc: 'បង្កើត CV ប្រកបដោយវិជ្ជាជីវៈសម្រាប់ឱកាសការងារថ្មី។',
    comingSoon: 'នឹងមានក្នុងពេលឆាប់ៗនេះ',
    logout: 'ចាកចេញ',
    welcomeBack: 'សូមស្វាគមន៍មកកាន់ WORKSPACE',
    menu: 'ម៉ឺនុយ'
  }
};

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lang, setLang] = useState('en');
  const [active, setActive] = useState('home');
  const [mobileMenu, setMobileMenu] = useState(false);

  const t = translations[lang];

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data, error }) => {
      if (!mounted) return;

      if (error) {
        console.error('Session error:', error.message);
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
      icon: Users,
      title: t.community,
      description: t.communityDesc
    },
    {
      id: 'jobs',
      icon: BriefcaseBusiness,
      title: t.jobs,
      description: t.jobsDesc
    },
    {
      id: 'labor',
      icon: Scale,
      title: t.labor,
      description: t.laborDesc
    },
    {
      id: 'cv',
      icon: FileText,
      title: t.cv,
      description: t.cvDesc
    }
  ];

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-content">
          <h1>WORKSPACE</h1>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <Auth
        lang={lang}
        onLogin={() => {
          setActive('home');
        }}
      />
    );
  }

  return (
    <div className="app-container">

      <header className="top-header">
        <div className="brand">
          <div className="brand-logo">W</div>
          <div>
            <h2>WORKSPACE</h2>
            <span>Cambodia</span>
          </div>
        </div>

        <div className="header-actions">
          <button
            className="language-button"
            onClick={() => setLang(lang === 'en' ? 'km' : 'en')}
          >
            <Globe size={18} />
            {lang === 'en' ? 'KH' : 'EN'}
          </button>

          <button
            className="mobile-menu-button"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle menu"
          >
            {mobileMenu ? <X size={22} /> : <Menu size={22} />}
          </button>

          <button className="logout-button" onClick={handleLogout}>
            <LogOut size={17} />
            <span>{t.logout}</span>
          </button>
        </div>
      </header>

      <div className="app-layout">

        <aside className={`sidebar ${mobileMenu ? 'show-sidebar' : ''}`}>
          <div className="sidebar-title">{t.menu}</div>

          <nav className="navigation">
            {navigation.map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.id}
                  className={`nav-item ${active === item.id ? 'active' : ''}`}
                  onClick={() => {
                    setActive(item.id);
                    setMobileMenu(false);
                  }}
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="sidebar-footer">
            <div className="user-avatar">
              <User size={20} />
            </div>
            <div className="user-info">
              <strong>
                {session.user?.user_metadata?.full_name ||
                  session.user?.user_metadata?.name ||
                  'Workspace User'}
              </strong>
              <small>{session.user?.email}</small>
            </div>
          </div>
        </aside>

        <main className="main-content">

          {active === 'home' && (
            <div className="home-page">

              <section className="welcome-banner">
                <div className="welcome-text">
                  <div className="welcome-label">
                    <Sparkles size={16} />
                    WORKSPACE CAMBODIA
                  </div>

                  <h1>{t.welcomeBack}</h1>

                  <h2>{t.welcome}</h2>

                  <p>{t.subtitle}</p>

                  <button
                    className="primary-button"
                    onClick={() => setActive('community')}
                  >
                    {t.explore}
                    <ArrowRight size={18} />
                  </button>
                </div>
              </section>

              <section className="features-section">
                <div className="section-heading">
                  <div>
                    <h2>{t.explore}</h2>
                    <p>{t.subtitle}</p>
                  </div>
                </div>

                <div className="features-grid">
                  {features.map((feature) => {
                    const Icon = feature.icon;

                    return (
                      <button
                        key={feature.id}
                        className="feature-card"
                        onClick={() => setActive(feature.id)}
                      >
                        <div className="feature-icon">
                          <Icon size={25} />
                        </div>

                        <h3>{feature.title}</h3>
                        <p>{feature.description}</p>

                        <div className="feature-link">
                          {t.getStarted}
                          <ArrowRight size={16} />
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>

            </div>
          )}

          {active === 'community' && (
            <Community
              session={session}
              lang={lang}
            />
          )}

          {active !== 'home' && active !== 'community' && (
            <div className="coming-soon-page">
              <div className="coming-soon-icon">
                {active === 'jobs' && <BriefcaseBusiness size={35} />}
                {active === 'labor' && <Scale size={35} />}
                {active === 'cv' && <FileText size={35} />}
                {active === 'notifications' && <Bell size={35} />}
              </div>

              <h1>
                {navigation.find((item) => item.id === active)?.label}
              </h1>

              <p>{t.comingSoon}</p>

              <button
                className="primary-button"
                onClick={() => setActive('home')}
              >
                <Home size={18} />
                {t.home}
              </button>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
