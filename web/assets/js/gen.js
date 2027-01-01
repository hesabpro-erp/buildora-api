/* Buildora AI — local generators. Everything here runs in the browser and is labelled as simulated in the UI. */
window.Gen = (function () {

  var esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };

  function paletteFor(seed) {
    var sets = [
      { primary: '#0A1628', accent: '#D4AF5F', bg: '#F7F0E3' },
      { primary: '#12243D', accent: '#2F6CA8', bg: '#F4F7FB' },
      { primary: '#2E3A2C', accent: '#B7791F', bg: '#F7F4EC' },
      { primary: '#241B2F', accent: '#A78BFA', bg: '#F8F6FC' },
      { primary: '#0F2A2A', accent: '#2E8B67', bg: '#F3F8F5' }
    ];
    var n = 0;
    for (var i = 0; i < String(seed || '').length; i++) n += String(seed).charCodeAt(i);
    return sets[n % sets.length];
  }

  function blocks(type, name, palette) {
    var pal = palette || { primary: '#0A1628', accent: '#D4AF5F', bg: '#F7F0E3' };
    var base = [
      { id: 'b-nav', type: 'nav', name: 'Navigation', props: { brand: name, links: ['Home', 'Services', 'Pricing', 'Contact'], cta: 'Get started' } },
      { id: 'b-hero', type: 'hero', name: 'Hero', props: { title: name, subtitle: 'A clear promise, written in one sentence, with a button that does the obvious thing.', cta: 'Book a call', align: 'center' } },
      { id: 'b-text', type: 'text', name: 'Text block', props: { title: 'Why we exist', body: 'Two or three sentences about the problem you solve and who you solve it for. Keep it specific.' } },
      { id: 'b-cards', type: 'cards', name: 'Feature cards', props: { title: 'What you get', items: [{ t: 'Fast', d: 'Loads in under a second on a phone.' }, { t: 'Bilingual', d: 'Arabic and English with proper RTL.' }, { t: 'Connected', d: 'Payments and WhatsApp built in.' }] } }
    ];
    if (type === 'store' || type === 'marketplace') {
      base.push({ id: 'b-cards-2', type: 'cards', name: 'Product grid', props: { title: 'Best sellers', items: [{ t: 'Linen shirt', d: 'EGP 890 · 3 colours' }, { t: 'Canvas tote', d: 'EGP 420 · restocked' }, { t: 'Wool scarf', d: 'EGP 650 · 2 left' }] } });
    }
    base.push({ id: 'b-pricing', type: 'pricing', name: 'Pricing', props: { title: 'Simple pricing', items: [{ t: 'Starter', p: 'EGP 499', d: 'For one site' }, { t: 'Growth', p: 'EGP 999', d: 'For a team' }, { t: 'Custom', p: 'Talk', d: 'For groups' }] } });
    base.push({ id: 'b-quote', type: 'quote', name: 'Testimonial', props: { quote: 'They shipped in three days what our agency quoted three months for.', author: 'A customer, probably' } });
    base.push({ id: 'b-faq', type: 'faq', name: 'FAQ', props: { title: 'Questions', items: [{ t: 'Do you deliver?', d: 'Yes, across Egypt in 2-4 days.' }, { t: 'Can I pay on delivery?', d: 'Yes, or by card and wallet.' }] } });
    base.push({ id: 'b-footer', type: 'footer', name: 'Footer', props: { text: name + ' · Cairo, Egypt', links: ['Privacy', 'Terms', 'Contact'] } });
    return base.map(function (b) { b.props.palette = pal; return b; });
  }

  function schema(type) {
    var t = [];
    t.push({ name: 'User', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'email', t: 'String', uniq: true }, { n: 'name', t: 'String?' }, { n: 'role', t: 'Role' }, { n: 'createdAt', t: 'DateTime' }] });
    if (type === 'store' || type === 'marketplace') {
      t.push({ name: 'Product', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'title', t: 'String' }, { n: 'slug', t: 'String', uniq: true }, { n: 'price', t: 'Decimal' }, { n: 'stock', t: 'Int' }, { n: 'imageUrl', t: 'String?' }] });
      t.push({ name: 'Order', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'userId', t: 'String', fk: 'User.id' }, { n: 'total', t: 'Decimal' }, { n: 'status', t: 'OrderStatus' }, { n: 'provider', t: 'String' }] });
      t.push({ name: 'OrderItem', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'orderId', t: 'String', fk: 'Order.id' }, { n: 'productId', t: 'String', fk: 'Product.id' }, { n: 'qty', t: 'Int' }, { n: 'unitPrice', t: 'Decimal' }] });
    } else if (type === 'booking') {
      t.push({ name: 'Service', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'name', t: 'String' }, { n: 'minutes', t: 'Int' }, { n: 'price', t: 'Decimal' }] });
      t.push({ name: 'Slot', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'serviceId', t: 'String', fk: 'Service.id' }, { n: 'startsAt', t: 'DateTime' }, { n: 'taken', t: 'Boolean' }] });
      t.push({ name: 'Booking', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'slotId', t: 'String', fk: 'Slot.id' }, { n: 'userId', t: 'String', fk: 'User.id' }, { n: 'status', t: 'BookingStatus' }, { n: 'remindedAt', t: 'DateTime?' }] });
    } else if (type === 'crm') {
      t.push({ name: 'Company', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'name', t: 'String' }, { n: 'industry', t: 'String?' }, { n: 'ownerId', t: 'String', fk: 'User.id' }] });
      t.push({ name: 'Deal', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'companyId', t: 'String', fk: 'Company.id' }, { n: 'value', t: 'Decimal' }, { n: 'stage', t: 'DealStage' }, { n: 'closeAt', t: 'DateTime?' }] });
      t.push({ name: 'Activity', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'dealId', t: 'String', fk: 'Deal.id' }, { n: 'kind', t: 'String' }, { n: 'note', t: 'String?' }, { n: 'at', t: 'DateTime' }] });
    } else if (type === 'erp') {
      t.push({ name: 'Item', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'sku', t: 'String', uniq: true }, { n: 'name', t: 'String' }, { n: 'qty', t: 'Int' }, { n: 'cost', t: 'Decimal' }] });
      t.push({ name: 'Invoice', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'number', t: 'String', uniq: true }, { n: 'total', t: 'Decimal' }, { n: 'vat', t: 'Decimal' }, { n: 'issuedAt', t: 'DateTime' }] });
      t.push({ name: 'InvoiceLine', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'invoiceId', t: 'String', fk: 'Invoice.id' }, { n: 'itemId', t: 'String', fk: 'Item.id' }, { n: 'qty', t: 'Int' }] });
    } else if (type === 'saas' || type === 'dashboard') {
      t.push({ name: 'Workspace', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'name', t: 'String' }, { n: 'plan', t: 'Plan' }, { n: 'credits', t: 'Int' }] });
      t.push({ name: 'Member', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'workspaceId', t: 'String', fk: 'Workspace.id' }, { n: 'userId', t: 'String', fk: 'User.id' }, { n: 'role', t: 'Role' }] });
      t.push({ name: 'Subscription', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'workspaceId', t: 'String', fk: 'Workspace.id' }, { n: 'plan', t: 'Plan' }, { n: 'renewsAt', t: 'DateTime' }] });
    } else if (type === 'mobile') {
      t.push({ name: 'Device', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'userId', t: 'String', fk: 'User.id' }, { n: 'platform', t: 'String' }, { n: 'pushToken', t: 'String?' }] });
      t.push({ name: 'Session', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'deviceId', t: 'String', fk: 'Device.id' }, { n: 'startedAt', t: 'DateTime' }] });
    } else {
      t.push({ name: 'Page', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'slug', t: 'String', uniq: true }, { n: 'title', t: 'String' }, { n: 'published', t: 'Boolean' }] });
      t.push({ name: 'Lead', cols: [{ n: 'id', t: 'String', pk: true }, { n: 'name', t: 'String' }, { n: 'email', t: 'String' }, { n: 'message', t: 'String?' }, { n: 'createdAt', t: 'DateTime' }] });
    }
    return { tables: t, provider: 'postgresql' };
  }

  function endpoints(sch) {
    var out = [];
    sch.tables.forEach(function (t) {
      var p = '/' + t.name.toLowerCase() + 's';
      out.push({ m: 'GET', p: p, d: 'List ' + t.name, table: t.name });
      out.push({ m: 'POST', p: p, d: 'Create ' + t.name, table: t.name });
      out.push({ m: 'GET', p: p + '/:id', d: 'Read one ' + t.name, table: t.name });
      out.push({ m: 'PATCH', p: p + '/:id', d: 'Update ' + t.name, table: t.name });
      out.push({ m: 'DELETE', p: p + '/:id', d: 'Delete ' + t.name, table: t.name });
    });
    out.push({ m: 'POST', p: '/auth/login', d: 'Sign in', table: null });
    out.push({ m: 'POST', p: '/auth/register', d: 'Create account', table: null });
    return out;
  }

  function slug(s) {
    return String(s || 'project').toLowerCase().replace(/[^a-z0-9\u0600-\u06FF]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'project';
  }

  function files(project) {
    var n = project.name;
    var sl = project.slug || slug(n);
    var type = project.type;
    var pkg = {
      name: sl, version: '0.1.0', private: true,
      scripts: { dev: 'next dev', build: 'next build', start: 'next start', lint: 'next lint', 'db:push': 'prisma db push' },
      dependencies: { next: '14.2.5', react: '18.3.1', 'react-dom': '18.3.1', '@prisma/client': '5.16.1', zod: '3.23.8' },
      devDependencies: { typescript: '5.5.2', prisma: '5.16.1', tailwindcss: '3.4.4', '@types/node': '20.14.9', '@types/react': '18.3.3' }
    };
    var f = {};
    f['package.json'] = JSON.stringify(pkg, null, 2);
    f['.env.example'] = ['DATABASE_URL="postgresql://user:pass@localhost:5432/' + sl + '"', 'NEXTAUTH_SECRET=""', 'PAYMOB_API_KEY=""', 'WHATSAPP_TOKEN=""', 'NEXT_PUBLIC_APP_URL="http://localhost:3000"'].join('\n');
    f['README.md'] = '# ' + n + '\n\nGenerated by Buildora AI. Type: ' + type + '.\n\n## Run locally\n\n```bash\ncp .env.example .env\nnpm install\nnpx prisma db push\nnpm run dev\n```\n\n## Structure\n\n- `app/` — routes and layouts\n- `components/` — UI components\n- `lib/` — helpers and data access\n- `prisma/schema.prisma` — database schema\n';
    f['next.config.mjs'] = "/** @type {import('next').NextConfig} */\nconst nextConfig = {\n  experimental: { serverActions: true },\n  images: { remotePatterns: [{ protocol: 'https', hostname: '**' }] }\n};\n\nexport default nextConfig;\n";
    f['tsconfig.json'] = JSON.stringify({ compilerOptions: { target: 'ES2022', lib: ['dom', 'dom.iterable', 'esnext'], strict: true, noEmit: true, esModuleInterop: true, module: 'esnext', moduleResolution: 'bundler', resolveJsonModule: true, isolatedModules: true, jsx: 'preserve', paths: { '@/*': ['./*'] } }, include: ['next-env.d.ts', '**/*.ts', '**/*.tsx'], exclude: ['node_modules'] }, null, 2);
    f['app/layout.tsx'] = "import type { Metadata } from 'next';\nimport './globals.css';\n\nexport const metadata: Metadata = {\n  title: '" + n.replace(/'/g, "\\'") + "',\n  description: 'Built with Buildora AI'\n};\n\nexport default function RootLayout({ children }: { children: React.ReactNode }) {\n  return (\n    <html lang=\"ar\" dir=\"rtl\" suppressHydrationWarning>\n      <body>{children}</body>\n    </html>\n  );\n}\n";
    f['app/globals.css'] = ":root {\n  --primary: " + project.palette.primary + ";\n  --accent: " + project.palette.accent + ";\n  --bg: " + project.palette.bg + ";\n}\n\n* { box-sizing: border-box; }\nbody {\n  margin: 0;\n  background: var(--bg);\n  color: var(--primary);\n  font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;\n}\n";
    f['app/page.tsx'] = "import Hero from '@/components/Hero';\nimport Nav from '@/components/Nav';\n\nexport default function Page() {\n  return (\n    <main>\n      <Nav />\n      <Hero />\n    </main>\n  );\n}\n";
    f['components/Nav.tsx'] = "'use client';\n\nexport default function Nav() {\n  return (\n    <header className=\"nav\">\n      <strong>" + n.replace(/</g, '&lt;') + "</strong>\n      <nav>\n        <a href=\"#services\">Services</a>\n        <a href=\"#pricing\">Pricing</a>\n        <a href=\"#contact\">Contact</a>\n      </nav>\n    </header>\n  );\n}\n";
    f['components/Hero.tsx'] = "export default function Hero() {\n  return (\n    <section className=\"hero\">\n      <h1>" + n.replace(/</g, '&lt;') + "</h1>\n      <p>One clear sentence about what you do.</p>\n      <a className=\"btn\" href=\"#contact\">Get started</a>\n    </section>\n  );\n}\n";
    f['lib/db.ts'] = "import { PrismaClient } from '@prisma/client';\n\nconst globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };\n\nexport const db = globalForPrisma.prisma ?? new PrismaClient();\n\nif (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = db;\n";
    f['lib/i18n.ts'] = "export const dict = {\n  ar: { cta: 'ابدأ الآن', price: 'السعر' },\n  en: { cta: 'Get started', price: 'Price' }\n} as const;\n\nexport type Lang = keyof typeof dict;\n";
    var s = project.schema || schema(type);
    f['prisma/schema.prisma'] = "generator client {\n  provider = \"prisma-client-js\"\n}\n\ndatasource db {\n  provider = \"postgresql\"\n  url      = env(\"DATABASE_URL\")\n}\n\n" + s.tables.map(function (t) {
      return 'model ' + t.name + ' {\n' + t.cols.map(function (c) {
        var line = '  ' + c.n + ' ' + c.t.replace('?', '') + (c.t.indexOf('?') > -1 ? '?' : '');
        if (c.pk) line += ' @id @default(cuid())';
        if (c.uniq) line += ' @unique';
        if (c.n === 'createdAt' || c.n === 'issuedAt' || c.n === 'at' || c.n === 'startedAt' || c.n === 'startsAt') line += ' @default(now())';
        return line;
      }).join('\n') + '\n}\n';
    }).join('\n');
    if (type === 'store' || type === 'marketplace') {
      f['app/products/page.tsx'] = "import { db } from '@/lib/db';\n\nexport default async function Products() {\n  const products = await db.product.findMany({ orderBy: { title: 'asc' } });\n  return (\n    <section className=\"grid\">\n      {products.map((p) => (\n        <article key={p.id} className=\"card\">\n          <h3>{p.title}</h3>\n          <p>{Number(p.price).toLocaleString()} EGP</p>\n        </article>\n      ))}\n    </section>\n  );\n}\n";
      f['app/api/checkout/route.ts'] = "import { NextResponse } from 'next/server';\nimport { z } from 'zod';\nimport { db } from '@/lib/db';\n\nconst body = z.object({ productId: z.string(), qty: z.number().int().min(1) });\n\nexport async function POST(req: Request) {\n  const parsed = body.safeParse(await req.json());\n  if (!parsed.success) return NextResponse.json({ error: 'invalid_body' }, { status: 422 });\n\n  const product = await db.product.findUnique({ where: { id: parsed.data.productId } });\n  if (!product) return NextResponse.json({ error: 'not_found' }, { status: 404 });\n\n  // Payment intent is created by the connected provider adapter.\n  return NextResponse.json({ ok: true, amount: Number(product.price) * parsed.data.qty });\n}\n";
    }
    if (type === 'booking') {
      f['app/api/slots/route.ts'] = "import { NextResponse } from 'next/server';\nimport { db } from '@/lib/db';\n\nexport async function GET() {\n  const slots = await db.slot.findMany({ where: { taken: false }, orderBy: { startsAt: 'asc' }, take: 50 });\n  return NextResponse.json({ slots });\n}\n";
      f['lib/whatsapp.ts'] = "export async function sendWhatsApp(to: string, text: string) {\n  const token = process.env.WHATSAPP_TOKEN;\n  if (!token) throw new Error('WhatsApp is not connected');\n  const res = await fetch('https://graph.facebook.com/v20.0/me/messages', {\n    method: 'POST',\n    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },\n    body: JSON.stringify({ to, text })\n  });\n  return res.ok;\n}\n";
    }
    if (type === 'saas' || type === 'dashboard') {
      f['middleware.ts'] = "import { NextResponse } from 'next/server';\nimport type { NextRequest } from 'next/server';\n\nexport function middleware(req: NextRequest) {\n  const session = req.cookies.get('session');\n  if (!session && req.nextUrl.pathname.startsWith('/dashboard')) {\n    return NextResponse.redirect(new URL('/login', req.url));\n  }\n  return NextResponse.next();\n}\n\nexport const config = { matcher: ['/dashboard/:path*'] };\n";
      f['lib/auth.ts'] = "import { cookies } from 'next/headers';\n\nexport function getUser() {\n  const raw = cookies().get('session')?.value;\n  if (!raw) return null;\n  try { return JSON.parse(Buffer.from(raw, 'base64').toString('utf8')); } catch { return null; }\n}\n";
    }
    if (type === 'mobile') {
      f['pubspec.yaml'] = "name: " + sl.replace(/-/g, '_') + "\ndescription: " + n + "\npublish_to: 'none'\nversion: 0.1.0\n\nenvironment:\n  sdk: '>=3.3.0 <4.0.0'\n\ndependencies:\n  flutter:\n    sdk: flutter\n  http: ^1.2.0\n  shared_preferences: ^2.2.2\n";
      f['lib/main.dart'] = "import 'package:flutter/material.dart';\nimport 'screens/home.dart';\n\nvoid main() => runApp(const App());\n\nclass App extends StatelessWidget {\n  const App({super.key});\n\n  @override\n  Widget build(BuildContext context) {\n    return MaterialApp(\n      title: '" + n.replace(/'/g, '') + "',\n      theme: ThemeData(colorSchemeSeed: const Color(0xFF0A1628)),\n      home: const HomeScreen(),\n    );\n  }\n}\n";
      f['lib/screens/home.dart'] = "import 'package:flutter/material.dart';\n\nclass HomeScreen extends StatelessWidget {\n  const HomeScreen({super.key});\n\n  @override\n  Widget build(BuildContext context) {\n    return Scaffold(\n      appBar: AppBar(title: const Text('" + n.replace(/'/g, '') + "')),\n      body: ListView(\n        padding: const EdgeInsets.all(16),\n        children: const [\n          Card(child: ListTile(title: Text('Welcome'), subtitle: Text('Built with Buildora AI'))),\n        ],\n      ),\n    );\n  }\n}\n";
      delete f['app/page.tsx']; delete f['components/Hero.tsx']; delete f['components/Nav.tsx'];
      delete f['app/layout.tsx']; delete f['app/globals.css']; delete f['next.config.mjs'];
      f['android/app/build.gradle'] = "android {\n  defaultConfig {\n    applicationId \"ai.buildora." + sl.replace(/-/g, '') + "\"\n    minSdkVersion 21\n    targetSdkVersion 34\n  }\n}\n";
      f['ios/Runner/Info.plist'] = "<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n<plist version=\"1.0\">\n<dict>\n  <key>CFBundleDisplayName</key>\n  <string>" + n + "</string>\n</dict>\n</plist>\n";
    }
    return f;
  }

  function previewDoc(project) {
    var p = project.palette || { primary: '#0A1628', accent: '#D4AF5F', bg: '#F7F0E3' };
    var bl = project.blocks || [];
    var rtl = project.lang === 'ar';
    var body = bl.map(function (b) { return renderBlock(b, p, rtl); }).join('\n');
    var dir = rtl ? 'rtl' : 'ltr';
    return '<!doctype html><html lang="' + (rtl ? 'ar' : 'en') + '" dir="' + dir + '"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<style>*{box-sizing:border-box}body{margin:0;background:' + p.bg + ';color:' + p.primary + ";font-family:" + (rtl ? "'Cairo',system-ui" : "'Inter',system-ui") + ',sans-serif}' +
      '.w{max-width:900px;margin:0 auto;padding:0 24px}nav{display:flex;align-items:center;justify-content:space-between;padding:18px 0;border-bottom:1px solid rgba(0,0,0,.08)}' +
      'nav b{font-size:16px;letter-spacing:-.01em}nav .lk{display:flex;gap:18px;font-size:12px;opacity:.75}nav .cta{background:' + p.accent + ';color:' + p.primary + ';padding:8px 14px;border-radius:99px;font-size:12px;font-weight:700}' +
      '.hero{padding:64px 0 56px;text-align:center}.hero h1{font-size:38px;line-height:1.1;margin:0 auto;max-width:620px;letter-spacing:-.02em}.hero p{opacity:.7;max-width:480px;margin:14px auto 0;font-size:14px;line-height:1.7}' +
      '.hero a{display:inline-block;margin-top:22px;background:' + p.primary + ';color:' + p.bg + ';padding:12px 22px;border-radius:99px;font-size:13px;font-weight:600;text-decoration:none}' +
      '.txt{padding:34px 0;border-top:1px solid rgba(0,0,0,.06)}.txt h2{font-size:22px;margin:0 0 10px}.txt p{opacity:.72;line-height:1.75;font-size:14px;max-width:620px;margin:0}' +
      '.cards{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:20px 0 34px}.card{border:1px solid rgba(0,0,0,.1);border-radius:12px;padding:16px;background:#fff}.card b{font-size:13px}.card p{font-size:12px;opacity:.66;margin:6px 0 0;line-height:1.6}' +
      '.pricing{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;padding:20px 0 40px}.pr{border:1px solid rgba(0,0,0,.1);border-radius:12px;padding:18px;text-align:center;background:#fff}.pr b{display:block;font-size:24px;margin-top:6px}.pr span{font-size:11px;opacity:.6}.pr h4{margin:0;font-size:12px;text-transform:uppercase;letter-spacing:.08em;opacity:.6}' +
      '.quote{padding:38px 0;background:rgba(0,0,0,.03)}.quote p{font-family:Georgia,serif;font-style:italic;font-size:19px;line-height:1.5;max-width:620px;margin:0}.quote span{display:block;margin-top:10px;font-size:12px;opacity:.6}' +
      '.faq{padding:34px 0}.faq .r{display:flex;justify-content:space-between;gap:16px;padding:12px 0;border-bottom:1px solid rgba(0,0,0,.1);font-size:13px}.faq .r span{opacity:.6;font-size:12px}' +
      'footer{background:' + p.primary + ';color:' + p.bg + ';padding:26px 0;margin-top:20px}footer .w{display:flex;justify-content:space-between;gap:16px;font-size:12px;opacity:.8;flex-wrap:wrap}' +
      '@media(max-width:700px){.hero h1{font-size:27px}.cards,.pricing{grid-template-columns:1fr}.hero{padding:40px 0}nav .lk{display:none}}</style></head><body>' + body + '</body></html>';
  }

  function renderBlock(b, p, rtl) {
    var x = b.props || {};
    var t = function (v) { return esc(v); };
    switch (b.type) {
      case 'nav':
        return '<nav><div class="w" style="display:flex;align-items:center;justify-content:space-between;width:100%"><b>' + t(x.brand) + '</b><div class="lk">' + (x.links || []).map(t).map(function (l) { return '<span>' + l + '</span>'; }).join('') + '</div><span class="cta">' + t(x.cta) + '</span></div></nav>';
      case 'hero':
        return '<section class="hero"><div class="w"><h1>' + t(x.title) + '</h1><p>' + t(x.subtitle) + '</p><a href="#">' + t(x.cta) + '</a></div></section>';
      case 'text':
        return '<section class="txt"><div class="w"><h2>' + t(x.title) + '</h2><p>' + t(x.body) + '</p></div></section>';
      case 'cards':
        return '<section><div class="w"><div class="txt" style="border:0;padding-bottom:0"><h2>' + t(x.title) + '</h2></div><div class="cards">' + (x.items || []).map(function (i) { return '<div class="card"><b>' + t(i.t) + '</b><p>' + t(i.d) + '</p></div>'; }).join('') + '</div></div></section>';
      case 'pricing':
        return '<section><div class="w"><div class="txt" style="border:0"><h2>' + t(x.title) + '</h2></div><div class="pricing">' + (x.items || []).map(function (i) { return '<div class="pr"><h4>' + t(i.t) + '</h4><b>' + t(i.p) + '</b><span>' + t(i.d) + '</span></div>'; }).join('') + '</div></div></section>';
      case 'quote':
        return '<section class="quote"><div class="w"><p>"' + t(x.quote) + '"</p><span>' + t(x.author) + '</span></div></section>';
      case 'faq':
        return '<section class="faq"><div class="w"><div class="txt" style="border:0;padding:0 0 6px"><h2>' + t(x.title) + '</h2></div>' + (x.items || []).map(function (i) { return '<div class="r"><b>' + t(i.t) + '</b><span>' + t(i.d) + '</span></div>'; }).join('') + '</div></section>';
      case 'footer':
        return '<footer><div class="w"><span>' + t(x.text) + '</span><span>' + (x.links || []).map(t).join(' · ') + '</span></div></footer>';
      case 'image':
        return '<section><div class="w" style="padding:24px 24px 0"><div style="height:200px;border-radius:12px;background:linear-gradient(135deg,' + p.primary + ',' + p.accent + ')"></div></div></section>';
      default:
        return '';
    }
  }

  return { esc: esc, paletteFor: paletteFor, blocks: blocks, schema: schema, endpoints: endpoints, files: files, previewDoc: previewDoc, slug: slug };
})();
