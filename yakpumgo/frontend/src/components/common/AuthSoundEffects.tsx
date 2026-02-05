import { useEffect, useRef } from "react";
import { useAuth } from "@/providers/AuthProvider";
import tagSound from "@/assets/sound/tagged_voice.mp3";
import untagSound from "@/assets/sound/untagged_voice.mp3";

export function AuthSoundEffects() {
  const { isTagged } = useAuth();
  const prevTaggedRef = useRef<boolean | null>(null);
  const tagAudioRef = useRef<HTMLAudioElement | null>(null);
  const untagAudioRef = useRef<HTMLAudioElement | null>(null);

  const stopAudio = (audio: HTMLAudioElement | null) => {
    if (!audio) return;
    audio.pause();
    audio.currentTime = 0;
  };

  useEffect(() => {
    if (prevTaggedRef.current === null) {
      prevTaggedRef.current = isTagged;
      return;
    }

    if (!prevTaggedRef.current && isTagged) {
      stopAudio(untagAudioRef.current);
      if (!tagAudioRef.current) {
        tagAudioRef.current = new Audio(tagSound);
        tagAudioRef.current.preload = "auto";
      }
      tagAudioRef.current.currentTime = 0;
      tagAudioRef.current.play().catch(() => {
        // ignore autoplay failures
      });
    }

    if (prevTaggedRef.current && !isTagged) {
      stopAudio(tagAudioRef.current);
      if (!untagAudioRef.current) {
        untagAudioRef.current = new Audio(untagSound);
        untagAudioRef.current.preload = "auto";
      }
      untagAudioRef.current.currentTime = 0;
      untagAudioRef.current.play().catch(() => {
        // ignore autoplay failures
      });
    }

    prevTaggedRef.current = isTagged;
  }, [isTagged]);

  return null;
}
