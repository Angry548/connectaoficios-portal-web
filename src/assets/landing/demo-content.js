export const demo = {
  client: 'Daniela Martínez',
  location: 'Sonsonate',
  workers: [
    { name: 'Luis Romero', trade: 'Técnico en computación', location: 'Sonsonate', rating: '4.9', reviews: 52 },
    { name: 'Carlos Hernández', trade: 'Electricista', location: 'Sonsonate', rating: '4.9', reviews: 47 },
    { name: 'Ana Ramírez', trade: 'Plomería', location: 'Izalco', rating: '4.8', reviews: 36 },
    { name: 'Mariana López', trade: 'Pintura', location: 'Nahuizalco', rating: '4.7', reviews: 29 },
  ],
  service: 'Instalación de luminarias',
  secondService: 'Reparación de fugas',
  additionalService: 'Reparación de instalaciones eléctricas',
  date: '06/12/2026',
  time: '10:00',
  messages: [
    'Hola Carlos, quisiera instalar dos luminarias.',
    '¡Claro! ¿En qué zona se encuentra?',
    'En Sonsonate. Puedo enviarte una foto.',
    'Perfecto, te confirmo la disponibilidad.',
  ],
  assistant: { prompt: 'Necesito reparar una fuga en la cocina.', category: 'Plomería' },
}
