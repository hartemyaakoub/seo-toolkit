#!/usr/bin/env node
/**
 * seo-toolkit CLI — `npx @mystoq/seo-toolkit <command>`
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { argv, exit } from 'node:process';
import {
  generateLlmsTxt,
  generateRobotsTxt,
  generateSitemap,
  schemaOrganization,
  jsonLdScript,
} from '../src/index.js';

const [, , cmd, ...rest] = argv;

const HELP = `
@mystoq/seo-toolkit — SEO weapon for the AI-aware web

Usage:
  npx @mystoq/seo-toolkit <command> [options]

Commands:
  init                 Generate llms.txt + robots.txt + organization JSON-LD
  llmstxt [file]       Generate llms.txt from a config JSON file
  robots [file]        Generate robots.txt from a config JSON file
  sitemap [file]       Generate sitemap.xml from a JSON array
  schema:org [file]    Generate Organization JSON-LD
  help                 Show this help

Examples:
  npx @mystoq/seo-toolkit init
  npx @mystoq/seo-toolkit llmstxt llms.config.json
  echo '[{"loc":"https://example.com"}]' > urls.json && npx @mystoq/seo-toolkit sitemap urls.json
`;

function loadConfig(file) {
  if (!file) {
    console.error('Missing config file argument');
    exit(1);
  }
  if (!existsSync(file)) {
    console.error(`Config file not found: ${file}`);
    exit(1);
  }
  return JSON.parse(readFileSync(file, 'utf8'));
}

switch (cmd) {
  case 'init': {
    const llms = generateLlmsTxt({
      title: 'Your Site',
      summary: 'One-line description of your site.',
      sections: [{
        title: 'Documentation',
        links: [{ text: 'Home', url: 'https://example.com' }],
      }],
    });
    writeFileSync('llms.txt', llms);

    const robots = generateRobotsTxt({
      sitemap: 'https://example.com/sitemap.xml',
      aiCrawlers: 'allow',
    });
    writeFileSync('robots.txt', robots);

    const org = schemaOrganization({
      name: 'Your Organization',
      url: 'https://example.com',
      logo: 'https://example.com/logo.png',
    });
    writeFileSync('organization.jsonld', JSON.stringify(org, null, 2));

    console.log('✓ Generated: llms.txt, robots.txt, organization.jsonld');
    break;
  }

  case 'llmstxt': {
    const cfg = loadConfig(rest[0]);
    process.stdout.write(generateLlmsTxt(cfg));
    break;
  }

  case 'robots': {
    const cfg = loadConfig(rest[0]);
    process.stdout.write(generateRobotsTxt(cfg));
    break;
  }

  case 'sitemap': {
    const urls = loadConfig(rest[0]);
    process.stdout.write(generateSitemap(urls));
    break;
  }

  case 'schema:org': {
    const cfg = loadConfig(rest[0]);
    process.stdout.write(jsonLdScript(schemaOrganization(cfg)));
    break;
  }

  case 'help':
  case '--help':
  case '-h':
  case undefined:
    console.log(HELP);
    break;

  default:
    console.error(`Unknown command: ${cmd}`);
    console.log(HELP);
    exit(1);
}
