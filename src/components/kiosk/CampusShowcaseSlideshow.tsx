import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { SHOWCASE_SLIDES } from '../../config/showcaseSlides';
import type { ShowcaseSlide } from '../../config/showcaseSlides';
import type { KioskScreen } from './KioskHome';

interface CampusShowcaseSlideshowProps {
    onNavigate: (screen: KioskScreen) => void;
}

const SLIDE_INTERVAL_MS = 6000;
const INTERACTION_RESUME_MS = 15000;

export const CampusShowcaseSlideshow: React.FC<CampusShowcaseSlideshowProps> = ({
    onNavigate,
}) => {
    const prefersReducedMotion = useReducedMotion();
    const [imageStatus, setImageStatus] = useState<Record<string, boolean>>({});
    const [activeIndex, setActiveIndex] = useState(0);
    const [isInteracting, setIsInteracting] = useState(false);
    const interactionTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
    const activeDotRef = useRef<HTMLButtonElement | null>(null);

    useEffect(() => {
        const probes = SHOWCASE_SLIDES.map(slide => {
            const image = new Image();
            image.onload = () => setImageStatus(status => ({ ...status, [slide.image]: true }));
            image.onerror = () => setImageStatus(status => ({ ...status, [slide.image]: false }));
            image.src = slide.image;
            return image;
        });

        return () => {
            probes.forEach(image => {
                image.onload = null;
                image.onerror = null;
            });
        };
    }, []);

    const slides = SHOWCASE_SLIDES.filter(slide => imageStatus[slide.image] === true);
    const allImagesChecked = Object.keys(imageStatus).length === SHOWCASE_SLIDES.length;
    const hasMultipleSlides = slides.length >= 2;
    const useInstantTransitions = prefersReducedMotion || !hasMultipleSlides;
    const safeIndex = slides.length > 0 ? activeIndex % slides.length : 0;
    const activeSlide = slides[safeIndex];

    useEffect(() => {
        activeDotRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
    }, [safeIndex]);

    useEffect(() => {
        if (hasMultipleSlides && !isInteracting) {
            const timer = setInterval(() => {
                setActiveIndex(index => (index + 1) % slides.length);
            }, SLIDE_INTERVAL_MS);
            return () => clearInterval(timer);
        }
    }, [hasMultipleSlides, isInteracting, slides.length]);

    useEffect(() => () => {
        if (interactionTimeout.current) clearTimeout(interactionTimeout.current);
    }, []);

    const recordInteraction = () => {
        setIsInteracting(true);
        if (interactionTimeout.current) clearTimeout(interactionTimeout.current);
        interactionTimeout.current = setTimeout(() => {
            setIsInteracting(false);
            interactionTimeout.current = null;
        }, INTERACTION_RESUME_MS);
    };

    const showPrevious = () => {
        if (slides.length > 1) {
            setActiveIndex(index => (index - 1 + slides.length) % slides.length);
        }
    };

    const showNext = () => {
        if (slides.length > 1) {
            setActiveIndex(index => (index + 1) % slides.length);
        }
    };

    return (
        <section
            className="kiosk-showcase"
            aria-label="Campus showcase"
            onPointerDown={recordInteraction}
            onTouchStart={recordInteraction}
            onKeyDown={recordInteraction}
        >
            {slides.map((slide, index) => (
                <img
                    key={slide.image}
                    src={slide.image}
                    alt=""
                    aria-hidden="true"
                    className={`kiosk-showcase-image ${index === safeIndex ? 'is-active' : ''} ${useInstantTransitions ? 'is-instant' : ''}`}
                />
            ))}

            <div className="kiosk-showcase-scrim" aria-hidden="true" />

            {activeSlide ? (
                <>
                    {activeSlide.linkTarget && (
                        <button
                            type="button"
                            className="kiosk-showcase-slide-link"
                            aria-label={`Open ${activeSlide.headline}`}
                            onClick={() => {
                                if (activeSlide.linkTarget) onNavigate(activeSlide.linkTarget);
                            }}
                        />
                    )}
                    <ShowcaseSlideContent slide={activeSlide} />
                </>
            ) : (
                <p className="kiosk-showcase-loading">
                    {allImagesChecked
                        ? 'Campus showcase photos are unavailable.'
                        : 'Loading campus showcase...'}
                </p>
            )}

            <p className="kiosk-showcase-credit">Photos: R.M.K. Engineering College</p>

            {hasMultipleSlides && (
                <div className="kiosk-showcase-controls">
                    <button
                        type="button"
                        className="kiosk-showcase-nav"
                        onClick={showPrevious}
                        aria-label="Previous showcase slide"
                    >
                        <ChevronLeft size={26} aria-hidden="true" />
                        <span>Previous</span>
                    </button>
                    <div className="kiosk-showcase-dots" role="tablist" aria-label="Choose campus showcase slide">
                        {slides.map((slide, index) => (
                            <button
                                key={slide.image}
                                type="button"
                                role="tab"
                                aria-selected={index === safeIndex}
                                aria-label={`Showcase slide ${index + 1}: ${slide.headline}`}
                                className={`kiosk-showcase-dot ${index === safeIndex ? 'is-active' : ''}`}
                                ref={index === safeIndex ? activeDotRef : null}
                                onClick={() => setActiveIndex(index)}
                            >
                                <span aria-hidden="true" />
                            </button>
                        ))}
                    </div>
                    <button
                        type="button"
                        className="kiosk-showcase-nav"
                        onClick={showNext}
                        aria-label="Next showcase slide"
                    >
                        <span>Next</span>
                        <ChevronRight size={26} aria-hidden="true" />
                    </button>
                </div>
            )}
        </section>
    );
};

interface ShowcaseSlideContentProps {
    slide: ShowcaseSlide;
}

const ShowcaseSlideContent: React.FC<ShowcaseSlideContentProps> = ({ slide }) => (
    <div className="kiosk-showcase-copy" key={slide.image}>
        <h2>{slide.headline}</h2>
        <p>{slide.subtext}</p>
    </div>
);
