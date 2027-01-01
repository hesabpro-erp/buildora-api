/* Buildora AI — static catalogues used by the marketing site and the app. */

window.DATA = (function () {

  var PROJECT_TYPES = [
    { id: 'website', en: 'Website', ar: 'موقع', descEn: 'Marketing site with pages and forms', descAr: 'موقع تعريفي بصفحات ونماذج', icon: 'globe' },
    { id: 'store', en: 'Online store', ar: 'متجر إلكتروني', descEn: 'Products, cart, checkout', descAr: 'منتجات وسلة ودفع', icon: 'bag' },
    { id: 'saas', en: 'SaaS app', ar: 'تطبيق SaaS', descEn: 'Auth, dashboard, billing', descAr: 'تسجيل وداشبورد واشتراكات', icon: 'layers' },
    { id: 'dashboard', en: 'Admin dashboard', ar: 'لوحة تحكم', descEn: 'Internal tools and reports', descAr: 'أدوات داخلية وتقارير', icon: 'grid' },
    { id: 'booking', en: 'Booking system', ar: 'نظام حجوزات', descEn: 'Calendar, slots, reminders', descAr: 'تقويم ومواعيد وتذكيرات', icon: 'calendar' },
    { id: 'crm', en: 'CRM', ar: 'إدارة عملاء', descEn: 'Leads, pipeline, follow-ups', descAr: 'عملاء وفرص ومتابعة', icon: 'users' },
    { id: 'erp', en: 'ERP', ar: 'ERP', descEn: 'Inventory, invoices, staff', descAr: 'مخزون وفواتير وموظفين', icon: 'box' },
    { id: 'mobile', en: 'Mobile app', ar: 'تطبيق موبايل', descEn: 'Flutter, Android and iOS', descAr: 'Flutter لأندرويد وiOS', icon: 'phone' }
  ];

  var TEMPLATES = [
    { id: 'tpl-atelier', name: { en: 'Atelier Store', ar: 'متجر أتيليه' }, cat: 'store', stack: 'Next.js + Prisma', plan: 'free', uses: 1284, rating: 4.9, accent: '#D4AF5F', desc: { en: 'Fashion storefront with size guides, wishlists and Tabby installments.', ar: 'متجر أزياء مع دليل مقاسات ومفضلة وتقسيط تابي.' } },
    { id: 'tpl-clinic', name: { en: 'Clinic Bookings', ar: 'حجوزات عيادة' }, cat: 'booking', stack: 'Next.js + Postgres', plan: 'free', uses: 967, rating: 4.8, accent: '#2F6CA8', desc: { en: 'Doctor schedules, slot booking and WhatsApp reminders.', ar: 'جداول أطباء وحجز مواعيد وتذكير واتساب.' } },
    { id: 'tpl-launch', name: { en: 'Product Launch', ar: 'إطلاق منتج' }, cat: 'website', stack: 'Next.js + Tailwind', plan: 'free', uses: 2140, rating: 4.7, accent: '#0A1628', desc: { en: 'One-page launch site with waitlist capture and countdown.', ar: 'صفحة إطلاق واحدة مع قائمة انتظار وعدّاد.' } },
    { id: 'tpl-menu', name: { en: 'Restaurant Menu', ar: 'منيو مطعم' }, cat: 'website', stack: 'Next.js + R2', plan: 'free', uses: 1543, rating: 4.8, accent: '#B4453A', desc: { en: 'Bilingual menu with categories, photos and WhatsApp orders.', ar: 'منيو بلغتين مع أقسام وصور وطلبات واتساب.' } },
    { id: 'tpl-school', name: { en: 'Course Platform', ar: 'منصة كورسات' }, cat: 'education', stack: 'Next.js + Stripe', plan: 'pro', uses: 712, rating: 4.9, accent: '#2E8B67', desc: { en: 'Lessons, progress tracking and paid enrollment.', ar: 'دروس ومتابعة تقدم وتسجيل مدفوع.' } },
    { id: 'tpl-crm', name: { en: 'Sales CRM', ar: 'CRM مبيعات' }, cat: 'crm', stack: 'NestJS + React', plan: 'pro', uses: 486, rating: 4.6, accent: '#7657F6', desc: { en: 'Pipeline board, activity log and follow-up tasks.', ar: 'لوحة مراحل العملاء وسجل نشاط ومهام متابعة.' } },
    { id: 'tpl-inventory', name: { en: 'Inventory & Invoices', ar: 'مخزون وفواتير' }, cat: 'erp', stack: 'NestJS + Postgres', plan: 'pro', uses: 358, rating: 4.7, accent: '#B7791F', desc: { en: 'Stock levels, purchase orders and VAT invoices.', ar: 'أرصدة مخزون وأوامر شراء وفواتير ضريبية.' } },
    { id: 'tpl-portfolio', name: { en: 'Studio Portfolio', ar: 'بورتفوليو استوديو' }, cat: 'portfolio', stack: 'Astro', plan: 'free', uses: 1890, rating: 4.8, accent: '#12243D', desc: { en: 'Case-study grid with image gallery and contact form.', ar: 'شبكة أعمال مع معرض صور ونموذج تواصل.' } },
    { id: 'tpl-saas', name: { en: 'SaaS Starter', ar: 'بداية SaaS' }, cat: 'saas', stack: 'Next.js + Prisma', plan: 'pro', uses: 634, rating: 4.9, accent: '#2F6CA8', desc: { en: 'Auth, teams, plans and a billing portal wired to Paymob.', ar: 'تسجيل وفرق وخطط وبوابة فواتير مربوطة ببايموب.' } },
    { id: 'tpl-flutter', name: { en: 'Flutter Shop App', ar: 'تطبيق متجر Flutter' }, cat: 'mobile', stack: 'Flutter + Dart', plan: 'pro', uses: 291, rating: 4.6, accent: '#25D366', desc: { en: 'Catalog, cart and push notifications for Android and iOS.', ar: 'كتالوج وسلة وإشعارات لأندرويد وiOS.' } },
    { id: 'tpl-clinicapp', name: { en: 'Clinic Companion', ar: 'رفيق العيادة' }, cat: 'mobile', stack: 'Flutter + Dart', plan: 'pro', uses: 174, rating: 4.5, accent: '#2E8B67', desc: { en: 'Appointments, prescriptions and reminders in one app.', ar: 'مواعيد وروشتات وتذكيرات في تطبيق واحد.' } },
    { id: 'tpl-market', name: { en: 'Local Marketplace', ar: 'سوق محلي' }, cat: 'marketplace', stack: 'Next.js + Postgres', plan: 'pro', uses: 408, rating: 4.7, accent: '#D4AF5F', desc: { en: 'Vendors, listings, orders and commission payouts.', ar: 'بائعين وإعلانات وطلبات وعمولات.' } }
  ];

  var TEMPLATE_CATS = [
    { id: 'all', en: 'All templates', ar: 'كل القوالب' },
    { id: 'store', en: 'Stores', ar: 'متاجر' },
    { id: 'website', en: 'Websites', ar: 'مواقع' },
    { id: 'booking', en: 'Booking', ar: 'حجوزات' },
    { id: 'saas', en: 'SaaS', ar: 'SaaS' },
    { id: 'crm', en: 'CRM', ar: 'CRM' },
    { id: 'erp', en: 'ERP', ar: 'ERP' },
    { id: 'education', en: 'Education', ar: 'تعليم' },
    { id: 'portfolio', en: 'Portfolio', ar: 'بورتفوليو' },
    { id: 'marketplace', en: 'Marketplace', ar: 'سوق' },
    { id: 'mobile', en: 'Mobile', ar: 'موبايل' }
  ];

  var INTEGRATION_CATS = [
    { id: 'all', en: 'All', ar: 'الكل' },
    { id: 'payments', en: 'Payments', ar: 'المدفوعات' },
    { id: 'messaging', en: 'Messaging', ar: 'الرسائل' },
    { id: 'dev', en: 'Development', ar: 'التطوير' },
    { id: 'storage', en: 'Storage', ar: 'التخزين' },
    { id: 'automation', en: 'Automation', ar: 'الأتمتة' },
    { id: 'other', en: 'Other', ar: 'أخرى' }
  ];

  var INTEGRATIONS = [
    { id: 'paymob', name: 'Paymob', cat: 'payments', mark: 'PM', region: 'EG', status: 'connected', desc: { en: 'Cards, wallets and Fawry pay in Egypt.', ar: 'بطاقات ومحافظ ودفع فوري في مصر.' }, fields: [{ k: 'api_key', label: 'API key', type: 'password' }, { k: 'integration_id', label: 'Integration ID', type: 'text' }, { k: 'hmac', label: 'HMAC secret', type: 'password' }] },
    { id: 'stripe', name: 'Stripe', cat: 'payments', mark: 'ST', region: 'Global', status: 'available', desc: { en: 'Global cards, Apple Pay and subscriptions.', ar: 'بطاقات عالمية وApple Pay واشتراكات.' }, fields: [{ k: 'secret_key', label: 'Secret key', type: 'password' }, { k: 'webhook_secret', label: 'Webhook secret', type: 'password' }] },
    { id: 'paypal', name: 'PayPal', cat: 'payments', mark: 'PP', region: 'Global', status: 'available', desc: { en: 'PayPal checkout and payouts.', ar: 'الدفع والتحويل عبر باي بال.' }, fields: [{ k: 'client_id', label: 'Client ID', type: 'text' }, { k: 'secret', label: 'Secret', type: 'password' }] },
    { id: 'fawry', name: 'Fawry', cat: 'payments', mark: 'FW', region: 'EG', status: 'available', desc: { en: 'Cash collection codes across Egypt.', ar: 'أكواد دفع كاش في كل مصر.' }, fields: [{ k: 'merchant_code', label: 'Merchant code', type: 'text' }, { k: 'security_key', label: 'Security key', type: 'password' }] },
    { id: 'moyasar', name: 'Moyasar', cat: 'payments', mark: 'MY', region: 'SA', status: 'available', desc: { en: 'Mada, Visa and Apple Pay in Saudi Arabia.', ar: 'مدى وفيزا وApple Pay في السعودية.' }, fields: [{ k: 'publishable_key', label: 'Publishable key', type: 'text' }, { k: 'secret_key', label: 'Secret key', type: 'password' }] },
    { id: 'tap', name: 'Tap Payments', cat: 'payments', mark: 'TP', region: 'GCC', status: 'available', desc: { en: 'One checkout for the Gulf and MENA.', ar: 'دفع موحّد للخليج والشرق الأوسط.' }, fields: [{ k: 'secret_key', label: 'Secret key', type: 'password' }] },
    { id: 'paytabs', name: 'PayTabs', cat: 'payments', mark: 'PT', region: 'MENA', status: 'available', desc: { en: 'Card payments with local acquiring.', ar: 'مدفوعات بالبطاقة مع تحصيل محلي.' }, fields: [{ k: 'profile_id', label: 'Profile ID', type: 'text' }, { k: 'server_key', label: 'Server key', type: 'password' }] },
    { id: 'whatsapp', name: 'WhatsApp Cloud API', cat: 'messaging', mark: 'WA', region: 'Global', status: 'connected', desc: { en: 'Order alerts, booking confirmations and a chat button.', ar: 'تنبيهات طلبات وتأكيد حجوزات وزر محادثة.' }, fields: [{ k: 'phone_id', label: 'Phone number ID', type: 'text' }, { k: 'token', label: 'Permanent token', type: 'password' }] },
    { id: 'telegram', name: 'Telegram', cat: 'messaging', mark: 'TG', region: 'Global', status: 'available', desc: { en: 'Bot messages and admin alerts.', ar: 'رسائل بوت وتنبيهات للإدارة.' }, fields: [{ k: 'bot_token', label: 'Bot token', type: 'password' }, { k: 'chat_id', label: 'Default chat ID', type: 'text' }] },
    { id: 'email', name: 'Transactional Email', cat: 'messaging', mark: 'EM', region: 'Global', status: 'connected', desc: { en: 'Receipts, password resets and digests.', ar: 'إيصالات واستعادة كلمة المرور وملخصات.' }, fields: [{ k: 'api_key', label: 'API key', type: 'password' }, { k: 'from', label: 'From address', type: 'email' }] },
    { id: 'sms', name: 'SMS Gateway', cat: 'messaging', mark: 'SMS', region: 'EG', status: 'available', desc: { en: 'Delivery and OTP messages by SMS.', ar: 'رسائل توصيل وأكواد تحقق عبر SMS.' }, fields: [{ k: 'account_sid', label: 'Account SID', type: 'text' }, { k: 'auth_token', label: 'Auth token', type: 'password' }] },
    { id: 'github', name: 'GitHub', cat: 'dev', mark: 'GH', region: 'Global', status: 'connected', desc: { en: 'Push generated source to a repository.', ar: 'دفع الكود المولّد إلى مستودع.' }, fields: [{ k: 'token', label: 'Personal access token', type: 'password' }, { k: 'org', label: 'Organisation', type: 'text' }] },
    { id: 'gitlab', name: 'GitLab', cat: 'dev', mark: 'GL', region: 'Global', status: 'available', desc: { en: 'Self-hosted or cloud repositories.', ar: 'مستودعات سحابية أو مستضافة ذاتياً.' }, fields: [{ k: 'token', label: 'Access token', type: 'password' }] },
    { id: 'r2', name: 'Cloudflare R2', cat: 'storage', mark: 'R2', region: 'Global', status: 'connected', desc: { en: 'Uploads, media and build artefacts.', ar: 'ملفات مرفوعة ووسائط ومخرجات بناء.' }, fields: [{ k: 'account_id', label: 'Account ID', type: 'text' }, { k: 'access_key', label: 'Access key', type: 'text' }, { k: 'secret', label: 'Secret key', type: 'password' }] },
    { id: 's3', name: 'Amazon S3', cat: 'storage', mark: 'S3', region: 'Global', status: 'available', desc: { en: 'Buckets for assets and backups.', ar: 'مساحات تخزين للأصول والنسخ الاحتياطي.' }, fields: [{ k: 'bucket', label: 'Bucket', type: 'text' }, { k: 'region', label: 'Region', type: 'text' }, { k: 'secret', label: 'Secret key', type: 'password' }] },
    { id: 'webhooks', name: 'Webhooks', cat: 'automation', mark: 'WH', region: 'Global', status: 'connected', desc: { en: 'Signed events for every project action.', ar: 'أحداث موقّعة لكل إجراء في المشروع.' }, fields: [{ k: 'endpoint', label: 'Endpoint URL', type: 'url' }, { k: 'secret', label: 'Signing secret', type: 'password' }] },
    { id: 'n8n', name: 'n8n', cat: 'automation', mark: 'N8', region: 'Global', status: 'available', desc: { en: 'Trigger workflows when a build finishes.', ar: 'تشغيل سير عمل عند انتهاء البناء.' }, fields: [{ k: 'base_url', label: 'Instance URL', type: 'url' }, { k: 'api_key', label: 'API key', type: 'password' }] },
    { id: 'zapier', name: 'Zapier', cat: 'automation', mark: 'ZP', region: 'Global', status: 'available', desc: { en: 'Connect to 6,000+ apps without code.', ar: 'ربط بأكثر من 6000 تطبيق بدون كود.' }, fields: [{ k: 'api_key', label: 'API key', type: 'password' }] },
    { id: 'google', name: 'Google OAuth', cat: 'other', mark: 'GO', region: 'Global', status: 'connected', desc: { en: 'Sign in with Google for your apps.', ar: 'تسجيل الدخول بجوجل لتطبيقاتك.' }, fields: [{ k: 'client_id', label: 'Client ID', type: 'text' }, { k: 'client_secret', label: 'Client secret', type: 'password' }] },
    { id: 'gcal', name: 'Google Calendar', cat: 'other', mark: 'GC', region: 'Global', status: 'available', desc: { en: 'Two-way sync for booking projects.', ar: 'مزامنة ثنائية لمشاريع الحجز.' }, fields: [{ k: 'client_id', label: 'Client ID', type: 'text' }, { k: 'client_secret', label: 'Client secret', type: 'password' }] },
    { id: 'fcm', name: 'Firebase Cloud Messaging', cat: 'other', mark: 'FC', region: 'Global', status: 'available', desc: { en: 'Push notifications for Flutter builds.', ar: 'إشعارات فورية لبناءات Flutter.' }, fields: [{ k: 'project_id', label: 'Project ID', type: 'text' }, { k: 'server_key', label: 'Server key', type: 'password' }] }
  ];

  var PLANS = [
    { id: 'free', name: { en: 'Free', ar: 'مجاني' }, m: 0, y: 0, credits: 50, projects: 2, deploy: 1, features: [{ en: '2 projects', ar: 'مشروعان' }, { en: '50 AI credits / month', ar: '50 كريديت شهرياً' }, { en: 'Preview deployments', ar: 'نشر للمعاينة' }, { en: 'Community support', ar: 'دعم المجتمع' }] },
    { id: 'starter', name: { en: 'Starter', ar: 'ستارتر' }, m: 349, y: 3490, credits: 500, projects: 8, deploy: 5, features: [{ en: '8 projects', ar: '8 مشاريع' }, { en: '500 AI credits / month', ar: '500 كريديت شهرياً' }, { en: 'One production deployment', ar: 'نشر إنتاجي واحد' }, { en: 'Email support', ar: 'دعم بالبريد' }] },
    { id: 'pro', name: { en: 'Pro', ar: 'برو' }, m: 899, y: 8990, credits: 2000, projects: 25, deploy: 20, popular: true, features: [{ en: '25 projects', ar: '25 مشروعاً' }, { en: '2,000 AI credits / month', ar: '2000 كريديت شهرياً' }, { en: 'Source code export', ar: 'تصدير الكود' }, { en: 'Custom domains', ar: 'دومينات مخصصة' }, { en: 'Priority support', ar: 'دعم أولوية' }] },
    { id: 'business', name: { en: 'Business', ar: 'بزنس' }, m: 1999, y: 19990, credits: 6000, projects: 100, deploy: 60, features: [{ en: '100 projects', ar: '100 مشروع' }, { en: '6,000 AI credits / month', ar: '6000 كريديت شهرياً' }, { en: 'Team seats and roles', ar: 'مقاعد فريق وأدوار' }, { en: 'Shared projects', ar: 'مشاريع مشتركة' }, { en: 'Advanced permissions', ar: 'صلاحيات متقدمة' }] },
    { id: 'enterprise', name: { en: 'Enterprise', ar: 'إنتربرايز' }, m: null, y: null, credits: null, projects: null, deploy: null, features: [{ en: 'Custom limits', ar: 'حدود مخصصة' }, { en: 'Dedicated infrastructure', ar: 'بنية تحتية مخصصة' }, { en: 'SSO and audit exports', ar: 'SSO وتصدير سجلات' }, { en: 'Named support engineer', ar: 'مهندس دعم مخصص' }] }
  ];

  var FAQS = [
    { q: { en: 'Do I need to know how to code?', ar: 'هل أحتاج أعرف برمجة؟' }, a: { en: 'No. You describe what you want in Arabic or English and Buildora writes the front end, the database schema and the APIs. If you do code, every generated file is editable in the built-in editor and exportable as a normal repository.', ar: 'لا. بتوصف اللي عايزه بالعربي أو الإنجليزي وBuildora يكتب الواجهة وقاعدة البيانات والـAPIs. ولو بتبرمج، كل ملف مولّد تقدر تعدّله في المحرر المدمج وتصدّره كمستودع عادي.' } },
    { q: { en: 'Which payment providers are supported?', ar: 'أنهي بوابات دفع مدعومة؟' }, a: { en: 'Paymob, Fawry, Moyasar, Tap and PayTabs for MENA, plus Stripe and PayPal globally. Each one connects from the integrations page with your own keys, and the checkout code is generated against that provider.', ar: 'بايموب وفوري وميسر وتاب وبيتابس للشرق الأوسط، بالإضافة لـStripe وPayPal عالمياً. كل واحدة تتوصل من صفحة التكاملات بمفاتيحك، وكود الدفع يتولّد على أساس البوابة دي.' } },
    { q: { en: 'Is Arabic fully supported, including RTL?', ar: 'العربي مدعوم بالكامل مع RTL؟' }, a: { en: 'Yes. Arabic is a first-class language: layouts flip to RTL, fonts switch to a proper Arabic family, and both languages ship in the same build with a switcher. You can run one bilingual site rather than two separate ones.', ar: 'أيوه. العربي لغة أساسية: التصميم بيتقلب RTL والخطوط بتتغير لعائلة عربية مناسبة، واللغتين بيتبنوا في نفس النسخة مع مبدّل. تقدر تشغّل موقع بلغتين بدل نسختين.' } },
    { q: { en: 'Can I cancel at any time?', ar: 'أقدر ألغي في أي وقت؟' }, a: { en: 'Yes. Cancel from Billing and the plan stays active until the end of the paid period, then drops to Free. Projects above the Free limit are kept read-only rather than deleted, and you can export them first.', ar: 'أيوه. تلغي من صفحة الفواتير والخطة تفضل شغالة لآخر الفترة المدفوعة وبعدها تنزل للمجاني. المشاريع الزيادة بتتحفظ للقراءة فقط مش بتتمسح، وتقدر تصدّرها الأول.' } },
    { q: { en: 'Who owns the code and the data?', ar: 'مين مالك الكود والبيانات؟' }, a: { en: 'You do. Generated source, database schema and uploaded assets belong to your account. You can export everything as a Git repository or a zip at any time, and deleting a project removes its data from our storage within 30 days.', ar: 'إنت. الكود المولّد وقاعدة البيانات والملفات بتاعتك. تقدر تصدّر كل حاجة كمستودع Git أو zip في أي وقت، ومسح المشروع بيشيل بياناته من التخزين خلال 30 يوم.' } },
    { q: { en: 'What happens when AI credits run out?', ar: 'يحصل إيه لما الكريديت يخلص؟' }, a: { en: 'Generation pauses, your existing apps keep running and stay editable. You can buy a top-up pack or wait for the monthly reset. Builds and deployments you already made are never affected.', ar: 'التوليد بيقف، وتطبيقاتك الحالية تفضل شغالة وقابلة للتعديل. تقدر تشتري باك كريديت أو تستنى التجديد الشهري. البناءات والنشر اللي عملته مش بيتأثر.' } },
    { q: { en: 'Can I connect my own domain?', ar: 'أقدر أوصل دومين خاص بيا؟' }, a: { en: 'On Pro and above. Add the domain in Deployments, point the DNS record we show you, and we issue the certificate. Preview URLs stay available on every plan.', ar: 'في برو وما فوق. ضيف الدومين في صفحة النشر، وجّه سجل الـDNS اللي هنعرضه، وإحنا نصدر الشهادة. روابط المعاينة متاحة في كل الخطط.' } },
    { q: { en: 'Do you support mobile apps?', ar: 'بتدعموا تطبيقات الموبايل؟' }, a: { en: 'Yes. Mobile projects generate a Flutter codebase for Android and iOS with navigation, auth and API clients. Store submission is not automated; you get the build configuration and an APK or AAB build job.', ar: 'أيوه. مشاريع الموبايل بتولّد كود Flutter لأندرويد وiOS مع التنقل والتسجيل وعملاء الـAPI. الرفع على المتاجر مش آلي؛ بتاخد إعدادات البناء وجوب بناء APK أو AAB.' } }
  ];

  var POSTS = [
    {
      id: 'post-brief', date: '2026-12-18', minutes: 6, tag: { en: 'Product', ar: 'المنتج' },
      title: { en: 'A good brief beats a good prompt', ar: 'وصف المشروع أهم من البرومبت' },
      excerpt: { en: 'The difference between a generic template and an app that fits your business is four sentences of context.', ar: 'الفرق بين قالب عام وتطبيق مناسب لشغلك هو أربع جمل من السياق.' },
      body: {
        en: ['Most people open an AI builder and type "make me a website". They get something that looks fine and says nothing. The tool is not the problem; the brief is.',
          'A brief that works has four parts: who the customer is, what they are trying to do, what you sell, and what must happen after they click. That is it. You do not need a design vocabulary or a technical stack.',
          'Buildora reads that brief and turns it into a plan you can see before a single file is written: the pages, the data tables, the integrations. If the plan is wrong, you fix the plan. That is much cheaper than fixing a finished site.',
          'We built the plan step because guessing is expensive. Every generated project shows its assumptions in plain language, and every assumption is editable.'],
        ar: ['معظم الناس بيفتحوا أداة ذكاء اصطناعي ويكتبوا "اعملي موقع". النتيجة بتطلع حلوة الشكل وفاضية من المعنى. المشكلة مش في الأداة، المشكلة في الوصف.',
          'الوصف اللي بينفع له أربع أجزاء: مين العميل، بيدور على إيه، إنت بتبيع إيه، ولازم يحصل إيه بعد ما يدوس. خلاص. مش محتاج مصطلحات تصميم ولا معرفة تقنية.',
          'Buildora بيقرأ الوصف ويحوّله لخطة تشوفها قبل ما يتكتب أي ملف: الصفحات، جداول البيانات، التكاملات. لو الخطة غلط، تصلّح الخطة. ده أرخص بكتير من تصليح موقع خلص.',
          'عملنا خطوة الخطة لأن التخمين مكلف. كل مشروع بيوري افتراضاته بلغة واضحة، وكل افتراض قابل للتعديل.']
      }
    },
    {
      id: 'post-payments', date: '2026-12-04', minutes: 8, tag: { en: 'Payments', ar: 'المدفوعات' },
      title: { en: 'Taking payments in Egypt without the pain', ar: 'تحصيل المدفوعات في مصر بدون وجع' },
      excerpt: { en: 'Paymob, Fawry and Tabby cover most checkout needs in Egypt. Here is how to choose.', ar: 'بايموب وفوري وتابي بيغطّوا أغلب احتياجات الدفع في مصر. إزاي تختار.' },
      body: {
        en: ['Card acceptance in Egypt usually means Paymob. It gives you cards, mobile wallets and Fawry codes behind one integration, and the settlement is in EGP.',
          'Fawry matters if a real share of your customers do not have a card. A cash code at a kiosk converts better than a failed card form for that group, and it costs less than you expect to support.',
          'Installments are the quiet conversion lever. Tabby and similar providers split the amount into four payments and take the credit risk. On carts above a few thousand pounds the difference in conversion is visible.',
          'Buildora generates the checkout against whichever provider you connect, including the webhook handler that marks an order paid. Never mark an order paid from the browser redirect alone; the webhook is the source of truth.'],
        ar: ['قبول البطاقات في مصر غالباً معناه بايموب. بيديك بطاقات ومحافظ موبايل وأكواد فوري من تكامل واحد، والتسوية بالجنيه.',
          'فوري مهم لو نسبة حقيقية من عملائك مش معاها بطاقة. كود كاش من كشك بيحوّل أكتر من فورم بطاقة بيفشل للناس دي، وتكلفته أقل مما تتوقع.',
          'التقسيط هو رافعة التحويل الهادية. تابي والخدمات المشابهة بتقسّم المبلغ على أربع دفعات وتتحمّل مخاطرة الائتمان. في سلات فوق كام ألف جنيه الفرق في التحويل بيبان.',
          'Buildora بيولّد صفحة الدفع على البوابة اللي توصلها، ومعاها معالج الويبهوك اللي بيعلّم الطلب مدفوع. عمرك ما تعلّم طلب مدفوع من مجرد الرجوع للصفحة؛ الويبهوك هو المصدر.']
      }
    },
    {
      id: 'post-rtl', date: '2026-11-20', minutes: 5, tag: { en: 'Design', ar: 'التصميم' },
      title: { en: 'RTL is not a mirror flip', ar: 'RTL مش مجرد قلب مرآة' },
      excerpt: { en: 'Flipping a layout is the first ten percent. Typography, numbers and icons do the rest.', ar: 'قلب التصميم أول 10%. الخطوط والأرقام والأيقونات هي الباقي.' },
      body: {
        en: ['Adding dir="rtl" to a page is easy. Making an Arabic interface feel native is not. The obvious problems are alignment and padding; the real ones are typography and rhythm.',
          'Arabic needs a font designed for it. Latin fonts with an Arabic fallback produce uneven spacing and awkward ascenders. Use a family like Cairo or IBM Plex Sans Arabic and set the line height slightly looser than you would in English.',
          'Numbers stay left-to-right even inside right-to-left text. Prices, phone numbers and codes must be isolated so they do not reorder. Dates need a locale, not string concatenation.',
          'Icons that imply direction, like arrows and back buttons, have to flip. Icons that represent objects, like a camera or a cart, must not. Getting that wrong is the fastest way to look foreign in your own market.'],
        ar: ['إضافة dir="rtl" لصفحة سهلة. إنك تعمل واجهة عربية طبيعية مش سهلة. المشاكل الواضحة هي المحاذاة والحواف؛ الحقيقية هي الخط والإيقاع.',
          'العربي محتاج خط متصمم له. الخطوط اللاتينية مع بديل عربي بتطلع مسافات غير متساوية وارتفاعات غريبة. استخدم عائلة زي Cairo أو IBM Plex Sans Arabic وخلّي ارتفاع السطر أوسع شوية من الإنجليزي.',
          'الأرقام تفضل من الشمال لليمين حتى جوه نص عربي. الأسعار وأرقام التليفون والأكواد لازم تتعزل عشان ترتيبها ما يتلخبطش. والتواريخ محتاجة لوكال مش دمج نصوص.',
          'الأيقونات اللي بتشير لاتجاه، زي الأسهم وزر الرجوع، لازم تتقلب. الأيقونات اللي بتمثل حاجة، زي الكاميرا والسلة، ممنوع تتقلب. الغلط هنا أسرع طريقة إنك تبان غريب في سوقك.']
      }
    }
  ];

  var TESTIMONIALS = [
    { name: { en: 'Nour El-Sayed', ar: 'نور السيد' }, role: { en: 'Founder, Atelier Nour · Cairo', ar: 'مؤسسة أتيليه نور · القاهرة' }, quote: { en: 'I described the store in Arabic on a Sunday night. Monday morning it was taking orders with Paymob and sending WhatsApp confirmations.', ar: 'وصفت المتجر بالعربي ليلة الأحد. صباح الاثنين كان بياخد أوردرات ببايموب وبيبعت تأكيدات واتساب.' }, initials: 'NE' },
    { name: { en: 'Omar Haddad', ar: 'عمر حداد' }, role: { en: 'Operations, Haddad Logistics · Riyadh', ar: 'العمليات، حداد للوجستيات · الرياض' }, quote: { en: 'We replaced three spreadsheets with one dashboard. The database screen let our own team add fields without calling a developer.', ar: 'استبدلنا ثلاث شيتات بلوحة واحدة. شاشة قاعدة البيانات خلّت فريقنا يضيف حقول من غير ما يكلّم مبرمج.' }, initials: 'OH' },
    { name: { en: 'Mariam Fathy', ar: 'مريم فتحي' }, role: { en: 'Marketing lead, Cleo Clinics · Alexandria', ar: 'مديرة التسويق، عيادات كليو · الإسكندرية' }, quote: { en: 'The booking site went live in two days and the RTL version looked right the first time. That never happens with agencies.', ar: 'موقع الحجز نزل في يومين والنسخة العربية طلعت صح من أول مرة. ده ما بيحصلش مع الوكالات.' }, initials: 'MF' }
  ];

  var STATS = [
    { v: '18,400+', en: 'projects generated', ar: 'مشروع تم توليده' },
    { v: '7', en: 'payment providers', ar: 'بوابات دفع' },
    { v: '2', en: 'languages, one build', ar: 'لغتين في نسخة واحدة' },
    { v: '4.9', en: 'average rating', ar: 'متوسط التقييم' }
  ];

  var ADMIN_USERS = [
    { id: 'u1', name: 'Nour El-Sayed', email: 'nour@ateliernour.com', plan: 'pro', projects: 6, credits: 1420, status: 'active', joined: '2026-06-12' },
    { id: 'u2', name: 'Omar Haddad', email: 'omar@haddadlog.sa', plan: 'business', projects: 14, credits: 3110, status: 'active', joined: '2026-04-02' },
    { id: 'u3', name: 'Mariam Fathy', email: 'mariam@cleoclinics.com', plan: 'starter', projects: 3, credits: 260, status: 'active', joined: '2026-08-21' },
    { id: 'u4', name: 'Youssef Adel', email: 'youssef@adel.studio', plan: 'free', projects: 1, credits: 12, status: 'active', joined: '2026-11-30' },
    { id: 'u5', name: 'Salma Kamal', email: 'salma@kamalco.eg', plan: 'pro', projects: 9, credits: 780, status: 'past_due', joined: '2026-03-17' },
    { id: 'u6', name: 'Karim Mostafa', email: 'karim@mostafa.dev', plan: 'starter', projects: 4, credits: 340, status: 'active', joined: '2026-09-09' },
    { id: 'u7', name: 'Hala Ibrahim', email: 'hala@ibrahim.sa', plan: 'business', projects: 21, credits: 5240, status: 'active', joined: '2026-02-05' },
    { id: 'u8', name: 'Tarek Sami', email: 'tarek@sami.co', plan: 'free', projects: 2, credits: 0, status: 'suspended', joined: '2026-10-14' }
  ];

  var FLAGS = [
    { id: 'flutter_builder', en: 'Flutter app generation', ar: 'توليد تطبيقات Flutter', on: true, note: { en: 'Build workers for mobile projects', ar: 'عمال بناء لمشاريع الموبايل' } },
    { id: 'team_seats', en: 'Team seats and roles', ar: 'مقاعد الفريق والأدوار', on: true, note: { en: 'Business plan feature', ar: 'ميزة خطة بزنس' } },
    { id: 'ai_debug', en: 'Automatic error fixing', ar: 'إصلاح الأخطاء تلقائياً', on: true, note: { en: 'Debugging agent on failed builds', ar: 'وكيل تصحيح عند فشل البناء' } },
    { id: 'domain_ssl', en: 'Custom domains with SSL', ar: 'دومينات مخصصة مع SSL', on: true, note: { en: 'Cloudflare issuance', ar: 'إصدار عبر كلاودفلير' } },
    { id: 'marketplace_payouts', en: 'Marketplace payouts', ar: 'مدفوعات السوق', on: false, note: { en: 'Vendor commission payouts', ar: 'عمولات البائعين' } },
    { id: 'voice_brief', en: 'Voice brief input', ar: 'إدخال الوصف بالصوت', on: false, note: { en: 'Arabic speech to project plan', ar: 'كلام عربي إلى خطة مشروع' } }
  ];

  return {
    PROJECT_TYPES: PROJECT_TYPES, TEMPLATES: TEMPLATES, TEMPLATE_CATS: TEMPLATE_CATS,
    INTEGRATIONS: INTEGRATIONS, INTEGRATION_CATS: INTEGRATION_CATS, PLANS: PLANS,
    FAQS: FAQS, POSTS: POSTS, TESTIMONIALS: TESTIMONIALS, STATS: STATS,
    ADMIN_USERS: ADMIN_USERS, FLAGS: FLAGS
  };
})();
