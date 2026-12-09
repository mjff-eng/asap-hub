import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ComponentProps, ReactNode } from 'react';
import { MemoryRouter } from 'react-router';

import ExportAnalyticsModal from '../ExportAnalyticsModal';

const renderModal = (children: ReactNode) =>
  render(<MemoryRouter>{children}</MemoryRouter>);

describe('ExportAnalyticsModal', () => {
  const defaultProps: ComponentProps<typeof ExportAnalyticsModal> = {
    onDismiss: jest.fn(),
    onDownload: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders title, data range and metrics to export', () => {
    const { container } = renderModal(
      <ExportAnalyticsModal {...defaultProps} />,
    );

    expect(container).toHaveTextContent(/Download Multiple XLSX/i);
    expect(container).toHaveTextContent(/Select data range/i);
    expect(container).toHaveTextContent(/Select metrics to download/i);
  });

  it('calls onDismiss when user clicks on "Back" button', async () => {
    const onDismiss = jest.fn();
    renderModal(
      <ExportAnalyticsModal {...defaultProps} onDismiss={onDismiss} />,
    );

    await userEvent.click(screen.getByRole('button', { name: /back/i }));

    await waitFor(() => expect(onDismiss).toHaveBeenCalled());
  });

  it('calls onDismiss after downloading the data', async () => {
    const onDismiss = jest.fn();
    const onDownload = jest.fn();
    renderModal(
      <ExportAnalyticsModal
        {...defaultProps}
        onDownload={onDownload}
        onDismiss={onDismiss}
      />,
    );

    await userEvent.click(screen.getByText(/Choose a data range/i));
    await userEvent.click(screen.getByText(/This year/i));

    await userEvent.click(
      screen.getByRole('checkbox', { name: /Team Productivity/i }),
    );

    const exportButton = screen.getByRole('button', { name: /Download XLSX/i });
    await userEvent.click(exportButton);
    await waitFor(() => {
      expect(onDownload).toHaveBeenCalledWith(
        'current-year',
        new Set(['team-productivity']),
        [],
      );
    });

    await waitFor(() => expect(onDismiss).toHaveBeenCalled());
  });

  it('the export button becomes enabled when user selects time range and at least one metric to export', async () => {
    renderModal(<ExportAnalyticsModal {...defaultProps} />);

    const exportButton = screen.getByRole('button', { name: /Download XLSX/i });
    expect(exportButton).toBeDisabled();

    await userEvent.click(screen.getByText(/Choose a data range/i));
    await userEvent.click(screen.getByText(/Last 12 months/i));
    expect(exportButton).toBeDisabled();

    await userEvent.click(
      screen.getByRole('checkbox', { name: /Team Productivity/i }),
    );

    expect(exportButton).toBeEnabled();
  });

  it('unselects metric option if user clicks on it twice', async () => {
    const onDownload = jest.fn();
    renderModal(
      <ExportAnalyticsModal {...defaultProps} onDownload={onDownload} />,
    );
    const exportButton = screen.getByRole('button', { name: /Download XLSX/i });

    await userEvent.click(screen.getByText(/Choose a data range/i));
    await userEvent.click(screen.getByText(/This year/i));
    expect(exportButton).toBeDisabled();

    await userEvent.click(
      screen.getByRole('checkbox', { name: /Team Productivity/i }),
    );
    expect(exportButton).toBeEnabled();

    await userEvent.click(
      screen.getByRole('checkbox', { name: /Team Productivity/i }),
    );
    expect(exportButton).toBeDisabled();
  });

  it('calls onDownload with selected options', async () => {
    const onDownload = jest.fn();
    renderModal(
      <ExportAnalyticsModal {...defaultProps} onDownload={onDownload} />,
    );

    await userEvent.click(screen.getByText(/Choose a data range/i));
    await userEvent.click(screen.getByText(/Since Hub Launch/i));

    await userEvent.click(
      screen.getByRole('checkbox', { name: /Team Productivity/i }),
    );

    await userEvent.click(
      screen.getByRole('checkbox', {
        name: /Team Co-Production: Within Team/i,
      }),
    );

    await userEvent.click(
      screen.getByRole('checkbox', { name: /Interest Groups/i }),
    );

    await userEvent.click(
      screen.getByRole('checkbox', { name: /Speaker Diversity/i }),
    );

    const exportButton = screen.getByRole('button', { name: /Download XLSX/i });
    await userEvent.click(exportButton);
    await waitFor(() => {
      expect(onDownload).toHaveBeenCalledWith(
        'all',
        new Set([
          'team-productivity',
          'team-collaboration-within',
          'ig-leadership',
          'engagement',
        ]),
        [],
      );
    });
  });

  it('changes the text to "Exporting..." and disables buttons while downloading', async () => {
    let resolveDownload: () => void;
    const downloadPromise = new Promise<void>((resolve) => {
      resolveDownload = resolve;
    });
    const onDownload = jest.fn(() => downloadPromise);
    renderModal(
      <ExportAnalyticsModal {...defaultProps} onDownload={onDownload} />,
    );

    await userEvent.click(screen.getByText(/Choose a data range/i));
    await userEvent.click(screen.getByText(/Since Hub Launch/i));

    await userEvent.click(
      screen.getByRole('checkbox', { name: /Team Productivity/i }),
    );
    const exportButton = screen.getByRole('button', { name: /Download XLSX/i });

    // Start the click but don't await it - we want to check state while downloading
    const clickPromise = userEvent.click(exportButton);

    await waitFor(() => {
      expect(exportButton).toHaveTextContent('Exporting...');
    });
    expect(exportButton).toBeDisabled();

    expect(screen.getByLabelText(/time range/i)).toBeDisabled();
    expect(
      screen.getByRole('checkbox', { name: /User Productivity/i }),
    ).toBeDisabled();

    // Now resolve the download promise to let the export complete
    resolveDownload!();
    await clickPromise;

    await waitFor(() => {
      expect(onDownload).toHaveBeenCalled();
    });
  });

  describe('optionsToExport visibility', () => {
    describe.each([
      ['Last 30 days', /^Last 30 days$/i],
      ['Last 90 days', /^Last 90 days$/i],
      ['This year', /^This year \(Jan-Today\)$/i],
    ])(
      'when time range is "%s" (alwaysVisible)',
      (timeRangeName, timeRangePattern) => {
        beforeEach(async () => {
          renderModal(<ExportAnalyticsModal {...defaultProps} />);
          await userEvent.click(screen.getByText(/Choose a data range/i));
          await userEvent.click(screen.getByText(timeRangePattern));
        });

        it('shows RESOURCE & DATA SHARING section with basic options', () => {
          expect(
            screen.getByText('Resource & Data Sharing'),
          ).toBeInTheDocument();
          expect(
            screen.getByRole('checkbox', { name: /User Productivity/i }),
          ).toBeInTheDocument();
          expect(
            screen.getByRole('checkbox', { name: /Team Productivity/i }),
          ).toBeInTheDocument();
        });

        it('shows COLLABORATION section with basic options', () => {
          expect(screen.getByText('Collaboration')).toBeInTheDocument();
          expect(
            screen.getByRole('checkbox', {
              name: /User Co-Production: Within Team/i,
            }),
          ).toBeInTheDocument();
          expect(
            screen.getByRole('checkbox', {
              name: /User Co-Production: Across Teams/i,
            }),
          ).toBeInTheDocument();
          expect(
            screen.getByRole('checkbox', {
              name: /Team Co-Production: Within Team/i,
            }),
          ).toBeInTheDocument();
          expect(
            screen.getByRole('checkbox', {
              name: /Team Co-Production: Across Teams/i,
            }),
          ).toBeInTheDocument();
        });

        it('does not show Share Preliminary Findings option', () => {
          expect(
            screen.queryByRole('checkbox', {
              name: /Share Preliminary Findings/i,
            }),
          ).not.toBeInTheDocument();
        });

        it('does not show LEADERSHIP & MEMBERSHIP section', () => {
          expect(
            screen.queryByText('Leadership & Membership'),
          ).not.toBeInTheDocument();
          expect(
            screen.queryByRole('checkbox', { name: /Working Groups/i }),
          ).not.toBeInTheDocument();
          expect(
            screen.queryByRole('checkbox', { name: /Interest Groups/i }),
          ).not.toBeInTheDocument();
          expect(
            screen.queryByRole('checkbox', {
              name: /Open Science Championship/i,
            }),
          ).not.toBeInTheDocument();
        });

        it('shows ENGAGEMENT section with Speaker Diversity only', () => {
          expect(screen.getByText('Engagement')).toBeInTheDocument();
          expect(
            screen.getByRole('checkbox', { name: /Speaker Diversity/i }),
          ).toBeInTheDocument();
        });

        it('does not show Meeting Rep Attendance option', () => {
          expect(
            screen.queryByRole('checkbox', { name: /Meeting Rep Attendance/i }),
          ).not.toBeInTheDocument();
        });

        it('does not show OPEN SCIENCE section', () => {
          expect(screen.queryByText('Open Science')).not.toBeInTheDocument();
          expect(
            screen.queryByRole('checkbox', { name: /Preprint Compliance/i }),
          ).not.toBeInTheDocument();
          expect(
            screen.queryByRole('checkbox', { name: /Publication Compliance/i }),
          ).not.toBeInTheDocument();
        });
      },
    );

    describe('when time range is "Last 12 months"', () => {
      beforeEach(async () => {
        renderModal(<ExportAnalyticsModal {...defaultProps} />);
        await userEvent.click(screen.getByText(/Choose a data range/i));
        await userEvent.click(screen.getByText(/Last 12 months/i));
      });

      it('shows RESOURCE & DATA SHARING section with all options', () => {
        expect(screen.getByText('Resource & Data Sharing')).toBeInTheDocument();
        expect(
          screen.getByRole('checkbox', { name: /User Productivity/i }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole('checkbox', { name: /Team Productivity/i }),
        ).toBeInTheDocument();
      });

      it('shows COLLABORATION section with Share Preliminary Findings', () => {
        expect(screen.getByText('Collaboration')).toBeInTheDocument();
        expect(
          screen.getByRole('checkbox', {
            name: /Share Preliminary Findings/i,
          }),
        ).toBeInTheDocument();
      });

      it('does not show LEADERSHIP & MEMBERSHIP section', () => {
        expect(
          screen.queryByText('Leadership & Membership'),
        ).not.toBeInTheDocument();
      });

      it('shows ENGAGEMENT section with Meeting Rep Attendance', () => {
        expect(screen.getByText('Engagement')).toBeInTheDocument();
        expect(
          screen.getByRole('checkbox', { name: /Speaker Diversity/i }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole('checkbox', { name: /Meeting Rep Attendance/i }),
        ).toBeInTheDocument();
      });

      it('shows OPEN SCIENCE section with compliance options', () => {
        expect(screen.getByText('Open Science')).toBeInTheDocument();
        expect(
          screen.getByRole('checkbox', { name: /Preprint Compliance/i }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole('checkbox', { name: /Publication Compliance/i }),
        ).toBeInTheDocument();
      });
    });

    describe('when time range is "Since Hub Launch"', () => {
      beforeEach(async () => {
        renderModal(<ExportAnalyticsModal {...defaultProps} />);
        await userEvent.click(screen.getByText(/Choose a data range/i));
        await userEvent.click(screen.getByText(/Since Hub Launch/i));
      });

      it('shows all sections including LEADERSHIP & MEMBERSHIP', () => {
        expect(screen.getByText('Resource & Data Sharing')).toBeInTheDocument();
        expect(screen.getByText('Collaboration')).toBeInTheDocument();
        expect(screen.getByText('Leadership & Membership')).toBeInTheDocument();
        expect(screen.getByText('Engagement')).toBeInTheDocument();
        expect(screen.getByText('Open Science')).toBeInTheDocument();
      });

      it('shows Leadership & Membership with info text', () => {
        expect(
          screen.getByText(
            'Leadership & Membership metrics can only be exported with their current status.',
          ),
        ).toBeInTheDocument();
      });

      it('shows all LEADERSHIP & MEMBERSHIP options', () => {
        expect(
          screen.getByRole('checkbox', { name: /Working Groups/i }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole('checkbox', { name: /Interest Groups/i }),
        ).toBeInTheDocument();
        expect(
          screen.queryByRole('checkbox', {
            name: /Open Science Championship/i,
          }),
        ).not.toBeInTheDocument();
      });

      it('shows Preliminary Data Sharing option', () => {
        expect(
          screen.getByRole('checkbox', {
            name: /Share Preliminary Findings/i,
          }),
        ).toBeInTheDocument();
      });

      it('shows all ENGAGEMENT options', () => {
        expect(
          screen.getByRole('checkbox', { name: /Speaker Diversity/i }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole('checkbox', { name: /Meeting Rep Attendance/i }),
        ).toBeInTheDocument();
      });

      it('shows all OPEN SCIENCE options', () => {
        expect(
          screen.getByRole('checkbox', { name: /Preprint Compliance/i }),
        ).toBeInTheDocument();
        expect(
          screen.getByRole('checkbox', { name: /Publication Compliance/i }),
        ).toBeInTheDocument();
      });
    });

    describe('when no time range is selected', () => {
      it('shows all sections and options by default', () => {
        renderModal(<ExportAnalyticsModal {...defaultProps} />);

        expect(screen.getByText('Resource & Data Sharing')).toBeInTheDocument();
        expect(screen.getByText('Collaboration')).toBeInTheDocument();
        expect(screen.getByText('Leadership & Membership')).toBeInTheDocument();
        expect(screen.getByText('Engagement')).toBeInTheDocument();
        expect(screen.getByText('Open Science')).toBeInTheDocument();
      });

      it('disables all checkbox options until time range is selected', () => {
        renderModal(<ExportAnalyticsModal {...defaultProps} />);

        expect(
          screen.getByRole('checkbox', { name: /User Productivity/i }),
        ).toBeDisabled();
        expect(
          screen.getByRole('checkbox', { name: /Team Productivity/i }),
        ).toBeDisabled();
        expect(
          screen.getByRole('checkbox', { name: /Working Groups/i }),
        ).toBeDisabled();
      });
    });
  });

  describe('sections', () => {
    const selectTimeRange = async (name: RegExp) => {
      await userEvent.click(screen.getByLabelText(/time range/i));
      await userEvent.click(screen.getByText(name));
    };
    const checkbox = (name: RegExp | string) =>
      screen.getByRole('checkbox', { name });

    it('disables the section checkboxes until a time range is selected', async () => {
      renderModal(<ExportAnalyticsModal {...defaultProps} />);

      expect(checkbox('Collaboration')).toBeDisabled();

      await selectTimeRange(/Since Hub Launch/i);

      expect(checkbox('Collaboration')).toBeEnabled();
    });

    it('selects every metric of a section', async () => {
      const onDownload = jest.fn();
      renderModal(
        <ExportAnalyticsModal {...defaultProps} onDownload={onDownload} />,
      );
      await selectTimeRange(/^Last 30 days$/i);

      await userEvent.click(checkbox('Resource & Data Sharing'));

      expect(checkbox('Resource & Data Sharing')).toBeChecked();
      expect(checkbox(/User Productivity/i)).toBeChecked();
      expect(checkbox(/Team Productivity/i)).toBeChecked();

      await userEvent.click(
        screen.getByRole('button', { name: /Download XLSX/i }),
      );
      await waitFor(() => {
        expect(onDownload).toHaveBeenCalledWith(
          '30d',
          new Set(['user-productivity', 'team-productivity']),
          [],
        );
      });
    });

    it('unselects every metric when a fully selected section is clicked', async () => {
      renderModal(<ExportAnalyticsModal {...defaultProps} />);
      await selectTimeRange(/^Last 30 days$/i);

      await userEvent.click(checkbox('Resource & Data Sharing'));
      await userEvent.click(checkbox('Resource & Data Sharing'));

      expect(checkbox('Resource & Data Sharing')).not.toBeChecked();
      expect(checkbox(/User Productivity/i)).not.toBeChecked();
      expect(checkbox(/Team Productivity/i)).not.toBeChecked();
      expect(
        screen.getByRole('button', { name: /Download XLSX/i }),
      ).toBeDisabled();
    });

    it('marks the section as partially selected and selects the rest on click', async () => {
      renderModal(<ExportAnalyticsModal {...defaultProps} />);
      await selectTimeRange(/^Last 30 days$/i);

      await userEvent.click(checkbox(/User Productivity/i));

      expect(checkbox('Resource & Data Sharing')).toBePartiallyChecked();
      expect(checkbox('Collaboration')).not.toBePartiallyChecked();

      await userEvent.click(checkbox('Resource & Data Sharing'));

      expect(checkbox('Resource & Data Sharing')).toBeChecked();
      expect(checkbox('Resource & Data Sharing')).not.toBePartiallyChecked();
      expect(checkbox(/Team Productivity/i)).toBeChecked();
    });

    it('marks the section as selected when every metric is selected one by one', async () => {
      renderModal(<ExportAnalyticsModal {...defaultProps} />);
      await selectTimeRange(/^Last 30 days$/i);

      await userEvent.click(checkbox(/User Productivity/i));
      await userEvent.click(checkbox(/Team Productivity/i));

      expect(checkbox('Resource & Data Sharing')).toBeChecked();
    });

    it('collapses and expands a section', async () => {
      renderModal(<ExportAnalyticsModal {...defaultProps} />);

      expect(checkbox(/User Productivity/i)).toBeVisible();

      await userEvent.click(
        screen.getByRole('button', {
          name: 'Collapse Resource & Data Sharing',
        }),
      );

      expect(
        screen.queryByRole('checkbox', { name: /User Productivity/i }),
      ).not.toBeInTheDocument();
      expect(checkbox('Resource & Data Sharing')).toBeVisible();

      await userEvent.click(
        screen.getByRole('button', { name: 'Expand Resource & Data Sharing' }),
      );

      expect(checkbox(/User Productivity/i)).toBeVisible();
    });

    it('removes the metrics that the new time range cannot export', async () => {
      const onDownload = jest.fn();
      renderModal(
        <ExportAnalyticsModal {...defaultProps} onDownload={onDownload} />,
      );
      await selectTimeRange(/Since Hub Launch/i);
      await userEvent.click(checkbox('Collaboration'));
      await userEvent.click(checkbox('Leadership & Membership'));

      await selectTimeRange(/^Last 30 days$/i);

      expect(checkbox('Collaboration')).toBeChecked();
      await userEvent.click(
        screen.getByRole('button', { name: /Download XLSX/i }),
      );
      await waitFor(() => {
        expect(onDownload).toHaveBeenCalledWith(
          '30d',
          new Set([
            'user-collaboration-within',
            'user-collaboration-across',
            'team-collaboration-within',
            'team-collaboration-across',
          ]),
          [],
        );
      });
    });
  });

  describe('awards', () => {
    const awardTypes = [
      { value: 'network-spotlight', label: 'Network Spotlight' },
      { value: 'open-science-champion', label: 'Open Science Champion' },
    ];

    it('shows the award types and hides Open Science Championship from leadership', () => {
      renderModal(
        <ExportAnalyticsModal {...defaultProps} awardTypes={awardTypes} />,
      );

      expect(screen.getByText('Awards')).toBeInTheDocument();
      expect(
        screen.getByRole('checkbox', { name: /Network Spotlight/i }),
      ).toBeDisabled();
      expect(
        screen.getByRole('checkbox', { name: /^Open Science Champion$/i }),
      ).toBeInTheDocument();
      expect(
        screen.queryByRole('checkbox', {
          name: /Open Science Championship/i,
        }),
      ).not.toBeInTheDocument();
    });

    it('selects every award type from the Awards section', async () => {
      const onDownload = jest.fn();
      renderModal(
        <ExportAnalyticsModal
          {...defaultProps}
          onDownload={onDownload}
          awardTypes={awardTypes}
        />,
      );
      await userEvent.click(screen.getByText(/Choose a data range/i));
      await userEvent.click(screen.getByText(/Last 12 months/i));

      await userEvent.click(screen.getByRole('checkbox', { name: 'Awards' }));
      await userEvent.click(
        screen.getByRole('button', { name: /Download XLSX/i }),
      );

      await waitFor(() => {
        expect(onDownload).toHaveBeenCalledWith(
          'last-year',
          new Set(),
          awardTypes,
        );
      });
    });

    it('does not show the Awards section when there are no award types', () => {
      renderModal(<ExportAnalyticsModal {...defaultProps} />);

      expect(screen.queryByText('Awards')).not.toBeInTheDocument();
    });

    it.each([
      ['Last 30 days', /^Last 30 days$/i],
      ['Last 90 days', /^Last 90 days$/i],
      ['This year', /^This year \(Jan-Today\)$/i],
    ])('hides the award types when time range is "%s"', async (_, name) => {
      renderModal(
        <ExportAnalyticsModal {...defaultProps} awardTypes={awardTypes} />,
      );
      await userEvent.click(screen.getByText(/Choose a data range/i));
      await userEvent.click(screen.getByText(name));

      expect(screen.queryByText('Awards')).not.toBeInTheDocument();
      expect(
        screen.queryByRole('checkbox', { name: /Network Spotlight/i }),
      ).not.toBeInTheDocument();
    });

    it('calls onDownload with the selected award types', async () => {
      const onDownload = jest.fn();
      renderModal(
        <ExportAnalyticsModal
          {...defaultProps}
          onDownload={onDownload}
          awardTypes={awardTypes}
        />,
      );
      const exportButton = screen.getByRole('button', {
        name: /Download XLSX/i,
      });

      await userEvent.click(screen.getByText(/Choose a data range/i));
      await userEvent.click(screen.getByText(/Last 12 months/i));
      expect(exportButton).toBeDisabled();

      await userEvent.click(
        screen.getByRole('checkbox', { name: /Network Spotlight/i }),
      );
      expect(
        screen.getByRole('checkbox', { name: /Network Spotlight/i }),
      ).toBeChecked();
      expect(exportButton).toBeEnabled();

      await userEvent.click(exportButton);
      await waitFor(() => {
        expect(onDownload).toHaveBeenCalledWith('last-year', new Set(), [
          { value: 'network-spotlight', label: 'Network Spotlight' },
        ]);
      });
    });

    it('unselects an award type when the user clicks on it twice', async () => {
      renderModal(
        <ExportAnalyticsModal {...defaultProps} awardTypes={awardTypes} />,
      );
      const exportButton = screen.getByRole('button', {
        name: /Download XLSX/i,
      });

      await userEvent.click(screen.getByText(/Choose a data range/i));
      await userEvent.click(screen.getByText(/Since Hub Launch/i));
      await userEvent.click(
        screen.getByRole('checkbox', { name: /Network Spotlight/i }),
      );
      await userEvent.click(
        screen.getByRole('checkbox', { name: /Network Spotlight/i }),
      );

      expect(exportButton).toBeDisabled();
    });

    it('does not export awards selected before switching to a time range without awards', async () => {
      const onDownload = jest.fn();
      renderModal(
        <ExportAnalyticsModal
          {...defaultProps}
          onDownload={onDownload}
          awardTypes={awardTypes}
        />,
      );

      await userEvent.click(screen.getByText(/Choose a data range/i));
      await userEvent.click(screen.getByText(/Since Hub Launch/i));
      await userEvent.click(
        screen.getByRole('checkbox', { name: /Network Spotlight/i }),
      );
      await userEvent.click(
        screen.getByRole('checkbox', { name: /Team Productivity/i }),
      );

      await userEvent.click(screen.getByLabelText(/time range/i));
      await userEvent.click(screen.getByText(/^Last 30 days$/i));

      await userEvent.click(
        screen.getByRole('button', { name: /Download XLSX/i }),
      );
      await waitFor(() => {
        expect(onDownload).toHaveBeenCalledWith(
          '30d',
          new Set(['team-productivity']),
          [],
        );
      });
    });
  });
});
