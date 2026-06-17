import { Link } from 'react-router-dom'
import { AdminLayout } from '../../components/layout/AdminLayout.jsx'
import { useState } from 'react'

export default function AdminDashboardPage() {
  const [timePeriod, setTimePeriod] = useState('7-days')

  // Timeline events mock data
  const activityEvents = [
    {
      id: 1,
      title: 'طلب جديد رقم #89212',
      desc: "اشترت لوسيا فيردي سيروم 'الإشراق المذهب'",
      time: 'الآن',
      type: 'primary'
    },
    {
      id: 2,
      title: 'تنبيه المخزون',
      desc: "شمعة 'ليالي أمالفي' منخفضة في المخزون (بقي 5 قطع)",
      time: 'منذ 12 دقيقة',
      type: 'tertiary'
    },
    {
      id: 3,
      title: 'طلب جديد رقم #89211',
      desc: 'اشترى ماتيو روسي مجموعة هدايا العيد',
      time: 'منذ 45 دقيقة',
      type: 'primary'
    },
    {
      id: 4,
      title: 'تمت معالجة الدفعة',
      desc: 'تم تحويل € 14,200.00 إلى حساب الشركة',
      time: 'منذ ساعتين',
      type: 'secondary'
    }
  ]

  // Spotlight products
  const spotlightProducts = [
    {
      sku: 'ML-293',
      title: 'كريم أساس الحرير المضيء',
      price: '€ 68.00',
      status: 'متوفر',
      statusClass: 'status-available',
      actionText: 'مستويات المخزون',
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAm-ykBD9w7abcmVOnWd1erIv2C2xoGUoUeHYHazXW_jQWevQEavoL9MKSRMdUPxT7oLlpFXRggmUogoptnLerTWcFER36KuhHZFeI6wjfiAcNAztNwHJnpD5ATceQBQrAWl7fq02Wo9caGs4pBNiPvLK681nitqeS0vB_RqDbSkSb1po7D7XuRnAqKHTuQksSTCC5VZZabArD9VhcFQW_3upjQnchgkVLv8NeOkZqmGM7xYB7fsii7YNGK3UiCHQ_TUm2esaZuyOY'
    },
    {
      sku: 'ML-812',
      title: 'عطر أود فيلفيت',
      price: '€ 145.00',
      status: 'مخزون منخفض',
      statusClass: 'status-low',
      actionText: 'إعادة طلب المخزون',
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBm61FhdybFLFmBYf_1K-ej1cGdUSgUprLwyMLbfR-Q1A5P_tEJ4RiiABTZGvdWHKtFB0watoPuGGQFv8aMpP_3y4F_cNQVJBI_o2DZZ-7y0peF1x_SbnCivBFAjZGqcS7xg5yNKeQ0nC42AQDsfGXukJmoVwD1NwttmaB8vm-RdBNoqi8TLNRyUyX9WayV7HnEER61AwRUsWS_xfAINGIufFd9UAeQ3g3H-Jxtm3mDVreg5cbEfthCHw9aSONXZI81xtXhAQPPcfE'
    },
    {
      sku: 'ML-044',
      title: 'أحمر شفاه كرمسون فيلفيت',
      price: '€ 42.00',
      status: 'متوفر',
      statusClass: 'status-available',
      actionText: 'مستويات المخزون',
      imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBVWYaa5h_mSufbcPtUfLIpaLLXv61gsUBOhWOa2OCkdiXoyMiEEjsPaWSmLxFVnDaJh7wr8_oOQJfA2NZ0ePb3lfURUaKKiHZ6mn25I-tEEeIZkoxal4nECqLNUUYx_pabZBp6Go4JJe0v4YtqVB2eOdD1hg2UFNOvsBrntxmzEHiW3IO_mGQzyaA3SSGQDRoCD35FZApNGjCCsIypMud-CR2ylJFg4smHpbL8-UMFqG2re2eYPHa37c6PPims41iN06Lslha1YCE'
    }
  ]

  // Toggle or display data period on the chart
  const handlePeriodChange = (e) => {
    setTimePeriod(e.target.value)
  }

  return (
    <AdminLayout>
      {/* Header section */}
      <header className="dashboard-header">
        <div>
          <h2>نظرة عامة</h2>
          <p className="font-body-md text-on-surface-variant">مقاييس الأداء لشركة ميلانو لمستحضرات التجميل الفاخرة.</p>
        </div>
        <div className="header-actions">
          <div className="date-badge">
            <span className="material-symbols-outlined text-[20px]">calendar_today</span>
            <span>أكتوبر 2023 - اليوم</span>
          </div>
          <button className="export-btn" onClick={() => alert('تم بدء تصدير البيانات بنجاح.')}>
            تصدير البيانات
          </button>
        </div>
      </header>

      {/* Summary Statistics Grid */}
      <section className="metrics-grid-container">
        {/* Card 1: Total Sales */}
        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper sales-icon">
              <span className="material-symbols-outlined">payments</span>
            </div>
            <span className="trend-indicator">
              +12.5% <span className="material-symbols-outlined text-[16px] mr-1">arrow_upward</span>
            </span>
          </div>
          <p className="card-title">إجمالي المبيعات</p>
          <h3 className="card-value">€ 142,850.00</h3>
          <p className="card-footer-text">مقابل € 126,980.00 الشهر الماضي</p>
        </article>

        {/* Card 2: Total Orders */}
        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper orders-icon">
              <span className="material-symbols-outlined">shopping_bag</span>
            </div>
            <span className="trend-indicator">
              +8.2% <span className="material-symbols-outlined text-[16px] mr-1">arrow_upward</span>
            </span>
          </div>
          <p className="card-title">إجمالي الطلبات</p>
          <h3 className="card-value">1,422</h3>
          <p className="card-footer-text">قيد المعالجة: 48 طلباً</p>
        </article>

        {/* Card 3: Total Customers */}
        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper customers-icon">
              <span className="material-symbols-outlined">person_celebrate</span>
            </div>
            <span className="trend-indicator">
              +24.0% <span className="material-symbols-outlined text-[16px] mr-1">arrow_upward</span>
            </span>
          </div>
          <p className="card-title">إجمالي العملاء</p>
          <h3 className="card-value">8,940</h3>
          <p className="card-footer-text">112 تسجيل جديد اليوم</p>
        </article>

        {/* Card 4: Best Seller */}
        <article className="luxury-dashboard-card">
          <div className="card-top">
            <div className="icon-wrapper best-icon">
              <span className="material-symbols-outlined">auto_awesome</span>
            </div>
            <span className="trend-indicator highlight-badge">الأكثر رواجاً</span>
          </div>
          <p className="card-title">الأكثر مبيعاً</p>
          <h3 className="card-value">أود فيلفيت</h3>
          <p className="card-footer-text">فئة العطور - 452 وحدة</p>
        </article>
      </section>

      {/* Charts and Feed Section */}
      <section className="dashboard-details-grid">
        {/* Sales Performance Chart */}
        <div className="revenue-chart-card-wrapper">
          <div className="chart-header">
            <h4>تحليل الإيرادات</h4>
            <select 
              className="chart-select" 
              value={timePeriod} 
              onChange={handlePeriodChange}
            >
              <option value="7-days">آخر 7 أيام</option>
              <option value="30-days">آخر 30 يوماً</option>
              <option value="year">السنة الحالية</option>
            </select>
          </div>
          <div className="chart-canvas">
            {/* SVG line graph */}
            <svg preserveAspectRatio="none" viewBox="0 0 1000 200">
              <path 
                d="M0,180 Q100,160 200,170 T400,100 T600,120 T800,40 T1000,60 L1000,200 L0,200 Z" 
                fill="rgba(212, 175, 55, 0.05)"
              />
              <path 
                d="M0,180 Q100,160 200,170 T400,100 T600,120 T800,40 T1000,60" 
                fill="none" 
                stroke="#d4af37" 
                strokeWidth="3"
              />
              <circle 
                className="pulse-point" 
                cx="800" 
                cy="40" 
                fill="#d4af37" 
                r="6"
              />
            </svg>
            <div className="axis-labels">
              <span>الاثنين</span>
              <span>الثلاثاء</span>
              <span>الأربعاء</span>
              <span>الخميس</span>
              <span>الجمعة</span>
              <span>السبت</span>
              <span>الأحد</span>
            </div>
          </div>
          <div className="chart-legend">
            <div className="legend-item">
              <span className="dot" style={{ backgroundColor: 'var(--color-primary)' }}></span>
              <span>المبيعات عبر الإنترنت</span>
            </div>
            <div className="legend-item">
              <span className="dot" style={{ backgroundColor: 'var(--color-secondary)' }}></span>
              <span>شراكات التجزئة</span>
            </div>
          </div>
        </div>

        {/* Live Activity Feed */}
        <div className="live-activity-card-wrapper">
          <h4>النشاط المباشر</h4>
          <div className="timeline-feed">
            {activityEvents.map((event) => (
              <div className="timeline-item" key={event.id}>
                <div className="timeline-badge">
                  <span className={`badge-dot dot-${event.type}`}></span>
                  <span className="line"></span>
                </div>
                <div className="timeline-content">
                  <p className="item-title">{event.title}</p>
                  <p className="item-desc">{event.desc}</p>
                  <p className="item-time">{event.time}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="view-all-btn" onClick={() => alert('تحميل المزيد من الإشعارات...')}>
            عرض جميع الإشعارات
          </button>
        </div>
      </section>

      {/* Featured Products spotlight */}
      <section className="inventory-spotlight-section">
        <div className="spotlight-header">
          <h4>تسليط الضوء على المخزون</h4>
          <Link to="/admin/inventory" className="spotlight-link">
            إدارة المجموعة
          </Link>
        </div>
        <div className="spotlight-cards-grid">
          {spotlightProducts.map((prod) => (
            <article className="luxury-product-spotlight-card" key={prod.sku}>
              <div className="image-container">
                <img 
                  src={prod.imageUrl} 
                  alt={prod.title} 
                />
              </div>
              <div className="card-body">
                <div className="product-meta">
                  <span className={`stock-status-badge ${prod.statusClass}`}>{prod.status}</span>
                  <span className="product-sku">SKU: {prod.sku}</span>
                </div>
                <h5>{prod.title}</h5>
                <p className="product-price">{prod.price}</p>
                <div className="product-actions">
                  <button onClick={() => alert(`تعديل المنتج ${prod.sku}`)}>
                    تعديل المنتج
                  </button>
                  <button onClick={() => alert(`إدارة مخزون ${prod.sku}`)}>
                    {prod.actionText}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Footer Info */}
      <footer className="admin-footer-copyright">
        <p>© 2024 ميلانو لمستحضرات التجميل الفاخرة. جميع الحقوق محفوظة.</p>
        <div className="footer-links">
          <a href="#" onClick={(e) => { e.preventDefault(); alert('سياسة الخصوصية'); }}>سياسة الخصوصية</a>
          <a href="#" onClick={(e) => { e.preventDefault(); alert('بوابة الدعم'); }}>بوابة الدعم</a>
          <a href="#" onClick={(e) => { e.preventDefault(); alert('وثائق واجهة البرمجيات'); }}>وثائق واجهة البرمجيات</a>
        </div>
      </footer>
    </AdminLayout>
  )
}
