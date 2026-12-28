import type { ReactNode } from "react";

import type { Basics } from "../../types/types";
import { Card, Field, Section, type FormProps } from "./fields";

type BasicsFormProps = FormProps & {
  /** Save status, next to the first title so it's always in the same place. */
  status: ReactNode;
};

export default function BasicsForm({ content, onChange, status }: BasicsFormProps) {
  const basics = content.basics ?? {};

  const updateBasics = (changes: Basics) => {
    onChange({ ...content, basics: { ...basics, ...changes } });
  };

  return (
    <Section title="Personal information" status={status}>
      <Card>
        <Field
          label="Full name"
          value={basics.fullName ?? ""}
          onChangeText={(fullName) => updateBasics({ fullName })}
        />
        <Field
          label="Headline"
          value={basics.headline ?? ""}
          onChangeText={(headline) => updateBasics({ headline })}
        />
        <Field
          label="Email"
          value={basics.email ?? ""}
          onChangeText={(email) => updateBasics({ email })}
        />
        <Field
          label="Phone"
          value={basics.phone ?? ""}
          onChangeText={(phone) => updateBasics({ phone })}
        />
        <Field
          label="Location"
          value={basics.location ?? ""}
          onChangeText={(location) => updateBasics({ location })}
          placeholder="Melbourne, VIC"
        />
        <Field
          label="Summary"
          value={basics.summary ?? ""}
          onChangeText={(summary) => updateBasics({ summary })}
          multiline
        />
      </Card>
    </Section>
  );
}
