using System.Collections;
using UnityEngine;

public class SimpleObjectMover : MonoBehaviour
{
    [Header("위치 설정 (빈 오브젝트 연결)")]
    public Transform spawnPoint;    // 시작점
    public Transform scanPoint;     // 카메라 앞 (스캔 위치)
    public Transform fridgeSlot;    // 냉장고 안 (도착점)

    [Header("약품 설정")]
    public GameObject medicinePrefab; // 움직일 약품 프리팹

    [Header("시간 설정")]
    public float moveTime = 1.0f;   // 이동하는 데 걸리는 시간 (초)
    public float scanTime = 2.0f;   // 스캔하며 머무르는 시간 (초)

    private GameObject currentMedicine;

    void Start()
    {
        // 시뮬레이션 시작
        StartCoroutine(ProcessRoutine());
    }

    IEnumerator ProcessRoutine()
    {
        // 1. 약품 생성
        currentMedicine = Instantiate(medicinePrefab, spawnPoint.position, spawnPoint.rotation);
        Debug.Log("약품 생성됨");
        yield return new WaitForSeconds(0.5f);

        // 2. 카메라 앞으로 이동 (책상 -> 카메라)
        Debug.Log("이동 중: 카메라 앞으로...");
        yield return StartCoroutine(MoveToTarget(scanPoint));

        // 3. 스캔 대기 (여기서 뱅글뱅글 돌려주면 스캔 느낌 남)
        Debug.Log("스캔 중...");
        float timer = 0;
        while (timer < scanTime)
        {
            // (옵션) 스캔하는 동안 Y축으로 제자리 회전 연출
            currentMedicine.transform.Rotate(Vector3.up * 90 * Time.deltaTime);
            timer += Time.deltaTime;
            yield return null;
        }

        // 4. 냉장고로 이동 (카메라 -> 냉장고)
        Debug.Log("이동 중: 냉장고 안으로...");
        yield return StartCoroutine(MoveToTarget(fridgeSlot));

        Debug.Log("적재 완료!");

        // (추가) 이 시점에 DB에 '입고 완료' 신호를 보내는 코드를 넣으면 됩니다.
    }

    // 부드러운 이동을 담당하는 함수 (Lerp 사용)
    IEnumerator MoveToTarget(Transform target)
    {
        Vector3 startPos = currentMedicine.transform.position;
        Quaternion startRot = currentMedicine.transform.rotation;

        float t = 0;
        while (t < 1.0f)
        {
            t += Time.deltaTime / moveTime;

            // SmoothStep: 시작과 끝을 부드럽게 (가속-감속)
            float smoothT = t * t * (3f - 2f * t);

            currentMedicine.transform.position = Vector3.Lerp(startPos, target.position, smoothT);
            currentMedicine.transform.rotation = Quaternion.Lerp(startRot, target.rotation, smoothT);

            yield return null; // 한 프레임 대기
        }

        // 오차 없이 확실하게 도착 지점에 고정
        currentMedicine.transform.position = target.position;
        currentMedicine.transform.rotation = target.rotation;
    }
}