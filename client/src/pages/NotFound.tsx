import Header from "@/components/Header";
export default function NotFound() {
  return <div className="flex min-h-screen items-center justify-center bg-background px-6 pt-24 text-foreground">
    <Header />
    <div className="max-w-lg text-center">
      <p className="mb-4 text-xs tracking-[0.2em] text-muted-foreground">404</p>
      <h1 className="text-3xl font-light">Página não encontrada</h1>
      <p className="mt-5 text-sm text-muted-foreground">O endereço pode ter mudado ou não estar mais disponível.</p>
      <a href="/" className="mt-8 inline-flex rounded-sm bg-foreground px-6 py-3 text-sm text-background">Voltar ao início</a>
    </div>
  </div>;
}
