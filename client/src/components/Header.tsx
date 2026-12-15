import { useState } from "react";
import { Menu, X } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const whatsappLink = "https://wa.me/5541999723780?text=Ol%C3%A1.%20Tenho%20interesse%20em%20um%20im%C3%B3vel%20da%20EXACT%20e%20gostaria%20de%20mais%20informa%C3%A7%C3%B5es.";
type HeaderProps = { activePage?: "home" | "imoveis" | "sobre" | "contato"; };
const links = [["imoveis", "/imoveis", "Imóveis"], ["sobre", "/sobre", "Sobre"], ["contato", "/contato", "Contato"]] as const;

export default function Header({ activePage = "home" }: HeaderProps) {
  const [open, setOpen] = useState(false);
  return <nav aria-label="Navegação principal" className="fixed top-0 z-50 w-full border-b border-border/50 bg-background/90 text-foreground backdrop-blur-md">
    <div className="flex w-full items-center justify-between px-5 py-3 md:px-6">
      <a href="/" className="text-xl font-light tracking-[0.11em]">EXACT</a>
      <div className="flex items-center gap-3 md:gap-8">
        <div className="hidden items-center gap-8 md:flex">
          {links.map(([page, href, label]) => <a key={page} href={href} aria-current={activePage === page ? "page" : undefined} className={`border-b pb-px text-xs transition-colors ${activePage === page ? "border-foreground/50" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{label}</a>)}
          <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="rounded-sm border border-border px-4 py-2 text-xs transition-colors hover:border-foreground/50">Atendimento Direto</a>
        </div>
        <button type="button" aria-label={open ? "Fechar menu" : "Abrir menu"} aria-expanded={open} aria-controls="site-mobile-menu" onClick={() => setOpen(value => !value)} className="inline-flex h-10 w-10 items-center justify-center md:hidden">{open ? <X size={21} /> : <Menu size={21} />}</button>
        <ThemeToggle />
      </div>
    </div>
    {open && <div id="site-mobile-menu" className="border-t border-border px-5 py-4 md:hidden">
      {links.map(([page, href, label]) => <a key={page} href={href} aria-current={activePage === page ? "page" : undefined} className="block py-3 text-sm">{label}</a>)}
      <a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="mt-3 block rounded-sm border border-border px-4 py-3 text-center text-sm">Atendimento Direto</a>
    </div>}
  </nav>;
}
