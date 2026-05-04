import { MobileShell } from "@/components/mobile-shell";

export default function ProfilePage() {
  return (
    <MobileShell currentPath="/profile" backHref="/">
      <section className="surface-card">
        <h1 className="screen-title">내 정보</h1>
        <p className="empty-copy">
          즐겨찾기, 메모, 보유 재료, 최근 본 레시피가 들어갈 자리입니다. DB 스키마에는 이미
          필요한 테이블을 잡아뒀고, 화면 연결만 남겨둔 상태입니다.
        </p>
      </section>
    </MobileShell>
  );
}
