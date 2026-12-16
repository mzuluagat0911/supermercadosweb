-- AlterTable
ALTER TABLE "SiteSettings" ADD COLUMN "separataTitle" TEXT NOT NULL DEFAULT 'Gran Trasnochón';
ALTER TABLE "SiteSettings" ADD COLUMN "separataDescription" TEXT NOT NULL DEFAULT 'Pasa las páginas como en el periódico de ofertas.';
ALTER TABLE "SiteSettings" ADD COLUMN "hrWhatsapp" TEXT NOT NULL DEFAULT '573163010885';
ALTER TABLE "SiteSettings" ADD COLUMN "hrEmail" TEXT NOT NULL DEFAULT 'gestion.elahorro@gmail.com';

-- CreateTable
CREATE TABLE "JobOpening" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "salary" TEXT NOT NULL,
    "details" TEXT NOT NULL,
    "whatsapp" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
