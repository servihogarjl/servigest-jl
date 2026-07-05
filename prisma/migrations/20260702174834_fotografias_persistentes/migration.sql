-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Fotografia" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "expedienteId" TEXT NOT NULL,
    "categoria" TEXT NOT NULL,
    "filename" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "url" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Fotografia_expedienteId_fkey" FOREIGN KEY ("expedienteId") REFERENCES "Expediente" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);
INSERT INTO "new_Fotografia" ("categoria", "createdAt", "expedienteId", "filename", "id", "nombre", "updatedAt", "url") SELECT "categoria", "createdAt", "expedienteId", "filename", "id", "nombre", "updatedAt", "url" FROM "Fotografia";
DROP TABLE "Fotografia";
ALTER TABLE "new_Fotografia" RENAME TO "Fotografia";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
