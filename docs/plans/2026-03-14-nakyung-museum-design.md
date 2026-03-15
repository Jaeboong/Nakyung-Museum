# Nakyung Museum - 디지털 아트 뮤지엄 디자인 문서

> 작성일: 2026-03-14
> 상태: **확정** (전체 섹션 승인 완료)

---

## 개요

예술대학교 졸업생 "나경"의 포트폴리오 웹사이트.
회화, 일러스트, 그래픽 디자인 작품을 [aristidebenoist.com](https://aristidebenoist.com)에서 영감받은
예술적이고 감각적인 디지털 아트 뮤지엄으로 전시한다.

### 핵심 요구사항

| 항목 | 내용 |
|------|------|
| 작품 | 회화/일러스트 + 그래픽 디자인, 20-40점 |
| 분류 | 프로젝트별 |
| 핵심 페이지 | 전시 갤러리 + 작가 소개 + **작가 관리 페이지** |
| 향후 확장 | AI 도슨트 (RAG + LLM + pgvector) - MVP 아님 |
| 타겟 관람객 | 복합적 (포트폴리오 + 전시 + 개인 공유) |
| 배포 | 기본은 로컬 검증, 필요 시 단일 호스트 `jhserver` (`168.107.25.12`)만 후속 메모 |
| 개발 환경 | RTX 2060, 32GB RAM, VS Code + AI 어시스턴트 |
| 모바일 대응 | 데스크톱 전용 |
| 런타임 정책 | `localhost`/`127.0.0.1` 기본, 상시 CI/CD 없음 |

### 기술 스택 (A안 채택)

- **프레임워크**: Next.js (App Router)
- **애니메이션**: GSAP (ScrollTrigger)
- **스무스 스크롤**: Lenis
- **시각 효과**: 커스텀 WebGL/GLSL 쉐이더
- **DB**: PostgreSQL 16 (Docker 컨테이너)
- **ORM**: Drizzle ORM
- **인증**: NextAuth.js
- **배포/런타임**: Docker Compose (app + db + nginx) 기반 로컬 검증
- **원격 메모**: 필요 시 `jhserver` (`ubuntu@168.107.25.12`) 단일 호스트만 수동 후속 대상
- **스타일링**: 추후 결정

### 레퍼런스

- [aristidebenoist.com](https://aristidebenoist.com) — 주 영감 소스
  - 바닐라 JS SPA, 커스텀 GLSL 쉐이더, JS 총 67KB
  - 다크 테마 (#141414), 뮤트 텍스트 (#bac4b8)
  - 커스텀 타이포그래피 (Timmons NY, Founders Grotesk)
  - WebGL 이미지 왜곡, 부드러운 전환
  - 스크롤 재킹 없음, 프리로더를 디자인 요소로 활용

---

## 섹션 1: 사이트 구조 & 네비게이션 (확정)

### 페이지 구성

```
공개 (관람객용):
/                    → 메인 (갤러리 입구)
/exhibition          → 전시관 (프로젝트 목록 + 스크롤 갤러리)
/exhibition/[slug]   → 프로젝트 상세 (해당 프로젝트의 작품들)
/about               → 작가 소개

관리자 (작가용, 인증 필요):
/dashboard           → 대시보드
/projects            → 프로젝트 목록/관리
/projects/new        → 새 프로젝트 생성
/projects/[id]/edit  → 프로젝트 편집
/artworks            → 작품 목록/관리
/artworks/[id]/edit  → 작품 편집
/profile             → 작가 정보 수정
```

### 네비게이션

- 화면 상단 또는 모서리에 미니멀한 고정 네비게이션
- 좌상단에 작가명 고정
- 텍스트 기반 네비 항목: Exhibition / About
- 네비 텍스트에 엘레강트한 세리프 또는 디스플레이 서체 사용
- 페이지 전환 시 WebGL 쉐이더 트랜지션 (Melt/Slide 디스토션)

### 사용자 동선

```
메인(입구) → 전시관(프로젝트 목록) → 프로젝트 상세(작품 감상) → 작가 소개
     ↑              ↑                        ↑                    ↑
     └──────────────┴────────────────────────┴────────────────────┘
                    (고정 네비게이션으로 어디서든 자유롭게 이동)
```

- 메인 페이지에서 전시관으로 자연스러운 유도
- 전시관에서 프로젝트 선택 → 작품을 순서대로 감상
- 작품 간 이동은 스크롤 또는 키보드 화살표
- 프로젝트 끝에서 다음/이전 프로젝트 유도

---

## 섹션 2: 비주얼 디자인 방향 (확정)

### 컬러 스킴 — 다크 뮤지엄 톤

| 요소 | 컬러 | 용도 |
|------|------|------|
| 배경 | `#0A0A0A` ~ `#141414` | 깊은 블랙 — 작품이 돋보이는 어둠 |
| 주 텍스트 | `#E8E4DF` | 따뜻한 오프화이트 — 갤러리 조명 느낌 |
| 보조 텍스트 | `#6B6B6B` | 뮤트 그레이 — 캡션, 메타데이터 |
| 액센트 | 프로젝트별 고유 컬러 | 각 프로젝트에 개성 부여 |
| 호버/인터랙션 | `#FFFFFF` | 순백 — 인터랙션 피드백 |

### 타이포그래피

| 용도 | 방향 | 예시 |
|------|------|------|
| 제목/작품명 | 엘레강트 세리프 또는 컨덴스드 디스플레이 | Cormorant Garamond, Playfair Display |
| 본문/캡션 | 깔끔한 산세리프 | Syne, Inter, Satoshi |
| 숫자/인덱스 | 모노스페이스 또는 기하학적 | Space Mono, JetBrains Mono |

- 제목 타이포는 **뷰포트 크기 급**으로 사용 — 타이포 자체가 디자인 요소
- Aristide 스타일: 프로젝트명이 화면을 지배하는 레이아웃

### 전체 분위기

> "현대미술관의 조용한 어둠 속에서 스포트라이트를 받는 작품"

- 넉넉한 여백 — 작품에 숨 쉴 공간을 줌
- 과한 장식 없이 빛과 그림자, 텍스트와 이미지의 긴장감
- 로딩 화면도 디자인 요소 (카운터 또는 작가명이 천천히 드러남)

---

## 섹션 3: 메인 페이지 — 갤러리 입구 (확정)

### 구성 (위→아래 스크롤 순서)

#### 1. 로딩 → 인트로
- Aristide 스타일의 카운터 로딩 (`001 → 100`)
- 로딩 완료 시 배경이 서서히 밝아지며 메인 비주얼이 드러남
- 쉐이더 효과: 노이즈에서 선명하게 이미지가 나타남

#### 2. 히어로 섹션
- 뮤지엄 이름 또는 작가명이 뷰포트 전체를 채우는 대형 타이포
- 배경: 대표 작품 이미지가 WebGL 쉐이더로 미세하게 일렁임
- 마우스 움직임에 따라 이미지가 미묘하게 반응 (패럴랙스 디스토션)

#### 3. 프로젝트 프리뷰 (스크롤 유도)
- 스크롤하면 프로젝트 썸네일들이 하나씩 등장
- 각 프로젝트: **대표 이미지 1장** + 프로젝트명 + 간단한 설명
- 호버 시 쉐이더 왜곡 효과 (ripple, wave 등)
- 클릭 시 해당 프로젝트 상세로 WebGL 전환

#### 4. 푸터
- 작가 이름, 연락처, SNS 링크
- About 페이지로의 유도

---

## 섹션 4: 전시 동선 & 프로젝트 상세 페이지 (확정)

### `/exhibition` — 전시관 (프로젝트 목록)

- 전체 프로젝트를 세로 스크롤로 나열
- 각 프로젝트: 대표 이미지 + 프로젝트명 + 작품 수 + 연도
- 프로젝트마다 **교대되는 레이아웃 패턴** (좌측 이미지+우측 텍스트, 풀스크린 이미지 등) — Aristide 스타일
- 호버 시 WebGL 쉐이더 효과

### `/exhibition/[slug]` — 프로젝트 상세 (실제 전시실)

하나의 프로젝트에 속한 모든 작품을 감상하는 **핵심 경험 페이지**.

#### 감상 동선

```
[프로젝트 타이틀 + 설명]
        ↓ 스크롤
[작품 1 — 풀스크린 또는 대형]
        ↓ 스크롤
[작품 2 — 다른 레이아웃으로 변주]
        ↓ 스크롤
[작품 3]
        ↓ ...
[다음 프로젝트로 이동 유도]
```

- **스크롤 기반 감상**: 세로 스크롤로 작품이 하나씩 등장
- 각 작품마다 GSAP ScrollTrigger 등장 애니메이션 (페이드 인, 스케일 업, 패럴랙스)
- 작품 사이에 **여백과 캡션** (작품명, 재료, 크기, 연도 등)
- 각 작품 이미지에 **WebGL 쉐이더** 적용 — 스크롤 진행에 따라 쉐이더 강도 변화
- 마지막에 **다음/이전 프로젝트** 네비게이션으로 자연스러운 순환

---

## 섹션 5: 작가 소개 페이지 `/about` (확정)

### 구성

#### 1. 작가 비주얼
- 작가 프로필 사진 또는 아티스틱한 이미지가 화면을 채움
- WebGL 쉐이더로 미세한 움직임 (그레인, 디스토션)

#### 2. 바이오 텍스트
- 큰 세리프 타이포로 작가의 한 줄 소개
- 학력, 전시 이력, 수상 경력을 에디토리얼 매거진 스타일 그리드로 배치
- 텍스트가 스크롤에 따라 부드럽게 등장

#### 3. 연락처 / SNS
- 이메일, Instagram, Behance 등 링크
- 미니멀하게 아이콘 또는 텍스트 링크

### 톤

> Aristide Benoist의 About 페이지처럼, 단순 이력 나열이 아니라
> **에디토리얼 매거진의 인물 소개** 느낌. 여백과 타이포가 주도하는 레이아웃.

---

## 섹션 6: WebGL 쉐이더 & 애니메이션 사양 (확정)

### 쉐이더 효과

| 위치 | 효과 | 설명 |
|------|------|------|
| 이미지 호버 | Ripple/Wave 디스토션 | 마우스 오버 시 이미지가 물결처럼 일렁임 |
| 페이지 전환 | Melt/Slide 디스토션 | 현재 화면이 녹듯 사라지고 새 화면 등장 |
| 스크롤 연동 | Noise 디스토션 | 스크롤 속도에 따라 이미지에 노이즈/글리치 가감 |
| 히어로 배경 | 패럴랙스 + 그레인 | 마우스 위치에 반응하는 미세 패럴랙스 + 필름 그레인 |
| 로딩 | 리빌 쉐이더 | 노이즈에서 선명하게 드러나는 이미지 리빌 |

### 애니메이션 사양

| 요소 | 트리거 | 효과 |
|------|--------|------|
| 텍스트 등장 | 스크롤 진입 | 글자가 아래에서 올라오며 페이드 인 (stagger) |
| 이미지 등장 | 스크롤 진입 | 클립 마스크가 열리며 이미지 리빌 |
| 프로젝트 전환 | 클릭 | WebGL 디스토션 트랜지션 (0.8~1.2초) |
| 스무스 스크롤 | 항상 | Lenis 관성 스크롤 (lerp ~0.07) |
| 커서 | 항상 | 커스텀 커서 (원형, 호버 시 확대) |

### 퍼포먼스 고려사항

- WebGL 쉐이더는 **관람객 브라우저(클라이언트 GPU)**에서 실행 — 서버 GPU 불필요
- 쉐이더는 **fragment shader** 위주 (vertex 연산 최소화)
- 이미지 텍스처는 **WebP + 리사이징** (원본 보존, 표시용 최적화)
- 동시 렌더링되는 WebGL 캔버스 수 제한 (뷰포트 내 요소만 활성화)
- 관람자 PC 성능이 낮을 경우를 대비한 **쉐이더 품질 토글** 고려

---

## 섹션 7: 기술 아키텍처 (확정)

### 아키텍처 원칙

| 원칙 | 적용 |
|------|------|
| **단일 책임 (SRP)** | 컴포넌트는 하나의 역할만 — UI, 데이터 페칭, 쉐이더 로직 분리 |
| **개방-폐쇄 (OCP)** | 새 쉐이더 효과·프로젝트 타입 추가 시 기존 코드 수정 없이 확장 |
| **의존성 역전 (DIP)** | 데이터 레이어를 추상화 — Repository 패턴으로 DB 교체 시 UI 무변경 |
| **인터페이스 분리 (ISP)** | 컴포넌트 Props는 필요한 것만 받음 — 과도한 전달 금지 |

### 레이어 구조

```
┌─────────────────────────────────────────────┐
│  Presentation Layer (React 컴포넌트)         │
│  - 페이지, UI 컴포넌트, WebGL 쉐이더        │
├─────────────────────────────────────────────┤
│  Application Layer (비즈니스 로직)           │
│  - hooks, services, 상태 관리               │
├─────────────────────────────────────────────┤
│  Data Access Layer (데이터 추상화)           │
│  - Repository 패턴 — DB 접근 추상화          │
├─────────────────────────────────────────────┤
│  Infrastructure (DB, 파일 시스템, 외부 API)   │
│  - PostgreSQL 16, 이미지 저장, 인증          │
└─────────────────────────────────────────────┘
```

### 프로젝트 구조

```
src/
├── app/                              # Next.js App Router
│   ├── (public)/                     # 관람객용 (공개)
│   │   ├── layout.tsx
│   │   ├── page.tsx                  # 메인 (갤러리 입구)
│   │   ├── exhibition/
│   │   │   ├── page.tsx              # 전시관
│   │   │   └── [slug]/page.tsx       # 프로젝트 상세
│   │   └── about/page.tsx            # 작가 소개
│   ├── (admin)/                      # 작가 관리용 (인증 필요)
│   │   ├── layout.tsx                # 관리자 레이아웃 + 인증 가드
│   │   ├── dashboard/page.tsx        # 대시보드
│   │   ├── projects/
│   │   │   ├── page.tsx              # 프로젝트 목록/관리
│   │   │   ├── new/page.tsx          # 새 프로젝트 생성
│   │   │   └── [id]/edit/page.tsx    # 프로젝트 편집
│   │   ├── artworks/
│   │   │   ├── page.tsx              # 작품 목록/관리
│   │   │   └── [id]/edit/page.tsx    # 작품 편집
│   │   └── profile/page.tsx          # 작가 정보 수정
│   └── api/                          # API Routes
│       ├── auth/[...nextauth]/       # 인증 (NextAuth)
│       ├── projects/                 # 프로젝트 CRUD
│       ├── artworks/                 # 작품 CRUD
│       └── upload/                   # 이미지 업로드
├── components/
│   ├── public/                       # 관람객용 컴포넌트
│   │   ├── layout/
│   │   │   ├── Navigation.tsx        # 고정 네비게이션
│   │   │   ├── CustomCursor.tsx      # 커스텀 커서
│   │   │   ├── PageTransition.tsx    # WebGL 페이지 전환
│   │   │   └── Preloader.tsx         # 카운터 로딩
│   │   ├── gallery/
│   │   │   ├── ProjectCard.tsx       # 프로젝트 썸네일 카드
│   │   │   ├── ArtworkViewer.tsx     # 작품 이미지 + 쉐이더
│   │   │   └── ProjectNav.tsx        # 이전/다음 프로젝트
│   │   ├── about/
│   │   │   └── ArtistProfile.tsx     # 작가 프로필 섹션
│   │   └── webgl/
│   │       ├── ShaderCanvas.tsx      # WebGL 캔버스 래퍼
│   │       ├── shaders/              # GLSL 쉐이더 파일들
│   │       │   ├── ripple.glsl       # 호버 물결 효과
│   │       │   ├── melt.glsl         # 페이지 전환 효과
│   │       │   ├── noise.glsl        # 스크롤 노이즈 효과
│   │       │   └── reveal.glsl       # 이미지 리빌 효과
│   │       └── hooks/
│   │           ├── useShader.ts      # 쉐이더 초기화 훅
│   │           └── useScrollSpeed.ts # 스크롤 속도 감지 훅
│   └── admin/                        # 관리자용 컴포넌트
│       ├── ProjectForm.tsx
│       ├── ArtworkUploader.tsx
│       └── ImageCropper.tsx
├── lib/
│   ├── repositories/                 # 데이터 접근 추상화 (Repository 패턴)
│   │   ├── interfaces.ts             # Repository 인터페이스
│   │   ├── ProjectRepository.ts
│   │   └── ArtworkRepository.ts
│   ├── services/                     # 비즈니스 로직
│   │   ├── ProjectService.ts
│   │   ├── ArtworkService.ts
│   │   └── ImageService.ts           # 리사이징, WebP 변환
│   ├── db/                           # 데이터베이스
│   │   ├── schema.ts                 # DB 스키마 (Drizzle ORM)
│   │   └── client.ts                 # DB 클라이언트
│   └── auth/                         # 인증 설정
│       └── config.ts
├── types/                            # 타입 정의
│   ├── project.ts
│   ├── artwork.ts
│   └── artist.ts
└── public/
    └── uploads/                      # 업로드된 이미지 (Docker 볼륨)
        └── artworks/
```

### 데이터 모델

```typescript
// types/project.ts
interface Project {
  id: string
  slug: string
  title: string
  description: string
  year: number
  color: string           // 프로젝트 고유 액센트 컬러
  thumbnailUrl: string
  order: number            // 전시 순서
  isPublished: boolean     // 공개 여부
  artworks: Artwork[]
  createdAt: Date
  updatedAt: Date
}

// types/artwork.ts
interface Artwork {
  id: string
  projectId: string
  title: string
  medium: string           // 재료 (캔버스에 유채 등)
  dimensions: string       // 크기
  year: number
  imageUrl: string
  thumbnailUrl: string     // 자동 생성
  description?: string     // AI 도슨트용 확장
  order: number            // 프로젝트 내 순서
  createdAt: Date
  updatedAt: Date
}

// types/artist.ts
interface ArtistProfile {
  name: string
  bio: string
  education: string[]
  exhibitions: Exhibition[]
  awards: string[]
  profileImageUrl: string
  contacts: {
    email?: string
    instagram?: string
    behance?: string
  }
}
```

### 관리자 기능

| 기능 | 설명 |
|------|------|
| **프로젝트 CRUD** | 생성, 수정, 삭제, 순서 변경 (드래그), 공개/비공개 토글 |
| **작품 업로드** | 드래그&드롭 이미지 업로드, 자동 WebP 변환·리사이징 |
| **작품 관리** | 메타데이터 편집, 순서 변경, 삭제 |
| **작가 프로필 수정** | 바이오, 이력, 프로필 사진 변경 |
| **미리보기** | 공개 페이지에서 어떻게 보이는지 확인 |

### 로컬 우선 런타임 아키텍처

```
┌─────────────────────────────────────────┐
│          로컬 검증 워크스테이션           │
│       (기본 브라우저 대상: localhost)      │
│                                         │
│  ┌──────────────┐  ┌──────────────┐     │
│  │   app        │  │   db         │     │
│  │   Next.js    │──│  PostgreSQL  │     │
│  │   (Node 20)  │  │   16         │     │
│  └──────┬───────┘  └──────────────┘     │
│         │                               │
│  ┌──────┴───────┐                       │
│  │   nginx      │ ← 선택적 로컬/단일 호스트 프록시 │
│  │   리버스 프록시│                       │
│  └──────────────┘                       │
│                                         │
│  볼륨:                                  │
│  - db-data (PostgreSQL 데이터 영속화)    │
│  - uploads (작품 이미지 영속화)          │
└─────────────────────────────────────────┘

선택적 후속 메모:
  명시적으로 필요할 때만 `jhserver` (`ubuntu@168.107.25.12`)에 동일 스택을 수동 배치
  Jenkins/GitHub Actions 같은 상시 CI/CD 파이프라인은 현재 범위에 포함하지 않음
```

### DB 선택 근거 (PostgreSQL)

| 항목 | 근거 |
|------|------|
| Docker Compose | 별도 컨테이너로 깔끔한 관심사 분리 |
| 백업 | `pg_dump` + 자동화 용이 |
| 동시 접속 | 쓰기 잠금 이슈 없음 |
| AI 도슨트 확장 | `pgvector` 확장으로 RAG 벡터 검색 대비 |
| 로컬 검증 친화 | Docker 표준 패턴으로 localhost 중심 검증과 단일 호스트 수동 이전이 모두 가능 |

### ORM 선택 근거 (Drizzle ORM)

- 타입 안전한 쿼리 빌더
- 경량 (Prisma 대비)
- SQL에 가까운 문법 — 학습 곡선 낮음
- 마이그레이션 내장
- Docker 빌드 시 engine 이슈 없음 (Prisma의 약점)

---

## 레퍼런스 링크

### 오픈소스 / 코드 레퍼런스
- [pmndrs/examples](https://github.com/pmndrs/examples) — 공식 R3F 데모
- [r3f-gallery](https://github.com/huuquyet/r3f-gallery) — Next.js + R3F 갤러리
- [3d-interactive-gallery](https://github.com/Sjdic7/3d-interactive-gallery) — Three.js + GLSL + Astro
- [Codrops: Scroll-Revealed WebGL Gallery](https://tympanus.net/codrops/2026/02/02/building-a-scroll-revealed-webgl-gallery-with-gsap-three-js-astro-and-barba-js/)
- [Codrops: Horizontal Parallax Gallery](https://tympanus.net/codrops/2026/02/19/creating-a-smooth-horizontal-parallax-gallery-from-dom-to-webgl/)
- [GSAP + Lenis 갤러리 튜토리얼](https://designcourse.com/blog/post/build-a-modern-photo-gallery-with-gsap-and-lenis)
- [Lenis JS 예제 모음](https://freefrontend.com/lenis-js/)

### 디자인 레퍼런스
- [aristidebenoist.com](https://aristidebenoist.com) — 주 레퍼런스
- [Awwwards Three.js 컬렉션](https://www.awwwards.com/websites/three-js/) — 119개 큐레이션
- [Awwwards WebGL 컬렉션](https://www.awwwards.com/websites/webgl/) — 293개 사이트
- [bruno-simon.com](https://bruno-simon.com/) — 전설적인 3D 포트폴리오
- [Art Here 2025 - Richard Mille](https://www.awwwards.com/sites/art-here-2025-richard-mille) — SOTD 2026.02
- [Louis Cuenot Portfolio 2026](https://awwwards.com/sites/louis-cuenot-portfolio-2026) — Next.js + R3F + GSAP
- [Codrops Fan Museum](https://tympanus.net/Tutorials/CodropsFanMuseum/) — 3D 몰입형 뮤지엄

### Aristide Benoist 기술 분석
- 커스텀 바닐라 JS (프레임워크 없음), GLSL 쉐이더, JS 총 67KB
- Rollup 번들러, PostCSS, CSSO
- WebP 이미지, JSON 콘텐츠 관리
- 타이포그래피: Timmons NY (Matt Willey), Founders Grotesk, Schnyder
- 디자이너 협업: Jon Way (2021), Ben Mingo (2017)
- [Awwwards 케이스 스터디](https://www.awwwards.com/aristide-benoist-portfolio-2021-wins-site-of-the-month-june-2021.html)
