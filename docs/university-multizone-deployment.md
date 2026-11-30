# University Multi-Zone Deployment

## 목표

대학 정보 catalog 페이지는 `apps/university-web`에서 SSG로 정적 생성하고, 메인 웹 `apps/web`은 인증/수정 플로우인 `/university/score`, `/university/application`만 유지한다.

이 구조의 목적은 다음과 같다.

- 메인 앱 변경 시 대학 catalog 정적 페이지 전체를 다시 빌드하지 않는다.
- 대학 정보 버그나 데이터 갱신은 university zone만 재배포해서 처리한다.
- 대학 데이터는 수동으로 DB 갱신 후 university zone을 다시 빌드한다.

## 라우트 소유권

### `apps/web`

- `/`
- `/community/*`
- `/mentor/*`
- `/my/*`
- `/university/score/*`
- `/university/application/*`

### `apps/university-web`

- `/university`
- `/university/revalidate`
- `/university/search`
- `/university/:homeUniversity`
- `/university/:homeUniversity/search`
- `/university/:homeUniversity/:id`
- `/university-static/*`

`/university/list/:homeUniversity`는 legacy URL로만 취급한다. child route는 유지하지 않고, main redirect에서 `/university/:homeUniversity` SSG 페이지로 보낸다. 이렇게 하면 오래된 외부 링크는 canonical URL로 정리하면서 SSG catalog 안에 client-fetch 목록 페이지가 섞이지 않는다.

## Vercel 프로젝트 설정

Vercel에서는 같은 Git repository를 두 개의 Project로 연결한다.

### Main Web Project

- Project name: 기존 `solid-connect-web` 유지
- Root Directory: 기존 `apps/web` 설정 유지
- Build Command: 기존 설정 유지. monorepo root에서 실행한다면 `pnpm --filter @solid-connect/web run build`
- Required Environment Variables:
  - `UNIVERSITY_WEB_DOMAIN`: university web project의 origin URL
  - production 예: `https://<university-web-production-domain>`
  - preview 예: `https://<university-web-preview-domain>` 또는 preview에서 production university zone을 재사용할 경우 production URL

`UNIVERSITY_WEB_DOMAIN`이 production build에서 없으면 `apps/web/next.config.mjs`가 빌드를 실패시킨다. 이 값이 없으면 main 앱의 `/university` catalog route가 404가 되기 때문이다.

### University Web Project

- Project name: 예: `solid-connect-university-web`
- Root Directory: `apps/university-web`
- Build Command: Vercel이 workspace를 자동 감지하지 못하면 `pnpm --filter @solid-connect/university-web run build`
- Development Command: `pnpm --filter @solid-connect/university-web run dev`
- Output Directory: `.next`
- Required Environment Variables:
  - 기존 web 앱과 동일한 `NEXT_PUBLIC_API_SERVER_URL`
  - 기존 web 앱과 동일한 `NEXT_PUBLIC_WEB_URL`
  - 기존 web 앱과 동일한 Kakao와 Sentry 설정값
  - 선택: `UNIVERSITY_WEB_INDEXABLE_HOSTS=www.solid-connection.com,solid-connection.com`

University project의 직접 배포 도메인은 검색엔진에 노출하지 않는다. 실제 사용자 URL은 main domain의 rewrite를 통해 제공한다.

## Release 배포

production 릴리즈는 GitHub Actions `Promote Main to Release Branches` workflow로 release branch를 갱신해 Vercel 배포를 트리거한다.

- Main Web Project production branch: `release-web`
- Admin Project production branch: `main` (release 승격 없이 main 병합 시 production 배포)
- University Web Project production branch: `release-university`

workflow target은 다음과 같이 사용한다.

- `all`: `release-web`, `release-university`를 모두 main으로 갱신
- `web`: `release-web`만 main으로 갱신
- `university`: `release-university`만 main으로 갱신

workflow 기본값은 `all`이다. 개별 production 배포가 필요하면 `web`, `admin`, `university`를 선택한다.

로그인 세션 기능을 처음 운영에 반영할 때는 `web` 대상으로 먼저 배포한다. 운영 도메인에서 쿠키 없이 `POST /api/session/restore`를 호출해 HTTP 200과 `{"authenticated":false}` 응답을 확인한 뒤 `university`를 배포한다. 대학 페이지도 브라우저의 현재 도메인으로 이 API를 요청하기 때문이다. 두 앱 모두 이 버전을 사용한 뒤에는 기존처럼 `all` 대상을 사용할 수 있다.

production web project의 `UNIVERSITY_WEB_DOMAIN`은 university web production origin을 가리켜야 한다. 예를 들어 사용자 production URL이 `https://www.solid-connection.com/university`라면 rewrite 대상은 별도 university web production origin이다.

```bash
UNIVERSITY_WEB_DOMAIN=https://<university-web-production-origin>
```

production university web project의 `NEXT_PUBLIC_WEB_URL`은 실제 사용자가 접근하는 main web production URL을 가리킨다.

```bash
NEXT_PUBLIC_WEB_URL=https://www.solid-connection.com
```

## SSG 데이터 재배포

대학 API 데이터만 변경된 경우에는 Git 변경이 없어도 `Redeploy University Web` workflow를 실행한다. 이 workflow는 `release-university`의 현재 소스를 사용해 university web production을 새로 빌드한다. 동일한 커밋의 기존 배포를 재사용하지 않으므로 빌드 시점의 최신 API 데이터가 SSG 페이지에 반영된다.

GitHub Actions 화면에서 수동으로 실행할 수 있다. API 데이터 갱신 작업에서 자동 호출하려면 repository dispatch event type을 `university-data-updated`로 전송한다. 선택적으로 `client_payload.reason`에 갱신 이유를 넣을 수 있다.

```json
{
  "event_type": "university-data-updated",
  "client_payload": {
    "reason": "대학 API 초기 데이터 입력 완료"
  }
}
```

workflow는 저장소의 `VERCEL_TOKEN_UNIV`와 `VERCEL_ORG_ID` secret을 사용한다. 대상 프로젝트는 `solid-connect-university-web`으로 고정하며 다른 web과 admin 프로젝트는 재배포하지 않는다.

## Local Development

터미널 두 개에서 실행한다.

```bash
pnpm dev:web
pnpm dev:university
```

`apps/web/.env.development`에는 `UNIVERSITY_WEB_DOMAIN=http://localhost:3001`을 둔다. 따라서 `http://localhost:3000/university` 요청은 university zone으로 rewrite된다.

## Verification

### 빠른 검증

```bash
pnpm --filter @solid-connect/web run lint:check
pnpm --filter @solid-connect/university-web run lint:check
pnpm --filter @solid-connect/web run typecheck
pnpm --filter @solid-connect/university-web run typecheck
```

### Cold Build 비교

```bash
rm -rf apps/web/.next
UNIVERSITY_WEB_DOMAIN=https://<university-web-origin> pnpm --filter @solid-connect/web run build

rm -rf apps/university-web/.next
pnpm --filter @solid-connect/university-web run build
```

기대 결과:

- main web build route 목록에는 `/university/score/*`, `/university/application/*`만 남는다.
- university web build route 목록에는 `/university`, `/university/:homeUniversity`, `/university/:homeUniversity/:id`가 SSG로 표시된다.
- university web의 SSG 데이터 fetch가 실패하면 빈 catalog를 만들지 않고 build가 실패한다.

## 목록을 열 때 발생하는 리라이트 줄이기

사용자가 메인 도메인에서 대학 목록을 열면 웹 앱이 대학 앱으로 요청을 전달한다. 대학 카드를 미리 읽을 때도 같은 경로를 거친다. 학교 수가 많으면 목록만 본 사용자가 방문하지 않을 상세 페이지까지 요청하게 된다.

대학 목록과 검색 결과의 `UniversityCard`에 `prefetch={false}`를 적용한다. 같은 대학 앱 안에서 상세 화면으로 이동할 때는 Next.js의 `Link`가 클릭 시점에 데이터를 가져온다. 이미 읽어 둔 상세 화면으로 이동할 때보다 첫 클릭에 요청 시간이 더 들 수 있다. 홈에서 대학 앱으로 넘어가는 링크는 기존의 일반 링크를 쓴다.

### 배포 전후 비교

같은 목록 데이터로 두 앱을 프로덕션 모드에서 빌드한다. 새 브라우저 세션에서 메인 웹을 통해 `/university/inha`에 접속하고 화면을 스크롤하지 않은 채 3.5초 기다린다. 개발자 도구의 네트워크 탭에서 숫자 학교 ID로 끝나는 상세 경로의 RSC 요청 수를 센다. RSC는 Next.js가 화면을 그리는 데 쓰는 서버 컴포넌트 데이터다. 그런 다음 카드를 눌러 주소와 학교 이름이 맞는지 확인한다.

| 새 세션의 화면 너비 | 변경 전 상세 데이터 요청 | 변경 후 상세 데이터 요청 |
| --- | ---: | ---: |
| 390px | 35 | 0 |
| 1440px | 67 | 0 |

이 수치는 로컬 테스트 데이터로 목록을 처음 열었을 때의 측정값이다. 운영 효과는 같은 기간의 대학 목록 방문 1천 회당 외부 리라이트 요청 수와 전송 바이트로 비교한다. 절약한 비용을 계산할 때는 실제 요금제의 사용량과 청구 내역을 함께 확인한다. 첫 상세 이동이 느려졌는지도 모바일 환경에서 확인한다.

### 정적 파일이 다음 병목일 때

운영에서 `/university-static/_next/static/`가 전송량의 큰 비중을 차지하면 대학 앱의 `assetPrefix`에 정적 파일 전용 도메인을 지정하는 방법을 검토한다. 이 설정은 브라우저가 빌드된 JS와 CSS를 메인 웹 리라이트를 거치지 않고 받게 한다. 먼저 한 프리뷰에서 적용한 뒤 폰트 로딩과 콘텐츠 보안 정책을 확인한다. 배포를 넘겨 열어 둔 탭에서도 이전 빌드의 파일을 받을 수 있어야 한다. `public` 이미지 경로는 별도로 확인한다.

카탈로그 페이지 캐시까지 조정할 때는 HTML 응답과 RSC 응답의 구분 및 대학 데이터 갱신 직후의 무효화를 먼저 검증한다. 메인 웹이 소유한 점수와 지원 경로에는 카탈로그 캐시를 적용하지 않는다.

동작 기준은 [Next.js Link](https://nextjs.org/docs/app/api-reference/components/link#prefetch)와 [멀티존 탐색](https://nextjs.org/docs/app/guides/multi-zones#linking-between-zones) 및 [Vercel 외부 리라이트 캐싱](https://vercel.com/docs/routing/rewrites#caching-rewrites-to-external-origins)에서 확인할 수 있다.

## 참고 문서

- Next.js Multi-Zones: https://nextjs.org/docs/pages/guides/multi-zones
- Vercel Monorepos: https://vercel.com/docs/monorepos
