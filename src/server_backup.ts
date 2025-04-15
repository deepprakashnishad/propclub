import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import express from 'express';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
// import fetch from 'node-fetch'; // or any HTTP lib you like

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = resolve(serverDistFolder, '../browser');

const app = express();
const angularApp = new AngularNodeAppEngine();

/**
 * Example Express Rest API endpoints can be defined here.
 * Uncomment and define endpoints as necessary.
 *
 * Example:
 * ```ts
 * app.get('/api/**', (req, res) => {
 *   // Handle API request
 * });
 * ```
 */

 /*app.get('/property-viewer/:id', async (req, res, next) => {
    const propertyId = req.params.id;

    const propertyId = req.params.id;

  // Fetch the property from your database or API
  let property;
  try {
    const apiResponse = await fetch(`https://your-api.com/api/property/${propertyId}`);
    property = await apiResponse.json();
  } catch (err) {
    console.error('Error fetching property data:', err);
    return next();
  }

  const meta = {
    title: property.title || 'Hot Property Deal!',
    description: property.description || `Location: ${property.location}, Size: ${property.size}, Price: ₹${property.price}`,
    image: property.image || 'https://yourdomain.com/assets/default-property.jpg',
    url: `https://yourdomain.com${req.originalUrl}`,
  };

  const response = await angularApp.handle(req);
  if (!response) return next();

  let html = await response.text();

  const metaTags = `
    <meta property="og:title" content="${meta.title}" />
    <meta property="og:description" content="${meta.description}" />
    <meta property="og:image" content="${meta.image}" />
    <meta property="og:url" content="${meta.url}" />
    <meta property="og:type" content="website" />
    <meta name="twitter:card" content="summary_large_image" />
  `;

  html = html.replace('</head>', `${metaTags}</head>`);
  res.status(response.status).send(html);
});*/

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use('/**', (req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

/**
 * Start the server if this module is the main entry point.
 * The server listens on the port defined by the `PORT` environment variable, or defaults to 4000.
 */
if (isMainModule(import.meta.url)) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, () => {
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

/**
 * Request handler used by the Angular CLI (for dev-server and during build) or Firebase Cloud Functions.
 */
export const reqHandler = createNodeRequestHandler(app);
