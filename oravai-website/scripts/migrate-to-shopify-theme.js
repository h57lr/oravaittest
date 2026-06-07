const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const themeDirs = ['layout', 'templates', 'sections', 'assets', 'config'];

for (const dir of themeDirs) {
  fs.mkdirSync(path.join(root, dir), { recursive: true });
}

for (const dir of ['images', 'videos']) {
  for (const file of fs.readdirSync(path.join(root, 'public', dir))) {
    fs.copyFileSync(path.join(root, 'public', dir, file), path.join(root, 'assets', file));
  }
}

fs.copyFileSync(path.join(root, 'public', 'css', 'style.css'), path.join(root, 'assets', 'style.css'));
fs.copyFileSync(path.join(root, 'public', 'js', 'i18n.js'), path.join(root, 'assets', 'i18n.js'));

const indexHtml = fs.readFileSync(path.join(root, 'public', 'product.html'), 'utf8');
let body = indexHtml.match(/<body>([\s\S]*)<\/body>/)[1];

body = body.replace(/\s*<script src="https:\/\/js\.stripe\.com\/v3\/\"><\/script>/g, '');
body = body.replace(/\s*<script src="\/js\/checkout\.js"><\/script>/g, '');
body = body.replace(/\/images\/([^"')\s<]+)/g, "{{ '$1' | asset_url }}");
body = body.replace(/\/videos\/([^"')\s<]+)/g, "{{ '$1' | asset_url }}");
body = body.replace(/<script src="\/js\/i18n\.js"><\/script>/g, '<script src="{{ \'i18n.js\' | asset_url }}" defer></script>');
body = body.replace(/<script src="\/js\/main\.js"><\/script>/g, '<script src="{{ \'main.js\' | asset_url }}" defer></script>');
body = body.replace(/<a href="\/" class="logo">/g, '<a href="{{ routes.root_url }}" class="logo">');
body = body.replace(/<div class="qty-option" data-qty="1" data-price="9\.99">/g, '<div class="qty-option" data-qty="1" data-price="9.99" data-variant-id="{{ section.settings.variant_1 }}">');
body = body.replace(/<div class="qty-option recommended" data-qty="4" data-price="39\.96" data-discount="50">/g, '<div class="qty-option recommended" data-qty="4" data-price="19.98" data-discount="50" data-variant-id="{{ section.settings.variant_4 }}">');
body = body.replace(/<div class="qty-option" data-qty="8" data-price="79\.92" data-discount="62">/g, '<div class="qty-option" data-qty="8" data-price="29.99" data-discount="62" data-variant-id="{{ section.settings.variant_8 }}">');
body = body.replace(/<p>© 2026, ORAVAI<\/p>/g, "<p>&copy; {{ 'now' | date: '%Y' }}, {{ shop.name }}</p>");
body = body.replace(/<img src="({{ '[^']+' \| asset_url }})" alt="([^"]*)" class="product-main-img" id="mainProductImage">/g, '<img src="$1" alt="$2" class="product-main-img" id="mainProductImage" width="900" height="900">');
body = body.replace(/<img src="({{ '[^']+' \| asset_url }})" alt="([^"]*)" class="thumb([^"]*)" data-src="([^"]*)">/g, '<img src="$1" alt="$2" class="thumb$3" data-src="$4" width="96" height="96">');
body = body.replace(/<img src="({{ '[^']+' \| asset_url }})" alt="([^"]*)">/g, '<img src="$1" alt="$2" width="900" height="900">');

const schema = `
{% schema %}
{
  "name": "Oravai landing page",
  "settings": [
    { "type": "text", "id": "variant_1", "label": "1 mask variant ID" },
    { "type": "text", "id": "variant_4", "label": "4 masks variant ID" },
    { "type": "text", "id": "variant_8", "label": "8 masks variant ID" }
  ],
  "presets": [{ "name": "Oravai landing page" }]
}
{% endschema %}
`;

fs.writeFileSync(path.join(root, 'sections', 'oravai-home.liquid'), `${body.trim()}${schema}`);

fs.writeFileSync(
  path.join(root, 'templates', 'index.json'),
  JSON.stringify({ sections: { oravai_home: { type: 'oravai-home', settings: {} } }, order: ['oravai_home'] }, null, 2)
);

const layout = `<!doctype html>
<html class="js" lang="{{ request.locale.iso_code | default: 'ar' }}" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#d7a7a0">
  <title>{{ page_title | default: shop.name }}</title>
  <meta name="description" content="{{ page_description | default: 'ORAVAI - Korean Collagen Night Mask - قناع الكولاجين الكوري الليلي' | escape }}">
  <link rel="icon" type="image/png" href="{{ 'favicon.png' | asset_url }}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Kufi+Arabic:wght@400;500;700;800&family=Playfair+Display:wght@700&display=swap" rel="stylesheet">
  {{ 'style.css' | asset_url | stylesheet_tag }}
  {{ content_for_header }}
</head>
<body>
  {{ content_for_layout }}
</body>
</html>
`;

fs.writeFileSync(path.join(root, 'layout', 'theme.liquid'), layout);

fs.writeFileSync(
  path.join(root, 'config', 'settings_schema.json'),
  JSON.stringify([
    {
      name: 'theme_info',
      theme_name: 'Oravai',
      theme_version: '1.0.0',
      theme_author: 'Oravai',
      theme_documentation_url: 'https://shopify.dev/docs/themes',
      theme_support_url: 'https://help.shopify.com/',
    },
  ], null, 2)
);
