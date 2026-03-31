"use client";

import { useState, useEffect, useRef } from "react";
import { UserButton, useUser } from "@clerk/nextjs";
import styles from "../page.module.css";

interface ModerationResult {
  text: string;
  toxicity_score: number;
  verdict: string;
  explanation: string;
  suggestion: string;
  created_at: string;
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ModerationResult | null>(null);
  const [history, setHistory] = useState<ModerationResult[]>([]);
  const [showExplain, setShowExplain] = useState(false);
  const editorRef = useRef<HTMLDivElement>(null);

  const { user, isLoaded } = useUser();

  const API_BASE = "http://localhost:5001";

  useEffect(() => {
    if (isLoaded && user) {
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
    </div>
  );
}