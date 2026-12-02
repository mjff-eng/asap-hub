import { ComponentProps, useEffect, useState } from 'react';
import { Button, Drawer, Paragraph } from '@asap-hub/react-components';

export default {
  title: 'Molecules / Drawer',
  component: Drawer,
};

const lorem =
  'Lorem ipsum dolor sit amet, consectetur adipiscing elit. Mauris in ultricies purus. Praesent turpis dui, aliquet nec dolor quis, laoreet bibendum nulla. Morbi tempor cursus lorem nec tempor. Vestibulum ante ipsum primis in faucibus orci luctus et ultrices posuere cubilia curae;';

type StoryProps<P> = P extends unknown ? Omit<P, 'open' | 'onClose'> : never;

const DrawerStory = (props: StoryProps<ComponentProps<typeof Drawer>>) => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer {...props} open={open} onClose={() => setOpen(false)} />
    </>
  );
};

export const Normal = () => (
  <DrawerStory
    title="Main details"
    action={{ label: 'Save', onClick: () => {} }}
  >
    <Paragraph>{lorem}</Paragraph>
  </DrawerStory>
);

export const Scrollable = () => (
  <DrawerStory
    title="Main details"
    action={{ label: 'Save', onClick: () => {} }}
  >
    {Array.from({ length: 10 }, (_, index) => (
      <Paragraph key={index}>
        {index + 1}. {lorem}
      </Paragraph>
    ))}
  </DrawerStory>
);

export const ActionDisabled = () => (
  <DrawerStory
    title="Biography"
    action={{ label: 'Save', onClick: () => {}, enabled: false }}
  >
    <Paragraph>{lorem}</Paragraph>
  </DrawerStory>
);

export const ActionLoading = () => (
  <DrawerStory
    title="Biography"
    action={{ label: 'Save', onClick: () => {}, loading: true }}
  >
    <Paragraph>{lorem}</Paragraph>
  </DrawerStory>
);

export const CustomFooter = () => (
  <DrawerStory
    title="Roles"
    footer={
      <>
        <Paragraph accent="warning">
          Changing your role will notify the ASAP team.
        </Paragraph>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <Button fullWidth noMargin>
            Cancel
          </Button>
          <Button primary fullWidth noMargin>
            Save
          </Button>
        </div>
      </>
    }
  >
    <Paragraph>{lorem}</Paragraph>
  </DrawerStory>
);

export const NoFooter = () => (
  <DrawerStory title="About">
    <Paragraph>{lorem}</Paragraph>
  </DrawerStory>
);

export const ConfirmBeforeClosing = () => {
  const [open, setOpen] = useState(true);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer
        open={open}
        title="Main details"
        onClose={() => {
          if (
            window.confirm(
              'Discard changes? All the information you’ve entered will be lost.',
            )
          ) {
            setOpen(false);
          }
        }}
        action={{ label: 'Save', onClick: () => setOpen(false) }}
      >
        <Paragraph>{lorem}</Paragraph>
      </Drawer>
    </>
  );
};

export const AsyncSave = () => {
  const [open, setOpen] = useState(true);
  const [secondsLeft, setSecondsLeft] = useState<number>();

  useEffect(() => {
    if (secondsLeft === undefined) return undefined;
    if (secondsLeft === 0) {
      setSecondsLeft(undefined);
      setOpen(false);
      return undefined;
    }
    const timeout = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000);
    return () => clearTimeout(timeout);
  }, [secondsLeft]);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Open drawer</Button>
      <Drawer
        open={open}
        title="Main details"
        onClose={() => setOpen(false)}
        action={{
          label: secondsLeft ? `Closing in ${secondsLeft}...` : 'Save',
          onClick: () => setSecondsLeft(2),
          loading: secondsLeft !== undefined,
        }}
      >
        <Paragraph>{lorem}</Paragraph>
      </Drawer>
    </>
  );
};
