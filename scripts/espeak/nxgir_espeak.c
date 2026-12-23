// eSpeak NG for the browser (nx-gir, notes/tts.md):
// Armenian text to IPA phonemes, clause by clause,
// as piper-tts's espeakbridge.c reads them.
#include <emscripten.h>
#include <espeak-ng/speak_lib.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static char *out = NULL;
static size_t cap = 0;
static size_t len = 0;

static void add(const char *s) {
  size_t n = strlen(s);
  if (len + n + 1 > cap) {
    cap = (len + n + 1) * 2;
    out = realloc(out, cap);
  }
  memcpy(out + len, s, n);
  len += n;
  out[len] = 0;
}

// 0 when ready
EMSCRIPTEN_KEEPALIVE int nx_init(const char *voice) {
  if (espeak_Initialize(AUDIO_OUTPUT_SYNCHRONOUS, 0,
                        "/espeak-ng-data", 0) < 0) {
    return -1;
  }
  return espeak_SetVoiceByName(voice) == EE_OK ? 0 : -2;
}

// one line a clause: its phonemes, a tab, its
// terminator (the flags of espeakbridge.c)
EMSCRIPTEN_KEEPALIVE const char *nx_phonemes(
    const char *text) {
  len = 0;
  add("");
  const char *t = text;
  while (t != NULL) {
    int term = 0;
    const char *ph = espeak_TextToPhonemesWithTerminator(
        (const void **)&t, espeakCHARS_AUTO,
        espeakPHONEMES_IPA, &term);
    char buf[32];
    snprintf(buf, sizeof buf, "\t%d\n", term & 0x000FFFFF);
    add(ph ? ph : "");
    add(buf);
  }
  return out;
}
