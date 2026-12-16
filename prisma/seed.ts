import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma/client";
import { hashPassword } from "../src/lib/password";

const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./prisma/dev.db",
});
const prisma = new PrismaClient({ adapter });

async function main() {
  await prisma.jobOpening.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.promoTickerItem.deleteMany();
  await prisma.separataItem.deleteMany();
  await prisma.store.deleteMany();
  await prisma.hrArea.deleteMany();
  await prisma.aboutContent.deleteMany();
  await prisma.siteSettings.deleteMany();
  await prisma.adminUser.deleteMany();

  const ofertas = [
    ["Cerdo", "/images/separata/trasnochon-30oct-01.jpg"],
    ["Pollo", "/images/separata/trasnochon-30oct-02.jpg"],
    ["20% en frutas y verduras", "/images/separata/trasnochon-30oct-03.jpg"],
    ["Aceites, margarinas y huevos", "/images/separata/trasnochon-30oct-04.jpg"],
    ["Arroz", "/images/separata/trasnochon-30oct-05.jpg"],
    ["Atún Van Camp's", "/images/separata/trasnochon-30oct-06.jpg"],
    ["Café, pastas y tortillas", "/images/separata/trasnochon-30oct-07.jpg"],
    ["Pastas, salsas y limpieza", "/images/separata/trasnochon-30oct-08.jpg"],
    ["Chocolates, galletas y loncheras", "/images/separata/trasnochon-30oct-09.jpg"],
    ["Lácteos Alquería", "/images/separata/trasnochon-30oct-10.jpg"],
    ["Carnes frías, quesos y leche", "/images/separata/trasnochon-30oct-11.jpg"],
    ["Colanta", "/images/separata/trasnochon-30oct-12.jpg"],
    ["Pañitos, panadería y más", "/images/separata/trasnochon-30oct-13.jpg"],
    ["Cereales, gelatinas y cuidado personal", "/images/separata/trasnochon-30oct-14.jpg"],
    ["Lavaplatos y suavizantes", "/images/separata/trasnochon-30oct-15.jpg"],
    ["Cuidado oral, Kotex y detergentes", "/images/separata/trasnochon-30oct-16.jpg"],
    ["Shampoo y despensa", "/images/separata/trasnochon-30oct-17.jpg"],
    ["Nosotras y Familia", "/images/separata/trasnochon-30oct-18.jpg"],
    ["Dulces de Halloween", "/images/separata/trasnochon-30oct-19.jpg"],
    ["10% Licorera de Caldas", "/images/separata/trasnochon-30oct-20.jpg"],
    ["Tequila Don Julio Blanco", "/images/separata/trasnochon-30oct-21.jpg"],
    ["Whisky Old Parr 12 años", "/images/separata/trasnochon-30oct-22.jpg"],
    ["Tequila Jose Cuervo Especial", "/images/separata/trasnochon-30oct-23.jpg"],
  ] as const;

  await prisma.banner.createMany({
    data: [
      ...ofertas.map(([title, imageUrl], index) => ({
        tag: "Gran Trasnochón",
        title,
        body: "Viernes 30 de octubre, desde las 4:00 p.m.",
        imageUrl,
        ctaText: "Ver sucursales",
        ctaLink: "/donde-estamos",
        ctaType: "OFFERS" as const,
        sortOrder: index + 1,
        active: false,
      })),
      {
        tag: "Gran Trasnochón",
        title: "Gran Trasnochón",
        body: "Viernes 30 de octubre, desde las 4:00 p.m. hasta el cierre del supermercado.",
        imageUrl: "/images/banners/gran-trasnochon-30-octubre.jpg",
        ctaText: "Ver sucursales",
        ctaLink: "/donde-estamos",
        ctaType: "OFFERS",
        sortOrder: 0,
      },
      {
        tag: "Quincenazo de locura",
        title: "Quincenazo de locura",
        body: "Del 15 al 20 de octubre.",
        imageUrl: "/images/banners/quincenazo-locura.jpg",
        ctaText: "Ver sucursales",
        ctaLink: "/donde-estamos",
        ctaType: "OFFERS",
        sortOrder: 1,
        active: false,
      },
      {
        tag: "Déjate encantar",
        title: "En octubre, déjate encantar",
        body: "Del 9 al 12 de octubre.",
        imageUrl: "/images/banners/home-cerdo-octubre.jpg",
        ctaText: "Ver sucursales",
        ctaLink: "/donde-estamos",
        ctaType: "OFFERS",
        sortOrder: 1,
        active: false,
      },
      {
        tag: "Ofertas q'encantan",
        title: "Ofertas q'encantan",
        body: "Del 1 al 5 de octubre.",
        imageUrl: "/images/banners/ofertas-q-encantan-hd.jpg",
        ctaText: "Ver sucursales",
        ctaLink: "/donde-estamos",
        ctaType: "OFFERS",
        sortOrder: 1,
        active: false,
      },
      {
        tag: "Trasnochón",
        title: "El ahorro sale de noche",
        body: "Gran Trasnochón. Miércoles 30 de septiembre, desde las 4:00 p.m. hasta el cierre del supermercado.",
        imageUrl: "/images/banners/trasnochon-30-septiembre.png",
        ctaText: "Ver sucursales",
        ctaLink: "/donde-estamos",
        ctaType: "STORES",
        sortOrder: 1,
        active: false,
      },
      {
        tag: "Quincenazo",
        title: "¡Llegó el Quincenazo! Los mejores precios para tu hogar.",
        body: "Aprovechá ofertas imperdibles del 15 al 18 de este mes.",
        imageUrl: "/images/banners/quincenazo.svg",
        ctaText: "Ver Ofertas",
        ctaLink: "/donde-estamos",
        ctaType: "OFFERS",
        sortOrder: 1,
        active: false,
      },
      {
        tag: "Trasnochón",
        title: "¡Prepárate para el Trasnochón!",
        body: "Descuentos exclusivos para cerrar el mes con ahorro.",
        imageUrl: "/images/banners/trasnochon.svg",
        ctaText: "Ir a la Tienda más cercana",
        ctaLink: "/donde-estamos",
        ctaType: "STORES",
        sortOrder: 2,
        active: false,
      },
      {
        tag: "Separata",
        title: "Tu ahorro continúa: Separata de Fin de Mes.",
        body: "Calidad y frescura del 30 al 5 de cada mes.",
        imageUrl: "/images/banners/separata.svg",
        ctaText: "Consultar Catálogo",
        ctaLink: "https://wa.me/573001234567",
        ctaType: "CATALOG",
        sortOrder: 3,
        active: false,
      },
    ],
  });

  await prisma.separataItem.createMany({
    data: ofertas.map(([title, imageUrl], index) => ({
      title,
      link: "/donde-estamos",
      imageUrl,
      sortOrder: index + 1,
    })),
  });

  await prisma.store.createMany({
    data: [
      {
        brand: "EL_AHORRO",
        name: "Sede Palermo",
        slug: "el-ahorro-principal",
        address: "Cl. 66A #66A-51, Palermo, Manizales, Caldas",
        phone: "+57 312 730 6688",
        whatsapp: "573127306688",
        mapsUrl: "https://maps.app.goo.gl/9UG5of2C3eAUpmNF6",
        imageUrl: "/images/stores/el-ahorro-palermo.jpg",
        latitude: 5.0532691,
        longitude: -75.4889531,
        sortOrder: 1,
      },
      {
        brand: "EL_AHORRO",
        name: "Sede La Florida",
        slug: "el-ahorro-la-florida",
        address: "La Florida, Villamaría, Caldas",
        phone: "+57 323 985 4555",
        whatsapp: "573239854555",
        mapsUrl: "https://maps.app.goo.gl/N2PABYtQvBemLgTB8",
        imageUrl: "/images/stores/el-ahorro-florida.jpg",
        latitude: 5.0310802,
        longitude: -75.4822034,
        sortOrder: 2,
      },
      {
        brand: "EL_AHORRO",
        name: "Sede La Pradera",
        slug: "el-ahorro-la-pradera",
        address: "Cl. 6 #10-59, La Pradera, Villamaría, Caldas",
        phone: "+57 310 652 6124",
        whatsapp: "573106526124",
        mapsUrl:
          "https://www.google.com/maps/place/Supermercado+El+Ahorro+Villa+Mar%C3%ADa+La+Pradera/@5.043573,-75.5169,17z",
        imageUrl: "/images/stores/el-ahorro-pradera.jpg",
        latitude: 5.043573,
        longitude: -75.5169,
        sortOrder: 3,
      },
      {
        brand: "EL_AHORRO",
        name: "Sede Parque Central",
        slug: "el-ahorro-parque-central",
        address: "Cl. 8, Parque Principal, Villamaría, Caldas",
        phone: "+57 312 624 2121",
        whatsapp: "573126242121",
        mapsUrl: "https://maps.app.goo.gl/zXNws4WdLPFCa8Xt5",
        imageUrl: "/images/stores/el-ahorro-parque-central.jpg",
        latitude: 5.0458846,
        longitude: -75.5129519,
        sortOrder: 4,
      },
      {
        brand: "DEL_CENTRO",
        name: "Supermercado del Centro",
        slug: "del-centro-principal",
        address: "Cra. 22 #28-30, diagonal al Parque Caldas, Centro, Manizales, Caldas",
        phone: "+57 304 471 0995",
        whatsapp: "573044710995",
        mapsUrl: "https://maps.app.goo.gl/J3VqBm8CoBC8sQDC9",
        imageUrl: "/images/stores/del-centro-principal.svg",
        latitude: 5.0678274,
        longitude: -75.5133976,
        sortOrder: 1,
      },
    ],
  });

  await prisma.aboutContent.create({
    data: {
      id: "default",
      vision:
        "En el 2027 posicionarnos como una empresa sólida, logrando la satisfacción de las necesidades de nuestros clientes externos e internos apoyados en las nuevas tecnologías.",
      mission:
        "Somos una empresa de tradición manizaleña líder en servicio, calidad, variedad y precios justos donde el centro de nuestro trabajo está en la satisfacción y bienestar de nuestro cliente interno y externo.",
      description:
        "Supermercados El Ahorro y Supermercados del Centro comparten una misma visión de servicio: estar cerca de la comunidad con campañas pensadas para el bolsillo del hogar, surtido actualizado y atención personalizada. Hoy proyectamos una marca renovada, dinámica y orientada al cliente, lista para acompañarte en cada compra.",
      imageUrl: "/images/about/empresa.svg",
    },
  });

  await prisma.siteSettings.create({
    data: {
      id: "default",
      contactEmail: "contacto@supermercadosgrupo.com",
      instagramUrl: "https://instagram.com/supermercadosgrupo",
      facebookUrl: "https://facebook.com/supermercadosgrupo",
      separataTitle: "Gran Trasnochón",
      separataDescription:
        "Viernes 30 de octubre, desde las 4:00 p.m. hasta el cierre. Pasa las páginas como en el periódico de ofertas.",
      hrWhatsapp: "573163010885",
      hrEmail: "gestion.elahorro@gmail.com",
    },
  });

  await prisma.jobOpening.createMany({
    data: [
      {
        title: "Auxiliar de carnes",
        brand: "Supermercados El Ahorro",
        imageUrl: "/images/empleos/auxiliar-carnes-el-ahorro.jpg",
        salary: "$1.895.850 + auxilio de transporte + bono de alimentación de $100.000",
        details: [
          "Lunes a domingo, 1 día de descanso a la semana",
          "Turnos rotativos de 7 horas entre 7:00 a.m. y 8:00 p.m.",
          "Labores de carnicería, cortes y manejo de herramientas",
        ].join("\n"),
        whatsapp: "573163010885",
        email: "gestion.elahorro@gmail.com",
        sortOrder: 1,
      },
      {
        title: "Auxiliar de bodega",
        brand: "Supermercado Del Centro",
        imageUrl: "/images/empleos/auxiliar-bodega-del-centro.jpg",
        salary: "$1.750.905 + auxilio de transporte",
        details: [
          "Lunes a domingo, 1 día de descanso a la semana",
          "Turnos rotativos de 7 horas entre 7:00 a.m. y 8:00 p.m.",
          "Experiencia como auxiliar de bodega en supermercado",
        ].join("\n"),
        whatsapp: "573163010885",
        email: "gestion.elahorro@gmail.com",
        sortOrder: 2,
      },
    ],
  });

  await prisma.hrArea.createMany({
    data: [
      { name: "Auxiliar de carnes (El Ahorro)", sortOrder: 1 },
      { name: "Auxiliar de bodega (Del Centro)", sortOrder: 2 },
      { name: "Cajas y atención al cliente", sortOrder: 3 },
      { name: "Bodega y logística", sortOrder: 4 },
      { name: "Administración", sortOrder: 5 },
      { name: "Mercadeo", sortOrder: 6 },
      { name: "Recursos humanos", sortOrder: 7 },
      { name: "Otra área", sortOrder: 8 },
    ],
  });

  await prisma.promoTickerItem.createMany({
    data: [
      {
        emoji: "🛒",
        text: "¡Llegó el Quincenazo! Los mejores precios para tu hogar",
        href: "/donde-estamos",
        sortOrder: 1,
      },
      {
        emoji: "🌙",
        text: "Trasnochón: descuentos exclusivos para cerrar el mes",
        href: "/donde-estamos",
        sortOrder: 2,
      },
      {
        emoji: "📋",
        text: "Separata de fin de mes — calidad y frescura garantizada",
        href: "/donde-estamos",
        sortOrder: 3,
      },
      {
        emoji: "🚚",
        text: "Pedí por WhatsApp y recibí en tu casa. Aplican TyC.",
        href: "/donde-estamos",
        sortOrder: 4,
      },
      {
        emoji: "🍎",
        text: "Frutas y verduras frescas todos los días",
        sortOrder: 5,
      },
      {
        emoji: "🏪",
        text: "5 sedes en Manizales y Villamaría para estar cerca de ti",
        href: "/donde-estamos",
        sortOrder: 6,
      },
    ],
  });

  const adminPassword = process.env.ADMIN_PASSWORD ?? "admin123";
  await prisma.adminUser.create({
    data: {
      email: process.env.ADMIN_EMAIL ?? "admin@supermercados.com",
      name: "Administrador",
      passwordHash: await hashPassword(adminPassword),
    },
  });

  console.log("Base de datos inicializada correctamente.");
  console.log(`Admin: ${process.env.ADMIN_EMAIL ?? "admin@supermercados.com"} / ${adminPassword}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
