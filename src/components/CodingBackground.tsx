import React from 'react';

export const CodingBackground: React.FC = () => {
  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Clean Monochrome Base Canvas */}
      <div className="absolute inset-0 bg-[#fafafa] dark:bg-[#09090b] transition-colors duration-300" />

      {/* Architectural Hairline Grid */}
      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,#09090b08_1px,transparent_1px),linear-gradient(to_bottom,#09090b08_1px,transparent_1px)] dark:bg-[linear-gradient(to_right,#ffffff07_1px,transparent_1px),linear-gradient(to_bottom,#ffffff07_1px,transparent_1px)] bg-[size:4.5rem_4.5rem]"
      />

      {/* Subtle Top Focal Ambient Vignette */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[420px] bg-blue-500/[0.045] dark:bg-blue-500/[0.06] rounded-full blur-[140px]" />
    </div>
  );
};
