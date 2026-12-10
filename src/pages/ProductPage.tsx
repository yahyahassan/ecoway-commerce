import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import productsData from '../data/products.json';
import { companyInfo } from '../types';
import {
  FaWhatsapp, FaGlobe, FaArrowLeft, FaArrowRight, FaCheckCircle,
  FaLeaf, FaShieldAlt, FaTruck, FaTimes, FaExpand, FaFacebookF,
} from 'react-icons/fa';
import ProductCard from '../components/ProductCard';
import { getCatalogGroup, getCatalogGroupLabel } from '../utils/catalog';

export default function ProductPage() {
  const { t, language } = useLanguage();
  const { sku } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState<any>(null);
  const [currentImage, setCurrentImage] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const isArabic = language === 'ar';
  const BackArrow = isArabic ? FaArrowRight : FaArrowLeft;

  useEffect(() => {
    const found = productsData.products.find(p => p.sku === sku && (p as any).isActive !== false);
    if (found) {
      setProduct(found);
      setCurrentImage(0);
    } else {
      navigate('/catalog');
    }
  }, [sku, navigate]);

  useEffect(() => {
    if (!showModal) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setShowModal(false);
      if (event.key === 'ArrowRight') setCurrentImage(index => (index + 1) % images.length);
      if (event.key === 'ArrowLeft') setCurrentImage(index => (index - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  });

  if (!product) return null;

  const visibleImages = (product.images || []).filter((image: any) => image.enabled !== false);
  const images = visibleImages.length > 0
    ? visibleImages
    : [{ url: 'https://via.placeholder.com/600x600?text=No+Image', alt: product.name_en || 'Ecoway product' }];

  const formatPrice = (price: string) => {
    if (!price || price === 'N/A') return t('السعر عند التواصل', 'Ask for price');
    return `${price} ${t('جنيه', 'EGP')}`;
  };

  const handleWhatsApp = () => {
    const msg = encodeURIComponent(
      `${t('مرحباً، أود طلب', 'Hi, I want to order')}: ${product.name_ar || product.name_en} (${product.sku}) - ${t('السعر', 'Price')}: ${formatPrice(product.price)}`
    );
    window.open(`https://wa.me/${companyInfo.whatsappPhone}?text=${msg}`, '_blank', 'noopener,noreferrer');
  };

  const handleGroup = () => window.open(companyInfo.whatsappGroup, '_blank', 'noopener,noreferrer');
  const handleFacebookGroup = () => window.open(companyInfo.facebookGroup, '_blank', 'noopener,noreferrer');

  const sections = [
    { key: 'description', icon: '✿', label: t('نبذة عن المنتج', 'About the Product'), en: product.description_en, ar: product.description_ar },
    { key: 'areas', icon: '✧', label: t('مناطق الاستخدام', 'Areas of Use'), en: product.areas_en, ar: product.areas_ar },
    { key: 'details', icon: '❀', label: t('التفاصيل والمكونات', 'Details & Composition'), en: product.details_en, ar: product.details_ar },
    { key: 'care', icon: '♡', label: t('تعليمات العناية', 'Care Instructions'), en: product.care_en, ar: product.care_ar },
  ].filter(section => section.en || section.ar);

  const relatedProducts = productsData.products
    .filter(p => p.category === product.category && p.sku !== product.sku && (p as any).isActive !== false)
    .slice(0, 4);

  return (
    <main className="product-detail-page">
      <div className="product-detail-shell">
        <nav className="product-breadcrumb" aria-label={t('مسار التنقل', 'Breadcrumb')}>
          <Link to="/">{t('الرئيسية', 'Home')}</Link>
          <span>/</span>
          <Link to="/catalog">{t('الكتالوج', 'Catalog')}</Link>
          <span>/</span>
          <span className="current">{product.name_ar || product.name_en}</span>
        </nav>

        <section className="product-showcase">
          <motion.div
            className="product-gallery"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .45 }}
          >
            <div className="product-gallery-frame">
              <span className="product-gallery-flower" aria-hidden="true">✿</span>
              <span className="product-gallery-category">{getCatalogGroupLabel(getCatalogGroup(product), language)}</span>
              <AnimatePresence mode="wait">
                <motion.img
                  key={currentImage + images[currentImage].url}
                  src={images[currentImage].url}
                  alt={images[currentImage].alt || product.name_ar || product.name_en}
                  className="product-main-image"
                  initial={{ opacity: 0, scale: .97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: .25 }}
                  onClick={() => setShowModal(true)}
                />
              </AnimatePresence>
              <button className="product-zoom-button" type="button" onClick={() => setShowModal(true)}>
                <FaExpand /> {t('عرض مكبّر', 'View larger')}
              </button>
              {images.length > 1 && (
                <div className="product-image-counter">{currentImage + 1} / {images.length}</div>
              )}
            </div>

            {images.length > 1 && (
              <div className="product-thumbnails" aria-label={t('صور المنتج', 'Product images')}>
                {images.map((image: any, index: number) => (
                  <button
                    type="button"
                    key={`${image.url}-${index}`}
                    onClick={() => setCurrentImage(index)}
                    className={`product-thumbnail ${index === currentImage ? 'active' : ''}`}
                    aria-label={t(`الصورة ${index + 1}`, `Image ${index + 1}`)}
                    aria-pressed={index === currentImage}
                  >
                    <img src={image.url} alt={image.alt || ''} loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          <motion.div
            className="product-summary"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: .5, delay: .08 }}
          >
            <span className="section-kicker"><span>✿</span> ECOWAY COLLECTION</span>
            <span className="product-summary-category">{getCatalogGroupLabel(getCatalogGroup(product), language)}</span>
            <h1>{isArabic ? (product.name_ar || product.name_en) : (product.name_en || product.name_ar)}</h1>
            {product.name_ar && product.name_en && (
              <p className="product-english-name">{isArabic ? product.name_en : product.name_ar}</p>
            )}
            <div className="product-reference-row">
              <span><FaCheckCircle /> SKU: {product.sku}</span>
              <span className="product-reference-divider" />
              <span>{t('منتج من مجموعة Ecoway', 'An Ecoway collection product')}</span>
            </div>

            <div className="product-metrics">
              {[
                ['PV', product.pv],
                ['CU', product.cu],
                ['GFT', product.gft],
              ].map(([label, value]) => (
                <div className="product-metric" key={label}>
                  <strong>{value || '—'}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>

            <div className="product-purchase-card">
              <div className="product-price-label">{t('سعر المنتج', 'Product price')}</div>
              <div className="product-price-value">{formatPrice(product.price)}</div>
              <p>{t('للاستفسار عن التوافر أو تفاصيل الطلب، تواصلي معنا مباشرة.', 'Contact us directly for availability and ordering details.')}</p>
              <button type="button" onClick={handleWhatsApp} className="product-whatsapp-button">
                <FaWhatsapp /> {t('اطلبي هذا المنتج عبر واتساب', 'Order this product on WhatsApp')}
              </button>
              <button type="button" onClick={handleGroup} className="product-group-button">
                <FaWhatsapp /> {t('انضمي إلى مجموعة واتساب', 'Join WhatsApp group')}
              </button>
              <button type="button" onClick={handleFacebookGroup} className="product-facebook-button">
                <FaFacebookF /> {t('انضمي إلى مجموعة فيسبوك', 'Join Facebook group')}
              </button>
            </div>

            <div className="product-service-points">
              <div><FaLeaf /><span>{t('اختيارات للعناية اليومية', 'Everyday care essentials')}</span></div>
              <div><FaShieldAlt /><span>{t('اهتمام بالجودة والتفاصيل', 'Quality and detail focused')}</span></div>
              <div><FaTruck /><span>{t('تواصلي لمعرفة تفاصيل التوصيل', 'Contact us about delivery')}</span></div>
            </div>

            <div className="product-asmaa-signature">
              <span className="product-signature-mark">A</span>
              <span>
                <strong>{t('بإشراف أسماء', 'Curated by Asmaa')}</strong>
                <small>{t('مسؤولة البيع والتسويق لمنتجات Ecoway', 'Ecoway Sales & Marketing Representative')}</small>
              </span>
            </div>
          </motion.div>
        </section>

        {sections.length > 0 && (
          <section className="product-information">
            <div className="product-section-heading">
              <span className="section-kicker">THE DETAILS</span>
              <h2>{t('كل ما تودين معرفته عن المنتج', 'Everything About This Product')}</h2>
              <p>{t('تفاصيل المنتج ومعلوماته في مكان واحد.', 'Product information and useful details, all in one place.')}</p>
            </div>
            <div className="product-information-grid">
              {sections.map((section, index) => (
                <motion.article
                  key={section.key}
                  className="product-information-card"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: .15 }}
                  transition={{ duration: .35, delay: index * .06 }}
                >
                  <div className="product-information-title">
                    <span>{section.icon}</span>
                    <h3>{section.label}</h3>
                  </div>
                  <div className="product-bilingual-grid">
                    <div>
                      <span className="product-language-label">{t('بالعربية', 'Arabic')}</span>
                      <p>{section.ar || t('غير متوفر حاليًا', 'Not available')}</p>
                    </div>
                    <div>
                      <span className="product-language-label">English</span>
                      <p dir="ltr">{section.en || t('غير متوفر حاليًا', 'Not available')}</p>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          </section>
        )}

        {relatedProducts.length > 0 && (
          <section className="product-related-section">
            <div className="product-section-heading product-related-heading">
              <span className="section-kicker">YOU MAY ALSO LOVE</span>
              <h2>{t('قد يعجبك أيضًا', 'You May Also Like')}</h2>
              <p>{t('اكتشفي المزيد من منتجات المجموعة.', 'Discover more products from this collection.')}</p>
            </div>
            <div className="product-related-grid">
              {relatedProducts.map((item, index) => (
                <ProductCard key={item.sku} product={item} index={index} />
              ))}
            </div>
          </section>
        )}
      </div>

      <AnimatePresence>
        {showModal && (
          <motion.div
            className="product-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={t('عرض صورة المنتج', 'Product image viewer')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowModal(false)}
          >
            <button type="button" className="product-lightbox-close" onClick={() => setShowModal(false)} aria-label={t('إغلاق', 'Close')}>
              <FaTimes />
            </button>
            <img src={images[currentImage].url} alt={images[currentImage].alt || product.name_ar || product.name_en} onClick={event => event.stopPropagation()} />
            {images.length > 1 && (
              <div className="product-lightbox-controls" onClick={event => event.stopPropagation()}>
                <button type="button" onClick={() => setCurrentImage(index => (index - 1 + images.length) % images.length)} aria-label={t('الصورة السابقة', 'Previous image')}><FaArrowRight /></button>
                <span>{currentImage + 1} / {images.length}</span>
                <button type="button" onClick={() => setCurrentImage(index => (index + 1) % images.length)} aria-label={t('الصورة التالية', 'Next image')}><FaArrowLeft /></button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}
