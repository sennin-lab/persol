interface SuccessMarkProps {
  size?: number;
}

/** 認証・許可の完了を示す大きなチェック（円が描かれ、続けてチェックが入る） */
export function SuccessMark({ size = 96 }: SuccessMarkProps) {
  return (
    <div className="relative mx-auto m3-pop-in" style={{ width: size, height: size }}>
      <div className="absolute inset-0 rounded-full bg-m3-successContainer" />
      <svg viewBox="0 0 52 52" className="relative w-full h-full" aria-hidden="true">
        <circle className="m3-verified-circle" cx="26" cy="26" r="23" fill="none" stroke="#146C2E" strokeWidth="3" />
        <path
          className="m3-verified-check"
          fill="none"
          stroke="#146C2E"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M15 27l7 7 15-15"
        />
      </svg>
    </div>
  );
}
