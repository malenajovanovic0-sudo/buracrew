// The droplet from the BuraCrew logo, reused as the brand's "verified" mark.
const DropletMark = ({
  size = 18,
  fill = "#fff27d",
  check = "#093C80",
}: {
  size?: number;
  fill?: string;
  check?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M12 2.5c4.2 5.6 7 9 7 12a7 7 0 1 1-14 0c0-3 2.8-6.4 7-12Z"
      fill={fill}
    />
    <path
      d="M8.6 14.2l2.2 2.2 4.4-4.6"
      stroke={check}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export default DropletMark;
