"use client";
import { Workbench } from "@/components/studio/Workbench";
import { Voiceover } from "@/components/studio/actions";
export default function Page() {
  return <Workbench module="video" title="AI Video Studio" desc="Scripts, storyboards, voiceover text and subtitles. Actual video rendering is not implemented in v0.1 — this produces the production package." tools={[
    { kind: "video_package", label: "Video package", desc: "Script + storyboard + voiceover + .srt subtitles.", agent: "video_producer", fields: [{ key: "seconds", label: "Length (seconds)", type: "number", def: 30 }], promptLabel: "What is the video about?", promptDef: "" },
  ]} actions={(r) => <Voiceover r={r} />} />;
}
