import { useState } from "react";
import { Live } from "../components/Live";
import { Participants } from "../components/Participants";
import { Projection } from "../components/Projection";
import { costCents, type Group, roomHourlyCents } from "../core/cost";
import { centsAt, rateSince } from "../core/ledger";
import { type Currency, formatDuration, formatMoney } from "../core/format";
import { parseNumber, ranges } from "../core/input";
import { useLocale } from "../i18n/context";
import type { Language } from "../i18n/language";
import { type GroupInput, labelOf } from "./groups";
import { useMeeting } from "./useMeeting";
import { useTitle } from "./useTitle";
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
  const [currency, setCurrency] = useState<Currency>(language === "fr" ? "EUR" : "USD");
  const hourlyCents = readRoom(groups, language);
  const meeting = useMeeting(hourlyCents);
  const { elapsedMs, watch } = meeting;
  const costAt = (ms: number) => (hourlyCents === null ? null : centsAt(meeting.ledger, ms));
  const costNow = costAt(elapsedMs);
  const money = (cents: number) => formatMoney(cents, currency, language);
  const cost = costNow === null ? "..." : money(costNow);
  useTitle(
    watch.startedAt === null && elapsedMs === 0 ? null : cost + " · " + formatDuration(elapsedMs),
  );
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
        meeting={meeting}
        cost={cost}
        perMinute={hourlyCents === null ? "..." : money(costCents(hourlyCents, 60_000))}
      />
      <Projection
        costAt={costAt}
        elapsedMs={elapsedMs}
        money={money}
        changed={rateSince(meeting.ledger, elapsedMs) > 0}
        attendees={groups.map(
          (group, index) => labelOf(group, index, t) + " " + group.people.trim(),
        )}
      />
    </>
  );
}
