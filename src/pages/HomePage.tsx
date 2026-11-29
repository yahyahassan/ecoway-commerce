import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FaArrowLeft, FaArrowRight, FaGift, FaHeart, FaLeaf, FaWhatsapp, FaStar } from 'react-icons/fa';
import { useLanguage } from '../context/LanguageContext';
import productsData from '../data/products.json';
import ProductCard from '../components/ProductCard';
import { companyInfo } from '../types';
import { getCatalogGroup } from '../utils/catalog';

export default function HomePage() {
  const { t, language } = useLanguage();
  const isArabic = language === 'ar';
  const activeProducts = productsData.products.filter(product => (product as any).isActive !== false);
  const featuredProducts = activeProducts.slice(0, 8);
  const heroProduct = activeProducts.find(product => (product as any).images?.some((image: any) => image.enabled !== false && image.url));
  const heroImage = (heroProduct as any)?.images?.find((image: any) => image.enabled !== false && image.url);
  const groups = [
    { id: 'general-cleaning', title: t('النظافة العامة', 'Home & Cleaning'), description: t('لمسة انتعاش ونظافة لكل ركن في منزلك', 'Freshness and care for every corner of your home'), icon: <FaLeaf />, tint: 'rose' },
    { id: 'personal-care', title: t('العناية الشخصية', 'Personal Care'), description: t('اختيارات تمنحك عناية واهتمامًا كل يوم', 'Feel-good essentials for your daily routine'), icon: <FaHeart />, tint: 'lilac' },
    { id: 'gifts', title: t('الهدايا', 'Gifts'), description: t('أفكار لطيفة لتفاصيل ومناسبات أجمل', 'Thoughtful picks for lovely moments'), icon: <FaGift />, tint: 'peach' },
  ];
  const groupCounts = groups.map(group => ({ ...group, count: activeProducts.filter(product => getCatalogGroup(product as any) === group.id).length }));
  const Arrow = isArabic ? FaArrowLeft : FaArrowRight;

  return (
    <div className="ec-home">
      <section className="home-hero">
        <div className="hero-glow hero-glow-one" />
        <div className="hero-glow hero-glow-two" />
        <div className="page-shell hero-layout">
          <motion.div className="hero-copy" initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65 }}>
            <span className="eyebrow"><FaStar /> {t('اختيارات بعناية… لتفاصيل أجمل', 'Thoughtfully chosen for a lovelier everyday')}</span>
            <h1>{t('جمالك وراحة بيتك،', 'A little more beauty,')}<br /><span>{t('في تفاصيل تستحقينها', 'in every detail.')}</span></h1>
            <p className="hero-description">{t('اكتشفي عالم Ecoway من منتجات النظافة والعناية الشخصية والهدايا، واختاري ما يناسبك بكل سهولة.', 'Explore Ecoway essentials for home care, personal care and gifting — and find the little things that make a difference.')}</p>
            <div className="hero-actions">
              <Link to="/catalog" className="button-primary">{t('تصفحي الكتالوج', 'Explore the collection')} <Arrow /></Link>
              <a className="button-soft" href={`https://wa.me/${companyInfo.whatsappPhone}?text=${encodeURIComponent(t('مرحبًا أسماء، أريد الاستفسار عن منتجات Ecoway','Hello Asmaa, I would like to ask about Ecoway products'))}`} target="_blank" rel="noopener noreferrer"><FaWhatsapp /> {t('تواصلي معنا', 'Talk to us')}</a>
            </div>
            <div className="hero-signature"><span className="signature-mark">A</span><span><strong>{t('بإشراف أسماء', 'Curated by Asmaa')}</strong><small>{t('مسؤولة البيع والتسويق لمنتجات Ecoway', 'Sales & Marketing Representative · Ecoway')}</small></span></div>
          </motion.div>
          <motion.div className="hero-visual" initial={{ opacity: 0, scale: .94, y: 18 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: .8, delay: .12 }}>
            <div className="hero-photo-frame">
              <div className="hero-photo-halo" />
              {heroImage?.url ? <img className="hero-product-image" src={heroImage.url} alt={heroProduct?.name_ar || heroProduct?.name_en || 'Ecoway'} /> : <div className="hero-fallback"><FaLeaf /></div>}
              <div className="hero-photo-caption"><span>{t('اختيارات Ecoway', 'The Ecoway edit')}</span><strong>{t('اهتمام بكل تفصيلة', 'Care in every detail')}</strong></div>
            </div>
            <div className="floating-note note-top"><FaHeart /><span>{t('لأنك تستحقين الأفضل', 'A little something for you')}</span></div>
            <div className="floating-note note-bottom"><FaLeaf /><span>{t('منزلك • عنايتك • هداياك', 'Home • Care • Gifts')}</span></div>
            <span className="hero-sparkle sparkle-one">✦</span><span className="hero-sparkle sparkle-two">✧</span>
          </motion.div>
        </div>
        <div className="hero-bottom-curve" />
      </section>

      <section className="trust-strip">
        <div className="page-shell trust-grid">
          <div><span className="trust-icon"><FaHeart /></span><span><strong>{t('اختيارات متنوعة', 'A thoughtful range')}</strong><small>{t('لبيتك وعنايتك وهداياك', 'For home, care and gifting')}</small></span></div>
          <div><span className="trust-icon"><FaWhatsapp /></span><span><strong>{t('طلب سهل ومباشر', 'Easy ordering')}</strong><small>{t('نتواصل معك عبر واتساب', 'Order directly via WhatsApp')}</small></span></div>
          <div><span className="trust-icon"><FaGift /></span><span><strong>{t('تفاصيل تسعدك', 'Little things you love')}</strong><small>{t('اكتشفي مجموعتنا باستمرار', 'Discover the collection')}</small></span></div>
        </div>
      </section>

      <section className="section-block category-section">
        <div className="page-shell">
          <div className="section-heading">
            <div><span className="section-kicker">{t('تسوقي حسب اهتمامك', 'FIND YOUR FAVORITES')}</span><h2>{t('عالمك… على ذوقك', 'A collection for every you')}</h2><p>{t('ثلاث مجموعات، والكثير من التفاصيل الجميلة لتكتشفيها.', 'Three curated collections, each with lovely details to discover.')}</p></div>
            <Link to="/catalog" className="text-link">{t('كل المنتجات', 'All products')} <Arrow /></Link>
          </div>
          <div className="category-cards">
            {groupCounts.map((group, index) => <motion.div key={group.id} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .08 }}>
              <Link to="/catalog" className={`category-card category-${group.tint}`}>
                <span className="category-icon">{group.icon}</span><span className="category-count">{group.count} {t('منتج', 'items')}</span>
                <strong>{group.title}</strong><p>{group.description}</p><span className="category-link">{t('اكتشفي المجموعة', 'Explore collection')} <Arrow /></span>
                <span className="category-decoration">✿</span>
              </Link>
            </motion.div>)}
          </div>
        </div>
      </section>

      <section className="section-block featured-section">
        <div className="page-shell">
          <div className="section-heading">
            <div><span className="section-kicker">{t('مختارة لكِ', 'JUST FOR YOU')}</span><h2>{t('منتجات تستحق التجربة', 'Lovely finds to explore')}</h2><p>{t('تصفحي مجموعة من منتجاتنا واختاري ما يناسب احتياجاتك.', 'Browse a selection from our collection and find what suits you.')}</p></div>
            <Link to="/catalog" className="text-link">{t('عرض الكتالوج كاملًا', 'View full catalog')} <Arrow /></Link>
          </div>
          <div className="featured-grid">{featuredProducts.map((product, index) => <ProductCard key={product.sku} product={product} index={index} />)}</div>
        </div>
      </section>

      <section className="section-block asmaa-section">
        <div className="page-shell">
          <div className="asmaa-card">
            <div className="asmaa-flower">✿</div>
            <div className="asmaa-copy"><span className="section-kicker">{t('يسعدني تواصلك', 'A NOTE FROM ASMAA')}</span><h2>{t('اختيارك يبدأ من هنا', 'Your next favorite starts here')}</h2><p>{t('أنا أسماء، مسؤولة البيع والتسويق لمنتجات Ecoway. يسعدني مساعدتك في التعرف على المنتجات واختيار الأنسب لكِ.', 'I’m Asmaa, responsible for sales and marketing of Ecoway products. I’d be happy to help you explore the collection and choose what suits you.')}</p><a href={`https://wa.me/${companyInfo.whatsappPhone}?text=${encodeURIComponent(t('مرحبًا أسماء، أريد معرفة المزيد عن منتجات Ecoway','Hello Asmaa, I would like to know more about Ecoway products'))}`} target="_blank" rel="noopener noreferrer" className="button-primary">{t('تواصلي مع أسماء', 'Message Asmaa')} <FaWhatsapp /></a></div>
            <div className="asmaa-monogram">A<span>Ecoway</span></div>
          </div>
        </div>
      </section>
    </div>
  );
}
