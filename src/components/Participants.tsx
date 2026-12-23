import { currencies, type Currency } from "../core/format";
import { useLocale } from "../i18n/context";
import { NumberField } from "./NumberField";

export interface GroupInput {
  id: number;
  /** Null until the user types a name, so the default follows the language. */
  name: string | null;
  people: string;
  rate: string;
}

interface Props {
  groups: GroupInput[];
  currency: Currency;
  setGroups: (groups: GroupInput[]) => void;
  setCurrency: (currency: Currency) => void;
}

const MAX_GROUPS = 20;

export function Participants({ groups, currency, setGroups, setCurrency }: Props) {
  const { t } = useLocale();
  function update(id: number, change: Partial<GroupInput>) {
    setGroups(groups.map((group) => (group.id === id ? { ...group, ...change } : group)));
  }
  function defaultName(id: number) {
    if (id === 1) return t.defaults.first;
    return id === 2 ? t.defaults.second : t.defaults.other.replace("{n}", String(id));
  }
  function add() {
    const id = Math.max(0, ...groups.map((group) => group.id)) + 1;
    setGroups([...groups, { id, name: null, people: "1", rate: "50" }]);
  }
  return (
    <section aria-labelledby="participants">
      <h2 id="participants">
        <span className="step">1</span>
        {t.participants}
      </h2>
      <p>{t.hint}</p>
      <label className="currency">
        {t.currency}
        <select
          data-testid="currency"
          value={currency}
          onChange={(event) => {
            const next = currencies.find((code) => code === event.target.value);
            if (next) setCurrency(next);
          }}
        >
          {currencies.map((code) => (
            <option key={code}>{code}</option>
          ))}
        </select>
      </label>
      {groups.map((group, index) => {
        const name = group.name ?? defaultName(group.id);
        const suffix = "-" + String(index + 1);
        return (
          <fieldset key={group.id} className="group">
            <legend className="sr">
              {t.group} {index + 1}
            </legend>
            <label>
              {t.groupName}
              <input
                data-testid={"name" + suffix}
                value={name}
                maxLength={60}
                onChange={(event) => {
                  update(group.id, { name: event.target.value });
                }}
              />
            </label>
            <NumberField
              kind="people"
              label={t.people}
              value={group.people}
              testId={"people" + suffix}
              change={(people) => {
                update(group.id, { people });
              }}
            />
            <NumberField
              kind="rate"
              label={t.rate + " (" + currency + ")"}
              value={group.rate}
              testId={"rate" + suffix}
              change={(rate) => {
                update(group.id, { rate });
              }}
            />
            <button
              data-testid={"remove" + suffix}
              disabled={groups.length === 1}
              onClick={() => {
                setGroups(groups.filter((item) => item.id !== group.id));
              }}
            >
              {t.remove.replace("{name}", name || t.group + " " + String(index + 1))}
            </button>
          </fieldset>
        );
      })}
      <button data-testid="add" disabled={groups.length >= MAX_GROUPS} onClick={add}>
        {t.add}
      </button>
    </section>
  );
}
