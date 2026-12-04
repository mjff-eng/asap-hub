import { useRef, useState } from 'react';
import {
  Button,
  CollapsibleSection,
  LabeledTextField,
} from '@asap-hub/react-components';

export default {
  title: 'Molecules / Collapsible Section',
  component: CollapsibleSection,
};

const Field = ({ title, required }: { title: string; required?: boolean }) => {
  const [value, setValue] = useState('');
  return (
    <LabeledTextField
      title={title}
      required={required}
      value={value}
      onChange={setValue}
    />
  );
};

export const Normal = () => (
  <CollapsibleSection title="Name">
    <Field title="First name" />
    <Field title="Last name(s)" />
  </CollapsibleSection>
);

export const InitiallyExpanded = () => (
  <CollapsibleSection title="Name" expanded>
    <Field title="First name" />
  </CollapsibleSection>
);

export const InvalidFieldExpands = () => {
  const formRef = useRef<HTMLFormElement>(null);
  return (
    <form ref={formRef}>
      <CollapsibleSection title="First Name">
        <Field title="First name" required />
        <Field title="Last name" required />
      </CollapsibleSection>
      <CollapsibleSection title="Location">
        <Field title="City" />
      </CollapsibleSection>
      <Button primary onClick={() => formRef.current?.reportValidity()}>
        Save (Invalid fields will expand)
      </Button>
    </form>
  );
};
