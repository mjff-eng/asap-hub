import { ComponentProps } from 'react';
import { render, screen } from '@testing-library/react';
import { createUserResponse } from '@asap-hub/fixtures';
import { disable, enable } from '@asap-hub/flags';

import UserProfilePage from '../UserProfilePage';

const boilerplateProps: Omit<
  ComponentProps<typeof UserProfilePage>,
  'children'
> = createUserResponse();

beforeEach(() => {
  disable('NEW_USER_DETAIL_PAGE');
});

it('renders the header', () => {
  render(
    <UserProfilePage {...boilerplateProps} fullDisplayName="John Doe">
      Tab Content
    </UserProfilePage>,
  );
  expect(screen.getByRole('heading', { name: 'John Doe' })).toBeVisible();
});

it('renders the children', () => {
  render(<UserProfilePage {...boilerplateProps}>Tab Content</UserProfilePage>);
  expect(screen.getByText('Tab Content')).toBeVisible();
});

it('renders the current header by default', () => {
  render(<UserProfilePage {...boilerplateProps}>Tab Content</UserProfilePage>);
  expect(screen.getByText('Research')).toBeVisible();
  expect(screen.queryByText('Overview')).not.toBeInTheDocument();
});

it('renders the redesigned header when NEW_USER_DETAIL_PAGE is enabled', () => {
  enable('NEW_USER_DETAIL_PAGE');
  render(<UserProfilePage {...boilerplateProps}>Tab Content</UserProfilePage>);
  expect(screen.getByText('Overview')).toBeVisible();
  expect(screen.queryByText('Research')).not.toBeInTheDocument();
});

describe('for a CNS Quest member', () => {
  it('renders the simplified header when ABOUT_ASAP_TABS is enabled', () => {
    enable('ABOUT_ASAP_TABS');
    render(
      <UserProfilePage
        {...boilerplateProps}
        isCnsQuestMember
        jobTitle="Director"
      >
        Tab Content
      </UserProfilePage>,
    );

    expect(screen.getByText('Director, CNS Quest')).toBeVisible();
    expect(screen.getByText('Overview')).toBeVisible();
    expect(screen.queryByText('Research')).not.toBeInTheDocument();
    expect(screen.queryByText('Memberships')).not.toBeInTheDocument();
  });

  it('renders the regular header when ABOUT_ASAP_TABS is disabled', () => {
    disable('ABOUT_ASAP_TABS');
    render(
      <UserProfilePage {...boilerplateProps} isCnsQuestMember>
        Tab Content
      </UserProfilePage>,
    );

    expect(screen.queryByText(/CNS Quest/)).not.toBeInTheDocument();
    expect(screen.getByText('Research')).toBeVisible();
  });
});

describe('for a Scientific Advisory Board member', () => {
  it('renders the simplified header when ABOUT_ASAP_TABS is enabled', () => {
    enable('ABOUT_ASAP_TABS');
    render(
      <UserProfilePage
        {...boilerplateProps}
        isScientificAdvisoryBoardMember
        jobTitle="Professor"
      >
        Tab Content
      </UserProfilePage>,
    );

    expect(
      screen.getByText('Professor, Scientific Advisory Board'),
    ).toBeVisible();
    expect(screen.getByText('Overview')).toBeVisible();
    expect(screen.queryByText('Research')).not.toBeInTheDocument();
    expect(screen.queryByText('Memberships')).not.toBeInTheDocument();
  });

  it('renders the regular header when ABOUT_ASAP_TABS is disabled', () => {
    disable('ABOUT_ASAP_TABS');
    render(
      <UserProfilePage {...boilerplateProps} isScientificAdvisoryBoardMember>
        Tab Content
      </UserProfilePage>,
    );

    expect(
      screen.queryByText(/Scientific Advisory Board/),
    ).not.toBeInTheDocument();
    expect(screen.getByText('Research')).toBeVisible();
  });
});
