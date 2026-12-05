"use client";

import Link from "next/link";

export default function NotFound() {
  return (
    <main className="not-found-page" aria-labelledby="not-found-title">
      <div className="not-found-glow" aria-hidden="true" />
      <header className="not-found-brand">
        <Link href="/" className="brand-wordmark" aria-label="Buldabul ana sayfa">
          <span>bulda</span><span>bul</span>
        </Link>
      </header>

      <section className="not-found-content">
        <div className="not-found-art" aria-hidden="true">
          <span className="art-orbit art-orbit-one" />
          <span className="art-orbit art-orbit-two" />
          <span className="art-spark art-spark-one">✳</span>
          <span className="art-spark art-spark-two">✦</span>
          <svg className="art-bag" viewBox="0 0 260 250" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="130" cy="218" rx="76" ry="12" fill="#171717" opacity=".07" />
            <path d="M79 91C79 82.163 86.163 75 95 75H165C173.837 75 181 82.163 181 91L190 190C190.995 201.045 182.284 210.5 171.194 210.5H88.806C77.716 210.5 69.005 201.045 70 190L79 91Z" fill="white" stroke="#242424" strokeWidth="2.5" />
            <path d="M103 91V73C103 57.536 115.536 45 131 45C146.464 45 159 57.536 159 73V91" stroke="#242424" strokeWidth="3" strokeLinecap="round" />
            <path d="M70.5 119H185.5L190 190C190.995 201.045 182.284 210.5 171.194 210.5H88.806C77.716 210.5 69.005 201.045 70 190L70.5 119Z" fill="#F27A1A" />
            <path d="M70.5 119H185.5L190 190C190.995 201.045 182.284 210.5 171.194 210.5H88.806C77.716 210.5 69.005 201.045 70 190L70.5 119Z" stroke="#242424" strokeWidth="2.5" />
            <path d="M103 91V73C103 57.536 115.536 45 131 45C146.464 45 159 57.536 159 73V91" stroke="#242424" strokeWidth="3" strokeLinecap="round" />
            <path d="M111 153L124 166L151 137" stroke="white" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="194" cy="65" r="17" fill="#FFF3E8" stroke="#F27A1A" strokeWidth="2" />
            <path d="M194 57V66L200 70" stroke="#F27A1A" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          <span className="art-dot art-dot-one" />
          <span className="art-dot art-dot-two" />
        </div>

        <p className="not-found-code">404 · SAYFA BULUNAMADI</p>
        <h1 id="not-found-title">Aradığımız yer<br /><em>burada değil.</em></h1>
        <p className="not-found-copy">Bu sayfa taşınmış, kaldırılmış ya da bağlantı yanlış yazılmış olabilir. Dilersen keşfe kaldığın yerden devam et.</p>
        <div className="not-found-actions">
          <Link href="/" className="not-found-primary">Ana sayfaya dön <span aria-hidden="true">↗</span></Link>
          <Link href="/kesfet" className="not-found-secondary">Keşfetmeye başla</Link>
        </div>
        <span className="not-found-footnote">BULDABUL <i>·</i> GÜZEL ŞEYLER BİR YERDE BULUŞUR</span>
      </section>
    </main>
  );
}
