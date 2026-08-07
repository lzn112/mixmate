-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Ingredient" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "nameZh" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "description" TEXT,
    "category" TEXT NOT NULL,
    "isAlcoholic" BOOLEAN NOT NULL DEFAULT false,
    "defaultAbv" REAL,
    "imageUrl" TEXT,
    "aliases" TEXT NOT NULL DEFAULT '[]',
    "isPantryStaple" BOOLEAN NOT NULL DEFAULT false,
    "affectsAvailability" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Ingredient" ("aliases", "category", "createdAt", "defaultAbv", "description", "id", "imageUrl", "isAlcoholic", "nameEn", "nameZh", "slug", "updatedAt") SELECT "aliases", "category", "createdAt", "defaultAbv", "description", "id", "imageUrl", "isAlcoholic", "nameEn", "nameZh", "slug", "updatedAt" FROM "Ingredient";
DROP TABLE "Ingredient";
ALTER TABLE "new_Ingredient" RENAME TO "Ingredient";
CREATE UNIQUE INDEX "Ingredient_slug_key" ON "Ingredient"("slug");
CREATE INDEX "Ingredient_slug_idx" ON "Ingredient"("slug");
CREATE INDEX "Ingredient_category_idx" ON "Ingredient"("category");
CREATE INDEX "Ingredient_nameZh_idx" ON "Ingredient"("nameZh");
CREATE INDEX "Ingredient_nameEn_idx" ON "Ingredient"("nameEn");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
