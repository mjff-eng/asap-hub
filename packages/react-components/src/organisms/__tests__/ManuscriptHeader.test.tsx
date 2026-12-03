import { render as renderInDom, screen } from '@testing-library/react';
import { ReactElement } from 'react';
import { MemoryRouter } from 'react-router';

import ManuscriptHeader from '../ManuscriptHeader';

const render = (ui: ReactElement) =>
  renderInDom(<MemoryRouter>{ui}</MemoryRouter>);

it('renders the manuscript header content when creating a new manuscript', () => {
  render(<ManuscriptHeader />);
  expect(
    screen.getByRole('heading', { name: /Submit New Manuscript/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByText(
      'Start a new manuscript to receive an itemized compliance report outlining action items for compliance with the ASAP Open Science Policy.',
    ),
  ).toBeInTheDocument();
});

it('renders the manuscript header content when resubmitting manuscript', () => {
  render(<ManuscriptHeader resubmitManuscript />);
  expect(
    screen.getByRole('heading', { name: /Submit Revised Manuscript/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByText(
      'Resubmit your manuscript based on the last compliance report you received. All details below were duplicated from the previous manuscript.',
    ),
  ).toBeInTheDocument();
});

it('renders the manuscript header content when editing a manuscript', () => {
  render(<ManuscriptHeader isEditMode />);
  expect(
    screen.getByRole('heading', { name: /Edit Manuscript/i }),
  ).toBeInTheDocument();
  expect(
    screen.getByText(
      "Edit the details of this manuscript. It has already been submitted, so some fields may not be available. If you need to correct something that's blocked, contact your PM.",
    ),
  ).toBeInTheDocument();
});

it.each`
  props                           | pageTitle
  ${{}}                           | ${'Submit New Manuscript'}
  ${{ resubmitManuscript: true }} | ${'Submit Revised Manuscript'}
  ${{ isEditMode: true }}         | ${'Edit Manuscript'}
`(
  'renders a Back button and no breadcrumbs for "$pageTitle"',
  ({ props }) => {
    render(<ManuscriptHeader {...props} />);

    expect(screen.getByRole('button', { name: 'Back' })).toBeVisible();
    expect(
      screen.queryByRole('navigation', { name: 'breadcrumbs' }),
    ).not.toBeInTheDocument();
  },
);
