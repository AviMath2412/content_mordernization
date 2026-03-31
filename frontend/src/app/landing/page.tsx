"use client";

import { SignInButton } from "@clerk/nextjs";
import styles from "../page.module.css";

export default function LandingPage() {
  return (
    <div className={`container ${styles.dashboard}`}>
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
    </div>
  );
}