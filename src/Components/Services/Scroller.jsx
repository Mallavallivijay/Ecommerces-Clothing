import React from "react";

const SCROLL_TEXT = "🎉 Hurry! Dussehra Festive Sales are LIVE – Don’t Miss Out! 🛍️";

function Scroller() {
  // Repeat the text for continuous scroll
  const repeatedText = Array(8).fill(SCROLL_TEXT).join("   ");

  return (
  <div className="w-full overflow-hidden h-8 flex items-center relative z-20" style={{ background: '#BFA046' }}>
      <div
        className="whitespace-nowrap inline-block animate-marquee"
        style={{ minWidth: "200%" }}
      >
  <span className="text-white font-semibold text-[12px] px-4">
          {repeatedText}
        </span>
      </div>
    </div>
  );
}

export default Scroller;