/**
 * Small, non-intrusive fixed Christmas corner decoration using real assets
 * (Santa + Christmas tree) positioned at the bottom-right without blocking content.
 */
export default function ChristmasCornerDecor({ zIndex = 49 }) {
  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        bottom: "-6px",
        left: "12px",
        zIndex,
        pointerEvents: "none",
        userSelect: "none",
        display: "flex",
        alignItems: "flex-end",
        gap: "4px",
      }}
    >
      <img
        src="/images/christmas/christmas-assets/snowman.webp"
        alt=""
        style={{
          height: "46px",
          width: "auto",
          objectFit: "contain",
          display: "block",
        }}
      />
      <img
        src="/images/christmas/christmas-assets/christmas-tree.webp"
        alt=""
        style={{
          height: "52px",
          width: "auto",
          objectFit: "contain",
          display: "block",
        }}
      />
    </div>
  );
}
