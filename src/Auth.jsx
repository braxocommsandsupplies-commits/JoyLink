
import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";
import { User, Mail, Lock, LogOut, UserPlus, LogIn } from "lucide-react";
import "./Auth.css";

function Auth({ onAuthChange }) {
  const [mode, setMode] = useState("signup");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (mounted) {
        setSession(session);
        onAuthChange?.(session);
      }
    });

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      onAuthChange?.(session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [onAuthChange]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    setLoading(true);

    try {
      if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              full_name: fullName.trim()
            }
          }
        });

        if (error) throw error;

        if (!data.session) {
          setNotice(
            "Your account has been created. Please check your email and confirm your address before signing in."
          );
        } else {
          setNotice("Welcome to JoyLink! Your account is ready.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password
        });

        if (error) throw error;

        setNotice("You have successfully signed in.");
      }

      setPassword("");
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    setError("");
    setNotice("");

    const { error } = await supabase.auth.signOut();

    if (error) {
      setError(error.message);
    } else {
      setNotice("You have signed out successfully.");
    }
  };

  if (session?.user) {
    const memberName =
      session.user.user_metadata?.full_name ||
      session.user.email;

    return (
      <div className="auth-container">
        <div className="auth-card auth-member-card">
          <div className="auth-icon">
            <User size={26} />
          </div>

          <h2>Welcome to JoyLink!</h2>
          <p>You are signed in as</p>
          <strong>{memberName}</strong>

          <button
            type="button"
            className="auth-submit"
            onClick={handleLogout}
          >
            <LogOut size={17} />
            Sign out
          </button>

          {error && <p className="auth-error">{error}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-icon">
          {mode === "signup" ? (
            <UserPlus size={26} />
          ) : (
            <LogIn size={26} />
          )}
        </div>

        <h2>
          {mode === "signup" ? "Join JoyLink" : "Welcome Back"}
        </h2>

        <p className="auth-intro">
          {mode === "signup"
            ? "Create your account and start sharing the joy."
            : "Sign in to reconnect with your JoyLink community."}
        </p>

        <form onSubmit={handleSubmit}>
          {mode === "signup" && (
            <>
              <label htmlFor="auth-name">Full name</label>
              <div className="auth-input-wrap">
                <User size={18} />
                <input
                  id="auth-name"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  maxLength={80}
                  required
                />
              </div>
            </>
          )}

          <label htmlFor="auth-email">Email address</label>
          <div className="auth-input-wrap">
            <Mail size={18} />
            <input
              id="auth-email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </div>

          <label htmlFor="auth-password">Password</label>
          <div className="auth-input-wrap">
            <Lock size={18} />
            <input
              id="auth-password"
              type="password"
              placeholder="At least 8 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              minLength={8}
              required
            />
          </div>

          {error && <p className="auth-error">{error}</p>}
          {notice && <p className="auth-notice">{notice}</p>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : mode === "signup"
                ? "Create Account"
                : "Sign In"}
          </button>
        </form>

        <div className="auth-switch">
          {mode === "signup" ? (
            <>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setError("");
                  setNotice("");
                }}
              >
                Sign in
              </button>
            </>
          ) : (
            <>
              New to JoyLink?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("signup");
                  setError("");
                  setNotice("");
                }}
              >
                Create an account
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Auth;
