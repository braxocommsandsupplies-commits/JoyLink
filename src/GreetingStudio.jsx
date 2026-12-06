
import { useRef, useState } from "react";
import {
  Download,
  ImagePlus,
  Upload,
  Palette,
  Sparkles,
  Heart,
  Share2,
  Gift,
  X,
} from "lucide-react";
import html2canvas from "html2canvas";
import "./GreetingStudio.css";

const themes = {
  emerald: {
    label: "Emerald",
    background: "#174c36",
    accent: "#e5c582",
    text: "#ffffff",
  },
  gold: {
    label: "Champagne",
    background: "#f5eddb",
    accent: "#a47b39",
    text: "#244b35",
  },
  red: {
    label: "Christmas Red",
    background: "#8f292d",
    accent: "#f0d49b",
    text: "#ffffff",
  },
};

const templates = [
  { id: "classic", name: "Classic Christmas", icon: "🎄" },
  { id: "elegant", name: "Elegant Wishes", icon: "✨" },
  { id: "festive", name: "Festive Celebration", icon: "🎁" },
];

function GreetingStudio() {
  const cardRef = useRef(null);
  const [recipient, setRecipient] = useState("");
  const [sender, setSender] = useState("");
  const [message, setMessage] = useState(
    "May your Christmas be filled with love, peace, happiness and beautiful memories. Wishing you a wonderful festive season!"
  );
  const [theme, setTheme] = useState("emerald");
  const [template, setTemplate] = useState("classic");
  const [photo, setPhoto] = useState("");
  const [logo, setLogo] = useState("");
  const [downloading, setDownloading] = useState(false);

  const selectedTheme = themes[theme];

  const readImage = (file, setter) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Please select an image file.");
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      alert("Please choose an image smaller than 8MB.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setter(reader.result);
    reader.readAsDataURL(file);
  };

  const downloadCard = async () => {
    if (!cardRef.current) return;

    try {
      setDownloading(true);

      const canvas = await html2canvas(cardRef.current, {
        scale: 2,
        backgroundColor: null,
        useCORS: true,
      });

      const link = document.createElement("a");
      link.download = `JoyLink-Christmas-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } catch (error) {
      console.error("Card download failed:", error);
      alert("Sorry, we could not download the card. Please try again.");
    } finally {
      setDownloading(false);
    }
  };

  const shareCard = () => {
    const greeting = `Merry Christmas${recipient ? `, ${recipient}` : ""}!\n\n${message}\n\n${sender ? `From ${sender}\n` : ""}Created with JoyLink. Share the Joy. Connect the World.`;

    window.open(
      `https://wa.me/?text=${encodeURIComponent(greeting)}`,
      "_blank"
    );
  };

  return (
    <section className="greeting-studio section" id="greetings">
      <div className="section-heading">
        <div className="eyebrow dark-eyebrow">
          <Gift size={16} /> THE JOYLINK GREETING STUDIO
        </div>
        <h2>Create a Christmas greeting <span>worth sharing.</span></h2>
        <p>
          Personalise a beautiful Christmas card with your own words,
          photographs and organisation branding.
        </p>
      </div>

      <div className="studio-layout">
        <div className="studio-controls">
          <div className="studio-step">
            <span className="step-number">01</span>
            <div>
              <h3>Your greeting</h3>
              <p>Make your message personal.</p>
            </div>
          </div>

          <label htmlFor="card-recipient">Recipient's name</label>
          <input
            id="card-recipient"
            type="text"
            placeholder="e.g. Mary, Our Customers..."
            value={recipient}
            onChange={(e) => setRecipient(e.target.value)}
            maxLength={60}
          />

          <label htmlFor="card-sender">From</label>
          <input
            id="card-sender"
            type="text"
            placeholder="Your name or organisation"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
            maxLength={70}
          />

          <label htmlFor="card-message">Christmas message</label>
          <textarea
            id="card-message"
            rows="5"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            maxLength={450}
          />

          <div className="studio-divider" />

          <div className="studio-step">
            <span className="step-number">02</span>
            <div>
              <h3>Choose a design</h3>
              <p>Select the style of your card.</p>
            </div>
          </div>

          <div className="template-options">
            {templates.map((item) => (
              <button
                type="button"
                key={item.id}
                className={
                  template === item.id
                    ? "template-option selected"
                    : "template-option"
                }
                onClick={() => setTemplate(item.id)}
              >
                <span>{item.icon}</span>
                {item.name}
              </button>
            ))}
          </div>

          <label className="theme-label">
            <Palette size={16} /> Choose a colour theme
          </label>

          <div className="theme-options">
            {Object.entries(themes).map(([key, value]) => (
              <button
                type="button"
                key={key}
                className={
                  theme === key ? "theme-option active" : "theme-option"
                }
                onClick={() => setTheme(key)}
                aria-label={value.label}
                title={value.label}
              >
                <span style={{ background: value.background }} />
                {value.label}
              </button>
            ))}
          </div>

          <div className="studio-divider" />

          <div className="studio-step">
            <span className="step-number">03</span>
            <div>
              <h3>Add your images</h3>
              <p>Make the card uniquely yours.</p>
            </div>
          </div>

          <label className="upload-box">
            <ImagePlus size={21} />
            <span>
              <strong>Upload a photograph</strong>
              <small>JPG, PNG or WebP · Maximum 8MB</small>
            </span>
            <Upload size={17} />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => readImage(e.target.files?.[0], setPhoto)}
            />
          </label>

          {photo && (
            <button
              type="button"
              className="remove-image"
              onClick={() => setPhoto("")}
            >
              <X size={14} /> Remove photograph
            </button>
          )}

          <label className="upload-box">
            <Gift size={21} />
            <span>
              <strong>Upload a logo</strong>
              <small>For businesses, churches and organisations</small>
            </span>
            <Upload size={17} />
            <input
              type="file"
              accept="image/*"
              onChange={(e) => readImage(e.target.files?.[0], setLogo)}
            />
          </label>

          {logo && (
            <button
              type="button"
              className="remove-image"
              onClick={() => setLogo("")}
            >
              <X size={14} /> Remove logo
            </button>
          )}

          <div className="studio-note">
            <Sparkles size={16} />
            Your uploaded images are used in this card preview. They are not
            uploaded to a public server.
          </div>
        </div>

        <div className="studio-preview-area">
          <div className="preview-heading">
            <div>
              <span>LIVE PREVIEW</span>
              <p>Your card updates as you personalise it.</p>
            </div>
            <span className="live-indicator">LIVE</span>
          </div>

          <div className="card-stage">
            <div
              ref={cardRef}
              className={`designed-card card-${template}`}
              style={{
                backgroundColor: selectedTheme.background,
                color: selectedTheme.text,
                "--card-accent": selectedTheme.accent,
              }}
            >
              <div className="designed-card-border">
                <div className="designed-card-top">
                  <span>JOYLINK</span>
                  <Sparkles size={19} />
                </div>

                {logo && (
                  <div className="designed-card-logo">
                    <img src={logo} alt="Uploaded organisation logo" />
                  </div>
                )}

                <div className="designed-card-symbol">
                  {template === "classic" && <span>🎄</span>}
                  {template === "elegant" && <span>✦</span>}
                  {template === "festive" && <span>🎁</span>}
                </div>

                <div className="designed-card-title">
                  <span>SEASON'S GREETINGS</span>
                  <h2>Merry Christmas</h2>
                  {recipient && <h3>To {recipient}</h3>}
                </div>

                {photo && (
                  <div className="designed-card-photo">
                    <img src={photo} alt="Your uploaded Christmas photograph" />
                  </div>
                )}

                <p className="designed-card-message">{message}</p>

                <div className="designed-card-signature">
                  {sender ? `With love, ${sender}` : "With warm wishes"}
                </div>

                <div className="designed-card-bottom">
                  <Heart size={15} fill="currentColor" />
                  <span>SHARE THE JOY. CONNECT THE WORLD.</span>
                  <Heart size={15} fill="currentColor" />
                </div>
              </div>
            </div>
          </div>

          <div className="card-actions">
            <button
              type="button"
              className="button button-green"
              onClick={downloadCard}
              disabled={downloading}
            >
              <Download size={17} />
              {downloading ? "Preparing card..." : "Download Card"}
            </button>

            <button
              type="button"
              className="button button-share"
              onClick={shareCard}
            >
              <Share2 size={17} /> Share via WhatsApp
            </button>
          </div>

          <p className="preview-disclaimer">
            Download your card as an image, then share it with family,
            friends, customers or your community.
          </p>
        </div>
      </div>
    </section>
  );
}

export default GreetingStudio;
