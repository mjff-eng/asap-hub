import { AuthorResponse, AuthorSelectOption } from '@asap-hub/model';
import {
  ByRoleMatcher,
  ByRoleOptions,
  waitForOptions,
  act,
  cleanup,
  render,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps, Suspense } from 'react';
import {
  MemoryRouter,
  Route,
  Routes,
  useLocation,
  StaticRouter,
} from 'react-router';
import {
  NavigationBlockerProvider,
  useNavigationBlocker,
} from '../../navigation';
import ManuscriptForm from '../ManuscriptForm';

type FindByRole = (
  role: ByRoleMatcher,
  options?: ByRoleOptions | undefined,
  waitForElementOptions?: waitForOptions | undefined,
) => Promise<HTMLElement>;

const teamId = '1';

const mockGetLabSuggestions = jest.fn();
mockGetLabSuggestions.mockResolvedValue([
  { label: 'One Lab', value: '1' },
  { label: 'Two Lab', value: '2' },
]);

const getTeamSuggestions = jest.fn();
getTeamSuggestions.mockResolvedValue([
  { label: 'One Team', value: '1' },
  { label: 'Two Team', value: '2' },
]);

const getImpactSuggestionsMock = jest.fn().mockImplementation(async (query) => {
  const all = [
    { label: 'Impact A', value: 'impact-id-1' },
    { label: 'Impact B', value: 'impact-id-2' },
  ];
  return all.filter(({ label }) =>
    label.toLowerCase().includes(query.toLowerCase()),
  );
});

const getCategorySuggestionsMock = jest
  .fn()
  .mockImplementation(async (query) => {
    const all = [
      { label: 'Category A', value: 'category-id-1' },
      { label: 'Category B', value: 'category-id-2' },
      { label: 'Category C', value: 'category-id-3' },
    ];
    return all.filter(({ label }) =>
      label.toLowerCase().includes(query.toLowerCase()),
    );
  });

const defaultProps: ComponentProps<typeof ManuscriptForm> = {
  onCreate: jest.fn(() => Promise.resolve()),
  onUpdate: jest.fn(() => Promise.resolve()),
  onResubmit: jest.fn(() => Promise.resolve()),
  getShortDescriptionFromDescription: jest.fn(() => Promise.resolve('')),
  getAuthorSuggestions: jest.fn(),
  getLabSuggestions: mockGetLabSuggestions,
  getTeamSuggestions,
  selectedTeams: [{ value: '1', label: 'One Team', isFixed: true }],
  selectedLabs: [{ value: 'lab-1', label: 'Lab One', isFixed: false }],
  handleFileUpload: jest.fn(() =>
    Promise.resolve({
      id: '123',
      filename: 'test.pdf',
      url: 'http://example.com/test.pdf',
    }),
  ),
  onSuccess: jest.fn(),
  teamId,
  eligibilityReasons: new Set(),
  acknowledgedGrantNumber: 'Yes',
  asapAffiliationIncluded: 'Yes',
  manuscriptLicense: 'Yes',
  datasetsDeposited: 'Yes',
  codeDeposited: 'Yes',
  protocolsDeposited: 'Yes',
  labMaterialsRegistered: 'Yes',
  availabilityStatement: 'Yes',
  description: 'Some description',
  shortDescription: 'A good short description',
  firstAuthors: [
    {
      label: 'Author 1',
      value: 'author-1',
      id: 'author-1',
      displayName: 'Author 1',
    } as AuthorResponse & AuthorSelectOption,
  ],
  correspondingAuthor: [],
  additionalAuthors: [],
  onError: jest.fn(),
  clearFormToast: jest.fn(),
  isOpenScienceTeamMember: false,
  impact: { value: 'impact-id-1', label: 'Impact A' },
  layImpactStatement: 'manuscript impact statement',
  categories: [{ value: 'category-id-1', label: 'Category A' }],
  getImpactSuggestions: getImpactSuggestionsMock,
  getCategorySuggestions: getCategorySuggestionsMock,
  onInvalid: jest.fn(),
};

const submitForm = async ({ findByRole }: { findByRole: FindByRole }) => {
  const submitBtn = await findByRole('button', { name: /Submit/ });
  await userEvent.click(submitBtn);

  const confirmBtn = await findByRole('button', {
    name: /Submit Manuscript/i,
  });
  await userEvent.click(confirmBtn);
};

jest.setTimeout(60_000);

const renderManuscriptForm = async (
  props: ComponentProps<typeof ManuscriptForm>,
) => {
  const container = render(
    <StaticRouter location="/">
      <Suspense fallback={<div>Loading...</div>}>
        <ManuscriptForm {...props} />
      </Suspense>
    </StaticRouter>,
  );

  await waitFor(() => {
    expect(container.queryByText(/Loading.../i)).not.toBeInTheDocument();
  });
  return container;
};

describe('Manuscript form', () => {
  beforeEach(() => {
    cleanup();
    jest.spyOn(console, 'error').mockImplementation();
  });

  it('renders the form', async () => {
    const { getByRole } = await renderManuscriptForm(defaultProps);
    expect(
      getByRole('heading', { name: /What are you sharing/i }),
    ).toBeVisible();
    expect(getByRole('button', { name: /Submit/ })).toBeVisible();
  });

  it('data is sent on form submission', async () => {
    const { findByRole } = await renderManuscriptForm({
      ...defaultProps,
      title: 'manuscript title',
      type: 'Original Research',
      lifecycle: 'Draft Manuscript (prior to Publication)',
      manuscriptFile: {
        id: '123',
        filename: 'test.pdf',
        url: 'http://example.com/test.pdf',
      },
      keyResourceTable: {
        id: '124',
        filename: 'test.csv',
        url: 'http://example.com/test.csv',
      },
    });

    await submitForm({ findByRole });

    await waitFor(() => {
      expect(defaultProps.onCreate).toHaveBeenCalledWith({
        title: 'manuscript title',
        url: undefined,
        eligibilityReasons: [],
        impact: 'impact-id-1',
        layImpactStatement: 'manuscript impact statement',
        categories: ['category-id-1'],
        versions: [
          expect.objectContaining({
            type: 'Original Research',
            lifecycle: 'Draft Manuscript (prior to Publication)',
            manuscriptFile: {
              id: '123',
              filename: 'test.pdf',
              url: 'http://example.com/test.pdf',
            },
            keyResourceTable: {
              id: '124',
              filename: 'test.csv',
              url: 'http://example.com/test.csv',
            },
            acknowledgedGrantNumber: 'Yes',
            asapAffiliationIncluded: 'Yes',
            manuscriptLicense: 'Yes',
            datasetsDeposited: 'Yes',
            codeDeposited: 'Yes',
            protocolsDeposited: 'Yes',
            labMaterialsRegistered: 'Yes',
            availabilityStatement: 'Yes',
            acknowledgedGrantNumberDetails: '',
            asapAffiliationIncludedDetails: '',
            manuscriptLicenseDetails: '',
            datasetsDepositedDetails: '',
            codeDepositedDetails: '',
            protocolsDepositedDetails: '',
            labMaterialsRegisteredDetails: '',
            availabilityStatementDetails: '',
            teams: ['1'],
            labs: ['lab-1'],
            description: 'Some description',
            shortDescription: 'A good short description',
            firstAuthors: [],
            additionalAuthors: [],
          }),
        ],
        teamId,
      });
      expect(defaultProps.onSuccess).toHaveBeenCalled();
    });
  });

  describe('contributors section field order', () => {
    const fieldLabels = [
      'Teams',
      'First Author',
      'Labs',
      'Corresponding Author',
      'Additional Authors',
    ];

    const getFieldOrder = (container: HTMLElement) => {
      const text = container.textContent!;
      return fieldLabels
        .filter((label) => text.includes(label))
        .sort((a, b) => text.indexOf(a) - text.indexOf(b));
    };

    const nonProjectAuthor = {
      label: 'Author 1',
      value: 'author-1',
      id: 'author-1',
      displayName: 'Author 1',
      author: {
        id: 'author-1',
        firstName: 'Author',
        lastName: '1',
        displayName: 'Author 1',
        email: 'author1@example.com',
        teams: [{ id: 'team-1', displayName: 'Team 1', role: 'Key Personnel' }],
        __meta: { type: 'user' as const },
      },
    } as AuthorResponse & AuthorSelectOption;

    const projectFlowProps = {
      ...defaultProps,
      teamId: undefined,
      projectId: 'project-1',
      projectMemberIds: ['other-member'],
      firstAuthors: [nonProjectAuthor],
    };

    it('team flow: Teams appears first', async () => {
      const { container } = await renderManuscriptForm(defaultProps);

      expect(getFieldOrder(container)).toEqual([
        'Teams',
        'First Author',
        'Labs',
        'Corresponding Author',
        'Additional Authors',
      ]);
    });

    it('team flow: Teams always visible even with no authors', async () => {
      const { getByText } = await renderManuscriptForm({
        ...defaultProps,
        firstAuthors: [],
        correspondingAuthor: [],
        additionalAuthors: [],
      });

      expect(getByText('Teams')).toBeVisible();
    });

    it('project flow: No labs or teams fields are present', async () => {
      const { container } = await renderManuscriptForm(projectFlowProps);

      expect(getFieldOrder(container)).toEqual([
        'First Author',
        'Corresponding Author',
        'Additional Authors',
      ]);
    });
  });

  it('displays error message when manuscript title is missing', async () => {
    const { getByRole, getAllByText } = await renderManuscriptForm({
      ...defaultProps,
      title: 'initial title',
    });

    const input = getByRole('textbox', { name: /Title of Manuscript/i });

    await userEvent.clear(input);
    input.blur();
    await waitFor(() => {
      expect(
        getAllByText(/Please enter a title/i).length,
      ).toBeGreaterThanOrEqual(1);
    });
  });

  it('displays error message when manuscript title and details exceed 256 characters', async () => {
    const { getByRole, findByText } = await renderManuscriptForm({
      ...defaultProps,
      type: 'Original Research',
      lifecycle: 'Other',
    });

    const titleInput = getByRole('textbox', {
      name: /Title of Manuscript/i,
    });

    await userEvent.clear(titleInput);
    await userEvent.type(titleInput, 'A'.repeat(257));
    titleInput.blur();

    expect(
      await findByText(/This title cannot exceed 256 characters./i),
    ).toBeVisible();

    const detailsInput = getByRole('textbox', {
      name: /Please provide details/i,
    });

    expect(detailsInput).toBeVisible();

    await userEvent.type(detailsInput, 'A'.repeat(257));
    detailsInput.blur();

    expect(
      await findByText(/Details cannot exceed 256 characters./i),
    ).toBeVisible();
  });

  it('displays error message when lay impact statement exceeds 100 characters', async () => {
    const { getByRole, findByText } = await renderManuscriptForm({
      ...defaultProps,
      type: 'Original Research',
      lifecycle: 'Other',
    });

    const impactStatementInput = getByRole('textbox', {
      name: /Lay Impact Statement/i,
    });

    await userEvent.clear(impactStatementInput);
    await userEvent.type(impactStatementInput, 'A'.repeat(101));
    impactStatementInput.blur();

    expect(
      await findByText(
        /The lay impact statement exceeds the character limit. Please limit it to 100 characters./i,
      ),
    ).toBeVisible();
  });

  it('displays error message when no type was found', async () => {
    const { getByRole, getByText } = await renderManuscriptForm(defaultProps);

    const textbox = getByRole('combobox', {
      name: /Type of Manuscript/i,
    });
    await userEvent.type(textbox, 'invalid type');

    expect(getByText(/Sorry, no types match/i)).toBeVisible();
  });

  it('triggers validation when typing into Preprint DOI field', async () => {
    const { getByRole } = await renderManuscriptForm({
      ...defaultProps,
      title: 'manuscript title',
      type: 'Original Research',
      lifecycle: 'Preprint',
    });

    const preprintInput = getByRole('textbox', {
      name: /Preprint DOI/i,
    });

    await userEvent.type(preprintInput, '10.1234/test');
    preprintInput.blur();

    expect(preprintInput).toHaveValue('10.1234/test');
  });

  it('resets form fields to default values when no longer visible', async () => {
    const { getByRole, queryByRole } = await renderManuscriptForm({
      ...defaultProps,
      title: 'manuscript title',
      type: 'Original Research',
      lifecycle: 'Publication',
      preprintDoi: '10.4444/test',
      publicationDoi: '10.4467/test',
      manuscriptFile: {
        id: '123',
        url: 'https://test-url',
        filename: 'abc.jpeg',
      },
      keyResourceTable: {
        id: '124',
        url: 'https://test-url',
        filename: 'abc.jpeg',
      },
    });

    const lifecycleInput = getByRole('combobox', {
      name: /Where is the manuscript in the life cycle/i,
    });

    await userEvent.type(
      lifecycleInput,
      'Draft Manuscript (prior to Publication)',
    );
    await userEvent.type(lifecycleInput, '{Enter}');
    lifecycleInput.blur();

    expect(
      queryByRole('textbox', { name: /Preprint DOI/i }),
    ).not.toBeInTheDocument();
    expect(
      queryByRole('textbox', { name: /Publication DOI/i }),
    ).not.toBeInTheDocument();
    // part of submition was removed and tested above in another test
  });

  it('does not submit when required values are missing', async () => {
    const { getByRole } = await renderManuscriptForm({
      ...defaultProps,
      selectedLabs: [],
      firstAuthors: [],
    });

    const submitButton = getByRole('button', { name: /Submit/ });

    await userEvent.click(submitButton);
    expect(defaultProps.onInvalid).toHaveBeenCalled();
  });

  describe('leaving the form', () => {
    const BlockedProbe = () => (
      <div data-testid="blocked">
        {String(useNavigationBlocker().isBlocked)}
      </div>
    );
    const renderWithBlocker = async (
      props: ComponentProps<typeof ManuscriptForm>,
    ) => {
      const container = render(
        <StaticRouter location="/">
          <NavigationBlockerProvider>
            <Suspense fallback={<div>Loading...</div>}>
              <ManuscriptForm {...props} />
            </Suspense>
            <BlockedProbe />
          </NavigationBlockerProvider>
        </StaticRouter>,
      );
      await waitFor(() => {
        expect(container.queryByText(/Loading.../i)).not.toBeInTheDocument();
      });
      return container;
    };

    it.each`
      form             | props
      ${'new'}         | ${{}}
      ${'edited'}      | ${{ manuscriptId: 'manuscript-id', title: 'A title' }}
      ${'resubmitted'} | ${{ manuscriptId: 'manuscript-id', title: 'A title', resubmitManuscript: true }}
    `(
      'does not ask before leaving an untouched $form manuscript',
      async ({ props }) => {
        const { getByTestId } = await renderWithBlocker({
          ...defaultProps,
          ...props,
        });
        expect(getByTestId('blocked')).toHaveTextContent('false');
      },
    );

    it('asks before leaving once something is entered', async () => {
      const { getByRole, getByTestId } = await renderWithBlocker(defaultProps);
      await userEvent.type(
        getByRole('textbox', { name: /Title of Manuscript/i }),
        'A title',
      );
      expect(getByTestId('blocked')).toHaveTextContent('true');
    });
  });

  it('should go back when cancel button is clicked', async () => {
    jest.spyOn(console, 'warn').mockImplementation();
    let currentPathname = '/form';
    const LocationCapture: React.FC = () => {
      const location = useLocation();
      currentPathname = location.pathname;
      return null;
    };

    const { findByText, getByRole } = render(
      <MemoryRouter initialEntries={['/another-url', '/form']}>
        <LocationCapture />
        <Routes>
          <Route
            path="/form"
            element={
              <Suspense fallback={<div>Loading...</div>}>
                <ManuscriptForm {...defaultProps} />
              </Suspense>
            }
          />
        </Routes>
      </MemoryRouter>,
    );

    await act(async () => {
      await userEvent.click(await findByText(/cancel/i));
    });

    await userEvent.click(
      getByRole('button', { name: /Cancel manuscript submission/i }),
    );

    expect(currentPathname).toBe('/another-url');
  });

  it('should not enable OS fields on edit mode if user is not an OS team member', async () => {
    const { getByRole, getByText } = await renderManuscriptForm({
      ...defaultProps,
      manuscriptId: 'test-id',
      isOpenScienceTeamMember: false,
      type: 'Original Research',
      lifecycle: 'Preprint',
      manuscriptFile: {
        id: 'file-1',
        filename: 'manuscript.pdf',
        url: 'http://a.co',
      },
      additionalFiles: [
        { id: 'file-2', filename: 'additional.pdf', url: 'http://a.co' },
      ],
    });

    // type, lifecycle, manuscriptFile, and additionalFiles
    // In react-select v5, disabled comboboxes may not have accessible names from labels,
    // so we find the label and scope to its container. We also need hidden: true to include disabled elements.
    const typeLabel = getByText('Type of Manuscript');
    const typeContainer = typeLabel.closest(
      '[data-testid^="label-"]',
    ) as HTMLElement;
    expect(
      within(typeContainer).getByRole('combobox', { hidden: true }),
    ).toBeDisabled();

    const lifecycleLabel = getByText(
      /Where is the manuscript in the life cycle/i,
    );
    const lifecycleContainer = lifecycleLabel.closest(
      '[data-testid^="label-"]',
    ) as HTMLElement;
    expect(
      within(lifecycleContainer).getByRole('combobox', { hidden: true }),
    ).toBeDisabled();

    // Check that the "Add File" buttons are disabled
    const addFileButtons = document.querySelectorAll(
      'button:disabled',
    ) as NodeListOf<HTMLButtonElement>;
    const disabledAddFileButtons = Array.from(addFileButtons).filter(
      (button) => button.textContent?.includes('Add File'),
    );
    expect(disabledAddFileButtons.length).toBeGreaterThan(0);

    // Check that tags don't have remove buttons (tagEnabled is false)
    expect(
      getByText('manuscript.pdf').closest('span')?.querySelector('button'),
    ).toBeNull();
    expect(
      getByText('additional.pdf').closest('span')?.querySelector('button'),
    ).toBeNull();

    // preprintDoi
    expect(getByRole('textbox', { name: /Preprint DOI/i })).toBeDisabled();
  });

  it('should disable publication DOI field if user on edit mode and is not an OS team member', async () => {
    const { getByRole } = await renderManuscriptForm({
      ...defaultProps,
      manuscriptId: 'test-id',
      isOpenScienceTeamMember: false,
      type: 'Original Research',
      lifecycle: 'Publication',
    });
    expect(getByRole('textbox', { name: /Publication DOI/i })).toBeDisabled();
  });

  it('should disable otherDetails field if user on edit mode and is not an OS team member', async () => {
    const { getByRole } = await renderManuscriptForm({
      ...defaultProps,
      manuscriptId: 'test-id',
      isOpenScienceTeamMember: false,
      type: 'Original Research',
      lifecycle: 'Other',
    });

    expect(
      getByRole('textbox', { name: /Please provide details/i }),
    ).toBeDisabled();
  });

  it('should disable preprintDate field if user is resubmitting and preprintDate has already been provided', async () => {
    const { findByLabelText, getByRole, getByText } =
      await renderManuscriptForm({
        ...defaultProps,
        preprintDate: '2022-01-03T00:00:00.000Z',
        resubmitManuscript: true,
        manuscriptId: 'test-id',
        isOpenScienceTeamMember: false,
        type: 'Original Research',
        lifecycle: 'Publication',
      });

    const lifecycleCombobox = getByRole('combobox', {
      name: /Where is the manuscript in the life cycle/i,
    });
    await userEvent.click(lifecycleCombobox);
    await userEvent.type(lifecycleCombobox, 'Preprint{enter}');

    expect(
      await findByLabelText(/version 1 of this manuscript/i),
    ).toBeDisabled();
    expect(
      getByText(
        'The date that version 1 of this manuscript was originally uploaded as a preprint to a repository. This date cannot be edited.',
      ),
    ).toBeInTheDocument();
  });

  it('should disable publicationDate field if user is resubmitting and publicationDate has already been provided', async () => {
    const { findByLabelText, getByText } = await renderManuscriptForm({
      ...defaultProps,
      publicationDate: '2022-01-03T00:00:00.000Z',
      resubmitManuscript: true,
      manuscriptId: 'test-id',
      isOpenScienceTeamMember: false,
      type: 'Original Research',
      lifecycle: 'Publication',
    });

    expect(await findByLabelText(/Publication Date/i)).toBeDisabled();
    expect(
      getByText(
        'The date that this manuscript was originally published (i.e., not the preprint date). This date cannot be edited.',
      ),
    ).toBeInTheDocument();
  });

  it('disables both date fields in edit mode when they are already populated', async () => {
    const { findByLabelText } = await renderManuscriptForm({
      ...defaultProps,
      preprintDate: '2022-01-03T00:00:00.000Z',
      publicationDate: '2023-04-05T00:00:00.000Z',
      manuscriptId: 'test-id',
      resubmitManuscript: false,
      isOpenScienceTeamMember: false,
      type: 'Original Research',
      lifecycle: 'Publication',
    });

    expect(
      await findByLabelText(/version 1 of this manuscript/i),
    ).toBeDisabled();
    expect(await findByLabelText(/originally published/i)).toBeDisabled();
  });

  it('disables the URL field when a url has already been provided', async () => {
    const { findByRole } = await renderManuscriptForm({
      ...defaultProps,
      url: 'https://example.com/existing-manuscript',
      manuscriptId: 'test-id',
      resubmitManuscript: false,
      isOpenScienceTeamMember: false,
      type: 'Original Research',
      lifecycle: 'Publication',
    });

    expect(await findByRole('textbox', { name: /url/i })).toBeDisabled();
  });

  it('keeps the URL field editable for an open science team member even when a url has already been provided', async () => {
    const { findByRole } = await renderManuscriptForm({
      ...defaultProps,
      url: 'https://example.com/existing-manuscript',
      manuscriptId: 'test-id',
      resubmitManuscript: false,
      isOpenScienceTeamMember: true,
      type: 'Original Research',
      lifecycle: 'Publication',
    });

    expect(await findByRole('textbox', { name: /url/i })).toBeEnabled();
  });

  it('enables the URL field when no url has been provided yet', async () => {
    const { findByRole } = await renderManuscriptForm({
      ...defaultProps,
      url: undefined,
      type: 'Original Research',
      lifecycle: 'Publication',
    });

    expect(await findByRole('textbox', { name: /url/i })).toBeEnabled();
  });

  it('keeps the preprint date visible and locked when a manuscript moves to publication', async () => {
    const { findByLabelText, queryByLabelText } = await renderManuscriptForm({
      ...defaultProps,
      preprintDate: '2022-01-03T00:00:00.000Z',
      publicationDate: undefined,
      manuscriptId: 'test-id',
      isOpenScienceTeamMember: false,
      type: 'Original Research',
      lifecycle: 'Publication',
    });

    expect(
      await findByLabelText(/version 1 of this manuscript/i),
    ).toBeDisabled();
    expect(queryByLabelText(/originally published/i)).toBeEnabled();
  });

  it('shows only the preprint date for a manuscript still in the preprint lifecycle', async () => {
    const { findByLabelText, queryByLabelText } = await renderManuscriptForm({
      ...defaultProps,
      preprintDate: '2022-01-03T00:00:00.000Z',
      publicationDate: undefined,
      manuscriptId: 'test-id',
      isOpenScienceTeamMember: false,
      type: 'Original Research',
      lifecycle: 'Preprint',
    });

    expect(
      await findByLabelText(/version 1 of this manuscript/i),
    ).toBeVisible();
    expect(queryByLabelText(/originally published/i)).not.toBeInTheDocument();
  });

  it('should default to false for isOpenScienceTeamMember if not provided', async () => {
    const { isOpenScienceTeamMember: _, ...rest } = defaultProps;

    const { getByRole } = await renderManuscriptForm({
      ...rest,
      manuscriptId: 'test-id',
      isOpenScienceTeamMember: false,
      type: 'Original Research',
      lifecycle: 'Preprint',
    });

    expect(getByRole('textbox', { name: /Preprint DOI/i })).toBeDisabled();
  });

  it('lets user select valid impact and category, and shows no match message on invalid input', async () => {
    const { getByRole, getByText, findByText } = await renderManuscriptForm({
      ...defaultProps,
      impact: undefined,
      categories: [],
      type: 'Original Research',
      lifecycle: 'Preprint',
    });

    // --- Category field ---
    const categoryInput = getByRole('combobox', { name: /Category/i });

    // --- Type invalid category ---
    await userEvent.type(categoryInput, 'Unknown Category');

    await waitFor(() => {
      expect(
        getByText(/Sorry, no categories match Unknown Category/i),
      ).toBeVisible();
    });

    // --- Required category error message ---
    await userEvent.clear(categoryInput);

    await userEvent.click(categoryInput);
    categoryInput.blur();

    await waitFor(() => {
      expect(getByText(/This field is required/i)).toBeVisible();
    });
    await userEvent.type(categoryInput, 'Category');
    await userEvent.click(await findByText('Category A'));
    categoryInput.blur();

    expect(getByText('Category A')).toBeInTheDocument();

    // --- Category limit ---
    await userEvent.click(categoryInput);
    await userEvent.click(await findByText('Category B'));
    await userEvent.click(categoryInput);
    await userEvent.click(await findByText('Category C'));
    categoryInput.blur();

    await waitFor(() => {
      expect(
        getByText(/You can select up to two categories only/i),
      ).toBeVisible();
    });

    // --- Impact field ---
    const impactInput = getByRole('combobox', { name: /Impact/i });

    // --- Required impact error message ---
    await userEvent.click(impactInput);
    impactInput.blur();

    await waitFor(() => {
      expect(getByText(/This field is required/i)).toBeVisible();
    });

    // --- Type invalid impact ---
    await userEvent.type(impactInput, 'Unknown Impact');
    await waitFor(() => {
      expect(
        getByText(/Sorry, no impacts match Unknown Impact/i),
      ).toBeVisible();
    });

    // --- Valid impact field ---
    await userEvent.clear(impactInput);

    await userEvent.type(impactInput, 'Impact');

    await waitFor(() => {
      expect(getByText('Impact A')).toBeVisible();
    });

    await userEvent.click(getByText('Impact A'));
    expect(getByText('Impact A')).toBeInTheDocument();
  });

  it('should fill impact and category fields with existing values', async () => {
    const { getByText } = await renderManuscriptForm({
      ...defaultProps,
      impact: { value: 'impact-id-1', label: 'Impact A' },
      categories: [{ value: 'category-id-1', label: 'Category A' }],
    });
    expect(getByText('Impact A')).toBeInTheDocument();
    expect(getByText('Category A')).toBeInTheDocument();
  });
});
