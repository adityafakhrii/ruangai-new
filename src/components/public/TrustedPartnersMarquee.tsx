interface TrustedPartnersMarqueeProps {
  eyebrow?: string;
  heading?: string;
  description?: string;
  className?: string;
}

export function TrustedPartnersMarquee({
  eyebrow,
  heading,
  description = "Lebih dari 10 tahun dipercaya berbagai perusahaan global dan nasional serta institusi pemerintah dalam menghadirkan program-program yang berdampak bagi talenta digital Indonesia.",
  className = "border-t border-[#ece9e1] bg-pure-white py-12 lg:py-16",
}: TrustedPartnersMarqueeProps) {
  const logos = [
    {
      name: "Alibaba Cloud",
      render: () => (
        <span className="inline-flex items-center gap-1.5 select-none">
          <svg
            viewBox="0 0 28 18"
            className="h-5 w-7 text-[#FF6A00]"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M7.5 3.5H4.2C2.4 3.5 1 4.9 1 6.7v4.6c0 1.8 1.4 3.2 3.2 3.2h3.3M20.5 3.5h3.3c1.8 0 3.2 1.4 3.2 3.2v4.6c0 1.8-1.4 3.2-3.2 3.2h-3.3M8.5 9h11"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-display text-[17px] font-semibold tracking-tight text-[#FF6A00]">
            Alibaba Cloud
          </span>
        </span>
      ),
    },
    {
      name: "Tencent EdgeOne",
      render: () => (
        <span className="inline-flex items-center gap-2 select-none">
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="9.5" stroke="#1EA7FD" strokeWidth="2.4" />
            <path
              d="M7 11.2h8.8M11.2 11.2 9.4 17M14.2 14.5h3.6"
              stroke="#006EFF"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span className="font-display text-[16px] font-bold tracking-tight text-[#1E2A3B]">
            Tencent EdgeOne
          </span>
        </span>
      ),
    },
    {
      name: "Google.org",
      render: () => (
        <span className="inline-flex items-baseline font-display text-[22px] font-semibold tracking-tight select-none">
          <span className="text-[#4285F4]">G</span>
          <span className="text-[#EA4335]">o</span>
          <span className="text-[#FBBC05]">o</span>
          <span className="text-[#4285F4]">g</span>
          <span className="text-[#34A853]">l</span>
          <span className="text-[#EA4335]">e</span>
          <span className="font-medium text-[#5F6368]">.org</span>
        </span>
      ),
    },
    {
      name: "AVPN",
      render: () => (
        <span className="inline-flex items-center select-none">
          <span className="font-display text-[30px] font-light lowercase leading-none tracking-[0.04em] text-[#E6332A]">
            avpn
          </span>
        </span>
      ),
    },
    {
      name: "ADB Asian Development Bank",
      render: () => (
        <span className="inline-flex items-center gap-2 select-none">
          <span className="grid h-8 w-8 place-items-center bg-[#002D72] font-display text-[11px] font-extrabold tracking-tight text-pure-white">
            ADB
          </span>
          <span className="text-[10px] font-bold uppercase tracking-[0.06em] text-[#002D72]">
            ASIAN DEVELOPMENT BANK
          </span>
        </span>
      ),
    },
    {
      name: "SAMSUNG",
      render: () => (
        <span className="font-display text-[19px] font-extrabold uppercase tracking-[0.14em] text-[#1428A0] select-none">
          SAMSUNG
        </span>
      ),
    },
    {
      name: "Lenovo",
      render: () => (
        <span className="inline-flex items-center bg-[#E2231A] px-3.5 py-1.5 font-display text-[18px] font-bold tracking-tight text-pure-white select-none">
          Lenovo
        </span>
      ),
    },
    {
      name: "Baidu",
      render: () => (
        <span className="inline-flex items-center gap-1 select-none">
          <span className="font-display text-[21px] font-extrabold tracking-tight text-[#DE0F17]">
            Bai
          </span>
          <svg
            viewBox="0 0 28 28"
            className="h-7 w-7 text-[#2932E1]"
            fill="currentColor"
            aria-hidden="true"
          >
            <ellipse cx="7.5" cy="10.5" rx="2.3" ry="3.3" />
            <ellipse cx="12" cy="6.8" rx="2.3" ry="3.2" />
            <ellipse cx="17" cy="7.2" rx="2.2" ry="3.1" />
            <ellipse cx="21" cy="11.2" rx="2.1" ry="3" />
            <path d="M14.2 12.2c-4.2 0-6.8 2.8-6.8 6.1 0 2.5 1.8 4.4 4.7 4.4 1.3 0 2.1-.3 2.5-.3s1.2.3 2.4.3c2.6 0 4.3-1.8 4.3-4.3 0-3.3-2.9-6.2-7.1-6.2Z" />
          </svg>
          <span className="font-display text-[17px] font-bold text-[#DE0F17]">
            du
          </span>
        </span>
      ),
    },
    {
      name: "Intel",
      render: () => (
        <span className="inline-flex items-baseline font-display text-[25px] font-bold tracking-tight text-[#0071C5] select-none">
          <span>intel</span>
          <span className="ml-0.5 inline-block h-1.5 w-1.5 bg-[#00C7FD]" />
        </span>
      ),
    },
  ];

  const isDefaultDescription =
    description ===
    "Lebih dari 10 tahun dipercaya berbagai perusahaan global dan nasional serta institusi pemerintah dalam menghadirkan program-program yang berdampak bagi talenta digital Indonesia.";

  return (
    <section
      aria-label="Mitra dan organisasi yang mempercayai program kami"
      className={className}
    >
      <div className="mx-auto max-w-[1380px] px-6 lg:px-8">
        <div
          className={`mx-auto text-center ${heading ? "max-w-[74ch]" : "max-w-[980px]"}`}
        >
          {eyebrow ? (
            <p className="text-xs font-semibold tracking-wide text-cerulean-deep">
              {eyebrow}
            </p>
          ) : null}
          {heading ? (
            <h2 className="mt-2 text-2xl font-bold leading-snug tracking-[-0.02em] text-charcoal-ink sm:text-[30px]">
              {heading}
            </h2>
          ) : null}
          <p
            className={`${heading ? "mt-3 text-[15px] text-slate-body sm:text-base" : "text-base font-medium text-charcoal-ink/80 sm:text-[17.5px] lg:text-[19px]"} leading-[1.6]`}
          >
            {isDefaultDescription ? (
              <>
                Lebih dari 10 tahun dipercaya berbagai perusahaan global dan nasional serta institusi pemerintah
                <br className="hidden lg:inline" />{" "}
                dalam menghadirkan program-program yang berdampak bagi talenta digital Indonesia.
              </>
            ) : (
              description
            )}
          </p>
        </div>

        <div
          className="relative mt-8 overflow-hidden py-3"
          style={{
            maskImage:
              "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
            WebkitMaskImage:
              "linear-gradient(to right, transparent 0%, black 8%, black 92%, transparent 100%)",
          }}
        >
          <div className="animate-partner-marquee flex w-max items-center gap-12 sm:gap-16">
            {[0, 1].map((dupIdx) => (
              <div
                key={dupIdx}
                aria-hidden={dupIdx === 1}
                className="flex shrink-0 items-center gap-12 sm:gap-16"
              >
                {logos.map((logo) => (
                  <div
                    key={`${dupIdx}-${logo.name}`}
                    title={logo.name}
                    className="flex h-12 shrink-0 items-center justify-center opacity-90 transition-opacity duration-200 hover:opacity-100"
                  >
                    {logo.render()}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
