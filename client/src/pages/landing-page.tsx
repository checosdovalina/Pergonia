import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { GalleryItem } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Menu, X, MapPin, Phone, Mail, MessageCircle, ChevronLeft, ChevronRight } from "lucide-react";
import pergoniaLogo from "@assets/pergonia_logo_transparent.png";

const SUCURSALES = [
  {
    id: "torreon",
    ciudad: "Torreón",
    estado: "Coahuila",
    etiqueta: "Sede Principal",
    direccion: "Torreón, Coahuila, México",
    telefono: "871 329 1644",
    phoneLink: "tel:+5218713291644",
    email: "torreon@pergonia.mx",
    whatsapp: "https://wa.me/5218713291644",
    atencion: "Lun – Vie: 9:00 – 18:00  |  Sáb: 10:00 – 14:00",
  },
  {
    id: "saltillo",
    ciudad: "Saltillo",
    estado: "Coahuila",
    etiqueta: "Sucursal",
    direccion: "Saltillo, Coahuila, México",
    telefono: "844 000 0000",
    phoneLink: "tel:+528440000000",
    email: "saltillo@pergonia.mx",
    whatsapp: "https://wa.me/528440000000",
    atencion: "Lun – Vie: 9:00 – 18:00",
  },
  {
    id: "parras",
    ciudad: "Parras de la Fuente",
    estado: "Coahuila",
    etiqueta: "Sucursal",
    direccion: "Parras de la Fuente, Coahuila, México",
    telefono: "842 000 0000",
    phoneLink: "tel:+528420000000",
    email: "parras@pergonia.mx",
    whatsapp: "https://wa.me/528420000000",
    atencion: "Lun – Vie: 9:00 – 18:00",
  },
  {
    id: "durango",
    ciudad: "Durango",
    estado: "Durango",
    etiqueta: "Sucursal",
    direccion: "Durango, Durango, México",
    telefono: "618 000 0000",
    phoneLink: "tel:+526180000000",
    email: "durango@pergonia.mx",
    whatsapp: "https://wa.me/526180000000",
    atencion: "Lun – Vie: 9:00 – 18:00",
  },
];

const services = [
  {
    num: "01",
    title: "Diseño de Albercas",
    desc: "Creamos oasis personalizados que se integran perfectamente con la arquitectura de tu hogar. Desde albercas clásicas hasta infinity pools con los mejores acabados.",
  },
  {
    num: "02",
    title: "Áreas Sociales",
    desc: "Transformamos tu patio en el lugar perfecto para convivir. Terrazas, palapas, áreas de asador y fire pits diseñados con los más altos estándares de calidad y lujo.",
  },
  {
    num: "03",
    title: "Paisajismo Integral",
    desc: "El toque final que da vida a tu proyecto. Selección experta de flora, diseño de iluminación exterior y elementos naturales que complementan la estructura principal.",
  },
];

const defaultGallery = [
  { id: 1, title: "Alberca Infinity", category: "albercas", imageUrl: "https://images.unsplash.com/photo-1575429198097-0414ec08e8cd?w=900", description: "Proyecto residencial Torreón", isVisible: true },
  { id: 2, title: "Área Social con Palapa", category: "areas_sociales", imageUrl: "https://images.unsplash.com/photo-1560347876-aeef00ee58a1?w=600", description: "Desarrollo privado", isVisible: true },
  { id: 3, title: "Alberca Comercial", category: "albercas", imageUrl: "https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=600", description: "Hotel Comarca Lagunera", isVisible: true },
  { id: 4, title: "Jardín Exterior", category: "jardines", imageUrl: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200", description: "Casa residencial Torreón", isVisible: true },
];

export default function LandingPage() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeSede, setActiveSede] = useState(SUCURSALES[0].id);
  const [formData, setFormData] = useState({ name: "", email: "", phone: "", service: "", sede: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const sedeActiva = SUCURSALES.find((s) => s.id === activeSede) ?? SUCURSALES[0];
  const { toast } = useToast();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const { data: galleryItems = [] } = useQuery<GalleryItem[]>({
    queryKey: ["/api/gallery"],
  });

  const contactMutation = useMutation({
    mutationFn: (data: typeof formData) =>
      apiRequest("POST", "/api/contact", data).then((r) => r.json()),
    onSuccess: () => {
      setSubmitted(true);
      setFormData({ name: "", email: "", phone: "", service: "", message: "" });
      toast({ title: "¡Mensaje enviado!", description: "Nos pondremos en contacto contigo muy pronto." });
    },
    onError: () => {
      toast({ title: "Error", description: "No se pudo enviar el mensaje. Intenta de nuevo.", variant: "destructive" });
    },
  });

  const displayGallery = galleryItems.length > 0 ? galleryItems : defaultGallery;
  const visibleGallery = displayGallery.filter((i) => i.isVisible !== false).slice(0, 4);

  // Lightbox state
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const closeLightbox = useCallback(() => setLightboxIdx(null), []);
  const prevImg = useCallback(() => setLightboxIdx(i => i != null ? (i - 1 + visibleGallery.length) % visibleGallery.length : null), [visibleGallery.length]);
  const nextImg = useCallback(() => setLightboxIdx(i => i != null ? (i + 1) % visibleGallery.length : null), [visibleGallery.length]);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (lightboxIdx === null) return;
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowLeft") prevImg();
      if (e.key === "ArrowRight") nextImg();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [lightboxIdx, closeLightbox, prevImg, nextImg]);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    setMenuOpen(false);
  };

  useEffect(() => {
    document.title = "Pergonia | Diseño y Construcción de Albercas y Áreas Sociales — Torreón, Coahuila";
    const existing = document.querySelector('meta[name="description"]');
    const content = "Pergonia — Especialistas en diseño y construcción de albercas residenciales, albercas comerciales y áreas sociales en Torreón, Coahuila y La Comarca Lagunera. Más de 15 años de experiencia.";
    if (existing) {
      existing.setAttribute("content", content);
    } else {
      const m = document.createElement("meta");
      m.name = "description";
      m.content = content;
      document.head.appendChild(m);
    }
  }, []);

  return (
    <div
      className="min-h-screen bg-[#f5f0e8] text-gray-900"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* SEO structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "LocalBusiness",
            name: "Pergonia — Arquitectura Exterior",
            description: "Especialistas en diseño y construcción de albercas, áreas sociales y arquitectura exterior en Torreón, Coahuila.",
            telephone: "+52 871 218 7073",
            email: "torreon@pergonia.mx",
            address: { "@type": "PostalAddress", addressLocality: "Torreón", addressRegion: "Coahuila", addressCountry: "MX" },
            url: "https://pergonia.mx",
            serviceArea: { "@type": "Place", name: "La Comarca Lagunera, México" },
          }),
        }}
      />

      {/* ── NAVBAR ── */}
      <nav
        className="fixed top-0 left-0 right-0 z-50 transition-all duration-300"
        style={{
          background: scrolled ? "rgba(42, 54, 28, 0.97)" : "transparent",
          boxShadow: scrolled ? "0 2px 20px rgba(0,0,0,0.3)" : "none",
          color: "#f5f0e8",
        }}
      >
        {/* Mobile navbar: logo centered (hidden when scrolled), hamburger right */}
        <div className="flex md:hidden items-center justify-center relative px-4 py-3">
          {!scrolled && (
            <button onClick={() => scrollTo("hero")} className="focus:outline-none">
              <img
                src={pergoniaLogo}
                alt="Pergonia Arquitectura Exterior"
                className="w-auto"
                style={{ filter: "brightness(0) invert(1)", height: "78px" }}
              />
            </button>
          )}
          <button
            className={`${scrolled ? "static" : "absolute right-4 top-4"} ml-auto`}
            style={{ color: "#f5f0e8" }}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menú"
          >
            {menuOpen ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
          </button>
        </div>

        {/* Desktop navbar */}
        <div className="hidden md:flex items-center px-12 py-4 relative">
          {/* Logo — absoluto para que no afecte el layout del menú */}
          <button
            onClick={() => scrollTo("hero")}
            className="focus:outline-none absolute left-12 top-1/2 -translate-y-1/2 z-10"
          >
            <img
              src={pergoniaLogo}
              alt="Pergonia Arquitectura Exterior"
              className="w-auto transition-all duration-300"
              style={{ filter: "brightness(0) invert(1)", height: "60px", display: "none" }}
            />
          </button>

          {/* Links — centrados en el ancho total */}
          <div className="flex-1 flex justify-center gap-8 text-base uppercase tracking-widest font-bold text-[#f5f0e8]">
            {["servicios", "galeria", "recorrido", "nosotros", "sucursales", "contacto"].map((id) => (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className="hover:text-[#c9a962] transition-colors duration-300"
              >
                {id === "galeria" ? "Galería" : id === "recorrido" ? "Recorrido 360°" : id.charAt(0).toUpperCase() + id.slice(1)}
              </button>
            ))}
          </div>

          {/* Botón Cotización */}
          <button
            onClick={() => scrollTo("contacto")}
            className="border border-[#c9a962] text-[#c9a962] px-5 py-2 text-base uppercase tracking-widest font-bold hover:bg-[#c9a962] hover:text-[#4a5e30] transition-colors duration-300 ml-auto"
          >
            Cotización
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-[#4a5e30] flex flex-col items-center justify-center gap-10">
          {["servicios", "galeria", "recorrido", "nosotros", "sucursales", "contacto"].map((id) => (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="text-[#f5f0e8] text-3xl font-serif tracking-wide hover:text-[#c9a962] transition-colors"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {id === "galeria" ? "Galería" : id === "recorrido" ? "Recorrido 360°" : id.charAt(0).toUpperCase() + id.slice(1)}
            </button>
          ))}
        </div>
      )}

      {/* ── HERO ── */}
      <section id="hero" className="relative h-screen w-full flex items-center justify-center overflow-hidden pt-28 md:pt-0">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1540541338287-41700207dee6?w=1600"
            alt="Alberca de lujo"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-black/50"></div>
        </div>
        <div className="relative z-10 text-center text-[#f5f0e8] px-4 w-full">
          <img
            src={pergoniaLogo}
            alt="Pergonia Arquitectura Exterior"
            className="mx-auto w-[95vw] md:w-auto md:h-[500px] object-contain -mt-16 md:mt-0"
            style={{ filter: "brightness(0) invert(1)" }}
          />
        </div>
      </section>

      {/* ── STATS ── */}
      <section className="py-24 md:py-32 px-4 md:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-16 text-center">
          {[
            { num: "150+", label: "Proyectos Entregados" },
            { num: "15", label: "Años de Experiencia" },
            { num: "100%", label: "Satisfacción del Cliente" },
          ].map((stat) => (
            <div key={stat.label} className="space-y-4">
              <h3
                className="text-6xl md:text-8xl lg:text-9xl text-[#c9a962] font-semibold tracking-tighter"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {stat.num}
              </h3>
              <p className="text-sm uppercase tracking-widest text-[#4a5e30] font-semibold">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── SERVICES ── */}
      <section id="servicios" className="py-24 md:py-32 bg-white px-4 md:px-8">
        <div className="max-w-7xl mx-auto">
          <h2
            className="text-5xl md:text-7xl text-[#4a5e30] mb-24 text-center"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Nuestros Servicios
          </h2>
          <div className="space-y-32">
            {services.map((service) => (
              <div key={service.num} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                <div className="lg:col-span-3 text-center lg:text-right">
                  <span
                    className="text-8xl md:text-[10rem] leading-none text-[#c9a962] font-bold"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {service.num}
                  </span>
                </div>
                <div className="lg:col-span-1 hidden lg:flex justify-center">
                  <div className="w-px h-32 bg-[#c9a962]/30"></div>
                </div>
                <div className="lg:col-span-8 bg-[#4a5e30] text-[#f5f0e8] p-12 md:p-16 rounded-sm shadow-xl">
                  <h3
                    className="text-4xl mb-6"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    {service.title}
                  </h3>
                  <p className="text-lg font-light leading-relaxed opacity-90 max-w-2xl">{service.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── GALLERY ── */}
      <section id="galeria" className="py-24 md:py-32 px-4 md:px-8 bg-[#f5f0e8]">
        <div className="max-w-7xl mx-auto">
          <h2
            className="text-5xl md:text-7xl text-[#4a5e30] mb-16 text-center"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Portafolio
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Main large image */}
            <div
              className="md:col-span-8 h-[60vh] md:h-[80vh] overflow-hidden group cursor-zoom-in relative"
              onClick={() => setLightboxIdx(0)}
            >
              {visibleGallery[0] && (
                <>
                  <img
                    src={visibleGallery[0].imageUrl}
                    alt={visibleGallery[0].title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                    <span className="text-white opacity-0 group-hover:opacity-100 transition-opacity text-sm font-medium tracking-widest uppercase">Ver foto</span>
                  </div>
                </>
              )}
            </div>
            {/* Right stacked */}
            <div className="md:col-span-4 grid grid-rows-2 gap-4 h-[60vh] md:h-[80vh]">
              {visibleGallery[1] && (
                <div className="overflow-hidden group cursor-zoom-in relative" onClick={() => setLightboxIdx(1)}>
                  <img
                    src={visibleGallery[1].imageUrl}
                    alt={visibleGallery[1].title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                </div>
              )}
              {visibleGallery[2] && (
                <div className="overflow-hidden group cursor-zoom-in relative" onClick={() => setLightboxIdx(2)}>
                  <img
                    src={visibleGallery[2].imageUrl}
                    alt={visibleGallery[2].title}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                </div>
              )}
            </div>
            {/* Bottom wide */}
            {visibleGallery[3] && (
              <div className="md:col-span-12 h-[40vh] md:h-[60vh] overflow-hidden group cursor-zoom-in relative" onClick={() => setLightboxIdx(3)}>
                <img
                  src={visibleGallery[3].imageUrl}
                  alt={visibleGallery[3].title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ── LIGHTBOX ── */}
      {lightboxIdx !== null && visibleGallery[lightboxIdx] && (
        <div
          className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center"
          onClick={closeLightbox}
        >
          {/* Close */}
          <button
            className="absolute top-4 right-4 text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors z-10"
            onClick={closeLightbox}
          >
            <X className="w-7 h-7" />
          </button>

          {/* Prev */}
          {visibleGallery.length > 1 && (
            <button
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white p-3 rounded-full hover:bg-white/10 transition-colors z-10"
              onClick={e => { e.stopPropagation(); prevImg(); }}
            >
              <ChevronLeft className="w-8 h-8" />
            </button>
          )}

          {/* Image */}
          <img
            src={visibleGallery[lightboxIdx].imageUrl}
            alt={visibleGallery[lightboxIdx].title}
            className="max-w-[90vw] max-h-[88vh] object-contain shadow-2xl"
            onClick={e => e.stopPropagation()}
          />

          {/* Next */}
          {visibleGallery.length > 1 && (
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/70 hover:text-white p-3 rounded-full hover:bg-white/10 transition-colors z-10"
              onClick={e => { e.stopPropagation(); nextImg(); }}
            >
              <ChevronRight className="w-8 h-8" />
            </button>
          )}

          {/* Caption + counter */}
          <div className="absolute bottom-6 left-0 right-0 text-center">
            {visibleGallery[lightboxIdx].title && (
              <p className="text-white text-sm font-medium mb-1">{visibleGallery[lightboxIdx].title}</p>
            )}
            <p className="text-white/40 text-xs">{lightboxIdx + 1} / {visibleGallery.length}</p>
          </div>
        </div>
      )}

      {/* ── RECORRIDO VIRTUAL 360° ── */}
      <section id="recorrido" className="py-24 md:py-32 bg-[#2a361c] text-[#f5f0e8]">
        <div className="max-w-6xl mx-auto px-4 md:px-8">
          <div className="text-center mb-12">
            <p className="text-[#c9a962] uppercase tracking-[0.3em] text-xs font-bold mb-4">Tecnología Inmersiva</p>
            <h2 className="text-4xl md:text-5xl font-serif mb-5" style={{ fontFamily: "'Playfair Display', serif" }}>
              Recorrido Virtual 360°
            </h2>
            <p className="text-[#f5f0e8]/70 max-w-xl mx-auto text-base leading-relaxed">
              Explora nuestros proyectos de manera interactiva. Recorre cada espacio como si estuvieras ahí antes de que comience la construcción.
            </p>
          </div>

          <div className="relative w-full overflow-hidden rounded-sm shadow-2xl" style={{ paddingBottom: "56.25%" }}>
            <iframe
              src="https://kuula.co/share/collection/7MtGv?logo=1&info=1&fs=1&vr=0&thumbs=1"
              title="Recorrido Virtual 360° — Pergonia Arquitectura Exterior"
              className="absolute inset-0 w-full h-full"
              style={{ border: "none" }}
              frameBorder="0"
              allowFullScreen
              allow="xr-spatial-tracking; gyroscope; accelerometer"
              scrolling="no"
            />
          </div>

          <p className="text-center text-[#f5f0e8]/40 text-xs mt-6 tracking-wide">
            Usa el cursor para explorar · Haz clic en las escenas para navegar entre espacios
          </p>

          {/* ── ANTES · DURANTE · RESULTADO ── */}
          <div className="mt-20">
            <div className="text-center mb-10">
              <p className="text-[#c9a962] uppercase tracking-[0.3em] text-xs font-bold mb-3">El proceso</p>
              <h3 className="text-3xl md:text-4xl font-serif" style={{ fontFamily: "'Playfair Display', serif" }}>
                Antes · Durante · Resultado
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-1">
              {/* ANTES */}
              <div className="relative overflow-hidden group">
                <span className="absolute top-4 left-4 z-10 bg-black/60 text-[#f5f0e8] text-xs uppercase tracking-widest font-bold px-3 py-1 rounded-sm">
                  Antes
                </span>
                <img
                  src="/proyecto-antilope/antes-1.jpg"
                  alt="Estado anterior del proyecto"
                  className="w-full h-72 md:h-80 object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="relative overflow-hidden group">
                <span className="absolute top-4 left-4 z-10 bg-black/60 text-[#f5f0e8] text-xs uppercase tracking-widest font-bold px-3 py-1 rounded-sm">
                  Antes
                </span>
                <img
                  src="/proyecto-antilope/antes-2.jpg"
                  alt="Estado anterior del proyecto"
                  className="w-full h-72 md:h-80 object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>

              {/* DURANTE */}
              <div className="relative overflow-hidden group">
                <span className="absolute top-4 left-4 z-10 bg-[#c9a962]/90 text-[#2a361c] text-xs uppercase tracking-widest font-bold px-3 py-1 rounded-sm">
                  En proceso
                </span>
                <img
                  src="/proyecto-antilope/proceso-1.jpg"
                  alt="Proyecto en proceso de construcción"
                  className="w-full h-72 md:h-80 object-cover transition-transform duration-700 group-hover:scale-105"
                  style={{ filter: "brightness(1.08) contrast(1.12) saturate(1.18)" }}
                />
              </div>
              <div className="relative overflow-hidden group">
                <span className="absolute top-4 left-4 z-10 bg-[#c9a962]/90 text-[#2a361c] text-xs uppercase tracking-widest font-bold px-3 py-1 rounded-sm">
                  En proceso
                </span>
                <img
                  src="/proyecto-antilope/proceso-2.jpg"
                  alt="Interior del proyecto en proceso"
                  className="w-full h-72 md:h-80 object-cover transition-transform duration-700 group-hover:scale-105"
                  style={{ filter: "brightness(1.15) contrast(1.18) saturate(1.22)" }}
                />
              </div>

              {/* RESULTADO FINAL — ocupa las 2 columnas en mobile, fila completa en desktop */}
              <div className="relative overflow-hidden group md:col-span-1">
                <span className="absolute top-4 left-4 z-10 bg-[#4a5e30] text-[#f5f0e8] text-xs uppercase tracking-widest font-bold px-3 py-1 rounded-sm">
                  Resultado
                </span>
                <img
                  src="/proyecto-antilope/resultado-1.jpg"
                  alt="Proyecto terminado — vista exterior nocturna"
                  className="w-full h-72 md:h-[26rem] object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
              <div className="relative overflow-hidden group md:col-span-1">
                <span className="absolute top-4 left-4 z-10 bg-[#4a5e30] text-[#f5f0e8] text-xs uppercase tracking-widest font-bold px-3 py-1 rounded-sm">
                  Resultado
                </span>
                <img
                  src="/proyecto-antilope/resultado-2.jpg"
                  alt="Proyecto terminado — vista panorámica nocturna"
                  className="w-full h-72 md:h-[26rem] object-cover object-center transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── TESTIMONIAL / NOSOTROS ── */}
      <section id="nosotros" className="py-32 px-4 md:px-8 bg-white border-y border-[#c9a962]/20">
        <div className="max-w-4xl mx-auto text-center">
          <svg className="w-12 h-12 mx-auto text-[#c9a962] mb-8" fill="currentColor" viewBox="0 0 24 24">
            <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
          </svg>
          <blockquote
            className="text-3xl md:text-4xl lg:text-5xl leading-tight text-[#4a5e30] mb-12"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            "Pergonia no solo construyó una alberca, diseñaron el escenario donde mi familia creará recuerdos para toda la vida. Su atención al detalle y compromiso con la excelencia es incomparable."
          </blockquote>
          <cite className="block text-sm uppercase tracking-widest text-gray-500 font-semibold not-italic">
            — Familia Martínez, Torreón
          </cite>
        </div>
      </section>

      {/* ── SUCURSALES ── */}
      <section id="sucursales" className="py-32 px-4 md:px-8 bg-[#f5f0e8]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-xs uppercase tracking-widest text-[#c9a962] font-semibold mb-4">Presencia Regional</p>
            <h2 className="text-5xl md:text-6xl text-[#4a5e30]" style={{ fontFamily: "'Playfair Display', serif" }}>
              Nuestras Sedes
            </h2>
            <p className="mt-6 text-gray-500 font-light text-lg max-w-xl mx-auto">
              Estamos cerca de ti. Contáctanos directamente en la sucursal de tu ciudad.
            </p>
          </div>

          {/* Tabs de ciudades */}
          <div className="flex flex-wrap justify-center gap-3 mb-14">
            {SUCURSALES.map((s) => (
              <button
                key={s.id}
                onClick={() => setActiveSede(s.id)}
                className={`px-6 py-3 text-sm uppercase tracking-widest font-semibold transition-all duration-300 border ${
                  activeSede === s.id
                    ? "bg-[#4a5e30] text-[#f5f0e8] border-[#4a5e30]"
                    : "bg-transparent text-[#4a5e30] border-[#4a5e30]/30 hover:border-[#4a5e30]"
                }`}
              >
                {s.ciudad}
                {s.etiqueta === "Sede Principal" && (
                  <span className="ml-2 text-[10px] text-[#c9a962]">★</span>
                )}
              </button>
            ))}
          </div>

          {/* Card de la sede activa */}
          <div className="bg-white border border-[#c9a962]/20 p-10 md:p-14 max-w-3xl mx-auto">
            <div className="flex items-start justify-between flex-wrap gap-4 mb-10">
              <div>
                <span className="text-xs uppercase tracking-widest text-[#c9a962] font-semibold">
                  {sedeActiva.etiqueta}
                </span>
                <h3 className="text-4xl md:text-5xl text-[#4a5e30] mt-2" style={{ fontFamily: "'Playfair Display', serif" }}>
                  {sedeActiva.ciudad}
                </h3>
                <p className="text-gray-400 text-sm mt-1">{sedeActiva.estado}, México</p>
              </div>
              <MapPin className="text-[#c9a962] w-8 h-8 mt-2 flex-shrink-0" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <a href={sedeActiva.phoneLink} className="flex items-start gap-4 group">
                <div className="w-10 h-10 border border-[#c9a962]/40 flex items-center justify-center flex-shrink-0 group-hover:bg-[#c9a962]/10 transition-colors">
                  <Phone className="w-4 h-4 text-[#c9a962]" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-1">Teléfono</p>
                  <p className="text-[#4a5e30] font-medium group-hover:text-[#c9a962] transition-colors">{sedeActiva.telefono}</p>
                </div>
              </a>

              <a href={`mailto:${sedeActiva.email}`} className="flex items-start gap-4 group">
                <div className="w-10 h-10 border border-[#c9a962]/40 flex items-center justify-center flex-shrink-0 group-hover:bg-[#c9a962]/10 transition-colors">
                  <Mail className="w-4 h-4 text-[#c9a962]" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-1">Correo</p>
                  <p className="text-[#4a5e30] font-medium group-hover:text-[#c9a962] transition-colors">{sedeActiva.email}</p>
                </div>
              </a>

              <a href={sedeActiva.whatsapp} target="_blank" rel="noopener noreferrer" className="flex items-start gap-4 group">
                <div className="w-10 h-10 border border-[#c9a962]/40 flex items-center justify-center flex-shrink-0 group-hover:bg-[#c9a962]/10 transition-colors">
                  <MessageCircle className="w-4 h-4 text-[#c9a962]" />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-1">WhatsApp</p>
                  <p className="text-[#4a5e30] font-medium group-hover:text-[#c9a962] transition-colors">Escríbenos</p>
                </div>
              </a>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 border border-[#c9a962]/40 flex items-center justify-center flex-shrink-0">
                  <svg className="w-4 h-4 text-[#c9a962]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs uppercase tracking-widest text-gray-400 font-semibold mb-1">Horario</p>
                  <p className="text-[#4a5e30] font-medium text-sm">{sedeActiva.atencion}</p>
                </div>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-[#c9a962]/20 flex flex-wrap gap-4">
              <a
                href={sedeActiva.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-8 py-3 bg-[#4a5e30] text-[#f5f0e8] text-sm uppercase tracking-widest font-semibold hover:bg-[#3a4e20] transition-colors"
              >
                WhatsApp
              </a>
              <button
                onClick={() => {
                  setFormData((f) => ({ ...f, sede: sedeActiva.ciudad }));
                  scrollTo("contacto");
                }}
                className="inline-block px-8 py-3 border border-[#4a5e30] text-[#4a5e30] text-sm uppercase tracking-widest font-semibold hover:bg-[#4a5e30] hover:text-[#f5f0e8] transition-colors"
              >
                Solicitar Cotización
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── CONTACT ── */}
      <section id="contacto" className="py-32 px-4 md:px-8 bg-[#4a5e30] text-[#f5f0e8]">
        <div className="max-w-2xl mx-auto text-center">
          <h2
            className="text-5xl md:text-7xl mb-6"
            style={{ fontFamily: "'Playfair Display', serif" }}
          >
            Comienza tu Proyecto
          </h2>
          <p className="font-light text-lg mb-16 opacity-80">
            Déjanos tus datos y un especialista en diseño exterior se pondrá en contacto contigo.
          </p>

          {submitted ? (
            <div className="py-16 text-center">
              <div className="w-16 h-16 rounded-full border-2 border-[#c9a962] flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-[#c9a962]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-2xl font-light" style={{ fontFamily: "'Playfair Display', serif" }}>¡Mensaje enviado!</p>
              <p className="mt-3 opacity-70">Nos pondremos en contacto muy pronto.</p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-8 text-xs uppercase tracking-widest text-[#c9a962] hover:underline"
              >
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form
              className="space-y-8 text-left"
              onSubmit={(e) => {
                e.preventDefault();
                contactMutation.mutate(formData);
              }}
            >
              {[
                { id: "name", label: "Nombre Completo", type: "text", placeholder: "Ej. Juan Pérez", field: "name" as const },
                { id: "email", label: "Correo Electrónico", type: "email", placeholder: "juan@ejemplo.com", field: "email" as const },
                { id: "phone", label: "Teléfono", type: "tel", placeholder: "871 000 0000", field: "phone" as const },
              ].map(({ id, label, type, placeholder, field }) => (
                <div key={id} className="space-y-2">
                  <label htmlFor={id} className="block text-xs uppercase tracking-widest font-semibold opacity-70">
                    {label}
                  </label>
                  <input
                    id={id}
                    type={type}
                    value={formData[field]}
                    onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                    className="w-full bg-transparent border-b border-[#c9a962]/40 py-3 text-lg focus:outline-none focus:border-[#c9a962] transition-colors placeholder:text-[#f5f0e8]/30"
                    placeholder={placeholder}
                    required={field !== "phone"}
                  />
                </div>
              ))}

              <div className="space-y-2">
                <label htmlFor="sede" className="block text-xs uppercase tracking-widest font-semibold opacity-70">
                  Sede de Contacto
                </label>
                <select
                  id="sede"
                  value={formData.sede}
                  onChange={(e) => setFormData({ ...formData, sede: e.target.value })}
                  className="w-full bg-[#4a5e30] border-b border-[#c9a962]/40 py-3 text-lg focus:outline-none focus:border-[#c9a962] transition-colors text-[#f5f0e8]"
                >
                  <option value="">Selecciona tu ciudad...</option>
                  {SUCURSALES.map((s) => (
                    <option key={s.id} value={s.ciudad}>
                      {s.ciudad}{s.etiqueta === "Sede Principal" ? " (Sede Principal)" : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="service" className="block text-xs uppercase tracking-widest font-semibold opacity-70">
                  Servicio de Interés
                </label>
                <select
                  id="service"
                  value={formData.service}
                  onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                  className="w-full bg-[#4a5e30] border-b border-[#c9a962]/40 py-3 text-lg focus:outline-none focus:border-[#c9a962] transition-colors text-[#f5f0e8]"
                >
                  <option value="">Selecciona un servicio...</option>
                  <option value="alberca_residencial">Alberca Residencial</option>
                  <option value="alberca_comercial">Alberca Comercial</option>
                  <option value="area_social">Área Social</option>
                  <option value="paisajismo">Paisajismo</option>
                  <option value="remodelacion">Remodelación</option>
                </select>
              </div>

              <div className="space-y-2">
                <label htmlFor="message" className="block text-xs uppercase tracking-widest font-semibold opacity-70">
                  Detalles del Proyecto
                </label>
                <textarea
                  id="message"
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-transparent border-b border-[#c9a962]/40 py-3 text-lg focus:outline-none focus:border-[#c9a962] transition-colors placeholder:text-[#f5f0e8]/30 resize-none"
                  placeholder="Cuéntanos brevemente sobre la alberca o área social que imaginas..."
                />
              </div>

              <div className="pt-8 text-center">
                <button
                  type="submit"
                  disabled={contactMutation.isPending}
                  className="inline-block px-12 py-4 border border-[#c9a962] text-[#c9a962] text-sm uppercase tracking-widest font-semibold hover:bg-[#c9a962] hover:text-[#4a5e30] transition-colors duration-300 disabled:opacity-50"
                >
                  {contactMutation.isPending ? "Enviando..." : "Enviar Mensaje"}
                </button>
              </div>
            </form>
          )}

          {/* Contact info — sede principal */}
          <div className="mt-20 pt-10 border-t border-[#c9a962]/20 grid grid-cols-1 md:grid-cols-3 gap-6 text-center text-sm opacity-70">
            <a href={SUCURSALES[0].phoneLink} className="hover:opacity-100 transition-opacity">
              <p className="text-xs uppercase tracking-widest mb-1 text-[#c9a962]">Teléfono</p>
              <p>{SUCURSALES[0].telefono}</p>
            </a>
            <a href={`mailto:${SUCURSALES[0].email}`} className="hover:opacity-100 transition-opacity">
              <p className="text-xs uppercase tracking-widest mb-1 text-[#c9a962]">Correo</p>
              <p>{SUCURSALES[0].email}</p>
            </a>
            <a href={SUCURSALES[0].whatsapp} target="_blank" rel="noopener noreferrer" className="hover:opacity-100 transition-opacity">
              <p className="text-xs uppercase tracking-widest mb-1 text-[#c9a962]">WhatsApp</p>
              <p>Escríbenos</p>
            </a>
          </div>
        </div>
      </section>

      {/* ── BOTÓN FLOTANTE WHATSAPP ── */}
      <a
        href={`https://wa.me/${SUCURSALES[0].whatsapp.replace("https://wa.me/", "")}?text=${encodeURIComponent("Hola, me interesa un proyecto con Pergonia Arquitectura Exterior. ¿Me pueden dar más información?")}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-[#25D366] hover:bg-[#1ebe5d] text-white pl-4 pr-5 py-3 rounded-full shadow-xl transition-all duration-200 hover:scale-105 group"
        aria-label="Contactar por WhatsApp"
      >
        {/* WhatsApp SVG icon */}
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" className="w-6 h-6 fill-white shrink-0">
          <path d="M16 .5C7.44.5.5 7.44.5 16c0 2.83.74 5.49 2.04 7.8L.5 31.5l7.94-2.08A15.46 15.46 0 0016 31.5C24.56 31.5 31.5 24.56 31.5 16S24.56.5 16 .5zm0 28.2a13.18 13.18 0 01-6.73-1.84l-.48-.29-4.71 1.24 1.26-4.6-.32-.5A13.2 13.2 0 1116 28.7zm7.24-9.88c-.4-.2-2.35-1.16-2.71-1.29-.36-.13-.62-.2-.88.2s-1.01 1.29-1.24 1.55c-.23.26-.46.3-.86.1-.4-.2-1.69-.62-3.22-1.98-1.19-1.06-1.99-2.36-2.22-2.76-.23-.4-.02-.61.17-.81.18-.18.4-.46.6-.69.2-.23.26-.4.4-.66.13-.27.07-.5-.03-.7-.1-.2-.88-2.12-1.2-2.9-.32-.76-.64-.66-.88-.67h-.75c-.26 0-.69.1-1.05.49-.36.4-1.37 1.34-1.37 3.27s1.4 3.79 1.6 4.05c.2.26 2.76 4.21 6.68 5.91 4.69 2 4.69 1.33 5.53 1.25.84-.08 2.71-1.11 3.09-2.18.38-1.07.38-1.99.27-2.18-.11-.2-.37-.3-.77-.5z"/>
        </svg>
        <span className="text-sm font-semibold leading-tight">
          <span className="block text-xs font-normal opacity-90">¿Tienes un proyecto?</span>
          Escríbenos
        </span>
      </a>

      {/* ── FOOTER ── */}
      <footer className="bg-[#2d3a1d] text-[#f5f0e8]/50 py-12 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10 text-center">
            {SUCURSALES.map((s) => (
              <div key={s.id}>
                <p className="text-[#c9a962] text-xs uppercase tracking-widest font-semibold mb-2">
                  {s.ciudad}
                  {s.etiqueta === "Sede Principal" && <span className="ml-1">★</span>}
                </p>
                <a href={s.phoneLink} className="block text-xs hover:text-[#f5f0e8]/80 transition-colors">{s.telefono}</a>
                <a href={`mailto:${s.email}`} className="block text-xs hover:text-[#f5f0e8]/80 transition-colors mt-0.5">{s.email}</a>
              </div>
            ))}
          </div>
          <div className="border-t border-[#f5f0e8]/10 pt-8 text-center text-xs uppercase tracking-widest">
            <p>&copy; {new Date().getFullYear()} Pergonia Arquitectura Exterior. Torreón · Saltillo · Parras · Durango.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
