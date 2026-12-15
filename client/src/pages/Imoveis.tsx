import { AnimatePresence, motion } from "framer-motion";
import { Car, ChevronDown, Search, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";
import { propertyCardTitle, propertyNeighborhood, propertyTypeLabel } from "@/lib/propertyDisplay";

const whatsappLink = "https://wa.me/5541999723780?text=Ol%C3%A1.%20Tenho%20interesse%20em%20um%20im%C3%B3vel%20da%20EXACT%20e%20gostaria%20de%20mais%20informa%C3%A7%C3%B5es.";
const heroExcludedPropertyCodes = new Set(["EX0009"]);
type SortOption = "recent" | "price-asc" | "price-desc" | "area-asc" | "area-desc";
type Property = {
  id: number; property_code: string | null; created_at: string; title: string | null;
  slug: string | null; operation: string | null; property_type: string | null;
  price: number | null; location: string | null; bedrooms: number | null;
  bathrooms: number | null; parking_spots: number | null; area: number | null;
  status: string | null; cover_image: string | null; is_published: boolean | null;
  hero_enabled?: boolean | null; hero_order?: number | null;
};

const sortOptions: Array<{ label: string; value: SortOption }> = [
  { label: "Mais recentes", value: "recent" }, { label: "Menor valor", value: "price-asc" },
  { label: "Maior valor", value: "price-desc" }, { label: "Menor área", value: "area-asc" },
  { label: "Maior área", value: "area-desc" },
];
const budget = (value: string) => value.trim() && Number.isFinite(Number(value)) && Number(value) >= 0 ? Number(value) : null;
const initial = () => { const p = new URLSearchParams(location.search); return {
  operation: p.get("operacao") ?? p.get("tipo") ?? "todos", type: p.has("imovel") ? propertyTypeLabel(p.get("imovel") ?? "") || "todos" : "todos",
  neighborhood: p.get("bairro") ?? "", minPrice: p.get("precoMin") ?? "", maxPrice: p.get("precoMax") ?? "",
  bedrooms: Number(p.get("quartos") ?? 0), parking: Number(p.get("vagas") ?? 0),
  sort: (p.get("ordem") as SortOption | null) ?? "recent", reference: p.get("ref") ?? "",
}; };
const propertyUrl = (p: Property) => `/imoveis/${p.property_code ?? p.slug ?? p.id}`;
const price = (p: Property) => !p.price ? "Sob consulta" : `${new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(p.price)}${p.operation === "locacao" ? "/mês" : ""}`;

export default function Imoveis() {
  const start = useMemo(initial, []);
  const [properties, setProperties] = useState<Property[]>([]), [loading, setLoading] = useState(true), [error, setError] = useState(false);
  const [operation, setOperation] = useState(start.operation), [kind, setKind] = useState(start.type);
  const [bedrooms, setBedrooms] = useState(start.bedrooms), [parking, setParking] = useState(start.parking);
  const [sort, setSort] = useState<SortOption>(start.sort), [reference, setReference] = useState(start.reference);
  const [neighborhood, setNeighborhood] = useState(start.neighborhood);
  const [minPrice, setMinPrice] = useState(start.minPrice);
  const [maxPrice, setMaxPrice] = useState(start.maxPrice);
  const minimum = budget(minPrice);
  const maximum = budget(maxPrice);
  const invalidRange = minimum !== null && maximum !== null && minimum > maximum;
  const [heroIndex, setHeroIndex] = useState(0);

  useEffect(() => { (async () => {
    setLoading(true); const result = await supabase.from("properties").select("*").eq("is_published", true);
    if (result.error) { console.error(result.error); setError(true); } else setProperties((result.data ?? []) as Property[]);
    setLoading(false);
  })(); }, []);

  useEffect(() => { const p = new URLSearchParams();
    if (operation !== "todos") p.set("operacao", operation); if (kind !== "todos") p.set("imovel", kind);
    if (bedrooms) p.set("quartos", String(bedrooms)); if (parking) p.set("vagas", String(parking));
    if (sort !== "recent") p.set("ordem", sort); if (reference.trim()) p.set("ref", reference.trim().toUpperCase());
    if (neighborhood) p.set("bairro", neighborhood);
    if (minimum !== null) p.set("precoMin", String(minimum));
    if (maximum !== null) p.set("precoMax", String(maximum));
    history.replaceState(null, "", `${location.pathname}${p.size ? `?${p}` : ""}`);
  }, [operation, kind, bedrooms, parking, sort, reference, neighborhood, minimum, maximum]);

  const types = useMemo(() => Array.from(new Set(properties.map(p => propertyTypeLabel(p.property_type ?? "")).filter(Boolean))).sort(), [properties]);
  const neighborhoods = useMemo(() => [...new Set(properties.map(p => propertyNeighborhood(p.location)).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR")), [properties]);
  const hero = useMemo(() => { const eligible = properties.filter(p => p.cover_image && !heroExcludedPropertyCodes.has(p.property_code?.toUpperCase() ?? ""));
    const selected = eligible.filter(p => p.hero_enabled).sort((a,b) => (a.hero_order ?? 99) - (b.hero_order ?? 99)).slice(0,5);
    return selected.length ? selected : [...eligible].sort((a,b) => (b.price ?? 0) - (a.price ?? 0)).slice(0,5);
  }, [properties]);
  useEffect(() => { if (hero.length < 2) return; const id = setInterval(() => setHeroIndex(i => (i + 1) % hero.length), 10000); return () => clearInterval(id); }, [hero.length]);

  const visible = useMemo(() => properties.filter(p => operation === "todos" || p.operation === operation)
    .filter(p => kind === "todos" || propertyTypeLabel(p.property_type ?? "") === kind).filter(p => !bedrooms || (p.bedrooms ?? 0) >= bedrooms)
    .filter(p => !parking || (p.parking_spots ?? 0) >= parking).filter(p => !reference.trim() || p.property_code?.toUpperCase().includes(reference.trim().toUpperCase()))
    .filter(p => !neighborhood || propertyNeighborhood(p.location) === neighborhood)
    .filter(p => !invalidRange && (minimum === null || (p.price !== null && p.price >= minimum))
      && (maximum === null || (p.price !== null && p.price <= maximum)))
    .sort((a,b) => sort === "price-asc" ? (a.price ?? 1e15) - (b.price ?? 1e15) : sort === "price-desc" ? (b.price ?? 0) - (a.price ?? 0) : sort === "area-asc" ? (a.area ?? 1e15) - (b.area ?? 1e15) : sort === "area-desc" ? (b.area ?? 0) - (a.area ?? 0) : +new Date(b.created_at) - +new Date(a.created_at)), [properties, operation, kind, bedrooms, parking, sort, reference, neighborhood, minimum, maximum, invalidRange]);

  useEffect(() => { if (loading) return; const y = sessionStorage.getItem(`exact-scroll:${location.pathname}${location.search}`); if (y) requestAnimationFrame(() => scrollTo({ top: Number(y) })); }, [loading]);
  const remember = () => {
    const returnUrl = `${location.pathname}${location.search}`;
    sessionStorage.setItem("exact-properties-return", returnUrl);
    sessionStorage.setItem(`exact-scroll:${returnUrl}`, String(scrollY));
  };
  const clear = () => { setOperation("todos"); setKind("todos"); setBedrooms(0); setParking(0); setSort("recent"); setReference(""); setNeighborhood(""); setMinPrice(""); setMaxPrice(""); };
  const filtered = operation !== "todos" || kind !== "todos" || bedrooms > 0 || parking > 0 || sort !== "recent" || !!reference.trim() || !!neighborhood || minimum !== null || maximum !== null;
  const activeHero = hero[heroIndex];

  return <div className="min-h-screen overflow-x-hidden bg-background text-foreground">
    <Header activePage="imoveis" />
    <section className="relative flex min-h-[650px] items-end overflow-hidden bg-black pt-20 md:min-h-[76vh]">
      <AnimatePresence mode="sync" initial={false}>{activeHero?.cover_image && <motion.img key={activeHero.id} src={activeHero.cover_image} alt="" aria-hidden loading={heroIndex ? "lazy" : "eager"} fetchPriority={heroIndex ? "auto" : "high"} decoding="async" className="absolute inset-0 h-full w-full object-cover" initial={{opacity:0,scale:1.025}} animate={{opacity:1,scale:1}} exit={{opacity:0}} transition={{duration:2.4,ease:"easeInOut"}} />}</AnimatePresence>
      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/30" />
      <div className="container relative z-10 mx-auto px-6 pb-16 md:pb-20">
        <p className="mb-5 text-[11px] uppercase tracking-[0.3em] text-white/80">Portfólio · Curitiba</p>
        <h1 className="mb-5 text-[44px] font-extralight leading-[.95] tracking-[-.035em] text-white md:text-[68px]">Nossos Imóveis</h1>
        <p className="max-w-xl text-base leading-7 text-white/85">Uma seleção rigorosa de imóveis, escolhidos por arquitetura e localização.</p>
        {activeHero && <a href={propertyUrl(activeHero)} onClick={remember} className="group mt-9 inline-flex max-w-3xl flex-col items-start gap-3 text-white transition-opacity hover:opacity-80"><span className="flex items-center gap-4 text-[11px] uppercase tracking-[.2em] text-white/75"><span>{activeHero.property_code}</span><span className="h-px w-7 bg-white/60"/><span>{activeHero.operation === "locacao" ? "Locação" : "Aquisição"}</span></span><span className="text-lg font-light leading-snug md:text-xl">{propertyCardTitle(activeHero)}</span><span className="text-sm text-white/85">{price(activeHero)}</span></a>}
        {hero.length > 1 && <div className="absolute bottom-7 right-6 flex gap-3 md:bottom-10 md:right-10">{hero.map((p,i) => <button key={p.id} aria-label={`Exibir ${p.title}`} onClick={() => setHeroIndex(i)} className={`h-px transition-all ${i === heroIndex ? "w-10 bg-white" : "w-5 bg-white/45 hover:bg-white"}`} />)}</div>}
      </div>
    </section>

    <section className="sticky top-[65px] z-40 border-y border-border/10 bg-background/95 backdrop-blur-xl"><div className="container mx-auto px-6 py-4">
      <div className="flex flex-col gap-2 md:flex-row md:items-center">
        <div className="grid grid-cols-3 gap-1 md:flex md:items-center md:gap-2">
          {[["todos","Todas as operações"],["locacao","Locação"],["aquisicao","Aquisição"]].map(([v,l]) => <button key={v} onClick={() => setOperation(v)} className={`shrink-0 border px-3 py-2.5 text-[11px] ${operation === v ? "border-border/45 text-foreground" : "border-transparent text-foreground/55 hover:text-foreground/85"}`}>{l}</button>)}
        </div>
        <div className="flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <select aria-label="Tipo do imóvel" value={kind} onChange={e => setKind(e.target.value)} className="shrink-0 bg-background px-3 py-2.5 text-[11px] text-foreground/70"><option value="todos">Todos os imóveis</option>{types.map(t => <option key={t} value={t}>{t}</option>)}</select>
        <select aria-label="Quartos" value={bedrooms} onChange={e => setBedrooms(+e.target.value)} className="shrink-0 bg-background px-3 py-2.5 text-[11px] text-foreground/70"><option value="0">Quartos</option>{[1,2,3,4].map(n => <option key={n} value={n}>{n}+ quartos</option>)}</select>
        <select aria-label="Vagas" value={parking} onChange={e => setParking(+e.target.value)} className="shrink-0 bg-background px-3 py-2.5 text-[11px] text-foreground/70"><option value="0">Vagas</option>{[1,2,3,4].map(n => <option key={n} value={n}>{n}+ vagas</option>)}</select>
        <div className="relative ml-auto shrink-0"><select aria-label="Ordenar" value={sort} onChange={e => setSort(e.target.value as SortOption)} className="appearance-none bg-background py-2.5 pl-3 pr-8 text-[11px] text-foreground/70">{sortOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}</select><ChevronDown size={12} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-foreground/50"/></div>
        </div>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] text-foreground/80 md:max-w-xl">
        <select aria-label="Bairro" value={neighborhood} onChange={e => setNeighborhood(e.target.value)} className="min-w-0 rounded-sm border border-border/15 bg-background px-2 py-2">
          <option value="">Todos os bairros</option>
          {neighborhood && !neighborhoods.includes(neighborhood) && <option value={neighborhood}>{neighborhood}</option>}
          {neighborhoods.map(name => <option key={name} value={name}>{name}</option>)}
        </select>
        <input type="number" inputMode="numeric" min="0" step="1" aria-label="Preço mínimo em reais" placeholder="Mín. R$" value={minPrice} onChange={e => setMinPrice(e.target.value)} className="min-w-0 rounded-sm border border-border/15 bg-background px-2 py-2" />
        <input type="number" inputMode="numeric" min="0" step="1" aria-label="Preço máximo em reais" placeholder="Máx. R$" value={maxPrice} onChange={e => setMaxPrice(e.target.value)} className="min-w-0 rounded-sm border border-border/15 bg-background px-2 py-2" />
      </div>
      {invalidRange && <p role="status" className="mt-2 text-xs text-foreground/80">O preço máximo deve ser maior ou igual ao mínimo.</p>}
      <div className="mt-3 flex items-center gap-3 border-t border-border/10 pt-3"><div className="relative max-w-[260px] flex-1"><Search size={14} className="absolute left-1 top-1/2 -translate-y-1/2 text-foreground/45"/><input value={reference} onChange={e => setReference(e.target.value.toUpperCase())} placeholder="Buscar referência" className="w-full bg-transparent py-2 pl-7 text-[11px] uppercase tracking-[.12em] text-foreground outline-none placeholder:normal-case placeholder:tracking-normal placeholder:text-foreground/40"/></div><p className="ml-auto text-[10px] uppercase tracking-[.15em] text-foreground/45">{loading ? "Carregando" : `${visible.length} imóveis`}</p>{filtered && <button onClick={clear} className="flex items-center gap-1 text-[10px] uppercase tracking-[.14em] text-foreground/55 hover:text-foreground"><X size={12}/> Limpar</button>}</div>
    </div></section>

    <main className="container mx-auto px-6 py-16 md:py-24">{error ? <State text="Não foi possível carregar os imóveis agora." action="Tentar novamente" onClick={() => location.reload()}/> : loading ? <div className="grid gap-12 md:grid-cols-2">{Array.from({length:6}).map((_,i)=><div key={i} className="animate-pulse"><div className="aspect-[16/10] bg-foreground/[.06]"/><div className="mt-5 h-3 w-2/3 bg-foreground/[.06]"/></div>)}</div> : !visible.length ? <State text="Nenhum imóvel corresponde a esta busca." action="Limpar filtros" onClick={clear}/> : <motion.div layout className="grid gap-x-10 gap-y-20 md:grid-cols-2">{visible.map(p => <motion.div layout key={p.id} className="group block" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}}>
      <CardGallery property={p} onOpen={remember} />
      <div className="mt-6 flex items-start justify-between gap-6"><div><p className="mb-2 text-[11px] uppercase tracking-[.17em] text-foreground/48">{p.operation === "locacao" ? "Locação" : "Aquisição"}</p><h2 className="text-xl font-light leading-snug text-foreground md:text-[22px]"><a href={propertyUrl(p)} onClick={remember}>{propertyCardTitle(p)}</a></h2></div><p className="shrink-0 pt-6 text-base font-light text-foreground">{price(p)}</p></div><p className="mt-3 text-sm leading-6 text-foreground/55">{propertyNeighborhood(p.location) || p.location}</p>
      <div className="mt-6 grid grid-cols-4 border-t border-border/12 pt-4 text-[10px] uppercase tracking-[.1em] text-foreground/45"><Fact label="Quartos" value={p.bedrooms}/><Fact label="Vagas" value={p.parking_spots} icon/><Fact label="Área" value={p.area ? `${p.area} m²` : null}/><Fact label="Referência" value={p.property_code} right/></div>
    </motion.div>)}</motion.div>}</main>
    <footer className="border-t border-border/10 px-6 py-16"><div className="container mx-auto flex flex-col justify-between gap-8 text-xs text-foreground/55 md:flex-row"><div><p className="mb-3 tracking-[.18em] text-foreground">EXACT</p><p>Imóveis selecionados com precisão.</p></div><div className="flex gap-8"><a href={whatsappLink} target="_blank" rel="noreferrer">(41) 99972-3780</a><a href="mailto:contato@exactbr.com">contato@exactbr.com</a></div></div></footer>
  </div>;
}

function Fact({label,value,icon,right}:{label:string;value:string|number|null;icon?:boolean;right?:boolean}) { return <span className={right ? "text-right" : ""}><span className="inline-flex items-center gap-1">{label}{icon && <Car size={10}/>}</span><strong className="mt-1.5 block text-xs font-light normal-case text-foreground/85">{value ?? "—"}</strong></span>; }
function State({text,action,onClick}:{text:string;action:string;onClick:()=>void}) { return <div className="py-24 text-center"><p className="text-sm text-foreground/70">{text}</p><button onClick={onClick} className="mt-5 text-[10px] uppercase tracking-[.18em] text-foreground/50 hover:text-foreground">{action}</button></div>; }



function CardGallery({ property, onOpen }: { property: Property; onOpen: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const suppressClick = useRef(false);
  const [gallery, setGallery] = useState<string[]>(property.cover_image ? [property.cover_image] : []);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    let cancelled = false;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      void (async () => {
        const { data, error } = await supabase.from("property_images")
          .select("image_url").eq("property_id", property.id)
          .order("sort_order", { ascending: true }).order("id", { ascending: true }).limit(6);
        if (cancelled || error) return;
        const images = [...new Set([
          ...(property.cover_image ? [property.cover_image] : []),
          ...(data ?? []).map((image: { image_url: string | null }) => image.image_url)
            .filter((url): url is string => Boolean(url)),
        ])].slice(0, 6);
        setGallery(images);
      })();
    }, { rootMargin: "250px" });
    if (root.current) observer.observe(root.current);
    return () => { cancelled = true; observer.disconnect(); };
  }, [property.id, property.cover_image]);
  const move = (direction: number) => setIndex(current => (current + direction + gallery.length) % gallery.length);
  useEffect(() => {
    if (gallery.length < 2) return;
    const image = new Image();
    image.src = gallery[(index + 1) % gallery.length];
  }, [gallery, index]);
  return <div ref={root} className="relative aspect-[16/10] overflow-hidden rounded-sm bg-white/[.04]"
    onTouchStart={event => {
      suppressClick.current = false;
      touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
    }}
    onTouchCancel={() => { touchStart.current = null; }}
    onTouchEnd={event => {
      const start = touchStart.current;
      touchStart.current = null;
      if (!start || gallery.length < 2) return;
      const dx = event.changedTouches[0].clientX - start.x;
      const dy = event.changedTouches[0].clientY - start.y;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        suppressClick.current = true;
        move(dx < 0 ? 1 : -1);
      }
    }}
    onClickCapture={event => {
      if (suppressClick.current) {
        event.preventDefault();
        event.stopPropagation();
        suppressClick.current = false;
      }
    }}>
    <a href={propertyUrl(property)} onClick={onOpen} className="absolute inset-0 block" aria-label={`Ver imóvel ${property.property_code ?? ""}`}>
      {gallery[index] ? <img src={gallery[index]} alt={`${property.title ?? "Imóvel EXACT"} — foto ${index + 1}`} loading="lazy" decoding="async" draggable={false} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]" /> : <div className="flex h-full items-center justify-center text-sm text-white/35">Imagem em atualização</div>}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
    </a>
    <span className="pointer-events-none absolute bottom-4 left-4 text-[11px] uppercase tracking-[.18em] text-white/85">{property.property_code}</span>
    {property.status && <span className="pointer-events-none absolute right-4 top-4 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 text-[10px] uppercase tracking-[.14em] text-white/85 backdrop-blur-md">{property.status}</span>}
    {gallery.length > 1 && <>
      <button
        type="button"
        aria-label="Foto anterior"
        onClick={() => move(-1)}
        className="group/photo-arrow absolute left-0 top-1/2 flex h-24 w-14 -translate-y-1/2 items-center justify-center text-white/70 transition-colors duration-300 hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-inset focus-visible:outline-white/70 md:text-white/45 md:group-hover:text-white/75"
      >
        <svg width="26" height="40" viewBox="0 0 32 48" fill="none" aria-hidden="true" className="drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)] transition-transform duration-500 ease-out motion-safe:group-hover/photo-arrow:-translate-x-1 motion-safe:group-focus-visible/photo-arrow:-translate-x-1">
          <path d="M21 4L10 24L21 44" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <button
        type="button"
        aria-label="Próxima foto"
        onClick={() => move(1)}
        className="group/photo-arrow absolute right-0 top-1/2 flex h-24 w-14 -translate-y-1/2 items-center justify-center text-white/70 transition-colors duration-300 hover:text-white focus-visible:outline focus-visible:outline-1 focus-visible:outline-inset focus-visible:outline-white/70 md:text-white/45 md:group-hover:text-white/75"
      >
        <svg width="26" height="40" viewBox="0 0 32 48" fill="none" aria-hidden="true" className="drop-shadow-[0_1px_3px_rgba(0,0,0,0.65)] transition-transform duration-500 ease-out motion-safe:group-hover/photo-arrow:translate-x-1 motion-safe:group-focus-visible/photo-arrow:translate-x-1">
          <path d="M11 4L22 24L11 44" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <span aria-live="polite" className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-black/30 px-2.5 py-1 text-[10px] tracking-widest text-white/85">{index + 1} / {gallery.length}</span>
    </>}
  </div>;
}
