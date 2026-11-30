# 웹 디자인 시스템

서비스 웹과 대학 카탈로그는 `@solid-connect/ui`의 컴포넌트와 `@solid-connect/config/tailwind/site-preset`의 디자인 토큰을 공유한다. 토큰은 두 앱에서 같은 이름으로 쓰는 색상과 글자 크기와 그림자 같은 스타일 값이다. 예를 들어 `text-primary`는 브랜드 색을 쓰고 `typo-sb-9`는 글자 크기와 줄 높이와 굵기를 함께 적용한다. 토큰 값이나 반응형 기준을 바꿀 때는 공통 프리셋을 수정한다.

## 화면에 적용하기

필요한 컴포넌트를 패키지의 개별 경로에서 가져온다. 선택값과 화면 이동은 사용하는 화면에서 관리한다.

```tsx
import { FilterChips } from "@solid-connect/ui/filter-chips";

import { useState } from "react";

function ContinentFilter() {
  const [continent, setContinent] = useState<string | null>(null);
  return <FilterChips choices={["아시아", "유럽"]} choice={continent} setChoice={setContinent} />;
}
```

| 용도 | 컴포넌트 | 패키지 경로 |
| --- | --- | --- |
| 폼 하단의 주요 행동 | BlockButton | block-button |
| 둥근 보조 버튼 | RoundButton | round-button |
| 입력 필드의 레이블 | FormLabel | label |
| 키보드로 탐색할 수 있는 선택 상자 | Select | select |
| 한 줄 입력 | FormInput | form-input |
| 내용이 없을 때 보여 주는 카드 | EmptyCard | empty-card |
| 같은 항목을 다시 눌러 선택을 해제하는 필터 | FilterChips | filter-chips |
| 항상 하나가 선택되는 탭 | ChoiceTabs | choice-tabs |
| 목록에서 한 값을 고르는 필터 | FilterDropdown | filter-dropdown |
| 체크 상태 입력 | Checkbox | checkbox |
| 진행률과 현재 값 표시 | Progress | progress |
| 소속 대학 또는 관심 지역 선택 | ChoiceChip | choice-chip |
| 홈과 카탈로그의 대학 카드 본문 | UniversityCardContent | university-card-content |
| 데스크톱 사이드 메뉴와 모바일 하단 메뉴 | SiteNavigation | site-navigation |
| 긴 목록에서 맨 위로 이동 | ScrollToTop | scroll-to-top |
| 본문 안의 URL을 링크로 표시 | LinkifyText | linkify-text |

두 앱에 있는 기존 import 경로도 같은 컴포넌트를 가리킨다. 새 화면에서는 패키지 경로를 사용한다. 앱의 API 응답이나 로그인 상태가 필요한 동작은 화면이 맡고 공통 컴포넌트에는 표시할 값과 콜백을 넘긴다. 관리자 화면용 Button과 Input도 개별 경로로 제공한다.

## 변경 확인

저장소 루트에서 `pnpm --filter @solid-connect/web storybook`을 실행하면 브라우저에서 공통 컴포넌트를 확인할 수 있다. `Design System/FilterDropdown`에서는 키보드로 항목을 선택하거나 Escape로 닫은 뒤 포커스가 돌아오는 동작을 확인할 수 있다. `pnpm --filter @solid-connect/web test:stories`는 상호작용 예시를 실제 브라우저에서 실행한다.

Storybook의 `Design System/Foundations`에서 두 서비스의 색상과 글꼴 토큰을 확인할 수 있다. 같은 메뉴에서 공통 컴포넌트의 기본 상태와 선택 상태를 조작할 수 있다. `Design System/Admin`은 관리자용 공통 컨트롤의 조합 예시이며 서비스 웹의 Storybook 테마로 렌더링한다.

여러 화면에서 같은 버튼 모양을 사용할 때는 `ChoiceChip`에 선택 여부와 클릭 핸들러를 넘긴다. 사용자가 다시 눌러 선택을 해제할 수 있는지는 해당 폼이 결정한다. 대학 카드와 내비게이션도 표시만 공유한다. 대학 앱 내부에서 이동할 때의 Next.js Link와 다른 앱으로 넘어가는 일반 링크는 각 앱이 제공한다.
