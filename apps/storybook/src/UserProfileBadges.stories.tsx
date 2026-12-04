import { UserAwardWithTeam } from '@asap-hub/model';
import { UserProfileBadges } from '@asap-hub/react-components';
import type { Meta, StoryObj } from '@storybook/react-vite';

const badgeIcon = (fill: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="${fill}" stroke="#555" stroke-width="2"/><path d="M20 9l3.2 6.6 7.3 1-5.3 5.1 1.3 7.2L20 25.5l-6.5 3.4 1.3-7.2-5.3-5.1 7.3-1z" fill="#fff"/></svg>`,
  )}`;

const fills = ['#f5c542', '#4aa3df', '#7bc67b', '#e57373', '#b39ddb'];
const teamNames = [
  'Ferguson, M',
  'Alessi',
  'Biederer',
  'Desjardins-Nakamura',
  'Hafler',
];

const createBadges = (count: number): UserAwardWithTeam[] =>
  Array.from({ length: count }, (_, index) => ({
    name: `Award ${index + 1}`,
    date: new Date(2026, 5, 30 - index).toISOString(),
    iconUrl: badgeIcon(fills[index % fills.length] as string),
    teamName: teamNames[index % teamNames.length],
  }));

type StoryArgs = { count: number };

const meta: Meta<StoryArgs> = {
  title: 'Organisms / User Profile Badges',
  argTypes: {
    count: {
      name: 'Number of badges',
      control: { type: 'number', min: 0, max: 40 },
    },
  },
  render: ({ count }) => <UserProfileBadges badges={createBadges(count)} />,
};

export default meta;

type Story = StoryObj<StoryArgs>;

// Fits the first row on desktop, so there is no "View More Badges" button.
export const FewBadges: Story = { args: { count: 3 } };

// More than the first row holds: "View More Badges" shows the rest.
export const WithViewMore: Story = { args: { count: 14 } };
