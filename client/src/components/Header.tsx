import { ArrowRight, Search, Moon, Sun, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocation } from "wouter";
import { toast } from "sonner";
import { useTheme } from "@/contexts/ThemeContext";
import { supabase } from "@/lib/supabase";
const whatsappLink = "https://wa.me/5541999723780?text=Olá.%20Tenho%20interesse%20em%20um%20imóvel%20da%20EXACT%20e%20gostaria%20de%20mais%20informações.";
function canonicalPropertyCode(value: string) {
  const digits = value.toUpperCase().replace(/^EX/, "").replace(/\D/g, "");
  if (!digits || digits.length > 4) return null;
  return `EX${digits.padStart(4, "0")}`;
}


const exactLogoStyle = {
  fontFamily: "'Raleway', sans-serif",
  fontSize: "1.28rem",
  fontWeight: 360,
  letterSpacing: "0.11em",
  lineHeight: 1,
};


type HighlightProperty = {
  id: number;
  property_code: string | null;
  title: string | null;
  property_type: string | null;
  operation: string | null;
  price: number | null;
  location: string | null;
  cover_image: string | null;
  bedrooms: number | null;
  parking_spots: number | null;
  area: number | null;
};

function formatPrice(price: number | null) {
  if (!price) return "Sob consulta";

  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    maximumFractionDigits: 0,
  }).format(price);
}


export default function Header({ activePage = "home", overlay = false, contactHref = whatsappLink }: {
  activePage?: "home" | "imoveis" | "sobre" | "contato"; overlay?: boolean; contactHref?: string;
}) {
  const { theme, toggleTheme } = useTheme();
  const [location, setLocation] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [searchCode, setSearchCode] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [isReferenceSearchOpen, setIsReferenceSearchOpen] = useState(false);
  const [referenceMatch, setReferenceMatch] = useState<HighlightProperty | null>(null);
  const [isReferenceLoading, setIsReferenceLoading] = useState(false);
  const referenceSearchRef = useRef<HTMLDivElement>(null);
  function closeSearch() { setIsReferenceSearchOpen(false); setSearchCode(""); setReferenceMatch(null); }
  useEffect(() => { closeSearch(); setIsMobileMenuOpen(false); }, [location]);
  useEffect(() => {
    if (!isReferenceSearchOpen) return;

    const closeSearch = (event: PointerEvent) => {
      if (!referenceSearchRef.current?.contains(event.target as Node)) {
        setIsReferenceSearchOpen(false);
        setSearchCode("");
        setReferenceMatch(null);
      }
    };

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsReferenceSearchOpen(false);
        setSearchCode("");
        setReferenceMatch(null);
      }
    };

    document.addEventListener("pointerdown", closeSearch);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeSearch);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isReferenceSearchOpen]);

  useEffect(() => {
    const code = canonicalPropertyCode(searchCode.trim());
    setReferenceMatch(null);

    if (!isReferenceSearchOpen || !code) {
      setIsReferenceLoading(false);
      return;
    }

    let cancelled = false;
    const timeout = window.setTimeout(async () => {
      setIsReferenceLoading(true);
      const { data } = await supabase
        .from("properties")
        .select("id, property_code, title, property_type, operation, price, location, cover_image, bedrooms, parking_spots, area")
        .eq("property_code", code)
        .eq("is_published", true)
        .maybeSingle();

      if (cancelled) return;
      setReferenceMatch((data ?? null) as HighlightProperty | null);
      setIsReferenceLoading(false);
    }, 220);

    return () => { cancelled = true; window.clearTimeout(timeout); };
  }, [searchCode, isReferenceSearchOpen]);


  async function handleSearch() {
    const code = canonicalPropertyCode(searchCode.trim());

    if (!code) {
      toast.error("Digite um código para buscar");
      return;
    }

    setIsSearching(true);

    const { data, error } = await supabase
      .from("properties")
      .select("property_code")
      .eq("property_code", code)
      .eq("is_published", true)
      .maybeSingle();

    setIsSearching(false);

    if (error || !data?.property_code) {
      toast.error(`Imóvel com código "${code}" não encontrado`);
      return;
    }

    setSearchCode("");
    setIsReferenceSearchOpen(false);
    setLocation(`/imoveis/${data.property_code}`);
  }

  function handleKeyPress(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      handleSearch();
    }
  }


  return (
      <nav aria-label="Navegação principal" style={overlay ? { "--foreground": "#ffffff", "--background": "#080808", "--border": "#303030" } as CSSProperties : undefined}
        className={`fixed top-0 z-50 w-full border-b border-border/50 backdrop-blur-md ${overlay ? "bg-background/20" : "bg-background/90"}`}>
        <div className="relative flex w-full items-center justify-between px-5 py-4 md:px-6">
          <motion.button
            type="button"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6 }}
            className={isReferenceSearchOpen ? "invisible text-foreground md:visible" : "text-foreground"}
            style={exactLogoStyle}
            onClick={() => setLocation("/")}
          >
            EXACT
          </motion.button>

          <div className="flex items-center gap-4 md:gap-10">
            <a
              href="/imoveis"
              aria-current={activePage === "imoveis" ? "page" : undefined}
              className="hidden text-xs font-light tracking-wide text-foreground/88 transition-colors duration-300 hover:text-foreground md:inline"
            >
              Imóveis
            </a>
            <a
              href="/sobre"
              aria-current={activePage === "sobre" ? "page" : undefined}
              className="hidden text-xs font-light tracking-wide text-foreground/88 transition-colors duration-300 hover:text-foreground md:inline"
            >
              Sobre
            </a>
            <a
              href="/contato"
              aria-current={activePage === "contato" ? "page" : undefined}
              className="hidden text-xs font-light tracking-wide text-foreground/88 transition-colors duration-300 hover:text-foreground md:inline"
            >
              Contato
            </a>
            <motion.a
              href={contactHref}
              target="_blank"
              rel="noopener noreferrer"
              animate={{ marginRight: isReferenceSearchOpen ? 292 : 88 }}
              transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
              className="hidden rounded-sm border border-foreground/25 px-4 py-2 text-xs font-light tracking-wide text-foreground/95 transition-colors duration-300 hover:border-foreground/50 hover:text-foreground md:inline-flex"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.99 }}
            >
              Atendimento Direto
            </motion.a>
            <div ref={referenceSearchRef} className="absolute right-5 top-3.5 md:right-6">
              <AnimatePresence mode="wait" initial={false}>
                {isReferenceSearchOpen ? (
                  <motion.div
                    key="reference-field"
                    initial={{ opacity: 0, width: 40, scaleX: 0.72, filter: "blur(3px)" }}
                    animate={{ opacity: 1, width: 292, scaleX: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0, width: 40, scaleX: 0.72, filter: "blur(3px)" }}
                    transition={{ duration: 0.46, ease: [0.16, 1, 0.3, 1] }}
                    className="relative max-w-[calc(100vw-40px)] origin-right"
                  >
                    <div className="flex h-10 items-center gap-1 rounded-full border border-foreground/30 bg-gradient-to-r from-muted/90 to-muted/50 px-1.5 shadow-[0_12px_40px_rgba(0,0,0,0.28)] backdrop-blur-xl">
                      <button
                        type="button"
                        onClick={() => {
                          setIsReferenceSearchOpen(false);
                          setSearchCode("");
                          setReferenceMatch(null);
                        }}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-foreground/65 transition-colors hover:bg-foreground/10 hover:text-foreground"
                        aria-label="Fechar busca"
                        title="Fechar busca"
                      >
                        <Search size={14} />
                      </button>
                      <input
                        autoFocus
                        type="text"
                        inputMode="text"
                        autoCapitalize="characters"
                        autoCorrect="off"
                        spellCheck={false}
                        placeholder="Código do imóvel"
                        value={searchCode}
                        maxLength={6}
                        onChange={(event) => {
                          const typed = event.target.value.toUpperCase().replace(/\s/g, "");
                          if (/^(?:E|EX\d{0,4}|\d{0,4})$/.test(typed)) {
                            setSearchCode(typed);
                          }
                        }}
                        onKeyDown={handleKeyPress}
                        aria-label="Codigo de referencia do imovel"
                        className="min-w-0 flex-1 bg-transparent px-2 text-base uppercase tracking-[0.12em] md:text-xs text-foreground outline-none placeholder:text-foreground/40"
                      />
                      <button
                        type="button"
                        onClick={handleSearch}
                        disabled={isSearching}
                        className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-foreground text-background transition-opacity hover:opacity-85 disabled:opacity-50"
                        aria-label="Confirmar busca"
                      >
                        <ArrowRight size={13} />
                      </button>
                    </div>

                    <AnimatePresence>
                      {(Boolean(canonicalPropertyCode(searchCode)) || isReferenceLoading) && (
                        <motion.div
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -5 }}
                          className="absolute right-0 top-[calc(100%+10px)] w-[min(420px,calc(100vw-40px))] overflow-hidden rounded-lg border border-foreground/15 bg-popover/95 shadow-2xl backdrop-blur-xl"
                        >
                          {isReferenceLoading ? (
                            <p className="px-4 py-4 text-xs tracking-wide text-foreground/50">Localizando imóvel…</p>
                          ) : referenceMatch ? (
                            <button
                              type="button"
                              onClick={() => {
                                closeSearch();
                                setLocation(`/imoveis/${referenceMatch.property_code}`);
                              }}
                              className="group flex w-full items-center gap-3 p-3 text-left sm:gap-4"
                            >
                              <img
                                src={referenceMatch.cover_image ?? "/images/exact-ecoville-night-v3.png"}
                                alt=""
                                className="h-28 w-28 shrink-0 rounded-md object-cover sm:h-32 sm:w-36"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block text-[9px] uppercase tracking-[0.2em] text-foreground/45">
                                  {referenceMatch.property_code}
                                </span>
                                <span className="mt-1.5 line-clamp-2 text-sm font-light leading-snug text-foreground">
                                  {referenceMatch.title ?? referenceMatch.property_type}
                                </span>
                                <span className="mt-2 line-clamp-2 text-xs leading-relaxed text-foreground/50">
                                  {referenceMatch.location}
                                </span>
                                <span className="mt-2 block text-sm font-light text-foreground/85">
                                  {formatPrice(referenceMatch.price)}
                                </span>
                              </span>
                              <ArrowRight size={14} className="mr-2 text-foreground/45 transition-transform group-hover:translate-x-1" />
                            </button>
                          ) : (
                            <p className="px-4 py-4 text-xs tracking-wide text-foreground/50">Referência não encontrada.</p>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ) : (
                  <motion.div
                    key="header-actions"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2"
                  >
                    <motion.button
                      type="button"
                      aria-label="Buscar imóvel por referência"
                      title="Buscar por referência"
                      onClick={() => { setIsMobileMenuOpen(false); setIsReferenceSearchOpen(true); }}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-foreground/20 text-foreground transition-colors hover:border-foreground/50 hover:bg-foreground/10"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.96 }}
                    >
                      <Search size={15} />
                    </motion.button>
                    <motion.button
                      type="button"
                      aria-label={theme === "dark" ? "Ativar tema claro" : "Ativar tema escuro"}
                      title={theme === "dark" ? "Tema claro" : "Tema escuro"}
                      onClick={toggleTheme}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-foreground/25 text-foreground transition-colors hover:border-foreground/55 hover:bg-foreground/10"
                      whileHover={{ y: -1 }}
                      whileTap={{ scale: 0.96 }}
                    >
                      {theme === "dark" ? <Sun size={15} /> : <Moon size={15} />}
                    </motion.button>
                    <button
                      type="button"
                      aria-label={isMobileMenuOpen ? "Fechar menu" : "Abrir menu"}
                      aria-expanded={isMobileMenuOpen}
                      aria-controls="mobile-home-menu"
                      onClick={() => setIsMobileMenuOpen((open) => !open)}
                      className="inline-flex h-11 w-11 items-center justify-center text-foreground md:hidden"
                    >
                      {isMobileMenuOpen ? <X size={21} /> : <Menu size={21} />}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
        {isMobileMenuOpen && (
          <div id="mobile-home-menu" className="border-t border-foreground/10 bg-background/95 px-5 py-5 md:hidden">
            <div className="flex flex-col gap-1">
              {[["/imoveis", "Imóveis"], ["/sobre", "Sobre"], ["/contato", "Contato"]].map(([href, label]) => (
                <a key={href} href={href} onClick={() => setIsMobileMenuOpen(false)} className="py-3 text-sm text-foreground/90">{label}</a>
              ))}
              <a href={contactHref} target="_blank" rel="noopener noreferrer" className="mt-3 rounded-sm border border-foreground/25 px-4 py-3 text-center text-sm text-foreground">Atendimento Direto</a>
            </div>
          </div>
        )}
      </nav>
  );
}
