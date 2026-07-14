import raw from "@/assets/brand/buracrew-logo.svg?raw";

// Inlines the traced logo so it inherits text color (fill="currentColor").
const BuraLogo = ({
  className = "",
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) => (
  <span
    className={`bura-logo ${className}`}
    style={style}
    aria-label="BuraCrew"
    role="img"
    dangerouslySetInnerHTML={{ __html: raw }}
  />
);

export default BuraLogo;
