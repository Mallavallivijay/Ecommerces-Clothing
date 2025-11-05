// import React from "react";
// import loaderLogo from "../../assets/Pageloader.png"; 

// const PageLoader = () => {
//   return (
//     <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/30 backdrop-blur-sm">
//       <div className="relative w-28 h-28 flex items-center justify-center">
//         {/* Rotating ring */}
//         <div className="absolute w-full h-full rounded-full border-4 border-t-transparent border-blue-400 animate-spin-slow blur-sm shadow-inner"></div>

//         {/* Pulsing glow ring */}
//         <div className="absolute w-full h-full rounded-full border-4 border-blue-200 animate-pulse blur-md opacity-30"></div>

//         {/* Center image/logo */}
//         <img
//           src={loaderLogo}
//           alt="Loading"
//           className="w-20 h-20 object-contain rounded-full shadow-md z-10"
//         />
//       </div>
//     </div>
//   );
// };

// export default PageLoader;

import React from "react";
import breakfastImage from "../../assets/Logo Loader.png";

const dotColors = [
  "bg-red-500",
  "bg-red-400",
  "bg-red-300",
  "bg-rose-300",
  "bg-rose-400",
  "bg-rose-500",
  "bg-pink-500",
  "bg-pink-400",
  "bg-pink-300",
  "bg-fuchsia-300",
  "bg-fuchsia-400",
  "bg-fuchsia-500",
];

const PageLoader = () => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/30 backdrop-blur-sm">
      <div className="relative w-24 h-24 flex items-center justify-center">
        {/* Center image */}
        <img
          src={breakfastImage}
          alt="Loading"
          className="w-24 h-24 object-contain rounded-full shadow-lg z-10"
        />

        {/* Animated spinning dots */}
        <div className="absolute w-full h-full animate-spin-slow">
          {dotColors.map((color, i) => {
            const angle = (i * 360) / dotColors.length;
            const radius = 75;
            const x = radius * Math.cos((angle * Math.PI) / 180);
            const y = radius * Math.sin((angle * Math.PI) / 180);

            return (
              <div
                key={i}
                className={`absolute w-2.5 h-2.5 rounded-full ${color} shadow`}
                style={{
                  top: `calc(50% + ${y}px)`,
                  left: `calc(50% + ${x}px)`,
                  transform: "translate(-50%, -50%)",
                }}
              ></div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default PageLoader;
