"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from "react";

type ShopTextContentProps = {
  text: string;
  animation?: string;
};

function BouncingBallText({ text }: { text: string }) {
  const contentRef = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const content = contentRef.current;
    if (!content) return;

    const ball = content.querySelector<HTMLElement>("[data-bouncer-ball]");
    const words = Array.from(content.querySelectorAll<HTMLElement>("[data-bouncer-word]"));
    if (!ball || !words.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      words.forEach((word) => word.classList.add("lit"));
      return () => words.forEach((word) => word.classList.remove("lit"));
    }

    let active = true;
    const timers = new Set<number>();
    const schedule = (callback: () => void, delay: number) => {
      const timer = window.setTimeout(() => {
        timers.delete(timer);
        if (active) callback();
      }, delay);
      timers.add(timer);
    };

    const startCycle = () => {
      if (!active) return;
      words.forEach((word) => word.classList.remove("lit"));

      const contentRect = content.getBoundingClientRect();
      const firstRect = words[0].getBoundingClientRect();
      ball.style.transition = "none";
      ball.style.left = "-0.5em";
      ball.style.top = `${firstRect.top - contentRect.top}px`;
      ball.style.opacity = "1";
      void ball.offsetWidth;

      let delay = 0;
      words.forEach((word) => {
        const wordRect = word.getBoundingClientRect();
        const duration = Math.max(70, wordRect.width * 7);
        const targetLeft = wordRect.left - contentRect.left + wordRect.width / 2;
        const targetTop = wordRect.top - contentRect.top;
        const jumpHeight = wordRect.height * 1.25;

        schedule(() => {
          ball.style.transition = `left ${duration}ms cubic-bezier(.25,.1,.25,1), top ${duration / 2}ms cubic-bezier(.25,.1,.25,1), opacity 180ms ease`;
          void ball.offsetWidth;
          ball.style.left = `${targetLeft}px`;
          ball.style.top = `${targetTop - jumpHeight}px`;

          schedule(() => {
            ball.style.top = `${targetTop}px`;
          }, duration / 2);
          schedule(() => word.classList.add("lit"), duration);
        }, delay);

        delay += duration;
      });

      schedule(() => {
        ball.style.opacity = "0";
        schedule(() => {
          ball.style.transition = "none";
          schedule(startCycle, 450);
        }, 180);
      }, delay);
    };

    startCycle();
    const resizeObserver = new ResizeObserver(() => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
      startCycle();
    });
    resizeObserver.observe(content);
    document.fonts?.ready.then(() => {
      if (!active) return;
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
      startCycle();
    });

    return () => {
      active = false;
      timers.forEach((timer) => window.clearTimeout(timer));
      resizeObserver.disconnect();
      words.forEach((word) => word.classList.remove("lit"));
    };
  }, [text]);

  const parts = text.split(/(\s+)/u);

  return (
    <span ref={contentRef} data-bouncer-content>
      {parts.map((part, index) => /\s/u.test(part)
        ? <span key={`space-${index}`} data-bouncer-space>{part}</span>
        : <span key={`word-${index}`} data-bouncer-word>{part}</span>)}
      <span data-bouncer-ball aria-hidden="true" />
    </span>
  );
}

export function ShopTextContent({ text, animation }: ShopTextContentProps) {
  const contentRef = useRef<HTMLSpanElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [typedText, setTypedText] = useState(text);
  const gradientId = useId().replace(/:/g, "");

  useEffect(() => {
    if (animation !== "typewriter" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let characterIndex = text.length;
    let deleting = true;
    let timeout: ReturnType<typeof setTimeout>;

    const typeLoop = () => {
      if (deleting) {
        characterIndex -= 1;
        if (characterIndex <= 0) {
          characterIndex = 0;
          deleting = false;
          setTypedText("");
          timeout = setTimeout(typeLoop, 500);
          return;
        }
        setTypedText(text.slice(0, characterIndex));
        timeout = setTimeout(typeLoop, 85);
        return;
      }

      characterIndex += 1;
      setTypedText(text.slice(0, characterIndex));
      if (characterIndex >= text.length) {
        deleting = true;
        timeout = setTimeout(typeLoop, 2200);
        return;
      }
      timeout = setTimeout(typeLoop, 140 + Math.random() * 50);
    };

    timeout = setTimeout(typeLoop, 2200);
    return () => clearTimeout(timeout);
  }, [text, animation]);

  useLayoutEffect(() => {
    if (animation !== "flickerReveal") return;
    const content = contentRef.current;
    if (!content) return;

    const characters = Array.from(content.querySelectorAll<HTMLElement>("[data-flicker-reveal-char]"));
    const activeCharacters = characters.filter((character) => character.textContent?.trim());
    if (!activeCharacters.length || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let active = true;
    let interval: number | undefined;
    let resetTimeout: number | undefined;

    const startCycle = () => {
      characters.forEach((character) => {
        character.classList.remove("on");
        character.classList.add("white");
      });
      let ticks = 0;
      interval = window.setInterval(() => {
        if (!active) return;
        ticks += 1;
        if (ticks >= 100) {
          if (interval !== undefined) window.clearInterval(interval);
          characters.forEach((character) => {
            character.classList.remove("on");
            character.classList.add("white");
          });
          resetTimeout = window.setTimeout(startCycle, 1600);
          return;
        }

        const character = activeCharacters[Math.floor(Math.random() * activeCharacters.length)];
        if (character.classList.contains("on")) {
          character.classList.remove("on");
          character.classList.add("white");
        } else {
          character.classList.remove("white");
          character.classList.add("on");
        }
      }, 20);
    };

    startCycle();
    return () => {
      active = false;
      if (interval !== undefined) window.clearInterval(interval);
      if (resetTimeout !== undefined) window.clearTimeout(resetTimeout);
    };
  }, [text, animation]);

  useEffect(() => {
    if (animation !== "gradientDraw") return;
    const svg = svgRef.current;
    if (!svg) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      svg.dataset.visible = "true";
      return;
    }

    if (!("IntersectionObserver" in window)) {
      svg.dataset.visible = "true";
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      svg.dataset.visible = "true";
      observer.disconnect();
    }, { threshold: 0.25 });

    observer.observe(svg);
    return () => observer.disconnect();
  }, [animation, text]);

  useLayoutEffect(() => {
    if (animation !== "escapeReveal") return;
    const content = contentRef.current;
    if (!(content instanceof HTMLElement)) return;

    const revealWindow = content.querySelector<HTMLElement>("[data-escape-window]");
    const remainder = content.querySelector<HTMLElement>("[data-escape-remainder]");
    if (!revealWindow || !remainder) return;

    let active = true;
    const measure = () => {
      if (!active) return;
      const width = remainder.getBoundingClientRect().width;
      revealWindow.style.setProperty("--escape-reveal-width", `${width}px`);
      revealWindow.style.setProperty("--escape-reveal-offset", `${-width}px`);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(remainder);
    document.fonts?.ready.then(measure);

    return () => {
      active = false;
      observer.disconnect();
    };
  }, [animation, text]);

  useLayoutEffect(() => {
    if (animation !== "scramble") return;
    const content = contentRef.current;
    if (!content) return;

    const characters = Array.from(content.querySelectorAll<HTMLElement>("[data-scramble-char]"));
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const sourceCharacters = Array.from(text);
    const randomCharacters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$";
    const timeouts = new Set<number>();
    const intervals = new Set<number>();
    let active = true;

    const randomCharacter = () => randomCharacters[Math.floor(Math.random() * randomCharacters.length)];
    const schedule = (callback: () => void, delay: number) => {
      const timeout = window.setTimeout(() => {
        timeouts.delete(timeout);
        callback();
      }, delay);
      timeouts.add(timeout);
    };
    const play = () => {
      let cycleDuration = 0;

      characters.forEach((character, index) => {
        const target = sourceCharacters[index];
        if (target === " ") return;

        const startDelay = index * 40;
        const settleAfter = 8 + Math.floor(Math.random() * 6);
        cycleDuration = Math.max(cycleDuration, startDelay + settleAfter * 50);
        character.textContent = randomCharacter();
        character.style.color = "#7c5cff";
        character.style.setProperty("-webkit-text-fill-color", "#7c5cff");

        schedule(() => {
          let ticks = 0;
          const interval = window.setInterval(() => {
            if (!active) return;
            const settled = ticks >= settleAfter;
            character.textContent = settled ? target : randomCharacter();
            if (settled) {
              character.style.removeProperty("color");
              character.style.removeProperty("-webkit-text-fill-color");
              window.clearInterval(interval);
              intervals.delete(interval);
            }
            ticks += 1;
          }, 50);
          intervals.add(interval);
        }, startDelay);
      });

      schedule(() => {
        if (active) play();
      }, cycleDuration + 2200);
    };

    play();
    return () => {
      active = false;
      timeouts.forEach((timeout) => window.clearTimeout(timeout));
      intervals.forEach((interval) => window.clearInterval(interval));
    };
  }, [text, animation]);

  useLayoutEffect(() => {
    if (animation !== "lightSweep") return;
    const content = contentRef.current;
    if (!content) return;

    const characters = Array.from(content.querySelectorAll<HTMLElement>("[data-light-sweep-char]"));
    let frame = 0;
    let animationFrame = 0;
    let previousTime: number | null = null;

    const updateGradientPositions = () => {
      const contentRect = content.getBoundingClientRect();
      characters.forEach((character) => {
        const charRect = character.getBoundingClientRect();
        character.style.backgroundSize = `100% 100%, ${contentRect.width}px 100%`;
        character.style.backgroundPosition = `0 50%, ${contentRect.left - charRect.left}px 50%`;
      });
    };

    const easeOut = (value: number) => 1 - (1 - value) ** 3;
    const easeIn = (value: number) => value ** 3;
    const progress = (currentFrame: number, offset: number) => {
      if (currentFrame < offset) return 0;
      const enter = 84;
      const hold = 20;
      const exit = 58;
      const pause = 36;
      const time = (currentFrame - offset) % (enter + hold + exit + pause);
      if (time < enter) return easeOut(time / enter);
      if (time < enter + hold) return 1;
      if (time < enter + hold + exit) return 1 - easeIn((time - enter - hold) / exit);
      return 0;
    };

    const animate = (time: number) => {
      frame += previousTime === null ? 1 : (time - previousTime) * .06;
      previousTime = time;
      characters.forEach((character, index) => {
        const sweepProgress = progress(frame, index * 8);
        const midpoint = (sweepProgress * 130 - 15).toFixed(1);
        const before = (Number(midpoint) - 18).toFixed(1);
        const after = (Number(midpoint) + 18).toFixed(1);
        character.style.backgroundImage = `linear-gradient(90deg, transparent 0%, transparent ${before}%, #fff ${midpoint}%, transparent ${after}%, transparent 100%), var(--shop-text-gradient, linear-gradient(90deg, #3d2d70, #3d2d70))`;
      });
      animationFrame = requestAnimationFrame(animate);
    };

    updateGradientPositions();
    const observer = new ResizeObserver(updateGradientPositions);
    observer.observe(content);
    document.fonts?.ready.then(updateGradientPositions);
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) animationFrame = requestAnimationFrame(animate);
    else characters.forEach((character) => { character.style.backgroundImage = "var(--shop-text-gradient, linear-gradient(90deg, #3d2d70, #3d2d70))"; });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(animationFrame);
    };
  }, [text, animation]);

  if (animation === "typewriter") {
    return (
      <span data-typewriter-content data-text={text}>
        <span data-typewriter-text>{typedText}<span data-typewriter-cursor aria-hidden="true" /></span>
      </span>
    );
  }

  if (animation === "loadingText") {
    return (
      <span data-loading-text-content>
        <span data-loading-text-base>{text}</span>
        <span data-loading-text-reveal aria-hidden="true">{text}</span>
      </span>
    );
  }

  if (animation === "blurLoading") {
    return (
      <span data-blur-loading-content aria-hidden="true">
        {Array.from(text).map((character, index) => (
          <span
            key={`${index}-${character}`}
            data-blur-loading-char
            style={{ animationDelay: `${index / 5}s` }}
          >
            {character === " " ? "\u00a0" : character}
          </span>
        ))}
      </span>
    );
  }

  if (animation === "vergeGlitch") {
    return (
      <span data-verge-glitch-content>
        <span>{text}</span>
        <span data-verge-glitch-layer aria-hidden="true">{text}</span>
      </span>
    );
  }

  if (animation === "neonPulse") {
    return (
      <span data-neon-pulse-content>
        {Array.from(text).map((character, index) => (
          <span
            key={`${index}-${character}`}
            data-neon-pulse-char
            style={{ animationDelay: `${index * 55}ms` }}
          >
            {character}
          </span>
        ))}
      </span>
    );
  }

  if (animation === "poppinsPop") {
    return (
      <span data-poppins-pop-content>
        {Array.from(text).map((character, index) => (
          <span
            key={`${index}-${character}`}
            data-poppins-pop-char
            style={{ animationDelay: `${.4 + index * .1}s` }}
          >
            {character}
          </span>
        ))}
      </span>
    );
  }

  if (animation === "waviy") {
    return (
      <span data-waviy-content>
        {Array.from(text).map((character, index) => (
          <span
            key={`${index}-${character}`}
            data-waviy-char
            style={{ animationDelay: `${index * 0.2 - 1.6}s` }}
          >
            {character === " " ? "\u00a0" : character}
          </span>
        ))}
      </span>
    );
  }

  if (animation === "bizzy") {
    const colors = ["#fe96b7", "#b8d953", "#bb86e9", "#b2b2eb", "#529a91"];

    return (
      <span data-bizzy-content>
        {Array.from(text).map((character, index) => (
          <span
            key={`${index}-${character}`}
            data-bizzy-char
            data-bizzy-reverse={index % 2 === 1 ? "true" : undefined}
            style={{ color: colors[index % colors.length], animationDelay: index % 2 === 1 ? "1s" : "0s" }}
          >
            {character === " " ? "\u00a0" : character}
          </span>
        ))}
      </span>
    );
  }

  if (animation === "escapeReveal") {
    const characters = Array.from(text);
    const firstSpace = characters.findIndex((character) => /\s/.test(character));
    const splitIndex = firstSpace >= 0 ? firstSpace : Math.ceil(characters.length / 2);
    const lead = characters.slice(0, splitIndex).join("");
    const remainder = characters.slice(splitIndex).join("");
    const revealWidth = `${Math.max(0.5, Array.from(remainder).length * 0.75)}em`;

    return (
      <span ref={contentRef} data-escape-content>
        <span data-escape-lead>{lead}</span>
        {remainder && (
          <span
            data-escape-window
            style={{ "--escape-reveal-width": revealWidth, "--escape-reveal-offset": `-${revealWidth}` } as CSSProperties}
          >
            <span data-escape-remainder>{remainder}</span>
          </span>
        )}
      </span>
    );
  }

  if (animation === "flickerReveal") {
    return (
      <span ref={contentRef} data-flicker-reveal-content>
        {Array.from(text).map((character, index) => (
          <span key={`${index}-${character}`} data-flicker-reveal-char>{character}</span>
        ))}
      </span>
    );
  }

  if (animation === "svgGlitter") {
    const textLength = Math.max(50, text.length * 72);
    const viewBoxWidth = textLength + 40;

    return (
      <svg
        data-svg-glitter
        aria-hidden="true"
        viewBox={`0 0 ${viewBoxWidth} 120`}
        preserveAspectRatio="none"
        style={{ width: `${Math.max(1.5, text.length * 0.85)}em`, height: "1.4em" }}
      >
        <text
          x={viewBoxWidth / 2}
          y="60"
          textAnchor="middle"
          dominantBaseline="middle"
          textLength={textLength}
          lengthAdjust="spacingAndGlyphs"
        >
          {text}
        </text>
      </svg>
    );
  }

  if (animation === "gradientDraw") {
    const characters = Array.from(text);
    const characterWidths = characters.map((character) => character === " " ? 34 : 66);
    const viewBoxWidth = characterWidths.reduce((total, width) => total + width, 0) + 24;
    let x = 12;

    return (
      <svg
        ref={svgRef}
        data-gradient-draw
        aria-hidden="true"
        viewBox={`0 0 ${viewBoxWidth} 120`}
        preserveAspectRatio="none"
        style={{ width: `${viewBoxWidth / 100}em`, height: "1.2em", verticalAlign: "-.18em" }}
      >
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#11bbbb" />
            <stop offset="100%" stopColor="#dd22dd" />
          </linearGradient>
        </defs>
        {characters.map((character, index) => {
          const width = characterWidths[index];
          const position = x;
          x += width;
          if (character === " ") return null;

          return (
            <text
              key={`${index}-${character}`}
              x={position}
              y="91"
              stroke={`url(#${gradientId})`}
              textLength={width - 5}
              lengthAdjust="spacingAndGlyphs"
              fontFamily="Poppins, sans-serif"
              fontSize={90}
              fontWeight={800}
              data-gradient-draw-char
              style={{ animationDelay: `${index * 25}ms` }}
            >
              {character}
            </text>
          );
        })}
      </svg>
    );
  }

  if (animation === "scramble") {
    return (
      <span ref={contentRef} data-scramble-content>
        {Array.from(text).map((character, index) => (
          <span key={`${index}-${character}`} data-scramble-char>{character}</span>
        ))}
      </span>
    );
  }

  if (animation === "bouncingBall") return <BouncingBallText text={text} />;

  if (animation === "neonGlitch") {
    return (
      <span data-neon-glitch-content>
        {Array.from(text).map((character, index) => {
          const phase = index % 5 + 1;
          return (
            <span
              key={`${index}-${character}`}
              data-neon-glitch-char
              style={{
                "--neon-glitch-duration": `${phase / 2}s`,
                "--neon-glitch-delay": `${phase / 5}s`,
              } as CSSProperties}
            >
              {character}
            </span>
          );
        })}
      </span>
    );
  }

  if (animation === "matrixRain") {
    return (
      <span data-matrixrain-content>
        <span data-matrixrain-label>{text}</span>
      </span>
    );
  }

  if (animation === "pixelBreak") {
    return (
      <span data-pixel-break-content data-text={text}>
        <span data-pixel-break-label>{text}</span>
      </span>
    );
  }

  if (animation !== "lightSweep") return text;

  return (
    <span ref={contentRef} data-light-sweep-content>
      {Array.from(text).map((character, index) => (
        <span key={`${index}-${character}`} data-light-sweep-char>
          {character}
        </span>
      ))}
    </span>
  );
}
