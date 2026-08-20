import vinext from "vinext";
import { defineConfig } from "vite";

/**
 * Configuración de ejecución para Cloudflare Workers.
 *
 * `main` señala el archivo que recibe cada petición HTTP y `nodejs_compat`
 * habilita las API de Node que Vinext necesita durante el renderizado.
 */
const workerConfig = {
  main: "./worker/index.ts",
  compatibility_flags: ["nodejs_compat"],
};

export default defineConfig(async () => {
  // Wrangler y Miniflare guardan sus archivos de trabajo dentro del proyecto.
  // Las variables privadas de la aplicación deben permanecer en `.env*`.
  process.env.WRANGLER_WRITE_LOGS ??= "false";
  process.env.WRANGLER_LOG_PATH ??= ".wrangler/logs";
  process.env.MINIFLARE_REGISTRY_PATH ??= ".wrangler/registry";

  // La importación diferida permite establecer las rutas antes de iniciar Wrangler.
  const { cloudflare } = await import("@cloudflare/vite-plugin");

  return {
    plugins: [
      // Vinext interpreta la carpeta `app` y genera las rutas del marketplace.
      vinext(),
      // El plugin de Cloudflare produce el Worker que sirve la aplicación.
      cloudflare({
        viteEnvironment: { name: "rsc", childEnvironments: ["ssr"] },
        config: workerConfig,
      }),
    ],
  };
});
