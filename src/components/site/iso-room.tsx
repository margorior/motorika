import { cn } from "@/lib/cn";

// Isometrische Illustration eines Psychomotorik-Raums (nach dem Entwurf
// „SoftAuswahl“): Turnmatte, Balancierbank, Ball, Reifen, Sprossenwand.
// Farben aus der Akzentfarbe Koralle #E8574D abgeleitet.
const C = {
  accent: "#E8574D",
  floor: "#EB6B62",
  floorL: "#BE473F",
  floorR: "#9E3B34",
  glass: "#FBE1DF",
};

export function IsoRoom({ label, className }: { label: string; className?: string }) {
  return (
    <svg viewBox="0 0 340 270" role="img" aria-label={label} className={cn("h-auto w-full", className)}>
      <defs>
        <radialGradient id="motorikaBallShade" cx="38%" cy="32%" r="70%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D9DEE6" />
        </radialGradient>
      </defs>
      <polygon points="30,180 170,250 170,258.4 30,188.4" fill={C.floorL} />
      <polygon points="170,250 310,180 310,188.4 170,258.4" fill={C.floorR} />
      <polygon points="170,110 310,180 170,250 30,180" fill={C.floor} />
      <polygon points="170,110 30,180 30,96 170,26" fill="#EEF0F4" />
      <polygon points="170,110 310,180 310,96 170,26" fill="#E3E6EC" />
      <polygon points="30,96 170,26 170,17.6 21.6,91.8" fill="#FFFFFF" />
      <polygon points="170,26 310,96 318.4,91.8 170,17.6" fill="#FFFFFF" />
      <polygon points="30,180 21.6,175.8 21.6,91.8 30,96" fill="#D6DAE1" />
      <polygon points="310,180 318.4,175.8 318.4,91.8 310,96" fill="#C9CED7" />
      <polygon
        points="247,113.5 289,134.5 289,99.5 247,78.5"
        fill={C.glass}
        stroke="#FFFFFF"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M268 124L268 89M247 96L289 117" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M128 131L128 61M86 152L86 82" stroke="#CDD2DA" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M128 119.8L86 140.8M128 108.6L86 129.6M128 97.4L86 118.4M128 86.2L86 107.2M128 75L86 96M128 63.8L86 84.8"
        stroke="#CDD2DA"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="177" cy="141.5" rx="17.8" ry="8.9" fill="none" stroke="#FFFFFF" strokeWidth="3" />
      <ellipse cx="190" cy="159" rx="17.8" ry="8.9" fill="none" stroke="#FFFFFF" strokeWidth="3" />
      <polygon points="79,168.1 135,196.1 135,204.5 79,176.5" fill="#E4E7EC" />
      <polygon points="177,175.1 135,196.1 135,204.5 177,183.5" fill="#D3D7DE" />
      <polygon points="121,147.1 177,175.1 135,196.1 79,168.1" fill="#FFFFFF" />
      <polygon points="220.4,154.8 270.8,180 270.8,194 220.4,168.8" fill="#E4E7EC" />
      <polygon points="279.2,175.8 270.8,180 270.8,194 279.2,189.8" fill="#D3D7DE" />
      <polygon points="228.8,150.6 279.2,175.8 270.8,180 220.4,154.8" fill="#FFFFFF" />
      <ellipse cx="219" cy="199" rx="15" ry="5.5" fill={C.floorR} opacity="0.45" />
      <circle cx="219" cy="182" r="16" fill="url(#motorikaBallShade)" />
      <path d="M204.5 176.5Q219 168 233.5 176.5" fill="none" stroke={C.accent} strokeWidth="3" strokeLinecap="round" />
      <polygon points="160.2,203.1 177,211.5 177,228.3 160.2,219.9" fill="#F6C350" />
      <polygon points="193.8,203.1 177,211.5 177,228.3 193.8,219.9" fill="#E5AD38" />
      <polygon points="177,194.7 193.8,203.1 177,211.5 160.2,203.1" fill="#FFD976" />
    </svg>
  );
}
