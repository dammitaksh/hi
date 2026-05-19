import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "@studio-freight/lenis";
import styles from "./CardScroll.module.css";

const CardScroll = () => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const stickySectionRef = useRef<HTMLElement | null>(null);
  const stickyHeaderRef = useRef<HTMLHeadingElement | null>(null);
  const cardContainerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<HTMLDivElement[]>([]);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis();
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add("(max-width: 999px)", () => {
        const cards = cardRefs.current;
        const stickyHeader = stickyHeaderRef.current;
        const cardContainer = cardContainerRef.current;

        if (cardContainer) {
          cardContainer.style.cssText = "";
        }

        cards.forEach((card) => {
          if (card) {
            card.style.cssText = "";
          }
        });

        if (stickyHeader) {
          stickyHeader.style.cssText = "";
        }

        return () => {};
      });

      mm.add("(min-width: 1000px)", () => {
        let isGapAnimationCompleted = false;
        let isFlipAnimationCompleted = false;

        const stickySection = stickySectionRef.current;
        const stickyHeader = stickyHeaderRef.current;
        const cardContainer = cardContainerRef.current;
        const cards = cardRefs.current;

        if (!stickySection || !stickyHeader || !cardContainer || cards.length < 3) {
          return () => {};
        }

        ScrollTrigger.create({
          trigger: stickySection,
          start: "top top",
          end: () => `+=${window.innerHeight * 4}px`,
          scrub: 1,
          pin: true,
          pinSpacing: true,
          onUpdate: (self) => {
            const progress = self.progress;

            if (progress >= 0.1 && progress < 0.25) {
              const headerProgress = gsap.utils.mapRange(0.1, 0.25, 0, 1, progress);
              const yValue = gsap.utils.mapRange(0, 1, 40, 0, headerProgress);
              const opacityValue = gsap.utils.mapRange(0, 1, 0, 1, headerProgress);

              gsap.set(stickyHeader, { y: yValue, opacity: opacityValue });
            } else if (progress < 0.1) {
              gsap.set(stickyHeader, { y: 40, opacity: 0 });
            } else if (progress > 0.25) {
              gsap.set(stickyHeader, { y: 0, opacity: 1 });
            }

            if (progress <= 0.25) {
              const widthPercentage = gsap.utils.mapRange(0, 0.25, 75, 60, progress);
              gsap.set(cardContainer, { width: `${widthPercentage}%` });
            } else {
              gsap.set(cardContainer, { width: "60%" });
            }

            if (progress >= 0.35 && !isGapAnimationCompleted) {
              gsap.to(cardContainer, {
                gap: "20px",
                duration: 0.5,
                ease: "power3.out",
              });

              gsap.to(cards, {
                borderRadius: "20px",
                duration: 0.5,
                ease: "power3.out",
              });

              isGapAnimationCompleted = true;
            } else if (progress < 0.35 && isGapAnimationCompleted) {
              gsap.to(cardContainer, {
                gap: "0px",
                duration: 0.5,
                ease: "power3.out",
              });

              gsap.to(cards[0], {
                borderRadius: "20px 0 0 20px",
                duration: 0.5,
                ease: "power3.out",
              });

              gsap.to(cards[1], {
                borderRadius: "0px",
                duration: 0.5,
                ease: "power3.out",
              });

              gsap.to(cards[2], {
                borderRadius: "0 20px 20px 0",
                duration: 0.5,
                ease: "power3.out",
              });

              isGapAnimationCompleted = false;
            }

            if (progress >= 0.7 && !isFlipAnimationCompleted) {
              gsap.to(cards, {
                rotationY: 180,
                duration: 0.75,
                ease: "power3.inOut",
                stagger: 0.1,
              });

              gsap.to([cards[0], cards[2]], {
                y: 30,
                rotationZ: (i: number) => [-15, 15][i],
                duration: 0.75,
                ease: "power3.inOut",
              });

              isFlipAnimationCompleted = true;
            } else if (progress < 0.7 && isFlipAnimationCompleted) {
              gsap.to(cards, {
                rotationY: 0,
                duration: 0.75,
                ease: "power3.inOut",
                stagger: -0.1,
              });

              gsap.to([cards[0], cards[2]], {
                y: 0,
                rotationZ: 0,
                duration: 0.75,
                ease: "power3.inOut",
              });

              isFlipAnimationCompleted = false;
            }
          },
        });

        return () => {};
      });
    }, rootRef);

    let resizeTimer: number | undefined;
    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        ScrollTrigger.refresh();
      }, 250);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return (
    <div ref={rootRef} className={styles.root}>
      <section className={styles.intro}>
        <h1>Every idea begins as a single image</h1>
      </section>
      <section ref={stickySectionRef} className={styles.sticky}>
        <div className={styles.stickyHeader}>
          <h1 ref={stickyHeaderRef}>Three pillars with one purpose</h1>
        </div>
        <div ref={cardContainerRef} className={styles.cardContainer}>
          <div
            id="card-1"
            ref={(el) => {
              if (el) cardRefs.current[0] = el;
            }}
            className={styles.card}
          >
            <div className={styles.cardFront}>
              <img src="card_cover_1.png" alt="" />
            </div>
            <div className={styles.cardBack}>
              <span>( 01 )</span>
              <p>Interactive Web Experiences</p>
            </div>
          </div>
          <div
            id="card-2"
            ref={(el) => {
              if (el) cardRefs.current[1] = el;
            }}
            className={styles.card}
          >
            <div className={styles.cardFront}>
              <img src="card_cover_2.png" alt="" />
            </div>
            <div className={styles.cardBack}>
              <span>( 02 )</span>
              <p>Interactive Web Experiences</p>
            </div>
          </div>
          <div
            id="card-3"
            ref={(el) => {
              if (el) cardRefs.current[2] = el;
            }}
            className={styles.card}
          >
            <div className={styles.cardFront}>
              <img src="card_cover_3.png" alt="" />
            </div>
            <div className={styles.cardBack}>
              <span>( 03 )</span>
              <p>Interactive Web Experiences</p>
            </div>
          </div>
        </div>
      </section>
      <section className={styles.outro}>
        <h1>Every transition leaves a trace</h1>
      </section>
    </div>
  );
};

export default CardScroll;
