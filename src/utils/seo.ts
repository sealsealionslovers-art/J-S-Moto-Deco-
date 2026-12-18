const SITE_URL = 'https://jsmotodeco.vercel.app';
const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/aistudio/image_d5464996.png`;

export interface SeoConfig {
  title: string;
  description: string;
  path?: string;
  image?: string;
  type?: 'website' | 'product';
  productSchema?: {
    name: string;
    sku: string;
    description: string;
    image: string;
    price: number;
    inStock: boolean;
    url: string;
    brandName?: string;
  };
}

function setMetaContent(selector: string, content: string, attrName: 'name' | 'property', attrVal: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrVal);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function toAbsoluteUrl(urlOrPath?: string): string {
  if (!urlOrPath) return DEFAULT_OG_IMAGE;
  if (urlOrPath.startsWith('http://') || urlOrPath.startsWith('https://')) {
    return urlOrPath;
  }
  if (urlOrPath.startsWith('data:')) {
    return DEFAULT_OG_IMAGE;
  }
  return `${SITE_URL}${urlOrPath.startsWith('/') ? '' : '/'}${urlOrPath}`;
}

export function updatePageSeo(config: SeoConfig): void {
  document.title = config.title;

  const cleanPath = config.path ? (config.path.startsWith('/') ? config.path : `/${config.path}`) : '/';
  const canonicalUrl = `${SITE_URL}${cleanPath}`;
  const ogImage = toAbsoluteUrl(config.image);

  setMetaContent('meta[name="description"]', config.description, 'name', 'description');
  setMetaContent('meta[property="og:title"]', config.title, 'property', 'og:title');
  setMetaContent('meta[property="og:description"]', config.description, 'property', 'og:description');
  setMetaContent('meta[property="og:url"]', canonicalUrl, 'property', 'og:url');
  setMetaContent('meta[property="og:type"]', config.type === 'product' ? 'product' : 'website', 'property', 'og:type');
  setMetaContent('meta[property="og:image"]', ogImage, 'property', 'og:image');

  setMetaContent('meta[name="twitter:title"]', config.title, 'name', 'twitter:title');
  setMetaContent('meta[name="twitter:description"]', config.description, 'name', 'twitter:description');
  setMetaContent('meta[name="twitter:image"]', ogImage, 'name', 'twitter:image');

  let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.setAttribute('rel', 'canonical');
    document.head.appendChild(canonical);
  }
  canonical.setAttribute('href', canonicalUrl);

  const existingScript = document.getElementById('dynamic-product-ld');
  if (config.productSchema) {
    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: config.productSchema.name,
      sku: config.productSchema.sku,
      description: config.productSchema.description,
      image: [toAbsoluteUrl(config.productSchema.image)],
      brand: {
        '@type': 'Brand',
        name: config.productSchema.brandName || 'JS Moto Deco',
      },
      offers: {
        '@type': 'Offer',
        url: config.productSchema.url,
        priceCurrency: 'BDT',
        price: String(config.productSchema.price),
        availability: config.productSchema.inStock
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        seller: {
          '@type': 'AutoPartsStore',
          name: 'JS Moto Deco',
        },
      },
    };
    const scriptEl = existingScript || document.createElement('script');
    scriptEl.id = 'dynamic-product-ld';
    scriptEl.setAttribute('type', 'application/ld+json');
    scriptEl.textContent = JSON.stringify(schema);
    if (!existingScript) {
      document.head.appendChild(scriptEl);
    }
  } else if (existingScript) {
    existingScript.remove();
  }
}

export function handleSpaNavClick(
  e: React.MouseEvent<HTMLAnchorElement>,
  path: string,
  onNavigate: (target: string) => void
) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
    return;
  }
  e.preventDefault();
  onNavigate(path);
}
