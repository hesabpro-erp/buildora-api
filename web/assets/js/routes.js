/* Buildora AI — route table. */
(function () {
  var R = window.Router;
  R.add('/', 'home');
  R.add('/features', 'features');
  R.add('/how-it-works', 'howItWorks');
  R.add('/templates', 'templates');
  R.add('/integrations', 'integrations');
  R.add('/pricing', 'pricing');
  R.add('/faq', 'faq');
  R.add('/about', 'about');
  R.add('/contact', 'contact');
  R.add('/blog', 'blog');
  R.add('/blog/:id', 'blogPost');
  R.add('/privacy', 'privacy');
  R.add('/terms', 'terms');
  R.add('/login', 'login');
  R.add('/register', 'register');

  R.add('/app', 'overview', { auth: true });
  R.add('/app/overview', 'overview', { auth: true });
  R.add('/app/projects', 'projects', { auth: true });
  R.add('/app/projects/new', 'projectNew', { auth: true });
  R.add('/app/projects/:id', 'projectOverview', { auth: true });
  R.add('/app/projects/:id/build', 'builder', { auth: true });
  R.add('/app/projects/:id/editor', 'editor', { auth: true });
  R.add('/app/projects/:id/code', 'code', { auth: true });
  R.add('/app/projects/:id/database', 'database', { auth: true });
  R.add('/app/projects/:id/api', 'api', { auth: true });
  R.add('/app/deployments', 'deployments', { auth: true });
  R.add('/app/credits', 'credits', { auth: true });
  R.add('/app/usage', 'usage', { auth: true });
  R.add('/app/subscription', 'subscription', { auth: true });
  R.add('/app/billing', 'billing', { auth: true });
  R.add('/app/templates', 'appTemplates', { auth: true });
  R.add('/app/integrations', 'appIntegrations', { auth: true });
  R.add('/app/notifications', 'notifications', { auth: true });
  R.add('/app/activity', 'activity', { auth: true });
  R.add('/app/settings', 'settings', { auth: true });

  R.add('/admin', 'admin', { auth: true, admin: true });
})();
