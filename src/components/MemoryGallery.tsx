import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { weddingConfig, type GalleryItem } from '../config/weddingConfig';
import { useWind } from '../context/WindContext';
import { ResponsivePicture } from './ResponsivePicture';
import './MemoryGallery.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Chapter V — Memories:
 * Asymmetrical editorial photography gallery ("memories suspended in time").
 * Features soft clip-path reveals, slow photographic zoom, subtle depth parallax,
 * and an accessible native <dialog closedby="any"> fullscreen viewer with swipe & keyboard nav.
 */
export const MemoryGallery: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartXRef = useRef<number | null>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const { reducedMotion } = useWind();

  const items: GalleryItem[] = weddingConfig.gallery;

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || reducedMotion) return;

    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.memory-plate').forEach((plate) => {
        gsap.fromTo(
          plate,
          { opacity: 0, clipPath: 'inset(8% 0% 8% 0%)' },
          {
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 1.3,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: plate,
              start: 'top 84%',
              toggleActions: 'play none none reverse',
            },
          }
        );

        const img = plate.querySelector('.memory-plate__img');
        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.09, yPercent: -3 },
            {
              scale: 1.0,
              yPercent: 3,
              ease: 'none',
              scrollTrigger: {
                trigger: plate,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.1,
              },
            }
          );
        }
      });
    }, section);

    return () => ctx.revert();
  }, [reducedMotion]);

  const openViewer = (index: number) => {
    setActiveIndex(index);
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) {
      dialog.showModal();
    }
  };

  const closeViewer = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setActiveIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? 0 : (prev - 1 + items.length) % items.length));
  }, [items.length]);

  const showNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? 0 : (prev + 1) % items.length));
  }, [items.length]);

  // Fallback for browsers without native <dialog closedby="any"> + keyboard arrow nav
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const onClose = () => {
      dialog.returnValue = '';
      setActiveIndex(null);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (!dialog.open) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showNext();
      }
    };

    dialog.addEventListener('close', onClose);
    dialog.addEventListener('keydown', onKeyDown);

    // Fallback for Safari / older engines lacking closedBy
    let cleanupFallback = () => {};
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false;
      const outside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = outside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && outside(e)) dialog.close();
      };
      dialog.addEventListener('pointerdown', onPointerDown);
      dialog.addEventListener('pointerup', onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener('pointerdown', onPointerDown);
        dialog.removeEventListener('pointerup', onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener('close', onClose);
      dialog.removeEventListener('keydown', onKeyDown);
      cleanupFallback();
    };
  }, [showNext, showPrev]);

  const activeItem = activeIndex !== null ? items[activeIndex] : null;

  return (
    <section
      ref={sectionRef}
      id="chapter-five"
      className="chapter-five"
      aria-labelledby="chapter-five-title"
    >
      <div className="chapter-five__inner">
        <header className="chapter-five__header">
          <p className="chapter-eyebrow">{weddingConfig.story.chapterFive.eyebrow}</p>
          <h2 id="chapter-five-title" className="chapter-heading">
            {weddingConfig.story.chapterFive.title}
          </h2>
          <p className="chapter-five__subtitle">{weddingConfig.story.chapterFive.subtitle}</p>
        </header>

        <div className="memory-gallery">
          {items.map((item, idx) => (
            <figure
              key={item.id}
              className={`memory-plate memory-plate--${item.layout}`}
            >
              <button
                type="button"
                className="memory-plate__trigger"
                onClick={() => openViewer(idx)}
                aria-label={`Open ${item.chapterNote}: ${item.alt}`}
                style={{ aspectRatio: item.aspectRatio }}
              >
                <ResponsivePicture
                  srcBase={item.srcBase}
                  alt={item.alt}
                  className="memory-plate__img"
                />
                <span className="memory-plate__vignette" aria-hidden="true" />
              </button>
              <figcaption className="memory-plate__caption">
                <span className="memory-plate__plate-num">{item.chapterNote}</span>
                <span className="memory-plate__text">{item.caption}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Native Accessible Fullscreen Lightbox */}
      <dialog
        ref={dialogRef}
        className="memory-lightbox"
        {...({ closedby: 'any' } as React.HTMLAttributes<HTMLDialogElement>)}
        aria-labelledby="lightbox-title"
        onTouchStart={(e) => {
          touchStartXRef.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartXRef.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
          const delta = endX - touchStartXRef.current;
          if (Math.abs(delta) > 48) {
            if (delta > 0) showPrev();
            else showNext();
          }
          touchStartXRef.current = null;
        }}
      >
        {activeItem && (
          <div className="memory-lightbox__stage">
            <div className="memory-lightbox__topbar">
              <h1 id="lightbox-title" className="memory-lightbox__title">
                {activeItem.chapterNote}
              </h1>
              <button
                type="button"
                className="memory-lightbox__close"
                onClick={closeViewer}
                aria-label="Close fullscreen photograph"
                autoFocus
              >
                <X size={20} strokeWidth={1.5} aria-hidden="true" />
                <span>Close</span>
              </button>
            </div>

            <div className="memory-lightbox__media-wrap">
              <button
                type="button"
                className="memory-lightbox__nav memory-lightbox__nav--prev"
                onClick={showPrev}
                aria-label="Previous photograph"
              >
                <ChevronLeft size={24} strokeWidth={1.4} aria-hidden="true" />
              </button>

              <figure className="memory-lightbox__figure">
                <img
                  src={`/images/${activeItem.srcBase}-lg.webp`}
                  alt={activeItem.alt}
                  className="memory-lightbox__img"
                />
                <figcaption className="memory-lightbox__caption">
                  {activeItem.caption}
                </figcaption>
              </figure>

              <button
                type="button"
                className="memory-lightbox__nav memory-lightbox__nav--next"
                onClick={showNext}
                aria-label="Next photograph"
              >
                <ChevronRight size={24} strokeWidth={1.4} aria-hidden="true" />
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
};
