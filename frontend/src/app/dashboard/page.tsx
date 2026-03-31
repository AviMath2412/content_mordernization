"use client";

import { useState, useEffect, useRef } from "react";
import { Show, SignInButton, UserButton, useUser } from "@clerk/nextjs";
import styles from "./page.module.css";

interface ModerationResult {
  text: string;
  toxicity_score: number;
  verdict: string;
  explanation: string;
  suggestion: string;
  created_at: string;
}

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ModerationResult | null>(null);
  const [history, setHistory] = useState<ModerationResult[]>([]);
  const [showExplain, setShowExplain] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);

  const { user, isLoaded, isSignedIn } = useUser();

  const API_BASE = "http://localhost:5001";

  useEffect(() => {
    if (isLoaded) {
      fetchHistory();
    }
  }, [isLoaded, user?.id]);

  const fetchHistory = async () => {
    try {
      let url = `${API_BASE}/history`;
      if (user?.id) {
        url += `?user_id=${user.id}`;
      }
      const res = await fetch(url);
      const data = await res.json();
      if (Array.isArray(data)) setHistory(data);
    } catch (err) {
      console.error("Failed to fetch history", err);
    }
  };

  const handleModerate = async () => {
    const text = editorRef.current?.innerText || "";
    if (!text.trim()) return;

    setLoading(true);
    setResult(null);
    setShowExplain(false);

    try {
      const payload: any = { text };
      if (user?.id) {
        payload.user_id = user.id;
        payload.email = user.primaryEmailAddress?.emailAddress;
      }

      const res = await fetch(`${API_BASE}/moderate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Moderation failed");

      const data = await res.json();
      setResult(data);
      fetchHistory();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getVerdictClass = (score: number) => {
    if (score < 0.3) return styles.safe;
    if (score < 0.7) return styles.warning;
    return styles.toxic;
  };

  const getVerdictLabel = (score: number, verdict: string) => {
    if (score < 0.3) return "Safe";
    if (score < 0.7) return "High Risk";
    return verdict;
  };

  return (
    <div className={`container ${styles.dashboard}`}>
      <Show when="signed-in">
      <div className={styles.dashboardInner}>
      <header className={styles.header}>
        <div>
          <h1 className={styles.title}>Safety Dashboard</h1>
          <p className={styles.subtitle}>Professional-grade content moderation powered by Perspective AI & Gemini.</p>
        </div>
        <div className={styles.authContainer}>
          <UserButton />
        </div>
      </header>

      <div className={styles.mainGrid}>
        {/* Main Composer Section */}
        <section className={`${styles.composerCard} glass-card`}>
          <div
            ref={editorRef}
            className={styles.contentArea}
            contentEditable
            suppressContentEditableWarning
            data-placeholder="What content would you like to moderate?"
          />
          <div className={styles.actions}>
            {loading && <span className={styles.subtitle}>Processing...</span>}
            <button
              className={styles.moderateBtn}
              onClick={handleModerate}
              disabled={loading}
            >
              Analyze Content
            </button>
          </div>
        </section>

        {/* Results & History Sidebar */}
        <aside className={styles.sidebar}>
          {/* Active Result */}
          {result && (
            <div className={`${styles.resultCard} glass-card`}>
              <div className={`${styles.verdictBadge} ${getVerdictClass(result.toxicity_score)}`}>
                {getVerdictLabel(result.toxicity_score, result.verdict)}
              </div>

              <div className={styles.meterGroup}>
                <div className={styles.meterLabel}>
                  <span>Risk Quotient</span>
                  <span>{(result.toxicity_score * 100).toFixed(0)}%</span>
                </div>
                <div className={styles.meterTrack}>
                  <div
                    className={styles.meterFill}
                    style={{
                      width: `${result.toxicity_score * 100}%`,
                      backgroundColor: result.toxicity_score > 0.7 ? "var(--toxic)" : result.toxicity_score > 0.3 ? "var(--warning)" : "var(--safe)"
                    }}
                  />
                </div>
              </div>

              <div className={styles.explainSection}>
                <button
                  className={styles.explainToggle}
                  onClick={() => setShowExplain(!showExplain)}
                >
                  {showExplain ? "▼" : "▶"} Analysis Details
                </button>
                {showExplain && (
                  <div className={`${styles.explainContent} animate-fadeIn`}>
                    <p className={styles.explanationText}>{result.explanation}</p>

                    {result.suggestion && result.suggestion !== result.text && (
                      <div className={styles.suggestionBox}>
                        <h4 className={styles.suggestionTitle}>Modernized Alternative</h4>
                        <p className={styles.suggestionText}>{result.suggestion}</p>
                        <button
                          className={styles.applyBtn}
                          onClick={() => {
                            if (editorRef.current) {
                              editorRef.current.innerText = result.suggestion;
                              handleModerate();
                            }
                          }}
                        >
                          Apply & Re-analyze
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* History */}
          <div className={`glass-card ${styles.historyCard}`}>
            <h3 className={styles.historyTitle}>Recent Logs</h3>
            <div className={styles.historyList}>
              {history.map((item, idx) => (
                <div key={idx} className={styles.historyItem}>
                  <span className={styles.historyText}>{item.text}</span>
                  <span className={`${styles.verdictBadge} ${getVerdictClass(item.toxicity_score)}`}>
                    {item.verdict === "TOXIC" ? "⚠" : "✓"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
      </div>
      </Show>
      
      <Show when="signed-out">
        <div className={styles.landingContainer}>
          {/* Nav */}
          <nav className={styles.navBar}>
            <div className={styles.navLogo}>
              <span className={styles.logoIcon}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              </span>
              AI Guard
            </div>
            <div className={styles.navLinks}>
              <a href="#features">Features</a>
              <a href="#pricing">Pricing</a>
            </div>
            <div className={styles.navActions}>
              <SignInButton mode="modal">
                <button className={styles.navLoginBtn}>Login</button>
              </SignInButton>
            </div>
          </nav>

          {/* Hero */}
          <section className={styles.heroSection}>
            <div className={styles.heroContent}>
              <h1 className={styles.heroTitle}>AI Guard</h1>
              <p className={styles.heroDescription}>
                Experience the next generation of content moderation.<br />
                Powered by Perspective AI for robust toxicity detection<br />
                and Gemini AI for intelligent suggestions.
              </p>
              <div className={styles.heroActions}>
                <SignInButton mode="modal">
                  <button className={styles.primaryBtn}>Get Started Free</button>
                </SignInButton>
              </div>
            </div>
          </section>

          {/* How it Works */}
          <section className={styles.featuresSection} id="features">
            <h2 className={styles.featuresTitle}>How it Works</h2>
            <div className={styles.featuresGrid}>
              <div className={styles.featureCard}>
                <div className={styles.featureIconWrapper}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                </div>
                <h3 className={styles.featureCardTitle}>Toxicity Detection</h3>
                <p className={styles.featureCardText}>Real-time identification and flagging of harmful language and threats.</p>
              </div>
              <div className={styles.featureCard}>
                <div className={styles.featureIconWrapper}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><path d="M8 14s1.5 2 4 2 4-2 4-2"/><line x1="9" y1="9" x2="9.01" y2="9"/><line x1="15" y1="9" x2="15.01" y2="9"/></svg>
                </div>
                <h3 className={styles.featureCardTitle}>Sentiment Analysis</h3>
                <p className={styles.featureCardText}>Accurate understanding of user sentiment and emotional tone.</p>
              </div>
              <div className={styles.featureCard}>
                <div className={styles.featureIconWrapper}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 1.98-3A2.5 2.5 0 0 1 9.5 2Z"/><path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-1.98-3A2.5 2.5 0 0 0 14.5 2Z"/></svg>
                </div>
                <h3 className={styles.featureCardTitle}>Intelligent Suggestions</h3>
                <p className={styles.featureCardText}>Smart, context-aware recommendations for content improvement.</p>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className={styles.footer}>
            <div className={styles.footerLinks}>
              <a href="#about">About</a>
              <a href="#contact">Contact</a>
            </div>
            <div className={styles.footerSocials}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path></svg>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 1.46 5.33 2.78 2.78 0 0 0 1.94 2C8.12 19.5 15 19.5 15 19.5s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 1.46-5.33 29 29 0 0 0-1.46-5.33z"></path><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"></polygon></svg>
            </div>
          </footer>
        </div>
      </Show>
    </div>
  );
}