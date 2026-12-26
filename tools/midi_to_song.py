"""
Convert any MIDI melody + plain text lyrics file into a Chimera Studio JSON song.
Install once: pip install mido
Run: python tools/midi_to_song.py melody.mid lyrics.txt songs/my-song.json [bpm] [track_index]
"""
import json
import os
import re
import sys
import mido

NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def midi_to_note(n):
    return f"{NOTE_NAMES[n % 12]}{(n // 12) - 1}"


def guess_vowel(word):
    w = word.lower()
    if re.search(r'(ee|ea|ie|y$)', w):
        return 'i'
    if re.search(r'(oo|ue|ew|ou)', w):
        return 'u'
    if re.search(r'(er|ir|ur|or$)', w):
        return 'er'
    if re.search(r'(oh|oa|ow|aw|all)', w):
        return 'o'
    if re.search(r'(and|cat|sha|at$|an$)', w):
        return 'ae'
    if re.search(r'(uh|un|up|of$)', w):
        return 'uh'
    for ch in ('e', 'i', 'o', 'u', 'a'):
        if ch in w:
            return ch
    return 'a'


def extract_notes(mid, track_index=None):
    ticks_per_beat = mid.ticks_per_beat or 480
    detected_bpm = None
    notes = []

    tracks = [mid.tracks[track_index]] if track_index is not None else mid.tracks
    for track in tracks:
        abs_tick = 0
        active = {}  # midi_note -> list of start_ticks
        for msg in track:
            abs_tick += msg.time
            if msg.type == 'set_tempo' and detected_bpm is None:
                detected_bpm = round(mido.tempo2bpm(msg.tempo))
            elif msg.type == 'note_on' and msg.velocity > 0:
                active.setdefault(msg.note, []).append(abs_tick)
            elif msg.type == 'note_off' or (msg.type == 'note_on' and msg.velocity == 0):
                starts = active.get(msg.note)
                if starts:
                    start_tick = starts.pop(0)
                    dur_beats = max(0.125, round((abs_tick - start_tick) / ticks_per_beat, 2))
                    notes.append((start_tick, msg.note, dur_beats))

    # Sort chronologically and pick melody (highest note when simultaneous)
    notes.sort(key=lambda item: (item[0], -item[1]))
    melody = []
    last_tick = -1
    for start_tick, m_note, dur_beats in notes:
        if start_tick == last_tick:
            continue  # skip lower chord tones at same timestamp
        melody.append((m_note, dur_beats))
        last_tick = start_tick

    return melody, detected_bpm


def convert(mid_path, lyrics_path, out_path, bpm_override=None, track_index=None):
    mid = mido.MidiFile(mid_path)
    with open(lyrics_path, 'r', encoding='utf-8') as f:
        words = re.findall(r"[\w'-]+", f.read())

    notes, detected_bpm = extract_notes(mid, track_index)
    bpm = bpm_override or detected_bpm or 120

    events = []
    for i, (m_note, dur) in enumerate(notes):
        lyric = words[i] if i < len(words) else 'la'
        events.append({
            "lyric": lyric,
            "vowel": guess_vowel(lyric),
            "note": midi_to_note(m_note),
            "dur": dur
        })

    title = os.path.splitext(os.path.basename(out_path))[0].replace('-', ' ').title()
    out = {"title": title, "bpm": bpm, "events": events}
    os.makedirs(os.path.dirname(out_path) or '.', exist_ok=True)
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump(out, f, indent=2)
    print(f"Saved {len(events)} syllables ({bpm} BPM) to {out_path}")


if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: python tools/midi_to_song.py melody.mid lyrics.txt songs/output.json [bpm] [track_index]")
    else:
        bpm_arg = int(sys.argv[4]) if len(sys.argv) >= 5 else None
        trk_arg = int(sys.argv[5]) if len(sys.argv) >= 6 else None
        convert(sys.argv[1], sys.argv[2], sys.argv[3], bpm_arg, trk_arg)
