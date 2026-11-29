export type CatalogGroup = 'general-cleaning' | 'personal-care' | 'gifts';

export function getCatalogGroup(product: { catalogGroup?: string; category?: string; sku?: string; name_en?: string }): CatalogGroup {
  if (product.catalogGroup === 'general-cleaning' || product.catalogGroup === 'personal-care' || product.catalogGroup === 'gifts') {
    return product.catalogGroup;
  }
  const category = (product.category || '').toLowerCase();
  const sku = (product.sku || '').toUpperCase();
  const name = (product.name_en || '').toLowerCase();
  if (category === 'bag') return 'gifts';
  if (category === 'perfume' || category === 'acupressure' || sku.startsWith('16') || sku.startsWith('17') || sku === '1130B' || /perfume|fragrance|scent|oud|deodorant|shampoo|conditioner/.test(name)) {
    return 'personal-care';
  }
  return 'general-cleaning';
}

export function getCatalogGroupLabel(group: string, language: 'ar' | 'en' = 'ar') {
  const labels: Record<string, { ar: string; en: string }> = {
    'general-cleaning': { ar: 'النظافة العامة', en: 'General Cleaning' },
    'personal-care': { ar: 'العناية الشخصية', en: 'Personal Care' },
    gifts: { ar: 'الهدايا', en: 'Gifts' },
  };
  return labels[group]?.[language] || labels['general-cleaning'][language];
}
