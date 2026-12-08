import { useEffect, type CSSProperties } from 'react';
import { Link } from 'wouter';
import { BagPanel, SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { OUR_STORY_IMAGES } from '@/data/our-story-images';
import './our-story.css';

export default function OurStoryPage() {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    const previousTitle = document.title;
    document.title = 'Our Story | Lora & Me';
    return () => {
      document.title = previousTitle;
    };
  }, []);

  const morning = OUR_STORY_IMAGES.morning;
  const wearing = OUR_STORY_IMAGES.wearing;
  const signatureSrc = `${import.meta.env.BASE_URL}brand/signature-lora-with-heart-wine.svg`;

  return (
    <div className="our-story-page">
      <SiteHeader />

      <main>
        {/* Chapter One — The beginning */}
        <section className="our-story-ch1" aria-labelledby="our-story-ch1-heading">
          <div className="our-story-container">
            <header className="our-story-ch1-header">
              <p className="our-story-eyebrow">A LITTLE ABOUT US</p>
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
                decoding="async"
                className="our-story-hero-img"
                style={
                  {
                    '--img-pos-desktop': morning.objectPosition.desktop,
                    '--img-pos-mobile': morning.objectPosition.mobile,
                  } as CSSProperties
                }
              />
            </figure>

            <div className="our-story-intro">
              <p>The earrings I reach for on an ordinary Monday.</p>
              <p>The ring that makes a simple outfit feel a little more like me.</p>
              <p>The pieces I love enough to tell a friend about.</p>
              <p className="our-story-intro-emphasis">That&apos;s what Lora &amp; Me is all about.</p>
            </div>
          </div>
        </section>

        {/* Chapter Two — The connection */}
        <section className="our-story-ch2" aria-labelledby="our-story-ch2-heading">
          <div className="our-story-container">
            <div className="our-story-ch2-inner">
              <h2 id="our-story-ch2-heading" className="our-story-eyebrow">
                A LITTLE MEANING BEHIND OUR NAME
              </h2>

              <p className="our-story-name-trio" aria-label="Lora & Me — Me highlighted">
                <span className="our-story-name-muted">Lora</span>
                <span className="our-story-name-muted" aria-hidden="true">
                  &amp;
                </span>
                <span className="our-story-name-active">Me</span>
              </p>

              <div className="our-story-ch2-copy">
                <p className="our-story-ch2-lead">The one who makes it hers.</p>
                <p className="our-story-ch2-sub">
                  Your style. Your little rituals. Your way of being you.
                </p>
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
            <div className="our-story-split">
              <figure className="our-story-portrait-figure">
                <img
                  src={wearing.src}
                  alt={wearing.alt}
                  width={wearing.width}
                  height={wearing.height}
                  loading="eager"
                  decoding="async"
                  className="our-story-portrait-img"
                  style={
                    {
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
                <p className="our-story-ch3-body">
                  Thoughtfully chosen, not to tell you who to be, but to give you more ways to be
                  yourself.
                </p>
              </div>
            </div>

            <div className="our-story-statement">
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
        <section className="our-story-ch4" aria-labelledby="our-story-ch4-heading">
          <div className="our-story-container">
            <div className="our-story-note-wrap">
              <article className="our-story-note-card">
                <h2 id="our-story-ch4-heading" className="our-story-eyebrow">
                  A LITTLE NOTE FOR YOU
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
                  className="our-story-ghost-cta"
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
