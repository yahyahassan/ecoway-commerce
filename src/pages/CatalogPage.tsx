import { motion, AnimatePresence } from 'framer-motion';
import { useState, useMemo } from 'react';
import { FaSearch, FaTimes, FaWhatsapp, FaLeaf, FaHeart, FaGift } from 'react-icons/fa';
import { useLanguage } from '../context/LanguageContext';
import productsData from '../data/products.json';
import ProductCard from '../components/ProductCard';
import { companyInfo } from '../types';
import { getCatalogGroup } from '../utils/catalog';

export default function CatalogPage() {
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const categories = [
    { id: 'all', label: t('كل المنتجات', 'All products'), icon: null },
    { id: 'general-cleaning', label: t('النظافة العامة', 'Home & Cleaning'), icon: <FaLeaf /> },
    { id: 'personal-care', label: t('العناية الشخصية', 'Personal Care'), icon: <FaHeart /> },
    { id: 'gifts', label: t('الهدايا', 'Gifts'), icon: <FaGift /> },
  ];
  const filteredProducts = useMemo(() => productsData.products.filter(product => {
    if ((product as any).isActive === false) return false;
    const group = getCatalogGroup(product as any);
    const query = search.trim().toLocaleLowerCase();
    const matchesSearch = !query || [product.name_ar, product.name_en, product.sku].some(value => value?.toLocaleLowerCase().includes(query));
    return (selectedCategory === 'all' || group === selectedCategory) && matchesSearch;
  }), [search, selectedCategory]);
  const count = productsData.products.filter(product => (product as any).isActive !== false).length;

  return (
    <div className="catalog-page">
      <section className="catalog-hero">
        <div className="page-shell catalog-hero-inner"><span className="section-kicker">{t('اختاري ما يناسبك', 'A LITTLE SOMETHING FOR EVERY DAY')}</span><h1>{t('كتالوج Ecoway', 'The Ecoway Collection')}</h1><p>{t('كل ما تحبينه من النظافة والعناية والهدايا… في مكان واحد.', 'Home essentials, personal care and thoughtful gifts — all in one place.')}</p><div className="catalog-hero-stats"><span><strong>{count}</strong> {t('منتج متاح', 'available items')}</span><span className="stat-dot">✦</span><span>{t('اختيارات بإشراف أسماء', 'Curated by Asmaa')}</span></div></div>
      </section>
      <section className="catalog-controls">
        <div className="page-shell">
          <div className="catalog-search-wrap"><FaSearch /><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder={t('ابحثي باسم المنتج أو الكود…', 'Search by product name or SKU…')} aria-label={t('ابحثي عن منتج', 'Search products')} />{search && <button type="button" onClick={() => setSearch('')} aria-label={t('مسح البحث', 'Clear search')}><FaTimes /></button>}</div>
          <div className="catalog-filter-row"><div className="category-pills">{categories.map(category => <button type="button" key={category.id} onClick={() => setSelectedCategory(category.id)} className={`category-pill ${selectedCategory === category.id ? 'active' : ''}`}>{category.icon}<span>{category.label}</span></button>)}</div><span className="results-count">{t('يعرض', 'Showing')} <strong>{filteredProducts.length}</strong> {t('من', 'of')} {count} {t('منتج', 'items')}</span></div>
        </div>
      </section>
      <section className="catalog-results"><div className="page-shell">
        <AnimatePresence mode="wait">{filteredProducts.length ? <motion.div key={selectedCategory + search} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .2 }} className="catalog-grid">{filteredProducts.map((product, index) => <ProductCard key={product.sku} product={product} index={index} />)}</motion.div> : <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="catalog-empty"><span>♡</span><h3>{t('لم نعثر على منتجات مطابقة', 'No matching products found')}</h3><p>{t('جرّبي كلمة بحث أخرى أو اختاري تصنيفًا مختلفًا.', 'Try another search or choose a different category.')}</p><button type="button" className="button-primary" onClick={() => { setSearch(''); setSelectedCategory('all'); }}>{t('عرض كل المنتجات', 'Show all products')}</button></motion.div>}</AnimatePresence>
      </div></section>
      <section className="catalog-contact"><div className="page-shell catalog-contact-inner"><div><span className="section-kicker">{t('نحن هنا لمساعدتك', 'HERE TO HELP')}</span><h2>{t('وجدتِ ما أعجبك؟', 'Found something you love?')}</h2><p>{t('أرسلي استفسارك أو طلبك مباشرة إلى أسماء عبر واتساب.', 'Send your question or order directly to Asmaa on WhatsApp.')}</p></div><a href={`https://wa.me/${companyInfo.whatsappPhone}?text=${encodeURIComponent(t('مرحبًا أسماء، أريد الطلب من كتالوج Ecoway','Hello Asmaa, I would like to order from the Ecoway catalog'))}`} target="_blank" rel="noopener noreferrer" className="button-primary"><FaWhatsapp /> {t('اطلبي عبر واتساب', 'Order via WhatsApp')}</a></div></section>
    </div>
  );
}
