import { useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { FaWhatsapp, FaGlobe, FaBars, FaTimes, FaLeaf, FaArrowLeft, FaFacebookF } from 'react-icons/fa';
import { Link, NavLink } from 'react-router-dom';
import { companyInfo } from '../types';

export default function Header() {
  const { t, language, setLanguage } = useLanguage();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeMenu = () => setMobileMenuOpen(false);
  return (
    <header className="site-header">
      <div className="page-shell header-inner">
        <Link to="/" className="brand-lockup" onClick={closeMenu}><span className="brand-symbol"><FaLeaf /></span><span className="brand-name">Ecoway<small>{t('اختيارات تليق بكِ', 'A lovely way to care')}</small></span></Link>
        <nav className="desktop-nav" aria-label={t('التنقل الرئيسي', 'Main navigation')}>
          <NavLink to="/" end className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>{t('الرئيسية', 'Home')}</NavLink>
          <NavLink to="/catalog" className={({isActive}) => isActive ? 'nav-link active' : 'nav-link'}>{t('الكتالوج', 'Catalog')}</NavLink>
          <a href={companyInfo.website} target="_blank" rel="noopener noreferrer" className="nav-link">{t('موقع Ecoway', 'Ecoway website')} <FaGlobe /></a>
        </nav>
        <div className="header-actions">
          <button type="button" className="language-toggle" onClick={() => setLanguage(language === 'ar' ? 'en' : 'ar')} aria-label={t('Switch language', 'تغيير اللغة')}>{language === 'ar' ? 'EN' : 'عربي'}</button>
          <a className="header-order" href={`https://wa.me/${companyInfo.whatsappPhone}?text=${encodeURIComponent(t('مرحبًا، أريد الاستفسار عن منتجات Ecoway','Hello, I would like to ask about Ecoway products'))}`} target="_blank" rel="noopener noreferrer"><FaWhatsapp /><span>{t('اطلبي الآن', 'Order now')}</span></a>
          <button type="button" className="mobile-menu-toggle" onClick={() => setMobileMenuOpen(!mobileMenuOpen)} aria-label={mobileMenuOpen ? t('إغلاق القائمة', 'Close menu') : t('فتح القائمة', 'Open menu')}>{mobileMenuOpen ? <FaTimes /> : <FaBars />}</button>
        </div>
      </div>
      {mobileMenuOpen && <div className="mobile-nav"><NavLink to="/" end onClick={closeMenu}>{t('الرئيسية', 'Home')}</NavLink><NavLink to="/catalog" onClick={closeMenu}>{t('تصفحي الكتالوج', 'Browse catalog')}</NavLink><a href={companyInfo.whatsappGroup} target="_blank" rel="noopener noreferrer" onClick={closeMenu}>{t('انضمي إلى مجموعة واتساب', 'Join WhatsApp group')}</a><a href={companyInfo.facebookGroup} target="_blank" rel="noopener noreferrer" onClick={closeMenu}><FaFacebookF /> {t('انضمي إلى مجموعة فيسبوك', 'Join Facebook group')}</a><a href={companyInfo.website} target="_blank" rel="noopener noreferrer" onClick={closeMenu}>{t('موقع Ecoway الرسمي', 'Official Ecoway website')}</a></div>}
    </header>
  );
}
