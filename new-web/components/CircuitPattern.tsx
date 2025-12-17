export function CircuitPattern() {
  return (
    <svg
      className="absolute inset-0 w-full h-full opacity-5"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern
          id="circuit-pattern"
          x="0"
          y="0"
          width="100"
          height="100"
          patternUnits="userSpaceOnUse"
        >
          {/* Horizontal lines */}
          <line x1="0" y1="25" x2="100" y2="25" stroke="#06B6D4" strokeWidth="0.5" />
          <line x1="0" y1="75" x2="100" y2="75" stroke="#06B6D4" strokeWidth="0.5" />
          
          {/* Vertical lines */}
          <line x1="25" y1="0" x2="25" y2="100" stroke="#06B6D4" strokeWidth="0.5" />
          <line x1="75" y1="0" x2="75" y2="100" stroke="#06B6D4" strokeWidth="0.5" />
          
          {/* Connection points */}
          <circle cx="25" cy="25" r="2" fill="#06B6D4" />
          <circle cx="75" cy="25" r="2" fill="#06B6D4" />
          <circle cx="25" cy="75" r="2" fill="#06B6D4" />
          <circle cx="75" cy="75" r="2" fill="#06B6D4" />
          
          {/* Small chips */}
          <rect x="22" y="47" width="6" height="6" fill="none" stroke="#06B6D4" strokeWidth="0.5" />
          <rect x="72" y="47" width="6" height="6" fill="none" stroke="#06B6D4" strokeWidth="0.5" />
          
          {/* Diagonal connection */}
          <line x1="25" y1="25" x2="40" y2="40" stroke="#06B6D4" strokeWidth="0.5" />
          <line x1="60" y1="60" x2="75" y2="75" stroke="#06B6D4" strokeWidth="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#circuit-pattern)" />
    </svg>
  );
}
