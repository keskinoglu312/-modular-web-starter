/**
 * CENTRAL SITE CONFIGURATION
 * Edit brand info, currency, promo codes, and products here without touching app logic.
 */
window.SITE_CONFIG = {
  brandName: 'NovaKit Store',
  heroBadge: 'Modüler Web Paketi · CSS-First Mimari',
  heroTitle: 'Sadece CSS dosyasını değiştirerek tüm siteyi baştan tasarla.',
  heroSubtitle:
    'Katalog, sepet yönetimi ve Demo / Stripe / iyzico ödeme altyapısı hazır gelir. Klonla, theme.css ile markana uyarla ve yayına al.',
  currencySymbol: '₺',
  currencyCode: 'TRY',
  promoCodes: {
    INDIRIM10: 0.1,
    WELCOME20: 0.2,
  },
  products: [
    {
      id: 'kit-ui-pro',
      name: 'SaaS UI Tasarım Sistemi',
      category: 'Tema',
      price: 490,
      icon: '🎨',
      description: '50+ responsive bileşen ve CSS token altyapısı.',
    },
    {
      id: 'kit-ecom-core',
      name: 'E-Ticaret Ödeme Modülü',
      category: 'Ödeme',
      price: 890,
      icon: '💳',
      description: 'Stripe & iyzico adaptörlü hazır ödeme akışı.',
    },
    {
      id: 'kit-qa-suite',
      name: 'Playwright Otomasyon Paketi',
      category: 'Otomasyon',
      price: 650,
      icon: '🎭',
      description: 'Sepet ve ödeme akışları için E2E test şablonları.',
    },
    {
      id: 'kit-api-bridge',
      name: 'REST Webhook Köprüsü',
      category: 'Ödeme',
      price: 540,
      icon: '🔌',
      description: 'Ödeme doğrulama ve sipariş webhook sunucusu.',
    },
    {
      id: 'kit-dark-pack',
      name: 'Midnight Neon CSS Paketi',
      category: 'Tema',
      price: 290,
      icon: '🌙',
      description: 'Tek satırda aktif edilebilen koyu tema paketi.',
    },
    {
      id: 'kit-ci-pipeline',
      name: 'CI/CD Deploy Şablonu',
      category: 'Otomasyon',
      price: 390,
      icon: '🚀',
      description: 'GitHub Actions test & otomatik yayın hattı.',
    },
  ],
};
