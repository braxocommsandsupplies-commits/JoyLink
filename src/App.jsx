
import { useState, useCallback } from "react";
import {
  Heart,
  Gift,
  Sparkles,
  Gamepad2,
  Users,
  ArrowRight,
  Menu,
  X,
  Church,
  Building2,
  PartyPopper,
  Globe2,
  Snowflake,
  Copy,
  Check,
  MessageCircle,
  UserRound,
  Image,
  LayoutDashboard
} from "lucide-react";

import GreetingStudio from "./GreetingStudio";
import ChristmasWall from "./ChristmasWall";
import Auth from "./Auth";
import MyProfile from "./MyProfile";
import Connections from "./Connections";

import "./App.css";

function App() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [session, setSession] = useState(null);
  const [linkCopied, setLinkCopied] = useState(false);
  const [activePage, setActivePage] = useState("home");

  const closeMenu = () => setMobileMenuOpen(false);

  const navigateTo = (page) => {
    setActivePage(page);
    closeMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleAuthChange = useCallback((nextSession) => {
    setSession(nextSession);
  }, []);

  const inviteMessage = `Hello! 🎄

I'd like to invite you to join me on JoyLink!

JoyLink is a community where we create beautiful greetings, share special moments, appreciate one another and build meaningful connections.

Join the community and share the joy!

Visit: ${window.location.origin}

Share the Joy. Connect the World. ❤️`;

  const whatsappInviteLink = `https://wa.me/?text=${encodeURIComponent(inviteMessage)}`;

  // COPY INVITATION LINK
  const copyInviteLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setLinkCopied(true);
      closeMenu();

      setTimeout(() => {
        setLinkCopied(false);
      }, 3000);
    } catch (error) {
      const textArea = document.createElement("textarea");
      textArea.value = window.location.origin;
      textArea.style.position = "fixed";
      textArea.style.opacity = "0";

      document.body.appendChild(textArea);
      textArea.select();

      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);

      if (successful) {
        setLinkCopied(true);
        closeMenu();

        setTimeout(() => {
          setLinkCopied(false);
        }, 3000);
      } else {
        alert("Unable to copy the link. Please copy it from your browser address bar.");
      }
    }
  };

  // NAVIGATION LINK
  const NavLink = ({ page, children, className = "" }) => (
    <a
      href={`#${page}`}
      className={className}
      onClick={(event) => {
        event.preventDefault();
        navigateTo(page);
      }}
    >
      {children}
    </a>
  );

  // PAGE INTRODUCTION
  const PageIntro = ({ eyebrow, title, description }) => (
    <div className="container section-heading">
      <span className="eyebrow">{eyebrow}</span>
      <h2>{title}</h2>
      <p>{description}</p>
    </div>
  );

  return (
    <div className="app">

      {/* NAVIGATION */}

      <header className="site-header">
        <div className="container nav-container">

          <a
            href="#home"
            className="brand"
            onClick={(event) => {
              event.preventDefault();
              navigateTo("home");
            }}
          >
            <span className="brand-icon">
              <Gift size={25} />
            </span>
            <span className="brand-name">JOYLINK</span>
          </a>

          <button
            className="mobile-menu-toggle"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>

          <nav className={`main-nav ${mobileMenuOpen ? "open" : ""}`}>

            <NavLink page="home">Home</NavLink>

            <NavLink page="greetings">Create a Greeting</NavLink>

            <NavLink page="wall">Christmas Wall</NavLink>

            {session && (
              <>
                <NavLink page="connections">Connections</NavLink>

                <button
                  className="nav-invite-button"
                  onClick={copyInviteLink}
                >
                  {linkCopied ? (
                    <>
                      <Check size={16} />
                      Link Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={16} />
                      Invite Friends
                    </>
                  )}
                </button>

                <a
                  href={whatsappInviteLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={closeMenu}
                >
                  <MessageCircle size={16} />
                  Share on WhatsApp
                </a>
              </>
            )}

            <NavLink page="activities">Games & Activities</NavLink>

            <NavLink page="organisations">Organisations</NavLink>

            <NavLink page="account" className="nav-cta">
              {session ? "My Account" : "Join JoyLink"}
            </NavLink>

          </nav>
        </div>
      </header>

      {/* PAGE CONTENT */}

      <main>

        {/* HOME PAGE */}

        {activePage === "home" && (
          <>
            <section className="hero-section" id="home">
              <div className="container hero-content">

                <div className="hero-text">

                  <span className="eyebrow">
                    <Sparkles size={16} />
                    THE CHRISTMAS CONNECTION
                  </span>

                  <h1>
                    This Christmas,
                    <span> Share the Joy.</span>
                    Connect the World.
                  </h1>

                  <p>
                    Celebrate the season of love, gratitude and togetherness.
                    Create beautiful greetings, appreciate the people who matter
                    and share unforgettable Christmas moments with your community.
                  </p>

                  <div className="hero-actions">

                    <button
                      className="btn btn-primary"
                      onClick={() => navigateTo("greetings")}
                    >
                      Create a Greeting <ArrowRight size={18} />
                    </button>

                    <button
                      className="btn btn-outline"
                      onClick={() => navigateTo("wall")}
                    >
                      Explore Christmas Wall
                    </button>

                  </div>

                  <div className="hero-social-proof">
                    <span>
                      <Heart size={16} /> Spread kindness
                    </span>

                    <span>
                      <Users size={16} /> Build connections
                    </span>
                  </div>

                </div>

                <div className="hero-visual">

                  <div className="hero-decoration decoration-one">✦</div>
                  <div className="hero-decoration decoration-two">❄</div>

                  <div className="hero-card">

                    <div className="hero-card-top">
                      <Snowflake size={28} />
                      <span>SEASON'S GREETINGS</span>
                      <Snowflake size={28} />
                    </div>

                    <div className="hero-card-art">
                      <div className="christmas-tree">
                        <div className="tree-star">★</div>
                        <div className="tree-layer layer-one"></div>
                        <div className="tree-layer layer-two"></div>
                        <div className="tree-layer layer-three"></div>
                        <div className="tree-trunk"></div>
                      </div>
                    </div>

                    <h2>Merry Christmas</h2>

                    <p>
                      May your heart and home be filled with joy.
                    </p>

                    <div className="hero-card-footer">
                      <span>WITH LOVE</span>
                      <Heart size={20} fill="currentColor" />
                    </div>

                  </div>
                </div>
              </div>
            </section>

            {/* TRUST STRIP */}

            <section className="trust-strip">
              <div className="container trust-items">

                <div>
                  <Heart size={19} /> Celebrate relationships
                </div>

                <div>
                  <Sparkles size={19} /> Share beautiful moments
                </div>

                <div>
                  <Globe2 size={19} /> Connect communities
                </div>

                <div>
                  <Gift size={19} /> Give appreciation
                </div>

              </div>
            </section>

            {/* HOME FEATURE LINKS */}

            <section className="section activities-section">
              <div className="container">

                <div className="section-heading">
                  <span className="eyebrow">EXPLORE JOYLINK</span>
                  <h2>Discover What You Can Do</h2>
                  <p>
                    Choose a feature and start creating meaningful moments
                    with your community.
                  </p>
                </div>

                <div className="activities-grid">

                  <article
                    className="activity-card"
                    onClick={() => navigateTo("greetings")}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") navigateTo("greetings");
                    }}
                  >
                    <div className="activity-icon">
                      <Image size={28} />
                    </div>
                    <h3>Greeting Studio</h3>
                    <p>
                      Create beautiful personalised greetings and share them
                      with the people you love.
                    </p>
                    <span className="feature-status">Explore Feature →</span>
                  </article>

                  <article
                    className="activity-card"
                    onClick={() => navigateTo("wall")}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") navigateTo("wall");
                    }}
                  >
                    <div className="activity-icon">
                      <Heart size={28} />
                    </div>
                    <h3>Christmas Wall</h3>
                    <p>
                      Share messages, celebrate moments and interact
                      with the JoyLink community.
                    </p>
                    <span className="feature-status">Explore Feature →</span>
                  </article>

                  <article
                    className="activity-card"
                    onClick={() => navigateTo("activities")}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") navigateTo("activities");
                    }}
                  >
                    <div className="activity-icon">
                      <Gamepad2 size={28} />
                    </div>
                    <h3>Games & Activities</h3>
                    <p>
                      Discover fun activities, challenges and ways
                      to spread kindness.
                    </p>
                    <span className="feature-status">Explore Feature →</span>
                  </article>

                  <article
                    className="activity-card"
                    onClick={() => navigateTo("organisations")}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") navigateTo("organisations");
                    }}
                  >
                    <div className="activity-icon">
                      <Building2 size={28} />
                    </div>
                    <h3>Organisations</h3>
                    <p>
                      Discover opportunities for businesses, churches
                      and communities.
                    </p>
                    <span className="feature-status">Explore Feature →</span>
                  </article>

                  {session && (
                    <article
                      className="activity-card"
                      onClick={() => navigateTo("connections")}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") navigateTo("connections");
                      }}
                    >
                      <div className="activity-icon">
                        <Users size={28} />
                      </div>
                      <h3>Member Connections</h3>
                      <p>
                        Discover other members and build meaningful
                        relationships.
                      </p>
                      <span className="feature-status">Explore Feature →</span>
                    </article>
                  )}

                  <article
                    className="activity-card"
                    onClick={() => navigateTo("account")}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") navigateTo("account");
                    }}
                  >
                    <div className="activity-icon">
                      <UserRound size={28} />
                    </div>
                    <h3>{session ? "My Account" : "Join JoyLink"}</h3>
                    <p>
                      {session
                        ? "View and manage your JoyLink member profile."
                        : "Become part of the community and start sharing the joy."}
                    </p>
                    <span className="feature-status">Explore Feature →</span>
                  </article>

                </div>
              </div>
            </section>
          </>
        )}

        {/* GREETING STUDIO PAGE */}

        {activePage === "greetings" && (
          <section id="greetings" className="page-feature-section">
            <PageIntro
              eyebrow="CREATE SOMETHING BEAUTIFUL"
              title="Greeting Studio"
              description="Design personalised greetings and share special messages with the people who matter."
            />
            <GreetingStudio />
          </section>
        )}

        {/* CHRISTMAS WALL PAGE */}

        {activePage === "wall" && (
          <section id="wall" className="page-feature-section">
            <PageIntro
              eyebrow="SHARE THE JOY"
              title="Christmas Community Wall"
              description="Share your Christmas moments, spread kindness and connect with the JoyLink community."
            />
            <ChristmasWall session={session} />
          </section>
        )}

        {/* CONNECTIONS PAGE */}

        {activePage === "connections" && session && (
          <section id="connections" className="page-feature-section">
            <PageIntro
              eyebrow="BUILD MEANINGFUL RELATIONSHIPS"
              title="Member Connections"
              description="Discover members, manage connection requests and grow your JoyLink network."
            />
            <Connections session={session} />
          </section>
        )}

        {/* ACTIVITIES PAGE */}

        {activePage === "activities" && (
          <section className="section activities-section" id="activities">
            <div className="container">

              <PageIntro
                eyebrow="LET THE FUN BEGIN"
                title="More Ways to Share the Joy"
                description="Christmas is about creating memories. Make this season interactive with fun activities and meaningful experiences."
              />

              <div className="activities-grid">

                <article className="activity-card">
                  <div className="activity-icon">
                    <Gamepad2 size={28} />
                  </div>
                  <h3>Christmas Games</h3>
                  <p>
                    Test your Christmas knowledge with trivia, riddles
                    and fun seasonal challenges.
                  </p>
                  <span className="feature-status">Coming Soon</span>
                </article>

                <article className="activity-card">
                  <div className="activity-icon">
                    <Heart size={28} />
                  </div>
                  <h3>Secret Appreciation</h3>
                  <p>
                    Send anonymous messages of gratitude and make
                    someone's day extra special.
                  </p>
                  <span className="feature-status">Coming Soon</span>
                </article>

                <article className="activity-card">
                  <div className="activity-icon">
                    <PartyPopper size={28} />
                  </div>
                  <h3>Kindness Challenge</h3>
                  <p>
                    Take part in simple acts of kindness and inspire
                    others to spread Christmas cheer.
                  </p>
                  <span className="feature-status">Coming Soon</span>
                </article>

              </div>
            </div>
          </section>
        )}

        {/* ORGANISATIONS PAGE */}

        {activePage === "organisations" && (
          <section
            className="section organisations-section"
            id="organisations"
          >
            <div className="container organisations-content">

              <div className="organisations-text">

                <span className="eyebrow">
                  FOR BUSINESSES & COMMUNITIES
                </span>

                <h2>
                  Bring Your Organisation Closer This Christmas.
                </h2>

                <p>
                  Create a branded Christmas experience for your customers,
                  employees, congregation or community. Share messages,
                  celebrate achievements and strengthen relationships.
                </p>

                <ul className="organisation-benefits">
                  <li>
                    <Building2 size={19} />
                    Businesses and corporate teams
                  </li>
                  <li>
                    <Church size={19} />
                    Churches and faith communities
                  </li>
                  <li>
                    <Users size={19} />
                    NGOs and other organisations
                  </li>
                </ul>

                <button
                  className="btn btn-primary"
                  onClick={() => navigateTo("account")}
                >
                  Explore Organisation Pages <ArrowRight size={18} />
                </button>

              </div>

              <div className="organisation-visual">
                <div className="organisation-panel">

                  <div className="organisation-panel-icon">
                    <Building2 size={32} />
                  </div>

                  <h3>
                    Your Brand. Your Community. Your Christmas.
                  </h3>

                  <p>
                    A dedicated space for your organisation to celebrate
                    and connect.
                  </p>

                  <div className="organisation-panel-tags">
                    <span>Branded greetings</span>
                    <span>Community engagement</span>
                    <span>Christmas campaigns</span>
                  </div>

                </div>
              </div>

            </div>
          </section>
        )}

        {/* ACCOUNT PAGE */}

        {activePage === "account" && (
          <section className="join-section" id="account">

            <div className="container join-content">

              <span className="eyebrow">
                {session ? "YOUR JOYLINK ACCOUNT" : "BE PART OF THE CELEBRATION"}
              </span>

              <h2>
                {session
                  ? "Welcome to Your JoyLink Account."
                  : "Let's Make This Christmas More Meaningful."}
              </h2>

              <p>
                {session
                  ? "Manage your member details and stay connected with the community."
                  : "Every greeting matters. Every connection counts. Create your JoyLink account and become part of the community."}
              </p>

            </div>

            <Auth onAuthChange={handleAuthChange} />

            {session && (
              <div id="my-profile">
                <MyProfile session={session} />
              </div>
            )}

          </section>
        )}

      </main>

      {/* FOOTER */}

      <footer className="site-footer">
        <div className="container footer-content">

          <div className="footer-brand">

            <a
              href="#home"
              className="brand"
              onClick={(event) => {
                event.preventDefault();
                navigateTo("home");
              }}
            >
              <span className="brand-icon">
                <Gift size={23} />
              </span>
              <span className="brand-name">JOYLINK</span>
            </a>

            <p>Share the Joy. Connect the World.</p>

          </div>

          <div className="footer-links">

            <NavLink page="home">Home</NavLink>
            <NavLink page="greetings">Greeting Studio</NavLink>
            <NavLink page="wall">Christmas Wall</NavLink>

            {session && (
              <>
                <NavLink page="connections">Member Connections</NavLink>
                <NavLink page="account">My Profile</NavLink>

                <button
                  className="footer-invite-button"
                  onClick={copyInviteLink}
                >
                  <Copy size={15} />
                  {linkCopied ? "Link Copied!" : "Copy Invitation Link"}
                </button>

                <a
                  href={whatsappInviteLink}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Share on WhatsApp
                </a>
              </>
            )}

            <NavLink page="activities">Games & Activities</NavLink>
            <NavLink page="organisations">Organisations</NavLink>
            <NavLink page="account">Join JoyLink</NavLink>

          </div>

          <div className="footer-bottom">

            <span>
              © {new Date().getFullYear()} JoyLink. All rights reserved.
            </span>

            <span>
              Made for moments that matter. <Heart size={14} />
            </span>

          </div>

        </div>
      </footer>

    </div>
  );
}

export default App;
