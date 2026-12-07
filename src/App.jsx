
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
  UserRoundPlus,
  Copy,
  Check,
  MessageCircle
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

  const closeMenu = () => setMobileMenuOpen(false);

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
      // Fallback for browsers where clipboard access is unavailable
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

  return (
    <div className="app">

      {/* NAVIGATION */}

      <header className="site-header">
        <div className="container nav-container">

          <a href="#home" className="brand" onClick={closeMenu}>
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

            <a href="#home" onClick={closeMenu}>
              Home
            </a>

            <a href="#greetings" onClick={closeMenu}>
              Create a Greeting
            </a>

            <a href="#wall" onClick={closeMenu}>
              Christmas Wall
            </a>

            {session && (
              <>
                <a href="#connections" onClick={closeMenu}>
                  Connections
                </a>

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

            <a href="#activities" onClick={closeMenu}>
              Games & Activities
            </a>

            <a href="#organisations" onClick={closeMenu}>
              Organisations
            </a>

            <a
              href="#join"
              className="nav-cta"
              onClick={closeMenu}
            >
              {session ? "My Account" : "Join JoyLink"}
            </a>

          </nav>
        </div>
      </header>

      {/* HERO */}

      <main>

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

                <a href="#greetings" className="btn btn-primary">
                  Create a Greeting <ArrowRight size={18} />
                </a>

                <a href="#wall" className="btn btn-outline">
                  Explore Christmas Wall
                </a>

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

        {/* GREETING STUDIO */}

        <section id="greetings">
          <GreetingStudio />
        </section>

        {/* CHRISTMAS WALL */}

        <section id="wall">
          <ChristmasWall session={session} />
        </section>

        {/* MEMBER CONNECTIONS */}

        {session && (
          <Connections session={session} />
        )}

        {/* ACTIVITIES */}

        <section
          className="section activities-section"
          id="activities"
        >
          <div className="container">

            <div className="section-heading">

              <span className="eyebrow">
                LET THE FUN BEGIN
              </span>

              <h2>More Ways to Share the Joy</h2>

              <p>
                Christmas is about creating memories. Make this season
                interactive with fun activities and meaningful experiences.
              </p>

            </div>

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

                <span className="feature-status">
                  Coming Soon
                </span>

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

                <span className="feature-status">
                  Coming Soon
                </span>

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

                <span className="feature-status">
                  Coming Soon
                </span>

              </article>

            </div>
          </div>
        </section>

        {/* ORGANISATIONS */}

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

              <a href="#join" className="btn btn-primary">
                Explore Organisation Pages <ArrowRight size={18} />
              </a>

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

        {/* JOIN JOYLINK */}

        <section className="join-section" id="join">

          <div className="container join-content">

            <span className="eyebrow">
              BE PART OF THE CELEBRATION
            </span>

            <h2>
              Let's Make This Christmas More Meaningful.
            </h2>

            <p>
              Every greeting matters. Every connection counts.
              Create your JoyLink account and become part of the community.
            </p>

          </div>

          <Auth onAuthChange={handleAuthChange} />

        </section>

        {/* MEMBER PROFILE */}

        {session && (
          <MyProfile session={session} />
        )}

      </main>

      {/* FOOTER */}

      <footer className="site-footer">

        <div className="container footer-content">

          <div className="footer-brand">

            <a href="#home" className="brand">
              <span className="brand-icon">
                <Gift size={23} />
              </span>

              <span className="brand-name">
                JOYLINK
              </span>
            </a>

            <p>
              Share the Joy. Connect the World.
            </p>

          </div>

          <div className="footer-links">

            <a href="#home">Home</a>

            <a href="#greetings">Greeting Studio</a>

            <a href="#wall">Christmas Wall</a>

            {session && (
              <>
                <a href="#connections">Member Connections</a>
                <a href="#my-profile">My Profile</a>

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

            <a href="#organisations">Organisations</a>

            <a href="#join">Join JoyLink</a>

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
