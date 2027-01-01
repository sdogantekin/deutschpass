import { ANNA } from "./fake-speech";
import { germanVoice } from "../src/voice";

const voice = (identifier: string, language = "de-DE", quality = "Default") => ({
  identifier,
  name: identifier,
  language,
  quality,
});
const best = (...voices: ReturnType<typeof voice>[]) => germanVoice(voices)?.identifier;

test("only a German one", () => {
  expect(germanVoice([])).toBeNull();
  expect(best(voice("tr", "tr-TR"), voice("en", "en-US"), voice("den", "den-CA"))).toBeUndefined();
  expect(best(voice("en", "en-US"), voice("de", "de"))).toBe("de");
  expect(best(voice("at", "de_AT"))).toBe("at");
});

test("the German of Germany before the others", () => {
  expect(best(voice("at", "de-AT", "Enhanced"), voice("de", "de-DE"))).toBe("de");
});

test("Android: never one that needs the internet", () => {
  const network = voice("de-de-x-deb-network", "de-DE", "Enhanced");
  expect(best(network, voice("de-de-x-deb-local", "de-DE"))).toBe("de-de-x-deb-local");
  expect(best(network, voice("at", "de-AT"))).toBe("at");
  expect(best(network)).toBeUndefined();
  expect(best(voice("a-local"), voice("b-local", "de-DE", "Enhanced"))).toBe("b-local");
});

test("Google: only a voice that calls itself local", () => {
  const alias = voice("de-DE-language", "de-DE", "Enhanced");
  const server = voice("de-de-x-dea-server", "de-DE", "Enhanced");
  const local = voice("de-de-x-nfh-local");
  expect(best(alias)).toBeUndefined();
  expect(best(alias, server)).toBeUndefined();
  expect(best(alias, server, local)).toBe(local.identifier);
  expect(best(alias, voice("de-at-x-dea-local", "de-AT"))).toBe("de-at-x-dea-local");
});

test("another maker's engine: its names say nothing, so they stay", () => {
  expect(best(voice("de-DE-SMTf00"), voice("de-DE-language"))).toBe("de-DE-SMTf00");
});

test("iPhone: the best quality, and never the robot if there is another", () => {
  const robot = voice("com.apple.eloquence.de-DE.Anna");
  const small = voice("com.apple.voice.super-compact.de-DE.Anna");
  const enhanced = voice("com.apple.voice.enhanced.de-DE.Anna", "de-DE", "Enhanced");
  const premium = voice("com.apple.voice.premium.de-DE.Anna");
  expect(best(robot, small, ANNA, enhanced, premium)).toBe(premium.identifier);
  expect(best(robot, small, ANNA, enhanced)).toBe(enhanced.identifier);
  expect(best(robot, small, ANNA)).toBe(ANNA.identifier);
  expect(best(robot, small)).toBe(small.identifier);
  const other = voice("com.apple.ttsbundle.Anna", "de-AT");
  expect(best(robot, other)).toBe(other.identifier);
});
