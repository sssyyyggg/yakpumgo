import time
import asyncio
import edge_tts
import os


# === 설정 ===
OUTPUT_DIR = "../data/tts_output"
TTS_VOICE = "ko-KR-SunHiNeural"   # 목소리

# 테스트할 문장 리스트
TEST_TEXTS = [
    ("짧은 문장", "죄송하지만, 지금 냉장고 재고에서 유효기간이 이미 지난 약품은 조회되지 않았어요."),
    ("중간 문장", "네, 지난 밤사이에 온도 알람이 한 번 있었어요. 기록을 확인해보니 1월 27일 0시 기준으로 어제인 1월 26일 밤 1시 21분쯤에 고온 알람이 시작됐고, 밤 2시 21분쯤에 정상으로 돌아와서 종료됐어요. 현재는 진행 중인 알람은 아니에요. 현재 기준 정상 범위는 2도에서 8도예요."),
    ("긴 문장", "확인해봤는데요, 이번 달 안으로 유효기간이 끝나는 약은 현재 두 가지가 있어요. 첫째, 휴물린 인슐린 주사예요. 한 건이 있고, 남은 양은 총 50 밀리리터예요. 유효기간은 2026년 1월 28일이에요. 둘째, 아스피린 프로텍트예요. 한 건이 있고, 남은 수량은 총 30 정이에요. 유효기간은 2026년 1월 30일이에요. 원하시면 유효기간이 더 촉박한 순서로 개별 바코드 단위까지도 같이 정리해서 알려드릴게요."),
]


async def main():
    if not os.path.exists(OUTPUT_DIR):
        os.makedirs(OUTPUT_DIR)

    print(f"⏳ TTS 성능 테스트 시작 (Voice: {TTS_VOICE})\n")
    print("-" * 80)
    print(f"{'유형':<10} | {'글자수':<6} | {'소요 시간':<10} | {'저장된 파일명'}")
    print("-" * 80)

    for label, text in TEST_TEXTS:
        filename = os.path.join(OUTPUT_DIR, f"{label}.mp3")

        # --- 시간 측정 시작 ---
        start_time = time.time()

        communicate = edge_tts.Communicate(text, TTS_VOICE)
        await communicate.save(filename)

        end_time = time.time()
        # --- 시간 측정 종료 ---

        elapsed = end_time - start_time

        print(f"{label:<10} | {len(text):<6} | {elapsed:.4f}초   | {filename}")

    print("-" * 80)
    print(f"✅ 테스트 완료! '{OUTPUT_DIR}' 폴더를 확인하세요.")


if __name__ == "__main__":
    asyncio.run(main())

