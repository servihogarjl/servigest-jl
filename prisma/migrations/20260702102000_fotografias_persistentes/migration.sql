-- Add required persistent fields for expediente photos
ALTER TABLE "Fotografia" ADD COLUMN "categoria" TEXT NOT NULL DEFAULT '';
ALTER TABLE "Fotografia" ADD COLUMN "filename" TEXT NOT NULL DEFAULT '';
