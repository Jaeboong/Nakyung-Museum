# Nakyung Museum 구현 계획

> **For Claude:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** 예술대학교 졸업생 "나경"의 디지털 아트 뮤지엄 포트폴리오 웹사이트 구축

**Architecture:** Next.js App Router 기반 풀스택 애플리케이션. 공개 갤러리(WebGL 쉐이더 + GSAP 애니메이션)와 관리자 CMS를 분리된 route group으로 구성. PostgreSQL + Drizzle ORM으로 데이터 관리. Docker Compose 기반 로컬 검증을 기본으로 하고, 필요 시 `jhserver` 단일 호스트에 동일 스택을 수동 배치.

**Tech Stack:** Next.js 15, TypeScript, PostgreSQL 16, Drizzle ORM, NextAuth.js, GSAP, Lenis, WebGL/GLSL, Docker Compose, Nginx

**Design Doc:** `docs/plans/2026-03-14-nakyung-museum-design.md`

---

## Phase 1: 프로젝트 초기화 & 인프라

### Task 1: Next.js 프로젝트 생성 및 기본 설정

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `.env.example`, `.gitignore`
- Create: `src/app/layout.tsx`, `src/app/page.tsx`

**Step 1: Next.js 프로젝트 생성**

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

**Step 2: 프로젝트 의존성 설치**

```bash
# 코어
npm install gsap @gsap/react lenis

# DB & ORM
npm install drizzle-orm postgres
npm install -D drizzle-kit

# 인증
npm install next-auth@beta

# 이미지 처리
npm install sharp

# WebGL
npm install ogl
# (또는 raw WebGL — 쉐이더만 사용하므로 경량 라이브러리 또는 직접 구현)

# 유틸리티
npm install clsx zod
npm install -D @types/node
```

**Step 3: 환경 변수 파일 생성**

`.env.example`:
```env
# Database
DATABASE_URL=postgresql://nakyung:password@localhost:5432/nakyung_museum

# Auth
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000

# Upload
UPLOAD_DIR=./public/uploads
MAX_FILE_SIZE=10485760
```

**Step 4: next.config.ts 기본 설정**

```typescript
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    formats: ['image/webp', 'image/avif'],
  },
  webpack: (config) => {
    // GLSL 쉐이더 파일 로더
    config.module.rules.push({
      test: /\.(glsl|vs|fs|vert|frag)$/,
      use: ['raw-loader'],
    })
    return config
  },
}

export default nextConfig
```

**Step 5: 확인**

```bash
npm run dev
# http://localhost:3000 접속 확인
```

**Step 6: 커밋**

```bash
git add -A
git commit -m "init: Next.js 프로젝트 초기화 및 의존성 설치"
```

---

### Task 2: Docker Compose 환경 구성

**Files:**
- Create: `Dockerfile`
- Create: `docker-compose.yml`
- Create: `docker-compose.dev.yml`
- Create: `nginx/nginx.conf`
- Create: `.dockerignore`

**Step 1: .dockerignore 생성**

```
node_modules
.next
.git
*.md
docker-compose*.yml
nginx/
```

**Step 2: Dockerfile 작성**

```dockerfile
FROM node:20-alpine AS base

FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci --only=production

FROM base AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.ts ./next.config.ts
COPY --from=builder /app/drizzle ./drizzle

RUN mkdir -p /app/public/uploads && chown -R nextjs:nodejs /app/public/uploads

USER nextjs
EXPOSE 3000
CMD ["npm", "start"]
```

**Step 3: docker-compose.dev.yml (개발용)**

```yaml
services:
  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_USER: nakyung
      POSTGRES_PASSWORD: devpassword
      POSTGRES_DB: nakyung_museum
    ports:
      - "5432:5432"
    volumes:
      - db-data:/var/lib/postgresql/data

volumes:
  db-data:
```

**Step 4: docker-compose.yml (프로덕션)**

```yaml
services:
  app:
    build: .
    env_file: .env
    depends_on:
      db:
        condition: service_healthy
    volumes:
      - uploads:/app/public/uploads
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    env_file: .env.db
    volumes:
      - db-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U nakyung"]
      interval: 5s
      timeout: 5s
      retries: 5
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx/nginx.conf:/etc/nginx/conf.d/default.conf
      - ./nginx/certs:/etc/nginx/certs
    depends_on:
      - app
    restart: unless-stopped

volumes:
  db-data:
  uploads:
```

**Step 5: nginx.conf 작성**

```nginx
server {
    listen 80;
    server_name _;

    client_max_body_size 20M;

    location / {
        proxy_pass http://app:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

**Step 6: 개발용 DB 실행 확인**

```bash
docker compose -f docker-compose.dev.yml up -d
# psql -h localhost -U nakyung -d nakyung_museum 접속 확인
```

**Step 7: 커밋**

```bash
git add -A
git commit -m "infra: Docker Compose 환경 구성 (dev + prod + nginx)"
```

---

### Task 3: Drizzle ORM 스키마 & 마이그레이션

**Files:**
- Create: `drizzle.config.ts`
- Create: `src/lib/db/client.ts`
- Create: `src/lib/db/schema.ts`

**Step 1: drizzle.config.ts 작성**

```typescript
import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './src/lib/db/schema.ts',
  out: './drizzle',
  dialect: 'postgresql',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
})
```

**Step 2: DB 클라이언트 생성**

`src/lib/db/client.ts`:
```typescript
import { drizzle } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'
import * as schema from './schema'

const connectionString = process.env.DATABASE_URL!

const client = postgres(connectionString)
export const db = drizzle(client, { schema })
```

**Step 3: 스키마 정의**

`src/lib/db/schema.ts`:
```typescript
import {
  pgTable,
  uuid,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
} from 'drizzle-orm/pg-core'
import { relations } from 'drizzle-orm'

// 프로젝트 테이블
export const projects = pgTable('projects', {
  id: uuid('id').defaultRandom().primaryKey(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description').notNull().default(''),
  year: integer('year').notNull(),
  color: varchar('color', { length: 7 }).notNull().default('#FFFFFF'),
  thumbnailUrl: varchar('thumbnail_url', { length: 500 }),
  order: integer('order').notNull().default(0),
  isPublished: boolean('is_published').notNull().default(false),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// 작품 테이블
export const artworks = pgTable('artworks', {
  id: uuid('id').defaultRandom().primaryKey(),
  projectId: uuid('project_id')
    .notNull()
    .references(() => projects.id, { onDelete: 'cascade' }),
  title: varchar('title', { length: 255 }).notNull(),
  medium: varchar('medium', { length: 255 }).default(''),
  dimensions: varchar('dimensions', { length: 100 }).default(''),
  year: integer('year'),
  imageUrl: varchar('image_url', { length: 500 }).notNull(),
  thumbnailUrl: varchar('thumbnail_url', { length: 500 }),
  description: text('description'),
  order: integer('order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// 작가 프로필 테이블
export const artistProfile = pgTable('artist_profile', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  bio: text('bio').notNull().default(''),
  education: jsonb('education').$type<string[]>().default([]),
  exhibitions: jsonb('exhibitions').$type<{ title: string; year: number; venue: string }[]>().default([]),
  awards: jsonb('awards').$type<string[]>().default([]),
  profileImageUrl: varchar('profile_image_url', { length: 500 }),
  contacts: jsonb('contacts').$type<{
    email?: string
    instagram?: string
    behance?: string
  }>().default({}),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
})

// 사용자 테이블 (인증용)
export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
})

// 관계 정의
export const projectsRelations = relations(projects, ({ many }) => ({
  artworks: many(artworks),
}))

export const artworksRelations = relations(artworks, ({ one }) => ({
  project: one(projects, {
    fields: [artworks.projectId],
    references: [projects.id],
  }),
}))
```

**Step 4: 마이그레이션 생성 및 실행**

```bash
npx drizzle-kit generate
npx drizzle-kit push
```

**Step 5: 확인**

```bash
# DB에 테이블 생성 확인
npx drizzle-kit studio
# http://local.drizzle.studio 접속하여 테이블 확인
```

**Step 6: 커밋**

```bash
git add -A
git commit -m "feat: Drizzle ORM 스키마 정의 및 마이그레이션"
```

---

### Task 4: Repository 패턴 & 서비스 레이어

**Files:**
- Create: `src/lib/repositories/interfaces.ts`
- Create: `src/lib/repositories/ProjectRepository.ts`
- Create: `src/lib/repositories/ArtworkRepository.ts`
- Create: `src/lib/repositories/ArtistRepository.ts`
- Create: `src/lib/services/ProjectService.ts`
- Create: `src/lib/services/ArtworkService.ts`
- Create: `src/lib/services/ImageService.ts`
- Create: `src/types/project.ts`
- Create: `src/types/artwork.ts`
- Create: `src/types/artist.ts`

**Step 1: 타입 정의**

`src/types/project.ts`:
```typescript
export interface ProjectDTO {
  id: string
  slug: string
  title: string
  description: string
  year: number
  color: string
  thumbnailUrl: string | null
  order: number
  isPublished: boolean
  artworkCount?: number
  createdAt: Date
  updatedAt: Date
}

export interface CreateProjectInput {
  title: string
  slug: string
  description: string
  year: number
  color: string
}

export interface UpdateProjectInput {
  title?: string
  slug?: string
  description?: string
  year?: number
  color?: string
  thumbnailUrl?: string | null
  order?: number
  isPublished?: boolean
}
```

`src/types/artwork.ts`:
```typescript
export interface ArtworkDTO {
  id: string
  projectId: string
  title: string
  medium: string
  dimensions: string
  year: number | null
  imageUrl: string
  thumbnailUrl: string | null
  description: string | null
  order: number
  createdAt: Date
  updatedAt: Date
}

export interface CreateArtworkInput {
  projectId: string
  title: string
  medium?: string
  dimensions?: string
  year?: number
  imageUrl: string
  thumbnailUrl?: string
  description?: string
}

export interface UpdateArtworkInput {
  title?: string
  medium?: string
  dimensions?: string
  year?: number
  imageUrl?: string
  thumbnailUrl?: string
  description?: string
  order?: number
}
```

`src/types/artist.ts`:
```typescript
export interface ArtistProfileDTO {
  id: string
  name: string
  bio: string
  education: string[]
  exhibitions: { title: string; year: number; venue: string }[]
  awards: string[]
  profileImageUrl: string | null
  contacts: {
    email?: string
    instagram?: string
    behance?: string
  }
}

export interface UpdateArtistInput {
  name?: string
  bio?: string
  education?: string[]
  exhibitions?: { title: string; year: number; venue: string }[]
  awards?: string[]
  profileImageUrl?: string | null
  contacts?: {
    email?: string
    instagram?: string
    behance?: string
  }
}
```

**Step 2: Repository 인터페이스**

`src/lib/repositories/interfaces.ts`:
```typescript
import type { ProjectDTO, CreateProjectInput, UpdateProjectInput } from '@/types/project'
import type { ArtworkDTO, CreateArtworkInput, UpdateArtworkInput } from '@/types/artwork'
import type { ArtistProfileDTO, UpdateArtistInput } from '@/types/artist'

export interface IProjectRepository {
  findAll(publishedOnly?: boolean): Promise<ProjectDTO[]>
  findBySlug(slug: string): Promise<ProjectDTO | null>
  findById(id: string): Promise<ProjectDTO | null>
  create(input: CreateProjectInput): Promise<ProjectDTO>
  update(id: string, input: UpdateProjectInput): Promise<ProjectDTO>
  delete(id: string): Promise<void>
  reorder(ids: string[]): Promise<void>
}

export interface IArtworkRepository {
  findByProjectId(projectId: string): Promise<ArtworkDTO[]>
  findById(id: string): Promise<ArtworkDTO | null>
  create(input: CreateArtworkInput): Promise<ArtworkDTO>
  update(id: string, input: UpdateArtworkInput): Promise<ArtworkDTO>
  delete(id: string): Promise<void>
  reorder(ids: string[]): Promise<void>
}

export interface IArtistRepository {
  get(): Promise<ArtistProfileDTO | null>
  upsert(input: UpdateArtistInput): Promise<ArtistProfileDTO>
}
```

**Step 3: Repository 구현**

각 Repository에서 Drizzle ORM을 사용하여 CRUD 구현.
(구현 코드는 실행 시 작성 — 인터페이스 기반으로 TDD 진행)

**Step 4: ImageService 구현**

`src/lib/services/ImageService.ts`:
```typescript
import sharp from 'sharp'
import path from 'path'
import fs from 'fs/promises'

const UPLOAD_DIR = process.env.UPLOAD_DIR || './public/uploads'
const THUMBNAIL_WIDTH = 400
const DISPLAY_MAX_WIDTH = 1920

export class ImageService {
  async processUpload(
    buffer: Buffer,
    filename: string,
    projectSlug: string
  ): Promise<{ imageUrl: string; thumbnailUrl: string }> {
    const dir = path.join(UPLOAD_DIR, 'artworks', projectSlug)
    await fs.mkdir(dir, { recursive: true })

    const baseName = path.parse(filename).name
    const timestamp = Date.now()

    // 원본 → WebP (표시용)
    const imageName = `${baseName}-${timestamp}.webp`
    const imagePath = path.join(dir, imageName)
    await sharp(buffer)
      .resize(DISPLAY_MAX_WIDTH, null, { withoutEnlargement: true })
      .webp({ quality: 85 })
      .toFile(imagePath)

    // 썸네일 생성
    const thumbName = `${baseName}-${timestamp}-thumb.webp`
    const thumbPath = path.join(dir, thumbName)
    await sharp(buffer)
      .resize(THUMBNAIL_WIDTH)
      .webp({ quality: 75 })
      .toFile(thumbPath)

    return {
      imageUrl: `/uploads/artworks/${projectSlug}/${imageName}`,
      thumbnailUrl: `/uploads/artworks/${projectSlug}/${thumbName}`,
    }
  }

  async deleteImage(imageUrl: string): Promise<void> {
    const filePath = path.join('./public', imageUrl)
    await fs.unlink(filePath).catch(() => {})
  }
}
```

**Step 5: 커밋**

```bash
git add -A
git commit -m "feat: Repository 패턴 및 서비스 레이어 구현"
```

---

### Task 5: NextAuth 인증 설정

**Files:**
- Create: `src/lib/auth/config.ts`
- Create: `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/app/(admin)/layout.tsx` (인증 가드)

**Step 1: NextAuth 설정**

`src/lib/auth/config.ts`:
```typescript
import type { NextAuthConfig } from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import { db } from '@/lib/db/client'
import { users } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import bcrypt from 'bcryptjs'

export const authConfig: NextAuthConfig = {
  providers: [
    Credentials({
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const user = await db.query.users.findFirst({
          where: eq(users.email, credentials.email as string),
        })

        if (!user) return null

        const isValid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        )

        if (!isValid) return null

        return { id: user.id, email: user.email, name: user.name }
      },
    }),
  ],
  pages: {
    signIn: '/login',
  },
  session: {
    strategy: 'jwt',
  },
}
```

**Step 2: API Route**

```typescript
// src/app/api/auth/[...nextauth]/route.ts
import NextAuth from 'next-auth'
import { authConfig } from '@/lib/auth/config'

const handler = NextAuth(authConfig)
export { handler as GET, handler as POST }
```

**Step 3: 관리자 레이아웃 (인증 가드)**

```typescript
// src/app/(admin)/layout.tsx
import { redirect } from 'next/navigation'
import { auth } from '@/lib/auth/config'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session) {
    redirect('/login')
  }

  return (
    <div className="admin-layout">
      {/* 관리자 사이드바/헤더 */}
      <main>{children}</main>
    </div>
  )
}
```

**Step 4: 초기 관리자 계정 시드 스크립트**

```typescript
// scripts/seed-admin.ts
import { db } from '../src/lib/db/client'
import { users } from '../src/lib/db/schema'
import bcrypt from 'bcryptjs'

async function seed() {
  const hash = await bcrypt.hash('changeme', 12)
  await db.insert(users).values({
    email: 'admin@nakyung.museum',
    passwordHash: hash,
    name: 'Nakyung',
  })
  console.log('Admin user created')
  process.exit(0)
}

seed()
```

**Step 5: 커밋**

```bash
git add -A
git commit -m "feat: NextAuth 인증 설정 및 관리자 레이아웃 가드"
```

---

## Phase 2: 관리자 CMS

### Task 6: 관리자 대시보드 & 프로젝트 CRUD

**Files:**
- Create: `src/app/(admin)/dashboard/page.tsx`
- Create: `src/app/(admin)/projects/page.tsx`
- Create: `src/app/(admin)/projects/new/page.tsx`
- Create: `src/app/(admin)/projects/[id]/edit/page.tsx`
- Create: `src/app/api/projects/route.ts`
- Create: `src/app/api/projects/[id]/route.ts`
- Create: `src/app/api/projects/reorder/route.ts`
- Create: `src/components/admin/ProjectForm.tsx`

**구현 내용:**
- 프로젝트 목록 (드래그로 순서 변경)
- 프로젝트 생성/수정/삭제
- 공개/비공개 토글
- slug 자동 생성 (title 기반)
- Zod 유효성 검증

**Step 1-5:** 각 파일에 대해 TDD (테스트 → 구현 → 검증) 반복.
관리자 UI는 기능 우선 — 디자인은 기본적인 Tailwind로 구현.

**Step 6: 커밋**

```bash
git commit -m "feat: 관리자 프로젝트 CRUD 구현"
```

---

### Task 7: 작품 업로드 & CRUD

**Files:**
- Create: `src/app/(admin)/artworks/page.tsx`
- Create: `src/app/(admin)/artworks/[id]/edit/page.tsx`
- Create: `src/app/api/artworks/route.ts`
- Create: `src/app/api/artworks/[id]/route.ts`
- Create: `src/app/api/upload/route.ts`
- Create: `src/components/admin/ArtworkUploader.tsx`

**구현 내용:**
- 드래그&드롭 이미지 업로드
- sharp로 자동 WebP 변환 + 썸네일 생성
- 작품 메타데이터 편집 (제목, 재료, 크기, 연도, 설명)
- 프로젝트 내 작품 순서 변경 (드래그)
- 작품 삭제 (이미지 파일도 함께 삭제)

**커밋:**

```bash
git commit -m "feat: 작품 업로드 및 CRUD 구현 (WebP 변환, 썸네일 자동 생성)"
```

---

### Task 8: 작가 프로필 관리

**Files:**
- Create: `src/app/(admin)/profile/page.tsx`
- Create: `src/app/api/profile/route.ts`
- Create: `src/components/admin/ProfileForm.tsx`

**구현 내용:**
- 작가명, 바이오 편집
- 학력/전시 이력/수상 경력 동적 추가/삭제
- 프로필 사진 업로드
- 연락처/SNS 링크 편집

**커밋:**

```bash
git commit -m "feat: 작가 프로필 관리 페이지 구현"
```

---

## Phase 3: 공개 갤러리 — 기본 구조

### Task 9: 공개 레이아웃 (Lenis + 커스텀 커서 + 네비게이션)

**Files:**
- Create: `src/app/(public)/layout.tsx`
- Create: `src/components/public/layout/Navigation.tsx`
- Create: `src/components/public/layout/CustomCursor.tsx`
- Create: `src/components/public/layout/Preloader.tsx`
- Create: `src/components/public/layout/SmoothScroll.tsx`

**Step 1: Lenis 스무스 스크롤 래퍼**

`src/components/public/layout/SmoothScroll.tsx`:
```typescript
'use client'

import { ReactNode, useEffect, useRef } from 'react'
import Lenis from 'lenis'

export default function SmoothScroll({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.07,
      smoothWheel: true,
    })
    lenisRef.current = lenis

    function raf(time: number) {
      lenis.raf(time)
      requestAnimationFrame(raf)
    }
    requestAnimationFrame(raf)

    return () => {
      lenis.destroy()
    }
  }, [])

  return <>{children}</>
}
```

**Step 2: 커스텀 커서**

마우스 위치를 추적하는 원형 커서. 호버 가능한 요소 위에서 확대.
`data-cursor="pointer"` 속성으로 확대 대상 지정.

**Step 3: 미니멀 네비게이션**

좌상단 작가명 + 우상단 Exhibition / About 링크.
스크롤 시 배경 투명도 변화.

**Step 4: 프리로더**

카운터 `001 → 100` 애니메이션 + 페이드아웃.
`sessionStorage`로 재방문 시 스킵.

**커밋:**

```bash
git commit -m "feat: 공개 레이아웃 (Lenis 스무스 스크롤, 커스텀 커서, 네비게이션, 프리로더)"
```

---

### Task 10: 메인 페이지 — 갤러리 입구

**Files:**
- Create: `src/app/(public)/page.tsx`
- Create: `src/components/public/gallery/HeroSection.tsx`
- Create: `src/components/public/gallery/ProjectPreview.tsx`
- Create: `src/components/public/gallery/Footer.tsx`

**구현 내용:**
- 히어로 섹션: 대형 타이포 + 배경 이미지
- 프로젝트 프리뷰: DB에서 published 프로젝트 조회 → 대표 이미지 1장씩
- GSAP ScrollTrigger로 등장 애니메이션
- 푸터: 연락처, SNS 링크

**데이터 페칭:**
```typescript
// Server Component에서 직접 Repository 호출
import { ProjectRepository } from '@/lib/repositories/ProjectRepository'

export default async function HomePage() {
  const repo = new ProjectRepository()
  const projects = await repo.findAll(true) // publishedOnly
  // ...
}
```

**커밋:**

```bash
git commit -m "feat: 메인 페이지 구현 (히어로, 프로젝트 프리뷰, 푸터)"
```

---

### Task 11: 전시관 페이지 (`/exhibition`)

**Files:**
- Create: `src/app/(public)/exhibition/page.tsx`
- Create: `src/components/public/gallery/ProjectCard.tsx`

**구현 내용:**
- 전체 공개 프로젝트 목록
- 교대 레이아웃 (홀수: 좌 이미지+우 텍스트 / 짝수: 우 이미지+좌 텍스트)
- GSAP ScrollTrigger로 스크롤 진입 애니메이션
- 프로젝트 클릭 시 상세 페이지로 이동

**커밋:**

```bash
git commit -m "feat: 전시관 페이지 구현 (프로젝트 목록, 교대 레이아웃)"
```

---

### Task 12: 프로젝트 상세 페이지 (`/exhibition/[slug]`)

**Files:**
- Create: `src/app/(public)/exhibition/[slug]/page.tsx`
- Create: `src/components/public/gallery/ArtworkViewer.tsx`
- Create: `src/components/public/gallery/ProjectNav.tsx`
- Create: `src/components/public/gallery/ArtworkCaption.tsx`

**구현 내용:**
- 프로젝트 타이틀 + 설명 (상단)
- 작품들이 스크롤에 따라 하나씩 등장
- 작품마다 다른 레이아웃 변주 (풀스크린, 좌정렬+캡션, 센터 등)
- 각 작품에 캡션 (제목, 재료, 크기, 연도)
- GSAP ScrollTrigger로 등장 애니메이션 (페이드 인, 스케일 업, 패럴랙스)
- 마지막에 다음/이전 프로젝트 네비게이션

**커밋:**

```bash
git commit -m "feat: 프로젝트 상세 페이지 구현 (작품 감상 동선, 캡션, 프로젝트 간 네비게이션)"
```

---

### Task 13: 작가 소개 페이지 (`/about`)

**Files:**
- Create: `src/app/(public)/about/page.tsx`
- Create: `src/components/public/about/ArtistProfile.tsx`

**구현 내용:**
- 프로필 이미지 (대형)
- 바이오 텍스트 (큰 세리프 타이포)
- 학력, 전시 이력, 수상 경력 — 에디토리얼 그리드 레이아웃
- 연락처/SNS 링크
- GSAP 스크롤 애니메이션

**커밋:**

```bash
git commit -m "feat: 작가 소개 페이지 구현 (에디토리얼 매거진 스타일)"
```

---

## Phase 4: WebGL 쉐이더 & 고급 인터랙션

### Task 14: WebGL 쉐이더 인프라

**Files:**
- Create: `src/components/public/webgl/ShaderCanvas.tsx`
- Create: `src/components/public/webgl/hooks/useShader.ts`
- Create: `src/components/public/webgl/hooks/useScrollSpeed.ts`
- Create: `src/components/public/webgl/shaders/common.glsl` (공통 유틸)

**구현 내용:**
- WebGL 2.0 캔버스 래퍼 컴포넌트 (이미지 텍스처 로딩, uniform 관리)
- `useShader` 훅: 캔버스 초기화, 쉐이더 컴파일, 렌더 루프
- `useScrollSpeed` 훅: Lenis 스크롤 속도 감지
- IntersectionObserver로 뷰포트 밖 캔버스 비활성화 (퍼포먼스)

**커밋:**

```bash
git commit -m "feat: WebGL 쉐이더 인프라 (캔버스 래퍼, 쉐이더 훅, 스크롤 속도 감지)"
```

---

### Task 15: 개별 쉐이더 효과 구현

**Files:**
- Create: `src/components/public/webgl/shaders/ripple.frag`
- Create: `src/components/public/webgl/shaders/melt.frag`
- Create: `src/components/public/webgl/shaders/noise.frag`
- Create: `src/components/public/webgl/shaders/reveal.frag`
- Create: `src/components/public/webgl/shaders/grain.frag`
- Create: `src/components/public/webgl/shaders/vertex.vert` (공통 vertex)

**각 쉐이더 설명:**

1. **ripple.frag** — 호버 물결 효과
   - Uniforms: `u_mouse`, `u_time`, `u_intensity`
   - 마우스 위치에서 동심원 물결 생성

2. **melt.frag** — 페이지 전환 효과
   - Uniforms: `u_progress`, `u_texture1`, `u_texture2`
   - 노이즈 기반 디졸브 전환

3. **noise.frag** — 스크롤 노이즈 효과
   - Uniforms: `u_scrollSpeed`, `u_time`
   - 스크롤 속도에 비례하는 RGB 분리 + 노이즈

4. **reveal.frag** — 이미지 리빌
   - Uniforms: `u_progress`
   - 노이즈 마스크로 점진적 이미지 노출

5. **grain.frag** — 필름 그레인
   - Uniforms: `u_time`, `u_intensity`
   - 전체 화면 오버레이 필름 그레인

**커밋:**

```bash
git commit -m "feat: GLSL 쉐이더 효과 구현 (ripple, melt, noise, reveal, grain)"
```

---

### Task 16: 쉐이더를 갤러리 페이지에 통합

**Files:**
- Modify: `src/components/public/gallery/ProjectCard.tsx` (호버 쉐이더 추가)
- Modify: `src/components/public/gallery/ArtworkViewer.tsx` (스크롤 쉐이더 추가)
- Modify: `src/components/public/gallery/HeroSection.tsx` (패럴랙스+그레인 추가)
- Create: `src/components/public/layout/PageTransition.tsx` (melt 전환)

**구현 내용:**
- ProjectCard: 마우스 호버 시 ripple 쉐이더 활성화
- ArtworkViewer: 스크롤 속도에 따른 noise 쉐이더 + 진입 시 reveal
- HeroSection: 마우스 패럴랙스 + 필름 그레인 오버레이
- PageTransition: Next.js `usePathname` 변경 감지 → melt 트랜지션

**커밋:**

```bash
git commit -m "feat: WebGL 쉐이더를 갤러리 페이지에 통합"
```

---

### Task 17: GSAP ScrollTrigger 애니메이션 통합

**Files:**
- Create: `src/hooks/useScrollAnimation.ts`
- Modify: 각 공개 페이지 컴포넌트에 ScrollTrigger 적용

**구현 내용:**
- 텍스트 stagger 등장 (splitText → 글자별 페이드 인)
- 이미지 클립 마스크 리빌
- 패럴랙스 스크롤 (이미지와 텍스트 다른 속도)
- GSAP + Lenis 연동 (`ScrollTrigger.scrollerProxy`)

**커밋:**

```bash
git commit -m "feat: GSAP ScrollTrigger 애니메이션 통합 (텍스트 stagger, 이미지 리빌, 패럴랙스)"
```

---

## Phase 5: 마무리 & 로컬 검증

### Task 18: 퍼포먼스 최적화

**구현 내용:**
- Next.js Image 컴포넌트로 이미지 최적화
- 쉐이더 품질 토글 구현 (GPU 성능 감지 → 자동 폴백)
- WebGL 캔버스 IntersectionObserver 최적화
- 폰트 서브셋 & preload
- Lighthouse 성능 점수 확인

**커밋:**

```bash
git commit -m "perf: 이미지 최적화, 쉐이더 품질 토글, 폰트 최적화"
```

---

### Task 19: 로컬 전용 런타임 정책 및 선택적 jhserver 메모

**Files:**
- Update: `.env.example`
- Update: repo-safe 런타임 문서/예시

**구현 내용:**
- `localhost` / `127.0.0.1`를 로컬 검증 기본값으로 고정
- `npm run dev`의 `127.0.0.1` 바인딩을 유지
- 범용 외부 IP 개발 접근 가이드는 제거
- 원격 메모가 필요하면 `jhserver` (`ubuntu@168.107.25.12`)만 선택적 후속 대상으로 기록

**커밋:**

```bash
git commit -m "docs(runtime): align local-only policy and optional jhserver notes"
```

---

### Task 20: 최종 통합 테스트 & 로컬 릴리스 검증

**구현 내용:**
- 전체 페이지 동작 확인 (메인, 전시관, 프로젝트 상세, 작가 소개)
- 관리자 CRUD 동작 확인
- WebGL 쉐이더 렌더링 확인
- Docker Compose 로컬 빌드 테스트
- `npm test`, `npm run lint`, `npm run build` 로컬 검증

**커밋:**

```bash
git commit -m "release(local): finalize museum verification baseline"
```

---

## 태스크 의존성 요약

```
Task 1 (Next.js 초기화)
  └→ Task 2 (Docker Compose)
      └→ Task 3 (Drizzle 스키마)
          └→ Task 4 (Repository + Service)
              ├→ Task 5 (인증)
              │   └→ Task 6 (프로젝트 CRUD)
              │       └→ Task 7 (작품 CRUD)
              │           └→ Task 8 (작가 프로필)
              └→ Task 9 (공개 레이아웃)
                  ├→ Task 10 (메인 페이지)
                  ├→ Task 11 (전시관)
                  ├→ Task 12 (프로젝트 상세)
                  └→ Task 13 (작가 소개)
                      └→ Task 14 (쉐이더 인프라)
                          └→ Task 15 (쉐이더 구현)
                              └→ Task 16 (쉐이더 통합)
                                  └→ Task 17 (GSAP 통합)
                                      └→ Task 18 (최적화)
                                          └→ Task 19 (로컬 런타임 정책)
                                              └→ Task 20 (로컬 릴리스 검증)
```

## 병렬 가능 태스크

- Task 6-8 (관리자 CMS) ↔ Task 9-13 (공개 갤러리) — Task 4 완료 후 동시 진행 가능
- Task 14-15 (쉐이더) — 공개 갤러리 기본 구조(Task 9-13)와 독립적으로 개발 가능
