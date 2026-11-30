import { cache } from "react";
import { isPosCatalogConfigured } from "@/modules/posIntegration/infrastructure/pos-config";
import { fetchCatalogForRender } from "@/modules/posIntegration/infrastructure/pos-catalog.read";
import { getPosTaxonomy } from "@/modules/posIntegration/application/get-pos-taxonomy.use-case";
import { normalizePosSlug } from "@/modules/posIntegration/domain/pos-mapper";
import { PrismaProductWebSettingsRepository } from "@/modules/catalog/product/infrastructure/prisma-product-web-settings.repository";
import { posToCatalogEntry, sortByPublished, type CatalogEntry } from "../domain/catalog-entry.entity";

const webSettings = new PrismaProductWebSettingsRepository();

/**
 * Catálogo visible de la tienda, más nuevo primero: solo productos del POS (md/COMPARACION-TABLAS-INVENTARIO-Y-
 * PRODUCTOS-POS-vs-WEB.md). API del POS (Data Cache, tag `pos-products`) + capa web (`product_web_settings`),
 * ubicados en las categorías/subcategorías que publica el POS (tag `pos-categories`). La web ya no guarda
 * productos: si el POS no responde y la Data Cache no tiene copia, los listados quedan vacíos.
 * Memoizado por request: los bloques de una misma página comparten la lectura.
 */
export const getCatalog = cache(async (): Promise<CatalogEntry[]> => {
  if (!isPosCatalogConfigured()) return [];
  try {
    const [posProducts, settings, taxonomy] = await Promise.all([
      fetchCatalogForRender(),
      webSettings.findAll(),
      getPosTaxonomy(),
    ]);
    const seen = new Set<string>();
    return sortByPublished(
      posProducts
        .map((pos) => posToCatalogEntry(pos, settings.get(normalizePosSlug(pos.slug)) ?? null, taxonomy))
        .filter((e) => !seen.has(e.slug) && seen.add(e.slug)),
    );
  } catch (error) {
    console.error(
      "[catalog] POS sin respuesta para los listados:",
      error instanceof Error ? error.message : error,
    );
    return [];
  }
});

/**
 * Recomendados del PDP: productos que comparten categoría con `slug`, más nuevos primero, sin repetir un mismo producto.
 * Un conjunto y sus piezas son un solo producto: ni el conjunto ni sus piezas se recomiendan si el producto actual es
 * parte de ese conjunto, y cada conjunto aparece una sola vez, por el conjunto y nunca por sus piezas.
 */
export async function getRecommendedEntries(slug: string, take = 4): Promise<CatalogEntry[]> {
  return recomendadosSinRepetir(await getCatalog(), slug, take);
}

/** Recomendados sin repetir un producto (función pura: ver `getRecommendedEntries`). */
export function recomendadosSinRepetir(catalog: CatalogEntry[], slug: string, take = 4): CatalogEntry[] {
  const current = catalog.find((entry) => entry.slug === slug);
  if (!current || current.categorySlugs.length === 0) return [];
  const categories = new Set(current.categorySlugs);

  // Cada pieza es de su conjunto publicado; si el conjunto no está publicado, la pieza es un producto suelto.
  const conjuntoDePieza = new Map<string, string>();
  for (const entry of catalog) {
    for (const pieza of entry.componentSlugs) conjuntoDePieza.set(pieza, entry.slug);
  }
  const familiaDe = (productSlug: string) => conjuntoDePieza.get(productSlug) ?? productSlug;

  // La entrada que representa a cada familia: su conjunto si está publicado; si no, el producto suelto.
  const representante = new Map<string, string>();
  for (const entry of catalog) {
    if (entry.componentSlugs.length > 0) representante.set(entry.slug, entry.slug);
  }
  for (const entry of catalog) {
    const familia = familiaDe(entry.slug);
    if (!representante.has(familia)) representante.set(familia, entry.slug);
  }

  const familiaActual = familiaDe(slug);
  return catalog
    .filter(
      (entry) =>
        entry.slug !== slug &&
        familiaDe(entry.slug) !== familiaActual &&
        representante.get(familiaDe(entry.slug)) === entry.slug &&
        entry.categorySlugs.some((c) => categories.has(c)),
    )
    .slice(0, take);
}
