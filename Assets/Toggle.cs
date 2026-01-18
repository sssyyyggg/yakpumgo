using UnityEngine;
using UnityEngine.InputSystem; // [중요] 이 줄이 꼭 필요합니다!

public class FridgeDoorController : MonoBehaviour
{
    [Header("Angle Settings")]
    public float closeAngle = 0f;
    public float openAngle = 115f;
    public float speed = 5.0f;

    [Header("Linked Components")]
    public Light interiorLight;
    public Camera interiorCamera;

    public bool IsOpen { get; private set; } = false;

    void Start()
    {
        UpdateComponentsState();
    }

    void Update()
    {
        // [수정됨] New Input System 문법
        // 키보드가 연결되어 있고, 스페이스바가 눌렸는지 확인
        if (Keyboard.current != null && Keyboard.current.spaceKey.wasPressedThisFrame)
        {
            ToggleDoor();
        }

        // 문 회전 로직 (이전과 동일)
        float targetY = IsOpen ? openAngle : closeAngle;
        Quaternion targetRotation = Quaternion.Euler(-180, targetY, 0);
        transform.localRotation = Quaternion.Slerp(
            transform.localRotation,
            targetRotation,
            Time.deltaTime * speed
        );
    }

    public void ToggleDoor()
    {
        IsOpen = !IsOpen;
        UpdateComponentsState();
    }

    private void UpdateComponentsState()
    {
        if (interiorLight != null) interiorLight.enabled = IsOpen;
        if (interiorCamera != null) interiorCamera.enabled = IsOpen;
    }
}