import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import type { WarrantyLetter, Client } from "@shared/schema";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { buildStandaloneWarrantyPDF, DEFAULT_GARANTIAS_TEMPLATE, DEFAULT_CONDICIONES_PAGO_TEMPLATE } from "@/lib/pergonia-letterhead-pdf";

type Mode = "warranty" | "payment" | "both";
const titles = { warranty: "Carta de Garantía", payment: "Condiciones de Pago", both: "Garantía y Condiciones de Pago" };
const empty = () => ({
  title: titles.warranty, clientId: null as number | null, clientName: "", clientPhone: "",
  workAddress: "", projectTitle: "", quoteId: null as number | null,
  issueDate: new Date().toLocaleDateString("en-CA"), warrantyPeriod: "",
  warrantyTerms: "", paymentTerms: "", additionalNotes: "",
});

export default function WarrantyLetters() {
  const { toast } = useToast();
  const [editing, setEditing] = useState<WarrantyLetter | null>(null);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("warranty");
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState<number | null>(null);
  const { data: letters = [], isLoading, isError } = useQuery<WarrantyLetter[]>({ queryKey: ["/api/warranty-letters"] });
  const { data: clients = [] } = useQuery<Client[]>({ queryKey: ["/api/clients"] });
  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        ...form, issueDate: `${form.issueDate}T12:00:00`,
        warrantyTerms: mode === "payment" ? null : form.warrantyTerms,
        warrantyPeriod: mode === "payment" ? null : form.warrantyPeriod,
        paymentTerms: mode === "warranty" ? null : form.paymentTerms,
      };
      return apiRequest(editing ? "PUT" : "POST", `/api/warranty-letters${editing ? `/${editing.id}` : ""}`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/warranty-letters"] });
      setOpen(false);
      toast({ title: "Documento guardado" });
    },
    onError: (e: Error) => toast({ title: "No se pudo guardar", description: e.message, variant: "destructive" }),
  });
  const remove = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/warranty-letters/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/warranty-letters"] }),
    onError: (e: Error) => toast({ title: "No se pudo eliminar", description: e.message, variant: "destructive" }),
  });
  function edit(letter?: WarrantyLetter) {
    setEditing(letter || null);
    if (!letter) { setForm(empty()); setMode("warranty"); }
    else {
      setMode(letter.warrantyTerms ? letter.paymentTerms ? "both" : "warranty" : "payment");
      setForm({
        ...empty(), ...letter,
        issueDate: String(letter.issueDate).slice(0, 10),
        clientPhone: letter.clientPhone || "", workAddress: letter.workAddress || "",
        projectTitle: letter.projectTitle || "", warrantyPeriod: letter.warrantyPeriod || "",
        warrantyTerms: letter.warrantyTerms || "", paymentTerms: letter.paymentTerms || "",
        additionalNotes: letter.additionalNotes || "",
      });
    }
    setOpen(true);
  }
  async function output(letter: WarrantyLetter, share = false) {
    setBusy(letter.id);
    try {
      const pdf = await buildStandaloneWarrantyPDF({
        ...letter, date: letter.issueDate,
        badgeTitle: letter.warrantyTerms ? "GARANTÍA" : "CONDICIONES DE PAGO",
        folioLabel: `Documento #${letter.id}${letter.quoteId ? ` · Cotización #${letter.quoteId}` : ""}`,
      });
      const filename = `Pergonia-Documento-${letter.id}.pdf`;
      const file = new File([pdf.output("blob")], filename, { type: "application/pdf" });
      if (share && navigator.canShare?.({ files: [file] }) && navigator.share) {
        await navigator.share({ title: letter.title, files: [file] });
      } else {
        pdf.save(filename);
        if (share) toast({ title: "PDF descargado", description: "Adjunta este archivo manualmente en WhatsApp. Este navegador no permite compartir archivos directamente." });
      }
    } catch (e) {
      if (!(e instanceof DOMException && e.name === "AbortError"))
        toast({ title: "No se pudo preparar el PDF", variant: "destructive" });
    } finally { setBusy(null); }
  }
  const input = (key: "clientName" | "clientPhone" | "workAddress" | "projectTitle" | "issueDate" | "warrantyPeriod" | "title", label: string, type = "text") => (
    <label className="block space-y-1 text-sm">
      <span>{label}</span>
      <Input type={type} value={form[key]} required={["clientName", "issueDate", "title"].includes(key)}
        onChange={e => setForm({ ...form, [key]: e.target.value })} />
    </label>
  );
  return <Layout title="Garantías y Condiciones">
    <div className="space-y-5">
      <div className="flex flex-wrap justify-between gap-3">
        <div><h1 className="text-2xl font-bold">Garantías y Condiciones de Pago</h1>
          <p className="text-muted-foreground">Documentos independientes y editables por cliente y obra.</p></div>
        <Button onClick={() => edit()}>Nuevo documento</Button>
      </div>
      {isLoading && <p>Cargando documentos…</p>}
      {isError && <p role="alert">No se pudieron cargar los documentos. Recarga la página para intentar nuevamente.</p>}
      {!isLoading && !isError && !letters.length && <p className="rounded-lg border p-8">Todavía no hay documentos. Crea una carta de garantía o condiciones de pago.</p>}
      {letters.map(letter => <article key={letter.id} className="rounded-lg border bg-white p-5 space-y-3">
        <div><h2 className="font-semibold">{letter.title} · #{letter.id}</h2>
          <p>{letter.clientName} · {String(letter.issueDate).slice(0, 10)}</p>
          <p className="text-sm text-muted-foreground">{letter.projectTitle} {letter.workAddress}</p></div>
        <details><summary className="cursor-pointer text-sm">Ver contenido</summary>
          {letter.warrantyTerms && <section className="mt-3"><h3 className="font-semibold">Garantías</h3><p className="whitespace-pre-wrap">{letter.warrantyTerms}</p></section>}
          {letter.paymentTerms && <section className="mt-3"><h3 className="font-semibold">Condiciones de pago</h3><p className="whitespace-pre-wrap">{letter.paymentTerms}</p></section>}
          {letter.additionalNotes && <p className="mt-3 whitespace-pre-wrap">{letter.additionalNotes}</p>}
        </details>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => edit(letter)}>Editar</Button>
          <Button variant="outline" disabled={busy !== null} onClick={() => output(letter)}>PDF</Button>
          <Button disabled={busy !== null} onClick={() => output(letter, true)}>Compartir PDF / WhatsApp</Button>
          <Button variant="destructive" disabled={remove.isPending} onClick={() => {
            if (window.confirm("¿Eliminar este documento? Esta acción no se puede deshacer.")) remove.mutate(letter.id);
          }}>Eliminar</Button>
        </div>
      </article>)}
    </div>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{editing ? "Editar documento" : "Nuevo documento membretado"}</DialogTitle></DialogHeader>
        <form className="space-y-4" onSubmit={e => { e.preventDefault(); save.mutate(); }}>
          <label className="block text-sm space-y-1"><span>Tipo de documento</span>
            <select className="w-full border rounded-md p-2 bg-background" value={mode} onChange={e => {
              const next = e.target.value as Mode; setMode(next); setForm({ ...form, title: titles[next] });
            }}>
              <option value="warranty">Solo garantía</option><option value="payment">Solo condiciones de pago</option><option value="both">Ambas secciones</option>
            </select>
          </label>
          {input("title", "Título del documento")}
          <label className="block text-sm space-y-1"><span>Seleccionar cliente</span>
            <select className="w-full border rounded-md p-2 bg-background" value={form.clientId || ""} onChange={e => {
              const client = clients.find(c => c.id === Number(e.target.value));
              setForm({ ...form, clientId: client?.id || null, clientName: client?.name || "", clientPhone: client?.phone || "" });
            }}><option value="">Capturar cliente manualmente</option>{clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
          </label>
          <div className="grid sm:grid-cols-2 gap-3">
            {input("clientName", "Nombre del cliente")}{input("clientPhone", "Teléfono")}
            {input("workAddress", "Dirección de obra")}{input("projectTitle", "Proyecto / Obra")}
            {input("issueDate", "Fecha de emisión", "date")}
            <label className="block text-sm space-y-1"><span>Cotización relacionada (opcional)</span><Input type="number" min="1" step="1" value={form.quoteId || ""} onChange={e => setForm({ ...form, quoteId: e.target.value ? Number(e.target.value) : null })} /></label>
          </div>
          {mode !== "payment" && <div className="space-y-2">
            {input("warrantyPeriod", "Periodo de garantía (opcional)")}
            <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, warrantyTerms: DEFAULT_GARANTIAS_TEMPLATE })}>Cargar ejemplo de garantía</Button>
            <label className="block text-sm space-y-1"><span>Garantías</span><Textarea className="min-h-[150px]" value={form.warrantyTerms} required onChange={e => setForm({ ...form, warrantyTerms: e.target.value })} /></label>
          </div>}
          {mode !== "warranty" && <div className="space-y-2">
            <Button type="button" variant="outline" size="sm" onClick={() => setForm({ ...form, paymentTerms: DEFAULT_CONDICIONES_PAGO_TEMPLATE })}>Cargar ejemplo de condiciones de pago</Button>
            <label className="block text-sm space-y-1"><span>Condiciones de pago editables</span><Textarea className="min-h-[150px]" value={form.paymentTerms} required onChange={e => setForm({ ...form, paymentTerms: e.target.value })} /></label>
          </div>}
          <p className="text-xs text-muted-foreground">Las plantillas son ejemplos. Revisa plazos, porcentajes y exclusiones antes de emitir el documento. Las líneas de firma se imprimen en el PDF; no son una firma electrónica.</p>
          <label className="block text-sm space-y-1"><span>Observaciones</span><Textarea value={form.additionalNotes} onChange={e => setForm({ ...form, additionalNotes: e.target.value })} /></label>
          <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancelar</Button><Button disabled={save.isPending} type="submit">{save.isPending ? "Guardando…" : "Guardar documento"}</Button></div>
        </form>
      </DialogContent>
    </Dialog>
  </Layout>;
}
