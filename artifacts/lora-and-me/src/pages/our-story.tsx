import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { Link } from 'wouter';
import { BagPanel, SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { OUR_STORY_IMAGES } from '@/data/our-story-images';
import './our-story.css';

type NamePartKey = 'lora' | 'and' | 'me';

const OUR_STORY_SEO = {
  title: 'Our Story | Lora & Me',
  description:
    'Meet Lora & Me. Thoughtfully chosen jewellery for everyday moments, personal style and the little things that make you feel more like yourself.',
} as const;

const NAME_PARTS: Array<{
  key: NamePartKey;
  label: string;
  ariaLabel: string;
  lead: string;
  sub: string;
}> = [
  {
    key: 'lora',
    label: 'Lora',
    ariaLabel: 'Lora',
    lead: "That's me.",
    sub: 'Sharing the pieces I love with you.',
  },
  {
    key: 'and',
    label: '&',
    ariaLabel: 'And',
    lead: "That's what connects us.",
    sub: "A shared love for life's little things.",
  },
  {
    key: 'me',
    label: 'Me',
    ariaLabel: 'Me',
    lead: "That's you.",
    sub: 'Your style. Your moments. Your stories.',
  },
];

function getInitialDevPreview(): {
  initialSelected: NamePartKey;
  ctaHover: boolean;
  scrollTarget: string | null;
  eagerAll: boolean;
} {
  if (!import.meta.env.DEV || typeof window === 'undefined') {
    return { initialSelected: 'me', ctaHover: false, scrollTarget: null, eagerAll: false };
  }
  const params = new URLSearchParams(window.location.search);
  const nameParam = params.get('storyName');
  const initialSelected: NamePartKey =
    nameParam === 'lora' || nameParam === 'and' || nameParam === 'me' ? nameParam : 'me';
  const ctaHover = params.get('storyCtaHover') === '1';
  const scrollTarget = params.get('storyScroll');
  const eagerAll = params.get('storyFullPage') === '1';
  return { initialSelected, ctaHover, scrollTarget, eagerAll };
}

function HandwrittenUnderline() {
  return (
    <svg
      className="our-story-name-underline"
      viewBox="0 0 120 10"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2 6.8 C 28 3.6, 74 8.0, 118 4.4"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export default function OurStoryPage() {
  const devPreview = getInitialDevPreview();
  const [selectedKey, setSelectedKey] = useState<NamePartKey>(devPreview.initialSelected);
  const [hoveredKey, setHoveredKey] = useState<NamePartKey | null>(null);
  const [motionReady, setMotionReady] = useState(false);
  const tabRefs = useRef<Record<NamePartKey, HTMLButtonElement | null>>({
    lora: null,
    and: null,
    me: null,
  });

  const activeKey: NamePartKey = hoveredKey ?? selectedKey;

  useEffect(() => {
    const previousTitle = document.title;
    document.title = OUR_STORY_SEO.title;

    let descMeta = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    const createdMeta = !descMeta;
    const previousDesc = descMeta?.getAttribute('content') ?? null;
    if (!descMeta) {
      descMeta = document.createElement('meta');
      descMeta.name = 'description';
      document.head.appendChild(descMeta);
    }
    descMeta.setAttribute('content', OUR_STORY_SEO.description);

    if (devPreview.scrollTarget) {
      const targetEl = document.getElementById(devPreview.scrollTarget);
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'auto', block: 'center' });
      }
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    return () => {
      document.title = previousTitle;
      if (createdMeta) {
        descMeta?.remove();
      } else if (descMeta && previousDesc !== null) {
        descMeta.setAttribute('content', previousDesc);
      }
    };
  }, [devPreview.scrollTarget]);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof IntersectionObserver === 'undefined') {
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || devPreview.scrollTarget || devPreview.eagerAll) {
      return;
    }

    const targets = Array.from(document.querySelectorAll<HTMLElement>('.our-story-reveal'));
    if (!targets.length) return;

    setMotionReady(true);

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' },
    );

    targets.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.92) {
        el.classList.add('is-visible');
      } else {
        observer.observe(el);
      }
    });

    return () => observer.disconnect();
  }, [devPreview.scrollTarget, devPreview.eagerAll]);

  const handleTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % NAME_PARTS.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + NAME_PARTS.length) % NAME_PARTS.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = NAME_PARTS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const nextPart = NAME_PARTS[nextIndex];
      setHoveredKey(null);
      setSelectedKey(nextPart.key);
      tabRefs.current[nextPart.key]?.focus();
    }
  };

  const morning = OUR_STORY_IMAGES.morning;
  const wearing = OUR_STORY_IMAGES.wearing;
  const signatureSrc = `${import.meta.env.BASE_URL}brand/signature-lora-with-heart-wine.svg`;

  return (
    <div className={`our-story-page${motionReady ? ' is-motion-ready' : ''}`}>
      <SiteHeader />

      <main>
        {/* Chapter One — The beginning */}
        <section className="our-story-ch1" aria-labelledby="our-story-ch1-heading">
          <div className="our-story-container">
            <header className="our-story-ch1-header">
              <h1 id="our-story-ch1-heading" className="our-story-ch1-title">
                <span className="our-story-ch1-line1">It started with</span>
                <span className="our-story-ch1-line2">the little things.</span>
              </h1>
            </header>

            <figure className="our-story-hero-figure">
              <img
                src={morning.src}
                alt={morning.alt}
                width={morning.width}
                height={morning.height}
                loading="eager"
                fetchPriority="high"
                decoding="async"
                className="our-story-hero-img"
                style={
                  {
                    aspectRatio: morning.aspectRatio,
                    '--img-pos-desktop': morning.objectPosition.desktop,
                    '--img-pos-mobile': morning.objectPosition.mobile,
                  } as CSSProperties
                }
              />
            </figure>

            <div className="our-story-intro our-story-reveal">
              <p>The earrings I reach for on an ordinary Monday.</p>
              <p>The ring that makes a simple outfit feel a little more like me.</p>
              <p>The pieces I love enough to tell a friend about.</p>
              <p>
                I wanted to create a space to share pieces like these — thoughtfully chosen, easy
                to wear, and easy to love.
              </p>
              <p className="our-story-intro-emphasis">That&apos;s what Lora &amp; Me is all about.</p>
            </div>
          </div>
        </section>

        {/* Chapter Two — The connection */}
        <section
          id="our-story-chapter-two"
          className="our-story-ch2"
          aria-labelledby="our-story-ch2-heading"
        >
          <div className="our-story-container">
            <div className="our-story-ch2-inner our-story-reveal">
              <h2 id="our-story-ch2-heading" className="our-story-ch2-label">
                Behind the name
              </h2>

              <div
                className="our-story-name-trio"
                role="tablist"
                aria-label="Meaning behind the name Lora & Me"
                onPointerLeave={(event) => {
                  if (event.pointerType === 'mouse') {
                    setHoveredKey(null);
                  }
                }}
              >
                {NAME_PARTS.map((part, index) => {
                  const isActive = activeKey === part.key;
                  const isSelected = selectedKey === part.key;
                  return (
                    <button
                      key={part.key}
                      ref={(el) => {
                        tabRefs.current[part.key] = el;
                      }}
                      type="button"
                      role="tab"
                      id={`our-story-tab-${part.key}`}
                      aria-selected={isSelected}
                      aria-controls="our-story-name-meaning-panel"
                      aria-label={part.ariaLabel}
                      tabIndex={isSelected ? 0 : -1}
                      className={`our-story-name-word${isActive ? ' is-active' : ''}`}
                      data-testid={`our-story-name-${part.key}`}
                      onPointerEnter={(event) => {
                        if (event.pointerType === 'mouse') {
                          setHoveredKey(part.key);
                        }
                      }}
                      onClick={() => {
                        setHoveredKey(null);
                        setSelectedKey(part.key);
                      }}
                      onKeyDown={(event) => handleTabKeyDown(event, index)}
                    >
                      <span>{part.label}</span>
                      <HandwrittenUnderline />
                    </button>
                  );
                })}
              </div>

              <div
                id="our-story-name-meaning-panel"
                role="tabpanel"
                aria-labelledby={`our-story-tab-${selectedKey}`}
                aria-live="polite"
                className="our-story-ch2-copy-stack"
                data-active-meaning={activeKey}
              >
                {NAME_PARTS.map((part) => {
                  const isActive = activeKey === part.key;
                  return (
                    <div
                      key={part.key}
                      className={`our-story-ch2-copy-item${isActive ? ' is-active' : ''}`}
                      aria-hidden={!isActive}
                    >
                      <p className="our-story-ch2-lead">{part.lead}</p>
                      <p className="our-story-ch2-sub">{part.sub}</p>
                    </div>
                  );
                })}
              </div>

              <hr className="our-story-ch2-divider" />

              <p className="our-story-ch2-closing">
                <span className="our-story-ch2-closing-sans">Lora shares.</span>
                <span className="our-story-ch2-closing-serif">You make it yours.</span>
              </p>
            </div>
          </div>
        </section>

        {/* Chapter Three — The belief */}
        <section className="our-story-ch3" aria-labelledby="our-story-ch3-heading">
          <div className="our-story-container">
            <div className="our-story-split our-story-reveal">
              <figure className="our-story-portrait-figure">
                <img
                  src={wearing.src}
                  alt={wearing.alt}
                  width={wearing.width}
                  height={wearing.height}
                  loading={devPreview.eagerAll ? 'eager' : 'lazy'}
                  decoding={devPreview.eagerAll ? 'sync' : 'async'}
                  className="our-story-portrait-img"
                  style={
                    {
                      aspectRatio: wearing.aspectRatio,
                      '--img-pos-desktop': wearing.objectPosition.desktop,
                      '--img-pos-mobile': wearing.objectPosition.mobile,
                    } as CSSProperties
                  }
                />
              </figure>

              <div className="our-story-split-text">
                <h2 id="our-story-ch3-heading" className="our-story-ch3-heading">
                  <span className="our-story-ch3-heading-sans">My favourites.</span>
                  <span className="our-story-ch3-heading-serif">Your way.</span>
                </h2>
                <div className="our-story-ch3-copy">
                  <p className="our-story-ch3-body">
                    I choose pieces with the little details in mind — how they feel, how they fit
                    into your day, and how naturally they become part of your everyday life.
                  </p>
                  <p className="our-story-ch3-body">
                    Something beautiful shouldn&apos;t have to feel out of reach.
                  </p>
                </div>
              </div>
            </div>

            <div className="our-story-statement our-story-reveal">
              <p className="our-story-statement-lead">
                You don&apos;t need a special occasion, a perfect outfit, or a reason to wear
                something you love.
              </p>
              <p className="our-story-statement-focal">Just be you.</p>
              <p className="our-story-statement-tail">That&apos;s always been enough.</p>
            </div>
          </div>
        </section>

        {/* Chapter Four — The little note */}
        <section
          id="our-story-chapter-four"
          className="our-story-ch4"
          aria-labelledby="our-story-ch4-heading"
        >
          <div className="our-story-container">
            <div className="our-story-note-wrap our-story-reveal">
              <article className="our-story-note-card">
                <h2 id="our-story-ch4-heading" className="our-story-note-salutation">
                  Dear you,
                </h2>
                <p className="our-story-note-message">
                  <span>From my drawer</span>
                  <span>to yours.</span>
                </p>
                <div className="our-story-note-signoff">
                  <span className="our-story-note-love">Love,</span>
                  <img
                    src={signatureSrc}
                    alt="Lora. ♡"
                    width={118}
                    height={42}
                    className="our-story-note-signature"
                  />
                </div>
              </article>

              <div className="our-story-cta-wrap">
                <Link
                  href="/shop"
                  className={`our-story-ghost-cta${devPreview.ctaHover ? ' is-preview-hover' : ''}`}
                  data-testid="our-story-shop-cta"
                >
                  <span>Find something you love</span>
                  <span className="our-story-ghost-cta-arrow" aria-hidden="true">
                    ↗
                  </span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
      <BagPanel />
    </div>
  );
}
