import fs from 'fs-extra';
import path from 'path';

/**
 * Inspects the repository root to determine the technology stack.
 * @param {string} repoPath - The path to the cloned repository root.
 * @returns {Promise<string[]>} - An array of technologies.
 */
export async function parseTechStack(repoPath) {
    const techStack = new Set();

    // ── File path helpers ────────────────────────────────────────────────────
    const p = (...parts) => path.join(repoPath, ...parts);
    const exists = (...parts) => fs.pathExists(p(...parts));

    // ── JavaScript / Node ecosystem ──────────────────────────────────────────
    if (await exists('package.json')) {
        techStack.add('Node.js');
        try {
            const pkg = await fs.readJson(p('package.json'));
            const deps = { ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies };

            // Runtimes / Bundlers
            if (deps['typescript']) techStack.add('TypeScript');
            if (deps['vite'])        techStack.add('Vite');
            if (deps['webpack'])     techStack.add('Webpack');
            if (deps['esbuild'])     techStack.add('esbuild');
            if (deps['rollup'])      techStack.add('Rollup');
            if (deps['turbo'] || deps['turborepo']) techStack.add('Turborepo');

            // Frontend Frameworks
            if (deps['react'] || deps['react-dom']) techStack.add('React');
            if (deps['vue'])                         techStack.add('Vue.js');
            if (deps['@angular/core'])               techStack.add('Angular');
            if (deps['svelte'])                      techStack.add('Svelte');
            if (deps['solid-js'])                    techStack.add('SolidJS');
            if (deps['preact'])                      techStack.add('Preact');

            // Meta-Frameworks
            if (deps['next'])    techStack.add('Next.js');
            if (deps['nuxt'] || deps['nuxt3'] || deps['@nuxt/kit']) techStack.add('Nuxt');
            if (deps['@remix-run/react'] || deps['@remix-run/node'])  techStack.add('Remix');
            if (deps['gatsby'])  techStack.add('Gatsby');
            if (deps['astro'])   techStack.add('Astro');
            if (deps['@sveltejs/kit']) techStack.add('SvelteKit');

            // Backend Frameworks
            if (deps['express'])          techStack.add('Express.js');
            if (deps['fastify'])          techStack.add('Fastify');
            if (deps['koa'])              techStack.add('Koa');
            if (deps['hapi'] || deps['@hapi/hapi']) techStack.add('Hapi');
            if (deps['nestjs'] || deps['@nestjs/core']) techStack.add('NestJS');
            if (deps['hono'])             techStack.add('Hono');

            // Styling
            if (deps['tailwindcss'])      techStack.add('Tailwind CSS');
            if (deps['styled-components']) techStack.add('Styled Components');
            if (deps['@emotion/react'])   techStack.add('Emotion');
            if (deps['sass'] || deps['node-sass']) techStack.add('Sass');

            // State Management
            if (deps['redux'] || deps['@reduxjs/toolkit']) techStack.add('Redux');
            if (deps['zustand'])  techStack.add('Zustand');
            if (deps['jotai'])    techStack.add('Jotai');
            if (deps['recoil'])   techStack.add('Recoil');
            if (deps['mobx'])     techStack.add('MobX');

            // Databases / ORMs
            if (deps['mongoose'])         techStack.add('MongoDB/Mongoose');
            if (deps['prisma'] || deps['@prisma/client']) techStack.add('Prisma');
            if (deps['sequelize'])        techStack.add('Sequelize');
            if (deps['typeorm'])          techStack.add('TypeORM');
            if (deps['drizzle-orm'])      techStack.add('Drizzle ORM');
            if (deps['pg'] || deps['postgres']) techStack.add('PostgreSQL');
            if (deps['mysql2'] || deps['mysql']) techStack.add('MySQL');
            if (deps['ioredis'] || deps['redis']) techStack.add('Redis');
            if (deps['@supabase/supabase-js'])  techStack.add('Supabase');
            if (deps['firebase'] || deps['firebase-admin']) techStack.add('Firebase');

            // API / Data Fetching
            if (deps['graphql'] || deps['@apollo/client'] || deps['apollo-server']) techStack.add('GraphQL');
            if (deps['axios'])  techStack.add('Axios');
            if (deps['swr'])    techStack.add('SWR');
            if (deps['@tanstack/react-query'] || deps['react-query']) techStack.add('TanStack Query');
            if (deps['trpc'] || deps['@trpc/server']) techStack.add('tRPC');

            // Auth
            if (deps['@clerk/nextjs'] || deps['@clerk/clerk-react']) techStack.add('Clerk');
            if (deps['next-auth'] || deps['@auth/core']) techStack.add('NextAuth');
            if (deps['passport'])  techStack.add('Passport.js');
            if (deps['jsonwebtoken']) techStack.add('JWT');

            // Testing
            if (deps['jest'])    techStack.add('Jest');
            if (deps['vitest']) techStack.add('Vitest');
            if (deps['cypress']) techStack.add('Cypress');
            if (deps['playwright'] || deps['@playwright/test']) techStack.add('Playwright');

            // Cloud / Serverless
            if (deps['@aws-sdk/client-s3'] || deps['aws-sdk']) techStack.add('AWS SDK');
            if (deps['@google-cloud/storage']) techStack.add('Google Cloud');
            if (deps['@vercel/og']) techStack.add('Vercel');
        } catch {
            // silently ignore parse errors
        }
    }

    // ── Python ecosystem ─────────────────────────────────────────────────────
    if (await exists('requirements.txt') || await exists('pyproject.toml') || await exists('Pipfile')) {
        techStack.add('Python');
        try {
            const readTxt = async (file) => {
                if (await exists(file)) return (await fs.readFile(p(file), 'utf-8')).toLowerCase();
                return '';
            };
            const reqs = await readTxt('requirements.txt');
            const pipfile = await readTxt('Pipfile');
            const pyproject = await readTxt('pyproject.toml');
            const all = reqs + pipfile + pyproject;

            if (all.includes('django'))         techStack.add('Django');
            if (all.includes('flask'))          techStack.add('Flask');
            if (all.includes('fastapi'))        techStack.add('FastAPI');
            if (all.includes('uvicorn') || all.includes('gunicorn')) techStack.add('ASGI/WSGI Server');
            if (all.includes('sqlalchemy'))     techStack.add('SQLAlchemy');
            if (all.includes('pydantic'))       techStack.add('Pydantic');
            if (all.includes('celery'))         techStack.add('Celery');
            if (all.includes('pandas'))         techStack.add('Pandas');
            if (all.includes('numpy'))          techStack.add('NumPy');
            if (all.includes('pytorch') || all.includes('torch')) techStack.add('PyTorch');
            if (all.includes('tensorflow'))     techStack.add('TensorFlow');
            if (all.includes('scikit-learn') || all.includes('sklearn')) techStack.add('scikit-learn');
            if (all.includes('streamlit'))      techStack.add('Streamlit');
        } catch { /* ignore */ }
    }

    // ── Java / JVM ecosystem ─────────────────────────────────────────────────
    if (await exists('pom.xml')) {
        techStack.add('Java');
        techStack.add('Maven');
        try {
            const pom = await fs.readFile(p('pom.xml'), 'utf-8');
            if (pom.includes('spring-boot'))     techStack.add('Spring Boot');
            if (pom.includes('spring-webmvc'))   techStack.add('Spring MVC');
            if (pom.includes('quarkus'))         techStack.add('Quarkus');
            if (pom.includes('micronaut'))       techStack.add('Micronaut');
            if (pom.includes('hibernate'))       techStack.add('Hibernate');
        } catch { /* ignore */ }
    }
    if (await exists('build.gradle') || await exists('build.gradle.kts')) {
        techStack.add('Gradle');
        try {
            const gradle = await fs.readFile(p(await exists('build.gradle') ? 'build.gradle' : 'build.gradle.kts'), 'utf-8');
            if (gradle.includes('kotlin'))  { techStack.add('Kotlin'); }
            else                            { techStack.add('Java'); }
            if (gradle.includes('spring-boot')) techStack.add('Spring Boot');
        } catch { /* ignore */ }
    }

    // ── Go ───────────────────────────────────────────────────────────────────
    if (await exists('go.mod')) {
        techStack.add('Go');
        try {
            const goMod = await fs.readFile(p('go.mod'), 'utf-8');
            if (goMod.includes('gin-gonic/gin'))  techStack.add('Gin');
            if (goMod.includes('go-chi/chi'))     techStack.add('Chi');
            if (goMod.includes('gofiber/fiber'))  techStack.add('Fiber');
            if (goMod.includes('gorm.io'))        techStack.add('GORM');
        } catch { /* ignore */ }
    }

    // ── Rust ─────────────────────────────────────────────────────────────────
    if (await exists('Cargo.toml')) {
        techStack.add('Rust');
        try {
            const cargo = await fs.readFile(p('Cargo.toml'), 'utf-8');
            if (cargo.includes('actix-web'))  techStack.add('Actix Web');
            if (cargo.includes('axum'))       techStack.add('Axum');
            if (cargo.includes('tokio'))      techStack.add('Tokio');
        } catch { /* ignore */ }
    }

    // ── Ruby ─────────────────────────────────────────────────────────────────
    if (await exists('Gemfile')) {
        techStack.add('Ruby');
        try {
            const gemfile = await fs.readFile(p('Gemfile'), 'utf-8');
            if (gemfile.includes('rails'))    techStack.add('Ruby on Rails');
            if (gemfile.includes('sinatra'))  techStack.add('Sinatra');
        } catch { /* ignore */ }
    }

    // ── PHP ───────────────────────────────────────────────────────────────────
    if (await exists('composer.json')) {
        techStack.add('PHP');
        try {
            const comp = await fs.readJson(p('composer.json'));
            const deps = { ...comp.require, ...comp['require-dev'] };
            if (deps['laravel/framework']) techStack.add('Laravel');
            if (deps['symfony/symfony'] || deps['symfony/framework-bundle']) techStack.add('Symfony');
        } catch { /* ignore */ }
    }

    // ── DevOps / Infrastructure ───────────────────────────────────────────────
    if (await exists('Dockerfile') || await exists('docker-compose.yml') || await exists('docker-compose.yaml')) {
        techStack.add('Docker');
    }
    if (await exists('kubernetes') || await exists('k8s') || await exists('helm')) {
        techStack.add('Kubernetes');
    }
    if (
        await exists('.github', 'workflows') ||
        await exists('.gitlab-ci.yml') ||
        await exists('Jenkinsfile') ||
        await exists('.circleci')
    ) {
        techStack.add('CI/CD');
    }
    if (await exists('terraform') || await exists('main.tf')) {
        techStack.add('Terraform');
    }

    return Array.from(techStack);
}
