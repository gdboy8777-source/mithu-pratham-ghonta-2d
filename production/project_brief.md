# Project brief — স্কুলে দেরি করে আসা ছেলেটা অলস ছিল না | প্রথম ঘণ্টা

## Deliverable
- Code-based 2D animated film in Remotion. No generative-AI imagery and no photographs in the final frames.
- 1920 × 1080, 16:9, 30 fps, H.264 MP4 with the supplied narration audio muxed in sync.
- Rendered on GitHub Actions. This public repository is the canonical backup.

## Supplied inputs (Stage 1 inspection)
| Input | File | Findings |
|---|---|---|
| Narration audio (timing authority) | `inputs/audio/Generated Audio November 30, 2026 - 12_04PM.wav` | WAV PCM 16-bit, 24 000 Hz, mono, **886.99 s (14 min 46.99 s)**, 26 610 frames @ 30 fps. One narrator voice reads both narration and all dialogue. Clear sentence pauses (0.4–1.0 s). The title line does not appear to be spoken: speech starts on "মিঠু প্রতিদিন স্কুলে দেরি করে আসতো।" (energy scan of the first 30 s). |
| Script (meaning, dialogue, facts) | `inputs/script/স্কুলে দেরি করে আসা ছেলেটা অলস ছিল না _ প্রথম ঘণ্টা.md` | Colloquial Bangladeshi Bengali; first-person narrator ("আমি"); ~315 paragraphs/sentences; about 60 direct-speech spans, none in quotation marks. |
| Storyboard (visual reference only) | `inputs/storyboard/মিঠু_ফুল_ডিটেইলড_রেমোশন_স্টোরিবোর্ড.md` | 105 shots in 14 sequences, a character bible, a continuity lock and a lip-sync protocol. It was written before the audio existed, so it has **no timecodes**. All shot timing will come from the measured audio. |

## Storyboard vs. script/audio notes
1. **Essay text (Shot 31):** the storyboard cue sheet lip-syncs Mithu on "আমি বড় হইয়া একটা দোকান করমু…". In the script, the narrator is *reading what Mithu wrote* ("দেখি মিঠু লিখছে"). It is tagged `WRITTEN_TEXT`: we see the notebook handwriting, with no lip-sync. The narrator's own "ইঞ্জিনিয়ার হমু", the ledger lines and "আম্মা আর ভোর চারটায় উঠবো না" are treated the same way.
2. **Tea orders (Shot 22):** "এই মিঠু, এক কাপ লাল চা দে।" and "আর আমারটা চিনি ছাড়া।" are two different customers ("আর **আমারটা**"). They are split between customer A (driver) and customer B (helper).
3. **"তাই বইলা পোলার ভবিষ্যৎ নষ্ট করবেন?" (parent meeting):** the script says "স্যার কইলেন". In this story "স্যার" means Mithu's class teacher, so he attends the meeting and speaks this line. The head teacher and the second teacher keep their own lines.
4. **"মিঠু মনে হয় পড়াশোনা ছেড়েই দিছে।":** the storyboard cue sheet leaves this out. It is direct speech by the class teacher and is added as dialogue.
5. **Narrator:** first-person POV, face never shown. The narrator's questions are `POV_DIALOGUE`, so nobody on screen lip-syncs them.

## Story spine (audio-led sequence outline)
1. False impression: Mithu is late every day. Red-ink "দেরি" in the register, the teacher's question, the tea stain.
2. Talent: the ২৫০ × ৫ problem, answered ৭৫০ instantly, "দোকানে হিসাব করি স্যার".
3. Family: father dead, debts, Rehana's tea stall by the bus stand (tin roof, wooden bench, glass biscuit jar, exactly three aluminium kettles), Mou, the two mothers talking.
4. 4 a.m. routine: water, cups, fire, milk, tea leaves, biscuits, the first-bus crowd, orders, the credit ledger, running to school.
5. Sleep and a small dream: the essay "আমার জীবনের লক্ষ্য".
6. Exam (৯২ in maths, low overall), the teacher's judgement, "the other school" of kettles.
7. Rain, absence, the visit to the stall, blisters on two fingers of the right hand, the solved notebook, the last-page ledger (৬,৫০০ / ১,৮০০ / ২২০ / sandals ১৫০).
8. Parent meeting: "দুইটা হাত দিয়া তিনজনের কাজ", the head teacher removes his glasses.
9. The teacher visits the stall: one spoon of sugar, "তুমি পড়তে চাও?"
10. A work arrangement, not charity: Naim hired 4:00–8:30 a.m. on wages, the school provides books and uniform, Hashem Chacha.
11. Back before the first bell at 8:55. Black-ink "উপস্থিত".
12. Results (৯৬, 3rd), the mother's pride, the new ledger, the sandals bought.
13. Next year: Sumon, and "আগে জিজ্ঞাসা করেন, ওর সকালটা কেমন কাটে".
14. Reflection and a question to the audience.

## Gates (per skill)
Character designs → environment designs → key-scene board must each be **approved by the user** before full animation production.
