import { Helmet } from 'react-helmet-async';
import { runtimeEnv } from '../config/env';

const SEO = ({
  title,
  description,
  path = '/',
  image = '/og.png',
  noIndex = false,
  jsonLd = null,
}) => {
  const canonicalUrl = `${runtimeEnv.siteUrl}${path === '/' ? '' : path}`;
  const imageUrl = image.startsWith('http') ? image : `${runtimeEnv.siteUrl}${image}`;
  const fullTitle = title.includes('Minnie Miss') ? title : `${title} | Minnie Miss Spa & Salon`;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={canonicalUrl} />
      {noIndex && <meta name="robots" content="noindex,nofollow" />}

      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonicalUrl} />
      <meta property="og:type" content="website" />
      <meta property="og:image" content={imageUrl} />
      <meta property="og:locale" content="en_KE" />

      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={imageUrl} />

      {jsonLd && (
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      )}
    </Helmet>
  );
};

export default SEO;
