
import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Music2,
  Volume2,
  MapPin,
  CalendarDays,
  Clock3,
  Heart,
  Sparkles,
  Menu,
  X,
  Navigation
} from 'lucide-react';
import confetti from 'canvas-confetti';
import './styles.css';

const EVENT_DATE = new Date('2027-01-02T20:00:00+05:00');

const MAP_URL =
  'https://www.google.com/maps/search/?api=1&query=Coral+Farm+House%2C+Memon+Goth%2C+Karachi';

function useCountdown() {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const diff = Math.max(0, EVENT_DATE.getTime() - now);

  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor(diff / 3600000) % 24,
    minutes: Math.floor(diff / 60000) % 60,
    seconds: Math.floor(diff / 1000) % 60
  };
}

/* =========================================
   SCRATCH CARD
========================================= */

function ScratchCard() {
  const canvasRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const [scratching, setScratching] = useState(false);
  const last = useRef(null);
  const progress = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const dpr = Math.max(1, window.devicePixelRatio || 1);

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;

      const ctx = canvas.getContext('2d');
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const gradient = ctx.createLinearGradient(
        0, 0, rect.width, rect.height
      );

      gradient.addColorStop(0, '#b9a16f');
      gradient.addColorStop(0.5, '#f3e6c9');
      gradient.addColorStop(1, '#a8874e');

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, rect.width, rect.height);

      ctx.strokeStyle = 'rgba(255,255,255,.45)';
      ctx.lineWidth = 1;

      for (let i = 0; i < rect.width + rect.height; i += 18) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i - rect.height, rect.height);
        ctx.stroke();
      }

      ctx.fillStyle = '#66502e';
      ctx.textAlign = 'center';
      ctx.font = '600 10px Arial';
      ctx.fillText('A LITTLE SURPRISE', rect.width / 2, rect.height / 2 - 8);

      ctx.font = 'italic 24px Georgia';
      ctx.fillText('Scratch to reveal', rect.width / 2, rect.height / 2 + 24);
    };

    draw();

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);

    return () => observer.disconnect();
  }, []);

  const reveal = () => {
    if (revealed) return;

    setRevealed(true);

    confetti({
      particleCount: 75,
      spread: 60,
      origin: { y: 0.65 },
      colors: ['#b18a4b', '#ead7ad', '#fffaf0']
    });
  };

  const scratch = (e) => {
    if (revealed) return;

    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();

    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ctx = canvas.getContext('2d');

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineWidth = 38;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();

    if (last.current) {
      ctx.moveTo(last.current.x, last.current.y);
      ctx.lineTo(x, y);
    } else {
      ctx.arc(x, y, 19, 0, Math.PI * 2);
    }

    ctx.stroke();

    last.current = { x, y };
    progress.current += 1;

    if (progress.current > 32) reveal();
  };

  return (
    <div className={`scratch-card ${revealed ? 'revealed' : ''}`}>
      <div className="scratch-under">
        <span className="micro-label">SATURDAY</span>
        <strong>02</strong>
        <span className="scratch-month">JANUARY · 2027</span>
        <span className="scratch-time">8:00 PM ONWARDS</span>
        <span className="scratch-heart">✧</span>
      </div>

      {!revealed && (
        <canvas
          ref={canvasRef}
          className="scratch-canvas"
          onPointerDown={(e) => {
            setScratching(true);
            e.currentTarget.setPointerCapture(e.pointerId);
            last.current = null;
            scratch(e);
          }}
          onPointerMove={(e) => {
            if (scratching) scratch(e);
          }}
          onPointerUp={() => {
            setScratching(false);
            last.current = null;
          }}
          onPointerCancel={() => {
            setScratching(false);
            last.current = null;
          }}
        />
      )}

      {!revealed && (
        <button className="scratch-hint" onClick={reveal}>
          Tap to reveal <Sparkles size={14} />
        </button>
      )}

      {revealed && (
        <div className="scratch-revealed-note">
          We can't wait to celebrate with you
          <Heart size={14} fill="currentColor" />
        </div>
      )}
    </div>
  );
}

/* =========================================
   SAVE DATE
========================================= */

function saveDate() {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Rafay and Asma//Walima//EN',
    'BEGIN:VEVENT',
    'UID:rafay-asma-walima-20270102',
    'DTSTAMP:20261203T000000Z',
    'DTSTART;TZID=Asia/Karachi:20270102T200000',
    'DTEND;TZID=Asia/Karachi:20270103T000000',
    'SUMMARY:Walima of Syed Abdul Rafay Rehan and Asma Hammami',
    'LOCATION:Coral Farm House, Memon Goth, Karachi',
    'DESCRIPTION:Guest Gathering 8:00 PM · Dinner 9:30 PM · Qawwali 10:30 PM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const url = URL.createObjectURL(
    new Blob([ics], { type: 'text/calendar;charset=utf-8' })
  );

  const a = document.createElement('a');
  a.href = url;
  a.download = 'Rafay-and-Asma-Walima.ics';
  a.click();

  URL.revokeObjectURL(url);
}

/* =========================================
   MAIN APP
========================================= */

function App() {
  const [opened, setOpened] = useState(false);
  const [opening, setOpening] = useState(false);
  const [musicOn, setMusicOn] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const audioRef = useRef(null);
  const curtainVideoRef = useRef(null);

  const countdown = useCountdown();

  /* Sections stay naturally scrollable; no scroll-triggered reveal animations. */

  /* OPEN INVITATION */

  const openInvite = async () => {
    if (opening || opened) return;

    setOpening(true);

    const video = curtainVideoRef.current;

    if (!video) {
      setOpened(true);
      setOpening(false);
      return;
    }

    try {
      video.currentTime = 0;
      await video.play();
    } catch (error) {
      console.error('Curtain video playback failed:', error);
      setOpening(false);
      setOpened(true);
    }
  };

  /* VIDEO COMPLETED */

  const finishOpening = () => {
    setOpening(false);
    setOpened(true);

    setTimeout(() => {
      document
        .getElementById('invitation')
        ?.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  };

  /* MUSIC */

  const toggleMusic = async () => {
    if (!audioRef.current) return;

    if (musicOn) {
      audioRef.current.pause();
      setMusicOn(false);
    } else {
      try {
        await audioRef.current.play();
        setMusicOn(true);
      } catch {
        setMusicOn(false);
      }
    }
  };

  const nav = [
    ['Invitation', 'invitation'],
    ['Our story', 'couple'],
    ['The day', 'event'],
    ['Countdown', 'countdown'],
    ['Venue', 'venue'],
    ['RSVP', 'rsvp']
  ];

  return (
    <>
      {/* AUDIO */}

      <audio
        ref={audioRef}
        src="/music/romantic-instrumental.mp3"
        loop
        preload="none"
        onEnded={() => setMusicOn(false)}
      />

      {/* SUBTLE FLOATING FLORAL ATMOSPHERE */}
      {opened && (
        <div className="ambient-petals" aria-hidden="true">
          <span>✿</span>
          <span>❀</span>
          <span>✧</span>
          <span>✿</span>
          <span>❀</span>
          <span>✧</span>
        </div>
      )}

      {/* =================================
          OPENING SCREEN
      ================================= */}

      {!opened && (
        <section className="cinematic-gate" id="home">

          <img
            className="curtain-still"
            src="/images/curtain-background.png"
            alt=""
          />

          <video
            ref={curtainVideoRef}
            className={`curtain-video ${opening ? 'video-visible' : ''}`}
            src="/video/curtain-opening.mp4"
            muted
            playsInline
            preload="auto"
            onEnded={finishOpening}
            onError={() => {
              setOpening(false);
              setOpened(true);
            }}
          />

          {!opening && (
            <div className="gate-content">

              
              <button className="gate-open" onClick={openInvite}>
  TAP
</button>

             

            </div>
          )}

        

        </section>
      )}

      {/* =================================
          MAIN WEBSITE
      ================================= */}

      {opened && (
        <>

          {/* MUSIC BUTTON */}

          <button
            className="music-toggle"
            onClick={toggleMusic}
            aria-label={musicOn ? 'Pause music' : 'Play music'}
          >
            {musicOn ? <Volume2 size={16} /> : <Music2 size={16} />}
            <span>{musicOn ? 'Music on' : 'Play music'}</span>
          </button>

          
          <main>

            {/* =================================
                WALIMA INVITATION — TEXT OVER ANIMATED BACKGROUND
            ================================= */}

            <section
              className="invitation-artwork-section invitation-stage"
              id="invitation"
              aria-label="Walima invitation"
            >
              <img
                className="invitation-backdrop-image"
                src="/images/invitation-card-bg.png"
                alt=""
                aria-hidden="true"
              />

              <div className="invitation-stage-overlay" aria-hidden="true">
                <span className="invitation-sparkle sparkle-one">✦</span>
                <span className="invitation-sparkle sparkle-two">✧</span>
                <span className="invitation-sparkle sparkle-three">✦</span>
                <span className="invitation-sparkle sparkle-four">✧</span>
                <span className="invitation-sparkle sparkle-five">✦</span>
                <span className="invitation-sparkle sparkle-six">✧</span>
                <span className="invitation-petal petal-one">❀</span>
                <span className="invitation-petal petal-two">✿</span>
                <span className="invitation-petal petal-three">❀</span>
              </div>

              <div className="invitation-content">
                <p className="invitation-bismillah invitation-text-item">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </p>
                <p className="invitation-eyebrow invitation-text-item">
                  TOGETHER WITH THEIR FAMILIES
                </p>
                <div className="invitation-rule invitation-text-item"><span>✧</span></div>
                <p className="invitation-request invitation-text-item">
                  REQUEST THE PLEASURE OF YOUR COMPANY AT THE
                </p>
                <h1 className="invitation-walima invitation-text-item">Walima</h1>
                <div className="invitation-names invitation-text-item">
                  <span>Syed Abdul Rafay Rehan</span>
                  <i>&</i>
                  <span>Asma Hammami</span>
                </div>

                
                <div className="invitation-rule invitation-text-item"><span>❀</span></div>

                <div className="invite-details">
                  <p className="invite-day invitation-text-item">SATURDAY</p>

                  <div className="invite-date invitation-text-item">
                    <strong>02</strong>
                    <span>JANUARY</span>
                    <strong>2027</strong>
                  </div>

                  <div className="invite-timings invitation-text-item">
                    <div className="invite-time-item">
                      <span>GUEST GATHERING</span>
                      <strong>8:00 PM</strong>
                    </div>
                    <div className="invite-time-item">
                      <span>DINNER</span>
                      <strong>9:30 PM</strong>
                    </div>
                    <div className="invite-time-item">
                      <span>QAWWALI</span>
                      <strong>10:30 PM</strong>
                    </div>
                  </div>

                  <div className="invite-venue-divider invitation-text-item">
                    <span>✧</span>
                  </div>
                  <p className="invite-venue-label invitation-text-item">VENUE</p>
                  <h2 className="invite-venue-title invitation-text-item">Coral Farm House</h2>
                  <p className="invite-venue-address invitation-text-item">
                    Memon Goth · Karachi
                  </p>
                  <div className="invitation-bottom-ornament invitation-text-item">❧ ✧ ❧</div>
                </div>
              </div>
            </section>

            {/* =================================
                FAMILY MESSAGE
            ================================= */}

            <section className="message-section section-shell">

              <div className="floral-corner floral-a">❀</div>
              <div className="floral-corner floral-b">❀</div>

              <span className="eyebrow">
                A NOTE FROM OUR FAMILIES
              </span>

              <div className="ornament-line">
                — <span>♥</span> —
              </div>

              <p className="message-copy">
                With gratitude to Allah and hearts full of joy,
                we invite you to join us as we celebrate the
                beginning of a beautiful new chapter. Your
                presence and duas will make this occasion
                even more special.
              </p>

              <div className="ornament-line">
                — <span>♥</span> —
              </div>

              <p className="family-signoff">
                Rehan Arif <i>&</i> Family
              </p>

              <p className="eyebrow">
                CORDIALLY INVITE YOU
              </p>

            </section>

            {/* =================================
                QURANIC VERSE
            ================================= */}

            <section className="verse-section">

              <span className="eyebrow">
                A BLESSING FOR THE JOURNEY AHEAD
              </span>

              <p className="arabic verse-arabic">
                وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُم مِّنْ
                أَنفُسِكُمْ أَزْوَاجًا لِّتَسْكُنُوا
                إِلَيْهَا وَجَعَلَ بَيْنَكُم مَّوَدَّةً وَرَحْمَةً
              </p>

              <p className="verse-translation">
                “And among His signs is that He created for you
                spouses from among yourselves, so that you may
                find tranquillity in them, and He placed between
                you affection and mercy.”
              </p>

              <span className="verse-source">
                SURAH AR-RUM · 30:21
              </span>

            </section>

            {/* =================================
                OUR STORY
            ================================= */}

            <section
              className="couple-section section-shell"
              id="couple"
            >

              <div className="section-heading">
                <span className="eyebrow">THE TWO HEARTS</span>
                <h2>Our <i>story</i></h2>
                <div className="ornament-line">
                  — <span>✧</span> —
                </div>
              </div>

              <figure className="our-story-portrait">
                <img
                  src="/images/couple-portrait.png"
                  alt="Portrait of Syed Abdul Rafay Rehan and Asma Hammami"
                />
              </figure>

              <div className="our-story-names">
                <h3>Syed Abdul Rafay Rehan</h3>
                <span className="our-story-amp">&</span>
                <h3>Asma Hammami</h3>
                <div className="ornament-line">
                  — <span>♥</span> —
                </div>
                <p className="eyebrow">TOGETHER WITH LOVE & DUAS</p>
              </div>

            </section>

            {/* =================================
                SCRATCH CARD
            ================================= */}

            <section
              className="scratch-section section-shell"
              id="event"
            >

              <div className="section-heading">

                <span className="eyebrow">
                  A LITTLE SURPRISE
                </span>

                <h2>
                  Scratch to <i>reveal</i>
                </h2>

                <p className="section-intro">
                  A special date, waiting just beneath the surface.
                  Gently scratch the heart to reveal it.
                </p>

              </div>

              <ScratchCard />

            </section>

            {/* =================================
                COUNTDOWN
            ================================= */}

            <section
              className="countdown-section section-shell"
              id="countdown"
            >

              <span className="eyebrow">
                THE MOMENT IS GETTING CLOSER
              </span>

              <h2>
                Counting down to <i>forever</i>
              </h2>

              <div className="countdown-grid">

                {Object.entries(countdown).map(([unit, value]) => (
                  <div className="countdown-cell" key={unit}>
                    <strong>
                      {String(value).padStart(2, '0')}
                    </strong>
                    <span>{unit}</span>
                  </div>
                ))}

              </div>

              <p className="countdown-note">
                Until we celebrate together · Pakistan Standard Time
              </p>

            </section>

            {/* =================================
                EVENT DETAILS
            ================================= */}

            <section className="event-section section-shell">

              <div className="section-heading">

                <span className="eyebrow">
                  KINDLY JOIN US
                </span>

                <h2>
                  The <i>Walima</i>
                </h2>

                <p className="section-intro">
                  An evening of warmth, family, food and celebration.
                </p>

              </div>

              <div className="event-layout">

                <div className="event-info">

                  <div className="info-line">
                    <CalendarDays />
                    <div>
                      <span className="eyebrow">DATE</span>
                      <strong>Saturday, 02 January 2027</strong>
                    </div>
                  </div>

                  <div className="info-line">
                    <Clock3 />
                    <div>
                      <span className="eyebrow">EVENING PROGRAMME</span>
                      <strong>8:00 PM onwards</strong>
                    </div>
                  </div>

                  <div className="info-line">
                    <MapPin />
                    <div>
                      <span className="eyebrow">VENUE</span>
                      <strong>
                        Coral Farm House, Memon Goth, Karachi
                      </strong>
                    </div>
                  </div>

                  <div className="schedule">

                    <span className="eyebrow">
                      THE EVENING
                    </span>

                    <div className="schedule-row">
                      <time>08:00 PM</time>
                      <span className="schedule-dot" />
                      <div>
                        <strong>Guest Gathering</strong>
                        <small>Welcome & reception</small>
                      </div>
                    </div>

                    <div className="schedule-row">
                      <time>09:30 PM</time>
                      <span className="schedule-dot" />
                      <div>
                        <strong>Dinner</strong>
                        <small>Join us for dinner</small>
                      </div>
                    </div>

                    <div className="schedule-row">
                      <time>10:30 PM</time>
                      <span className="schedule-dot" />
                      <div>
                        <strong>Qawwali</strong>
                        <small>An evening of music & celebration</small>
                      </div>
                    </div>

                  </div>

                  <a
                    className="dark-pill"
                    href={MAP_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Navigation size={15} />
                    OPEN VENUE DIRECTIONS
                  </a>

                </div>

                {/* CALENDAR */}

                <div className="calendar-panel">

                  <div className="calendar-month">
                    JANUARY <b>2027</b>
                  </div>

                  <div className="calendar-grid">

                    {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                      <span className="weekday" key={`${d}${i}`}>
                        {d}
                      </span>
                    ))}

                    {Array.from({ length: 5 }, (_, i) => (
                      <span className="empty" key={`e${i}`} />
                    ))}

                    {Array.from({ length: 31 }, (_, i) => (
                      <span
                        key={i + 1}
                        className={i === 1 ? 'selected' : ''}
                      >
                        {i === 1 ? <b>2</b> : i + 1}
                      </span>
                    ))}

                  </div>

                  <div className="calendar-foot">
                    SATURDAY · 8:00 PM ONWARDS
                  </div>

                  <button
                    className="calendar-save"
                    onClick={saveDate}
                  >
                    <CalendarDays size={14} />
                    ADD TO CALENDAR
                  </button>

                </div>

              </div>

            </section>

            {/* =================================
                VENUE
            ================================= */}

            <section className="venue-section" id="venue">

              <div className="venue-image">
                <img
                  src="/images/couple-fireworks.png"
                  alt="Celebration illustration"
                />
              </div>

              <div className="venue-card">

                <span className="eyebrow">
                  WE LOOK FORWARD TO WELCOMING YOU
                </span>

                <MapPin className="venue-pin" />

                <h2>
                  Find <i>us</i>
                </h2>

                <p>Coral Farm House</p>

                <span className="venue-address">
                  Memon Goth · Karachi, Pakistan
                </span>

                <a
                  href={MAP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="dark-pill"
                >
                  <Navigation size={15} />
                  GET DIRECTIONS
                </a>

              </div>

            </section>

            {/* =================================
                RSVP
            ================================= */}

            <section
              className="rsvp-section section-shell"
              id="rsvp"
            >

              <div className="rsvp-frame">

                <span className="eyebrow">
                  YOUR PRESENCE IS OUR PRESENT
                </span>

                <div className="ornament-line">
                  — <span>♥</span> —
                </div>

                <h2>
                  We would be honoured
                  <br />
                  by your <i>presence</i>
                </h2>

                <p>
                  We cannot wait to celebrate this special evening with you.
                </p>

                <p className="family-signoff">
                  Rehan Arif <i>&</i> Family
                </p>

                <div className="closing-dua arabic">
                  بَارَكَ اللَّهُ لَكُمَا وَبَارَكَ عَلَيْكُمَا
                  وَجَمَعَ بَيْنَكُمَا فِي خَيْرٍ
                </div>

                <p className="dua-translation">
                  May Allah bless you both, shower His blessings upon you,
                  and unite you in goodness.
                </p>

                <span className="eyebrow closing-label">
                  WITH LOVE & DUAS · RAFAY & ASMA · 02.01.2027
                </span>

              </div>

            </section>


          </main>

        </>
      )}

    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
