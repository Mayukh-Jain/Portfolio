import Figure from "../Figure";
import eye from "../../assets/artwork/eye.webp";

export default function Titles() {
  return (
    <svg className="titles" viewBox="0 0 1200 450" aria-label="Mayukh Jain">
      <defs>
        <clipPath id="frame">
          <rect width="1200" height="450" />
        </clipPath>
        <filter id="gold">
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="table" tableValues="0 .03 .95 1 1" />
            <feFuncG type="table" tableValues="0 .02 .72 .82 .9" />
            <feFuncB type="table" tableValues="0 .01 .32 .4 .65" />
          </feComponentTransfer>
        </filter>
        <filter id="grain">
          <feTurbulence
            baseFrequency=".52"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <clipPath id="portrait">
          <path d="M695 0H979L970 450H681Z" />
        </clipPath>
        <g id="figure" clipPath="url(#portrait)">
          <g transform="translate(576 -39) scale(.78)">
            <Figure />
          </g>
        </g>
      </defs>
      <g clipPath="url(#frame)">
        <image
          href={eye}
          width="1200"
          height="450"
          preserveAspectRatio="xMidYMid slice"
          filter="url(#gold)"
        />
        <path className="wipe ink" d="M-40 0H350L320 450H-40Z" />
        <path className="wipe blue" d="M0 0H430L450 450H-20Z" />
        <path className="wipe intro-paper" d="M740 0H1800V450H720Z" />
        <g className="reveal">
          <path fill="#080808" d="M0 0H1200V450H0Z" />
          <path className="intro-paper" d="M662 0H979L970 450H640Z" />
          <path fill="#fac558" d="M988 0H1038L1046 450H1000Z" />
          <path
            className="blue"
            d="M1056 0H1200V450H1060ZM0 0H695L681 450H0Z"
          />
          <use href="#figure" />
          <text
            x="656"
            y="428"
            textAnchor="end"
            fontFamily="Anton"
            fontSize="106"
            fill="#f5f4ee"
          >
            <tspan fill="#080808">MAYUKH</tspan> JAIN
          </text>
        </g>
        <rect
          width="1200"
          height="450"
          filter="url(#grain)"
          opacity=".14"
          style={{ mixBlendMode: "multiply" }}
        />
      </g>
    </svg>
  );
}
