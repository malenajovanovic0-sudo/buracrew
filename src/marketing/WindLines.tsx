import waveLines from "./assets/wave-lines.svg";

/*
  Designer-made wave motif, replacing the earlier hand-drawn gust lines.
  Same drop-in usage (opacity prop) so every hero that imported WindLines
  picks this up automatically.
*/
const WindLines = ({ opacity = 0.3 }: { opacity?: number }) => (
  <div className="bura-wind" aria-hidden="true" style={{ opacity }}>
    <img
      src={waveLines}
      alt=""
      style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "center" }}
    />
  </div>
);

export default WindLines;
