// components/landing/Hero.jsx
import React, { useState, useEffect } from 'react';

const Hero = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

const slides = [
  {
    image: "/images/portada4.webp",
    title: "Soluciones integrales para",
    highlighted: "tu infraestructura", 
    subtitle: "De plantas de agua potable a gestión completa de edificios industriales y residenciales",
    ctaText: "Descubrir Servicios",
    ctaLink: "servicios"
  },
  {
    image: "/images/portada1.jpg",
    title: "Expertos en mantenimiento",
    highlighted: "multidisciplinario",
    subtitle: "Agua, electricidad, climatización y gas - Un solo proveedor confiable", 
    ctaText: "Solicitar Diagnóstico",
    ctaLink: "contacto"
  }
];

  // Preload images
  useEffect(() => {
    const preloadImages = async () => {
      try {
        const imagePromises = slides.map(slide => {
          return new Promise((resolve) => {
            const img = new Image();
            img.src = slide.image;
            img.onload = resolve;
            img.onerror = resolve;
          });
        });
        await Promise.all(imagePromises);
        setIsLoading(false);
      } catch (error) {
        setIsLoading(false);
      }
    };
    preloadImages();
  }, []);

  // Auto-slide
  useEffect(() => {
    if (isLoading) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [isLoading, slides.length]);

  const goToSlide = (index) => setCurrentSlide(index);
  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) element.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="inicio" className="pt-16 lg:pt-20 relative">
      {isLoading && (
        <div className="h-screen bg-primary-600 flex items-center justify-center">
          <div className="text-center text-white">
            <div className="w-20 h-20 border-4 border-white border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
            <h2 className="text-2xl font-bold mb-2">RYV SPA</h2>
            <p className="text-white/80">Cargando...</p>
          </div>
        </div>
      )}

      <div className={`relative h-screen overflow-hidden ${isLoading ? 'hidden' : 'block'}`}>
        {slides.map((slide, index) => {
          const HeadingTag = index === 0 ? 'h1' : 'h2';
          return (
          <div
            key={index}
            className={`absolute inset-0 transition-all duration-700 ease-out ${
              index === currentSlide ? 'opacity-100' : 'opacity-0'
            }`}
          >
            {/* Imagen de fondo con OVERLAY OSCURO FIJO */}
            <div className="relative w-full h-full">
              <div 
                className="w-full h-full bg-cover bg-center bg-no-repeat"
                style={{ backgroundImage: `url('${slide.image}')` }}
              />
              {/* OVERLAY OSCURO PARA CONTRASTE - SIEMPRE VISIBLE */}
              <div className="absolute inset-0 bg-black/60"></div>
            </div>
            
            {/* Contenido del texto */}
            <div className="absolute inset-0 flex items-center justify-center lg:justify-start z-10"> {/* ✅ z-10 agregado */}
              <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                <div className="max-w-2xl lg:max-w-4xl text-center lg:text-left">
                  {/* Badge */}
                  <div className="mb-4 lg:mb-6">
                    <span className="inline-block px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold text-white border border-white/30">
                      InfraExpert
                    </span>
                  </div>
                  
                  {/* Título PRINCIPAL */}
                  {/* Solo el primer slide es <h1>: la página debe tener un único título principal */}
                  <HeadingTag className="text-3xl sm:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 lg:mb-6 leading-tight text-white">
                    {slide.title}{' '}
                    <span className="block text-white font-heading mt-2">
                      {slide.highlighted}
                    </span>
                  </HeadingTag>
                  
                  {/* Subtítulo */}
                  <p className="text-lg sm:text-xl lg:text-2xl mb-6 lg:mb-8 leading-relaxed text-white max-w-3xl mx-auto lg:mx-0"> {/* ✅ Texto más pequeño */}
                    {slide.subtitle}
                  </p>
                  
                  {/* Botones */}
                  <div className="flex flex-col sm:flex-row gap-3 lg:gap-4 justify-center lg:justify-start"> {/* ✅ Gap más pequeño */}
                    <button
                      onClick={() => scrollToSection(slide.ctaLink)} 
                      className="bg-white text-secondary-900 hover:bg-secondary-100 px-6 py-3 lg:px-8 lg:py-4 rounded-xl font-semibold text-base lg:text-lg transition-all duration-300 transform hover:scale-105 shadow-lg" 
                    >
                      {slide.ctaText}
                    </button>
                    
                    <button
                      onClick={() => scrollToSection('servicios')}
                      className="border-2 border-white text-white hover:bg-white hover:text-secondary-900 px-6 py-3 lg:px-8 lg:py-4 rounded-xl font-semibold text-base lg:text-lg transition-all duration-300" 
                    >
                      Conocer Más
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
          );
        })}
        
        {/* Controles de navegación - SOLO EN DESKTOP */}
        <button
          onClick={prevSlide}
          aria-label="Slide anterior"
          className="hidden lg:block absolute left-4 lg:left-8 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-4 rounded-xl transition-all duration-300 backdrop-blur-sm z-20" 
        >
          ‹
        </button>
        
        <button
          onClick={nextSlide}
          aria-label="Slide siguiente"
          className="hidden lg:block absolute right-4 lg:right-8 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 text-white p-4 rounded-xl transition-all duration-300 backdrop-blur-sm z-20" 
        >
          ›
        </button>

        {/* Dots de navegación - MÁS PEQUEÑOS EN MÓVIL */}
        <div className="absolute bottom-6 lg:bottom-8 left-1/2 transform -translate-x-1/2 flex space-x-2 lg:space-x-3 backdrop-blur-sm bg-white/10 rounded-xl lg:rounded-2xl p-2 lg:p-3 z-20"> {/* ✅ Bottom ajustado */}
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Ir al slide ${index + 1}`}
              aria-current={index === currentSlide ? 'true' : undefined}
              className="p-2 -m-1 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
              onClick={() => goToSlide(index)}
            >
              <span
                className={`block w-2 h-2 lg:w-3 lg:h-3 rounded-full transition-all ${
                  index === currentSlide ? 'bg-white scale-125' : 'bg-white/50 hover:bg-white/70'
                }`}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Hero;