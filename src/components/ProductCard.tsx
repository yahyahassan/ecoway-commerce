import { motion } from 'framer-motion';
import { useLanguage } from '../context/LanguageContext';
import { FaWhatsapp, FaArrowLeft, FaArrowRight, FaEye } from 'react-icons/fa';
import { Link } from 'react-router-dom';
import { companyInfo } from '../types';
import { getCatalogGroup, getCatalogGroupLabel } from '../utils/catalog';

interface ProductCardProps {
  product: { name_ar?: string; name_en?: string; sku?: string; price?: string; category?: string; catalogGroup?: string; isActive?: boolean; images?: Array<{ url: string; alt: string; enabled?: boolean }>; };
  index: number;
}

export default function ProductCard({ product, index }: ProductCardProps) {
  const { t, language } = useLanguage();
  const visibleImages = (product.images || []).filter(image => image.enabled !== false);
  const price = !product.price || product.price === 'N/A' ? t('السعر عند التواصل', 'Ask for price') : `${product.price} ${t('جنيه', 'EGP')}`;
  const Arrow = language === 'ar' ? FaArrowLeft : FaArrowRight;
  const handleWhatsApp = (event: React.MouseEvent) => {
    event.stopPropagation(); event.preventDefault();
    const message = encodeURIComponent(`${t('مرحبًا، أريد الاستفسار عن','Hello, I would like to ask about')}: ${product.name_ar || product.name_en} (${product.sku || ''}) - ${t('السعر','Price')}: ${price}`);
    window.open(`https://wa.me/${companyInfo.whatsappPhone}?text=${message}`, '_blank', 'noopener,noreferrer');
  };
  if (product.isActive === false) return null;
  return (
    <motion.article initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * .035, .28), duration: .38 }} whileHover={{ y: -5 }} className="product-card">
      <Link to={`/product/${product.sku || 'detail'}`} className="product-image-link" aria-label={t('عرض تفاصيل المنتج','View product details')}>
        <span className="product-category-tag">{getCatalogGroupLabel(getCatalogGroup(product), language)}</span>
        {visibleImages.length ? <img src={visibleImages[0].url} alt={product.name_ar || product.name_en || 'Ecoway product'} loading="lazy" /> : <span className="product-image-fallback">♡</span>}
        <span className="product-view-hint"><FaEye /> {t('التفاصيل', 'Details')}</span>
      </Link>
      <div className="product-card-body">
        <div className="product-title-line"><h3>{language === 'ar' ? (product.name_ar || product.name_en) : (product.name_en || product.name_ar)}</h3><span className="product-sku">#{product.sku}</span></div>
        <div className="product-card-bottom"><strong className="product-price">{price}</strong><button type="button" onClick={handleWhatsApp} className="product-order-button" aria-label={t('اطلبي عبر واتساب','Order via WhatsApp')}><FaWhatsapp /><span>{t('اطلبي', 'Order')}</span><Arrow /></button></div>
      </div>
    </motion.article>
  );
}
