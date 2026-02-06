# S14P11A101 하드웨어 코드

이 저장소는 Arduino와 Raspberry Pi 간 UART 통신 및 센서/RFID 처리를 위한 코드만 포함합니다.

## 디렉터리 구조
```
S14P11A101/
  arduino/
    sensor_hub/
      sensor_hub.ino
  rpi/
    sensor_bridge.py
```

## 하드웨어 구성
- DHT11 온습도 센서 4개
- 리드 스위치 1개 (도어 센서)
- RC522 RFID 모듈 1개
- Arduino (Uno/Nano 기준)
- Raspberry Pi (UART 사용)

## 배선/포트 (Arduino Uno/Nano 기준)
아래 배선은 `arduino/sensor_hub/sensor_hub.ino` 기준입니다.

### 센서/모듈 배선
| 신호 | Arduino 핀 | 비고 |
| --- | --- | --- |
| DHT11 #1 DATA | D2 | VCC=5V, GND=GND |
| DHT11 #2 DATA | D3 | VCC=5V, GND=GND |
| DHT11 #3 DATA | D4 | VCC=5V, GND=GND |
| DHT11 #4 DATA | D5 | VCC=5V, GND=GND |
| 리드 스위치 | D8 | `INPUT_PULLUP` 사용, 다른 쪽은 GND |
| RC522 SDA(SS) | D10 | SPI SS |
| RC522 RST | D9 | 리셋 |
| RC522 MOSI | D11 | SPI MOSI |
| RC522 MISO | D12 | SPI MISO |
| RC522 SCK | D13 | SPI SCK |
| RC522 VCC | 3.3V | 5V 금지 |
| RC522 GND | GND | 공통 GND |

### Raspberry Pi UART 배선
`arduino`는 SoftwareSerial을 사용합니다.

| 신호 | Arduino 핀 | Raspberry Pi 핀 | 비고 |
| --- | --- | --- | --- |
| Arduino TX | D7 | GPIO15 RXD (Pin 10) | 5V -> 3.3V 레벨 시프터 권장 |
| Arduino RX | D6 | GPIO14 TXD (Pin 8) | 3.3V는 Arduino에서 인식됨 |
| GND | GND | GND | 반드시 공통 접지 |

주의:
- RC522는 3.3V 전원만 사용하세요.
- Raspberry Pi RXD는 5V에 취약하므로 Arduino TX 라인은 레벨 시프터 사용을 권장합니다.

## 실행 방법

### Arduino
1. Arduino IDE에서 `arduino/sensor_hub/sensor_hub.ino`를 엽니다.
2. 보드/포트를 선택하고 업로드합니다.

### Raspberry Pi
#### 의존성 설치
```bash
python3 -m pip install pyserial
```

#### 실행
```bash
python3 rpi/sensor_bridge.py
```

#### 포트 설정
기본 포트는 `rpi/sensor_bridge.py` 상단의 `PORT = "/dev/ttyAMA0"` 입니다.
환경에 따라 아래 중 하나로 변경이 필요할 수 있습니다.
- `/dev/serial0`
- `/dev/ttyS0`

Serial 콘솔이 점유 중이면 비활성화가 필요합니다.
`raspi-config`에서 Serial 로그인 쉘을 끄고 UART 하드웨어를 켜주세요.

## 출력 예시
```text
[OK] Listening on /dev/ttyAMA0 @ 9600 bps
[BOOT] sensor+rfid start
=== TELEMETRY ===
ms: 12345
  DHT1: T=25.0C  H=45.0%
  DHT2: T=24.7C  H=46.0%
  DHT3: T=25.1C  H=44.5%
  DHT4: T=24.9C  H=45.3%
  AVG : T=24.9C  H=45.2%
  REED: raw=0 doorClosed=True
  RFID: uid=60E04A1A user=김간호사(최고권한)
```

## RFID 사용자 매핑
`rpi/sensor_bridge.py`에 등록된 UID는 아래와 같습니다.

- 60E04A1A : 김간호사(최고권한)
- 9DB8D22D : 이간호사(일반권한)
- 00029A7C : 박간호사(일반권한)
- 62F6162B : 최간호사(일반권한)
