import swaggerUi from 'swagger-ui-express';
import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';

// YAMLファイルを読み込む
const swaggerYamlPath = path.join(__dirname, 'swagger.yaml');

if (!fs.existsSync(swaggerYamlPath)) {
  throw new Error(`Swagger YAML file not found: ${swaggerYamlPath}`);
}

const swaggerYaml = fs.readFileSync(swaggerYamlPath, 'utf8');
const swaggerSpec = yaml.load(swaggerYaml) as Record<string, unknown>;

// Swagger UI設定
export const swaggerOptions = {
  customCss: `
    .swagger-ui .topbar { display: none }
    .swagger-ui .info .title { color: #3b82f6; }
    .swagger-ui .scheme-container { background: #f8fafc; padding: 10px; border-radius: 4px; }
  `,
  customSiteTitle: 'Poke Server API Documentation'
};

export { swaggerSpec, swaggerUi };