"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCart } from "./cart-context";
import { formatUsd } from "@/lib/currency";
import type {
  LinkedProductSummary,
  StoriesStorefrontPayload,
} from "@/lib/stories/types";
import styles from "./stories-reels-section.module.css";

const IMAGE_STORY_DURATION_MS = 5000;

export function StoriesReelsSection({ data }: { data: StoriesStorefrontPayload }) {
  const { settings, categories, reels } = data;
  const { addItem } = useCart();

  // Stories viewer state
  const [storyCatIndex, setStoryCatIndex] = useState<number | null>(null);
  const [storyIndex, setStoryIndex] = useState(0);
  const [storyPaused, setStoryPaused] = useState(false);
  const [storyMuted, setStoryMuted] = useState(true);
  const [storyProgress, setStoryProgress] = useState(0);
  const [storyLoading, setStoryLoading] = useState(false);
  const [storyError, setStoryError] = useState(false);
  const storyVideoRef = useRef<HTMLVideoElement>(null);
  const touchStartRef = useRef<number | null>(null);

  // Reel viewer state
  const [reelIndex, setReelIndex] = useState<number | null>(null);
  const [reelPaused, setReelPaused] = useState(false);
  const [reelMuted, setReelMuted] = useState(false);
  const [reelError, setReelError] = useState(false);
  const [addedId, setAddedId] = useState<string | null>(null);
  const reelVideoRef = useRef<HTMLVideoElement>(null);
  const reelTrackRef = useRef<HTMLDivElement>(null);
  const [canReelPrev, setCanReelPrev] = useState(false);
  const [canReelNext, setCanReelNext] = useState(true);

  const activeCategory = storyCatIndex !== null ? categories[storyCatIndex] : null;
  const activeStory = activeCategory ? activeCategory.stories[storyIndex] : null;
  const activeReel = reelIndex !== null ? reels[reelIndex] : null;

  const updateReelArrows = useCallback(() => {
    const el = reelTrackRef.current;
    if (!el) return;
    setCanReelPrev(el.scrollLeft > 4);
    setCanReelNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateReelArrows();
    window.addEventListener("resize", updateReelArrows);
    return () => window.removeEventListener("resize", updateReelArrows);
  }, [updateReelArrows, reels.length]);

  const closeStoryViewer = useCallback(() => {
    storyVideoRef.current?.pause();
    setStoryCatIndex(null);
    setStoryIndex(0);
    setStoryProgress(0);
    setStoryPaused(false);
    setStoryError(false);
  }, []);

  const stepStory = useCallback(
    (delta: 1 | -1) => {
      if (storyCatIndex === null || !activeCategory) return;
      setStoryError(false);
      setStoryProgress(0);
      const nextIdx = storyIndex + delta;
      if (nextIdx >= 0 && nextIdx < activeCategory.stories.length) {
        setStoryIndex(nextIdx);
        return;
      }
      const nextCat = storyCatIndex + delta;
      if (nextCat >= 0 && nextCat < categories.length) {
        setStoryCatIndex(nextCat);
        setStoryIndex(delta === 1 ? 0 : Math.max(0, categories[nextCat].stories.length - 1));
      } else {
        closeStoryViewer();
      }
    },
    [storyCatIndex, activeCategory, storyIndex, categories, closeStoryViewer],
  );

  // Story timer for image stories
  useEffect(() => {
    if (!activeStory || activeStory.mediaType === "video" || storyPaused || storyError) return;
    const startedAt = Date.now() - (storyProgress / 100) * IMAGE_STORY_DURATION_MS;
    const id = window.setInterval(() => {
      const pct = Math.min(100, ((Date.now() - startedAt) / IMAGE_STORY_DURATION_MS) * 100);
      setStoryProgress(pct);
      if (pct >= 100) {
        window.clearInterval(id);
        stepStory(1);
      }
    }, 80);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeStory?.id, storyPaused, storyError]);

  // Pause video when tab hidden
  useEffect(() => {
    const onVisibility = () => {
      if (document.hidden) {
        storyVideoRef.current?.pause();
        reelVideoRef.current?.pause();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  // Scroll lock & keyboard shortcuts when Story or Reel viewer is open
  useEffect(() => {
    if (storyCatIndex === null && reelIndex === null) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (storyCatIndex !== null) {
        if (event.key === "Escape") closeStoryViewer();
        else if (event.key === "ArrowRight") stepStory(1);
        else if (event.key === "ArrowLeft") stepStory(-1);
        else if (event.key === " ") {
          event.preventDefault();
          setStoryPaused((p) => !p);
        }
      } else if (reelIndex !== null) {
        if (event.key === "Escape") {
          reelVideoRef.current?.pause();
          setReelIndex(null);
        } else if (event.key === "ArrowRight") {
          setReelError(false);
          setReelIndex((i) => (i === null ? 0 : (i + 1) % reels.length));
        } else if (event.key === "ArrowLeft") {
          setReelError(false);
          setReelIndex((i) => (i === null ? 0 : (i - 1 + reels.length) % reels.length));
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [storyCatIndex, reelIndex, closeStoryViewer, stepStory, reels.length]);

  useEffect(() => {
    const video = storyVideoRef.current;
    if (!video || !activeStory || activeStory.mediaType !== "video") return;
    if (storyPaused) video.pause();
    else void video.play().catch(() => {});
  }, [storyPaused, activeStory]);

  useEffect(() => {
    const video = reelVideoRef.current;
    if (!video || !activeReel) return;
    if (reelPaused) video.pause();
    else void video.play().catch(() => {});
  }, [reelPaused, activeReel]);

  function handleAddToCart(product: LinkedProductSummary) {
    if (!product.inStock) return;
    addItem({
      id: product.slug,
      name: product.title,
      price: product.price,
      image: product.image || "/assets/categories/rings-poster.png",
    });
    setAddedId(product.id);
    window.setTimeout(() => setAddedId(null), 1800);
  }

  function scrollReels(dir: -1 | 1) {
    const el = reelTrackRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.round(el.clientWidth * 0.72), behavior: "smooth" });
  }

  const themeClass =
    settings.backgroundTheme === "ivory"
      ? styles.themeIvory
      : settings.backgroundTheme === "linen"
        ? styles.themeLinen
        : styles.themeWhite;

  return (
    <section className={`${styles.section} ${themeClass}`} aria-label="OHIRAA Stories and Watch & Buy">
      <div className={styles.inner}>
        {/* Part A: Circular Stories */}
        {categories.length > 0 && (
          <div className={styles.storiesBlock}>
            <h2 className={styles.heading}>{settings.storiesHeading || "Stories"}</h2>
            {settings.subtitle && <p className={styles.subtitle}>{settings.subtitle}</p>}
            <div className={styles.storiesRow} role="list">
              {categories.map((cat, idx) => (
                <button
                  key={cat.id}
                  type="button"
                  role="listitem"
                  className={styles.storyItem}
                  aria-label={`View ${cat.name} stories`}
                  onClick={() => {
                    reelVideoRef.current?.pause();
                    setReelIndex(null);
                    setStoryCatIndex(idx);
                    setStoryIndex(0);
                    setStoryProgress(0);
                    setStoryPaused(false);
                    setStoryError(false);
                  }}
                >
                  <span className={styles.storyRing}>
                    <span className={styles.storyGap}>
                      <span className={styles.storyThumbWrap}>
                        {cat.coverImageUrl && (
                          <Image
                            src={cat.coverImageUrl}
                            alt={cat.name}
                            fill
                            sizes="80px"
                            className={styles.storyThumbImg}
                            unoptimized
                          />
                        )}
                      </span>
                    </span>
                  </span>
                  <span className={styles.storyLabel}>{cat.name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Part B: Watch & Buy Vertical Reels */}
        {reels.length > 0 && (
          <div className={styles.reelsBlock}>
            <div className={styles.reelsHeader}>
              <h2 className={styles.heading}>{settings.reelsHeading || "Watch & Buy"}</h2>
            </div>
            <div className={styles.reelsTrackWrap}>
              {settings.showControls && reels.length > 4 && (
                <button
                  type="button"
                  className={`${styles.navArrow} ${styles.navPrev}`}
                  aria-label="Previous reels"
                  disabled={!canReelPrev}
                  onClick={() => scrollReels(-1)}
                >
                  ‹
                </button>
              )}

              <div className={styles.reelsTrack} ref={reelTrackRef} onScroll={updateReelArrows}>
                {reels.map((reel, idx) => (
                  <button
                    key={reel.id}
                    type="button"
                    className={styles.reelCard}
                    aria-label={`Play reel: ${reel.title}`}
                    onClick={() => {
                      storyVideoRef.current?.pause();
                      setStoryCatIndex(null);
                      setReelError(false);
                      setReelPaused(false);
                      setReelIndex(idx);
                    }}
                  >
                    {reel.thumbnailUrl ? (
                      <Image
                        src={reel.thumbnailUrl}
                        alt={reel.title}
                        fill
                        loading="lazy"
                        sizes="(max-width: 640px) 58vw, (max-width: 1024px) 32vw, 22vw"
                        className={styles.reelThumb}
                        unoptimized
                      />
                    ) : (
                      <span className={styles.reelFallback}>OHIRAA</span>
                    )}
                    <span className={styles.reelPlayBadge} aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </span>
                  </button>
                ))}
              </div>

              {settings.showControls && reels.length > 4 && (
                <button
                  type="button"
                  className={`${styles.navArrow} ${styles.navNext}`}
                  aria-label="Next reels"
                  disabled={!canReelNext}
                  onClick={() => scrollReels(1)}
                >
                  ›
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Story Viewer Modal */}
      {activeCategory && activeStory && (
        <div
          className={styles.viewerBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`${activeCategory.name} story viewer`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closeStoryViewer();
          }}
        >
          {!activeStory.review && (
            <button
              type="button"
              className={`${styles.modalSideNav} ${styles.modalPrev}`}
              aria-label="Previous story"
              onClick={() => stepStory(-1)}
            >
              ‹
            </button>
          )}

          {activeStory.review ? (
            <div
              className={styles.reviewStoryCard}
              onTouchStart={(e) => {
                touchStartRef.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                if (touchStartRef.current === null) return;
                const dx = e.changedTouches[0].clientX - touchStartRef.current;
                touchStartRef.current = null;
                if (Math.abs(dx) > 40) stepStory(dx < 0 ? 1 : -1);
              }}
            >
              <div className={styles.reviewPhotoStage}>
                <div className={styles.storyProgressBarRow}>
                  {activeCategory.stories.map((s, idx) => (
                    <span key={s.id} className={styles.storyProgressTrack}>
                      <span
                        className={styles.storyProgressFill}
                        style={{
                          display: "block",
                          width: idx < storyIndex ? "100%" : idx === storyIndex ? `${storyProgress}%` : "0%",
                        }}
                      />
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  className={styles.reviewCloseBtn}
                  aria-label="Close review story"
                  onClick={closeStoryViewer}
                >
                  ×
                </button>

                <button
                  type="button"
                  className={`${styles.reviewPhotoArrow} ${styles.reviewPhotoPrev}`}
                  aria-label="Previous review"
                  onClick={() => stepStory(-1)}
                >
                  ‹
                </button>

                <Image
                  src={activeStory.mediaUrl}
                  alt={activeStory.review.title}
                  fill
                  sizes="(max-width: 640px) 100vw, 440px"
                  className={styles.reviewPhotoImg}
                  unoptimized
                />

                <button
                  type="button"
                  className={`${styles.reviewPhotoArrow} ${styles.reviewPhotoNext}`}
                  aria-label="Next review"
                  onClick={() => stepStory(1)}
                >
                  ›
                </button>
              </div>

              <div className={styles.reviewCardBody}>
                <p className={styles.reviewAuthor}>{activeStory.review.author}</p>
                <div
                  className={styles.reviewStars}
                  aria-label={`${activeStory.review.rating} out of 5 stars`}
                >
                  {"★".repeat(activeStory.review.rating)}
                  {"☆".repeat(Math.max(0, 5 - activeStory.review.rating))}
                </div>
                <h3 className={styles.reviewTitle}>{activeStory.review.title}</h3>
                <p className={styles.reviewText}>{activeStory.review.body}</p>
                <div className={styles.reviewFooter}>
                  <span className={styles.reviewDate}>{activeStory.review.displayDate}</span>
                  {activeStory.products[0] && (
                    <Link
                      href={activeStory.products[0].href}
                      className={styles.reviewProductLink}
                      onClick={closeStoryViewer}
                    >
                      View piece →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div
              className={styles.storyViewer}
              onTouchStart={(e) => {
                touchStartRef.current = e.touches[0].clientX;
              }}
              onTouchEnd={(e) => {
                if (touchStartRef.current === null) return;
                const dx = e.changedTouches[0].clientX - touchStartRef.current;
                touchStartRef.current = null;
                if (Math.abs(dx) > 40) stepStory(dx < 0 ? 1 : -1);
              }}
            >
              <div className={styles.storyProgressBarRow}>
                {activeCategory.stories.map((s, idx) => (
                  <span key={s.id} className={styles.storyProgressTrack}>
                    <span
                      className={styles.storyProgressFill}
                      style={{
                        display: "block",
                        width: idx < storyIndex ? "100%" : idx === storyIndex ? `${storyProgress}%` : "0%",
                      }}
                    />
                  </span>
                ))}
              </div>

              <div className={styles.storyTopChrome}>
                <div className={styles.storyHeaderMeta}>
                  {activeCategory.coverImageUrl && (
                    <span className={styles.storyHeaderAvatar}>
                      <Image src={activeCategory.coverImageUrl} alt="" fill sizes="32px" unoptimized />
                    </span>
                  )}
                  <div>
                    <strong>{activeCategory.name}</strong>
                    <small>{activeStory.title}</small>
                  </div>
                </div>
                <div className={styles.viewerControls}>
                  <button
                    type="button"
                    className={styles.viewerIconBtn}
                    aria-label={storyPaused ? "Play story" : "Pause story"}
                    onClick={() => setStoryPaused((p) => !p)}
                  >
                    {storyPaused ? "▶" : "❚❚"}
                  </button>
                  {activeStory.mediaType === "video" && (
                    <button
                      type="button"
                      className={styles.viewerIconBtn}
                      aria-label={storyMuted ? "Unmute story" : "Mute story"}
                      onClick={() => setStoryMuted((m) => !m)}
                    >
                      {storyMuted ? "🔇" : "🔊"}
                    </button>
                  )}
                  <button
                    type="button"
                    className={styles.viewerIconBtn}
                    aria-label="Close story viewer"
                    onClick={closeStoryViewer}
                  >
                    ×
                  </button>
                </div>
              </div>

              {storyLoading && !storyError && <span className={styles.viewerSpinner} aria-hidden="true" />}

              {storyError ? (
                <div className={styles.viewerErrorBox}>This story could not be loaded right now.</div>
              ) : activeStory.mediaType === "video" ? (
                <video
                  ref={storyVideoRef}
                  key={activeStory.id}
                  src={activeStory.mediaUrl}
                  poster={activeStory.thumbnailUrl || undefined}
                  className={styles.viewerMedia}
                  autoPlay
                  playsInline
                  muted={storyMuted}
                  preload="metadata"
                  onLoadStart={() => setStoryLoading(true)}
                  onCanPlay={() => setStoryLoading(false)}
                  onError={() => {
                    setStoryLoading(false);
                    setStoryError(true);
                  }}
                  onTimeUpdate={(e) => {
                    const vid = e.currentTarget;
                    if (vid.duration > 0) setStoryProgress((vid.currentTime / vid.duration) * 100);
                  }}
                  onEnded={() => stepStory(1)}
                />
              ) : (
                <Image
                  src={activeStory.mediaUrl}
                  alt={activeStory.title}
                  fill
                  className={styles.viewerMedia}
                  unoptimized
                  onError={() => setStoryError(true)}
                />
              )}

              <div className={styles.storyTapZones}>
                <button type="button" aria-label="Previous story" onClick={() => stepStory(-1)} />
                <button type="button" aria-label="Next story" onClick={() => stepStory(1)} />
              </div>

              {activeStory.products.length > 0 && (
                <div className={styles.storyBottomDock}>
                  <Link
                    href={activeStory.products[0].href}
                    className={styles.storyProductPill}
                    onClick={closeStoryViewer}
                  >
                    {activeStory.products[0].image && (
                      <Image
                        src={activeStory.products[0].image}
                        alt=""
                        width={40}
                        height={40}
                        unoptimized
                      />
                    )}
                    <div>
                      <strong>{activeStory.products[0].title}</strong>
                      <span>{formatUsd(activeStory.products[0].price)}</span>
                    </div>
                    <span>View →</span>
                  </Link>
                </div>
              )}
            </div>
          )}

          {!activeStory.review && (
            <button
              type="button"
              className={`${styles.modalSideNav} ${styles.modalNext}`}
              aria-label="Next story"
              onClick={() => stepStory(1)}
            >
              ›
            </button>
          )}
        </div>
      )}

      {/* Shoppable Reel Viewer Modal */}
      {activeReel && (
        <div
          className={styles.viewerBackdrop}
          role="dialog"
          aria-modal="true"
          aria-label={`Reel viewer: ${activeReel.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              reelVideoRef.current?.pause();
              setReelIndex(null);
            }
          }}
        >
          {reels.length > 1 && (
            <button
              type="button"
              className={`${styles.modalSideNav} ${styles.modalPrev}`}
              aria-label="Previous reel"
              onClick={() => {
                setReelError(false);
                setReelIndex((i) => (i === null ? 0 : (i - 1 + reels.length) % reels.length));
              }}
            >
              ‹
            </button>
          )}

          <div className={styles.reelModal}>
            <div className={styles.reelModalStage}>
              {activeReel.videoUrl && (
                <div className={styles.reelModalTopbar}>
                  <button
                    type="button"
                    className={styles.viewerIconBtn}
                    aria-label={reelPaused ? "Play reel" : "Pause reel"}
                    onClick={() => setReelPaused((p) => !p)}
                  >
                    {reelPaused ? "▶" : "❚❚"}
                  </button>
                  <button
                    type="button"
                    className={styles.viewerIconBtn}
                    aria-label={reelMuted ? "Unmute reel" : "Mute reel"}
                    onClick={() => setReelMuted((m) => !m)}
                  >
                    {reelMuted ? "🔇" : "🔊"}
                  </button>
                </div>
              )}

              {!activeReel.videoUrl ? (
                <Image
                  src={activeReel.thumbnailUrl || "/assets/lookbook/bloom/image-1.png"}
                  alt={activeReel.title}
                  fill
                  className={`${styles.viewerMedia} ${styles.viewerAmbientMedia}`}
                  unoptimized
                />
              ) : reelError ? (
                <div className={styles.viewerErrorBox}>This video could not be played right now.</div>
              ) : (
                <video
                  ref={reelVideoRef}
                  key={activeReel.id}
                  src={activeReel.videoUrl}
                  poster={activeReel.thumbnailUrl || undefined}
                  className={styles.viewerMedia}
                  autoPlay
                  loop
                  playsInline
                  muted={reelMuted}
                  controls
                  preload="metadata"
                  onError={() => setReelError(true)}
                />
              )}
            </div>

            <div className={styles.reelModalProducts}>
              <div className={styles.reelModalHeader}>
                <div>
                  <h3>{activeReel.title}</h3>
                  {activeReel.description && <p>{activeReel.description}</p>}
                </div>
                <button
                  type="button"
                  className={styles.reelCloseBtn}
                  aria-label="Close reel viewer"
                  onClick={() => {
                    reelVideoRef.current?.pause();
                    setReelIndex(null);
                  }}
                >
                  ×
                </button>
              </div>

              {activeReel.products.length > 0 ? (
                <div className={styles.shoppableList}>
                  {activeReel.products.map((product) => (
                    <article className={styles.shoppableCard} key={product.id}>
                      <div className={styles.shoppableImgWrap}>
                        {product.image && (
                          <Image src={product.image} alt={product.title} fill sizes="74px" unoptimized />
                        )}
                      </div>
                      <div className={styles.shoppableMeta}>
                        <strong>{product.title}</strong>
                        <div className={styles.shoppablePrices}>
                          <span>{formatUsd(product.price)}</span>
                          {product.compareAtPrice && product.compareAtPrice > product.price && (
                            <span className={styles.shoppableCompare}>
                              {formatUsd(product.compareAtPrice)}
                            </span>
                          )}
                        </div>
                        <span
                          className={`${styles.shoppableStock}${!product.inStock ? ` ${styles.shoppableStockOut}` : ""}`}
                        >
                          {product.inStock ? "In stock" : "Out of stock"}
                        </span>
                        <div className={styles.shoppableActions}>
                          <Link
                            href={product.href}
                            className={styles.shoppableViewBtn}
                            onClick={() => {
                              reelVideoRef.current?.pause();
                              setReelIndex(null);
                            }}
                          >
                            View Product
                          </Link>
                          <button
                            type="button"
                            className={styles.shoppableCartBtn}
                            disabled={!product.inStock}
                            onClick={() => handleAddToCart(product)}
                          >
                            {addedId === product.id ? "Added!" : "Add to Bag"}
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className={styles.subtitle} style={{ textAlign: "left", margin: 0 }}>
                  Explore our collections to discover pieces featured in this reel.
                </p>
              )}
            </div>
          </div>

          {reels.length > 1 && (
            <button
              type="button"
              className={`${styles.modalSideNav} ${styles.modalNext}`}
              aria-label="Next reel"
              onClick={() => {
                setReelError(false);
                setReelIndex((i) => (i === null ? 0 : (i + 1) % reels.length));
              }}
            >
              ›
            </button>
          )}
        </div>
      )}
    </section>
  );
}
