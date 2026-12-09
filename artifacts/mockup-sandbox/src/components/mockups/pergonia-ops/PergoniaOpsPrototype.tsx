import { useState } from "react";
import {
  Activity, ArrowDownRight, ArrowRight, CalendarDays, Check, CheckCircle2,
  ChevronDown, CircleDollarSign, Clock3, Droplets, FileText, ImagePlus,
  Leaf, MoreHorizontal, Plus, Search, Send, Settings2, ShieldCheck, Wrench, X,
} from "lucide-react";

type Stage = 1 | 2 | 3;
type Department = "Todos" | "Albercas" | "Jardinería" | "Equipos y Reparaciones";

const visits = [
  { time: "9:00 AM", category: "Alberca", property: "Residencia 01", task: "Limpieza semanal", tech: "Carlos M.", status: "En curso", dept: "Albercas" as Department },
  { time: "11:00 AM", category: "Jardinería", property: "Residencia 02", task: "Corte de pasto y poda", tech: "Miguel R.", status: "Programado", dept: "Jardinería" as Department },
  { time: "1:00 PM", category: "Reparación", property: "Residencia 03", task: "Cambio de bomba", tech: "Luis G.", status: "Pendiente", dept: "Equipos y Reparaciones" as Department },
  { time: "3:30 PM", category: "Alberca", property: "Residencia 04", task: "Revisión de filtro", tech: "Carlos M.", status: "Programado", dept: "Albercas" as Department },
  { time: "4:30 PM", category: "Jardinería", property: "Residencia 05", task: "Revisión de sistema de riego", tech: "Miguel R.", status: "Programado", dept: "Jardinería" as Department },
];

const tasks = [
  "Aspirado y cepillado de paredes",
  "Aplicación de químicos (cloro / algicida)",
  "Revisión de bomba y filtro",
  "Control de niveles de agua",
];

const cx = (...values: Array<string | false | undefined>) => values.filter(Boolean).join(" ");

function BrandMark() {
  return <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-[14px] bg-[#4a5e30] text-[#f4f0e5]"><span className="font-serif text-xl italic">P</span></div><div><div className="text-[15px] font-semibold tracking-[.22em] text-[#344126]">PERGONIA</div><div className="mt-0.5 text-[9px] tracking-[.22em] text-[#8b8b79]">ARQUITECTURA EXTERIOR</div></div></div>;
}

function Badge({ children, tone = "olive" }: { children: React.ReactNode; tone?: "olive" | "gold" | "rose" | "stone" }) {
  const palette = {
    olive: "bg-[#edf1e6] text-[#50643a]",
    gold: "bg-[#f7f0dc] text-[#8d7132]",
    rose: "bg-[#f7e9e5] text-[#a05a48]",
    stone: "bg-[#f0eee8] text-[#77786c]",
  };
  return <span className={cx("inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-semibold tracking-wide", palette[tone])}>{children}</span>;
}

function StageSwitch({ stage, onChange }: { stage: Stage; onChange: (s: Stage) => void }) {
  return <div className="flex items-center gap-1 rounded-2xl border border-[#e7e2d8] bg-white/70 p-1.5 shadow-[0_5px_18px_rgba(63,65,45,.04)]">
    {[["Panel administrativo", 1], ["App técnico", 2], ["Portal de clientes", 3]].map(([name, value]) => {
      const n = value as Stage;
      return <button key={n} onClick={() => onChange(n)} className={cx("flex items-center gap-2 rounded-xl px-4 py-2.5 text-[11px] font-semibold transition-all duration-200", stage === n ? "bg-[#4a5e30] text-white shadow-sm" : "text-[#77796b] hover:bg-[#f3f1e9] hover:text-[#3e4b2d]")}>
        <span className={cx("grid h-5 w-5 place-items-center rounded-full text-[9px]", stage === n ? "bg-white/15" : "bg-[#eeece4]")}>0{n}</span>{name}
      </button>;
    })}
  </div>;
}

function SectionTitle({ icon: Icon, title, extra }: { icon: typeof CalendarDays; title: string; extra?: React.ReactNode }) {
  return <div className="mb-4 flex items-center justify-between"><div className="flex items-center gap-2.5"><span className="grid h-8 w-8 place-items-center rounded-xl bg-[#f1f1e9] text-[#607344]"><Icon size={16} /></span><h2 className="text-[14px] font-semibold text-[#37412d]">{title}</h2></div>{extra}</div>;
}

export function PergoniaOpsPrototype() {
  const [stage, setStage] = useState<Stage>(1);
  const [department, setDepartment] = useState<Department>("Todos");
  const [selectedVisit, setSelectedVisit] = useState(0);
  const [showDetail, setShowDetail] = useState(false);
  const [billingFilter, setBillingFilter] = useState("Todos");
  const [checked, setChecked] = useState<boolean[]>([false, false, false, false]);
  const [photos, setPhotos] = useState({ Antes: false, Después: false });
  const [completed, setCompleted] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestSent, setRequestSent] = useState(false);
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);
  const filteredVisits = visits.filter(v => department === "Todos" || v.dept === department);
  const activeVisit = visits[selectedVisit];
  const toggleTask = (index: number) => setChecked(prev => prev.map((v, i) => i === index ? !v : v));

  return <div className="min-h-[100dvh] overflow-hidden bg-[#f5f0e8] text-[#39412f] [font-family:ui-sans-serif,system-ui,sans-serif]">
    <div className="pointer-events-none fixed inset-0 opacity-[.16]" style={{ backgroundImage: "radial-gradient(#8d896f 0.45px, transparent 0.45px)", backgroundSize: "7px 7px" }} />
    <header className="relative z-10 flex h-[76px] items-center justify-between border-b border-[#e4ded2] bg-[#f7f3ec]/95 px-8">
      <BrandMark />
      <div className="absolute left-1/2 -translate-x-1/2"><StageSwitch stage={stage} onChange={setStage} /></div>
      <div className="flex items-center gap-3"><button className="grid h-9 w-9 place-items-center rounded-full border border-[#e5e0d6] bg-white text-[#7d806f] hover:bg-[#f2f0e8]" aria-label="Buscar"><Search size={16}/></button><button className="grid h-9 w-9 place-items-center rounded-full border border-[#e5e0d6] bg-white text-[#7d806f]" aria-label="Ajustes"><Settings2 size={16}/></button><div className="grid h-9 w-9 place-items-center rounded-full bg-[#d9dfcc] text-[11px] font-semibold text-[#41512e]">SG</div></div>
    </header>

    {stage === 1 && <main className="relative z-[1] mx-auto max-w-[1450px] px-8 pb-10 pt-7">
      <div className="mb-6 flex items-end justify-between">
        <div><p className="mb-1 text-[10px] font-semibold uppercase tracking-[.19em] text-[#8a8b78]">Panel administrativo <span className="mx-1.5 text-[#c9a962]">/</span> Operaciones</p><h1 className="font-serif text-[34px] leading-tight tracking-[-.03em] text-[#35412b]">Buenos días, Sergio<span className="text-[#c9a962]">.</span></h1><p className="mt-1 text-[12px] text-[#858575]">Resumen de operaciones — Miércoles 9 de diciembre</p></div>
        <button onClick={() => { setStage(2); setCompleted(false); }} className="flex items-center gap-2 rounded-xl bg-[#4a5e30] px-4 py-3 text-[11px] font-semibold text-white shadow-[0_7px_15px_rgba(74,94,48,.18)] transition hover:bg-[#3d5028]"><Plus size={15}/> Nuevo servicio</button>
      </div>
      <div className="mb-6 grid grid-cols-4 gap-3">
        {[
          { label: "Clientes activos", value: "48", detail: "+3 este mes", icon: ShieldCheck, tone: "olive" },
          { label: "Servicios de hoy", value: "12", detail: "4 en ruta", icon: CalendarDays, tone: "gold" },
          { label: "Reparaciones pendientes", value: "3", detail: "1 requiere atención", icon: Wrench, tone: "rose" },
          { label: "Cobros pendientes", value: "$18,500", detail: "3 cuentas por cobrar", icon: CircleDollarSign, tone: "olive" },
        ].map(({ label, value, detail, icon: Icon, tone }) => <div key={label} className="rounded-2xl border border-[#eae5da] bg-white px-5 py-4 shadow-[0_5px_16px_rgba(66,61,44,.035)]"><div className="flex items-start justify-between"><span className="text-[11px] text-[#818274]">{label}</span><span className={cx("grid h-8 w-8 place-items-center rounded-xl", tone === "gold" ? "bg-[#f8f0dc] text-[#a1823d]" : tone === "rose" ? "bg-[#f8ece8] text-[#a2604d]" : "bg-[#edf1e6] text-[#64784a]")}><Icon size={15}/></span></div><div className="mt-1 flex items-end justify-between"><strong className="font-serif text-[26px] font-medium leading-none text-[#34412b]">{value}</strong><span className="text-[9px] text-[#929184]">{detail}</span></div></div>)}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_308px] gap-5">
        <section className="min-w-0 rounded-2xl border border-[#e8e2d7] bg-white p-5 shadow-[0_5px_16px_rgba(66,61,44,.035)]">
          <SectionTitle icon={CalendarDays} title="Agenda de servicios de hoy" extra={<button className="flex items-center gap-1.5 rounded-lg border border-[#eae6dd] px-2.5 py-1.5 text-[10px] text-[#77796d]"><CalendarDays size={13}/> Hoy <ChevronDown size={12}/></button>} />
          <div className="mb-4 flex flex-wrap gap-1.5">{(["Todos", "Albercas", "Jardinería", "Equipos y Reparaciones"] as Department[]).map(d => <button key={d} onClick={() => setDepartment(d)} className={cx("rounded-full px-3 py-1.5 text-[10px] font-medium transition-colors", department === d ? "bg-[#4a5e30] text-white" : "bg-[#f4f2ec] text-[#77796e] hover:bg-[#ebe9df]")}>{d}</button>)}</div>
          <div className="grid grid-cols-[80px_1fr_100px_102px] gap-3 border-b border-[#eeebe4] px-3 pb-2 text-[9px] font-semibold uppercase tracking-[.12em] text-[#a09f91]"><span>Hora</span><span>Servicio / propiedad</span><span>Técnico</span><span>Estado</span></div>
          <div>{filteredVisits.map((visit, index) => <button key={visit.time} onClick={() => { setSelectedVisit(visits.indexOf(visit)); setShowDetail(true); }} className="group grid w-full grid-cols-[80px_1fr_100px_102px] items-center gap-3 border-b border-[#f0eee9] px-3 py-[15px] text-left transition-colors hover:bg-[#faf9f5] last:border-0">
            <span className="font-mono text-[11px] font-medium text-[#717668]">{visit.time}</span><span className="flex min-w-0 items-center gap-2.5"><span className={cx("grid h-8 w-8 shrink-0 place-items-center rounded-xl", visit.dept === "Albercas" ? "bg-[#edf2f0] text-[#587b73]" : visit.dept === "Jardinería" ? "bg-[#eff2e7] text-[#75874e]" : "bg-[#f7eee1] text-[#ac8950]")}>{visit.dept === "Albercas" ? <Droplets size={15}/> : visit.dept === "Jardinería" ? <Leaf size={15}/> : <Wrench size={15}/>}</span><span className="min-w-0"><span className="block truncate text-[11px] font-semibold text-[#414a37]">{visit.property} <span className="font-normal text-[#aaa99d]">· {visit.category}</span></span><span className="mt-0.5 block truncate text-[10px] text-[#8b8c7e]">{visit.task}</span></span></span><span className="text-[10px] text-[#77796d]">{visit.tech}</span><span><Badge tone={visit.status === "En curso" ? "gold" : visit.status === "Pendiente" ? "rose" : "stone"}>{visit.status}</Badge></span>
          </button>)}</div>
          <button onClick={() => setStage(2)} className="mt-3 flex items-center gap-1 text-[10px] font-semibold text-[#687b4c] hover:text-[#40522d]">Ver flujo de técnico <ArrowRight size={13}/></button>
        </section>
        <aside className="space-y-4">
          <section className="rounded-2xl border border-[#e8e2d7] bg-white p-4 shadow-[0_5px_16px_rgba(66,61,44,.035)]">
            <SectionTitle icon={CircleDollarSign} title="Cobranza rápida" extra={<button onClick={() => setBillingFilter(billingFilter === "Todos" ? "Pendiente" : billingFilter === "Pendiente" ? "Vencido" : "Todos")} className="text-[9px] font-semibold text-[#718052]">{billingFilter} <ChevronDown size={11} className="inline"/></button>}/>
            <div className="mb-3 flex items-end justify-between rounded-xl bg-[#f6f5ef] px-3.5 py-3"><div><p className="text-[9px] text-[#858677]">Por cobrar</p><strong className="font-serif text-[23px] font-medium text-[#38432f]">$18,500</strong></div><span className="grid h-8 w-8 place-items-center rounded-full bg-white text-[#738652]"><ArrowDownRight size={16}/></span></div>
            {[["Residencia 03", "$8,500", "Pendiente", "gold"], ["Residencia 07", "$6,000", "Vencido", "rose"], ["Residencia 11", "$4,000", "Pendiente", "gold"]].filter(row => billingFilter === "Todos" || row[2] === billingFilter).map(row => <div key={row[0]} className="flex items-center justify-between border-b border-[#f1eee8] py-2.5 last:border-0"><div><div className="text-[10px] font-medium">{row[0]}</div><div className="mt-0.5 text-[9px] text-[#a09f91]">{row[1]} · servicio mensual</div></div><Badge tone={row[3] as "gold" | "rose"}>{row[2]}</Badge></div>)}
          </section>
          <section className="rounded-2xl border border-[#e8e2d7] bg-white p-4 shadow-[0_5px_16px_rgba(66,61,44,.035)]">
            <SectionTitle icon={Activity} title="Calendario recurrente" extra={<button className="text-[#969588]" aria-label="Más opciones"><MoreHorizontal size={17}/></button>}/>
            <div className="space-y-2.5">
              {[["Jue 10", "Residencia 01", "Alberca · Semanal", "S"], ["Vie 11", "Residencia 06", "Jardinería · Quincenal", "Q"], ["Lun 14", "Residencia 04", "Alberca · Semanal", "S"]].map(([date, name, service, cadence]) => <div key={name} className="flex items-center gap-3"><div className="w-11 rounded-lg bg-[#f4f2eb] py-1.5 text-center"><div className="text-[8px] uppercase text-[#969586]">{date.split(" ")[0]}</div><div className="text-[13px] font-semibold text-[#455437]">{date.split(" ")[1]}</div></div><div className="min-w-0 flex-1"><div className="text-[10px] font-semibold">{name}</div><div className="mt-0.5 text-[9px] text-[#929285]">{service}</div></div><span className="grid h-5 w-5 place-items-center rounded-full bg-[#edf1e6] text-[8px] font-semibold text-[#63754a]">{cadence}</span></div>)}
            </div><div className="mt-3 border-t border-[#f0eee8] pt-2 text-[9px] text-[#9a9a8c]"><span className="font-semibold text-[#6f7e55]">S</span> Semanal <span className="ml-3 font-semibold text-[#b28f48]">Q</span> Quincenal</div>
          </section>
        </aside>
      </div>
      {showDetail && <div className="fixed inset-0 z-30 flex justify-end bg-[#252b21]/25" onClick={() => setShowDetail(false)}><div className="h-full w-full max-w-[390px] overflow-y-auto bg-[#fbfaf6] p-6 shadow-2xl" onClick={e => e.stopPropagation()}><button onClick={() => setShowDetail(false)} className="mb-6 grid h-8 w-8 place-items-center rounded-full bg-[#eeece4]"><X size={16}/></button><p className="text-[10px] uppercase tracking-[.16em] text-[#929282]">Detalle de visita</p><h2 className="mt-2 font-serif text-3xl">{activeVisit.property}</h2><div className="mt-1 text-[12px] text-[#868778]">{activeVisit.category} · {activeVisit.time}</div><div className="my-6 rounded-2xl bg-white p-4"><div className="text-[10px] text-[#929282]">Servicio programado</div><div className="mt-1 font-semibold">{activeVisit.task}</div><div className="mt-4 flex justify-between border-t border-[#f0eee8] pt-3 text-[11px]"><span>Técnico asignado</span><span className="font-semibold">{activeVisit.tech}</span></div><div className="mt-3 flex justify-between text-[11px]"><span>Estado</span><Badge tone="gold">{activeVisit.status}</Badge></div></div><button onClick={() => { setStage(2); setShowDetail(false); }} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#4a5e30] py-3 text-[11px] font-semibold text-white">Ver flujo de técnico <ArrowRight size={14}/></button></div></div>}
    </main>}

    {stage === 2 && <main className="relative z-[1] mx-auto max-w-[1160px] px-7 pb-8 pt-6">
      <div className="mb-5 flex items-end justify-between"><div><p className="mb-1 text-[10px] font-semibold uppercase tracking-[.18em] text-[#8a8b78]">Etapa 2 <span className="mx-1 text-[#c9a962]">/</span> Operación en campo</p><h1 className="font-serif text-[31px] leading-tight">App Técnico en Campo<span className="text-[#c9a962]">.</span></h1><p className="mt-1 text-[11px] text-[#858575]">Una visita completa, del primer cepillado al reporte final.</p></div><button onClick={() => setStage(1)} className="flex items-center gap-2 rounded-xl border border-[#dfdacd] bg-white px-3.5 py-2.5 text-[10px] font-semibold text-[#687456]"><ArrowRight className="rotate-180" size={13}/> Volver al panel</button></div>
      <div className="grid grid-cols-[400px_1fr] items-start gap-7">
        <div className="flex justify-center">
          <div className="w-[310px] rounded-[36px] border-[7px] border-[#2f342b] bg-[#171b17] p-1.5 shadow-[0_18px_50px_rgba(47,52,43,.24)]">
            <div className="relative min-h-[674px] overflow-hidden rounded-[27px] bg-[#f9f8f2]">
              <div className="flex h-8 items-center justify-center bg-[#f9f8f2]"><div className="h-1.5 w-14 rounded-full bg-[#30352d]"/></div>
              <div className="bg-[#4a5e30] px-5 pb-5 pt-2 text-white"><div className="flex items-center justify-between"><div><div className="text-[9px] text-white/65">Buenos días,</div><div className="text-[16px] font-semibold">Carlos M.</div></div><div className="grid h-9 w-9 place-items-center rounded-full bg-white/15"><Droplets size={17}/></div></div><div className="mt-4 flex items-center gap-1.5 text-[9px] text-white/70"><Clock3 size={11}/> Miércoles 9 de diciembre · 9:00 AM</div></div>
              <div className="px-4 pb-5 pt-4">
                <div className="mb-3 rounded-2xl border border-[#e9e5da] bg-white p-3.5"><div className="flex items-center justify-between"><Badge tone="olive">VISITA ACTIVA</Badge><button className="text-[#aaa99a]" aria-label="Más"><MoreHorizontal size={16}/></button></div><div className="mt-3 text-[14px] font-semibold text-[#3c4931]">Residencia 01 · Alberca</div><div className="mt-1 text-[9px] text-[#919184]">Familia Garza · Limpieza semanal</div><div className="mt-3 flex items-center gap-1.5 text-[9px] text-[#77815f]"><MapPinIcon/> Torreón, Coahuila</div></div>
                <div className="mb-2 flex items-center justify-between"><h3 className="text-[11px] font-semibold">Lista de trabajo</h3><span className="text-[9px] text-[#979789]">{checked.filter(Boolean).length}/4 tareas</span></div>
                <div className="space-y-1.5">{tasks.map((task, i) => <button key={task} onClick={() => toggleTask(i)} className="flex w-full items-start gap-2.5 rounded-xl border border-[#eeece4] bg-white px-2.5 py-2.5 text-left"><span className={cx("mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded border", checked[i] ? "border-[#607746] bg-[#607746] text-white" : "border-[#d5d4c8] text-transparent")}><Check size={11}/></span><span className={cx("text-[9px] leading-relaxed", checked[i] ? "text-[#939487] line-through" : "text-[#565d4a]")}>{task}{i === 3 && <span className="mt-2 flex gap-1.5" onClick={e => e.stopPropagation()}><input aria-label="pH del agua" className="w-[74px] rounded-md border border-[#e8e5dc] bg-[#faf9f5] px-2 py-1 text-[9px] text-[#5b6749]" defaultValue="pH 7.4"/><input aria-label="Cloro ppm" className="w-[88px] rounded-md border border-[#e8e5dc] bg-[#faf9f5] px-2 py-1 text-[9px] text-[#5b6749]" defaultValue="Cloro 2.0 ppm"/></span>}</span></button>)}</div>
                <div className="mb-2 mt-4 flex items-center justify-between"><h3 className="text-[11px] font-semibold">Evidencias fotográficas</h3><span className="text-[9px] text-[#969688]">2 fotos requeridas</span></div>
                <div className="grid grid-cols-2 gap-2">{(["Antes", "Después"] as const).map(label => <button key={label} onClick={() => setPhotos(p => ({ ...p, [label]: !p[label] }))} className={cx("relative flex h-[70px] flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border text-[9px] font-medium transition", photos[label] ? "border-[#afbb98] bg-[#e9eee0] text-[#4f6338]" : "border-dashed border-[#d9d7cb] bg-[#f5f4ee] text-[#8e8f81]")}>{photos[label] ? <><span className="absolute inset-0 bg-[linear-gradient(145deg,#d6e0cc,#8fa28b)] opacity-60"/><span className="relative grid h-6 w-6 place-items-center rounded-full bg-white text-[#4e693b]"><Check size={14}/></span><span className="relative">{label} · cargada</span></> : <><ImagePlus size={17}/>{label} · agregar foto</>}</button>)}</div>
                <button onClick={() => { setCompleted(true); setChecked([true, true, true, true]); setPhotos({ Antes: true, Después: true }); }} className={cx("mt-4 flex w-full items-center justify-center gap-2 rounded-xl py-3 text-[10px] font-semibold transition", completed ? "bg-[#eaf0e2] text-[#4f6839]" : "bg-[#4a5e30] text-white hover:bg-[#3d5028]")}>{completed ? <><CheckCircle2 size={15}/> Visita completada</> : <>Cerrar visita y generar reporte <ArrowRight size={13}/></>}</button>
                {completed && <div className="mt-2 text-center text-[9px] text-[#74825d]">Reporte enviado a administración</div>}
              </div>
              <div className="absolute bottom-1 left-1/2 h-1 w-20 -translate-x-1/2 rounded-full bg-[#33372f]"/>
            </div>
          </div>
        </div>
        <section className="pt-1">
          <div className="mb-4 flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-[#e5eadc] text-[#607444]"><Activity size={18}/></span><div><h2 className="text-[15px] font-semibold">Vista en tiempo real para Administración</h2><p className="mt-0.5 text-[10px] text-[#8e8e80]">Lo que registra Carlos aparece aquí al instante.</p></div><span className="ml-auto flex items-center gap-1.5 rounded-full bg-[#ebf0e4] px-2.5 py-1.5 text-[9px] font-semibold text-[#61764a]"><span className="h-1.5 w-1.5 rounded-full bg-[#7a9b56]"/>{completed ? "Reporte recibido" : "En vivo"}</span></div>
          <div className="rounded-2xl border border-[#e5e0d6] bg-white p-5 shadow-[0_8px_24px_rgba(66,61,44,.045)]">
            <div className="flex items-start justify-between border-b border-[#f0eee8] pb-4"><div><p className="text-[9px] uppercase tracking-[.15em] text-[#9a9a8d]">Reporte de visita · {completed ? "Completado" : "En curso"}</p><h3 className="mt-1 font-serif text-[23px] text-[#3a472f]">Residencia 01 · Alberca</h3><p className="mt-1 text-[10px] text-[#88897c]">Carlos M. · Hoy, 9:00 AM</p></div><Badge tone={completed ? "olive" : "gold"}>{completed ? "Completado" : "En curso"}</Badge></div>
            <div className="grid grid-cols-3 gap-3 py-4"><div className="rounded-xl bg-[#f6f5ef] p-3"><p className="text-[9px] text-[#909183]">Tareas realizadas</p><div className="mt-1 flex items-end gap-1"><strong className="font-serif text-[21px]">{checked.filter(Boolean).length}</strong><span className="pb-1 text-[9px] text-[#9b9b8d]">de 4</span></div><div className="mt-2 h-1 rounded-full bg-[#e5e4da]"><div className="h-full rounded-full bg-[#718651] transition-all" style={{ width: `${checked.filter(Boolean).length * 25}%` }}/></div></div><div className="rounded-xl bg-[#f6f5ef] p-3"><p className="text-[9px] text-[#909183]">Nivel de pH</p><strong className="mt-1 block font-serif text-[21px]">7.4</strong><div className="mt-1 text-[9px] text-[#728153]">Dentro de rango</div></div><div className="rounded-xl bg-[#f6f5ef] p-3"><p className="text-[9px] text-[#909183]">Cloro libre</p><strong className="mt-1 block font-serif text-[21px]">2.0 <small className="font-sans text-[10px]">ppm</small></strong><div className="mt-1 text-[9px] text-[#728153]">Nivel óptimo</div></div></div>
            <div className="flex items-center justify-between border-t border-[#f0eee8] pt-3"><span className="text-[10px] font-semibold">Evidencias fotográficas</span><span className="text-[9px] text-[#99998b]">{Object.values(photos).filter(Boolean).length} de 2 cargadas</span></div><div className="mt-2 grid grid-cols-2 gap-2">{(["Antes", "Después"] as const).map(label => <div key={label} className={cx("flex h-[86px] items-center justify-center gap-2 rounded-xl border text-[10px]", photos[label] ? "border-[#e4e8dc] bg-[linear-gradient(135deg,#dce5d4,#a7b69c)] text-[#425535]" : "border-dashed border-[#e4e1d9] bg-[#faf9f6] text-[#a1a093]")}><span className="grid h-7 w-7 place-items-center rounded-lg bg-white/70">{photos[label] ? <Check size={15}/> : <ImagePlus size={15}/>}</span>{label}{photos[label] && <span className="text-[8px]">· evidencia</span>}</div>)}</div>
            {completed && <div className="mt-4 flex items-center gap-2 rounded-xl border border-[#e5eadc] bg-[#f2f5ed] p-3 text-[10px] text-[#60744a]"><CheckCircle2 size={15}/> Reporte de visita generado y disponible para Familia Garza.</div>}
          </div>
          <div className="mt-4 rounded-2xl border border-[#e7e1d6] bg-[#ebe8de] p-4"><div className="flex items-center gap-2 text-[10px] font-semibold text-[#52633e]"><FileText size={14}/> Flujo de servicio</div><div className="mt-3 flex items-center justify-between text-[9px] text-[#7f8173]">{["Asignada", "En sitio", "Checklist", "Reporte"].map((s, i) => <div key={s} className="flex items-center gap-2"><span className={cx("grid h-5 w-5 place-items-center rounded-full text-[8px]", i < (completed ? 4 : checked.some(Boolean) ? 3 : 2) ? "bg-[#657b49] text-white" : "bg-white text-[#929386]")}>{i < (completed ? 4 : checked.some(Boolean) ? 3 : 2) ? <Check size={10}/> : i + 1}</span>{s}{i < 3 && <span className="mx-1 h-px w-5 bg-[#c8c8b9]"/>}</div>)}</div></div>
        </section>
      </div>
    </main>}

    {stage === 3 && <main className="relative z-[1] mx-auto max-w-[1060px] px-8 pb-12 pt-8">
      <div className="mb-7 flex items-end justify-between"><div><p className="mb-1 text-[10px] font-semibold uppercase tracking-[.18em] text-[#898a78]">Etapa 3 <span className="mx-1 text-[#c9a962]">/</span> Espacio del cliente</p><h1 className="font-serif text-[34px] leading-tight">Su espacio exterior, <span className="italic text-[#78865d]">siempre en orden.</span></h1></div><div className="flex items-center gap-2 rounded-full border border-[#e3dfd5] bg-white px-3 py-2"><div className="grid h-7 w-7 place-items-center rounded-full bg-[#e2e7d9] text-[9px] font-semibold text-[#50633b]">FG</div><span className="text-[10px] font-medium">Familia Garza</span><ChevronDown size={13} className="text-[#8a8c7d]"/></div></div>
      <div className="mb-5 grid grid-cols-[1fr_300px] gap-5">
        <section className="overflow-hidden rounded-2xl border border-[#e4e0d6] bg-white shadow-[0_7px_24px_rgba(66,61,44,.045)]">
          <div className="relative flex min-h-[160px] items-center justify-between overflow-hidden bg-[#4a5e30] px-7 py-6 text-white"><div className="absolute right-[-25px] top-[-85px] h-64 w-64 rounded-full border border-white/10"/><div className="absolute right-16 top-[-30px] h-48 w-48 rounded-full border border-white/10"/><div className="relative"><div className="mb-2 flex items-center gap-2 text-[9px] uppercase tracking-[.17em] text-white/70"><Droplets size={13}/> Última visita · Hoy, 9:00 AM</div><h2 className="font-serif text-[27px]">Alberca atendida</h2><p className="mt-1 text-[10px] text-white/70">Residencia 01 · Miércoles 9 de diciembre</p><div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 text-[9px]"><span className="h-1.5 w-1.5 rounded-full bg-[#d6c37c]"/> Calidad del agua: <strong>Óptima</strong> · pH 7.4 · Cloro 2.0</div></div><div className="relative hidden h-28 w-40 items-center justify-center rounded-xl border border-white/20 bg-[linear-gradient(135deg,#849a82,#b8c5ae_45%,#6c8b88)] sm:flex"><div className="absolute inset-x-4 top-5 h-[1px] bg-white/30"/><div className="absolute bottom-0 left-0 right-0 h-7 bg-[#d4d5b9]/80"/><div className="relative rounded-full border border-white/50 bg-white/30 px-2 py-1 text-[8px] text-white">Alberca · hoy</div></div></div>
          <div className="flex items-center justify-between px-6 py-4"><div className="flex items-center gap-3"><div className="grid h-9 w-9 place-items-center rounded-full bg-[#e6e9df] text-[10px] font-semibold text-[#596d42]">CM</div><div><div className="text-[10px] font-semibold">Atendida por Carlos M.</div><div className="mt-0.5 text-[9px] text-[#929285]">Visita completada · 9:42 AM</div></div></div><div className="flex gap-2"><div className="grid h-12 w-16 place-items-center rounded-lg bg-[linear-gradient(135deg,#d1dcca,#8da089)] text-[8px] font-medium text-[#43543a]">Antes</div><div className="grid h-12 w-16 place-items-center rounded-lg bg-[linear-gradient(135deg,#c5d2ba,#89a79e)] text-[8px] font-medium text-[#43543a]">Después</div></div></div>
        </section>
        <section className="rounded-2xl border border-[#e4e0d6] bg-white p-5 shadow-[0_7px_24px_rgba(66,61,44,.045)]"><div className="flex items-center gap-2"><span className="grid h-8 w-8 place-items-center rounded-xl bg-[#f7f0dc] text-[#9c8246]"><CircleDollarSign size={16}/></span><h2 className="text-[12px] font-semibold">Estado de cuenta</h2></div><div className="mt-4 text-[9px] text-[#939486]">Saldo de diciembre</div><strong className="mt-1 block font-serif text-[29px] text-[#35412d]">$4,500</strong><div className="mt-2 flex items-center justify-between"><span className="text-[9px] text-[#939486]">Servicio mensual · vence 15 dic.</span><Badge tone={paid ? "olive" : "gold"}>{paid ? "Pagado" : "Pendiente"}</Badge></div><button onClick={() => paid ? setPaid(false) : setPaying(true)} className="mt-4 w-full rounded-xl bg-[#4a5e30] py-2.5 text-[10px] font-semibold text-white hover:bg-[#3d5028]">{paid ? "Ver comprobante" : "Pagar en línea"}</button>{paying && <div className="mt-3 rounded-xl border border-[#e6e2d8] bg-[#f8f7f2] p-3"><p className="text-[9px] text-[#797b6d]">Pago simulado con tarjeta terminación ···· 2048</p><div className="mt-2 flex gap-2"><button onClick={() => { setPaid(true); setPaying(false); }} className="flex-1 rounded-lg bg-[#657948] py-2 text-[9px] font-semibold text-white">Confirmar pago</button><button onClick={() => setPaying(false)} className="rounded-lg px-2 text-[9px] text-[#858678]">Cancelar</button></div></div>}</section>
      </div>
      <div className="grid grid-cols-[1fr_300px] gap-5">
        <section className="rounded-2xl border border-[#e4e0d6] bg-white p-5 shadow-[0_5px_18px_rgba(66,61,44,.035)]"><SectionTitle icon={CalendarDays} title="Historial reciente de la propiedad" extra={<button className="text-[9px] font-semibold text-[#718052]">Ver todo <ArrowRight className="ml-1 inline" size={12}/></button>}/><div className="divide-y divide-[#f0eee8]">{[["Hoy · 9:00 AM", "Alberca", "Limpieza semanal y control de agua", "Carlos M."], ["Lun 7 dic · 10:30 AM", "Jardinería", "Poda ornamental y limpieza de jardín", "Miguel R."], ["Mié 2 dic · 9:00 AM", "Alberca", "Limpieza semanal", "Carlos M."]].map(([date, kind, desc, tech], i) => <div key={date} className="flex items-center gap-3 py-3.5"><span className={cx("grid h-9 w-9 place-items-center rounded-xl", kind === "Alberca" ? "bg-[#edf2f0] text-[#587b73]" : "bg-[#eff2e7] text-[#75874e]")}>{kind === "Alberca" ? <Droplets size={16}/> : <Leaf size={16}/>}</span><div className="min-w-0 flex-1"><div className="flex items-center gap-2 text-[10px] font-semibold">{kind}<Badge tone="olive">{i === 0 ? "Completado" : "Realizado"}</Badge></div><div className="mt-1 truncate text-[9px] text-[#8e8f80]">{desc}</div></div><div className="text-right"><div className="text-[9px] text-[#777a6d]">{date}</div><div className="mt-1 text-[9px] text-[#9b9b8d]">{tech}</div></div></div>)}</div></section>
        <section className="rounded-2xl border border-[#e4e0d6] bg-[#ebe9df] p-5"><p className="text-[9px] font-semibold uppercase tracking-[.15em] text-[#899078]">¿Necesita algo más?</p><h2 className="mt-2 font-serif text-[21px] leading-tight text-[#414d34]">Estamos para cuidar cada detalle.</h2><button onClick={() => { setRequestOpen(v => !v); setRequestSent(false); }} className="mt-4 flex w-full items-center justify-between rounded-xl bg-white px-3.5 py-3 text-left text-[10px] font-semibold text-[#50613c] shadow-sm hover:bg-[#f9f8f3]"><span>Solicitar reparación o servicio extra</span><Plus size={15}/></button>{requestOpen && <div className="mt-3 rounded-xl border border-[#e2ded3] bg-white p-3.5">{requestSent ? <div className="flex items-center gap-2 py-2 text-[10px] font-medium text-[#5e7446]"><CheckCircle2 size={16}/> Solicitud enviada. Le contactaremos pronto.</div> : <><label className="mb-2 block text-[9px] font-medium text-[#7d7e70]">Tipo de servicio<select className="mt-1.5 w-full rounded-lg border border-[#e9e6de] bg-[#faf9f5] px-2.5 py-2 text-[10px] text-[#525a45]"><option>Reparación de equipo</option><option>Servicio adicional de alberca</option><option>Jardinería</option><option>Otro</option></select></label><label className="block text-[9px] font-medium text-[#7d7e70]">Cuéntenos brevemente<textarea className="mt-1.5 h-16 w-full resize-none rounded-lg border border-[#e9e6de] bg-[#faf9f5] px-2.5 py-2 text-[10px] text-[#525a45]" placeholder="¿En qué podemos ayudarle?"/></label><button onClick={() => setRequestSent(true)} className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#4a5e30] py-2 text-[9px] font-semibold text-white"><Send size={12}/> Enviar solicitud</button></>}</div>}<div className="mt-4 flex items-center gap-2 text-[9px] text-[#828476]"><span className="grid h-6 w-6 place-items-center rounded-full bg-white text-[#728450]"><ShieldCheck size={13}/></span> Atención personalizada de Pergonia</div></section>
      </div>
      <footer className="mt-7 flex items-center justify-between border-t border-[#e5e0d5] pt-4 text-[9px] text-[#969688]"><span>PERGONIA · Arquitectura Exterior</span><span>Su espacio, en buenas manos.</span><span>Torreón, Coahuila</span></footer>
    </main>}
  </div>;
}

function MapPinIcon() {
  return <span className="inline-block h-2 w-2 rounded-full border border-current" />;
}
