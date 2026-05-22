import { motion } from "framer-motion";

interface HabitRingProps {
  progress: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  activeColor?: string;
  bgColor?: string;
  onClick?: () => void;
}

export default function HabitRing({ 
  progress, 
  size = 40, 
  strokeWidth = 4, 
  activeColor = "hsl(var(--primary))", 
  bgColor = "hsl(var(--muted))",
  onClick 
}: HabitRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <div 
      className={`relative inline-flex items-center justify-center ${onClick ? 'cursor-pointer' : ''}`} 
      style={{ width: size, height: size }}
      onClick={onClick}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="transform -rotate-90"
      >
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={bgColor}
          strokeWidth={strokeWidth}
          className="opacity-30"
        />
        {/* Progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={activeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1, ease: "easeOut" }}
        />
      </svg>
    </div>
  );
}
