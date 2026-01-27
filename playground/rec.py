import pyaudio
import wave
import os
import threading


# 설정
OUPUT_DIR = "../data/sample_questions"
CHUNK = 1024
FORMAT = pyaudio.paInt16
CHANNELS = 1
RATE = 44100
RECORD_SECONDS = 5  # 5초간 녹음
WAVE_OUTPUT_FILENAME = "test_voice.wav"

# 녹음 상태 제어 변수
is_recording = True
frames = []


def record_audio():
    """백그라운드에서 실행될 녹음 함수"""
    global is_recording

    p = pyaudio.PyAudio()
    stream = p.open(format=FORMAT,
                    channels=CHANNELS,
                    rate=RATE,
                    input=True,
                    frames_per_buffer=CHUNK)

    print("\n🔴 녹음 중... (종료하려면 Enter를 누르세요)")

    while is_recording:
        data = stream.read(CHUNK)
        frames.append(data)

    print("✅ 녹음 종료 처리 중...")

    stream.stop_stream()
    stream.close()
    p.terminate()

# 1. 샘플 사이즈 미리 구하기
p_temp = pyaudio.PyAudio()
sample_width = p_temp.get_sample_size(FORMAT)
p_temp.terminate()

# 2. 녹음 스레드 시작
record_thread = threading.Thread(target=record_audio)
record_thread.start()

# 3. 메인 스레드는 여기서 사용자 입력 대기
input()

# 4. 녹음 종료 신호 보내기
is_recording = False
record_thread.join() # 스레드가 완전히 끝날 때까지 대기

# 5. 파일 저장 (안전하게 with 문 사용)
if frames:
    try:
        with wave.open(os.path.join(OUPUT_DIR, WAVE_OUTPUT_FILENAME), 'wb') as wf:
            wf.setnchannels(CHANNELS)
            wf.setsampwidth(sample_width) # 미리 구해둔 값 사용
            wf.setframerate(RATE)
            wf.writeframes(b''.join(frames))
        print(f"💾 파일 저장 완료: {WAVE_OUTPUT_FILENAME}")
    except Exception as e:
        print(f"❌ 파일 저장 중 에러 발생: {e}")
else:
    print("⚠️ 녹음된 데이터가 없습니다.")