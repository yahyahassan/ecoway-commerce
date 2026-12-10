import { useLanguage } from '../context/LanguageContext';
import { companyInfo } from '../types';
import { FaWhatsapp, FaLeaf, FaHeart, FaGlobe, FaFacebookF } from 'react-icons/fa';
import { Link } from 'react-router-dom';

export default function Footer() {
  const { t } = useLanguage();
  const year = new Date().getFullYear();
  return (
    <footer className="site-footer">
      <div className="page-shell">
        <div className="footer-main">
          <div className="footer-brand"><Link to="/" className="brand-lockup footer-brand-lockup"><span className="brand-symbol"><FaLeaf /></span><span className="brand-name">Ecoway<small>{t('اختيارات تليق بكِ', 'A lovely way to care')}</small></span></Link><p>{t('منتجات مختارة لتفاصيل أجمل في منزلك ويومك. اكتشفي مجموعتنا وتواصلي معنا لاختيار ما يناسبك.', 'Thoughtful products for a lovelier home and everyday routine. Explore our collection and get in touch.')}</p></div>
          <div className="footer-links"><h4>{t('روابط سريعة', 'Quick links')}</h4><Link to="/">{t('الرئيسية', 'Home')}</Link><Link to="/catalog">{t('تصفحي المنتجات', 'Browse products')}</Link><a href={companyInfo.website} target="_blank" rel="noopener noreferrer"><FaGlobe /> {t('موقع Ecoway الرسمي', 'Official Ecoway website')}</a></div>
          <div className="footer-contact"><h4>{t('يسعدنا تواصلك', 'Let’s connect')}</h4><p>{t('للطلب والاستفسار، راسلينا مباشرة عبر واتساب.', 'For orders and questions, message us directly on WhatsApp.')}</p><a href={`https://wa.me/${companyInfo.whatsappPhone}`} target="_blank" rel="noopener noreferrer" className="footer-whatsapp"><FaWhatsapp /> {companyInfo.whatsappPhone}</a><a href={companyInfo.whatsappGroup} target="_blank" rel="noopener noreferrer" className="footer-whatsapp"><FaWhatsapp /> {t('انضمي إلى مجموعة واتساب', 'Join WhatsApp group')}</a><a href={companyInfo.facebookGroup} target="_blank" rel="noopener noreferrer" className="footer-facebook"><FaFacebookF /> {t('انضمي إلى مجموعة فيسبوك', 'Join Facebook group')}</a><small>{t('أسماء · مسؤولة البيع والتسويق', 'Asmaa · Sales & Marketing')}</small></div>
        </div>
        <div className="footer-bottom"><span>© {year} Ecoway. {t('جميع الحقوق محفوظة.', 'All rights reserved.')}</span><span>{t('صُمم بعناية', 'Made with care')} <FaHeart /></span></div>
      </div>
    </footer>
  );
}
