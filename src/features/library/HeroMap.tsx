import { GitBranch, MousePointer2 } from "lucide-react";

export function HeroMap() {
  return (
    <div
      className="hero-map"
      aria-label="A sample map connecting curiosity, the ocean, space, and unexpected discoveries"
    >
      <div className="hero-map-grid" />
      <svg className="hero-paths" viewBox="0 0 540 340" fill="none">
        <path
          d="M265 174C155 174 184 73 82 73M265 174C365 174 334 58 430 58M265 174C165 174 180 276 88 276M265 174C352 174 333 274 453 274M265 174C344 174 351 167 458 167"
          stroke="#9ca697"
          strokeWidth="1.3"
        />
        <circle cx="82" cy="73" r="4" fill="#7c9477" />
        <circle cx="430" cy="58" r="4" fill="#c98969" />
        <circle cx="88" cy="276" r="4" fill="#c98969" />
        <circle cx="453" cy="274" r="4" fill="#7c9477" />
      </svg>
      <div className="hero-topic center-topic">
        <span className="tiny-eyebrow">IT STARTS WITH</span>
        <span>A little curiosity</span>
        <span className="topic-small">
          <GitBranch size={12} /> Endless possibilities
        </span>
      </div>
      <div className="hero-topic ocean-topic">
        <span>🌊</span> The deep ocean
      </div>
      <div className="hero-topic space-topic">
        <span>✺</span> Life beyond Earth
      </div>
      <div className="hero-topic fungi-topic">
        <span>🍄</span> The wood wide web
      </div>
      <div className="hero-topic time-topic">
        <span>◷</span> What is time?
      </div>
      <div className="hero-topic right-topic">Wait, how are these connected?</div>
      <span className="map-cursor">
        <MousePointer2 size={17} fill="currentColor" />
        <span>You, following a thought</span>
      </span>
      <span className="map-footnote">ONE THOUGHT CAN TAKE YOU ANYWHERE</span>
    </div>
  );
}
