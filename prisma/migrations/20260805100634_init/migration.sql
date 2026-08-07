-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "nickname" TEXT,
    "avatarUrl" TEXT,
    "role" TEXT NOT NULL DEFAULT 'USER',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Ingredient" (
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
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Cocktail" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "nameZh" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "description" TEXT,
    "history" TEXT,
    "instructions" TEXT NOT NULL,
    "difficulty" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "glassType" TEXT NOT NULL,
    "prepTimeMinutes" INTEGER NOT NULL,
    "estimatedAbv" REAL,
    "imageUrl" TEXT,
    "sourceName" TEXT,
    "sourceUrl" TEXT,
    "isPublished" BOOLEAN NOT NULL DEFAULT true,
    "isFeatured" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "CocktailIngredient" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cocktailId" TEXT NOT NULL,
    "ingredientId" TEXT NOT NULL,
    "amount" REAL NOT NULL,
    "unit" TEXT NOT NULL,
    "isOptional" BOOLEAN NOT NULL DEFAULT false,
    "isGarnish" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "note" TEXT,
    CONSTRAINT "CocktailIngredient_cocktailId_fkey" FOREIGN KEY ("cocktailId") REFERENCES "Cocktail" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CocktailIngredient_ingredientId_fkey" FOREIGN KEY ("ingredientId") REFERENCES "Ingredient" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "TasteTag" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "nameZh" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "CocktailTasteTag" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cocktailId" TEXT NOT NULL,
    "tasteTagId" TEXT NOT NULL,
    "weight" INTEGER NOT NULL DEFAULT 50,
    CONSTRAINT "CocktailTasteTag_cocktailId_fkey" FOREIGN KEY ("cocktailId") REFERENCES "Cocktail" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CocktailTasteTag_tasteTagId_fkey" FOREIGN KEY ("tasteTagId") REFERENCES "TasteTag" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "IngredientSubstitution" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "sourceIngredientId" TEXT NOT NULL,
    "substituteIngredientId" TEXT NOT NULL,
    "ratio" REAL NOT NULL,
    "score" INTEGER NOT NULL,
    "note" TEXT,
    CONSTRAINT "IngredientSubstitution_sourceIngredientId_fkey" FOREIGN KEY ("sourceIngredientId") REFERENCES "Ingredient" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "IngredientSubstitution_substituteIngredientId_fkey" FOREIGN KEY ("substituteIngredientId") REFERENCES "Ingredient" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserInventory" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "ingredientId" TEXT NOT NULL,
    "quantity" REAL NOT NULL DEFAULT 1,
    "unit" TEXT NOT NULL DEFAULT '瓶',
    "isFavorite" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "UserInventory_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserInventory_ingredientId_fkey" FOREIGN KEY ("ingredientId") REFERENCES "Ingredient" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Favorite" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "cocktailId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Favorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "Favorite_cocktailId_fkey" FOREIGN KEY ("cocktailId") REFERENCES "Cocktail" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Tool" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "slug" TEXT NOT NULL,
    "nameZh" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "description" TEXT
);

-- CreateTable
CREATE TABLE "CocktailTool" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cocktailId" TEXT NOT NULL,
    "toolId" TEXT NOT NULL,
    "isRequired" BOOLEAN NOT NULL DEFAULT false,
    CONSTRAINT "CocktailTool_cocktailId_fkey" FOREIGN KEY ("cocktailId") REFERENCES "Cocktail" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "CocktailTool_toolId_fkey" FOREIGN KEY ("toolId") REFERENCES "Tool" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "UserTool" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "toolId" TEXT NOT NULL,
    CONSTRAINT "UserTool_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "UserTool_toolId_fkey" FOREIGN KEY ("toolId") REFERENCES "Tool" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_email_idx" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_idx" ON "User"("role");

-- CreateIndex
CREATE UNIQUE INDEX "Ingredient_slug_key" ON "Ingredient"("slug");

-- CreateIndex
CREATE INDEX "Ingredient_slug_idx" ON "Ingredient"("slug");

-- CreateIndex
CREATE INDEX "Ingredient_category_idx" ON "Ingredient"("category");

-- CreateIndex
CREATE INDEX "Ingredient_nameZh_idx" ON "Ingredient"("nameZh");

-- CreateIndex
CREATE INDEX "Ingredient_nameEn_idx" ON "Ingredient"("nameEn");

-- CreateIndex
CREATE UNIQUE INDEX "Cocktail_slug_key" ON "Cocktail"("slug");

-- CreateIndex
CREATE INDEX "Cocktail_slug_idx" ON "Cocktail"("slug");

-- CreateIndex
CREATE INDEX "Cocktail_nameZh_idx" ON "Cocktail"("nameZh");

-- CreateIndex
CREATE INDEX "Cocktail_nameEn_idx" ON "Cocktail"("nameEn");

-- CreateIndex
CREATE INDEX "Cocktail_difficulty_idx" ON "Cocktail"("difficulty");

-- CreateIndex
CREATE INDEX "Cocktail_method_idx" ON "Cocktail"("method");

-- CreateIndex
CREATE INDEX "Cocktail_isPublished_idx" ON "Cocktail"("isPublished");

-- CreateIndex
CREATE INDEX "Cocktail_isFeatured_idx" ON "Cocktail"("isFeatured");

-- CreateIndex
CREATE INDEX "CocktailIngredient_cocktailId_idx" ON "CocktailIngredient"("cocktailId");

-- CreateIndex
CREATE INDEX "CocktailIngredient_ingredientId_idx" ON "CocktailIngredient"("ingredientId");

-- CreateIndex
CREATE UNIQUE INDEX "CocktailIngredient_cocktailId_ingredientId_key" ON "CocktailIngredient"("cocktailId", "ingredientId");

-- CreateIndex
CREATE UNIQUE INDEX "TasteTag_slug_key" ON "TasteTag"("slug");

-- CreateIndex
CREATE INDEX "TasteTag_slug_idx" ON "TasteTag"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "CocktailTasteTag_cocktailId_tasteTagId_key" ON "CocktailTasteTag"("cocktailId", "tasteTagId");

-- CreateIndex
CREATE INDEX "IngredientSubstitution_sourceIngredientId_idx" ON "IngredientSubstitution"("sourceIngredientId");

-- CreateIndex
CREATE UNIQUE INDEX "IngredientSubstitution_sourceIngredientId_substituteIngredientId_key" ON "IngredientSubstitution"("sourceIngredientId", "substituteIngredientId");

-- CreateIndex
CREATE INDEX "UserInventory_userId_idx" ON "UserInventory"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserInventory_userId_ingredientId_key" ON "UserInventory"("userId", "ingredientId");

-- CreateIndex
CREATE INDEX "Favorite_userId_idx" ON "Favorite"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Favorite_userId_cocktailId_key" ON "Favorite"("userId", "cocktailId");

-- CreateIndex
CREATE UNIQUE INDEX "Tool_slug_key" ON "Tool"("slug");

-- CreateIndex
CREATE INDEX "Tool_slug_idx" ON "Tool"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "CocktailTool_cocktailId_toolId_key" ON "CocktailTool"("cocktailId", "toolId");

-- CreateIndex
CREATE UNIQUE INDEX "UserTool_userId_toolId_key" ON "UserTool"("userId", "toolId");
