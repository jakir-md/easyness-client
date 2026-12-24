import { Banknote } from "lucide-react";

interface PaymentLogosProps {
  showCod?: boolean;
}

export default function PaymentLogos({ showCod = false }: PaymentLogosProps) {
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      {showCod && (
        <span
          className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 text-xs font-semibold text-foreground shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
          title="Cash on Delivery"
        >
          <Banknote className="h-4 w-4 text-primary" />
          <span>Cash on Delivery</span>
        </span>
      )}

      {/* bKash (Official SVG) */}
      <span
        className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-3.5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
        title="bKash"
      >
        <img
          src="/images/payments/bkash.svg"
          alt="bKash"
          className="h-6 w-auto object-contain"
        />
      </span>

      {/* Nagad (Official SVG) */}
      <span
        className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-3.5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
        title="Nagad"
      >
        <img
          src="/images/payments/nagad.svg"
          alt="Nagad"
          className="h-6 w-auto object-contain"
        />
      </span>

      {/* Rocket (Official SVG) */}
      <span
        className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-3.5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
        title="Rocket"
      >
        <img
          src="/images/payments/rocket.svg"
          alt="Rocket"
          className="h-6 w-auto object-contain"
        />
      </span>

      {/* VISA */}
      <span
        className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-card px-3.5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
        title="Visa"
      >
        <svg
          width="44"
          height="15"
          viewBox="0 0 64 20"
          fill="none"
          aria-label="VISA"
        >
          <text
            x="2"
            y="16"
            fill="#1434CB"
            fontFamily="system-ui, -apple-system, sans-serif"
            fontSize="18"
            fontWeight="900"
            fontStyle="italic"
            letterSpacing="0.5"
          >
            VISA
          </text>
        </svg>
      </span>

      {/* Mastercard */}
      <span
        className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-border bg-card px-3.5 shadow-[0_1px_2px_rgba(17,24,39,0.04)]"
        title="Mastercard"
      >
        <svg
          width="30"
          height="20"
          viewBox="0 0 36 24"
          fill="none"
          aria-hidden="true"
        >
          <circle cx="13" cy="12" r="9" fill="#EB001B" />
          <circle cx="23" cy="12" r="9" fill="#F79E1B" />
          <path
            d="M18 4.9C20.1 6.6 21.5 9.1 21.5 12C21.5 14.9 20.1 17.4 18 19.1C15.9 17.4 14.5 14.9 14.5 12C14.5 9.1 15.9 6.6 18 4.9Z"
            fill="#FF5F00"
          />
        </svg>
        <span className="text-[11px] font-bold tracking-tight text-[#1F2937]">
          Mastercard
        </span>
      </span>
    </div>
  );
}
