"use client";

import { useEffect, useRef } from "react";
import { cn, scoreToLabel, scoreToColor } from "@/lib/utils";

interface ConfidenceRingProps {
  score: number;
  size?: number;
  label?: string;
  className?: string;
}

export default function ConfidenceRing({
  score,
  size = 120,
  label = "Confidence Score",
  className,
}: ConfidenceRingProps) {
  const circleRef = useRef<SVGCircleElement>(null);
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  const color =
    score >= 70
      ? "#2DD4A8"
      : score >= 50
      ? "#E0A430"
      : "#FF4D6D";

  useEffect(() => {
    const circle = circleRef.current;
    if (!circle) return;
    circle.style.strokeDasharray = `${circumference}`;
    circle.style.strokeDashoffset = `${circumference}`;
    const frame = requestAnimationFrame(() => {
      setTimeout(() => {
        circle.style.transition = "stroke-dashoffset 1.2s ease-out";
        circle.style.strokeDashoffset = `${dashOffset}`;
      }, 100);
    });
    return () => cancelAnimationFrame(frame);
  }, [score, dashOffset, circumference]);

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg
          viewBox="0 0 100 100"
          width={size}
          height={size}
          style={{ transform: "rotate(-90deg)" }}
        >
          {/* Background track */}
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#2D1820"
            strokeWidth="8"
          />
          {/* Filled arc */}
          <circle
            ref={circleRef}
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
          />
        </svg>
        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-bold" style={{ color }}>
            {score}
          </span>
          <span className="text-[10px] text-text-faint">/ 100</span>
        </div>
      </div>
      <span className="mt-1.5 text-xs text-text-muted">{label}</span>
      <span className={cn("text-xs font-semibold", scoreToColor(score))}>
        {scoreToLabel(score)}
      </span>
    </div>
  );
}
