# Google OAuth 설정 가이드

## 1단계: Google Cloud Console 설정

### 1. Google Cloud Console 접속
https://console.cloud.google.com 접속

### 2. 새 프로젝트 만들기
1. 상단의 프로젝트 선택 → "새 프로젝트"
2. 프로젝트 이름: `학교 포털` 또는 원하는 이름
3. "만들기" 클릭

### 3. OAuth 동의 화면 구성
1. 왼쪽 메뉴 → "API 및 서비스" → "OAuth 동의 화면"
2. User Type 선택:
   - **내부**: Google Workspace 계정만 (추천)
   - **외부**: 모든 구글 계정
3. "만들기" 클릭
4. 필수 정보 입력:
   - **앱 이름**: 학교 포털
   - **사용자 지원 이메일**: 본인 이메일
   - **개발자 연락처 정보**: 본인 이메일
5. "저장 후 계속" 클릭
6. 범위(Scopes) 페이지: 건너뛰기 (기본값 사용)
7. 테스트 사용자: 필요시 추가 (내부용이면 불필요)

### 4. OAuth 클라이언트 ID 만들기
1. 왼쪽 메뉴 → "API 및 서비스" → "사용자 인증 정보"
2. 상단 "+ 사용자 인증 정보 만들기" → "OAuth 클라이언트 ID"
3. 애플리케이션 유형: **웹 애플리케이션**
4. 이름: `학교 포털 웹 클라이언트`
5. **승인된 자바스크립트 원본** 추가:
   ```
   http://localhost:3000
   https://your-production-domain.com
   ```
6. **승인된 리디렉션 URI** 추가:
   ```
   http://localhost:3000/auth/callback
   https://your-production-domain.com/auth/callback
   ```
7. "만들기" 클릭

### 5. 클라이언트 ID와 시크릿 복사
- 생성되면 팝업에 **클라이언트 ID**와 **클라이언트 보안 비밀** 표시됨
- 이 값들을 복사해서 안전한 곳에 보관

---

## 2단계: Supabase 설정

### 1. Supabase 대시보드 접속
https://app.supabase.com → 프로젝트 선택

### 2. Google 제공자 설정
1. 왼쪽 메뉴 → **Authentication** → **Providers**
2. **Google** 찾아서 클릭
3. "Enable Sign in with Google" 토글 ON
4. Google Cloud Console에서 복사한 정보 입력:
   - **Client ID (for OAuth)**: 복사한 클라이언트 ID 붙여넣기
   - **Client Secret (for OAuth)**: 복사한 클라이언트 보안 비밀 붙여넣기
5. **Authorized Client IDs** (선택사항):
   - Google Workspace 도메인 제한을 위해 필요시 입력
6. "Save" 클릭

### 3. Redirect URL 확인
Supabase가 제공하는 Callback URL 확인:
```
https://your-project-ref.supabase.co/auth/v1/callback
```
이 URL을 Google Cloud Console의 승인된 리디렉션 URI에 추가

---

## 3단계: 환경 변수 설정 (선택사항)

`.env.local` 파일은 수정할 필요 없음 (Supabase가 자동 처리)

---

## 4단계: 테스트

### 1. 개발 서버 실행
```bash
npm run dev
```

### 2. 로그인 테스트
1. http://localhost:3000 접속
2. "구글로 로그인" 버튼 클릭
3. Google 계정 선택
4. 권한 승인
5. 앱으로 리디렉트

### 3. 도메인 제한 확인
- @ggh.goe.go.kr 계정으로 로그인 → 성공
- 다른 도메인 계정으로 로그인 → 실패 (middleware가 차단)

---

## 문제 해결

### "Error 400: redirect_uri_mismatch"
- Google Cloud Console의 승인된 리디렉션 URI 확인
- Supabase Callback URL이 정확히 추가되었는지 확인
- 프로토콜(http/https) 확인

### "OAuth 클라이언트 ID가 없습니다"
- Supabase Provider 설정에서 Client ID와 Secret 다시 확인
- 복사/붙여넣기 시 공백이 포함되지 않았는지 확인

### 로그인 후 무한 로딩
- Supabase Redirect URL 설정 확인
- 브라우저 콘솔에서 에러 확인
- Network 탭에서 리디렉트 흐름 확인

---

## 간단 요약

```
1. Google Cloud Console
   - 프로젝트 만들기
   - OAuth 동의 화면 설정
   - OAuth 클라이언트 ID 만들기
   - Client ID & Secret 복사

2. Supabase
   - Authentication > Providers > Google
   - Client ID & Secret 입력
   - Save

3. Google Cloud Console (다시)
   - Supabase Callback URL을 승인된 리디렉션 URI에 추가

4. 테스트!
```

---

## 프로덕션 배포 시 추가 작업

1. **Google Cloud Console**:
   - 프로덕션 도메인을 승인된 자바스크립트 원본에 추가
   - 프로덕션 Callback URL을 승인된 리디렉션 URI에 추가

2. **Supabase**:
   - Site URL을 프로덕션 도메인으로 업데이트
   - Redirect URLs에 프로덕션 도메인 추가

3. **환경 변수**:
   - Vercel/배포 플랫폼에 Supabase 환경 변수 설정

---

## 유용한 링크

- [Google Cloud Console](https://console.cloud.google.com)
- [Supabase Dashboard](https://app.supabase.com)
- [Supabase Auth Docs](https://supabase.com/docs/guides/auth/social-login/auth-google)
- [Google OAuth 문서](https://developers.google.com/identity/protocols/oauth2)
