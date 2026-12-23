import { useState } from "react";
import { Live } from "../components/Live";
import { type GroupInput, Participants } from "../components/Participants";
import { Projection } from "../components/Projection";
import { costCents, type Group, roomHourlyCents } from "../core/cost";
import { type Currency, formatMoney } from "../core/format";
import { parseNumber, ranges } from "../core/input";
import { useLocale } from "../i18n/context";
import type { Language } from "../i18n/language";
import { useStopwatch } from "./useStopwatch";
import "./tool.css";

const initial: GroupInput[] = [
  { id: 1, name: null, people: "4", rate: "60" },
  { id: 2, name: null, people: "1", rate: "95" },
];

/** Null as soon as one field is unusable: a partial total would be wrong without saying so. */
function readRoom(inputs: GroupInput[], language: Language) {
  const groups: Group[] = [];
  for (const input of inputs) {
    const people = parseNumber(input.people, ranges.people, language);
    const rate = parseNumber(input.rate, ranges.rate, language);
    if (people === null || rate === null) return null;
    groups.push({ people, hourlyCents: Math.round(rate * 100) });
  }
  return roomHourlyCents(groups);
}

export function Tool() {
  const { t, language } = useLocale();
  const [groups, setGroups] = useState(initial);
  const [currency, setCurrency] = useState<Currency>("EUR");
  const { watch, elapsedMs, toggle, reset } = useStopwatch();
  const hourlyCents = readRoom(groups, language);
  const money = (cents: number) => formatMoney(cents, currency, language);
  const amount = (durationMs: number) =>
    hourlyCents === null ? "..." : money(costCents(hourlyCents, durationMs));
  return (
    <>
      <Participants
        groups={groups}
        currency={currency}
        setGroups={setGroups}
        setCurrency={setCurrency}
      />
      {hourlyCents === null && (
        <p role="alert" className="warning">
          {t.incomplete}
        </p>
      )}
      <Live
        watch={watch}
        elapsedMs={elapsedMs}
        cost={amount(elapsedMs)}
        perMinute={amount(60_000)}
        toggle={toggle}
        reset={reset}
      />
      <Projection hourlyCents={hourlyCents} elapsedMs={elapsedMs} money={money} />
    </>
  );
}
